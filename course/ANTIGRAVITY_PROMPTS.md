# Antigravity Build Kit — Context Engineering & Prompts

Everything a student needs to build the 3D portfolio **by directing the
Antigravity agent**. Work top to bottom. Each prompt is copy-paste ready and
produces one module of the finished product.

> **How to read this file:** First do the one-time **Context Engineering** setup
> (Part A) — it loads the agent with the rules and architecture so every later
> prompt is short and reliable. Then run the **Build Prompts** (Part B) in order.

---

## Part A — Context Engineering (do this ONCE, first)

"Context engineering" = deliberately controlling *what the agent knows* before
you ask it to do anything. A well-loaded agent needs tiny prompts and makes few
mistakes. A cold agent needs huge prompts and guesses. We load context in three
layers.

### Layer 1 — Settings (the agent's operating mode)

In Antigravity **Settings**, set these before your first task:

| Setting | Value | Why |
| --- | --- | --- |
| Model | **Gemini 3 Pro** | Strong at Three.js; generous free limits. |
| Terminal execution | **Auto** | Runs `npm install` etc., pauses on risky commands. |
| Review policy | **Request Review** | Forces the agent to show a plan you approve. This is your learning safety net. |

### Layer 2 — The project "constitution" (`AGENTS.md`)

Create a file named **`AGENTS.md`** in your project root. Antigravity (like most
agent IDEs) automatically reads this as standing instructions for *every* task,
so you never repeat your rules. Paste this in:

```markdown
# Project: 3D Game-Style Developer Portfolio

## What we're building
A walkable, game-style developer portfolio: a small house with 3 rooms
(Office, Studio, Library). The player walks with WASD, a camera follows, and
clicking glowing objects opens HTML popups with portfolio content. Built with
vanilla Three.js + Vite. Day/night toggle included.

## Hard rules (do not violate)
- Vanilla JavaScript ONLY. No TypeScript, no React, no UI frameworks.
- The ONLY runtime dependency is `three`. The ONLY dev dependency is `vite`.
  Do not add others without asking me first.
- ES modules everywhere (`import`/`export`, `"type": "module"`).
- Build ONE module per task. Do not create files I didn't ask for.
- Comment generously and for a beginner: explain *why*, not just *what*.
- Keep functions small and single-purpose. Separate concerns by file.

## Architecture (target file layout)
- index.html        : page shell + HUD/popup/start-screen markup
- src/main.js       : entry point + the requestAnimationFrame game loop
- src/scene.js      : createStage() -> { scene, camera, renderer, toggleNight }
- src/world.js      : buildWorld(scene) -> { colliders, interactives, zones }
- src/character.js  : createCharacter(scene) + followCamera(camera, target, dt)
- src/interactions.js : createInteractions({...}) -> { update, isPopupOpen }
- src/data.js       : PORTFOLIO content object (the only file a non-coder edits)
- src/style.css     : HUD / popup / start-screen styling

## Conventions
- Coordinates: house sits on the x/z ground plane, y is up. Interior spans
  roughly x: -15..15, z: -10..10.
- "Stations" are interactive spots. Each has a string `stationId` that must
  match a key in src/data.js -> PORTFOLIO.stations.
- Movement MUST use delta time (seconds since last frame) for frame-rate
  independence. Clamp delta to 0.05 max.

## Definition of done for any module
- `npm run dev` runs with no console errors.
- The change is visible in the browser.
- Code is commented for a beginner.
```

> **Why this works:** every prompt below can now be one or two sentences, because
> the agent already knows the stack, the rules, the file layout, and your
> definition of done. That is the entire game of context engineering — front-load
> the stable stuff so the variable stuff stays short.

### Layer 3 — Per-task context (the prompt itself)

Each build prompt below already follows a reliable shape. Teach students this
**RIGS-style skeleton** so they can write their own later:

```
ROLE:    You are a senior Three.js engineer building one module.
INPUT:   <what already exists / files to read first>
GOAL:    <the specific, testable outcome of THIS task>
RULES:   <constraints beyond AGENTS.md, e.g. exact function signatures>
OUTPUT:  <which file(s) to create/edit + "show me a plan first">
```

