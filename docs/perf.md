# Salipeli — mobile performance readiness (package E, emulation pass)

**19 Dec 2026 · Headless desktop emulation only · NOT physical-device sign-off**

Everything below comes from headless Chrome 158 on an Apple Silicon Mac, with a phone viewport and CPU throttling applied through CDP. Throttling slows the main thread only. The GPU process, which rasterises the 1600×900 Phaser `CANVAS` backbuffer and composites it at DPR 3, still runs at full desktop speed, and headless rAF is capped at 60 Hz. So **60 FPS here does not show that a phone reaches ≥ 30 FPS.** These numbers are useful for regressions, payload, leak checks and hot spots only. Package E stays open until [device-checklist.md](device-checklist.md) has been run on a real mid-range Android Chrome and an iPhone Safari.

## How to reproduce

```sh
npx vite build --outDir /tmp/salipeli-e --emptyOutDir
npx vite preview --outDir /tmp/salipeli-e --port 4178 --strictPort &
# optional readable CPU-profile names:
npx vite build --outDir /tmp/salipeli-e-prof --emptyOutDir --minify false
npx vite preview --outDir /tmp/salipeli-e-prof --port 4179 --strictPort &
BASE_URL=http://localhost:4178/ PROFILE_URL=http://localhost:4179/ node tests/perf.mjs            # fps load memory churn profile
BASE_URL=http://localhost:4178/ EXPERIMENT=plain-texture node tests/perf.mjs fps profile           # preview finding 1
REPLAYS=30 BASE_URL=http://localhost:4178/ node tests/perf.mjs memory
```

Results are written as JSON, together with a `.cpuprofile` you can load in DevTools, to `$OUT` (default `/tmp/salipeli-perf`). The test injects all of its instrumentation itself: a rAF frame log, a long-task observer, `getContext` counts per canvas size, a blur-filter setter counter and a hook on `Phaser.Game#boot`. **No production debug globals.** The memory loop waits with `waitForFunction` plus `dispose()` and never holds Playwright `ElementHandle`s, because those otherwise appear as about 6 retained DOM nodes per replay, which would be a false leak.

**Conditions:** viewport 844×390 landscape, DPR 3, `isMobile`, touch, Android Chrome UA. Make with roar for the lift, 100 % load, 15 reps, NPC viewers (2–3) and speech bubbles. Build `index-D6lacWGs.js` (sources as of ~11:50). It was re-run on build `index-Bh8W6oaq.js` (sources from 12:06, including package A/B edits in progress) with the same conclusions: median FPS 59.9 at every rate and scenario; main thread at 6× while walking 154 ms/s (style 9.7 ms/s); churn of 56–113 new body frames per 10 s against 104–126 distinct frames on screen; memory after 10 replays 5.53 → 6.56 MB heap, 150 → 155 nodes, 66 listeners, 5 textures and 0 scenes on the menu.

## Results

### Frame rate and main thread (rAF counter, 5–7 s windows)

| CPU | Scenario | median FPS | p95 frame | worst frame | frames > 34 ms | long tasks | main thread ms/s (task / script / style) | new body frames/s | shadow repaints/s |
|---|---|---|---|---|---|---|---|---|---|
| 1× | idle floor | 59.9 | 16.8 ms | 16.8 | 0 % | 0 | 63 / 46 / 0.2 | 7.4 | 49 |
| 1× | walking | 59.9 | 16.8 | 16.8 | 0 % | 0 | 80 / 53 / 2.1 | 9.0 | 68 |
| 1× | crowded lift + roar | 59.9 | 16.8 | 16.8 | 0 % | 0 | 73 / 52 / 0 | 8.1 | 49 |
| 1× | result screen | 59.9 | 16.8 | 16.8 | 0 % | 0 | 8 / 1 / 0 | 0 | 0 |
| 4× | idle floor | 59.9 | 16.8 | 33.3 | 0 % | 0 | 83 / 54 / 0.1 | 8.0 | 43 |
| 4× | walking | 59.9 | 16.7 | 16.8 | 0 % | 0 | 108 / 65 / 4.2 | 10.0 | 69 |
| 4× | crowded lift + roar (2 viewers) | 59.9 | 16.7 | 16.8 | 0 % | 0 | 89 / 61 / 0.1 | 10.1 | 51 |
| 4× | result screen | 59.9 | 16.8 | 16.8 | 0 % | 0 | 10 / 1 / 0 | 0 | 0 |
| 6× | idle floor | 59.9 | 16.7 | 16.8 | 0 % | 0 | 98 / 61 / 1.5 | 6.4 | 45 |
| 6× | walking | 59.9 | 16.8 | 50 | 0.2 % | 1 (55 ms) | 138 / 77 / 5.4 | 8.9 | 66 |
| 6× | crowded lift + roar (3 viewers) | 59.9 | 16.8 | 33.3 | 0 % | 0 | 112 / 68 / 0.9 | 7.8 | 70 |
| 6× | result screen | 59.9 | 16.7 | 16.8 | 0 % | 0 | 19 / 1 / 0 | 0 | 0 |

