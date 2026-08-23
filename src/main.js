/**
 * Main Application Orchestrator
 * Bootstraps the 3D planet world, character controller, follow camera,
 * interactive raycaster, HUD, modal system, and audio engine.
 */

import * as THREE from 'three';
import { Planet } from './world/Planet.js';
import { Atmosphere } from './world/Atmosphere.js';
import { Zones } from './world/Zones.js';
import { Scenery } from './entities/Scenery.js';
import { Character } from './entities/Character.js';
import { SphericalControls } from './controllers/SphericalControls.js';
import { CameraController } from './controllers/CameraController.js';
import { SoundManager, soundManager } from './audio/SoundManager.js';
import { ModalManager } from './ui/ModalManager.js';
import { HUD } from './ui/HUD.js';
import { Joystick } from './ui/Joystick.js';
import { ReaderMode } from './ui/ReaderMode.js';
import { portfolioData } from './data/portfolioData.js';

class PortfolioApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.loadingScreen = document.getElementById('loading-screen');
    this.loadingBar = document.getElementById('loading-bar-fill');

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.initScene();
    this.initSystems();
    this.initInteraction();
    this.initResizeListener();
    this.animateLoading();
  }

  initScene() {
    // 1. Three.js Scene & Camera
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      250
    );

    // 2. WebGL Renderer
    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: true
      });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.05;
      this.container.appendChild(this.renderer.domElement);
    } catch (e) {
      console.error("WebGL failed to initialize:", e);
      const fallback = document.getElementById('webgl-error');
      if (fallback) fallback.classList.remove('hidden');
      return;
    }
  }

  initSystems() {
    // 3. Core World Systems
    this.planet = new Planet(this.scene);
    this.atmosphere = new Atmosphere(this.scene, this.planet);
    this.zones = new Zones(this.scene, this.planet);
    this.scenery = new Scenery(this.scene, this.planet);

    // 4. Player & Controls
    this.character = new Character(this.scene);
    this.cameraController = new CameraController(this.camera, this.renderer.domElement);
    this.controls = new SphericalControls(this.character, this.planet, this.cameraController);

    // 5. UI Managers
    this.modalManager = new ModalManager();

    this.hud = new HUD({
      onWarp: (zoneId) => this.warpToZone(zoneId),
      onToggleDayNight: () => {
        const nextState = !this.atmosphere.isNightMode;
        this.atmosphere.setDayNightMode(nextState);
        return nextState;
      },
      onToggleReader: () => this.readerMode.toggle(),
      onOpenModal: (type, data) => this.openModal(type, data)
    });

    this.readerMode = new ReaderMode((zoneId) => this.warpToZone(zoneId));

    this.joystick = new Joystick(this.controls, () => {
      // On touch inspect button
      if (this.hud.nearbyInteractive) {
        const meta = this.hud.nearbyInteractive.meta;
        this.openModal(meta.type, meta);
      }
    });

    // Expose app instance globally for inline modal action buttons
    window.portfolioApp = this;
  }

  initInteraction() {
    // Brand home logo click
    const brandBtn = document.getElementById('btn-brand-home');
    if (brandBtn) {
      brandBtn.addEventListener('click', () => this.warpToZone('home'));
    }

    // Direct Click / Tap Raycaster on 3D Objects
    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.renderer.domElement.addEventListener('pointerup', (e) => {
      // Ignore if it was a camera drag
      const dx = Math.abs(e.clientX - this.pointerDownPos.x);
      const dy = Math.abs(e.clientY - this.pointerDownPos.y);
      if (dx > 6 || dy > 6) return;

      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.zones.interactiveObjects, true);

      if (intersects.length > 0) {
        // Find top interactive object
        let hitObj = intersects[0].object;
        while (hitObj && !hitObj.userData.interactive && hitObj.parent) {
          hitObj = hitObj.parent;
        }

        if (hitObj && hitObj.userData && hitObj.userData.meta) {
          const meta = hitObj.userData.meta;
          this.openModal(meta.type, meta);
        }
      }
    });
  }

  warpToZone(zoneId) {
    const zoneMeta = this.zones.getZoneById(zoneId);
    if (!zoneMeta) return;

    // Teleport player & sweep camera
    this.controls.teleportTo(zoneMeta.angle, 0);
    this.cameraController.warpToZone(zoneMeta.worldPos, () => {
      this.hud.setCurrentZone(zoneId);
    });
    this.hud.setCurrentZone(zoneId);
  }

  openModal(type, data = {}) {
    this.modalManager.open(type, data);
  }

  initResizeListener() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
  }

  animateLoading() {
    let progress = 10;
    const interval = setInterval(() => {
      progress += Math.random() * 25;
      if (this.loadingBar) {
        this.loadingBar.style.width = `${Math.min(100, progress)}%`;
      }

      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          if (this.loadingScreen) {
            this.loadingScreen.classList.add('fade-out');
          }
          // Start render loop
          this.startRenderLoop();
        }, 350);
      }
    }, 120);
  }

  startRenderLoop() {
    const render = () => {
      requestAnimationFrame(render);

      const delta = Math.min(this.clock.getDelta(), 0.1);
      const elapsedTime = this.clock.getElapsedTime();

      // 1. Update Physics & Movement
      this.controls.update(delta, elapsedTime);

      // 2. Update Camera Tracking
      this.cameraController.update(this.character, delta);

      // 3. Update Dynamic Environment & Landmarks
      this.planet.update(elapsedTime);
      this.atmosphere.update(delta, elapsedTime);
      this.zones.update(elapsedTime);
      this.scenery.update(elapsedTime);

      // 4. Check Proximity to Landmark Zones
      this.checkZoneProximity();

      // 5. Render Three.js Scene
      this.renderer.render(this.scene, this.camera);
    };

    render();
  }

  checkZoneProximity() {
    const playerPos = this.character.group.position;
    let closestZone = null;
    let minDistance = Infinity;

    this.zones.zoneMarkers.forEach(marker => {
      const dist = playerPos.distanceTo(marker.worldPos);
      if (dist < minDistance) {
        minDistance = dist;
        closestZone = marker;
      }
    });

    if (closestZone) {
      this.hud.setCurrentZone(closestZone.id);

      // If very close to landmark, show interaction banner
      if (minDistance < 5.2) {
        this.hud.showInteractionPrompt({
          type: closestZone.id,
          title: closestZone.name
        });
      } else {
        this.hud.hideInteractionPrompt();
      }
    }
  }
}

// Initialize Application when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  new PortfolioApp();
});
