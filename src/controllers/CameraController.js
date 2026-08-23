/**
 * Camera Controller Module
 * Manages 3rd-person spherical curvature follow camera, user drag-to-orbit,
 * pinch/wheel zoom, and smooth cinematic zone warp transitions.
 */

import * as THREE from 'three';
import { soundManager } from '../audio/SoundManager.js';

export class CameraController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    // Orbit parameters
    this.distance = 9.5;
    this.minDistance = 6.0;
    this.maxDistance = 16.0;
    this.azimuth = 0;   // Horizontal orbit angle relative to player
    this.elevation = 0.42; // Vertical elevation angle above tangent plane (radians)
    this.minElevation = 0.15;
    this.maxElevation = 1.25;

    // Follow smoothing
    this.targetLookAt = new THREE.Vector3();
    this.currentLookAt = new THREE.Vector3();
    this.currentCameraPos = new THREE.Vector3(0, 30, 0);

    // Warp animation state
    this.isWarping = false;
    this.warpProgress = 0;
    this.warpDuration = 1.6;
    this.warpStartPos = new THREE.Vector3();
    this.warpTargetPos = new THREE.Vector3();
    this.warpStartLookAt = new THREE.Vector3();
    this.warpTargetLookAt = new THREE.Vector3();
    this.warpCallback = null;

    // Mouse / Pointer Drag state
    this.isDragging = false;
    this.prevPointer = { x: 0, y: 0 };

    this.initInteractionListeners();
  }

  initInteractionListeners() {
    // Mouse Drag to Orbit
    this.domElement.addEventListener('pointerdown', (e) => {
      // Ignore if clicking on UI
      if (e.target.closest('#hud-container') || e.target.closest('.modal-backdrop') || e.target.closest('#joystick-container')) return;
      this.isDragging = true;
      this.prevPointer = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging || this.isWarping) return;
      const dx = e.clientX - this.prevPointer.x;
      const dy = e.clientY - this.prevPointer.y;
      this.prevPointer = { x: e.clientX, y: e.clientY };

      this.azimuth -= dx * 0.006;
      this.elevation = THREE.MathUtils.clamp(
        this.elevation + dy * 0.005,
        this.minElevation,
        this.maxElevation
      );
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    // Scroll wheel zoom
    this.domElement.addEventListener('wheel', (e) => {
      if (this.isWarping) return;
      this.distance = THREE.MathUtils.clamp(
        this.distance + e.deltaY * 0.008,
        this.minDistance,
        this.maxDistance
      );
    }, { passive: true });
  }

  /**
   * Smoothly fly the camera and player to a target zone on the planet
   */
  warpToZone(targetWorldPos, onComplete) {
    this.isWarping = true;
    this.warpProgress = 0;
    this.warpCallback = onComplete;

    soundManager.playWarp();

    // Start positions
    this.warpStartPos.copy(this.camera.position);
    this.warpStartLookAt.copy(this.currentLookAt);

    // Compute target camera position along the sphere normal
    const targetNormal = targetWorldPos.clone().normalize();
    const upOffset = targetNormal.clone().multiplyScalar(this.distance * Math.sin(this.elevation));
    const backOffset = targetNormal.clone().multiplyScalar(this.distance * Math.cos(this.elevation));
    
    this.warpTargetLookAt.copy(targetWorldPos).addScaledVector(targetNormal, 1.2);
    this.warpTargetPos.copy(targetWorldPos).add(upOffset).add(backOffset);
  }

  update(character, delta) {
    const playerPos = character.group.position;
    const playerNormal = playerPos.clone().normalize();

    if (this.isWarping) {
      this.warpProgress += delta / this.warpDuration;
      // Smooth ease in-out cubic
      const t = THREE.MathUtils.smoothstep(this.warpProgress, 0, 1);

      // Arc outward during transition for dramatic planetary view
      const midArc = Math.sin(t * Math.PI) * 12.0;
      
      this.camera.position.lerpVectors(this.warpStartPos, this.warpTargetPos, t);
      this.camera.position.addScaledVector(this.camera.position.clone().normalize(), midArc * delta * 2);

      this.currentLookAt.lerpVectors(this.warpStartLookAt, this.warpTargetLookAt, t);
      this.camera.lookAt(this.currentLookAt);

      if (this.warpProgress >= 1.0) {
        this.isWarping = false;
        if (this.warpCallback) this.warpCallback();
      }
      return;
    }

    // Normal 3rd-person spherical follow mode
    this.targetLookAt.copy(playerPos).addScaledVector(playerNormal, 1.2);
    this.currentLookAt.lerp(this.targetLookAt, 0.12);

    // Calculate Camera position in spherical coordinate frame of the player
    // Tangent coordinate system on sphere
    let refForward = new THREE.Vector3(0, 0, 1);
    if (Math.abs(playerNormal.dot(refForward)) > 0.9) {
      refForward.set(1, 0, 0);
    }
    const right = new THREE.Vector3().crossVectors(refForward, playerNormal).normalize();
    const forward = new THREE.Vector3().crossVectors(playerNormal, right).normalize();

    // Apply azimuth rotation
    const rotForward = forward.clone()
      .applyAxisAngle(playerNormal, this.azimuth);
    const rotRight = right.clone()
      .applyAxisAngle(playerNormal, this.azimuth);

    // Desired camera position
    const desiredPos = playerPos.clone()
      .addScaledVector(playerNormal, Math.sin(this.elevation) * this.distance)
      .addScaledVector(rotForward, -Math.cos(this.elevation) * this.distance);

    // Smoothly damp camera position
    this.camera.position.lerp(desiredPos, 0.12);

    // Up vector aligns smoothly with player's sphere normal
    this.camera.up.lerp(playerNormal, 0.15);
    this.camera.lookAt(this.currentLookAt);
  }
}
