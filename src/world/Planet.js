/**
 * Planet Module
 * Creates the stylized, low-poly 3D sphere planet with hand-sculpted terrain,
 * cobblestone loop trail, biome plates, and ink outline.
 */

import * as THREE from 'three';
import { PALETTE, applyToonStyle, createToonMaterial, createStylizedWaterMaterial } from './Shaders.js';

export const PLANET_RADIUS = 22.0;

export class Planet {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = "planet_system";
    this.radius = PLANET_RADIUS;
    this.waterMaterials = [];

    this.initTerrain();
    this.initPathwayRing();
    this.initWaterPonds();
    this.initCoreAtmosphereGlow();

    this.scene.add(this.group);
  }

  initTerrain() {
    // Subdivided icosahedron for clean low-poly facets
    const geometry = new THREE.IcosahedronGeometry(this.radius, 5);
    const posAttr = geometry.attributes.position;
    const vertex = new THREE.Vector3();
    const colors = [];

    const colSage = new THREE.Color(PALETTE.sage);
    const colSageDark = new THREE.Color(PALETTE.sageDark);
    const colSand = new THREE.Color(PALETTE.sand);
    const colTeal = new THREE.Color(PALETTE.teal);

    // Procedurally perturb vertices for hand-crafted organic feel
    for (let i = 0; i < posAttr.count; i++) {
      vertex.fromBufferAttribute(posAttr, i);
      const normal = vertex.clone().normalize();

      // Multi-frequency spherical noise approximation
      const nx = normal.x, ny = normal.y, nz = normal.z;
      const elevation1 = Math.sin(nx * 3.5) * Math.cos(nz * 3.5) * 0.45;
      const elevation2 = Math.sin(ny * 6.0 + nx * 4.0) * 0.25;
      const elevation3 = Math.cos(nz * 8.0) * 0.15;
      const totalElevation = elevation1 + elevation2 + elevation3;

      // Apply slight displacement
      const displacedRadius = this.radius + totalElevation;
      vertex.copy(normal.multiplyScalar(displacedRadius));
      posAttr.setXYZ(i, vertex.x, vertex.y, vertex.z);

      // Vertex color blending based on height and latitude
      let vertexColor = colSage.clone();
      if (totalElevation < -0.2) {
        vertexColor.lerp(colSand, 0.7); // Low beach / shoreline
      } else if (totalElevation > 0.4) {
        vertexColor.lerp(colSageDark, 0.4); // Hilltops
      }
      colors.push(vertexColor.r, vertexColor.g, vertexColor.b);
    }

    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();

    const terrainMaterial = createToonMaterial(PALETTE.sage, {
      outline: true,
      outlineThickness: 0.08,
      outlineColor: PALETTE.inkOutline
    });
    terrainMaterial.vertexColors = true;

    this.terrainMesh = new THREE.Mesh(geometry, terrainMaterial);
    this.terrainMesh.receiveShadow = true;
    this.terrainMesh.castShadow = true;
    this.terrainMesh.name = "planet_surface";
    this.group.add(this.terrainMesh);

    // Add outline to the terrain
    applyToonStyle(this.terrainMesh, PALETTE.sage, {
      outline: true,
      outlineThickness: 0.06,
      outlineColor: PALETTE.inkOutline
    });
  }

  initPathwayRing() {
    // Create a charming cobblestone loop pathway connecting all 5 zones around the planet
    const pathGroup = new THREE.Group();
    pathGroup.name = "cobblestone_path";

    const pathSegments = 160;
    const stoneGeo = new THREE.DodecahedronGeometry(0.35, 0);

    for (let i = 0; i < pathSegments; i++) {
      const angle = (i / pathSegments) * Math.PI * 2;
      // Meander slightly around equator (Y = 0)
      const latWobble = Math.sin(angle * 5) * 1.8 + Math.cos(angle * 3) * 0.8;
      
      const x = Math.cos(angle) * this.radius;
      const z = Math.sin(angle) * this.radius;
      const y = latWobble;

      const pos = new THREE.Vector3(x, y, z).normalize().multiplyScalar(this.radius + 0.05);

      const stoneMat = createToonMaterial(
        i % 2 === 0 ? PALETTE.sandDark : PALETTE.stone,
        { outline: false }
      );
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.position.copy(pos);

      // Orient stone flat to planet surface
      const up = pos.clone().normalize();
      stone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);

      // Random scale variation for stepping stones
      const scaleX = 0.8 + Math.sin(i * 1.7) * 0.3;
      const scaleZ = 0.8 + Math.cos(i * 2.3) * 0.3;
      stone.scale.set(scaleX, 0.15, scaleZ);

      pathGroup.add(stone);
    }

    this.group.add(pathGroup);
  }

  initWaterPonds() {
    // Stylized teal lagoon near the Contact Dock (angle ~ 288 deg)
    const waterAngle = (288 * Math.PI) / 180;
    const waterCenter = new THREE.Vector3(
      Math.cos(waterAngle) * this.radius * 0.96,
      -1.5,
      Math.sin(waterAngle) * this.radius * 0.96
    );

    const waterGeo = new THREE.CylinderGeometry(5.2, 5.0, 0.4, 24);
    const waterMat = createStylizedWaterMaterial();
    this.waterMaterials.push(waterMat);

    const pondMesh = new THREE.Mesh(waterGeo, waterMat);
    pondMesh.position.copy(waterCenter.clone().normalize().multiplyScalar(this.radius - 0.2));

    const up = pondMesh.position.clone().normalize();
    pondMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
    pondMesh.name = "pond_lagoon";

    this.group.add(pondMesh);

    // Decorative coastline sand ring around lagoon
    const ringGeo = new THREE.TorusGeometry(5.1, 0.4, 6, 24);
    const ringMat = createToonMaterial(PALETTE.sand, { outline: false });
    const sandRing = new THREE.Mesh(ringGeo, ringMat);
    sandRing.position.copy(pondMesh.position);
    sandRing.quaternion.copy(pondMesh.quaternion);
    sandRing.rotateX(Math.PI / 2);
    this.group.add(sandRing);
  }

  initCoreAtmosphereGlow() {
    // Soft subtle inner planetary rim atmosphere
    const glowGeo = new THREE.SphereGeometry(this.radius * 1.03, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(PALETTE.tealLight),
      transparent: true,
      opacity: 0.1,
      side: THREE.BackSide
    });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    this.group.add(glowMesh);
  }

  /**
   * Helper: Given spherical coordinates or an angle around the equator,
   * returns the 3D surface position.
   */
  getSurfacePoint(angleRad, latitudeRad = 0, extraHeight = 0) {
    const cosLat = Math.cos(latitudeRad);
    const sinLat = Math.sin(latitudeRad);
    const x = Math.cos(angleRad) * cosLat;
    const y = sinLat;
    const z = Math.sin(angleRad) * cosLat;

    const dir = new THREE.Vector3(x, y, z).normalize();
    return dir.multiplyScalar(this.radius + extraHeight);
  }

  /**
   * Helper: Get normalized Up vector from planet center
   */
  getUpVector(pos) {
    return pos.clone().normalize();
  }

  update(time) {
    // Update water wave shader time uniform
    this.waterMaterials.forEach(mat => {
      if (mat.uniforms && mat.uniforms.uTime) {
        mat.uniforms.uTime.value = time;
      }
    });
  }
}