Stress runs at 10× and 20× still had a median of 59.9 FPS. The first visible symptoms were isolated 50–150 ms frames and 1–5 long tasks per window. Those coincide with body frames being rasterised.

### Cold load (fresh context, cache disabled, CPU 4×)

| Network | Roster interactive (5 portraits + fonts) | FCP | Bytes before roster | First "Aloita" → walkable floor | Total transferred |
|---|---|---|---|---|---|
| Fast 3G (562 ms RTT, 1.44 Mb/s) | 4.80 s | 4.12 s | 442 kB | **+5.4 s** | 1.15 MB |
| Slow 4G (150 ms, 1.6 Mb/s) | 3.32 s | 3.04 s | 442 kB | **+4.5 s** | 1.15 MB |
| 4G (85 ms, 9 Mb/s) | 1.29 s | 1.20 s | 442 kB | +1.4 s | 1.15 MB |

**Payload:** `dist` is 2.13 MB raw (1.20 MB gzip) for all files, including the `.woff` fallbacks, which modern browsers never request. Of that, `nordic.webp` is 663 kB and the Phaser chunk is 1.21 MB raw / 328 kB gzip. **The payload is well under the 5 MB limit in spec §12.** Network time on a real carrier still needs measuring (checklist 1.1–1.3).

### 10 consecutive workouts (start → 1-rep set → pause ▸ finish → result → again), after forced GC

| | menu, replay 1 | menu, replay 5 | menu, replay 10 | replay 30 (separate run) |
|---|---|---|---|---|
| JS heap | 5.50 MB | 6.17 MB | 6.51 MB | 6.72 MB (flat from replay 20 on: 6.65→6.72) |
| DOM nodes (CDP) | 149 | 154 | 154 | 154 |
| JS listeners (CDP) / window / document / game canvas / `#ui` | 66 / 27 / 14 / 10 / 1 | same | same | same |
| Phaser textures on menu / in game | 5 / 67–92 | 5 / 80 | 5 / 81 | 5 / 83 |
| Phaser scenes on menu | 0 | 0 | 0 | 0 |
| Live canvases (WeakRef after GC) / CanvasPool | 15 / 2 | 20 / 2 | 20 / 2 | 20 / 2 |

**No growth in scenes, textures, listeners, DOM or canvases.** Stage's destroy handler removes every workout texture. The heap rises by about 1 MB over the first ~10 replays and then plateaus, which looks like V8 warm-up and code caching rather than a leak. A heap snapshot finds **one** previous `Workout` scene (19 `Image`s and 19 textures) still reachable until the next start. It does not accumulate.

### Body-frame cache churn (walking between stations, 10 s windows)

| | 0–10 s | 10–20 | 20–30 | 30–40 | 40–50 | 50–60 |
|---|---|---|---|---|---|---|
| new 256×216 body canvases (LRU = 96) | 93 | 93 | 64 | 76 | 100 | 60 |
| distinct frames on screen in window | 114 | 128 | 117 | 120 | 126 | 110 |
| same, eviction disabled (`EXPERIMENT=unbounded`) | 93 | 32 | 8 | 0 | 8 | 8 |

### CPU profile (walking + crowded lift, 4×, 15.6 s, unminified build)

The main thread was busy for 2.51 s; the rest was idle. Most of the busy time is `(program)`, i.e. native canvas, GPU and compositor work: 1.31 s.

| Inclusive | ms | Note |
|---|---|---|
| `Stage.person` | 698 | per actor per frame |
| ↳ `Stage.texture` (cache miss path) | 587 | |
| ↳↳ Phaser `addCanvas` → `new CanvasTexture` → **`getImageData`** | 336 / **314** | a full 256×216 readback for every new frame |
| ↳↳ `body()` / `drawAthlete` (vector painting) | 243 | |
| ↳ `Stage.cast` (blurred shadow mask) | 53 | |
| Phaser render (canvas renderer) | 232 | |
| Station-label placement block in `Workout.update` | ≈ 13 | plus 0.1–5 ms/s style recalc |
| GC | 102 | |

