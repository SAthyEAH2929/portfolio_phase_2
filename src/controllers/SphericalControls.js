/**
 * Spherical Controls Module
 * Handles spherical gravity, geodesic surface movement, jumping, input handling,
 * and smooth character alignment across all 360 degrees of the planet.
 */

import * as THREE from 'three';
import { soundManager } from '../audio/SoundManager.js';

export class SphericalControls {
  constructor(character, planet, cameraController) {
    this.character = character;
    this.planet = planet;
    this.cameraController = cameraController;

    // Movement tuning
    this.walkSpeed = 7.5;
    this.runSpeed = 12.5;
    this.turnSpeed = 14.0;
    this.jumpForce = 8.5;
    this.gravity = 24.0;

    // State
    this.position = new THREE.Vector3(0, this.planet.radius, 0); // Start at top/landing
    this.velocity = new THREE.Vector3();
    this.up = new THREE.Vector3(0, 1, 0);
    this.forward = new THREE.Vector3(0, 0, 1);
    this.right = new THREE.Vector3(1, 0, 0);

    this.jumpHeight = 0;
    this.verticalVelocity = 0;
    this.isGrounded = true;
    this.isMoving = false;
    this.isRunning = false;

    this.footstepTimer = 0;

    // Input States
    this.input = {
      forward: 0,
      right: 0,
      sprint: false,
      jump: false
    };

    // Virtual Joystick / External Input
    this.externalInput = { x: 0, y: 0 };

    this.initKeyboardListeners();
    this.teleportTo(0, 0); // Initialize position at angle 0
  }

  initKeyboardListeners() {
    this.keys = {};

    window.addEventListener('keydown', (e) => {
      // Don't capture keys when typing in an active input/textarea
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

      this.keys[e.code] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        this.requestJump();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  requestJump() {
    if (this.isGrounded) {
      this.verticalVelocity = this.jumpForce;
      this.isGrounded = false;
      soundManager.playJump();
    }
  }

  setJoystickInput(x, y) {
    this.externalInput.x = x;
    this.externalInput.y = y;
  }

  teleportTo(angleRad, latRad = 0) {
    const targetPos = this.planet.getSurfacePoint(angleRad, latRad, 0);
    this.position.copy(targetPos);
    this.up.copy(targetPos).normalize();
    this.jumpHeight = 0;
    this.verticalVelocity = 0;
    this.isGrounded = true;
    this.updateCharacterTransform();
  }

  update(delta, time) {
    // 1. Gather Keyboard Input
    let inZ = 0;
    let inX = 0;

    if (this.keys['KeyW'] || this.keys['ArrowUp']) inZ += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) inZ -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) inX += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) inX -= 1;

    // Combine with virtual joystick if present
    if (Math.abs(this.externalInput.x) > 0.05 || Math.abs(this.externalInput.y) > 0.05) {
      inX = this.externalInput.x;
      inZ = this.externalInput.y;
    }

    this.isRunning = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight']);
    const moveMag = Math.sqrt(inX * inX + inZ * inZ);

    this.isMoving = moveMag > 0.1;

    // 2. Compute Tangent Basis on the Sphere
    this.up.copy(this.position).normalize();

    // Get camera's forward and right vectors projected onto tangent plane
    const camPos = this.cameraController.camera.position;
    let camForward = this.position.clone().sub(camPos).normalize();
    // Project camForward onto tangent plane perpendicular to this.up
    camForward.sub(this.up.clone().multiplyScalar(camForward.dot(this.up))).normalize();
    const camRight = new THREE.Vector3().crossVectors(camForward, this.up).normalize();

    // Tangent desired movement direction
    let moveDir = new THREE.Vector3();
    if (this.isMoving) {
      moveDir.addScaledVector(camForward, inZ);
      moveDir.addScaledVector(camRight, inX);
      moveDir.normalize();
    }

    // 3. Integrate Geodesic Spherical Movement
    if (this.isMoving) {
      const speed = (this.isRunning ? this.runSpeed : this.walkSpeed) * Math.min(1.0, moveMag);
      const moveDist = speed * delta;
      const angleDelta = moveDist / this.planet.radius;

      // Rotation axis on sphere is Up x MoveDir
      const rotAxis = new THREE.Vector3().crossVectors(this.up, moveDir).normalize();
      const rotQuat = new THREE.Quaternion().setFromAxisAngle(rotAxis, angleDelta);

      // Rotate position along sphere surface
      this.position.applyQuaternion(rotQuat);
      this.position.normalize().multiplyScalar(this.planet.radius);
      this.up.copy(this.position).normalize();

      // Footstep sound cadence
      this.footstepTimer += delta * (this.isRunning ? 4.5 : 3.0);
      if (this.footstepTimer > 1.0) {
        this.footstepTimer = 0;
        if (this.isGrounded) soundManager.playFootstep();
      }
    }

    // 4. Vertical Jump Physics
    if (!this.isGrounded) {
      this.verticalVelocity -= this.gravity * delta;
      this.jumpHeight += this.verticalVelocity * delta;

      if (this.jumpHeight <= 0) {
        this.jumpHeight = 0;
        this.verticalVelocity = 0;
        this.isGrounded = true;
      }
    }

    // 5. Update Visual Character Transform & Alignment
    this.updateCharacterTransform(moveDir, delta);

    // 6. Update Character Animation State
    this.character.updateAnimation(
      this.isMoving,
      this.isRunning,
      !this.isGrounded,
      delta,
      time
    );
  }

  updateCharacterTransform(moveDir, delta = 0.016) {
    // World position with jump elevation
    const finalPos = this.position.clone().addScaledVector(this.up, this.jumpHeight);
    this.character.group.position.copy(finalPos);

    // Orient character Up vector to planet normal
    const currentQuat = this.character.group.quaternion;
    const targetQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.up);
    currentQuat.slerp(targetQuat, 0.25);

    // Turn character towards movement direction in tangent space
    if (moveDir && this.isMoving) {
      // Calculate local forward angle relative to character orientation
      const forwardInLocal = moveDir.clone().applyQuaternion(targetQuat.clone().invert());
      const heading = Math.atan2(forwardInLocal.x, forwardInLocal.z);
      this.character.setHeading(heading);
    }
  }
}
