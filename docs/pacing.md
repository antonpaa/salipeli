# Package C — pacing evidence (simulation)

**Status: simulation only. No human play sessions have been recorded.** A scripted tap delay is not user evidence; HANDOFF §C stays open until real sessions are logged (see "Human sessions" below).

Reproduce (from repository root, read-only, ~1 min per 3000 runs):

```
npx vite-node tools/pacing.ts                          # 5 chars × 3 strategies × 200 seeds, typical think time
npx vite-node tools/pacing.ts -- --seeds 60 --think sweep
npx vite-node tools/pacing.ts -- --log tiina:balanced:7932   # one annotated run
npx vite-node tools/pacing.ts -- --seeds 200 --set maxEnergy=250 --set shake=25   # what-if, in memory only
npx vite-node tools/pacing.ts -- --json /tmp/pacing.json     # per-run records
```

Seeds are `i × 7919 + 13`, i = 1…N. Results below: 19 Dec 2026, checkout as of package C start (balance.json unchanged).

## What the simulator uses

Real code, imported unchanged: `replay`, `risk`, `maxKg`, `exercises`, `mulberry32`, `scoreLimit` (shared/scoring.ts), `Crowd` + `inZone` (game/crowd.ts: NPC wandering, station reservations, platform lifts every 20–35 s, 1.5 s warning + 6 s active, viewers ≤5 tiles with 16 s attention delay, phone sitter excluded), `route`/`move`/`project` (game/floor.ts). The frame loop follows `Workout.update` in game/gym.ts: 60 fps ticks (dt capped 80 ms), player speed 0.0044 tiles/ms, reps × 500 ms with the outcome rolled at set start against `risk(...)` from the current energy/boost, lift applied on completion with its start time, failed set → rolling plate (970 ms, game's own disc path and 29 px hit test against NPCs, −25), collapse 1.9 s after energy 0, crossing when inside the zone during the active phase (−100, 2 s freeze, 3 s cooldown), busy-machine denial in `go()`. One mulberry32 stream drives crowd + outcomes (as in gym.ts); a second stream drives the player. Panel defaults copied from game/hud.ts (preset rounding, 75 % / 8 reps default, per-move memory). Every run is re-validated: final `replay(log, now)` must equal the incremental state and stay ≤ `scoreLimit`.

### Assumptions (not measured)

| Think profile | after set → next station tap | new deck read | revisit deck | per extra tap | opening look |
|---|---|---|---|---|---|
| fast | 0.6 s | 1.2 s | 0.6 s | 0.25 s | 2 s |
| **typical** (default) | 1.2 s | 2.5 s | 1.2 s | 0.35 s | 4 s |
| slow | 2.5 s | 5.0 s | 2.5 s | 0.5 s | 8 s |

Each delay is jittered ×0.6–1.4. Extra taps = move change + preset + |reps − 8| + roar. Busy machine: wait ~1.5 s and retry, after two refusals avoid that machine for 10 s and replan. Active time stops when the player pauses to finish (game clock pauses).

| Strategy | Load / reps | Machine choice | Roar | Shake | Crossing awareness | Quit |
|---|---|---|---|---|---|---|
| cautious | 50 % preset (60 %) or 75 % (40 %), 5–6 reps, 40 % repeat a set | random still-needed group, nearest machine (noise 6 tiles) | 5 % per plan | when fatigue art shows (E<60) | stops before zone 90 % of lifts | 60 % per decision once vignette dims (E<15) |
| balanced | 75 %, 8 reps, 30 % repeat | nearest machine for any uncovered group; then least-volume group; best k/c at that machine | 15 % when no boost | E<35 | 60 % | 20 % per decision when dim |
| show-off | 90 % or 100 %, 3–5 reps | max s × (1 + nearby viewers) + coverage bonus − distance; waits ≤5 s at deck for viewers | always if ≥180 s since last, else 30 % | E<35 | 30 % | never (plays to exhaustion) |

Not modelled: mis-taps, deliberate waypoint routing around the zone (a stop is modelled as standing still), music/reading NPC speech, help screen, pauses, learning across workouts, strategy adaptation after failures (the show-off bot does not back off).

## Reachability (data only)

All five characters can earn all four groups (equipment.json × mobility). Make relies on the L1 cable crunch for core; his legs are press/extension only. In simulation 4/4 groups was reached in **100 %** of cautious and balanced runs for every character; show-off 61–88 % (Jonna 61 %: chases platform/bench applause). Median time to first 4/4: 66 s (cautious, balanced), 97 s (show-off).

## Baseline results — current balance, typical think, 200 seeds per cell (3000 runs)

| char | strategy | active p10/p50/p90 | min–max | sets p50 | walk % | think % | lift % | busy % | 4/4 groups | fail/set | cross/run | score p10/p50/p90 | exhausted | in 6–10 min |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| make | cautious | 3:52 / 4:23 / 5:01 | 3:16–6:15 | 34 | 10% | 43% | 35% | 6% | 100% | 0.41 | 0.07 | 335 / 746 / 1067 | 2% | 1% |
| jonna | cautious | 3:17 / 3:57 / 4:41 | 2:45–5:55 | 27 | 9% | 44% | 32% | 10% | 100% | 0.30 | 0.07 | 203 / 381 / 591 | 4% | 0% |
| tuula | cautious | 3:32 / 4:21 / 4:58 | 3:07–5:29 | 32 | 10% | 44% | 34% | 8% | 100% | 0.30 | 0.07 | 511 / 773 / 1058 | 0% | 0% |
| tiina | cautious | 3:55 / 4:40 / 5:20 | 2:38–6:15 | 34 | 11% | 45% | 34% | 8% | 100% | 0.19 | 0.10 | 652 / 874 / 1081 | 2% | 1% |
| kalle | cautious | 3:25 / 4:07 / 4:49 | 2:49–5:31 | 29 | 10% | 45% | 32% | 9% | 100% | 0.26 | 0.11 | 351 / 585 / 845 | 3% | 0% |
| make | balanced | 2:29 / 3:03 / 3:36 | 2:04–4:18 | 20 | 7% | 39% | 44% | 7% | 100% | 0.43 | 0.05 | 153 / 772 / 1420 | 48% | 0% |
| jonna | balanced | 2:18 / 2:44 / 3:27 | 1:51–4:55 | 17 | 6% | 40% | 42% | 8% | 100% | 0.32 | 0.15 | 149 / 468 / 741 | 43% | 0% |
| tuula | balanced | 2:23 / 2:57 / 3:35 | 1:54–4:13 | 19 | 7% | 40% | 43% | 7% | 100% | 0.32 | 0.17 | 431 / 871 / 1259 | 53% | 0% |
| tiina | balanced | 2:25 / 3:12 / 3:41 | 1:54–4:25 | 21 | 7% | 41% | 43% | 7% | 100% | 0.22 | 0.17 | 582 / 948 / 1234 | 47% | 0% |
| kalle | balanced | 2:21 / 2:54 / 3:31 | 1:59–4:19 | 18 | 7% | 40% | 42% | 7% | 100% | 0.28 | 0.20 | 358 / 670 / 956 | 48% | 0% |
| make | show-off | 2:56 / 3:25 / 3:57 | 2:36–4:44 | 21 | 13% | 47% | 21% | 13% | 75% | 0.69 | 0.36 | -1051 / -374 / 358 | 100% | 0% |
| jonna | show-off | 2:30 / 2:54 / 3:23 | 2:09–3:50 | 16 | 15% | 45% | 18% | 15% | 61% | 0.59 | 1.13 | -259 / 450 / 1209 | 100% | 0% |
| tuula | show-off | 2:28 / 2:52 / 3:17 | 2:06–3:55 | 17 | 16% | 44% | 19% | 14% | 83% | 0.58 | 0.84 | -259 / 526 / 1209 | 100% | 0% |
| tiina | show-off | 2:28 / 2:52 / 3:16 | 2:12–3:55 | 17 | 16% | 45% | 19% | 14% | 88% | 0.52 | 0.88 | 100 / 801 / 1587 | 100% | 0% |
| kalle | show-off | 2:33 / 2:58 / 3:22 | 2:09–3:43 | 17 | 15% | 46% | 19% | 14% | 87% | 0.54 | 0.89 | 19 / 633 / 1290 | 100% | 0% |

### Titles reached (share of runs)

| strategy | Sohvaperuna (<100) | Torstain treenaaja (≥100) | Rautahirmu (≥300) | Salin kuningas (≥700) | Rauta-Jumala (≥1200) |
| --- | --- | --- | --- | --- | --- |
| cautious | 1% | 7% | 46% | 44% | 2% |
| balanced | 4% | 6% | 35% | 47% | 9% |
| show-off | 32% | 11% | 23% | 23% | 12% |
| ALL | 12% | 8% | 35% | 38% | 7% |

Score range −1517 … 2670 (scoreLimit 43923 is ~16× the highest observed score). Active time **1:51 … 6:15, median 3:15, p10/p90 2:32/4:36. Runs inside 6–10 min: 3 / 3000.**

Other per-strategy medians: seconds per set incl. walking/thinking 8.2 / 9.3 / 10.2 (cautious/balanced/show-off); busy denials 13 / 8 / 16 per run; roars 1 / 2 / 6; plate hits 0.28–0.30 per failed set; show points 0 / 0 / 470; fines 75 / 50 / 150; imbalance penalty 1 % / 4 % / 21 % of runs; negative final score 0 % / 2 % / 27 % (Make show-off 79 %).

### Think-time sensitivity (60 seeds per cell, 900 runs each)

| profile | median active | range | inside 6–10 min | title mix (<100 / ≥100 / ≥300 / ≥700 / ≥1200) |
|---|---|---|---|---|
| fast | 2:40 | 1:32 – 5:20 | 0 % | 13 / 7 / 35 / 35 / 10 % |
| typical | 3:15 | 1:54 – 6:15 | 0 % | 13 / 9 / 35 / 36 / 7 % |
| slow | 4:25 | 2:41 – 8:51 | 19 % (only cautious: medians 5:39–6:47; balanced 3:56–4:16, show-off 3:53–4:31) | 10 / 9 / 37 / 36 / 7 % |

Walking is only 6–16 % of active time and lifting 19–45 %; the rest is decision time, so the assumed think time is the largest model uncertainty. Even doubling it does not bring balanced or show-off play to 6 minutes. Scores barely depend on think time (energy, not time, ends the workout).

## Largest discrepancy

**Workout length.** spec.md §2 targets 6–10 min; the simulated median is **3:15** (balanced ≈ 3:00, show-off ≈ 2:55, cautious ≈ 4:20). The energy budget (100 + shake 10) buys ~17–21 balanced sets or ~17 show-off sets at 9–10 s each. Under the slow profile it is still 4:25. The gap is roughly a factor of 2–2.5 and is structural (energy per set), not a pacing/UI delay issue.

Secondary observations (no change proposed, owner to judge):
- **Make show-off is strongly negative** (median −374, 79 % below zero): T4 + 100 % load gives ~63 % risk; embarrassment, plates and crossings stack. Note that `replay` multiplies *negative* set points by the dream multiplier too, so covering groups amplifies failure losses. This matches the spec formula literally.
- **Titles** fit the current score range: all five tiers occur; ≥700 is reached by ~45 % of runs, top tier 7 %. Show-off is the high-variance path (12 % top tier, 32 % bottom).
- A **roar can be the action that exhausts** the player (seen in logs: E≤5 roar → collapse). Allowed by rules; maybe surprising.
- Busy machines are frequent (phone sitter on bench at start, NPCs on machines 4–8 s): 8–16 refusals per run, 6–15 % of active time.
- `scoreLimit` is a very loose plausibility bound (43923 vs max observed 2670).

## Proposal — REQUIRES OWNER APPROVAL (not applied)

Smallest change that moves the median into the window without touching formulas, equipment or the HUD:

```diff
 shared/balance.json
-  "maxEnergy": 100,
+  "maxEnergy": 250,
-  "shake": 10,
+  "shake": 25,
```

Ratios (`fatigueAt`, fatigue art thresholds in gym.ts at 60/35/15 absolute — see note) are otherwise unchanged; shake keeps its relative worth (10 %). roarCost stays 5 (roar becomes relatively cheaper; with roarCost 12.5 show-off sessions shrink to ~5 min because the bot roars ~6×).

Predicted (200 seeds, typical think, in-memory override):

| | before | after |
|---|---|---|
| median active (all) | 3:15 | **7:33** |
| p10 / p90 | 2:32 / 4:36 | 6:15 / 11:15 |
| inside 6–10 min | 0.1 % | **72 %** (balanced 81–99 %, show-off 92–99 %, cautious 4–65 % — runs 9:43–11:27 median) |
| fast / slow think median | 2:40 / 4:25 | 6:21 / 10:08 |
| score median (all) | 652 | 1501 (×2.3) |
| title mix with current [100,300,700,1200] | 12 / 8 / 35 / 38 / 7 % | 9 / 1 / 6 / 18 / **65 %** |
| title mix with [250,750,1750,3000] | — | 10 / 8 / 44 / 36 / 2 % |

Consequences the owner must accept or address together with this change:
1. Scores scale ~×2.3, so the title thresholds in `game/view.ts` (code, not balance.json) should scale too, e.g. `[250,750,1750,3000]` — otherwise 65 % of runs become "Rauta-Jumala". (Alternative: `pointsPerRep` 10→4 keeps set points in range but makes show-off and fines relatively 2.5× heavier.)
2. Existing leaderboard entries become incomparable; `scoreLimit` rises automatically (computed from maxEnergy + shake); server replay and `Submission` shape are unchanged. Retest scoring unit tests (fixtures may assume E=100, e.g. fatigue/exhaustion cases), ceiling, both boards and API after any approved change.
3. spec.md §4.1 states E = 100; this deviates from the brief.
4. Fatigue art in gym.ts uses absolute energy (>60 / ≥35 / ≥15) and the vignette dims at <15: with E=250 the character would look fresh for ~75 % of the workout. If approved, those thresholds should become fractions of `maxEnergy` (code change, separate approval).

Because the think-time assumption swings the result by ±35 %, the recommended order is: record 5–10 real sessions first (below), then decide between 200 and 250.

## 240 m² map (package L5a)

Status: simulation only, same caveats as above. Run 19 Dec 2026 on the L1 map (game/gym-240.json: 21 player stations incl. 6 benches, 3 racks, 3 cables, 3 platform lanes) with the **owner's current balance: protein bar and energy shake removed, starting energy `maxEnergy` 275** (commit ea3622e, merged into this branch), scoreLimit 108625.

**What changed in the simulator** (tools/pacing.ts): the bar/shake strategy is gone (no `drinkBelow`, no bar visits, no `shake` action). The old kind → first-station shortcut is gone too. The simulated player chooses a concrete station by name: among the stations of the needed exercise's kind it takes the **nearest free one** (free = not held by an NPC via `crowd.busy(name)` and not in its 10 s "gave up on it" list), distance = real `route()` A* path length on the new map (cached per tile and station). Walks use `route(pos, spot(name), crowd.avoid(now))`, so an active platform-lane danger segment is routed around as in the game, and on a new warning the current path is re-routed if it crosses the lit zone (as `Workout.etiquette` does). NPC lifters pick a free lane (`Crowd.lane`); busy checks and the protected-station reservation are the real `Crowd` code. Kept as before: think-time profiles, strategies, plate roll (direction now towards the world centre, since the sim has no camera), the attentive stop before a lit zone.

**Stale baseline:** the 13×13 numbers earlier in this document (median 3:15, scoreLimit 43923, tiers 100/300/700/1200, shake +10) no longer match the checked-in rules. For an honest comparison the old 13×13 map (commit 09b8205, its own tools/pacing.ts and floor, bar/shake removed the same way) was **re-run with the same balance (maxEnergy 275)** and the same seeds (`i × 7919 + 13`), 40 seeds per cell. The columns below are those re-runs, not the figures above.

Reproduce: `npx vite-node tools/pacing.ts -- --seeds 40 --think sweep`. Old map: `git archive 09b8205` into a temp dir, symlink node_modules, copy the current shared/balance.json, delete the bar/shake lines, same command.

### Typical think profile, 40 seeds × 5 chars × 3 strategies = 600 runs

| | 13×13 (re-run) | 240 m² |
|---|---|---|
| median active time | 7:17 | **7:08** |
| p10 / p90 | 5:51 / 10:03 | 5:54 / 9:35 |
| runs in 6–10 min | 76 % (13 % under, 11 % over) | **81 %** (12 % under, 7 % over) |
| sets p50 | 50 | 50 |
| walk share of active time | 10 % | 10 % |
| walk seconds per set (cautious / balanced / show-off) | 0.72 / 0.41 / 1.31 | 0.44 / 0.26 / 1.90 |
| busy-machine denials per run | 31 | 0.2 |
| busy time share | 10 % | 0 % |
| platform-zone crossings per run | 0.83 | 0.00 (0.02 with re-routing and attentive stops disabled, tested at maxEnergy 250) |
| plate hits per run (cautious / balanced / show-off) | 6.2 / 4.3 / 8.6 | 5.1 / 3.5 / 3.9 |
| 4/4 groups | 100 % | 99 % (show-off 98 %) |
| negative final score (show-off runs) | 24 % | 20 % |
| median time to first 4/4 (cautious, balanced / show-off) | 65 s / 108 s | 56–59 s / 113 s |
| max score observed (all think profiles) | 4237 | 3941 |
| scoreLimit headroom (108625 / max) | 26× | **28×** |

Per strategy (typical; median, share in 6–10 min): cautious 8:57, 79 % (21 % over 10; 13×13 9:32, 67 %), balanced 6:21, 71 % (29 % under 6; 13×13 6:36, 70 %), show-off 6:45, 94 % (13×13 6:45, 92 %).

Title split, share of runs (typical; <250 / ≥250 / ≥750 / ≥1750 / ≥3000):

| strategy | 13×13 (re-run) | 240 m² |
|---|---|---|
| cautious | 0 / 5 / 52 / 44 / 0 | 0 / 1 / 49 / 51 / 0 |
| balanced | 0 / 4 / 41 / 54 / 2 | 1 / 2 / 40 / 55 / 4 |
| show-off | 29 / 12 / 29 / 26 / 5 | 28 / 15 / 33 / 24 / 1 |
| ALL | 10 / 7 / 40 / 41 / 2 | 10 / 6 / 40 / 43 / 2 |

### Think-time sweep (40 seeds per cell, 600 runs per profile)

| profile | median 13×13 → 240 m² | in 6–10 min 13×13 → 240 m² | 240 m² range |
|---|---|---|---|
| fast | 6:07 → 5:57 | 54 % → 47 % (rest under 6) | 4:08 – 9:53 |
| typical | 7:17 → 7:08 | 76 % → **81 %** | 5:02 – 11:59 |
| slow | 9:45 → 9:25 | 54 % → 59 % (rest over 10) | 6:48 – 18:16 |

### History of this study (240 m² map, typical think, same code)

| rules | median | 6–10 min share |
|---|---|---|
| maxEnergy 250 with shake +25 (before the owner decision) | 7:22 | 85 % |
| maxEnergy 250, shake removed | 6:28 | 67 % |
| **maxEnergy 275, shake removed (current)** | **7:08** | **81 %** |

(The coordinator's quick check with the old kind → first-station shortcuts gave 6:45 / 53 % for 275; the per-station routing with nearest-free choice adds time because the player visits far, free stations and show-off walks to audiences, and removes busy waiting, net +23 s median and +28 points in the window.)

### Reading

- The new map does **not** change workout length: median, p10 and p90 stay within about ±25 s of the old map in every think profile. The energy budget, not walking, ends the workout. Walking is ~10 % of active time (3–7 % cautious/balanced, ~20 % show-off, which crosses the hall to reach audiences). Duplicate stations (6 benches, 3 racks, 3 cables, 2 dumbbell spots) let cautious/balanced pick a nearby free one, so they walk less per set than on 13×13, while show-off walks more (1.3 → 1.9 s per set).
- **Gate:** median ≤ 10 min and 6–10 min share ≥ 60 % hold for typical think time (7:08, 81 %). They miss, as on the old map, for slow think time (59 %, 42 % of runs over 10 min, driven by cautious play: median 12:50) and fast think time (47 %, 54 % under 6 min, driven by balanced play: median 5:04). Tuning at 275 therefore sits at the right place for the typical profile; the tails are the think-time uncertainty. No `--set` what-ifs were run; balance.json untouched.
- Busy machines nearly vanish in simulation (31 → 0.2 refusals per run). Part is real (more stations of a kind), part is that the old simulator always headed to the first station of a kind and this model always prefers a free one. A human tapping a specific busy machine still meets "Hetki vielä!".
- Platform-lane crossings fall from 0.83 to ~0 per run: the lanes sit in their own corner and re-routing works. The crossing fine and warning are barely exercised in simulation; a human who stands near the lanes is the real test.
- Show-off stays the high-variance path (20 % of its runs end negative; the top title is rare on both maps).
- Not modelled: camera (panning, chip taps and drag are free), tap precision on the larger world, early-exit roast (L8), platform lane contention beyond what `Crowd` does. Human sessions remain the only real evidence.

## Human sessions — not run

Record separately on the production build (`npm run build && npm run preview`), one row per workout: date, device, player (anonymous), character, self-described strategy, first-time or repeat, active time (pause excluded), sets, groups, failures, crossings, score, finish reason. The local result screen plus the submitted action log (`at` of the last action) gives active time. No human sessions were available to this package.

## Representative logs (typical think)

Balanced, Tiina, seed 7932 — covers all four groups in 46 s, quits at dim vignette:
```
# tiina / balanced / seed 7932 / think typical
 0:10  OK   squat 65 kg x8 viewers 0 -> score 57
 0:18  FAIL squat 65 kg x8 viewers 0 -> score 29
 0:19  platform busy (1)
 0:28  OK   deadlift 77.5 kg x8 viewers 0 -> score 104
 0:35  OK   deadlift 77.5 kg x8 viewers 0 -> score 244
 0:46  OK   bench 52.5 kg x8 viewers 0 -> score 384
 0:46  all four groups covered
 0:54  OK   bench 52.5 kg x8 viewers 0 -> score 489
 0:59  roar
 1:03  OK   press 130 kg x8 viewers 0 -> score 573
 1:11  FAIL press 130 kg x8 viewers 0 -> score 531
 1:11  plate hits fan -25
 1:21  shake +10
 1:30  OK   row 37.5 kg x8 viewers 0 -> score 586
 1:37  OK   row 37.5 kg x8 viewers 0 -> score 666
 1:46  OK   twist 17.5 kg x8 viewers 0 -> score 731
 1:54  OK   twist 17.5 kg x8 viewers 0 -> score 797
 2:01  OK   twist 17.5 kg x8 viewers 0 -> score 862
 2:08  FAIL twist 17.5 kg x8 viewers 0 -> score 829
 2:15  OK   twist 17.5 kg x8 viewers 0 -> score 895
 2:16  bench busy (1)
 2:18  quits from pause menu
end quit at 2:18: score 895 (points 459.8 x2 + show 0 - fines 25), 4/4 groups
```

Show-off, Tiina, seed 7932 — early failures, then applause carries the score:
```
# tiina / show-off / seed 7932 / think typical
 0:08  roar
 0:10  FAIL deadlift 97.5 kg x5 viewers 1 -> score -47
 0:20  FAIL bench 72.5 kg x4 viewers 2 -> score -115
 0:26  FAIL deadlift 107.5 kg x3 viewers 1 -> score -155
 0:35  OK   deadlift 107.5 kg x3 viewers 0 -> score -126
 0:43  FAIL squat 90 kg x3 viewers 1 -> score -164
 0:47  roar
 0:48  OK   deadlift 97.5 kg x3 viewers 2 -> score 106
 0:50  bench busy (1)
 0:51  bench busy (2)
 0:55  roar
 0:57  OK   squat 80 kg x4 viewers 2 -> score 259
 1:04  OK   deadlift 97.5 kg x5 viewers 1 -> score 463
 1:11  OK   bench 72.5 kg x4 viewers 2 -> score 701
 1:11  all four groups covered
 1:12  platform busy (1)
 1:14  platform busy (2)
 1:17  roar
 1:19  OK   bench 72.5 kg x5 viewers 1 -> score 867
 1:25  shake +10
 1:27  dumbbells busy (1)
 1:28  dumbbells busy (2)
 1:35  OK   deadlift 97.5 kg x4 viewers 1 -> score 1063
 1:42  OK   bench 72.5 kg x3 viewers 1 -> score 1193
 1:43  platform busy (1)
 1:44  platform busy (2)
 1:53  roar
 1:54  OK   overhead 22.5 kg x3 viewers 2 -> score 1316
 1:55  bench busy (1)
 2:02  FAIL bench 72.5 kg x4 viewers 1 -> score 1255
 2:09  FAIL deadlift 97.5 kg x4 viewers 1 -> score 1194
 2:14  FAIL deadlift 107.5 kg x4 viewers 1 -> score 1129
 2:20  FAIL bench 65 kg x3 viewers 1 -> score 1080
 2:21  platform busy (1)
 2:23  platform busy (2)
 2:30  FAIL squat 90 kg x3 viewers 2 -> score 1003
 2:32  bench busy (1)
 2:37  energy 0 -> collapse
 2:37  roar
end exhausted at 2:39: score 1003 (points 149.0 x2 + show 705 - fines 0), 4/4 groups
```

Cautious, Tiina, seed 7932 (trimmed):
```
# tiina / cautious / seed 7932 / think typical
 0:03  bench busy (1)
 0:04  bench busy (2)
 0:13  OK   row 25 kg x6 viewers 0 -> score 22
 0:19  OK   row 25 kg x6 viewers 0 -> score 44
 0:27  OK   extension 37.5 kg x5 viewers 0 -> score 79
 0:28  dumbbells busy (1)
 0:39  OK   raise 5 kg x6 viewers 0 -> score 123
 0:50  OK   twist 12.5 kg x5 viewers 0 -> score 169
 0:50  all four groups covered
 1:00  OK   bench 35 kg x6 viewers 0 -> score 235
 1:06  OK   bench 35 kg x6 viewers 0 -> score 288
   …  (35 more sets, shake at fatigue art level 1, quit when the vignette dims)
 4:22  FAIL twist 12.5 kg x5 viewers 0 -> score 1121
 4:22  plate hits phone -25
 4:23  quits from pause menu
end quit at 4:23: score 1096 (points 585.3 x2 + show 0 - fines 75), 4/4 groups
```

Show-off, Make, seed 7932 (trimmed) — failures amplified by multiplier, embarrassment and plates:
```
# make / show-off / seed 7932 / think typical
 0:03  bench busy (1)
 0:04  bench busy (2)
 0:12  roar
 0:14  OK   extension 80 kg x3 viewers 2 -> score 56
 0:15  bench busy (1)
 0:16  bench busy (2)
 0:27  FAIL row 90 kg x4 viewers 1 -> score 5
 0:28  plate hits pena -25
 0:38  FAIL bench 120 kg x4 viewers 2 -> score -103
 0:41  roar
 0:44  FAIL bench 120 kg x5 viewers 1 -> score -169
   …
 2:58  crossed the platform zone -100 (score -1032)
 3:06  FAIL crunch 55 kg x3 viewers 1 -> score -1079
 3:06  plate hits fan -25
 3:13  energy 0 -> collapse
 3:13  FAIL bench 107.5 kg x5 viewers 1 -> score -1183
end exhausted at 3:15: score -1183 (points -282.9 x1.6 + show -280 - fines 450), 3/4 groups
```
