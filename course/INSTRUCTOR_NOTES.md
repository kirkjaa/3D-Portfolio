# Instructor Notes

Companion to [`LESSON.md`](LESSON.md). Pacing, checkpoints, common student
errors, discussion prompts, and a grading rubric.

## Format & pacing

Designed for **two 90-minute sessions** (or one 3–4h workshop). Each module ends
at a runnable checkpoint — a natural stopping/saving point.

| Session | Modules | Outcome |
| --- | --- | --- |
| **1** | 0 → 1 → 2 → 3 | A house you can walk around with a follow camera. |
| **2** | 4 → 5 → 6 → (8) | Clickable popups, polish, students' own content, deploy. |
| Optional | 7, stretch goals | AI models, mini-game, mobile, audio. |

Per module, budget roughly: **5 min** concept → **10 min** prompt + review the
agent's plan → **10 min** run & read the code → **5 min** the callout
discussion. Adjust to your cohort.

## Teaching stance (important)

This is **not** a copy-the-prompt-and-move-on course. The learning objective is
**directing and reviewing an AI agent**, with Three.js as the vehicle. Enforce
the two review steps every time:

1. **Read the plan Artifact** before approving. Cold-call a student to summarize
   what the agent is *about* to do.
2. **Read the generated code.** After each module, ask someone to point to the
   scene/camera/renderer (M1), the doorway gap (M2), the `dt` multiply (M3), or
   the raycast (M4).

If students only paste prompts, they pass the demo and fail the debugging. The
review habit is the grade.

## Checkpoints (what "done" looks like)

- **M0:** `npm run dev` serves a blank page, no console errors.
- **M1:** screen is sky-blue (the renderer is alive).
- **M2:** house with 3 rugs, walls, doorway gaps, furniture, pulsing rings.
- **M3:** walk with WASD; character faces movement; camera trails; walls block;
  doorways pass.
- **M4:** proximity hint shows; click/E opens popup; Esc/backdrop closes.
- **M5:** start screen → HUD room name updates → day/night works. Finished.
- **M6:** student's real content in `data.js`; at least one custom tweak.

## Common student errors (and the fix)

| Symptom | Cause | Fix |
| --- | --- | --- |
| Black/blank screen | No light, or camera not added/positioned, or render not called | Check `createStage` ran and `renderer.render` is in the loop. |
| Character runs faster on some laptops | Movement not multiplied by `dt` | Use `SPEED * dt`. |
| Player teleports through walls after tab-out | Huge delta after inactivity | Clamp `dt` to `0.05`. |
| Clicks do nothing | Raycasting whole scene / Y not flipped / wrong `targets` | Flip pointer Y; raycast the `targets` array. |
| Popup opens but world keeps moving | Loop doesn't check `isPopupOpen()` | Gate `player.update` on it. |
| Assets 404 in production only | Absolute paths / missing `base` | `base:'./'`; test with `npm run preview`. |
| Agent added React/TS unprompted | Vague constraints | Point to `AGENTS.md`; re-prompt "vanilla JS only." |

## Discussion prompts (5 min each)

- *Why multiply movement by delta time?* (Decouple speed from frame rate.)
- *Why store walls as both meshes and collider boxes?* (Drawing vs. physics are
  different concerns.)
- *Why keep portfolio text in `data.js` instead of in `world.js`?* (Separation of
  content and logic; non-coders can edit.)
- *The agent's plan looked fine but the result was wrong — what would you change
  in the prompt?* (Specify the contract: signatures, return shape, a verify step.)
- *Game feel:* have two students set different `SPEED`/camera values and vote on
  which feels better. Why?

## Grading rubric (100 pts)

| Criteria | Pts |
| --- | --- |
| Project runs; all 3 rooms walkable; collision works | 20 |
| All 6 interactions open correct popups (click **and** E) | 15 |
| `data.js` fully personalized (real bio, projects, links) | 15 |
| Day/night + HUD + start screen functional | 10 |
| **Can explain the code** (oral check: scene/camera/renderer, `dt`, raycasting) | 20 |
| **Prompting & review quality** (used `AGENTS.md`, small tasks, read plans) | 10 |
| At least one original extension (new room/prop/feature) | 10 |

> Weight the two **bold** rows heavily. A student who can explain the code and
> shows disciplined prompting has met the real objective, even if their art is
> plain. A beautiful build they can't explain has not.

## Differentiation

- **Struggling:** pair them; have them build only through M4; ship a 2-room
  version. The win is "I directed an agent to build something that runs."
- **Advanced:** Module 7 (GLTF models) + a stretch goal (mini-game/minimap).
  Challenge: re-run a module with Claude Sonnet 4.5 instead of Gemini and
  compare the plans and code.

## Materials checklist

- [ ] Node 18+ and Antigravity installed pre-class (send instructions a week
      ahead — installs eat class time).
- [ ] This repo available as the reference finished product.
- [ ] `LESSON.md` + `ANTIGRAVITY_PROMPTS.md` open in tabs.
- [ ] A projector to demo the plan-review loop live once before students start.
