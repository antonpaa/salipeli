# Salipeli — physical device checklist (package E)

Headless desktop emulation (`tests/perf.mjs`, results in [perf.md](perf.md)) is **not** device sign-off. Run this on one representative **mid-range Android phone in Chrome** (e.g. Galaxy A3x/A5x, Pixel 6a–8a, Moto G-series) and one **iPhone in Safari** (iPhone 11–13 or SE 3 class). Use the production build (`npm run build && npm run preview -- --host`, or the authorised staging URL), not the Vite dev server. Keep `VITE_USE_REMOTE_LEADERBOARD` unset unless testing an authorised environment.

Fill one copy per device. Mark each row **P** (pass), **F** (fail, add note/screenshot) or **N/R** (not run, say why).

## 0. Record the setup

| Field | Android | iPhone |
|---|---|---|
| Device model / RAM | | |
| OS version | | |
| Browser + version | | |
| Build / commit or `dist` hash, URL | | |
| Network (Wi-Fi / 4G / throttled) | | |
| Battery saver / Low Power Mode off? | | |
| Tester, date | | |

## 1. Load and performance

How to measure:
- **Cold load:** clear site data (Android: Chrome ▸ Site settings ▸ Storage ▸ Clear; iOS: Settings ▸ Safari ▸ Advanced ▸ Website Data ▸ remove), close the tab, then open the URL on mobile data and stopwatch until the five roster portraits and the start button are visible. Repeat 3×, record median. Then record *Start → floor visible* for the first workout (the 663 kB room image loads only now).
- **FPS:** Android — connect via USB, `chrome://inspect` ▸ Performance panel, record 10 s; or enable *Developer options ▸ Profile HWUI rendering* is not reliable for canvas, prefer DevTools. iPhone — Mac Safari ▸ Develop ▸ [device] ▸ Timelines ▸ *Rendering Frames* / *JavaScript & Events*, record 10 s. Alternatively paste in the remote console: `let n=0,t=performance.now();(function f(){n++;performance.now()-t<10000?requestAnimationFrame(f):console.log('fps',n/10)})()`.
- **Memory over 10 replays:** Android — DevTools ▸ Memory ▸ collect garbage, note JS heap on the roster screen before replay 1 and after replays 5 and 10 (Performance monitor shows JS heap, DOM nodes, listeners). iPhone — Safari Timelines ▸ *Memory* recording across the 10 replays; note the footprint trend. A run is: select → start → one short set → pause ▸ finish → result → *again*.

| # | Check | Target | Android | iPhone | Notes |
|---|---|---|---|---|---|
| 1.1 | Cold load to interactive roster (median of 3) | ≤ 4 s on 4G | | | |
| 1.2 | Start → walkable floor, first workout | ≤ 3 s on 4G, loading overlay shown meanwhile | | | |
| 1.3 | Transferred bytes (DevTools Network, cache disabled) | < 5 MB (expect ≈ 1.2 MB compressed) | | | |
| 1.4 | FPS idle floor, 10 s | ≥ 30 sustained | | | |
| 1.5 | FPS walking across the room (several station taps) | ≥ 30, no visible hitch on new poses | | | |
| 1.6 | FPS crowded lift: Make, roar active, 100 %, 15 reps, NPCs nearby, speech bubbles | ≥ 30, worst frame < 100 ms | | | |
| 1.7 | FPS during NPC platform lift + warning zone flashing | ≥ 30 | | | |
| 1.8 | FPS / smoothness on the result screen | ≥ 30, share card appears ≤ 1 s | | | |
| 1.9 | Input latency: tap station label → player starts walking | feels immediate (< 100 ms; slow-mo video at 240 fps if unsure) | | | |
| 1.10 | Memory after 10 replays vs. after 1 | no steady growth (< +10 MB JS heap, DOM nodes flat) | | | |
| 1.11 | FPS after the 10th replay vs. the 1st | no degradation | | | |
| 1.12 | No console errors through select → exercise → exhaustion *and* finish → result → replay | 0 errors | | | |
| 1.13 | Device temperature / battery after 10 min play | not hot to touch, no throttling-induced drop | | | |

## 2. Layout and input

