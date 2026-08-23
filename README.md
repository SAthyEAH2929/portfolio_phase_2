# 🪐 3D Miniature Planet Portfolio

> An interactive, gamified 3D planet portfolio built with **Three.js**, **Vanilla JavaScript**, and **Vite** showcasing the game development journey, Unity & C# projects, mechanics, and technical skills of **Sathya Narayanan B**.

---

## 🌟 Overview

The **3D Miniature Planet Portfolio** turns the conventional developer portfolio into a vibrant, walkable 3D celestial world. Visitors take control of an animated 3D explorer avatar navigating around a spherical planet featuring spherical gravity physics, dynamic atmospheric shaders, day/night transitions, procedural lo-fi ambient audio, and interactive themed landmarks.

Whether you're exploring the pine-shaded **Developer Cabin**, testing game kiosks at the **Arcade Plaza**, wandering the glowing **Botanical Garden**, or signaling collaborations at the **Beacon Dock**, the experience blends gameplay mechanics with technical storytelling.

---

## ✨ Key Features

- **🪐 Spherical Physics & Geodesic Navigation**
  - True 360° spherical gravity and surface-tangent character movement across the planet.
  - Smooth third-person orbiting camera with collision-dampened tracking and mouse/touch drag controls.
  - Responsive character avatar with walk, run (sprint), jump mechanics, and procedural footstep audio.

- **🗺️ 5 Thematic Interactive Biome Zones**
  1. **🏕️ Landing Camp (`Home`)**: Touchdown site with welcome lore and quick orientation.
  2. **🏠 Developer Cabin (`About`)**: Cozy woodland workshop showcasing biography, design philosophy, education, and career background.
  3. **🎮 Arcade Plaza (`Projects`)**: Interactive arcade cabinets displaying Unity 3D & 2D games (*Haunted House*, *Battle Guys*, *3D Stealth Infiltration*) with gameplay breakdowns, tech stacks, and links.
  4. **🌿 Botanical Garden (`Skills`)**: Glowing flora & crystal garden detailing proficiencies across C#, Unity Engine, Game Architecture, Level Design, Shaders, AI State Machines, and Tools.
  5. **📮 Beacon Dock (`Contact`)**: Coastal lighthouse and postbox hub for dispatching direct messages, email, LinkedIn, and phone contacts.

- **🎵 Procedural Lo-Fi Sound & Web Audio Engine**
  - **100% zero external audio assets**: All sounds and music are synthesized on-the-fly via the Web Audio API.
  - Warm, generative lo-fi jazz chord progressions (electric piano/synth chimes with biquad lowpass filtering).
  - Procedural pink/brown noise planetary wind breeze with low-frequency oscillator (LFO) modulation.
  - Dynamic procedural SFX for footsteps, jumping, zone warping, button clicks, and modal chimes.

- **☀️ Dynamic Day & Night Sky Cycle**
  - Switch between bright daytime sunlight with floating clouds and starry night mode with custom volumetric atmospheric glow shaders and starfield particles.

- **⚡ Fast Travel Warp System**
  - Seamlessly teleport to any landmark on the planet via the top HUD navigation bar with camera sweep transitions.

- **📱 Universal Controls (Desktop & Mobile)**
  - Full keyboard & mouse controls with sprint and jump.
  - Responsive on-screen virtual analog joystick and touch action buttons for mobile & tablet screens.
  - Direct 3D Raycaster ray-picking: click/tap any landmark to inspect it immediately.

- **📖 Accessible 2D Reader Mode**
  - Fully accessible, fast, and screen-reader friendly 2D slide-out drawer presenting the entire portfolio in structured markdown/HTML without requiring WebGL rendering.

- **🎨 Modern Glassmorphic Design System**
  - Tailored color palette, frosted glass UI overlays, smooth micro-interactions, responsive modal windows, and Google Typography (*Outfit*, *Plus Jakarta Sans*, *Space Grotesk*).

---

## 🎮 Controls & Navigation

### 🖥️ Desktop (Keyboard & Mouse)

| Action | Control |
| :--- | :--- |
| **Move Explorer** | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or <kbd>↑</kbd> <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd> Arrow Keys |
| **Sprint / Run** | Hold <kbd>Shift</kbd> while moving |
| **Jump** | <kbd>Space</kbd> |
| **Inspect Landmark** | <kbd>E</kbd> (when near) or **Click** landmark directly |
| **Orbit / Rotate Camera** | **Click & Drag** anywhere on the scene |
| **Fast Travel** | Click any zone button on the top navigation bar |
| **Toggle Day / Night** | Click the **☀️ Day / 🌙 Night** button on the HUD |
| **Toggle Lo-Fi Audio** | Click the **🔇 Sound / 🔊 Sound** button on the HUD |
| **Toggle 2D Reader Mode** | Click the **📖 2D View** button on the HUD |
| **Close Modals / Overlays**| <kbd>Escape</kbd> or click ✕ / backdrop |

### 📱 Mobile & Tablet (Touch)

