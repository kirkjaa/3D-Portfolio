# Building a 3D Game-Style Developer Portfolio with Google Antigravity

### A step-by-step course lesson · vanilla Three.js + Vite · beginner-friendly

> **What you'll build:** a walkable, game-style portfolio — a little house with
> three rooms. Your character walks around with `WASD`, and clicking the glowing
> objects opens popups with your bio, projects, and contact info. Day/night
> toggle, a follow camera, and collision included.
>
> **How you'll build it:** you won't hand-type most of the code. You'll *direct*
> Google **Antigravity** (Google's agent-first IDE) to build it for you, one
> module at a time — and this lesson teaches you both **how to prompt the agent**
> and **how to read & understand the code it produces**. That second part is what
> separates a developer from someone who pastes prompts.

---

## Table of contents

- [0. Who this is for & what you need](#0-who-this-is-for--what-you-need)
- [1. The big picture: what is Antigravity?](#1-the-big-picture-what-is-antigravity)
- [2. The mental model: how a 3D scene works](#2-the-mental-model-how-a-3d-scene-works)
- [3. Module 0 — Install & scaffold (with Antigravity)](#3-module-0--install--scaffold-with-antigravity)
- [4. Module 1 — The stage: scene, camera, renderer, lights](#4-module-1--the-stage-scene-camera-renderer-lights)
- [5. Module 2 — Build the house (the world)](#5-module-2--build-the-house-the-world)
- [6. Module 3 — The player, camera & collision](#6-module-3--the-player-camera--collision)
- [7. Module 4 — Interactivity: clicks, proximity, popups](#7-module-4--interactivity-clicks-proximity-popups)
- [8. Module 5 — Polish: day/night, HUD, start screen](#8-module-5--polish-daynight-hud-start-screen)
- [9. Module 6 — Make it yours](#9-module-6--make-it-yours)
- [10. Module 7 — The AI asset pipeline (optional, from the article)](#10-module-7--the-ai-asset-pipeline-optional-from-the-article)
- [11. Module 8 — Deploy it](#11-module-8--deploy-it)
- [12. Stretch goals](#12-stretch-goals)
- [13. Senior engineer & game designer recommendations](#13-senior-engineer--game-designer-recommendations)

Every coding module maps to **one file** in `src/`. The exact, copy-paste
prompts you give the Antigravity agent live in
[`ANTIGRAVITY_PROMPTS.md`](ANTIGRAVITY_PROMPTS.md) — keep it open in a second tab.

---

## 0. Who this is for & what you need

**You should know:** basic HTML, CSS, and JavaScript (variables, functions,
arrays, `import`/`export`). You do **not** need any prior 3D, game, or Three.js
experience.

**Install before class:**

1. **Node.js** (v18+) — <https://nodejs.org>. Check with `node -v`.
2. **Google Antigravity** — download from <https://antigravity.google>.
   It's free for individuals and runs on macOS, Windows, and Linux.
3. A **Google account** to sign into Antigravity (gives you Gemini 3 Pro access).

**Time:** ~3–4 hours, or two 90-minute sessions (Modules 0–3, then 4–8).

> 🛠️ **Senior Engineer Tip — verify your toolchain first.** Before you write a
> line of code, confirm `node -v` and `npm -v` print versions. 90% of "it
> doesn't work" in week one is a missing or mismatched toolchain, not your code.

---

## 1. The big picture: what is Antigravity?

Google Antigravity is an **agent-first IDE** — a fork of VS Code where AI agents
do the typing and you act as the **director and reviewer**. Three things matter
for this course:

| Surface | What it is | When you use it |
| --- | --- | --- |
| **Editor view** | A normal code editor with AI tab-completion and inline chat. | Reading code, small tweaks, asking "what does this line do?" |
| **Manager (Agent) view** | Where you spawn agents that work autonomously on a task and report back. | "Build the whole world module." Large, multi-file work. |
| **Artifacts** | Deliverables the agent produces — task lists, implementation **plans**, screenshots, browser recordings. You comment on them like a Google Doc. | Reviewing *what the agent intends to do* before it does it. |

**Configuration you'll set once** (Settings on first launch):

- **Terminal execution policy:** start on **`Auto`** (agent can run safe commands
  like `npm install` but pauses on risky ones). Avoid `Turbo` while learning —
  you want to watch what it runs.
- **Review policy:** **`Request Review`** — the agent shows you its plan and waits
  for your OK. This is the single most important setting for *learning*, because
  it forces you to read the plan.
- **Model:** **Gemini 3 Pro** is the default and is excellent at Three.js. (You
  can also pick Claude Sonnet 4.5 — try both on the same task and compare.)

> 🎮 **Game Designer Tip — you are the creative director.** The agent is a fast,
> tireless junior. It will build *exactly* what you describe, including your
> mistakes. The quality of your portfolio is the quality of your **direction**,
> not the model. That's why half of this course is about *prompting and
> reviewing*, not syntax.

### The golden loop you'll repeat all course

```
        ┌──────────────────────────────────────────────┐
        │ 1. PROMPT  — describe the next module clearly  │
        │ 2. PLAN    — read the agent's plan/Artifact    │
        │ 3. REVIEW  — approve, or leave a comment        │
        │ 4. RUN     — see it in the browser              │
        │ 5. READ    — understand the code it wrote       │
        │ 6. REFINE  — "now add X / fix Y"               │
        └──────────────────────────────────────────────┘
```

Steps **2 and 5** are non-negotiable. Skipping them is how people end up with a
codebase they can't debug. Read the plan, read the code.

---

## 2. The mental model: how a 3D scene works

Before any code, internalize this. **Every** Three.js app — and every 3D game —
is the same three objects plus a loop:

1. **Scene** 🎬 — the container/world that holds everything.
2. **Camera** 🎥 — the virtual eye; it decides what slice of the scene you see.
3. **Renderer** 🖌️ — the engine that takes the scene + camera and paints a 2D
   image onto an HTML `<canvas>`, ~60 times a second.

Add **meshes** (objects = *geometry* shape + *material* surface) and **lights**
to the scene, then run the **animation loop**:

```
every frame:
   move things a little
   renderer.render(scene, camera)   ← paint the new picture
```

> Think of it like a film set: the **scene** is the set, the **camera** is where
> you point the lens, **meshes** are the actors and props, **lights** make them
> visible, and the **renderer** is the camera operator snapping 60 photos a
> second to create the illusion of motion.

Coordinates: Three.js uses a **right-handed** system. `x` = right, `y` = **up**,
`z` = toward the camera. Our whole house lives on the flat `x/z` ground plane;
`y` is height. Hold onto that — it explains every `position.set(x, y, z)` you'll
read.

> 🛠️ **Senior Engineer Tip — learn the model, not the library.** Scene / camera /
> renderer / mesh / material / light / loop is *universal* — it's the same in
> Unity, Unreal, Godot, and Babylon.js. Master it here and you can read any 3D
> codebase.

---

## 3. Module 0 — Install & scaffold (with Antigravity)

**Goal:** an empty-but-running Vite + Three.js project.

### Step 3.1 — Open the project folder in Antigravity

`File → Open Folder` → pick an empty folder (e.g. `3d-portfolio`).

### Step 3.2 — Spawn your first agent task

Open the **Manager** view and create a new task. Paste **Prompt 0** from
[`ANTIGRAVITY_PROMPTS.md`](ANTIGRAVITY_PROMPTS.md). In short, it asks the agent
to scaffold a Vite vanilla-JS project, add `three`, and create the file
structure.

### Step 3.3 — Read the plan (Artifact), then approve

The agent posts a **plan Artifact**: the files it will create and the commands it
will run (`npm create vite`, `npm install three`). **Read it.** Does it install
`three`? Does it create an `index.html` and a `src/` folder? If yes, approve. If
it wants to add React or TypeScript, comment: *"Keep it vanilla JS, no framework,
no TypeScript."*

### Step 3.4 — Run it

In the Antigravity terminal:

```bash
npm install
npm run dev
```

Open the printed `localhost` URL. A blank page is success. ✅

> ⚠️ **Common pitfall:** the agent loves to "help" by adding tools you didn't ask
> for (TypeScript, ESLint, a UI framework). For a *learning* project, every extra
> tool is a new thing that can break. Constrain it in the prompt: *"vanilla
> JavaScript only."*

**Checkpoint:** you have `package.json`, `index.html`, `vite.config.js`, and a
`src/` folder; `npm run dev` serves a blank page.

---

## 4. Module 1 — The stage: scene, camera, renderer, lights

**Goal:** a blue sky, a follow-ready camera, sun + ambient light, shadows, and a
day/night switch. → produces [`src/scene.js`](../src/scene.js).

### Step 4.1 — Prompt the agent

Give the agent **Prompt 1** (see prompts file). It creates a `createStage()`
function returning `{ scene, camera, renderer, toggleNight }`.

### Step 4.2 — Read the code you got

Open `src/scene.js` in the Editor view and find these five things — if you can
point to each one, you understand the module:

```js
const scene = new THREE.Scene();                       // 1. the world
scene.background = new THREE.Color(0x9fc6ff);          //    sky color
const camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 200); // 2. the eye
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); // 3. painter
const sun = new THREE.DirectionalLight(0xfff2d8, 1.6); // 4. the light that casts shadows
renderer.shadowMap.enabled = true;                     // 5. turn shadows on
```

Key ideas to explain to your students:

- **`PerspectiveCamera(fov, aspect, near, far)`** — `fov` is how wide the lens is
  (50° is natural; 90°+ looks fish-eyed). `near`/`far` are the closest/farthest
  distances that get drawn. Anything outside that range is clipped.
- **Ambient vs directional light** — *ambient* is flat fill so nothing is pure
  black; *directional* is the sun: it has a direction and casts shadows. You
  almost always want both.
- **`setPixelRatio(Math.min(devicePixelRatio, 2))`** — retina screens have 2–3×
  the pixels. Rendering at full ratio melts laptops for almost no visual gain.
  Capping at 2 is the standard performance move.
- **Fog** (`scene.fog`) — fades distant things into the background color. It adds
  depth *and* lets the GPU skip far detail.

### Step 4.3 — Wire a temporary render call & verify

Ask the agent (Prompt 1b) to add a temporary `main.js` that calls
`createStage()` and renders once. You should now see a **blue screen** instead of
white. That blue is your sky — the renderer is alive.

> 🎮 **Game Designer Tip — light sets the mood before geometry does.** Warm sun +
> soft shadows reads as "cozy home." Try changing the sun color to `0xff8866`
> (sunset) and watch the entire emotional tone shift with zero new geometry.
> Lighting is your cheapest, highest-impact art tool.

> 🛠️ **Senior Engineer Tip — one source of truth for the renderer.** Notice the
> resize handler lives *inside* `createStage`. Keep setup and its teardown/resize
> logic together. Scattering `addEventListener('resize', …)` across files is how
> you get bugs nobody can find.

---

## 5. Module 2 — Build the house (the world)

**Goal:** floor, perimeter walls, two interior dividers **with doorways**, three
themed rooms with furniture, and glowing "interaction stations."
→ produces [`src/world.js`](../src/world.js).

This is the biggest module. Build it in **three passes** — don't ask for
everything at once. Small, reviewable steps are the whole point of agentic
development.

### Pass 1 — Floor + walls + collision data (Prompt 2a)

The agent builds `buildWorld(scene)` returning `{ colliders, interactives, zones }`
and adds the floor and walls. The crucial design decision to call out:

> **Walls are both *visible meshes* and *invisible collision boxes*.** When the
> agent creates a wall it also pushes an axis-aligned box (`{minX,maxX,minZ,maxZ}`)
> into a `colliders` array. The character module will use that array to stop you
> walking through walls. Drawing and colliding are *separate concerns* that
> happen to share a position.

Doorways are made by **splitting** a divider wall into two segments with a gap in
the middle — there's no "subtract a hole" operation; you just don't build the
middle piece. Show students this in `world.js`:

```js
for (const x of [-5, 5]) {
  makeWall(scene, colliders, wallMat, x, -5.75, WALL_T, 8.5); // top segment
  makeWall(scene, colliders, wallMat, x, 5.75, WALL_T, 8.5);  // bottom segment
}                                                             // ← gap = doorway
```

### Pass 2 — Furniture (Prompt 2b)

Now the rooms get props, all made from primitives (`BoxGeometry`,
`CylinderGeometry`, `ConeGeometry`) grouped together. Point out the pattern:

```js
function buildDesk(scene, x, z, color) {
  const g = new THREE.Group();   // a Group lets you move many meshes as one unit
  // ...add a top + four legs to g...
  place(g, scene, x, z);
}
```

> **Groups are how you build "objects" out of simple shapes.** A desk is one
> top + four legs in a Group. Move the group → everything moves together. This is
> exactly how real game props are assembled (just with modeled meshes instead of
> boxes).

### Pass 3 — Interaction stations (Prompt 2c)

Each clickable spot gets a `station(scene, interactives, stationId, x, z, radius)`
call that adds: a **glowing ring** on the floor (so players know it's special)
and an **invisible cylinder** as a big, easy click target tagged with
`userData = { interactive: true, stationId }`. The `stationId` must match a key
in `data.js`.

> 🎮 **Game Designer Tip — telegraph everything interactable.** Players won't
> click what doesn't look clickable. The pulsing halo is *affordance* — a visual
> promise of "something happens here." Every game from Zelda to Portal glows,
> outlines, or highlights interactables. Never make the player guess.

> 🛠️ **Senior Engineer Tip — separate data from world.** Notice the world only
> stores a `stationId` *string*, not the bio text. The actual content lives in
> `data.js`. This is the same reason apps separate config from code: a
> non-programmer (or future you) can edit content without touching 3D logic, and
> you can't break the scene by fixing a typo in your bio.

**Checkpoint:** after wiring `buildWorld` into `main.js`, you see a house with
three colored rugs, walls, furniture, and pulsing purple rings. You can't move
yet — that's next.

---

## 6. Module 3 — The player, camera & collision

**Goal:** a character you steer with `WASD`, a camera that smoothly follows, and
walls that actually stop you. → produces [`src/character.js`](../src/character.js).

### Step 6.1 — Prompt (Prompt 3)

The agent builds `createCharacter(scene)` (a capsule body + sphere head + a
"nose" so you can see which way you face) and a `followCamera(camera, target, dt)`
helper.

### Step 6.2 — The four concepts to teach here

**1. Delta time (`dt`).** Movement must be `SPEED * dt`, never just `SPEED`.
`dt` is *seconds since the last frame*. Without it, the game runs faster on a
144 Hz monitor than a 60 Hz one. Multiplying by `dt` makes speed consistent for
everyone. This is the #1 beginner game-physics bug.

```js
mesh.position.x += mx * SPEED * dt;   // ✅ frame-rate independent
mesh.position.x += mx * SPEED;        // ❌ speed depends on the user's hardware
```

**2. Normalizing diagonals.** Holding W+D should not be faster than W alone.
Dividing the movement vector by its length fixes the classic "diagonal speed
boost."

**3. Smooth follow camera with `lerp`.** The camera eases toward its target each
frame instead of snapping:

```js
const t = 1 - Math.pow(0.001, dt);    // frame-rate-independent smoothing
camera.position.lerp(desired, t);
```

Hard-snapping the camera feels robotic and can cause motion sickness; easing
feels alive. Have students try `t = 1` (instant) vs `0.05` (floaty) to feel it.

**4. Circle-vs-box collision.** The player is treated as a **circle** (radius
~0.55). For each wall box we find the closest point on the box to the circle's
center; if that's closer than the radius, we **push the player out** along that
direction. Walk the class through the two cases in `resolveCollisions()`: center
*inside* the box vs. *overlapping an edge/corner*.

> 🛠️ **Senior Engineer Tip — clamp your delta time.** See
> `Math.min(clock.getDelta(), 0.05)` in `main.js`. If the user tabs away for 5
> seconds, the next frame's `dt` is huge and the player would "teleport" through
> walls (collision can't catch a 35-unit jump). Clamping `dt` is a one-line fix
> for a whole class of "I fell through the floor" bugs.

> 🎮 **Game Designer Tip — game feel lives in the tuning constants.** `SPEED`,
> `TURN_LERP`, and the camera offset are the *feel* of your game. Spend real time
> here. Slightly-too-fast turning feels twitchy; slightly-too-slow feels sluggish.
> "Juice" isn't extra features — it's tuning the three numbers you already have.

**Checkpoint:** you can walk around all three rooms, the character turns to face
movement, the camera trails you, and you bump off walls but pass through doorways.

---

## 7. Module 4 — Interactivity: clicks, proximity, popups

**Goal:** click (or press `E` near) a glowing object to open a popup with your
content. → produces [`src/interactions.js`](../src/interactions.js) +
[`src/data.js`](../src/data.js).

### Step 7.1 — Content first (Prompt 4a)

Have the agent create `data.js` — a `PORTFOLIO` object with a `stations` map. Do
this *before* the interaction logic so there's real content to show.

### Step 7.2 — Raycasting (Prompt 4b)

This is the one genuinely new 3D concept. **Raycasting** = "shoot an invisible
ray from the camera through the mouse pointer and report what 3D objects it
hits." That's how you turn a 2D click into a 3D selection.

```js
pointer.x = (e.clientX / window.innerWidth) * 2 - 1;   // pixels → -1..1
pointer.y = -(e.clientY / window.innerHeight) * 2 + 1; // (y is flipped)
raycaster.setFromCamera(pointer, camera);
const hits = raycaster.intersectObjects(targets, false);
if (hits.length) openStation(hits[0].object.userData.stationId);
```

Two details worth a slide:
- The mouse must be converted from **pixels** to **Normalized Device
  Coordinates** (`-1` to `+1`), and the **y axis is flipped** (screen y grows
  downward, 3D y grows upward).
- We only test against the small `targets` array (the invisible cylinders), not
  the entire scene. Raycasting the whole scene every click is wasteful — give the
  ray the *shortlist*.

### Step 7.3 — Proximity + the "Press E" hint (Prompt 4c)

Each frame, the module measures the distance from the player to every station,
finds the nearest one *in range*, brightens its halo, and **projects its 3D
position to 2D screen space** to place the floating HTML hint:

```js
tmp.set(active.x, 2.4, active.z).project(camera);     // 3D world → clip space
const sx = (tmp.x * 0.5 + 0.5) * window.innerWidth;   // → screen pixels
```

This `project()` trick — anchoring an HTML element to a 3D point — is how you do
nameplates, health bars, and labels in web games. It's a genuinely useful pattern
to know.

> 🛠️ **Senior Engineer Tip — pause the simulation when UI is open.** In `main.js`
> the loop checks `!interactions.isPopupOpen()` before running movement. When a
> popup is up, the world freezes. Decide *deliberately* whether your game pauses
> behind UI — forgetting to is why characters "keep walking" under a menu.

> 🎮 **Game Designer Tip — two input paths for one action.** We support *both*
> click and `E`. Mouse-users click; keyboard/"in-the-flow" players press `E`
> without moving their hand off WASD. Meeting players where their hands already
> are is a small thing that makes a game feel considerate.

**Checkpoint:** walking near a station shows the hint; clicking or pressing `E`
opens the popup; `Esc` or the backdrop closes it.

---

## 8. Module 5 — Polish: day/night, HUD, start screen

**Goal:** the touches that make it feel finished. → finalizes
[`src/main.js`](../src/main.js), `index.html`, and `style.css`.

Prompt the agent (Prompt 5) to add:

- **Start screen** with controls, hidden on "Enter." (Gates input until the
  player is ready — and tells them how to play. Never drop a player into a game
  with no controls shown.)
- **HUD** showing the current room name (computed from the player's `x`) and the
  day/night button.
- **Day/night toggle** — flips sky color, fog, ambient/sun intensity, and
  switches the indoor point-lights on. (The `toggleNight` you built in Module 1
  finally gets used.)

> 🎮 **Game Designer Tip — the first 5 seconds decide everything.** A title, a
> one-line "what is this," and clear controls turn "what am I looking at?" into
> "oh, cool, let me explore." Polish isn't the last 10% — for a portfolio it's
> the part that gets you the interview.

> 🛠️ **Senior Engineer Tip — derive state, don't duplicate it.** The room name is
> *computed* from the player's position every frame, not stored in a variable you
> have to remember to update. Derived state can't fall out of sync. (We only
> touch the DOM when the name actually changes — see the `if (name !==
> currentZone)` guard — because DOM writes are slow.)

**Checkpoint:** this is the finished product. Compare your build against the
reference in this repo and diff anything that behaves differently.

---

## 9. Module 6 — Make it yours

The whole point. Open [`src/data.js`](../src/data.js) and replace the placeholder
text, links, and project lists with your real content. No 3D knowledge needed —
this is the file you'd hand to a non-coder.

Then, in Antigravity, try natural-language customizations (Prompt 6 has a menu):

- *"Change the Office rug color to deep green and the player capsule to orange."*
- *"Add a fourth room on the right called the Garden with a tree made of a brown
  cylinder trunk and a green sphere canopy."*
- *"Make the day/night button also play a soft click sound."*

> 🛠️ **Senior Engineer Tip — one change, one test.** Make a single change, save,
> look at the browser, confirm it works, *then* make the next. Batching five
> changes and getting a black screen means five suspects. This habit is the
> difference between minutes and hours of debugging.

---

## 10. Module 7 — The AI asset pipeline (optional, from the article)

Our furniture is boxes — perfect for learning, less flashy than the article's
modeled house. Here's the exact pipeline Saurabh used to get real 3D models,
which you can layer on **without changing any of your logic** (you just swap the
mesh, the collider and `stationId` stay):

1. **Concept art — Gemini ("Nano Banana Pro").** Prompt Gemini for a flat,
   front-facing image of the prop you want (e.g. *"a cozy reading chair, single
   object, plain white background, orthographic front view"*). Plain background +
   single object = cleaner 3D conversion.
2. **2D → 3D — Meta SAM 3D.** Upload that image; download the generated model as
   **`.glb`**.
3. **(Characters) Animate — Adobe Mixamo.** Upload a humanoid model, pick a
   "walking" animation, download. Touch up in **Blender** if needed.
4. **Load it — Three.js `GLTFLoader`.** Ask Antigravity (Prompt 7) to add a loader
   and replace a primitive with your `.glb`, keeping its position and the
   interaction station intact.

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const loader = new GLTFLoader();
loader.load('/models/chair.glb', (gltf) => {
  gltf.scene.position.set(11, 0, 5);
  scene.add(gltf.scene);
});
```

> 🛠️ **Senior Engineer Tip — budget your polygons and your bytes.** A single
> over-detailed `.glb` can be 20 MB and tank load time on mobile. Compress models
> (Draco/meshopt), lazy-load rooms you're not in, and keep the *primitives* as a
> low-end fallback. A portfolio that doesn't load is worse than one made of boxes.

> 🎮 **Game Designer Tip — consistency beats fidelity.** One photoreal chair next
> to ten flat boxes looks *worse* than eleven matching boxes. Pick one art style
> (all stylized, or all realistic) and commit. A coherent low-poly house reads as
> intentional; a mismatched one reads as unfinished.

---

## 11. Module 8 — Deploy it

`npm run build` creates a static `dist/` folder. Two easy paths:

- **Netlify / Vercel / GitHub Pages** — drag-and-drop `dist/`, or connect the
  repo. (Because `vite.config.js` sets `base: './'`, it works from any
  sub-path.) This is what the article's live demo uses.
- **Docker + Google Cloud Run** (the article's route) — ask Antigravity for
  Prompt 8: a multi-stage Dockerfile (build with Node, serve `dist/` with nginx),
  then `gcloud run deploy`. Good when you want a container, custom headers, or
  server-side bits later.

> ⚠️ **Common pitfall:** assets 404 in production but work in dev. Almost always
> an absolute-path (`/models/...`) issue or a missing `base`. Always run
> `npm run preview` (which serves the *real* build) before deploying.

---

## 12. Stretch goals

Pick based on ambition — each is a self-contained Antigravity task:

1. **Mobile controls** — an on-screen joystick for touch (the article's portfolio
   is mobile-friendly; yours should be too).
2. **A mini-game** — the article's "Debug Hero." Start tiny: click falling "bug"
   sprites for points in 30 seconds.
3. **Footstep audio + ambient music**, gated behind the Enter button (browsers
   block autoplay until a user gesture).
4. **Minimap** — a small top-down canvas showing room layout and a player dot.
5. **A friendly cat** that wanders the house on a simple path (the article's "cat
   mode").

> 🎮 **Game Designer Tip — scope is the real boss.** The article's author shipped
> by cutting: one mini-game, not five. Build the smallest version that's *fun*,
> ship it, then add. A finished box-house beats an unfinished masterpiece every
> single time.

---

## 13. Senior engineer & game designer recommendations

A summary of the judgment calls baked into this course — the "why," collected:

**As a senior software engineer:**

1. **Read the plan and read the code.** Antigravity makes generating code free;
   that makes *understanding* it the scarce skill. The two review steps in the
   golden loop are the lesson.
2. **Constrain the agent.** "Vanilla JS, no new dependencies, one module at a
   time." A tightly scoped prompt gives reviewable diffs; "build my whole
   portfolio" gives an unmaintainable blob.
3. **Separate concerns** — content (`data.js`), world (`world.js`), control
   (`character.js`), interaction (`interactions.js`), setup (`scene.js`). Each
   file has one job and can be understood alone. This is *why* the agent could
   build it module-by-module.
4. **Frame-rate independence (`dt`) and clamped delta** aren't optional polish;
   they're correctness. Teach them as rules, not tips.
5. **Derive state instead of duplicating it**, and **touch the DOM as little as
   possible** in a render loop.
6. **Performance is a feature:** cap pixel ratio, use fog, raycast a shortlist,
   budget your asset bytes. A portfolio is judged on whether it loads.

**As a game designer:**

1. **Affordance** — make interactables obviously interactable (the glowing halos).
2. **Game feel** — the magic is in tuning `SPEED`, turn speed, and camera
   smoothing, not in adding features.
3. **Onboarding** — show controls in the first 5 seconds; never make players
   guess.
4. **Mood through light** — lighting and color set tone faster and cheaper than
   geometry.
5. **Coherent art direction** beats mismatched high fidelity.
6. **Scope discipline** — ship the small fun thing.

> **The meta-lesson:** Antigravity collapses the cost of *writing* code, so your
> value shifts up the stack to **directing, reviewing, and judging**. This course
> is really teaching that skill, using a 3D portfolio as the vehicle. Standing out
> "doesn't mean being louder; it means being more intentional and creative with
> the tools we have." — Saurabh Mhatre

---

### Where to go next

- Read the source files in order: `main.js` → `scene.js` → `world.js` →
  `character.js` → `interactions.js`. Each is heavily commented.
- Work through every prompt in [`ANTIGRAVITY_PROMPTS.md`](ANTIGRAVITY_PROMPTS.md).
- Instructors: see [`INSTRUCTOR_NOTES.md`](INSTRUCTOR_NOTES.md) for pacing,
  checkpoints, common student errors, and a grading rubric.
