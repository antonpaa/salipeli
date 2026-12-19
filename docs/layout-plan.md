# Salipeli: moving to the 240 m² gym layout (analysis and plan)

Source: `gym-layout.pdf` (one Google Slides page). **The page crops the bottom of the plan.** The bottom wall, bench press 2–5, the incline bench and the equipment box fall outside the page, but they are in the vector data. All 38 shapes were measured from the vector data and scaled so that the total area is 240 m².

- Measured drawing: [gym-layout-measured.svg](gym-layout-measured.svg)
- Rendered: `captures/50-layout-measured.png`

## 1. What the plan says

| | Size | Notes |
|---|---|---|
| Main hall | 22.9 × 8.7 m (199 m²) | Entrance door ("Ov") on the right wall at 6.0–8.1 m |
| Back room | 8.4 × 4.8 m (41 m²) | Opens into the main hall through a 2.5 m gap that lands right at the top of the danger strip |
| Lifting platform | 1.5 × 8.4 m | Runs along the whole left wall |
| "ÄLÄ KULJE EDESTÄ" | 1.5 × 6.9 m | Painted strip right in front of the platform. The plan matches spec §6.2, but as a long strip, not a 4 × 3 sector |

The plan has 37 pieces of equipment in 6 natural areas:

- **Platform and squats:** platform, 2 squat cages, squat stand, equipment box.
- **Free weights:** 2 dumbbell racks (6.2 m + 4.1 m) along the back wall, 2 flat benches, cable crossover (6.8 m).
- **Machine row:** high pulley, lat pulldown, shoulder press, low pulley, leg extension, hack squat, leg press.
- **Bench row:** 5 bench presses along the front wall, incline bench.
- **Cardio:** 2 bikes, 2 cross-trainers, treadmill, rower. These sit by the entrance.
- **Back room (bodyweight/core):** dip station, pull-up station, hip thrust, wall bars, ab crunch machine, ab bench, calf machine.

**Missing from the plan but needed by the game:** the mirror (the mirror NPC). *Update 19 Dec: the owner removed the protein bar and its shake from the game entirely, so it is no longer placed.* Proposal:

- Make the wall behind the dumbbell racks a mirror wall. That is where a real gym puts it.

Both are drawn as dashed proposals in the SVG.

## 2. Implications

**Scale and screen.** Today's room is 13 × 13 tiles at roughly 1 m per tile. Keeping today's character size on a phone means 1 tile ≈ 0.75 m, which gives **31 × 18 tiles in an L shape**. In isometric view that projects to about **1580 × 970 logical px against a 960 × 540 viewport (≈ 1.7 × 1.8 screens)**.

- Fitting everything on one screen would need about 0.55× zoom. Characters would be roughly 30 CSS px tall on a phone, and the station tap targets would get too small.
- **So the game needs a camera:** it follows the player and the player can pan by dragging. The 6 areas above become quick-jump chips.
- Bigger screens can zoom out to about 0.8×.

**Occlusion.** Seen from the camera, the back wall and the left wall (with the platform and danger strip) stay visible. The front walls are cut away, as now. The wall between the back room and the main hall sits in the middle of the view, so it has to be **glass or half-height**, or fade out when the player is inside.

Tall equipment (cage uprights, crossover towers, pulldown masts) has to be able to stand in front of characters. A single baked room image cannot do that. **The room render therefore has to split** into:

- a baked background: floor, walls, flat items;
- one depth-sorted sprite per piece of equipment, drawn by the same Nordic vector renderer and packed into an atlas.

This also fixes package A's open items: diagonal resting bars, static extension roller, and per-machine "empty" patches.

**Payload and performance.**

- At today's quality, the room image alone would grow from 663 kB to about 2 MB. Background plus atlas, at a slightly lower WebP quality and loaded spawn-area-first, should land at about 1.2–1.6 MB. Total `dist` would then be about 3–3.5 MB against the 5 MB limit in spec §12.
- Off-screen actors must be culled; that is the biggest saving.
- The body-frame LRU should rise to 160 (perf finding 2), because there will be more NPCs and idle poses.

**Rules and anti-cheat.** Server replay only sees exercise ids, roar, crossings and plate drops, never positions. **A new floor plan therefore changes no server rule.** Server-side changes come only if new exercises are added: `equipment.json` → scoring, `scoreLimit` and a backend redeploy.

**Pacing.** Average station-to-station walks roughly double (about 6 → 12–15 tiles). That adds about 1–1.5 min to a typical 7:21 run, so the pacing simulator needs real path lengths. Walking speed (now 2.7 tiles/s ≈ 2 m/s at 0.75 m tiles) can rise if runs drift past 10 min.

Viewer distance (5 tiles) becomes 3.75 m. With 2× more NPCs, more sets will have viewers, so "show" points rise. Re-check the score distribution and `scoreLimit`.

**Spec deviations to approve.**