> 🛠️ **Tip:** the most common reason an agent goes off the rails is a vague
> GOAL. "Make the portfolio nice" is unbuildable. "Add a follow camera that eases
> toward `player.position + (0,15,16)` each frame" is one PR.

---

## Part B — Build Prompts (run in order)

For each: paste the prompt into a **new Manager task**, **read the plan Artifact**,
approve, run, then read the code. The "✅ Verify" line is your checkpoint.

---

### Prompt 0 — Scaffold the project

```
ROLE: You are setting up a new front-end project.
GOAL: Scaffold a Vite + vanilla-JavaScript app with Three.js installed.
RULES:
- Use Vite's vanilla (NOT vanilla-ts) template.
- Add `three` as the only runtime dependency.
- Create the file layout from AGENTS.md as EMPTY stub files with a one-line
  comment header in each describing its job. Do not implement logic yet.
- Set "base": "./" in vite.config.js so the build works from any sub-path.
- Add a <canvas id="scene"> to index.html and link src/style.css.
OUTPUT: Show me the plan and the list of commands you'll run before executing.
```

✅ **Verify:** `npm install && npm run dev` serves a blank page with no console
errors. You have `index.html`, `vite.config.js`, and stub files in `src/`.

---

### Prompt 1 — The stage (scene, camera, renderer, lights)

```
ROLE: Senior Three.js engineer. Implement src/scene.js only.
GOAL: Export createStage() returning { scene, camera, renderer, toggleNight }.
RULES:
- Scene: sky-blue background (0x9fc6ff) and matching Fog for depth.
- PerspectiveCamera(50, aspect, 0.1, 200), positioned up and back (~0,16,18).
- WebGLRenderer({ canvas:#scene, antialias:true }); enable PCFSoft shadow maps;
  cap pixelRatio at 2.
- Lights: AmbientLight (soft fill) + a warm DirectionalLight "sun" that casts
  shadows (tighten its shadow camera box around the ~28-unit house).
- Add 3 indoor PointLights along the house, intensity 0 by day.
- toggleNight(): flips background, fog, ambient/sun intensity & color, and turns
  the indoor lamps on/off. Return the new isNight boolean.
- Add a window 'resize' handler that updates camera aspect + renderer size.
OUTPUT: src/scene.js, commented for a beginner. Plan first.
```

> **Prompt 1b (temporary smoke test):** *"In src/main.js, import createStage,
> call it, and render one frame so I can confirm I see a blue screen. We'll
> replace this shortly."*

✅ **Verify:** the page is sky-blue instead of white.

---

### Prompt 2a — World: floor + walls + collision data

```
ROLE: Senior Three.js engineer. Implement the first pass of src/world.js.
GOAL: Export buildWorld(scene) returning { colliders, interactives, zones }.
       For now, build only the floor and walls.
RULES:
- Export a BOUNDS constant for the interior limits (approx x:-14.2..14.2,
  z:-9.2..9.2) used later to clamp the player.
- Flat floor (PlaneGeometry rotated -90deg on X) that receives shadows, plus a
  large grass plane underneath.
- A makeWall(scene, colliders, mat, cx, cz, sx, sz) helper that adds a box wall
  AND pushes its axis-aligned box {minX,maxX,minZ,maxZ} (with small padding)
  into the colliders array.
- Build 4 perimeter walls. Then build TWO interior dividers at x=-5 and x=5,
  each made of two segments with a ~3-unit doorway GAP around z=0.
- Add three colored floor "rugs" centered at x=-10, 0, 10 to mark the rooms.
- Return zones = [{name,minX,maxX}] for Office/Studio/Library.
- interactives stays empty for now.
OUTPUT: src/world.js. Plan first.
```

✅ **Verify:** after importing buildWorld in main.js, you see a floor, four
outer walls, two inner walls with doorway gaps, and three colored rugs.

---

### Prompt 2b — World: furniture from primitives

```
GOAL: Add furniture to src/world.js, all from Three.js primitives grouped with
THREE.Group. Each builder takes (scene, x, z[, color]) and uses a place()
helper to position the group.
ITEMS:
- Office (x≈-10): a desk; a glowing framed certificate on the north wall.
- Studio (x≈0): a desk with a monitor whose screen glows cyan; a camera on a
  tripod near the south wall.
- Library (x≈10): a tall bookshelf with rows of colorful "books"; a mailbox;
  a decorative reading chair.
RULES: everything castShadow + receiveShadow where sensible. Keep builders small.
OUTPUT: edit src/world.js. Plan first.
```

