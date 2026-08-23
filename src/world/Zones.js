/**
 * Zones Module
 * Builds the 5 interactive 3D landmark locations on the spherical planet:
 * 1. Home (Landing Camp & Campfire)
 * 2. About (Game Dev Cabin & Studio Desk)
 * 3. Projects (Arcade Plaza with Interactive Game Displays)
 * 4. Skills (Botanical Workshop & Glowing Crystal Flora)
 * 5. Contact (Coastal Pier, Lighthouse & Red Mailbox)
 */

import * as THREE from 'three';
import { PALETTE, applyToonStyle, createToonMaterial } from './Shaders.js';
import { portfolioData } from '../data/portfolioData.js';

export class Zones {
  constructor(scene, planet) {
    this.scene = scene;
    this.planet = planet;
    this.group = new THREE.Group();
    this.group.name = "landmark_zones";

    this.interactiveObjects = []; // Meshes clickable via raycaster
    this.zoneMarkers = [];        // Zone metadata with world coordinates for proximity & camera
    this.animatedProps = [];      // Objects with custom update ticks

    this.buildHomeZone();
    this.buildAboutZone();
    this.buildProjectsZone();
    this.buildSkillsZone();
    this.buildContactZone();

    this.scene.add(this.group);
  }

  /**
   * Helper to place and orient an object onto the planet's spherical surface
   */
  placeOnSurface(object, angleRad, latRad = 0, extraHeight = 0) {
    const pos = this.planet.getSurfacePoint(angleRad, latRad, extraHeight);
    object.position.copy(pos);

    // Align local +Y with the surface normal vector (pointing out from planet center)
    const normal = pos.clone().normalize();
    const alignQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
    object.quaternion.copy(alignQuat);

    return pos;
  }

  // ==========================================
  // ZONE 1: HOME / LANDING CAMP (Angle = 0°)
  // ==========================================
  buildHomeZone() {
    const angle = portfolioData.zones[0].angle;
    const zoneGroup = new THREE.Group();
    zoneGroup.name = "zone_home";

    // 1. Stone Plaza Base
    const plazaGeo = new THREE.CylinderGeometry(3.5, 3.8, 0.4, 16);
    const plazaMesh = new THREE.Mesh(plazaGeo, createToonMaterial(PALETTE.sandDark));
    applyToonStyle(plazaMesh, PALETTE.sandDark, { outlineThickness: 0.04 });
    zoneGroup.add(plazaMesh);

    // Decorative Compass Inlay
    const starGeo = new THREE.CylinderGeometry(1.6, 1.8, 0.45, 8);
    const starMesh = new THREE.Mesh(starGeo, createToonMaterial(PALETTE.terracotta));
    starMesh.rotation.y = Math.PI / 8;
    applyToonStyle(starMesh, PALETTE.terracotta, { outlineThickness: 0.03 });
    zoneGroup.add(starMesh);

    // 2. Cozy Campfire
    const fireGroup = new THREE.Group();
    fireGroup.position.set(0, 0.3, 0);

    // Fire Pit Stones
    const stoneRingGeo = new THREE.DodecahedronGeometry(0.2, 0);
    const stoneMat = createToonMaterial(PALETTE.stoneDark);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const s = new THREE.Mesh(stoneRingGeo, stoneMat);
      s.position.set(Math.cos(a) * 0.75, 0.05, Math.sin(a) * 0.75);
      fireGroup.add(s);
    }