| Action | Control |
| :--- | :--- |
| **Move Explorer** | Drag the virtual analog joystick in the bottom-left corner |
| **Jump** | Tap the **🦘 Jump** action button in the bottom-right |
| **Inspect Landmark** | Tap the **✨ Inspect** action button or tap any 3D landmark |
| **Orbit Camera** | Swipe/drag on the canvas area |
| **Fast Travel & Menus** | Tap the top HUD buttons and zone bar |

---

## 🏗️ Project Architecture

```
Portfolio phase 2/
├── index.html                  # Main HTML entry with HUD, overlays & modal containers
├── package.json                # Project scripts and dependencies (Vite, Three.js)
├── public/                     # Static SVG icons and favicon assets
└── src/
    ├── main.js                 # Application orchestrator & render loop bootstrap
    ├── style.css               # Complete design system, glassmorphism & responsive styles
    ├── audio/
    │   └── SoundManager.js     # Procedural Web Audio API engine (music, breeze, SFX)
    ├── controllers/
    │   ├── CameraController.js # Smooth third-person follow & orbit camera
    │   └── SphericalControls.js# Spherical gravity, geodesic surface physics & input
    ├── data/
    │   └── portfolioData.js    # Centralized single source of truth for resume data
    ├── entities/
    │   ├── Character.js        # Stylized 3D explorer avatar with procedural animations
    │   └── Scenery.js          # Procedural trees, rocks, crystals, clouds & props
    ├── ui/
    │   ├── HUD.js              # Overlay HUD, zone pills, fast-travel warp bar & actions
    │   ├── Joystick.js         # Mobile virtual analog joystick controller
    │   ├── ModalManager.js     # Accessible popup modals for projects, about & skills
    │   └── ReaderMode.js       # 2D textual portfolio drawer for accessibility
    └── world/
        ├── Atmosphere.js       # Sky dome, starfields, dynamic day/night lighting & sun
        ├── Planet.js           # Low-poly planet core, oceans, surface biomes & topology
        ├── Shaders.js          # Custom GLSL atmospheric glow & fresnel shaders
        └── Zones.js            # Landmark scene construction & 3D raycast triggers
```

---

## 🛠️ Technology Stack

- **Graphics & 3D**: [Three.js](https://threejs.org/) (WebGL, PCF Soft Shadow Mapping, ACES Filmic Tone Mapping, Custom Shaders)
- **Bundler & Dev Server**: [Vite](https://vitejs.dev/)
- **Audio Synthesis**: Native **Web Audio API** (Oscillators, Biquad Filters, LFO, Gain Nodes, Noise Buffers)
- **Logic & Architecture**: Vanilla JavaScript (ES Modules, Object-Oriented Architecture, Event-Driven Patterns)
- **Styling**: Vanilla CSS3 (Custom Properties, Glassmorphism, CSS Grid & Flexbox, Keyframe Animations)
- **Typography**: Google Fonts (*Outfit*, *Plus Jakarta Sans*, *Space Grotesk*)

---

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) (v18 or higher recommended) and `npm` installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/portfolio-phase-2.git
   cd "portfolio-phase-2"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to the local URL (typically `http://localhost:5173`).

### Building for Production

To create an optimized production build:

```bash
npm run build
```

To preview the production bundle locally:

```bash
npm run preview
```

---

## ⚙️ Customization

All portfolio content is decoupled from the 3D rendering logic and centralized inside [`src/data/portfolioData.js`](file:///d:/Portfolios/Portfolio%20phase%202/src/data/portfolioData.js).

You can easily modify:
- **Personal Details**: Name, titles, bio paragraphs, social links, resume links, and contact information.
- **Projects**: Project titles, badges, descriptions, technology tags, highlight bullet points, GitHub links, and demo URLs.
- **Skill Categories**: Technical skill categories, proficiency levels, and progress bars.
- **Certifications & Education**: Degrees, certificates, issuers, years, and project highlights.
- **Zones & Landmarks**: Names, tags, colors, and descriptions.

---

## ⚡ Performance Optimizations

- **Zero External Model Weight**: Built entirely with procedural geometries and Three.js primitives—loads instantaneously with no heavy external GLTF/GLB downloads.
- **Synthesized Audio**: Zero audio file downloads; procedural audio generation saves bandwidth while maintaining immersion.
- **Shadow & Draw Call Efficiency**: Optimized lighting, localized shadow cascades, and shared materials for steady 60 FPS performance on modern browsers and mobile devices.
- **Adaptive Pixel Ratio**: Capped device pixel ratio at `Math.min(window.devicePixelRatio, 2)` to ensure sharp visuals on high-DPI displays without GPU overhead.

---

## 👨‍💻 Author

**Sathya Narayanan B**
*Unity & C# Game Developer & Designer*

- 📧 **Email**: [sathyagokul729@gmail.com](mailto:sathyagokul729@gmail.com)
- 💼 **LinkedIn**: [linkedin.com](https://linkedin.com)
- 🐙 **GitHub**: [github.com](https://github.com)
- 📍 **Location**: Namakkal, Tamil Nadu, India

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE). Feel free to explore, customize, and adapt it for your own creative interactive showcases!