✅ **Verify:** each room now has recognizable furniture.

---

### Prompt 2c — World: interactive stations

```
GOAL: Add a station(scene, interactives, stationId, x, z, radius) helper and
place stations on the interactive props.
RULES:
- Each station adds: (1) a flat glowing RING on the floor (DoubleSide, semi-
  transparent) as the visual "interact here" affordance; (2) an INVISIBLE
  cylinder click-target (material visible:false) at that spot with
  userData = { interactive:true, stationId }.
- Push { stationId, x, z, radius, halo, target } into the interactives array.
- Place stations with these EXACT ids: desk, certificate (Office);
  computer, camera (Studio); bookshelf, mailbox (Library).
OUTPUT: edit src/world.js. Plan first.
```

✅ **Verify:** six pulsing purple rings appear on the interactive props.

---

### Prompt 3 — Player, follow camera & collision

```
ROLE: Senior Three.js engineer. Implement src/character.js.
GOAL: Export createCharacter(scene) and followCamera(camera, target, dt).
createCharacter:
- Build a player from primitives: capsule body, sphere head, a small cone
  "nose" pointing +Z so we can see facing direction. Group them. castShadow.
- Start near the south doorway (~0,0,7).
- Listen for WASD + arrow keys (use a Set of pressed codes; clear on blur).
- Return { mesh, update(dt, colliders) }.
- update(): world-aligned movement (W=-Z, S=+Z, A=-X, D=+X). NORMALIZE the
  move vector. Move by SPEED*dt (SPEED≈7). Then resolve collisions vs colliders
  (treat player as a circle radius≈0.55: push out of any overlapping box; handle
  the center-inside-box case too). Clamp final position to BOUNDS. Rotate the
  mesh to face travel direction using a shortest-angle lerp. Add a subtle walk
  bob.
followCamera:
- Ease camera toward target.position + (0,15,16) each frame using
  frame-rate-independent lerp (t = 1 - 0.001**dt); lookAt the player (+1.2 y).
OUTPUT: src/character.js, then wire player.update + followCamera into main.js's
loop. Plan first.
```

✅ **Verify:** you walk with WASD, the character faces its direction, the camera
trails smoothly, walls block you, doorways let you pass.

---

### Prompt 4a — Content data

```
GOAL: Create src/data.js exporting a PORTFOLIO object with `owner` and a
`stations` map. Keys MUST be exactly: desk, certificate, computer, camera,
bookshelf, mailbox. Each value: { id, title, body } where body is an HTML
string (use <h3>, <ul>, <a target="_blank" rel="noopener">, and a .tag-row of
.tag spans). Fill with friendly placeholder portfolio content + a note telling
the user to edit this file.
OUTPUT: src/data.js. Plan first.
```

✅ **Verify:** file exists; ids line up with the stations from Prompt 2c.

---

### Prompt 4b — Click interaction (raycasting)

```
ROLE: Senior Three.js engineer. Implement src/interactions.js.
GOAL: Export createInteractions({ camera, renderer, interactives, playerMesh })
returning { update(dt), isPopupOpen() }.
THIS PROMPT: wire up click-to-open only.
RULES:
- Build a Raycaster + a pointer Vector2. Keep a `targets` array of the
  interactives' invisible click-targets.
- On renderer.domElement 'pointerdown' (ignore if a popup is open): convert the
  mouse to Normalized Device Coordinates (remember to flip Y), setFromCamera,
  intersectObjects(targets,false), and if hit, open the popup for that
  hit's userData.stationId.
- openStation(id): read PORTFOLIO.stations[id], fill #popup-title and
  #popup-body, reveal #popup-overlay. close(): hide it. Wire #popup-close and a
  backdrop click to close.
OUTPUT: src/interactions.js + the popup markup in index.html + popup styles in
style.css + wire interactions into main.js. Plan first.
```

✅ **Verify:** clicking a glowing object opens its popup; close works.

