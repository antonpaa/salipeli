# Salipeli: later scope (owner ideas, 19 Dec 2026)

These come after the 240 m² layout packages (L1–L5). They are planned as **L7 Rare events** plus **L8 Early-exit roast**. None of them blocks the current work.

## Shared design rules for rare events

- **Deterministic and verifiable.** Event rolls come from the session seed issued by `startSession`, never from `Math.random`. The server can then recompute which events were *offered* in a run and reject submissions that claim events never offered. This also keeps a future "Päivän haaste" fair, because everyone gets the same events that day.
- **New replay actions**, each with a fixed point value in `balance.json` and a hard cap per run checked by `shared/scoring.ts`: `rescue`, `clean`, `salts`, `club`, `spot`. Adding them changes the shared rules, so `scoreLimit`, the pacing simulator and the backend bundle (redeploy) all have to be updated. They ship together as one rules version (`Submission.version: 2`).
- **Frequency is budgeted per run, not per second.** At most one "big" event per run (club, stuck bench, vomit). Small events (spot request, salts) happen 0–2 times per run. A run must still feel like a workout, not an event parade.
- **Every event is optional and times out.** An ignored bubble disappears after ~8 s with no penalty, except where noted.
- **Builds on:** L4 NPC routines and dialog bubbles, and the L3 idle poses (`recover`, `wipe`, `chat`). Dialogs reuse the HUD panel with two buttons, in Finnish, and stay one-handed on a phone.

## L7 Rare events

| Event | Rarity | Player action | Outcome | Notes |
|---|---|---|---|---|
| **NPC stuck under the bench press** | ~1 in 8 runs | Walk to the bench and tap "Auta" within 10 s | +`rescueBonus`; the NPC thanks you and becomes a viewer for the next set | Needs a "pinned" bench pose (bar on chest, legs kicking) and a two-person lift-off animation. If nobody helps, another NPC rescues them, with no penalty. |
| **Someone throws up** (NPC or the player) | ~1 in 15 runs; the player only after an all-out set with energy < 15 % | Tap the puddle, then "Siivoa" (mop/wipe animation, ~2 s, reuses `wipe`) | +`cleanBonus`. Cleaning your own mess gives less, plus an ironic line. | Cartoon green splat with a sound gag, nothing graphic. NPCs route around the puddle. Walking through it gives a slip animation and no fine. |
| **Smelling salts** ("Haistatko ammoniakkia?") | 0–1 per run, more likely before heavy sets | Accept or decline in the dialog | Accept: one free extra rähinä (no energy cost), screen flash and coughing sound | Decline costs nothing. The free roar is a counted action, so the server checks `salts` came before it. |
| **"Herwannan Hauiskääntö" club** | ~1 in 100 runs | "Kyllä" or "En" | "Kyllä": +`clubBonus`; nearby NPCs say "wow", and the run gets a badge on the result and share card. "En": a deadpan reply, no score | Seeded and verifiable, so it can't be farmed by replaying. The badge makes it a talking point. |
| **"Spottaisitko?"** | 1–2 per run | Accept, then tap "Auta" when the NPC struggles | Usually +`spotBonus` (small). There is a ~20 % chance of "helping too early", which costs `spotPenalty`. | Proposal: make that ~20 % come from timing rather than a pure dice roll. Tapping before the bar stalls counts as early. With a tight window, about 20 % of average players land early. Owner's call. |

Suggested Finnish lines (to be finalised in `game/fi.json`):
- Stuck bench: "Apua… vaan… yks… toisto…", thanks: "Kiitti, veli. Oon sulle velkaa yhden setin."
- Vomit (own): "Noh. Ainakin treeni oli rehellinen."
- Salts: "Haistatko ammoniakkia? Tää herättää kuolleetki."
- Club: "Ootko sä Herwannan Hauiskääntö -kerhon jäsen?" Yes: "Tunnistin heti. Ne käsivarret." No: "Selvä. Ei se kaikille aukee."
- Spot, early help: "Mä olin just saamassa sen ylös!"

## L8 Early-exit roast (small, client only)

If the player ends the workout after a single set (for example one bench press), the end confirmation gets an ironic extra step before the result:
- The coach's voice line or speech bubble, e.g. *"Yksi penkki ja kotiin? Rintapäivä on nyt virallisesti selätetty."*
- Buttons: "Lopeta silti" or "No okei, yks vielä".
- A matching sarcastic result title, e.g. "Käväisijä".

No rules impact: the score is unchanged and the title is display-only. It can ship any time after L1, even before L7.

## Order and model fit

| Package | Depends on | Model |
|---|---|---|
| L8 early-exit roast | L1 | Sonnet 5.5 |
| L7a rules: actions, caps, seeded offers, `scoreLimit`, simulator, backend v2 | L5 | Opus 5.5 (anti-cheat design), Sonnet 5.5 for tests |
| L7b event scenes: poses (pinned bench, mop, salts sniff, spotting), dialogs, NPC behaviour, audio | L4, L7a | Opus 5.5 for the poses, Sonnet 5.5 for wiring |