    // Wooden Logs
    const logGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.9, 6);
    const logMat = createToonMaterial(PALETTE.woodDark);
    for (let i = 0; i < 3; i++) {
      const log = new THREE.Mesh(logGeo, logMat);
      log.rotation.x = Math.PI / 2;
      log.rotation.z = (i * Math.PI) / 3;
      log.position.y = 0.1;
      fireGroup.add(log);
    }

    // Low-poly Flame Crystals
    const flameGeo = new THREE.ConeGeometry(0.25, 0.6, 5);
    const flameMat = createToonMaterial(PALETTE.fireGlow, {
      emissive: new THREE.Color(PALETTE.fireGlow),
      emissiveIntensity: 0.8
    });
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.y = 0.35;
    fireGroup.add(flame);

    // Campfire Point Light
    const fireLight = new THREE.PointLight(0xff9f1c, 1.8, 8, 1.5);
    fireLight.position.set(0, 0.8, 0);
    fireGroup.add(fireLight);

    // Animated Smoke Puffs
    const smokePuffs = [];
    const smokeGeo = new THREE.DodecahedronGeometry(0.18, 0);
    const smokeMat = createToonMaterial('#EEEEEE', { transparent: true, opacity: 0.65 });
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(smokeGeo, smokeMat);
      puff.position.set((Math.random() - 0.5) * 0.2, 0.6 + i * 0.35, (Math.random() - 0.5) * 0.2);
      puff.scale.setScalar(0.7 + i * 0.25);
      puff.userData = { initialY: 0.6 + i * 0.35, offset: i * 1.5 };
      fireGroup.add(puff);
      smokePuffs.push(puff);
    }

    this.animatedProps.push({
      update: (time) => {
        // Fire flicker
        fireLight.intensity = 1.6 + Math.sin(time * 12) * 0.4;
        flame.scale.set(
          1 + Math.sin(time * 10) * 0.15,
          1 + Math.cos(time * 14) * 0.2,
          1 + Math.sin(time * 10) * 0.15
        );
        // Smoke rise
        smokePuffs.forEach(puff => {
          const t = (time * 0.8 + puff.userData.offset) % 3.0;
          puff.position.y = puff.userData.initialY + t * 0.45;
          puff.position.x = Math.sin(time + puff.userData.offset) * 0.12;
          puff.material.opacity = Math.max(0, 0.7 - (t / 3.0) * 0.7);
        });
      }
    });

    zoneGroup.add(fireGroup);

    // 3. Stargazer Telescope on Tripod
    const teleGroup = new THREE.Group();
    teleGroup.position.set(1.8, 0.2, -1.2);
    teleGroup.rotation.y = -Math.PI / 4;

    const tubeGeo = new THREE.CylinderGeometry(0.12, 0.18, 1.2, 8);
    const tubeMesh = new THREE.Mesh(tubeGeo, createToonMaterial(PALETTE.gold));
    tubeMesh.rotation.x = Math.PI / 3;
    tubeMesh.position.y = 1.0;
    applyToonStyle(tubeMesh, PALETTE.gold, { outlineThickness: 0.03 });
    teleGroup.add(tubeMesh);

    const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.1, 4);
    const legMat = createToonMaterial(PALETTE.woodDark);
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.rotation.z = 0.35;
      leg.rotation.y = (i * Math.PI * 2) / 3;
      leg.position.set(0, 0.5, 0);
      teleGroup.add(leg);
    }
    zoneGroup.add(teleGroup);

    // 4. Welcome Signpost / Arch
    const signGroup = this.createSignpost("🏕️ Home Camp", "Welcome traveler! Explore my 3D planet.");
    signGroup.position.set(-1.8, 0.2, 1.2);
    signGroup.rotation.y = Math.PI / 3;
    zoneGroup.add(signGroup);

    // Place zone onto sphere
    const worldPos = this.placeOnSurface(zoneGroup, angle, 0, 0);
    this.group.add(zoneGroup);

    // Register interactive trigger
    this.registerInteractive(plazaMesh, {
      zoneId: "home",
      title: "Landing Camp",
      type: "home"
    });

    this.zoneMarkers.push({
      id: "home",
      name: portfolioData.zones[0].name,
      angle: angle,
      worldPos: worldPos,
      cameraOffset: new THREE.Vector3(0, 4, 11)
    });
  }

  // ==========================================
  // ZONE 2: ABOUT / DEVELOPER CABIN (Angle = 72°)
  // ==========================================
  buildAboutZone() {
    const angle = portfolioData.zones[1].angle;
    const zoneGroup = new THREE.Group();
    zoneGroup.name = "zone_about";

    // 1. Cabin Platform
    const platformGeo = new THREE.BoxGeometry(4.8, 0.4, 4.2);
    const platformMesh = new THREE.Mesh(platformGeo, createToonMaterial(PALETTE.woodLight));
    applyToonStyle(platformMesh, PALETTE.woodLight, { outlineThickness: 0.04 });
    zoneGroup.add(platformMesh);

    // 2. Cozy Wooden Cabin Building
    const cabinGroup = new THREE.Group();
    cabinGroup.position.set(0, 0.2, -0.6);

    // Cabin Walls
    const wallGeo = new THREE.BoxGeometry(3.6, 2.2, 2.8);
    const wallMesh = new THREE.Mesh(wallGeo, createToonMaterial(PALETTE.sageLight));
    wallMesh.position.y = 1.1;
    applyToonStyle(wallMesh, PALETTE.sageLight, { outlineThickness: 0.04 });
    cabinGroup.add(wallMesh);

    // Pitched Roof (Terracotta Shingle)
    const roofGeo = new THREE.ConeGeometry(3.2, 1.6, 4);
    const roofMesh = new THREE.Mesh(roofGeo, createToonMaterial(PALETTE.terracotta));
    roofMesh.position.y = 2.9;
    roofMesh.rotation.y = Math.PI / 4;
    roofMesh.scale.set(1.1, 1.0, 0.9);
    applyToonStyle(roofMesh, PALETTE.terracotta, { outlineThickness: 0.05 });
    cabinGroup.add(roofMesh);

    // Chimney with Smoke
    const chimneyGeo = new THREE.BoxGeometry(0.45, 1.2, 0.45);
    const chimneyMesh = new THREE.Mesh(chimneyGeo, createToonMaterial(PALETTE.stoneDark));
    chimneyMesh.position.set(1.0, 3.0, -0.4);
    applyToonStyle(chimneyMesh, PALETTE.stoneDark, { outlineThickness: 0.03 });
    cabinGroup.add(chimneyMesh);

    // Cabin Door (Dark Wood)
    const doorGeo = new THREE.BoxGeometry(0.8, 1.5, 0.1);
    const doorMesh = new THREE.Mesh(doorGeo, createToonMaterial(PALETTE.woodDark));
    doorMesh.position.set(0, 0.75, 1.41);
    cabinGroup.add(doorMesh);

    // Glowing Window
    const winGeo = new THREE.PlaneGeometry(0.7, 0.7);
    const winMat = createToonMaterial(PALETTE.gold, {
      emissive: new THREE.Color(PALETTE.gold),
      emissiveIntensity: 0.7
    });
    const winMesh = new THREE.Mesh(winGeo, winMat);
    winMesh.position.set(1.1, 1.2, 1.42);
    cabinGroup.add(winMesh);

    zoneGroup.add(cabinGroup);

    // 3. Outdoor Veranda Dev Desk & Glowing Unity Monitor
    const deskGroup = new THREE.Group();
    deskGroup.position.set(-1.1, 0.2, 1.2);
    deskGroup.rotation.y = -Math.PI / 6;

    // Wooden Desk
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.9), createToonMaterial(PALETTE.woodDark));
    deskTop.position.y = 0.75;
    applyToonStyle(deskTop, PALETTE.woodDark, { outlineThickness: 0.02 });
    deskGroup.add(deskTop);

    // Desk Legs
    const deskLegGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.75, 4);
    const deskLegMat = createToonMaterial(PALETTE.stoneDark);
    [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(deskLegGeo, deskLegMat);
      leg.position.set(lx, 0.375, lz);
      deskGroup.add(leg);
    });

    // Glowing Dual Monitor with Unity Engine Layout
    const monitorGeo = new THREE.BoxGeometry(0.8, 0.5, 0.06);
    const monitorMat = createToonMaterial('#2D3748', {
      emissive: new THREE.Color('#38B2AC'),
      emissiveIntensity: 0.6
    });
    const monitor = new THREE.Mesh(monitorGeo, monitorMat);
    monitor.position.set(0, 1.1, -0.15);
    deskGroup.add(monitor);

    // Tiny Coffee Mug
    const mugGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.14, 8);
    const mug = new THREE.Mesh(mugGeo, createToonMaterial(PALETTE.terracotta));
    mug.position.set(0.5, 0.86, 0.15);
    deskGroup.add(mug);

    zoneGroup.add(deskGroup);

    // Signpost
    const signGroup = this.createSignpost("🏠 About Studio", "Click to read Bio, Education & Philosophy");
    signGroup.position.set(1.8, 0.2, 1.3);
    signGroup.rotation.y = -Math.PI / 4;
    zoneGroup.add(signGroup);

    // Place zone onto sphere
    const worldPos = this.placeOnSurface(zoneGroup, angle, 0, 0);
    this.group.add(zoneGroup);

    // Register interactive click trigger
    this.registerInteractive(wallMesh, {
      zoneId: "about",
      title: "Developer Cabin (About)",
      type: "about"
    });
    this.registerInteractive(platformMesh, {
      zoneId: "about",
      title: "Developer Cabin (About)",
      type: "about"
    });

    this.zoneMarkers.push({
      id: "about",
      name: portfolioData.zones[1].name,
      angle: angle,
      worldPos: worldPos,
      cameraOffset: new THREE.Vector3(0, 4.5, 11.5)
    });
  }

  // ==========================================
  // ZONE 3: PROJECTS ARCADE (Angle = 144°)
  // ==========================================
  buildProjectsZone() {
    const angle = portfolioData.zones[2].angle;
    const zoneGroup = new THREE.Group();
    zoneGroup.name = "zone_projects";

    // 1. Arcade Plaza Platform
    const plazaGeo = new THREE.CylinderGeometry(5.2, 5.5, 0.45, 18);
    const plazaMesh = new THREE.Mesh(plazaGeo, createToonMaterial(PALETTE.stone));
    applyToonStyle(plazaMesh, PALETTE.stone, { outlineThickness: 0.05 });
    zoneGroup.add(plazaMesh);

    // 2. Project Kiosk A: Haunted House (3D Game)
    const p1Group = new THREE.Group();
    p1Group.position.set(-2.2, 0.25, 0.6);
    p1Group.rotation.y = Math.PI / 4;

    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.5, 8), createToonMaterial(PALETTE.stoneDark));
    applyToonStyle(base1, PALETTE.stoneDark, { outlineThickness: 0.03 });
    p1Group.add(base1);

    // Miniature Spooky Manor
    const houseGeo = new THREE.BoxGeometry(0.9, 1.2, 0.8);
    const houseMesh = new THREE.Mesh(houseGeo, createToonMaterial('#4A3E4D'));
    houseMesh.position.y = 0.85;
    applyToonStyle(houseMesh, '#4A3E4D', { outlineThickness: 0.03 });
    p1Group.add(houseMesh);

    const spireGeo = new THREE.ConeGeometry(0.6, 0.9, 4);
    const spireMesh = new THREE.Mesh(spireGeo, createToonMaterial('#2E2233'));
    spireMesh.position.y = 1.85;
    spireMesh.rotation.y = Math.PI / 4;
    p1Group.add(spireMesh);

    // Eerie Purple Lantern
    const light1 = new THREE.PointLight(0x9d84b7, 1.2, 4);
    light1.position.set(0, 1.5, 0.5);
    p1Group.add(light1);

    // Floating Holographic Tag
    const tag1 = this.createFloatingBadge("👻 Haunted House", "#9D84B7");
    tag1.position.set(0, 2.5, 0);
    p1Group.add(tag1);

    zoneGroup.add(p1Group);

    // 3. Project Kiosk B: BATTLE GUYS (2D Platformer)
    const p2Group = new THREE.Group();
    p2Group.position.set(0, 0.25, -2.1);

    const base2 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.5, 8), createToonMaterial(PALETTE.terracotta));
    applyToonStyle(base2, PALETTE.terracotta, { outlineThickness: 0.03 });
    p2Group.add(base2);

    // Retro Arcade Cabinet
    const arcadeGeo = new THREE.BoxGeometry(0.9, 1.4, 0.8);
    const arcadeMesh = new THREE.Mesh(arcadeGeo, createToonMaterial('#D64545'));
    arcadeMesh.position.y = 0.95;
    applyToonStyle(arcadeMesh, '#D64545', { outlineThickness: 0.03 });
    p2Group.add(arcadeMesh);

    // Glowing Pixel Screen
    const screenGeo = new THREE.PlaneGeometry(0.6, 0.5);
    const screenMat = createToonMaterial(PALETTE.gold, {
      emissive: new THREE.Color(PALETTE.gold),
      emissiveIntensity: 0.8
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 1.1, 0.41);
    p2Group.add(screen);

    const tag2 = this.createFloatingBadge("⚔️ BATTLE GUYS", "#E07A5F");
    tag2.position.set(0, 2.3, 0);
    p2Group.add(tag2);

    zoneGroup.add(p2Group);

    // 4. Project Kiosk C: 3D Stealth Infiltration Prototype
    const p3Group = new THREE.Group();
    p3Group.position.set(2.2, 0.25, 0.6);
    p3Group.rotation.y = -Math.PI / 4;

    const base3 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.5, 8), createToonMaterial(PALETTE.tealDark));
    applyToonStyle(base3, PALETTE.tealDark, { outlineThickness: 0.03 });
    p3Group.add(base3);

    // Surveillance Radar Tower
    const towerGeo = new THREE.CylinderGeometry(0.3, 0.5, 1.4, 6);
    const towerMesh = new THREE.Mesh(towerGeo, createToonMaterial(PALETTE.slate));
    towerMesh.position.y = 0.95;
    applyToonStyle(towerMesh, PALETTE.slate, { outlineThickness: 0.03 });
    p3Group.add(towerMesh);

    // Rotating Radar Dish
    const dishGeo = new THREE.ConeGeometry(0.5, 0.3, 6);
    const dishMat = createToonMaterial(PALETTE.crystalGlow, {
      emissive: new THREE.Color(PALETTE.crystalGlow),
      emissiveIntensity: 0.6
    });
    const dish = new THREE.Mesh(dishGeo, dishMat);
    dish.position.set(0, 1.8, 0);
    dish.rotation.x = Math.PI / 3;
    p3Group.add(dish);

    const tag3 = this.createFloatingBadge("👁️ 3D Stealth", "#81BFBC");
    tag3.position.set(0, 2.5, 0);
    p3Group.add(tag3);

    zoneGroup.add(p3Group);

    // Floating badges and radar rotation animation
    this.animatedProps.push({
      update: (time) => {
        dish.rotation.y = time * 2;
        tag1.position.y = 2.5 + Math.sin(time * 2.5) * 0.1;
        tag2.position.y = 2.3 + Math.sin(time * 2.5 + 1.2) * 0.1;
        tag3.position.y = 2.5 + Math.sin(time * 2.5 + 2.4) * 0.1;
      }
    });

    // Place zone onto sphere
    const worldPos = this.placeOnSurface(zoneGroup, angle, 0, 0);
    this.group.add(zoneGroup);

    // Register interactive targets for each individual project!
    this.registerInteractive(houseMesh, {
      zoneId: "projects",
      projectId: "haunted-house",
      title: "Haunted House (3D Horror)",
      type: "project"
    });
    this.registerInteractive(arcadeMesh, {
      zoneId: "projects",
      projectId: "battle-guys",
      title: "BATTLE GUYS (2D Action)",
      type: "project"
    });
    this.registerInteractive(towerMesh, {
      zoneId: "projects",
      projectId: "stealth-game",
      title: "3D Stealth Prototype",
      type: "project"
    });
    this.registerInteractive(plazaMesh, {
      zoneId: "projects",
      title: "Arcade Plaza",
      type: "projects"
    });

    this.zoneMarkers.push({
      id: "projects",
      name: portfolioData.zones[2].name,
      angle: angle,
      worldPos: worldPos,
      cameraOffset: new THREE.Vector3(0, 5, 12)
    });
  }

  // ==========================================
  // ZONE 4: SKILLS BOTANICAL GARDEN (Angle = 216°)
  // ==========================================
  buildSkillsZone() {
    const angle = portfolioData.zones[3].angle;
    const zoneGroup = new THREE.Group();
    zoneGroup.name = "zone_skills";

    // 1. Garden Terraces
    const gardenGeo = new THREE.CylinderGeometry(4.8, 5.2, 0.4, 16);
    const gardenMesh = new THREE.Mesh(gardenGeo, createToonMaterial(PALETTE.sageDark));
    applyToonStyle(gardenMesh, PALETTE.sageDark, { outlineThickness: 0.04 });
    zoneGroup.add(gardenMesh);

    // 2. Giant Luminous Crystal Tree (C# & Unity Engine)
    const treeGroup = new THREE.Group();
    treeGroup.position.set(0, 0.2, 0);

    // Twisted Wood Trunk
    const trunkGeo = new THREE.CylinderGeometry(0.35, 0.55, 2.0, 6);
    const trunkMesh = new THREE.Mesh(trunkGeo, createToonMaterial(PALETTE.woodDark));
    trunkMesh.position.y = 1.0;
    applyToonStyle(trunkMesh, PALETTE.woodDark, { outlineThickness: 0.03 });
    treeGroup.add(trunkMesh);

    // Glowing Crystal Foliage Cluster
    const crystalMat = createToonMaterial(PALETTE.crystalGlow, {
      emissive: new THREE.Color(PALETTE.crystalGlow),
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.9
    });

    const crystalCrown = new THREE.Group();
    crystalCrown.position.set(0, 2.2, 0);

    for (let i = 0; i < 6; i++) {
      const cGeo = new THREE.OctahedronGeometry(0.6 + (i % 2) * 0.2, 0);
      const cMesh = new THREE.Mesh(cGeo, crystalMat);
      const theta = (i / 6) * Math.PI * 2;
      cMesh.position.set(Math.cos(theta) * 0.8, (i % 3) * 0.3, Math.sin(theta) * 0.8);
      cMesh.rotation.set(Math.random(), Math.random(), Math.random());
      crystalCrown.add(cMesh);
    }
    treeGroup.add(crystalCrown);

    // Tree Glow Light
    const treeLight = new THREE.PointLight(0x6fffe9, 1.4, 6);
    treeLight.position.set(0, 2.4, 0);
    treeGroup.add(treeLight);

    zoneGroup.add(treeGroup);

    // 3. Surrounding Skill Planters / Obelisks
    // A: Mechanical Clockwork Planter (Gameplay Physics)
    const planterGeo = new THREE.CylinderGeometry(0.6, 0.5, 0.8, 6);
    const planterMesh = new THREE.Mesh(planterGeo, createToonMaterial(PALETTE.terracotta));
    planterMesh.position.set(-2.0, 0.6, 1.2);
    applyToonStyle(planterMesh, PALETTE.terracotta, { outlineThickness: 0.03 });
    zoneGroup.add(planterMesh);

    // B: Luminous Prism Obelisk (Level & Lighting Design)
    const obeliskGeo = new THREE.ConeGeometry(0.45, 1.6, 4);
    const obeliskMat = createToonMaterial(PALETTE.gold, {
      emissive: new THREE.Color(PALETTE.gold),
      emissiveIntensity: 0.6
    });
    const obelisk = new THREE.Mesh(obeliskGeo, obeliskMat);
    obelisk.position.set(2.0, 1.0, 1.2);
    applyToonStyle(obelisk, PALETTE.gold, { outlineThickness: 0.03 });
    zoneGroup.add(obelisk);

    // C: Gamepad Bloom (UI & Animation)
    const bloomGroup = new THREE.Group();
    bloomGroup.position.set(0, 0.2, -2.2);
    const bloomStem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.0, 6), createToonMaterial(PALETTE.sage));
    bloomStem.position.y = 0.5;
    bloomGroup.add(bloomStem);

    const bloomHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), createToonMaterial('#FF70A6'));
    bloomHead.position.y = 1.1;
    bloomGroup.add(bloomHead);
    zoneGroup.add(bloomGroup);

    // Idle animation
    this.animatedProps.push({
      update: (time) => {
        crystalCrown.rotation.y = time * 0.4;
        obelisk.rotation.y = -time * 0.6;
        bloomHead.rotation.y = Math.sin(time * 2) * 0.3;
      }
    });

    // Place zone onto sphere
    const worldPos = this.placeOnSurface(zoneGroup, angle, 0, 0);
    this.group.add(zoneGroup);

    // Register interactive triggers
    this.registerInteractive(gardenMesh, {
      zoneId: "skills",
      title: "Botanical Skills Garden",
      type: "skills"
    });
    this.registerInteractive(trunkMesh, {
      zoneId: "skills",
      title: "Botanical Skills Garden",
      type: "skills"
    });

    this.zoneMarkers.push({
      id: "skills",
      name: portfolioData.zones[3].name,
      angle: angle,
      worldPos: worldPos,
      cameraOffset: new THREE.Vector3(0, 4.5, 11.5)
    });
  }

  // ==========================================
  // ZONE 5: CONTACT DOCK & MAILBOX (Angle = 288°)
  // ==========================================
  buildContactZone() {
    const angle = portfolioData.zones[4].angle;
    const zoneGroup = new THREE.Group();
    zoneGroup.name = "zone_contact";

    // 1. Wooden Boardwalk Pier extending over water
    const pierGroup = new THREE.Group();
    pierGroup.position.set(0, 0.1, 0);

    const plankGeo = new THREE.BoxGeometry(3.6, 0.25, 4.8);
    const pierPlank = new THREE.Mesh(plankGeo, createToonMaterial(PALETTE.woodLight));
    applyToonStyle(pierPlank, PALETTE.woodLight, { outlineThickness: 0.04 });
    pierGroup.add(pierPlank);

    // Pier Pilings / Wooden Stilts
    const pileGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.2, 6);
    const pileMat = createToonMaterial(PALETTE.woodDark);
    [[-1.6, -2.1], [1.6, -2.1], [-1.6, 2.1], [1.6, 2.1]].forEach(([px, pz]) => {
      const pile = new THREE.Mesh(pileGeo, pileMat);
      pile.position.set(px, -0.5, pz);
      pierGroup.add(pile);
    });

    zoneGroup.add(pierGroup);

    // 2. Miniature Cozy Lighthouse
    const lightHouseGroup = new THREE.Group();
    lightHouseGroup.position.set(-1.2, 0.2, -1.2);

    // Tower Body (White/Teal striped low-poly cone)
    const towerGeo = new THREE.CylinderGeometry(0.5, 0.8, 2.8, 8);
    const towerMesh = new THREE.Mesh(towerGeo, createToonMaterial(PALETTE.sand));
    towerMesh.position.y = 1.4;
    applyToonStyle(towerMesh, PALETTE.sand, { outlineThickness: 0.04 });
    lightHouseGroup.add(towerMesh);

    // Red Roof Lantern
    const lanternGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.6, 8);
    const lanternMesh = new THREE.Mesh(lanternGeo, createToonMaterial(PALETTE.gold, {
      emissive: new THREE.Color(PALETTE.gold),
      emissiveIntensity: 0.9
    }));
    lanternMesh.position.y = 2.9;
    lightHouseGroup.add(lanternMesh);

    const capGeo = new THREE.ConeGeometry(0.7, 0.6, 8);
    const capMesh = new THREE.Mesh(capGeo, createToonMaterial(PALETTE.terracotta));
    capMesh.position.y = 3.4;
    applyToonStyle(capMesh, PALETTE.terracotta, { outlineThickness: 0.03 });
    lightHouseGroup.add(capMesh);

    // Rotating Beacon Spot
    const beaconSpot = new THREE.SpotLight(0xfff2cc, 2.2, 12, Math.PI / 6, 0.4);
    beaconSpot.position.set(0, 2.9, 0);
    lightHouseGroup.add(beaconSpot);
    const beaconTarget = new THREE.Object3D();
    beaconTarget.position.set(5, 2.9, 0);
    lightHouseGroup.add(beaconTarget);
    beaconSpot.target = beaconTarget;

    zoneGroup.add(lightHouseGroup);

    // 3. Classic Red Mailbox
    const mailboxGroup = new THREE.Group();
    mailboxGroup.position.set(1.1, 0.25, 0.8);
    mailboxGroup.rotation.y = -Math.PI / 4;

    // Mailbox Post
    const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.9, 6);
    const postMesh = new THREE.Mesh(postGeo, createToonMaterial(PALETTE.woodDark));
    postMesh.position.y = 0.45;
    mailboxGroup.add(postMesh);

    // Mailbox Tunnel Body
    const boxGeo = new THREE.BoxGeometry(0.5, 0.45, 0.75);
    const boxMesh = new THREE.Mesh(boxGeo, createToonMaterial('#E63946'));
    boxMesh.position.y = 1.0;
    applyToonStyle(boxMesh, '#E63946', { outlineThickness: 0.03 });
    mailboxGroup.add(boxMesh);

    // Mailbox Flag (Yellow)
    const flagGeo = new THREE.BoxGeometry(0.04, 0.25, 0.12);
    const flagMesh = new THREE.Mesh(flagGeo, createToonMaterial(PALETTE.gold));
    flagMesh.position.set(0.28, 1.1, -0.15);
    mailboxGroup.add(flagMesh);

    zoneGroup.add(mailboxGroup);

    // 4. Origami Paper Boat bobbing nearby
    const boatGroup = new THREE.Group();
    boatGroup.position.set(2.4, -0.1, -1.8);
    const boatGeo = new THREE.ConeGeometry(0.4, 0.6, 3);
    const boatMesh = new THREE.Mesh(boatGeo, createToonMaterial('#FFFFFF'));
    boatMesh.rotation.x = Math.PI / 2;
    boatMesh.rotation.z = Math.PI / 6;
    applyToonStyle(boatMesh, '#FFFFFF', { outlineThickness: 0.02 });
    boatGroup.add(boatMesh);
    zoneGroup.add(boatGroup);

    // Animated beacon & bobbing boat
    this.animatedProps.push({
      update: (time) => {
        beaconTarget.position.x = Math.cos(time * 1.5) * 6;
        beaconTarget.position.z = Math.sin(time * 1.5) * 6;
        boatGroup.position.y = -0.1 + Math.sin(time * 2.5) * 0.06;
        boatGroup.rotation.z = Math.sin(time * 2) * 0.1;
      }
    });

    // Place zone onto sphere
    const worldPos = this.placeOnSurface(zoneGroup, angle, 0, 0);
    this.group.add(zoneGroup);

    // Register interactive trigger
    this.registerInteractive(boxMesh, {
      zoneId: "contact",
      title: "Mailbox & Contact",
      type: "contact"
    });
    this.registerInteractive(pierPlank, {
      zoneId: "contact",
      title: "Beacon Dock & Mailbox",
      type: "contact"
    });

    this.zoneMarkers.push({
      id: "contact",
      name: portfolioData.zones[4].name,
      angle: angle,
      worldPos: worldPos,
      cameraOffset: new THREE.Vector3(0, 4.5, 11)
    });
  }

  // ==========================================
  // HELPERS
  // ==========================================

  createSignpost(titleText, subtitleText) {
    const group = new THREE.Group();
    const poleGeo = new THREE.CylinderGeometry(0.07, 0.07, 1.4, 6);
    const pole = new THREE.Mesh(poleGeo, createToonMaterial(PALETTE.woodDark));
    pole.position.y = 0.7;
    group.add(pole);

    const boardGeo = new THREE.BoxGeometry(1.2, 0.45, 0.08);
    const board = new THREE.Mesh(boardGeo, createToonMaterial(PALETTE.sandDark));
    board.position.y = 1.25;
    applyToonStyle(board, PALETTE.sandDark, { outlineThickness: 0.02 });
    group.add(board);

    return group;
  }

  createFloatingBadge(text, accentHex) {
    const badge = new THREE.Group();
    const plateGeo = new THREE.BoxGeometry(1.4, 0.4, 0.1);
    const plateMat = createToonMaterial(accentHex, {
      emissive: new THREE.Color(accentHex),
      emissiveIntensity: 0.4
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    applyToonStyle(plate, accentHex, { outlineThickness: 0.02 });
    badge.add(plate);

    return badge;
  }

  registerInteractive(mesh, meta) {
    mesh.userData.interactive = true;
    mesh.userData.meta = meta;
    this.interactiveObjects.push(mesh);
  }

  getZoneById(id) {
    return this.zoneMarkers.find(z => z.id === id);
  }

  update(time) {
    this.animatedProps.forEach(prop => prop.update(time));
  }
}
