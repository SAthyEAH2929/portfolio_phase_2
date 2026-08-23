/**
 * Scenery Module
 * Populates the sphere with low-poly trees (pine & puff), rocks, glowing mushrooms,
 * and floating ambient spore particles, properly aligned to the planet's spherical surface.
 */

import * as THREE from 'three';
import { PALETTE, applyToonStyle, createToonMaterial } from '../world/Shaders.js';

export class Scenery {
  constructor(scene, planet) {
    this.scene = scene;
    this.planet = planet;
    this.group = new THREE.Group();
    this.group.name = "scenery_props";

    this.swayingCrowns = [];
    this.glowingMushrooms = [];
    this.particles = null;

    this.populateTrees();
    this.populateRocks();
    this.populateMushrooms();
    this.populateSpores();

    this.scene.add(this.group);
  }

  placeOnSurface(object, angleRad, latRad = 0, extraHeight = 0) {
    const pos = this.planet.getSurfacePoint(angleRad, latRad, extraHeight);
    object.position.copy(pos);

    // Strictly orient local +Y outward along planet surface normal
    const normal = pos.clone().normalize();
    const alignQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
    object.quaternion.copy(alignQuat);

    return pos;
  }

  populateTrees() {
    // Wilderness tree placements between the 5 landmark zones:
    // Zone 1 (Home) = 0 rad (0°)
    // Zone 2 (About) = 1.256 rad (72°)
    // Zone 3 (Projects) = 2.513 rad (144°)
    // Zone 4 (Skills) = 3.770 rad (216°)
    // Zone 5 (Contact) = 5.026 rad (288°)

    const treeSpecs = [
      // Between Home (0°) and About (72°)
      { angle: 0.32, lat: 0.28, type: 'pine', scale: 1.1 },
      { angle: 0.52, lat: -0.25, type: 'puff', scale: 0.95 },
      { angle: 0.78, lat: 0.32, type: 'pine', scale: 0.85 },
      { angle: 0.88, lat: -0.26, type: 'puff', scale: 1.05 },

      // Between About (72°) and Projects (144°)
      { angle: 1.65, lat: 0.26, type: 'puff', scale: 1.1 },
      { angle: 1.88, lat: -0.30, type: 'pine', scale: 0.95 },
      { angle: 2.12, lat: 0.28, type: 'pine', scale: 1.05 },
      { angle: 2.24, lat: -0.24, type: 'puff', scale: 0.85 },

      // Between Projects (144°) and Skills (216°)
      { angle: 2.88, lat: 0.28, type: 'pine', scale: 1.15 },
      { angle: 3.14, lat: -0.26, type: 'puff', scale: 1.0 },
      { angle: 3.38, lat: 0.30, type: 'pine', scale: 0.9 },
      { angle: 3.48, lat: -0.28, type: 'puff', scale: 1.05 },

      // Between Skills (216°) and Contact (288°)
      { angle: 4.18, lat: 0.26, type: 'puff', scale: 0.95 },
      { angle: 4.42, lat: -0.32, type: 'pine', scale: 1.1 },
      { angle: 4.68, lat: 0.28, type: 'puff', scale: 1.0 },

      // Between Contact (288°) and Home (360°)
      { angle: 5.42, lat: 0.26, type: 'pine', scale: 1.05 },
      { angle: 5.68, lat: -0.28, type: 'puff', scale: 1.15 },
      { angle: 5.98, lat: 0.25, type: 'pine', scale: 0.9 }
    ];

    treeSpecs.forEach(spec => {
      const tree = spec.type === 'pine' ? this.createPineTree(spec.scale) : this.createPuffTree(spec.scale);
      this.placeOnSurface(tree.root, spec.angle, spec.lat, -0.05);
      this.group.add(tree.root);

      if (tree.crown) {
        this.swayingCrowns.push({
          crown: tree.crown,
          phase: Math.random() * Math.PI * 2,
          speed: 1.2 + Math.random() * 0.8
        });
      }
    });
  }

