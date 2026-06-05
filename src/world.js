/* ===========================================================================
   world.js — builds the HOUSE: floor, walls, room dividers, furniture.

   Everything here is made from Three.js "primitives" (boxes, cylinders,
   planes). No downloaded 3D models needed — great for learning, and it runs
   instantly. The lesson explains how to swap these for AI-generated .glb
   models later (the SAM 3D / Mixamo pipeline from the article).

   We return three useful things:
     • colliders    — invisible boxes the character can't walk through (walls)
     • interactives — the glowing objects you can click / press E on
     • zones        — x-ranges used to show the current room name in the HUD
   =========================================================================== */

import * as THREE from 'three';

// House interior reaches from -15..15 on X and -10..10 on Z.
const WALL_H = 6;
const WALL_T = 0.4;
export const BOUNDS = { minX: -14.2, maxX: 14.2, minZ: -9.2, maxZ: 9.2 };

export function buildWorld(scene) {
  const colliders = [];
  const interactives = [];

  // -------------------------------------------------------------------------
  // FLOOR
  // -------------------------------------------------------------------------
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 20),
    new THREE.MeshStandardMaterial({ color: 0xcdb79a, roughness: 0.95 })
  );
  floor.rotation.x = -Math.PI / 2; // planes are vertical by default; lay it flat
  floor.receiveShadow = true;
  scene.add(floor);

  // Grass apron around the house so the world doesn't end abruptly.
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    new THREE.MeshStandardMaterial({ color: 0x4a7c3f, roughness: 1 })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.02;
  grass.receiveShadow = true;
  scene.add(grass);

  // -------------------------------------------------------------------------
  // ROOM RUGS — colored floor patches so each room reads as its own space.
  // -------------------------------------------------------------------------
  addRug(scene, -10, 0x6d5ac4); // Office  — purple
  addRug(scene, 0, 0x2f8f9d);   // Studio  — teal
  addRug(scene, 10, 0xc46a5a);  // Library — terracotta

  // -------------------------------------------------------------------------
  // WALLS — perimeter + two interior dividers, each with a doorway gap.
  // makeWall(centerX, centerZ, sizeX, sizeZ)
  // -------------------------------------------------------------------------
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf3ede3, roughness: 0.9 });

  // Perimeter
  makeWall(scene, colliders, wallMat, 0, -10, 30, WALL_T); // north
  makeWall(scene, colliders, wallMat, 0, 10, 30, WALL_T);  // south
  makeWall(scene, colliders, wallMat, -15, 0, WALL_T, 20); // west
  makeWall(scene, colliders, wallMat, 15, 0, WALL_T, 20);  // east

  // Interior dividers at x = -5 and x = 5, each split around a doorway (z≈0).
  for (const x of [-5, 5]) {
    makeWall(scene, colliders, wallMat, x, -5.75, WALL_T, 8.5); // top segment
    makeWall(scene, colliders, wallMat, x, 5.75, WALL_T, 8.5);  // bottom segment
  }

  // -------------------------------------------------------------------------
  // FURNITURE + INTERACTIVE STATIONS
  // Each interactive uses station() which adds a glowing halo + click target.
  // The `stationId` must match a key in data.js → PORTFOLIO.stations.
  // -------------------------------------------------------------------------

  // ----- OFFICE (left room, center x ≈ -10) -----
  buildDesk(scene, -11, -6, 0x5b4636);
  station(scene, interactives, 'desk', -11, -6, 1.6);

  // A framed certificate on the north wall
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2, 1.4, 0.15),
    new THREE.MeshStandardMaterial({ color: 0xffd76a, roughness: 0.4, metalness: 0.3 })
  );
  frame.position.set(-10, 3.2, -9.7);
  frame.castShadow = true;
  scene.add(frame);
  station(scene, interactives, 'certificate', -10, -8.4, 1.4);

  // ----- STUDIO (middle room, center x ≈ 0) -----
  buildDesk(scene, -1, -6, 0x2b2b3a);
  buildMonitor(scene, -1, -6.2, 0x00d4ff); // glowing screen = "code"
  station(scene, interactives, 'computer', -1, -6, 1.6);

  buildCamera(scene, 2.5, 6); // a camera on a tripod = YouTube/content
  station(scene, interactives, 'camera', 2.5, 6, 1.4);

  // ----- LIBRARY (right room, center x ≈ 10) -----
  buildBookshelf(scene, 13.4, -4);
  station(scene, interactives, 'bookshelf', 12.4, -4, 1.6);

  buildMailbox(scene, 8, 7.5);
  station(scene, interactives, 'mailbox', 8, 7.5, 1.4);

  // A cozy reading chair (decor only, no interaction)
  buildChair(scene, 11, 5, 0x8a5a3c);

  // -------------------------------------------------------------------------
  // ZONES — used by the HUD to display which room you're standing in.
  // -------------------------------------------------------------------------
  const zones = [
    { name: '💼 Office', minX: -15, maxX: -5 },
    { name: '🎬 Studio', minX: -5, maxX: 5 },
    { name: '📚 Library', minX: 5, maxX: 15 }
  ];

  return { colliders, interactives, zones };
}

/* ---------------------------------------------------------------------------
   Helpers
--------------------------------------------------------------------------- */