With `EXPERIMENT=plain-texture`, the test applies the change from finding 1 by monkey-patching: `Stage.texture` dropped from 484 → 200 ms (−59 %), `Stage.person` from 595 → 319 ms, and `getImageData` disappeared.

## 240 m² map (debug room) — package L5a re-run

**19 Dec 2026 · same emulation caveats as above (headless desktop Chrome, CPU throttling is main-thread only, GPU not throttled, rAF capped at 60 Hz: not a device sign-off).** Production build of `dev` at 99eb0f8 (L1 map + follow/drag/chip camera), served by `vite preview` on :4199, bundle `index-B61-9UEu.js` (verified in the served HTML before and after the run), 844×390 @ DPR 3. **The room art is still the placeholder debug room** (`game/debugroom.ts`, a runtime canvas, no 663 kB WebP), so load, memory and raster numbers will move when the final room art lands; actors, camera and routing are the real ones.

`tests/perf.mjs` was ported to the new map: stations are addressed by their unique map name (`[data-do=station][data-value=rack-1]`, which works whether or not the label is currently shown), the farthest pair of stations is derived from `game/gym-240.json` with the game's own projection, arrival is detected through the Gym scene (`panel.open`, `path`), and the section list is: idle, **cross** (3 legs between the two stations farthest apart, camera following), **hops** (6 short walks between neighbouring stations), **chips** (every area chip once, 1.7 s dwell: the camera glides over the whole world), **lift** (crowded lifting area: free rack/bench/dumbbell/press/cable station with the most NPCs within 5 tiles, roar + 100 % + 15 reps), result screen. The body-frame LRU instrumentation and the `plain-texture`/`unbounded` experiments are gone (that cache no longer exists in the new actor art); churn now counts new canvas contexts and textures instead.

Reproduce: `npx vite build --outDir /tmp/salipeli-l5a && npx vite preview --outDir /tmp/salipeli-l5a --port 4199 --strictPort & BASE_URL=http://localhost:4199/ DIST=/tmp/salipeli-l5a/assets node tests/perf.mjs fps load memory churn` (plus `profile` against an unminified build).

### Frame rate and main thread

Median FPS was 59.9 in every scenario at 1×, 4× and 6×: p95 frame 16.7–16.8 ms, worst frame 16.8 ms, 0 % of frames > 34 ms, 0 long tasks. Main-thread ms per wall-clock second (task / script / style), the useful headroom number:

| CPU | idle floor | cross hall | short hops | area-chip pans | crowded lift + roar | result screen |
|---|---|---|---|---|---|---|
| 1× | 29 / 19 / 0.1 | 33 / 18 / 0.9 | 44 / 18 / 5.1 | 31 / 16 / 0 | 37 / 20 / 0 (3 NPCs near, 1 watcher) | 13 / 2 / 0 |
| 4× | 123 / 78 / 0 | **225 / 99 / 26** | 170 / 70 / 19 | 105 / 51 / 0.1 | 113 / 58 / 0.6 (2 NPCs, 0 watchers) | 23 / 4 / 0 |
| 6× | 142 / 92 / 0 | 248 / 105 / 32 | 264 / 102 / 34 | 140 / 66 / 0 | 151 / 74 / 0.6 (2 NPCs, 1 watcher) | 24 / 3 / 0 |

Reading: walking is the heaviest scenario (4×: 225 ms of main thread per second, 22 % busy; 6×: 25–26 %), and its extra cost over idle is **style recalculation (19–34 ms/s) and layout (6–11 ms/s)** from the station labels being re-laid out as the camera moves (the same hot spot as finding 6 below; `placeLabels` still touches only changed values, but every frame of a walk changes some). Area-chip pans, a drag-free glide over the whole 1760×1060 world, cost no more than idle (105 vs 123 ms/s at 4×): culling and the camera are not the problem. The crowded lift costs the same as idle. Shadow-blur repaints run at 22–41 per second in play (24 idle); they are the single most frequent canvas op, and finding 3 still applies. New canvas contexts per second: 7–8 idle (the Phaser texture pipeline), 5–6 while crossing the hall, 0–2.5 otherwise.