  createPineTree(scale = 1.0) {
    const root = new THREE.Group();
    const treeModel = new THREE.Group();
    root.add(treeModel);

    // Trunk planted firmly in soil
    const trunkGeo = new THREE.CylinderGeometry(0.14 * scale, 0.22 * scale, 1.2 * scale, 5);
    const trunk = new THREE.Mesh(trunkGeo, createToonMaterial(PALETTE.woodDark));
    trunk.position.y = 0.6 * scale;
    applyToonStyle(trunk, PALETTE.woodDark, { outlineThickness: 0.02 });
    treeModel.add(trunk);

    // Swaying Foliage Crown
    const crown = new THREE.Group();
    crown.position.y = 0.6 * scale;

    const foliageMat = createToonMaterial(PALETTE.sageDark);
    const coneLayers = [
      { r: 0.95 * scale, h: 1.2 * scale, y: 0.5 * scale },
      { r: 0.75 * scale, h: 1.0 * scale, y: 1.1 * scale },
      { r: 0.55 * scale, h: 0.8 * scale, y: 1.6 * scale }
    ];

    coneLayers.forEach(layer => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(layer.r, layer.h, 5), foliageMat);
      cone.position.y = layer.y;
      applyToonStyle(cone, PALETTE.sageDark, { outlineThickness: 0.03 });
      crown.add(cone);
    });

    treeModel.add(crown);

    return { root, crown };
  }

  createPuffTree(scale = 1.0) {
    const root = new THREE.Group();
    const treeModel = new THREE.Group();
    root.add(treeModel);

    // Trunk
    const trunkGeo = new THREE.CylinderGeometry(0.15 * scale, 0.24 * scale, 1.4 * scale, 6);
    const trunk = new THREE.Mesh(trunkGeo, createToonMaterial(PALETTE.woodDark));
    trunk.position.y = 0.7 * scale;
    applyToonStyle(trunk, PALETTE.woodDark, { outlineThickness: 0.02 });
    treeModel.add(trunk);

    // Fluffy cloud-like foliage head
    const puffMat = createToonMaterial(PALETTE.tealLight);
    const crown = new THREE.Group();
    crown.position.y = 1.6 * scale;

    const clusters = [
      { x: 0, y: 0.2 * scale, z: 0, r: 0.85 * scale },
      { x: 0.35 * scale, y: 0, z: 0.25 * scale, r: 0.6 * scale },
      { x: -0.35 * scale, y: 0, z: -0.2 * scale, r: 0.65 * scale },
      { x: 0.2 * scale, y: -0.15 * scale, z: -0.35 * scale, r: 0.55 * scale }
    ];

    clusters.forEach(c => {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(c.r, 0), puffMat);
      puff.position.set(c.x, c.y, c.z);
      applyToonStyle(puff, PALETTE.tealLight, { outlineThickness: 0.025 });
      crown.add(puff);
    });

    treeModel.add(crown);
    return { root, crown };
  }

  populateRocks() {
    const rockLocations = [
      { angle: 0.22, lat: -0.20, s: 0.65 },
      { angle: 0.95, lat: 0.24, s: 0.75 },
      { angle: 1.75, lat: -0.25, s: 0.8 },
      { angle: 2.30, lat: 0.25, s: 0.7 },
      { angle: 3.00, lat: -0.22, s: 0.85 },
      { angle: 4.30, lat: 0.26, s: 0.75 },
      { angle: 5.55, lat: -0.24, s: 0.7 }
    ];

    const rockGeo = new THREE.DodecahedronGeometry(1.0, 0);
    const rockMat = createToonMaterial(PALETTE.stoneDark);

    rockLocations.forEach(loc => {
      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.scale.set(loc.s * 1.1, loc.s * 0.65, loc.s * 0.85);
      rock.rotation.set(Math.random(), Math.random(), Math.random());
      applyToonStyle(rock, PALETTE.stoneDark, { outlineThickness: 0.03 });
      this.placeOnSurface(rock, loc.angle, loc.lat, 0.05);
      this.group.add(rock);
    });
  }

  populateMushrooms() {
    const shrooms = [
      { angle: 0.42, lat: 0.16, col: PALETTE.terracotta },
      { angle: 1.75, lat: -0.18, col: PALETTE.gold },
      { angle: 3.25, lat: 0.18, col: PALETTE.crystalGlow },
      { angle: 4.55, lat: -0.16, col: PALETTE.terracotta }
    ];

    shrooms.forEach(spec => {
      const group = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.35, 6), createToonMaterial(PALETTE.sand));
      stem.position.y = 0.17;
      group.add(stem);

      const capGeo = new THREE.SphereGeometry(0.24, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      const capMat = createToonMaterial(spec.col, {
        emissive: new THREE.Color(spec.col),
        emissiveIntensity: 0.5
      });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.35;
      group.add(cap);

      this.placeOnSurface(group, spec.angle, spec.lat, 0);
      this.group.add(group);
      this.glowingMushrooms.push({ cap, capMat });
    });
  }

  populateSpores() {
    // Ambient floating dust / spore particles drifting above sphere
    const particleCount = 70;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = this.planet.radius + 0.8 + Math.random() * 3.5;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color(PALETTE.gold),
      size: 0.35,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });

    this.particles = new THREE.Points(geometry, pMat);
    this.group.add(this.particles);
  }

  update(time) {
    // Sway only the crown child groups, preserving spherical root orientation
    this.swayingCrowns.forEach(item => {
      const sway = Math.sin(time * item.speed + item.phase) * 0.06;
      item.crown.rotation.z = sway;
      item.crown.rotation.x = sway * 0.5;
    });

    // Mushroom pulse
    this.glowingMushrooms.forEach((m, idx) => {
      const pulse = 0.4 + Math.sin(time * 3 + idx) * 0.3;
      m.capMat.emissiveIntensity = pulse;
    });

    // Slowly rotate spore particle cloud
    if (this.particles) {
      this.particles.rotation.y = time * 0.03;
      this.particles.rotation.x = time * 0.015;
    }
  }
}
