/**
 * Portfolio Data Configuration
 * Pre-populated with Sathya Narayanan B's resume & project details.
 * Easily customize any field below.
 */

export const portfolioData = {
  personal: {
    name: "Sathya Narayanan B",
    title: "Game Developer & Designer",
    subtitle: "Passionate about crafting immersive 2D & 3D game experiences with Unity & C#",
    tagline: "Wander around my tiny planet to discover my worlds, mechanics, and code.",
    phone: "+91 8344149455",
    email: "sathyagokul729@gmail.com",
    location: "Namakkal, Tamil Nadu, India",
    education: {
      degree: "B.Tech in Information Technology",
      institution: "K S Rangasamy College of Technology",
      location: "Namakkal, Tamil Nadu",
      period: "2023 – 2027"
    },
    links: {
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      codingProfile: "https://leetcode.com",
      email: "mailto:sathyagokul729@gmail.com",
      phone: "tel:+918344149455"
    },
    bio: [
      "I am an enthusiastic Unity and C# game developer and designer passionate about creating captivating 2D and 3D gameplay experiences.",
      "By engineering responsive player systems, atmospheric level designs, and robust game physics, I enjoy transforming imaginative concepts into polished, interactive worlds.",
      "I continuously push the boundaries of aesthetics, gameplay pacing, and runtime performance to deliver experiences that players remember."
    ]
  },

  zones: [
    {
      id: "home",
      name: "Landing Camp",
      shortName: "Home",
      icon: "🏕️",
      angle: 0, // 0 deg
      color: "#81BFBC",
      tagline: "Origin of the Journey",
      description: "Welcome traveler! You've touched down on my portfolio planet. Take your time walking around the spherical biomes or jump directly to any landmark."
    },
    {
      id: "about",
      name: "Developer Cabin",
      shortName: "About",
      icon: "🏠",
      angle: (72 * Math.PI) / 180, // 72 deg
      color: "#C9D5C3",
      tagline: "The Artisan's Workshop",
      description: "A cozy studio surrounded by pine trees where game ideas, game design documents, and mechanics come to life."
    },
    {
      id: "projects",
      name: "Arcade Plaza",
      shortName: "Projects",
      icon: "🎮",
      angle: (144 * Math.PI) / 180, // 144 deg
      color: "#E07A5F",
      tagline: "Interactive Showcase",
      description: "Step up to the project kiosks to explore detailed breakdowns of my Unity 3D & 2D games, gameplay systems, and tech stacks."
    },
    {
      id: "skills",
      name: "Botanical Garden",
      shortName: "Skills",
      icon: "🌿",
      angle: (216 * Math.PI) / 180, // 216 deg
      color: "#81BFBC",
      tagline: "Proficiency & Mastery",
      description: "Each glowing flora and crystal in this garden represents a technical skill nurtured through building games and writing clean code."
    },
    {
      id: "contact",
      name: "Beacon Dock",
      shortName: "Contact",
      icon: "📮",
      angle: (288 * Math.PI) / 180, // 288 deg
      color: "#F2CC8F",
      tagline: "Send a Message",
      description: "A serene coastal dock with a glowing lighthouse and red mailbox ready to dispatch letters, collaborations, and opportunities."
    }
  ],

  projects: [
    {
      id: "haunted-house",
      title: "Haunted House",
      badge: "3D Horror Game",
      status: "Featured Project",
      shortDesc: "Immersive 3D horror exploration game built with Unity, featuring dynamic environmental lighting, stealth mechanics, and atmospheric suspense.",
      fullDesc: "Developed a full-featured 3D horror exploration game in Unity focused on delivering an immersive and suspenseful player experience through interactive environments and realistic game mechanics. Designed and implemented detailed level layouts, custom environmental lighting, sound propagation, and responsive player navigation systems to elevate gameplay tension.",
      technologies: ["Unity Engine 3D", "C# Scripting", "Level Design", "Lighting System", "UI / HUD Design", "Audio Spatialization", "Physics Engine"],
      highlights: [
        "Interactive environment with physics-based object inspection and door puzzles",
        "Dynamic volumetric lighting and shadow casting creating realistic atmospheric dread",
        "Custom player controller with stamina, crouching, flashlight mechanics, and sound triggers",
        "Polished game state manager handling save/checkpoint states and cinematic tension cues"
      ],
      links: {
        demo: "#",
        github: "https://github.com",
        video: "#"
      },
      accentColor: "#9D84B7"
    },
    {
      id: "battle-guys",
      title: "BATTLE GUYS",
      badge: "2D Action Platformer",
      status: "Featured Project",
      shortDesc: "Fast-paced 2D action platformer with fluid movement, enemy AI combat routines, weapon systems, and responsive physics.",
      fullDesc: "Created a vibrant 2D platformer action game with smooth player controls, enemy interactions, and engaging level progression. Implemented core gameplay mechanics such as dynamic jumping, collision detection, sprite state machine animations, and custom combat physics for an ultra-responsive retro gameplay experience.",
      technologies: ["Unity 2D", "C#", "2D Game Design", "Sprite Animation", "Physics System 2D", "Enemy AI FSM", "Particle VFX"],
      highlights: [
        "Tight, responsive 2D platforming physics with wall-slide, coyote time, and variable jump height",
        "Finite State Machine (FSM) driven enemy AI with patrol, aggro, and attack behaviors",
        "Custom sprite animation controllers with particle effects on impacts, slashes, and landings",
        "Multi-stage levels with parallax backgrounds and collectible power-up systems"
      ],
      links: {
        demo: "#",
        github: "https://github.com",
        video: "#"
      },
      accentColor: "#E07A5F"
    },
    {
      id: "stealth-game",
      title: "3D Stealth Infiltration",
      badge: "3D Prototype",
      status: "Prototype",
      shortDesc: "Third-person tactical stealth prototype featuring enemy vision cones, detection meters, dynamic cover systems, and patrol paths.",
      fullDesc: "An in-depth stealth gameplay prototype experimenting with AI perception (hearing radius & field of view raycasting), dynamic alert levels (unaware, suspicious, alert, combat), and stealth takedown mechanics.",
      technologies: ["Unity 3D", "C#", "AI Vision Raycasting", "NavMesh Navigation", "Cinemachine", "Cover Mechanics"],
      highlights: [
        "Cone of sight visualizer with dynamic shadow occlusions",
        "Suspicion meter with audio distraction lures (stone throwing / whistle)",
        "Smooth third-person camera transitions with smart occlusion clipping"
      ],
      links: {
        demo: "#",
        github: "https://github.com"
      },
      accentColor: "#81BFBC"
    },
    {
      id: "retroj2me",
      title: "RetroJ2ME",
      badge: "Desktop Emulator & Launcher",
      status: "Beta Testing",
      shortDesc: "A modern Windows desktop launcher for classic Java ME (J2ME) mobile games, with an organized game library and an integrated FreeJ2ME-Plus emulator.",
      fullDesc: "Built RetroJ2ME to bring classic Java mobile gaming to modern Windows PCs. The application provides a desktop library for importing and organizing JAR games, classic mobile device profiles, recently played tracking, configurable emulator settings, and an integrated FreeJ2ME-Plus runtime. The Windows distribution includes a bundled Java runtime to simplify setup.",
      technologies: [".NET 10", "C#", "Avalonia UI", "Java 21", "FreeJ2ME-Plus", "MVVM Architecture", "Inno Setup"],
      highlights: [
        "Desktop game library with JAR import and recently played tracking",
        "Integrated FreeJ2ME-Plus emulator for launching Java ME games",
        "Classic mobile device profiles and emulator configuration",
        "Windows installer with a bundled Java runtime"
      ],
      links: {
        demo: "https://github.com/SAthyEAH2929/RetroJ2ME/releases",
        github: "https://github.com/SAthyEAH2929/RetroJ2ME"
      },
      accentColor: "#F2CC8F"
    }
  ],

  skillCategories: [
    {
      name: "Programming & Core",
      icon: "💻",
      skills: [
        { name: "C#", level: "Advanced", desc: "Object-oriented architecture, design patterns, Unity scripting, event systems", progress: 92 },
        { name: "Game Architecture", level: "Advanced", desc: "Component-based architecture, Singletons, ScriptableObjects, Event Buses", progress: 88 },
        { name: "Data Structures & OOP", level: "Proficient", desc: "Algorithms, spatial hashing, state machines, clean code", progress: 85 }
      ]
    },
    {
      name: "Game Development & Engine",
      icon: "🕹️",
      skills: [
        { name: "Unity 3D Engine", level: "Advanced", desc: "Scene composition, physics, lighting setup, navmesh, prefab pipelines", progress: 92 },
        { name: "Unity 2D Engine", level: "Advanced", desc: "Tilemaps, 2D physics, Sprite Editor, 2D lighting & sorting layers", progress: 90 },
        { name: "Gameplay Mechanics", level: "Advanced", desc: "Player movement, combat loops, inventory, puzzle logic, interaction triggers", progress: 95 }
      ]
    },
    {
      name: "Level & Environment Design",
      icon: "🗺️",
      skills: [
        { name: "Level Design & Flow", level: "Proficient", desc: "Pacing, landmarking, spatial storytelling, encounter design", progress: 88 },
        { name: "Lighting & Atmosphere", level: "Proficient", desc: "Baked & real-time lighting, light probes, post-processing stack, fog", progress: 86 },
        { name: "Scene Composition", level: "Proficient", desc: "Visual hierarchy, camera blocking, framing, color grading", progress: 84 }
      ]
    },
    {
      name: "Animation, UI & Tooling",
      icon: "🎨",
      skills: [
        { name: "Sprite & Skeletal Animation", level: "Proficient", desc: "Animator controllers, blend trees, transition conditions", progress: 82 },
        { name: "Game UI & HUD Design", level: "Proficient", desc: "Unity Canvas, responsive scaling, interactive HUDs, menu flows", progress: 86 },
        { name: "Tools & Version Control", level: "Advanced", desc: "Visual Studio, Unity Hub, Git & GitHub workflows", progress: 90 }
      ]
    }
  ],

  certifications: [
    {
      title: "3D Stealth Game : Haunted House – Unity",
      issuer: "Unity Game Development Specialization",
      type: "Game Project Certification",
      year: "2024",
      highlight: "Awarded for advanced level design, AI implementation & atmosphere"
    },
    {
      title: "C# Programming for Game Development",
      issuer: "Online Certification Course",
      type: "Programming",
      year: "2023",
      highlight: "Mastery in OOP, delegate systems, memory optimization & algorithms"
    },
    {
      title: "Fundamentals of 2D & 3D Game Design",
      issuer: "Self-Directed Guided Learning",
      type: "Design",
      year: "2023",
      highlight: "Deep dive into player psychology, gameplay loops, and mechanic prototyping"
    }
  ]
};