function addRug(scene, x, color) {
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 16),
    new THREE.MeshStandardMaterial({ color, roughness: 1 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(x, 0.01, 0);
  rug.receiveShadow = true;
  scene.add(rug);
}

function makeWall(scene, colliders, mat, cx, cz, sx, sz) {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(sx, WALL_H, sz), mat);
  wall.position.set(cx, WALL_H / 2, cz);
  wall.castShadow = true;
  wall.receiveShadow = true;
  scene.add(wall);
  // Store an axis-aligned box (plus a little padding) for collision.
  const pad = 0.3;
  colliders.push({
    minX: cx - sx / 2 - pad,
    maxX: cx + sx / 2 + pad,
    minZ: cz - sz / 2 - pad,
    maxZ: cz + sz / 2 + pad
  });
  return wall;
}

/**
 * Creates a glowing interaction marker at (x, z) and registers it.
 * `radius` is how close the player must be for the "press E" hint to show.
 */
function station(scene, interactives, stationId, x, z, radius) {
  // Flat glowing ring on the floor.
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.7, radius * 0.95, 32),
    new THREE.MeshBasicMaterial({
      color: 0x7c5cff,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.set(x, 0.03, z);
  scene.add(halo);

  // An invisible cylinder is the actual click target (big & easy to hit).
  const target = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 3, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  target.position.set(x, 1.5, z);
  target.userData = { interactive: true, stationId };
  scene.add(target);

  interactives.push({ stationId, x, z, radius, halo, target });
}

// --- furniture builders (just grouped primitives) --------------------------

function buildDesk(scene, x, z, color) {
  const g = new THREE.Group();
  const top = box(2.6, 0.18, 1.2, color, 0.7);
  top.position.y = 1.1;
  g.add(top);
  for (const [dx, dz] of [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]]) {
    const leg = box(0.14, 1.1, 0.14, color, 0.7);
    leg.position.set(dx, 0.55, dz);
    g.add(leg);
  }
  place(g, scene, x, z);
}

function buildMonitor(scene, x, z, screenColor) {
  const g = new THREE.Group();
  const screen = box(1.3, 0.8, 0.08, 0x111111, 0.3);
  screen.position.y = 1.85;
  g.add(screen);
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.65),
    new THREE.MeshBasicMaterial({ color: screenColor })
  );
  glow.position.set(0, 1.85, 0.05);
  g.add(glow);
  const stand = box(0.12, 0.4, 0.12, 0x111111, 0.3);
  stand.position.y = 1.45;
  g.add(stand);
  place(g, scene, x, z);
}

function buildCamera(scene, x, z) {
  const g = new THREE.Group();
  // tripod legs
  for (const a of [0, 1, 2]) {
    const leg = box(0.08, 2, 0.08, 0x222222, 0.4);
    const ang = (a / 3) * Math.PI * 2;
    leg.position.set(Math.cos(ang) * 0.4, 1, Math.sin(ang) * 0.4);
    leg.rotation.z = Math.cos(ang) * 0.18;
    leg.rotation.x = -Math.sin(ang) * 0.18;
    g.add(leg);
  }
  const body = box(0.9, 0.6, 0.6, 0x333333, 0.4);
  body.position.y = 2.1;
  g.add(body);
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.5, 20),
    new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.2 })
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 2.1, 0.5);
  g.add(lens);
  place(g, scene, x, z);
}

function buildBookshelf(scene, x, z) {
  const g = new THREE.Group();
  const frame = box(0.5, 4, 3, 0x6b4a2f, 0.8);
  frame.position.y = 2;
  g.add(frame);
  // colorful book rows
  const colors = [0xe74c3c, 0x3498db, 0x2ecc71, 0xf1c40f, 0x9b59b6, 0xe67e22];
  for (let shelf = 0; shelf < 3; shelf++) {
    for (let b = 0; b < 7; b++) {
      const book = box(0.3, 0.7, 0.18, colors[(shelf + b) % colors.length], 0.9);
      book.position.set(-0.05, 0.9 + shelf * 1.1, -1.1 + b * 0.32);
      g.add(book);
    }
  }
  place(g, scene, x, z);
}

function buildChair(scene, x, z, color) {
  const g = new THREE.Group();
  const seat = box(1, 0.25, 1, color, 0.85);
  seat.position.y = 0.7;
  g.add(seat);
  const back = box(1, 1, 0.2, color, 0.85);
  back.position.set(0, 1.25, -0.4);
  g.add(back);
  place(g, scene, x, z);
}

function buildMailbox(scene, x, z) {
  const g = new THREE.Group();
  const post = box(0.16, 1.4, 0.16, 0x5a4632, 0.8);
  post.position.y = 0.7;
  g.add(post);
  const boxBody = box(0.7, 0.5, 0.5, 0xc0392b, 0.5);
  boxBody.position.y = 1.5;
  g.add(boxBody);
  place(g, scene, x, z);
}

// tiny utilities ------------------------------------------------------------

function box(sx, sy, sz, color, roughness = 0.8) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    new THREE.MeshStandardMaterial({ color, roughness })
  );
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function place(group, scene, x, z) {
  group.position.set(x, 0, z);
  scene.add(group);
}