- NPC count goes from 4–6 to about 10.
- The danger sector becomes the plan's strip: the active segment in front of the lifter's lane blinks, the rest stays painted.
- A camera with panning is added.

The Tiled requirement is kept: `gym.json` stays the single source of truth, generated once from the measured layout and editable in Tiled.

**Equipment versus exercises.** There are 13 exercises on 8 station kinds today. The plan has about 27 equipment kinds.

- **Phase 1 (no rule change):** the same exercise runs on several pieces of equipment.
  - bench → 5 bench presses + incline;
  - squat → 2 cages + stand;
  - curl, raise and overhead → both dumbbell racks;
  - row → low pulley;
  - twist and crunch → crossover and high pulley;
  - press → leg press and hack;
  - extension.
  
  The duplicates also mean far fewer "Hetki vielä" blocks with more NPCs. The other equipment is used by NPCs and their idle routines.
- **Phase 2 (rule change, backend redeploy):** add about 7 exercises: pull-up, dip, hip thrust, lat pulldown, machine shoulder press, calf raise, ab crunch. They fill the thin pull and core coverage. Cap the total at about 20 so the exercise panel still fits a phone.
- Cardio can stay NPC-only, or later become a "lämmittely" (warm-up) buff. That is a design call, not needed now.

## 3. NPCs and idle animations

**About 10 NPCs** (one per 24 m²):

- The 5 existing personalities stay.
- 5 area regulars with routines: treadmill runner, bike or cross-trainer person, calisthenics regular in the back room, bench-row bro, and a PT with a client walking between machines.
- Regulars reuse the body system with palette and hair variants (cheap). Personalities keep unique faces.
- Crowd logic becomes data-driven: role → home area, preferred equipment, idle set, lines.

**Idle set** (new rig keyframes in `sprites/pose.ts`, 4 keyframes + half frames like the others):

- look at phone (exists as a seated pose; add a standing scroll);
- light stretches: overhead reach, quad pull, arm across chest, side bend;
- posing variants: double biceps, lat spread, next to the existing flex;
- drink from a bottle;
- check smartwatch;
- hands-on-knees recovery after a heavy set;
- chat pair: two NPCs facing each other with bubbles;
- wipe the machine. This prepares the spec's "Pyyhi laite" extra.

The player gets idle fidgets after about 4 s standing still.

## 4. Work packages (in order) and model fit

| # | Package | Depends on | Model | Why |
|---|---|---|---|---|
| L0 | Decisions above. `gym.json` generator from the measured layout (tiles, footprints, interaction tiles, facing, areas, glass wall, door spawn, danger strip with lanes) | — | **Opus 5.5** | Data model choices that every later package builds on |
| L1 | Camera and world: follow + drag pan + area chips, world↔screen for taps, labels, bubbles and zone overlay, safe areas, label culling (37 items: show only usable stations in view), A* on the L-shaped map with zone avoidance while warning | L0 | **Opus 5.5** | Cross-cutting. Touches the protected interaction invariants and every flow test |
| L2 | Room render split + new equipment art (about 20 new Nordic vector items, mirror wall, bar, glass wall, long platform), atlas bake, depth sorting, seated-machine stances | L0; can start in parallel with L1 | **Opus 5.5** (or **Fable 5.2** if first-pass art quality matters more than cost) | Highest visual bar. Earlier art needed several rounds of screenshot iteration |
| L3 | Idle animation set + player fidgets | — (can start now) | **Opus 5.5** | Anatomy and clipping judgement. Earlier poses were rejected for arm clips |
| L4 | NPC expansion: data-driven roles, area routines, ~10 actors, chat pairs, off-screen culling, LRU 160 | L1, L3 | **Sonnet 5.5** | Well specified once L1/L3 exist |
| L5 | Pacing re-run with real paths, viewer/score re-tune, tests and captures updated (flows, stations, perf on the new map) | L1, L4 | **Sonnet 5.5** (Haiku 5.5 for repeated capture sweeps) | Mechanical, verifiable against numbers |
| L6 | Phase 2 exercises (~7) + balance + backend redeploy | L5, owner OK | Sonnet 5.5 for code/sim, Opus 5.5 to review balance | Rule change: server replay, `scoreLimit` |

Parallel: L1, L2 and L3 can run at the same time with separate file ownership.

- **L1** owns `floor.ts`, `gym.ts`, `hud.ts`, `main.ts` and `style.css`.
- **L2** owns `nordic-study/`, the room part of `stage.ts` and the assets.
- **L3** owns `sprites/pose.ts` and `athletes/figure.ts`.

Then L4 → L5. L6 is optional and gated.

**Compliance checks that every package must keep:**

- spec §12 (≥ 30 FPS mid-range phone, < 5 MB);
- the Tiled map stays the source of truth;
- original art only (no Habbo assets, no copied characters);
- the server replay contract (unchanged until L6);
- privacy (unchanged);
- the shared deterministic rules.
