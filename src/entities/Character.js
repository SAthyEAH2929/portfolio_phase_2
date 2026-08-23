/**
 * Character Module
 * Low-poly wanderer character with procedural walk animation, jumping hops,
 * backpack, scarf, and spherical shadow projector.
 */

import * as THREE from 'three';
import { PALETTE, applyToonStyle, createToonMaterial } from '../world/Shaders.js';

export class Character {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = "player_character";

    this.walkCycle = 0;
    this.isMoving = false;
    this.isJumping = false;

    this.buildMesh();
    this.buildBlobShadow();

    this.scene.add(this.group);
  }

  buildMesh() {
    this.modelRoot = new THREE.Group();
    this.modelRoot.position.y = 0.65; // Center of mass offset

    // 1. Torso / Jacket (Sage / Terracotta blend)
    const bodyGeo = new THREE.BoxGeometry(0.55, 0.65, 0.4);
    this.bodyMesh = new THREE.Mesh(bodyGeo, createToonMaterial(PALETTE.terracotta));
    this.bodyMesh.position.y = 0.35;
    applyToonStyle(this.bodyMesh, PALETTE.terracotta, { outlineThickness: 0.025 });
    this.modelRoot.add(this.bodyMesh);

    // Backpack
    const packGeo = new THREE.BoxGeometry(0.42, 0.48, 0.25);
    const packMesh = new THREE.Mesh(packGeo, createToonMaterial(PALETTE.woodDark));
    packMesh.position.set(0, 0.35, -0.28);
    applyToonStyle(packMesh, PALETTE.woodDark, { outlineThickness: 0.02 });
    this.modelRoot.add(packMesh);

    // Scarf around neck (Teal)
    const scarfGeo = new THREE.BoxGeometry(0.58, 0.16, 0.45);
    const scarfMesh = new THREE.Mesh(scarfGeo, createToonMaterial(PALETTE.teal));
    scarfMesh.position.set(0, 0.72, 0);
    applyToonStyle(scarfMesh, PALETTE.teal, { outlineThickness: 0.02 });
    this.modelRoot.add(scarfMesh);

    // 2. Head & Helmet/Face
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.0, 0);

    const headGeo = new THREE.DodecahedronGeometry(0.38, 0);
    const headMesh = new THREE.Mesh(headGeo, createToonMaterial(PALETTE.sand));
    applyToonStyle(headMesh, PALETTE.sand, { outlineThickness: 0.025 });
    this.headGroup.add(headMesh);

    // Cute Dark Eyes / Visor
    const eyeGeo = new THREE.BoxGeometry(0.1, 0.08, 0.04);
    const eyeMat = createToonMaterial(PALETTE.inkOutline);
    
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.13, 0.05, 0.35);
    this.headGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.13, 0.05, 0.35);
    this.headGroup.add(rightEye);

    // Cute Feather / Antenna on top
    const antGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 4);
    const ant = new THREE.Mesh(antGeo, createToonMaterial(PALETTE.gold));
    ant.position.set(0, 0.45, 0);
    this.headGroup.add(ant);

    this.modelRoot.add(this.headGroup);

    // 3. Limbs
    const legGeo = new THREE.BoxGeometry(0.2, 0.45, 0.22);
    const legMat = createToonMaterial(PALETTE.slate);

    // Left Leg
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.16, 0.05, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, legMat);
    leftLegMesh.position.y = -0.22;
    applyToonStyle(leftLegMesh, PALETTE.slate, { outlineThickness: 0.02 });
    this.leftLeg.add(leftLegMesh);
    this.modelRoot.add(this.leftLeg);

    // Right Leg
    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.16, 0.05, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, legMat);
    rightLegMesh.position.y = -0.22;
    applyToonStyle(rightLegMesh, PALETTE.slate, { outlineThickness: 0.02 });
    this.rightLeg.add(rightLegMesh);
    this.modelRoot.add(this.rightLeg);

    // Arms
    const armGeo = new THREE.BoxGeometry(0.15, 0.42, 0.16);
    const armMat = createToonMaterial(PALETTE.terracotta);

    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.36, 0.55, 0);
    const leftArmMesh = new THREE.Mesh(armGeo, armMat);
    leftArmMesh.position.y = -0.2;
    applyToonStyle(leftArmMesh, PALETTE.terracotta, { outlineThickness: 0.02 });
    this.leftArm.add(leftArmMesh);
    this.modelRoot.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.36, 0.55, 0);
    const rightArmMesh = new THREE.Mesh(armGeo, armMat);
    rightArmMesh.position.y = -0.2;
    applyToonStyle(rightArmMesh, PALETTE.terracotta, { outlineThickness: 0.02 });
    this.rightArm.add(rightArmMesh);
    this.modelRoot.add(this.rightArm);

    this.group.add(this.modelRoot);
  }

  buildBlobShadow() {
    // Stylized soft ground blob shadow projected beneath player
    const shadowGeo = new THREE.CircleGeometry(0.65, 16);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0x1a2624),
      transparent: true,
      opacity: 0.4,
      depthWrite: false
    });
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.y = 0.02;
    this.group.add(this.shadowMesh);
  }

  updateAnimation(isMoving, isRunning, isJumping, delta, time) {
    this.isMoving = isMoving;
    this.isJumping = isJumping;

    if (isJumping) {
      // Jumping pose: legs tucked slightly, arms raised
      this.leftLeg.rotation.x = -0.4;
      this.rightLeg.rotation.x = -0.3;
      this.leftArm.rotation.x = 2.4;
      this.rightArm.rotation.x = 2.4;
      this.modelRoot.position.y = 0.65 + Math.sin(time * 10) * 0.05;
      this.shadowMesh.scale.setScalar(0.7);
      return;
    }

    if (isMoving) {
      const speed = isRunning ? 16.0 : 10.0;
      this.walkCycle += delta * speed;

      const legSwing = Math.sin(this.walkCycle) * 0.75;
      const armSwing = Math.sin(this.walkCycle) * 0.65;
      const bodyBob = Math.abs(Math.sin(this.walkCycle * 2)) * 0.08;

      this.leftLeg.rotation.x = legSwing;
      this.rightLeg.rotation.x = -legSwing;

      this.leftArm.rotation.x = -armSwing;
      this.rightArm.rotation.x = armSwing;

      this.modelRoot.position.y = 0.65 + bodyBob;
      this.bodyMesh.rotation.z = Math.sin(this.walkCycle) * 0.05;
      this.headGroup.rotation.y = Math.sin(this.walkCycle) * 0.08;
      this.shadowMesh.scale.setScalar(1.0 + bodyBob * 0.5);
    } else {
      // Idle breathing animation
      const breath = Math.sin(time * 2.5) * 0.03;
      this.modelRoot.position.y = 0.65 + breath;
      this.leftLeg.rotation.x = 0;
      this.rightLeg.rotation.x = 0;
      this.leftArm.rotation.x = Math.sin(time * 2.0) * 0.05;
      this.rightArm.rotation.x = -Math.sin(time * 2.0) * 0.05;
      this.headGroup.rotation.y = Math.sin(time * 1.2) * 0.06;
      this.shadowMesh.scale.setScalar(1.0);
    }
  }

  setHeading(angle) {
    this.modelRoot.rotation.y = angle;
  }
}