CPU profile (crossing the hall ×3, chips, crowded lift, 4×, 37.4 s, unminified build): **83.7 % idle**, 9.9 % `(program)`, Phaser 2.3 %, game code 1.4 %, `drawImage` 0.9 %. Inclusive hot spots: Phaser scene step/render 5.8 % and `Workout.update` 2.9 %; `person` (actor drawing) 1.7 %, `placeLabels` 0.4 % self.

### Cold load (cache disabled, CPU 4×)

| Network | roster interactive | FCP | menu bytes | submit → floor | transfer total |
|---|---|---|---|---|---|
| Fast 3G | 4855 ms | 4160 ms | 453 kB | 225 ms | 454 kB |
| Slow 4G | 3407 ms | 3120 ms | 454 kB | 255 ms | 454 kB |
| 4G | 1355 ms | 1252 ms | 454 kB | 230 ms | 454 kB |

Payload of all `assets/`: 1.47 MB raw, 506 kB gzip (CDN-compressed, including unused `.woff` fallbacks). **The first workout no longer waits for a room image** because the debug room is drawn at runtime: submit → floor is 0.23–0.26 s here against +1.4 s (4G) to +5.4 s (Fast 3G) in the table above, with the 663 kB WebP (finding 4); total transfer is 454 kB against 1.15 MB. Expect that number, and the transfer size, to grow again when the final room art ships; the budget to hold is the one in finding 4.

### 10 consecutive workouts (start → 1-rep set → pause ▸ finish → result → again), after forced GC

| | menu start | after replay 1 | after replay 10 | floor (workout 1 / 10) |
|---|---|---|---|---|
| JS heap | 4.56 MB | 5.97 MB | 6.99 MB | 6.12 / 7.26 MB |
| DOM nodes | 137 | 151 | 152 | 364 / — |
| JS listeners | 22 | 61 | 61 | 69 / — |
| window / document / canvas / ui listeners | 17 / 2 / – / 1 | 27 / 14 / 10 / 1 | 27 / 14 / 10 / 1 | |
| textures on menu | 0 | 4 | 4 | 101 / 124 |
| scenes on menu | 0 | 0 | 0 | |
| live canvases | 8 | 18 | 19 | 109 |

DOM nodes, listeners, textures and scenes are flat from the first replay on: **no listener, scene or DOM leak across 10 workouts** (the single canvas click listener and window/pointer listeners added by the camera are removed with the scene; flows.mjs counts net canvas click listeners across replays). The JS heap on the menu still creeps by 0.05–0.15 MB per replay (5.97 → 6.99 MB, 4 textures and 19 canvases constant): the same slow growth as the earlier 5.53 → 6.56 MB, below 1 MB total, so not a blocker; confirm with `REPLAYS=30` on a device. Canvases created in total reached 1093 after 10 workouts (about 100 per workout), mostly short-lived and reclaimed (19 live).

### Canvas / texture churn over one minute (walk across hall ×3, then chips + a hop, alternating 10 s windows)

| window | scenario | new canvas contexts | new textures | shadow repaints | textures |
|---|---|---|---|---|---|
| 0–10 s | walk across hall | 89 | 87 | 605 | 121 |
| 10–20 s | chips + hop | 17 | 18 | 228 | 139 |
| 20–30 s | walk across hall | 16 | 16 | 484 | 155 |
| 30–40 s | chips + hop | 16 | 15 | 337 | 170 |
| 40–50 s | walk across hall | 8 | 0 | 615 | 170 |
| 50–60 s | chips + hop | 13 | 0 | 486 | 170 |

New textures are created on demand while the player and NPCs show new poses/directions and **stop after about 40 s at 170 textures** (display list steady at 15–16 objects). That is the cache warming rather than unbounded growth; the cost is paid in the first 10–30 s of the first workout (89 contexts in the first 10 s). A device with little GPU memory should be checked for the 170-texture plateau; the 4-texture menu state shows they are released between workouts.

### Open points for this configuration

- Walking style/layout cost (above) is the first thing to look at on a device. Without code changes it stays inside the 30 FPS budget at 6× in emulation, with ~25 % main-thread use.
- Everything GPU-bound (backing canvas raster at DPR 3, the large world canvas, blur shadows) is **not** measured by the throttling emulation and needs the hardware pass in [device-checklist.md](device-checklist.md), once with the final room art.
- Findings 1–2 (body-frame canvas textures and LRU) concerned the Stage frame cache that the new actor art replaced; the relevant numbers (new textures per window) are in the churn table above. Findings 3, 4 (room WebP, now only relevant for the final art) and 6 are still open.