---

### Prompt 4c — Proximity hint + keyboard interact

```
GOAL: Extend src/interactions.js update(dt).
RULES:
- Each frame: find the nearest interactive within (radius+1.2) of playerMesh.
  Pulse every halo's opacity/scale with Math.sin; pulse the in-range one
  brighter. Track it as `active`.
- If `active` and no popup open: project its world position (x, ~2.4, z) to
  screen pixels and place the #hint element there; else hide #hint.
- Keydown: 'KeyE' opens `active`'s station; 'Escape' closes the popup.
OUTPUT: edit src/interactions.js + add #hint markup/styles. Plan first.
```

✅ **Verify:** a "Press E" hint floats over the nearest object; E opens it; Esc
closes.

---

### Prompt 5 — Polish: start screen, HUD, day/night, game loop

```
GOAL: Finalize src/main.js, index.html, style.css.
RULES:
- Start overlay (#start-overlay) with title, one-line description, a controls
  list, and an "Enter" button. Hide it on click and only THEN allow movement.
- HUD (#hud): a #zone-name pill (top-left) + a day/night button (top-right).
- Game loop with THREE.Clock: dt = min(getDelta(), 0.05). Each frame, if started
  AND popup not open: player.update(dt, colliders) and update the zone name
  (derive room from player.x via zones; only touch the DOM when it changes).
  Always: followCamera + interactions.update + renderer.render.
- Day/night button calls toggleNight() and swaps its label 🌙/☀️.
- Set document.title from PORTFOLIO.owner.
OUTPUT: finalize the three files. Plan first.
```

✅ **Verify:** the finished product — start screen → explore → interact →
day/night.

---

### Prompt 6 — Customization menu (use any, anytime)

Natural-language tweaks once it works. Run one at a time:

```
- "Change the player capsule color to orange and the Office rug to deep green."
- "Add a 4th room 'Garden' to the right (extend BOUNDS, add a divider with a
   doorway, a rug, a tree = brown cylinder trunk + green sphere canopy, and a
   'garden' station)."
- "Slow the player turn speed slightly and pull the camera a little higher so
   it feels more top-down. Show me the exact constants you changed."
- "Add a soft footstep tick using the Web Audio API while the player moves,
   gated so it only starts after the Enter button (browser autoplay rules)."
```

---

### Prompt 7 — (Optional) Swap a box for an AI-generated 3D model

```
GOAL: Replace the reading chair primitive with a GLB model without changing its
interaction station.
RULES:
- Add GLTFLoader from 'three/addons/loaders/GLTFLoader.js'.
- Load '/models/chair.glb' from the public/ folder; set its position to the
  chair's spot; enable shadows on its meshes (traverse + castShadow).
- Leave the existing collider and the 'bookshelf' station untouched.
- If the file is missing, keep the primitive as a fallback and log a warning.
OUTPUT: edit src/world.js. Plan first.
```

> Asset pipeline (outside the IDE): Gemini image → Meta SAM 3D → `.glb` →
> (characters: Adobe Mixamo + Blender). Put the `.glb` in `public/models/`.

---

### Prompt 8 — (Optional) Dockerize for Google Cloud Run

```
GOAL: Add production hosting via Docker + Google Cloud Run.
RULES:
- Multi-stage Dockerfile: stage 1 uses node to `npm ci && npm run build`;
  stage 2 uses nginx:alpine to serve /dist on port 8080 (Cloud Run's port).
- Add a .dockerignore (node_modules, dist).
- Give me the exact `gcloud run deploy` command and explain each flag.
OUTPUT: Dockerfile, .dockerignore, deploy instructions. Plan first.
```

---

## Quick reference — the prompting habits that matter

1. **Load context once** (`AGENTS.md`), then keep prompts tiny.
2. **One module per task.** Reviewable diffs beat giant blobs.
3. **Always "Plan first."** Read the Artifact before approving.
4. **State the exact contract** — function names, return shapes, constants.
5. **Give a testable "✅ Verify."** If you can't test it, you can't tell if the
   agent succeeded.
6. **Constrain dependencies.** "No new packages without asking."
7. **Iterate in plain language** once it runs ("make the camera higher").
