/**
 * Shaders & Materials Module
 * Provides Cel-Shaded / Toon materials, hand-drawn ink outlines, and custom stylized surface shaders.
 */

import * as THREE from 'three';

// Create a 4-tone stepped gradient map texture for MeshToonMaterial
export function createToonGradientMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');

  // 4 steps of cel-shading light values
  const tones = [
    'rgb(70, 80, 95)',    // Deep shadow tone
    'rgb(140, 155, 165)', // Mid shadow tone
    'rgb(210, 220, 225)', // Mid light tone
    'rgb(255, 255, 255)'  // Full highlight
  ];

  tones.forEach((tone, i) => {
    ctx.fillStyle = tone;
    ctx.fillRect(i, 0, 1, 1);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

export const sharedToonGradient = createToonGradientMap();

// Palette definitions for consistent stylized hand-crafted look
export const PALETTE = {
  teal: '#81BFBC',
  tealDark: '#5E9390',
  tealLight: '#A5D6D4',
  sage: '#C9D5C3',
  sageDark: '#9FAF97',
  sageLight: '#E3EBE0',
  sand: '#F4EBD9',
  sandDark: '#DECBB0',
  terracotta: '#E07A5F',
  gold: '#F2CC8F',
  slate: '#3D5A80',
  inkOutline: '#22333B',
  woodDark: '#6F4E37',
  woodLight: '#9C7A5B',
  stone: '#A8B0B2',
  stoneDark: '#788285',
  crystalGlow: '#6FFFE9',
  fireGlow: '#FF9F1C',
  nightSky: '#1D2A44',
  daySky: '#99D5D3'
};

/**
 * Creates a Toon Material with cell-shading ramp and optional emissive highlights
 */
export function createToonMaterial(color, options = {}) {
  const col = typeof color === 'string' ? new THREE.Color(color) : color;
  return new THREE.MeshToonMaterial({
    color: col,
    gradientMap: sharedToonGradient,
    emissive: options.emissive || new THREE.Color(0x000000),
    emissiveIntensity: options.emissiveIntensity !== undefined ? options.emissiveIntensity : 0.2,
    transparent: options.transparent || false,
    opacity: options.opacity !== undefined ? options.opacity : 1.0,
    wireframe: options.wireframe || false,
    side: options.side || THREE.FrontSide
  });
}

/**
 * Creates an Inverted Hull Outline Material (hand-drawn ink style)
 */
export function createOutlineMaterial(thickness = 0.035, color = PALETTE.inkOutline) {
  const inkColor = typeof color === 'string' ? new THREE.Color(color) : color;

  const outlineVertexShader = `
    uniform float uThickness;
    void main() {
      vec3 transformed = position + normal * uThickness;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
    }
  `;

  const outlineFragmentShader = `
    uniform vec3 uColor;
    void main() {
      gl_FragColor = vec4(uColor, 1.0);
    }
  `;

  return new THREE.ShaderMaterial({
    vertexShader: outlineVertexShader,
    fragmentShader: outlineFragmentShader,
    uniforms: {
      uThickness: { value: thickness },
      uColor: { value: inkColor }
    },
    side: THREE.BackSide,
    depthWrite: true
  });
}

/**
 * Helper to apply Toon shading and optional hand-drawn outline to a mesh or geometry
 */
export function applyToonStyle(mesh, color, options = {}) {
  const { outline = true, outlineThickness = 0.04, outlineColor = PALETTE.inkOutline } = options;

  mesh.material = createToonMaterial(color, options);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  if (outline && mesh.geometry) {
    const outlineMat = createOutlineMaterial(outlineThickness, outlineColor);
    const outlineMesh = new THREE.Mesh(mesh.geometry, outlineMat);
    outlineMesh.name = 'outline';
    outlineMesh.renderOrder = 0;
    mesh.add(outlineMesh);
  }

  return mesh;
}

/**
 * Stylized Water Material with animated vertex waves & foam tint
 */
export function createStylizedWaterMaterial() {
  const waterVertexShader = `
    uniform float uTime;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      
      vec3 pos = position;
      // Gentle spherical ripple displacement
      float ripple = sin(pos.x * 3.0 + uTime * 2.0) * cos(pos.z * 3.0 + uTime * 1.5) * 0.08;
      pos += normal * ripple;
      vPosition = pos;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const waterFragmentShader = `
    uniform float uTime;
    uniform vec3 uColorShallow;
    uniform vec3 uColorDeep;
    uniform vec3 uColorFoam;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      // Fresnel effect for rim light
      vec3 viewDir = normalize(-vPosition);
      float fresnel = dot(viewDir, vNormal);
      fresnel = clamp(1.0 - fresnel, 0.0, 1.0);

      // Procedural foam pattern
      float foam = sin(vPosition.x * 8.0 + uTime * 3.0) * cos(vPosition.z * 8.0 + uTime * 2.0);
      foam = smoothstep(0.4, 0.8, foam);

      vec3 baseWater = mix(uColorDeep, uColorShallow, fresnel * 0.7 + 0.3);
      vec3 finalColor = mix(baseWater, uColorFoam, foam * 0.45);

      gl_FragColor = vec4(finalColor, 0.88);
    }
  `;

  return new THREE.ShaderMaterial({
    vertexShader: waterVertexShader,
    fragmentShader: waterFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColorShallow: { value: new THREE.Color(PALETTE.tealLight) },
      uColorDeep: { value: new THREE.Color(PALETTE.tealDark) },
      uColorFoam: { value: new THREE.Color('#FFFFFF') }
    },
    transparent: true,
    side: THREE.DoubleSide
  });
}
