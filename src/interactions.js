/* ===========================================================================
   interactions.js — makes objects "clickable".

   Two ways to interact, both wired up here:
     • CLICK  — we shoot a ray from the camera through the mouse and see which
                interactive object it hits (this is "raycasting").
     • PRESS E — opens whichever interactive you're currently standing next to.

   It also drives the floating "Press E" hint and the glowing halo pulse.
   =========================================================================== */

import * as THREE from 'three';
import { PORTFOLIO } from './data.js';

export function createInteractions({ camera, renderer, interactives, playerMesh }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const targets = interactives.map((i) => i.target);

  // DOM elements
  const hintEl = document.getElementById('hint');
  const overlay = document.getElementById('popup-overlay');
  const titleEl = document.getElementById('popup-title');
  const bodyEl = document.getElementById('popup-body');
  const closeBtn = document.getElementById('popup-close');

  let active = null;       // interactive the player is currently near
  let popupOpen = false;
  let clock = 0;
  const tmp = new THREE.Vector3();

  // --- open / close popup -------------------------------------------------
  function openStation(stationId) {
    const data = PORTFOLIO.stations[stationId];
    if (!data) return;
    titleEl.textContent = data.title;
    bodyEl.innerHTML = data.body;
    overlay.classList.remove('hidden');
    popupOpen = true;
    hintEl.classList.add('hidden');
  }
  function close() {
    overlay.classList.add('hidden');
    popupOpen = false;
  }

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close(); // click the dimmed backdrop to dismiss
  });

  // --- click to interact (raycasting) -------------------------------------
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (popupOpen) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length > 0) openStation(hits[0].object.userData.stationId);
  });

  // --- keyboard: E to interact, Esc to close ------------------------------
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && popupOpen) close();
    if (e.code === 'KeyE' && !popupOpen && active) openStation(active.stationId);
  });

  // --- per-frame update ---------------------------------------------------
  function update(dt) {
    clock += dt;

    // Find the nearest interactive within range of the player.
    active = null;
    let bestDist = Infinity;
    for (const i of interactives) {
      const dx = playerMesh.position.x - i.x;
      const dz = playerMesh.position.z - i.z;
      const dist = Math.hypot(dx, dz);
      const inRange = dist < i.radius + 1.2;

      // Gently pulse every halo; pulse the in-range one brighter.
      const base = inRange ? 0.85 : 0.45;
      i.halo.material.opacity = base + Math.sin(clock * 4) * 0.15;
      const scale = inRange ? 1.1 + Math.sin(clock * 4) * 0.06 : 1;
      i.halo.scale.setScalar(scale);

      if (inRange && dist < bestDist) {
        bestDist = dist;
        active = i;
      }
    }

    // Position the "Press E" hint above the active object (3D → 2D screen).
    if (active && !popupOpen) {
      tmp.set(active.x, 2.4, active.z).project(camera);
      const sx = (tmp.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-tmp.y * 0.5 + 0.5) * window.innerHeight;
      hintEl.style.left = `${sx}px`;
      hintEl.style.top = `${sy}px`;
      hintEl.classList.remove('hidden');
    } else {
      hintEl.classList.add('hidden');
    }
  }

  return { update, isPopupOpen: () => popupOpen };
}
