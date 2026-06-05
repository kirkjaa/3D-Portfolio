# 🏠 3D Game-Style Developer Portfolio

A walkable, game-style developer portfolio built with **vanilla Three.js + Vite**.
Explore a little house with three rooms (Office, Studio, Library), walk your
character around with WASD, and click the glowing objects to reveal portfolio
content. Includes a day/night toggle and a follow-camera.

This is the **finished product** that accompanies the course lesson in
[`course/LESSON.md`](course/LESSON.md). Everything is built from Three.js
primitives (boxes, cylinders, spheres) so it runs instantly with no asset
downloads — the lesson shows how to upgrade to AI-generated 3D models later.

![rooms: Office · Studio · Library](course/preview.txt)

## Run it

```bash
npm install
npm run dev      # opens http://localhost:5173
```

```bash
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## Controls

| Key | Action |
| --- | --- |
| `W` `A` `S` `D` / arrows | Move |
| `E` or click | Interact with the nearby glowing object |
| `Esc` | Close a popup |
| 🌙 button (top-right) | Toggle day / night |

## Make it yours

Open [`src/data.js`](src/data.js) and edit the text, links, and project lists.
That single file controls everything that appears in the popups — no 3D
knowledge required.

## Project structure

```
index.html            # page shell + HUD/popup/start-screen markup
src/
  main.js             # entry point + the game loop (start here)
  scene.js            # scene, camera, renderer, lights, day/night
  world.js            # floor, walls, rooms, furniture, interactive stations
  character.js        # player mesh, WASD movement, collision, follow camera
  interactions.js     # raycasting clicks, proximity hints, popups
  data.js             # ← your portfolio content (edit this)
  style.css           # HUD / popup / start-screen styling
course/
  LESSON.md           # the full step-by-step teaching lesson
  INSTRUCTOR_NOTES.md  # pacing, checkpoints, grading, discussion prompts
```

## Tech

[Three.js](https://threejs.org) for 3D · [Vite](https://vitejs.dev) for the dev
server & build. Inspired by Saurabh Mhatre's
["I Built a 3D Game-Style Interactive Developer Portfolio with Three.js, Gemini & AntiGravity"](https://dev.to/saurabhnative/i-built-a-3d-game-style-interactive-developer-portfolio-with-threejs-gemini-antigravity-3ie9).