| # | Check | Target | Android | iPhone | Notes |
|---|---|---|---|---|---|
| 2.1 | Landscape, notch/camera on the **left**, then rotate 180° (notch right) | no control under notch or rounded corner | | | |
| 2.2 | iPhone home indicator / Android gesture bar | roar button, set panel and result actions not overlapped; swipe-up does not trigger while tapping roar | | | |
| 2.3 | Safari with toolbar visible vs. minimal UI (scroll/tap address bar) | stage rescales, nothing clipped | | | |
| 2.4 | Nickname keyboard: tap field, type, press *Go* / Enter | workout starts, keyboard dismisses, stage returns to full size without stuck offset or zoom | | | |
| 2.5 | Keyboard open then rotate / tap outside | keyboard closes, layout restores | | | |
| 2.6 | Tap targets ≥ 44 CSS px (roster cards, sound, pause, help, ± buttons, presets, roar, station labels, result actions) | all comfortably tappable with a thumb; no mis-taps on neighbours | | | |
| 2.7 | Station labels tappable after walking; panel never hides the player | yes | | | |
| 2.8 | No double-tap zoom, pinch zoom or text selection while playing fast taps | none | | | |
| 2.9 | Long-press on canvas / buttons | no context menu, magnifier or image save sheet | | | |

## 3. Interruptions and lifecycle

| # | Check | Target | Android | iPhone | Notes |
|---|---|---|---|---|---|
| 3.1 | Rotate to portrait mid-walk and mid-set | rotate prompt + pause overlay; active time does not advance; resume works | | | |
| 3.2 | Home button / app switcher, then return after 30 s | auto-paused, music stopped, resumes on *Jatka* | | | |
| 3.3 | Lock screen during a workout, unlock | paused, no audio while locked, no crash | | | |
| 3.4 | Incoming call / notification shade | paused or harmless | | | |
| 3.5 | Screen stays awake during a 3-min idle workout (Wake Lock) | screen does not dim; on iOS < 16.4 or Low Power Mode it may dim — game must still pause/resume cleanly (fallback) | | | |
| 3.6 | Wake Lock released on result screen | screen dims normally afterwards | | | |
| 3.7 | Tab reload / back gesture mid-workout | no stuck state; roster shown | | | |

## 4. Audio, motion, haptics

| # | Check | Target | Android | iPhone | Notes |
|---|---|---|---|---|---|
| 4.1 | No sound before first tap; first tap unlocks audio | sound starts after first interaction only | | | |
| 4.2 | iPhone silent switch on / off | documented behaviour (Web Audio usually silent with switch on) | — | | |
| 4.3 | Mute toggle persists across replay and reload | yes | | | |
| 4.4 | Audio resumes after background → foreground | yes, no stuck oscillators or buzzing | | | |
| 4.5 | OS *Reduce motion* on, reload | no camera shake, bobbing arrow, flashing zone or popping stars; game still readable | | | |
| 4.6 | Vibration on roar / exhaustion (Android) | short buzz; none with reduced motion; iOS: no vibration, no error | | — | |

## 5. Result, share, offline

| # | Check | Target | Android | iPhone | Notes |
|---|---|---|---|---|---|
| 5.1 | *Jaa* opens native share sheet with the PNG | sheet appears; **cancel** without posting returns to result, no error | | | |
| 5.2 | Share unsupported (desktop / older browser) | PNG downloads as `salipeli.png` | | | |
| 5.3 | Local ranking after finish | rank + record shown, survives reload | | | |
| 5.4 | Private / incognito tab (storage limited) | memory fallback honestly labelled, no crash | | | |
| 5.5 | Airplane mode **after** load, finish a workout | game says leaderboard is offline, local score kept, no crash | | | |
| 5.6 | Airplane mode **before** first workout (room not yet fetched) | clear message or graceful failure, no endless loading overlay | | | |
| 5.7 | Reopen URL fully offline | browser offline page is acceptable (no PWA in scope); note behaviour | | | |

## 6. Sign-off

| | Android | iPhone |
|---|---|---|
| Sustained ≥ 30 FPS in 1.4–1.8 | | |
| No growing memory / texture count over 10 replays | | |
| No clipped controls (2.1–2.3) | | |
| Error-free full loop (1.12) | | |
| **Overall** | | |

Attach: screen recordings of 1.6 and 3.1, a DevTools/Timelines export for 1.6 and 1.10, and screenshots of any **F** row. Record results in HANDOFF.md package E; leave E open if a device was not available.
