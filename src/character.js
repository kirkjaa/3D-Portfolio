/* ===========================================================================
   character.js — the player you walk around as, the controls, the collision,
   and the camera that follows you.

   Controls are "world-aligned": W moves away from the camera, S toward it,
   A/D strafe left/right. Simple and predictable for a top-down-ish view.
   =========================================================================== */

import * as THREE from 'three';
import { BOUNDS } from './world.js';

const SPEED = 7;            // units per second
const RADIUS = 0.55;        // collision circle around the player
const TURN_LERP = 0.18;     // how snappily the character faces its direction

export function createCharacter(scene) {
  const mesh = new THREE.Group();

  // Body — a capsule. CapsuleGeometry(radius, length, capSegs, radialSegs)
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.45, 0.7, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x7c5cff, roughness: 0.5 })
  );
  body.position.y = 0.95;
  body.castShadow = true;
  mesh.add(body);

  // Head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xffe0bd, roughness: 0.6 })
  );
  head.position.y = 1.75;
  head.castShadow = true;
  mesh.add(head);

  // A little "nose" so we can tell which way the character is facing.
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.3, 12),
    new THREE.MeshStandardMaterial({ color: 0xffb38a })
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.75, 0.34);
  mesh.add(nose);

  mesh.position.set(0, 0, 7); // start near the south door, facing the rooms
  scene.add(mesh);

  // --- INPUT --------------------------------------------------------------
  const keys = new Set();
  const DOWN = { KeyW: 1, KeyS: 1, KeyA: 1, KeyD: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 };
  window.addEventListener('keydown', (e) => {
    if (DOWN[e.code]) { keys.add(e.code); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  // Safety: if the window loses focus, stop "holding" keys.
  window.addEventListener('blur', () => keys.clear());

  let facing = 0;          // current Y rotation
  let walkTime = 0;        // drives the bob animation

  function update(dt, colliders) {
    // 1. Read input into a movement vector.
    let mx = 0;
    let mz = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;

    const moving = mx !== 0 || mz !== 0;

    if (moving) {
      // Normalize so diagonal isn't faster than straight movement.
      const len = Math.hypot(mx, mz);
      mx /= len;
      mz /= len;

      let nx = mesh.position.x + mx * SPEED * dt;
      let nz = mesh.position.z + mz * SPEED * dt;

      // 2. Resolve collisions, then clamp to the house bounds.
      ({ x: nx, z: nz } = resolveCollisions(nx, nz, colliders));
      nx = THREE.MathUtils.clamp(nx, BOUNDS.minX, BOUNDS.maxX);
      nz = THREE.MathUtils.clamp(nz, BOUNDS.minZ, BOUNDS.maxZ);

      mesh.position.x = nx;
      mesh.position.z = nz;

      // 3. Turn to face the direction of travel (shortest-angle lerp).
      facing = lerpAngle(facing, Math.atan2(mx, mz), TURN_LERP);

      // 4. Walk bob.
      walkTime += dt * 12;
      body.position.y = 0.95 + Math.abs(Math.sin(walkTime)) * 0.08;
    } else {
      walkTime = 0;
      body.position.y = 0.95;
    }
    mesh.rotation.y = facing;
  }

  return { mesh, update };
}

/* ---------------------------------------------------------------------------
   Camera follow — keeps a fixed offset behind/above the player and eases
   toward it each frame so motion feels smooth, not robotic.
--------------------------------------------------------------------------- */
const camOffset = new THREE.Vector3(0, 15, 16);
const desired = new THREE.Vector3();
const lookAt = new THREE.Vector3();

export function followCamera(camera, target, dt) {
  desired.copy(target.position).add(camOffset);
  // Frame-rate independent smoothing.
  const t = 1 - Math.pow(0.001, dt);
  camera.position.lerp(desired, t);
  lookAt.copy(target.position);
  lookAt.y += 1.2;
  camera.lookAt(lookAt);
}

/* ---------------------------------------------------------------------------
   Collision: treat the player as a circle and push it out of any wall box
   (axis-aligned bounding box) it overlaps.
--------------------------------------------------------------------------- */
function resolveCollisions(x, z, colliders) {
  for (const c of colliders) {
    // Case A: center is INSIDE the box — push out the nearest face.
    if (x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) {
      const dl = x - c.minX;
      const dr = c.maxX - x;
      const dt = z - c.minZ;
      const db = c.maxZ - z;
      const m = Math.min(dl, dr, dt, db);
      if (m === dl) x = c.minX - RADIUS;
      else if (m === dr) x = c.maxX + RADIUS;
      else if (m === dt) z = c.minZ - RADIUS;
      else z = c.maxZ + RADIUS;
      continue;
    }
    // Case B: circle overlaps a corner/edge — push along the contact normal.
    const cx = THREE.MathUtils.clamp(x, c.minX, c.maxX);
    const cz = THREE.MathUtils.clamp(z, c.minZ, c.maxZ);
    const dx = x - cx;
    const dz = z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < RADIUS * RADIUS && d2 > 0) {
      const d = Math.sqrt(d2);
      const push = (RADIUS - d) / d;
      x += dx * push;
      z += dz * push;
    }
  }
  return { x, z };
}

// Lerp between two angles taking the shortest way around the circle.
function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}
