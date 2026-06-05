# Project: 3D Game-Style Developer Portfolio

> This file is the agent's "constitution." Antigravity (and most agent IDEs)
> read it automatically as standing instructions for every task, so prompts can
> stay short. See `course/ANTIGRAVITY_PROMPTS.md` for the build prompts.

## What we're building
A walkable, game-style developer portfolio: a small house with 3 rooms
(Office, Studio, Library). The player walks with WASD, a camera follows, and
clicking glowing objects opens HTML popups with portfolio content. Built with
vanilla Three.js + Vite. Day/night toggle included.

## Hard rules (do not violate)
- Vanilla JavaScript ONLY. No TypeScript, no React, no UI frameworks.
- The ONLY runtime dependency is `three`. The ONLY dev dependency is `vite`.
  Do not add others without asking first.
- ES modules everywhere (`import`/`export`, `"type": "module"`).
- Build ONE module per task. Do not create files that weren't asked for.
- Comment generously and for a beginner: explain *why*, not just *what*.
- Keep functions small and single-purpose. Separate concerns by file.

## Architecture (file layout)
- index.html          : page shell + HUD/popup/start-screen markup
- src/main.js         : entry point + the requestAnimationFrame game loop
- src/scene.js        : createStage() -> { scene, camera, renderer, toggleNight }
- src/world.js        : buildWorld(scene) -> { colliders, interactives, zones }
- src/character.js    : createCharacter(scene) + followCamera(camera, target, dt)
- src/interactions.js : createInteractions({...}) -> { update, isPopupOpen }
- src/data.js         : PORTFOLIO content object (the only file a non-coder edits)
- src/style.css       : HUD / popup / start-screen styling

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