## Findings, ranked (proposed diffs: not applied, owners in brackets)

### 1. Body frames become CanvasTextures: every cache miss reads the canvas back [package A, `game/stage.ts`]
`manager.addCanvas` wraps every 256×216 body frame in a `CanvasTexture`. Its constructor calls `getImageData` over the whole canvas and keeps the `ImageData` buffer. That costs a GPU→CPU readback on accelerated canvases and is the single largest JS-attributed cost, more than painting the figure itself. It also **doubles memory**: 96 × (221 kB canvas + 221 kB ImageData) ≈ 42 MB rather than the 21 MB the comment claims. Nothing reads the pixels, so a plain texture is enough. Also free evicted backing stores eagerly, which matters on iOS Safari, where canvas memory is reclaimed late.

```diff
--- a/game/stage.ts
+++ b/game/stage.ts
@@
   private frames=new Set<string>()
-  // Approx. 21 MiB RGBA at the current 2× resolution, independent of replay count.
+  // Plain textures: no CanvasTexture getImageData readback or ImageData copy.
+  // Approx. 21 MiB RGBA for 96 frames at 2×, independent of replay count.
   private texture(key:string,render:()=>HTMLCanvasElement){
     const manager=this.scene.textures
-    if(!manager.exists(key))manager.addCanvas(key,render())
+    if(!manager.exists(key)){
+      const canvas=render()
+      manager.create(key,canvas,canvas.width,canvas.height)?.add('__BASE',0,0,0,canvas.width,canvas.height)
+    }
     this.frames.delete(key);this.frames.add(key)
     if(this.frames.size>96){
       const oldest=this.frames.values().next().value!
-      this.frames.delete(oldest);manager.remove(oldest)
+      this.frames.delete(oldest);this.release(oldest)
     }
   }
+  // Drop the backing store now; Safari otherwise keeps canvas memory until a late GC.
+  private release(key:string){
+    const source=this.scene.textures.get(key).getSourceImage() as HTMLCanvasElement
+    this.scene.textures.remove(key);source.width=source.height=0
+  }
@@
     scene.events.once('destroy',()=>{
-      for(const key of this.frames)scene.textures.remove(key)
+      for(const key of this.frames)this.release(key)
       for(const id of this.castShadows.keys())scene.textures.remove('shade:'+id)
     })
```
Validated in emulation with `EXPERIMENT=plain-texture`: no visual or functional errors, `texture()` −59 %. Re-run `node tests/athletes.mjs --check` and the capture after applying the change.

### 2. The 96-frame LRU thrashes in normal play [package A, `game/stage.ts`; changes a HANDOFF contract value, needs owner OK]
Six actors × 8 frames × 1–3 active poses means about **110–130 distinct frames are on screen within any 10 s** of play. Against an LRU of 96, that gives **~6–10 re-rasterisations per second, continuously**: each one is `body()` plus the readback from finding 1, and each lands mid-frame. With eviction disabled, the working set saturates at about 150 frames after 30 s, and new frames fall to 0–1/s. Once finding 1 removes the ImageData copy, **160 frames ≈ 35 MB**, still less than today's effective ~42 MB.
```diff
-    if(this.frames.size>96){
+    if(this.frames.size>160){
```
Update the HANDOFF contract line "Bound body frame cache to 96" to 160 if accepted. If the owner wants to keep 96, the alternative is to skip half-frames for NPCs that are idling, which halves their keys but is an art call for package A.

### 3. The blurred cast shadow is repainted on every half-frame change [package A, `game/stage.ts`]
`cast()` repaints its 160×44 mask with `ctx.filter='blur(2px)'` whenever the frame key changes: **45–70 repaints/s**. That is cheap on desktop (53 ms per 15 s), but canvas `filter` blur is a CPU path on many Android GPUs. On Safari versions without `CanvasRenderingContext2D.filter`, the shadow silently renders hard-edged (check on device: checklist row 1.5). Repainting on whole keyframes only halves the work and is not visible at shadow alpha .26:
```diff
-  private cast(id:string,key:string,p:Point,left:boolean){
+  private cast(id:string,key:string,p:Point,left:boolean,sig=key){
@@
-    if(shade.name!==key+':'+left){
+    if(shade.name!==sig+':'+left){
@@
-      shade.name=key+':'+left
+      shade.name=sig+':'+left
@@ person(...)
-    this.cast(id,key,at,left)
+    this.cast(id,key,at,left,`${id}:${pose}:${Math.floor(frame)}`)
```

