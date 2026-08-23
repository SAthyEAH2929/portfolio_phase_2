/**
 * Atmosphere Module
 * Manages dynamic lighting, low-poly orbiting clouds, twinkling starfield,
 * and Day/Night sky modes.
 */

import * as THREE from 'three';
import { PALETTE, applyToonStyle, createToonMaterial } from './Shaders.js';

export class Atmosphere {
  constructor(scene, planet) {
    this.scene = scene;
    this.planet = planet;
    this.group = new THREE.Group();
    this.group.name = "atmosphere_system";

    this.isNightMode = false;
    this.clouds = [];
    this.stars = null;

    this.initLighting();
    this.initClouds();
    this.initStarfield();

    this.scene.add(this.group);
  }

  initLighting() {
    // 1. Hemisphere Light (Sky & Ground bounce)
    this.hemiLight = new THREE.HemisphereLight(0xe8f4f8, 0x81bfbc, 0.85);
    this.scene.add(this.hemiLight);

    // 2. Main Directional Sun Light
    this.sunLight = new THREE.DirectionalLight(0xfff8ee, 1.4);
    this.sunLight.position.set(30, 45, 25);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 100;
    this.sunLight.shadow.camera.left = -28;
    this.sunLight.shadow.camera.right = 28;
    this.sunLight.shadow.camera.top = 28;
    this.sunLight.shadow.camera.bottom = -28;
    this.sunLight.shadow.bias = -0.001;
    this.scene.add(this.sunLight);

    // 3. Subtle Ambient Light
    this.ambientLight = new THREE.AmbientLight(0xdde5db, 0.45);
    this.scene.add(this.ambientLight);
  }

  initClouds() {
    const cloudGroup = new THREE.Group();
    cloudGroup.name = "orbiting_clouds";

    const cloudCount = 8;
    const cloudMat = createToonMaterial('#FFFFFF', {
      transparent: true,
      opacity: 0.95
    });

    for (let i = 0; i < cloudCount; i++) {
      const singleCloud = new THREE.Group();
      const clusterSize = 4 + Math.floor(Math.random() * 3);

      for (let j = 0; j < clusterSize; j++) {
        const r = 0.8 + Math.random() * 0.7;
        const puffGeo = new THREE.DodecahedronGeometry(r, 0);
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        puff.position.set((j - 1.5) * 0.9, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.6);
        applyToonStyle(puff, '#FFFFFF', { outlineThickness: 0.025 });
        singleCloud.add(puff);
      }

      // Position in orbital ring around planet
      const theta = (i / cloudCount) * Math.PI * 2;
      const phi = (Math.random() - 0.5) * 0.8;
      const dist = this.planet.radius + 6.5 + Math.random() * 2.0;

      singleCloud.position.set(
        dist * Math.cos(theta) * Math.cos(phi),
        dist * Math.sin(phi),
        dist * Math.sin(theta) * Math.cos(phi)
      );

      // Orient cloud flat to sphere
      const up = singleCloud.position.clone().normalize();
      singleCloud.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);

      cloudGroup.add(singleCloud);
      this.clouds.push({
        group: singleCloud,
        orbitSpeed: 0.04 + Math.random() * 0.03,
        axis: new THREE.Vector3(Math.sin(i), 1, Math.cos(i)).normalize()
      });
    }

    this.cloudSystem = cloudGroup;
    this.group.add(cloudGroup);
  }

  initStarfield() {
    const starCount = 300;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      // Outer sphere
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 90 + Math.random() * 30;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Soft warm star colors
      const starColor = Math.random() > 0.4 ? new THREE.Color(PALETTE.gold) : new THREE.Color('#FFFFFF');
      colors[i * 3] = starColor.r;
      colors[i * 3 + 1] = starColor.g;
      colors[i * 3 + 2] = starColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 1.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.35 // dimmer by day, bright at night
    });

    this.stars = new THREE.Points(geometry, starMat);
    this.group.add(this.stars);

    // Celestial Moon
    const moonGeo = new THREE.DodecahedronGeometry(2.4, 0);
    const moonMat = createToonMaterial('#FFF7D6', {
      emissive: new THREE.Color('#FFF7D6'),
      emissiveIntensity: 0.85
    });
    this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.moonMesh.position.set(-35, 45, -30);
    applyToonStyle(this.moonMesh, '#FFF7D6', { outlineThickness: 0.05 });
    this.moonMesh.visible = false;
    this.group.add(this.moonMesh);
  }

  setDayNightMode(isNight) {
    this.isNightMode = isNight;
    if (isNight) {
      this.hemiLight.color.setHex(0x2a3d66);
      this.hemiLight.groundColor.setHex(0x132338);
      this.hemiLight.intensity = 0.55;

      this.sunLight.color.setHex(0x90b4ce);
      this.sunLight.intensity = 0.65;
      this.sunLight.position.set(-30, 40, -25);

      this.ambientLight.color.setHex(0x1d2a44);
      this.ambientLight.intensity = 0.4;

      if (this.stars) {
        this.stars.material.opacity = 0.95;
        this.stars.material.size = 1.8;
      }
      if (this.moonMesh) this.moonMesh.visible = true;

      this.scene.background = new THREE.Color('#0D1B2A');
      document.body.classList.add('night-theme');
    } else {
      this.hemiLight.color.setHex(0xe8f4f8);
      this.hemiLight.groundColor.setHex(0x81bfbc);
      this.hemiLight.intensity = 0.85;

      this.sunLight.color.setHex(0xfff8ee);
      this.sunLight.intensity = 1.4;
      this.sunLight.position.set(30, 45, 25);

      this.ambientLight.color.setHex(0xdde5db);
      this.ambientLight.intensity = 0.45;

      if (this.stars) {
        this.stars.material.opacity = 0.35;
        this.stars.material.size = 1.2;
      }
      if (this.moonMesh) this.moonMesh.visible = false;

      this.scene.background = new THREE.Color('#A3D8D6');
      document.body.classList.remove('night-theme');
    }
  }

  update(delta, time) {
    // Orbit clouds gently around the planet
    if (this.cloudSystem) {
      this.cloudSystem.rotation.y = time * 0.02;
    }

    // Slow starfield rotation
    if (this.stars) {
      this.stars.rotation.y = time * 0.005;
      this.stars.rotation.x = time * 0.002;
    }

    if (this.moonMesh && this.isNightMode) {
      this.moonMesh.rotation.y = time * 0.1;
    }
  }
}
