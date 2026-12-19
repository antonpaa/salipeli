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