### 4. The first workout start waits for the 663 kB room image [package B, `game/main.ts` (+ export from `stage.ts`, A)]
The room WebP is only requested in `Workout.preload`, so **"Aloita" → floor takes +4.5 s on Slow 4G and +5.4 s on Fast 3G**, behind the loading overlay. The roster is interactive long before then, and players spend several seconds there. Warm the HTTP cache once the menu has rendered:
```diff
--- a/game/stage.ts
+++ b/game/stage.ts
+/** Warm the HTTP cache while the player is on the roster. */
+export function prefetchRoom(){for(const src of [nordic,emptyBars])new Image().src=src}
--- a/game/main.ts
+++ b/game/main.ts
 import { enter, type Workout } from './gym'
+import { prefetchRoom } from './stage'
@@
 resize();background();menu(chosen)
+addEventListener('load',()=>setTimeout(prefetchRoom,500),{once:true})
```
(`stage.ts` is already in the main bundle through `gym.ts`; this adds no bytes before the roster.) Production hosting must serve the hashed `/assets/*` files with long-lived `Cache-Control: immutable` so the prefetch is reused (package F).

### 5. Landscape safe areas are ignored by the scaler [package B, `game/main.ts`]
`viewport-fit=cover` is set, but neither `resize()` nor the CSS uses `env(safe-area-inset-*)`. On a 19.5:9 iPhone the 16:9 letterbox leaves about 75 px each side, which clears the notch. Vertically, though, the stage fills the full height, so the roar button (bottom 14 px × scale ≈ 10 px), the set panel and the result actions sit inside the ~21 px home-indicator zone (checklist 2.2).
```diff
--- a/game/main.ts
+++ b/game/main.ts
+const safe=document.body.appendChild(Object.assign(document.createElement('div'),{id:'safe'}))
+safe.style.cssText='position:fixed;inset:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'
 function resize(){
-  const scale=Math.min(window.innerWidth/960,window.innerHeight/540)
+  const s=getComputedStyle(safe),px=(v:string)=>parseFloat(v)||0
+  const top=px(s.paddingTop),bottom=px(s.paddingBottom)
+  const w=window.innerWidth-px(s.paddingLeft)-px(s.paddingRight),h=window.innerHeight-top-bottom
+  const scale=Math.min(w/960,h/540)
   document.documentElement.style.setProperty('--scale',String(scale))
+  document.documentElement.style.setProperty('--safe-shift',`${(top-bottom)/2}px`)
@@
 window.addEventListener('resize',resize)
+window.visualViewport?.addEventListener('resize',resize)
```
and in `style.css`: `#stage,#backdrop{… top:calc(50% + var(--safe-shift,0px)) …}`. Verify on device (rows 2.1–2.3); emulation cannot reproduce insets.

### 6. Station labels are re-laid out every frame [package B, `game/gym.ts`]
The JS cost is small (≈ 13 ms per 15 s at 4×) and style recalc is 0.1–5 ms/s, but each frame runs a `querySelectorAll` and writes 8 inline transforms even when nothing has moved. That keeps style invalidation going on low-end Android. A cheap guard:
```diff
-        label.style.transform=`translate(${dx}px,${dy}px)`
+        const t=`translate(${dx}px,${dy}px)`
+        if(label.style.transform!==t)label.style.transform=t
```
Optionally cache the `.labels button` NodeList once after `headsUp()`.

### Not issues (checked)
- Listener counts are stable across 30 replays. The `canvas.click` handler is removed on scene destroy, and `#ui` keeps exactly 1 listener.
- Result screen: 8–19 ms/s main thread. Phaser keeps an empty game loop running, which is negligible. `shareCard` is created once per result.
- Audio uses short-lived oscillators with no growth (Web Audio is not exercised headless; checklist §4).
- Reduced motion already gates shake, vibration, bobbing, flashing, stars and jitter.

## Still required on hardware (see [device-checklist.md](device-checklist.md))
Sustained FPS on a real GPU at DPR 2.6–3 (the 1600×900 canvas is upscaled to about 2080×1170 device px every frame), thermal behaviour over 10 min, iOS canvas memory over 10 replays, safe areas, keyboard, Wake Lock, audio unlock, share sheet and offline behaviour.
