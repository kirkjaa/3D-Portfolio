/* ===========================================================================
   scene.js — the "stage" of our 3D world.

   This sets up the three things EVERY Three.js app needs:
     1. A Scene      — the container that holds all 3D objects.
     2. A Camera     — the virtual eye that decides what we see.
     3. A Renderer   — the engine that paints the scene onto the <canvas>.

   It also builds the lighting and a day/night toggle.
   =========================================================================== */

import * as THREE from 'three';

export function createStage() {
  const canvas = document.getElementById('scene');

  // --- 1. SCENE -----------------------------------------------------------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fc6ff); // daytime sky blue
  scene.fog = new THREE.Fog(0x9fc6ff, 35, 80);  // distance fade = depth + perf

  // --- 2. CAMERA ----------------------------------------------------------
  // PerspectiveCamera(fieldOfView, aspectRatio, near, far)
  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    200
  );
  camera.position.set(0, 16, 18); // start up high, looking down at the house

  // --- 3. RENDERER --------------------------------------------------------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  // Cap pixel ratio at 2: retina screens look crisp without melting the GPU.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap; // softer shadow edges

  // --- LIGHTS -------------------------------------------------------------
  // Ambient = flat fill light so nothing is pure black.
  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);

  // Directional = the "sun". It casts the shadows.
  const sun = new THREE.DirectionalLight(0xfff2d8, 1.6);
  sun.position.set(12, 22, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  // Tighten the shadow camera box around our house for sharper shadows.
  const s = 28;
  sun.shadow.camera.left = -s;
  sun.shadow.camera.right = s;
  sun.shadow.camera.top = s;
  sun.shadow.camera.bottom = -s;
  sun.shadow.camera.far = 80;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  // Indoor lamps — off during the day, switched on at night.
  const lamps = [];
  for (const x of [-10, 0, 10]) {
    const lamp = new THREE.PointLight(0xffd28a, 0, 18, 2);
    lamp.position.set(x, 5.5, 0);
    scene.add(lamp);
    lamps.push(lamp);
  }

  // --- DAY / NIGHT --------------------------------------------------------
  let isNight = false;
  function setNight(night) {
    isNight = night;
    if (night) {
      scene.background.set(0x0a1026);
      scene.fog.color.set(0x0a1026);
      ambient.intensity = 0.18;
      sun.intensity = 0.25;
      sun.color.set(0x8aa0ff); // cool moonlight
      lamps.forEach((l) => (l.intensity = 1.2));
    } else {
      scene.background.set(0x9fc6ff);
      scene.fog.color.set(0x9fc6ff);
      ambient.intensity = 0.7;
      sun.intensity = 1.6;
      sun.color.set(0xfff2d8);
      lamps.forEach((l) => (l.intensity = 0));
    }
  }
  function toggleNight() {
    setNight(!isNight);
    return isNight;
  }

  // --- KEEP IT RESPONSIVE -------------------------------------------------
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { scene, camera, renderer, toggleNight };
}
