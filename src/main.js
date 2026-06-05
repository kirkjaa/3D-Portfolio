/* ===========================================================================
   main.js — the entry point. It wires the pieces together and runs the
   game loop. Read this file top-to-bottom to see the whole app in one place.
   =========================================================================== */

import * as THREE from 'three';
import { createStage } from './scene.js';
import { buildWorld } from './world.js';
import { createCharacter, followCamera } from './character.js';
import { createInteractions } from './interactions.js';
import { PORTFOLIO } from './data.js';

// 1. Stage: scene, camera, renderer, day/night toggle.
const { scene, camera, renderer, toggleNight } = createStage();

// 2. World: floor, walls, furniture, interactive stations.
const { colliders, interactives, zones } = buildWorld(scene);

// 3. Player + the interaction system.
const player = createCharacter(scene);
const interactions = createInteractions({
  camera,
  renderer,
  interactives,
  playerMesh: player.mesh
});

// 4. HUD wiring -------------------------------------------------------------
document.title = `${PORTFOLIO.owner} · 3D Portfolio`;

const zoneEl = document.getElementById('zone-name');
let currentZone = '';
function updateZone() {
  const x = player.mesh.position.x;
  const zone = zones.find((z) => x >= z.minX && x < z.maxX);
  const name = zone ? zone.name : 'Lobby';
  if (name !== currentZone) {
    currentZone = name;
    zoneEl.textContent = name;
  }
}

const dayNightBtn = document.getElementById('daynight-btn');
dayNightBtn.addEventListener('click', () => {
  const night = toggleNight();
  dayNightBtn.textContent = night ? '☀️ Day' : '🌙 Night';
});

// Start screen: don't run input until the player clicks "Enter".
let started = false;
const startOverlay = document.getElementById('start-overlay');
document.getElementById('start-btn').addEventListener('click', () => {
  startOverlay.classList.add('hidden');
  started = true;
});

// 5. THE GAME LOOP ----------------------------------------------------------
// requestAnimationFrame calls our function ~60x/second. We use a clock to get
// "delta time" (seconds since last frame) so movement is speed-consistent
// regardless of the user's frame rate.
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05); // clamp to avoid huge jumps

  if (started && !interactions.isPopupOpen()) {
    player.update(dt, colliders);
    updateZone();
  }
  followCamera(camera, player.mesh, dt);
  interactions.update(dt);

  renderer.render(scene, camera);
}

animate();
