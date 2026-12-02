---
name: cinematic-webgl-ppt
description: >-
  Build cinematic, full-window interactive WebGL presentations as a single 100% offline HTML file —
  and optionally export them into butter-smooth 1080p MP4 Video-PPTs — in the paradigm of "The Last
  Boring Slide" (one Three.js WebGL canvas, scenes & choreographed beats instead of static slides,
  pure-function scrubbable timelines, 10 unique GLSL/geometry transitions like split-flaps / page-fold /
  paper-tear / portal / ink-wash / sea-mist sweep / iris, log-space camera rigs, zero-asset Web Audio
  procedural sound synthesis, live Overview thumbnails, speaker stage directions, and URL #scene-beat
  deep-linking). Use whenever the user asks for a "电影级 PPT", "视频 PPT", "像 The Last Boring Slide
  那样的 PPT", "3D 交互幻灯片", "WebGL PPT", "一镜到底代码演示", "打破传统无聊 PPT", "导出视频 PPT",
  "cinematic deck", "webgl-deck", or wants a keynote/pitch talk that feels like a real-time interactive
  short film rather than card slides.
---

# Cinematic WebGL PPT (`cinematic-webgl-ppt`)

Author presentations that feel like real-time interactive films rather than bullet-point slide decks:
- **One full-window picture**: a single `<canvas id="stage">` rendered in Three.js + crisp 1920×1080 virtual stage typography, with all presenter chrome hidden until summoned.
- **Scenes & Beats, not pages & builds**: each scene is one physical place carrying one idea; each click/keypress advances one choreographed **beat** (`dur` seconds).
- **Pure-function `update(s)`**: every frame is a deterministic function of beat progress `s` — giving reverse transitions (`←`), URL `#scene-beat` deep-links, Overview thumbnail baking, and headless verification for free.
- **Dual-RenderTarget Shader Transitions**: outgoing (`rtA`) and incoming (`rtB`) 3D worlds keep animating live while 10 GLSL/geometry transitions (`flaps`, `fold`, `tear`, `slam`, `portal-in`, `portal-out`, `wash`, `daybreak`, `line`, `fade`) blend them.
- **Zero-File Procedural Web Audio**: modal resonators + trapezoidal SVF noise synthesis score every transition, keystroke, selection chime, and physical impact without external `.mp3` files.
- **100% Single-File Offline Delivery**: `scripts/bundle-offline.py` inlines local `three.min.js`, CSS, JS, and images into one standalone `.html` file (~850 KB).

> **When NOT to use**: If the user wants a fast, text-heavy 2D corporate/小红书 template deck or editable `.pptx`, use `html-ppt` instead. Reach for `cinematic-webgl-ppt` when visual wonder, spatial scale, physical metaphors, and keynote impact are the goal.

---

## Directory Layout

| Path | Purpose | When to Read / Run |
| :--- | :--- | :--- |
| `assets/engine-template.html` | Complete working engine + 10 transitions + procedural Web Audio + UI chrome + 3 starter scenes | Copy as starting point for every new deck |
| `assets/vendor/three.min.js` | Local offline Three.js r160 runtime (MIT) | Referenced by template, inlined by bundler |
| `references/storytelling-and-beats.md` | Narrative rules: *"Every number gets a machine"*, boring-opener hook, recurring UI motif, CJK typography | **Always read before designing scenes** |
| `references/studio-shaders.md` | **MANDATORY visual floor**: Raymarched Emerald Ocean + Volumetric Cloud Sky, Beer-Lambert Caustics, Wet Mirror Horizon, AGX HDR Tone Mapping | **Always read when rendering water, sky, glass, or terrain (NEVER use bare `Math.sin` `PlaneGeometry`!)** |
| `references/indie-3d-noomo-techniques.md` | **V14 Independent-Site & Stylized Craft**: Noomo GPU ping-pong mouse ripple shader, iridescent palette, **V14 Avian Uncanny-Valley Rule (Museum-Grade Japanese Washi Origami Cranes + Frenet-Serret Aerodynamic Banking + 28k Pinpoint SDF Flock)**, Near-Far Dolly-Zoom FOV stretch (`24°→54°`), photorealistic Tyndall laser bench, 3-Act Musical Pacing Matrix | **Read when building interactive shaders, stylized 3D flying heroes, optical lasers, or dramatic near-far camera reveals** |
| `references/methodology-and-backtest.md` | **6-Stage Craft Loop & V0→V14 Backtest Ledger**: End-to-end iterative refinement, Autonomous 10-Scene Blind Visual Audit Checklist, and documented V0→V14 pitfall fixes | **Read before planning or auditing a flagship deck** |
| `references/transitions-and-audio.md` | Semantic catalog of 10 unique transitions + Zero-Repeat Pacing Table + custom GLSL shader guide + modal/SVF sound synthesis | Read when choosing transitions or adding custom SFX |
| `references/scene-recipes.md` | Tested Three.js pure-function recipes: Log-Space Dominoes, Swarm `InstancedMesh`, Rising Sea, Draggable Split, World-Pinned Labels | Read when writing 3D scenes |
| `scripts/bundle-offline.py` | Bundles HTML + local CSS/JS/`three.min.js`/images into one standalone offline `.html` | Run to produce final deliverable |
| `scripts/verify-deck.mjs` | Zero-dependency Node + Headless Chrome CDP verifier: checks 0 JS/WebGL errors & renders 1080p PNGs of every scene | **Always run before delivering to user** |
| `scripts/export-video.mjs` | **V14 Video-PPT Exporter**: Zero-dependency Headless Chrome deterministic frame-stepper piped directly into `ffmpeg` -> lossless-paced 1080p 30/60fps H.264 `.mp4` with zero dropped frames | Run whenever user wants a shareable MP4 Video-PPT from any deck |

---

## 7-Step Standard Operating Procedure (SOP)

### Step 1: Lock the Thesis, Motif & Storyboard First
Read [references/storytelling-and-beats.md](./references/storytelling-and-beats.md). Before writing any Three.js code, define:
1. **The One Sentence**: What single sentence should the audience repeat at dinner?
2. **The Recurring UI Motif**: One graphic device that acts as the presenter's "hand" across the whole talk and pays off at cosmic/final scale (e.g., an editor selection box, a Vernier caliper, a red laser plumb-line, a viewfinder, a ledger stamp). Do **not** blindly copy the blue selection box unless editing/rewriting is the talk's thesis.
3. **8–13 Scenes (`id`, `enterWith`, `beats`, physical metaphor)**:
   - Every abstract number or claim must become a **physical, countable situation** (*"Every number gets a machine"*: 2:1 gears for 2× speed, 26 fan blades for 26%, `1.5^i` dominoes from 1 cm to 1.28 km for exponential growth, a boat tethered by a fixed chain on a rising sea for anchoring bias).

### Step 2: Two-Pass Visual & Anti-Slop Check (`frontend-design`)
1. Choose **4–6 named physical light/surface hex tokens** grounded in the subject (sunlit limestone, deep ocean slate, warm tungsten, signal vermilion).
2. **Strict Bans**:
   - NO glassmorphic SaaS cards (`backdrop-filter: blur` rounded boxes) floating over a 3D background. Words live directly in the scene's light or pin to 3D coordinates via `ctx.pin3D(el, vec3, camera)`.
   - NO generic AI neon cyan-purple starfields.
   - NO tracked-out ALL-CAPS eyebrows above every headline.
   - Keep on-screen words sparse: **one spoken sentence-case headline (≤ 2 lines) per beat**, plus an honest source/caveat footnote (`"Source: ..."`, `"One modelled run"`). Put detailed explanations and stage cues (`"(Pause 3s. Let the counter run.)"`) inside `notes`.

### Step 3: Scaffold from `assets/engine-template.html`
Copy `assets/engine-template.html` into a working scratch folder (or modular `style.css` + `scenes.js` + `index.src.html` pointing to `/Users/chunxiangzhao/.agents/skills/cinematic-webgl-ppt/assets/vendor/three.min.js`).
Keep the engine, transition passes, post-processing pass, and UI controller intact; author your scenes in `window.DECK_SCENES = [...]`.

### Step 4: Write Pure-Function Scenes (`update(s)`)
Read [references/scene-recipes.md](./references/scene-recipes.md). Every scene implements:
```js
{
  id: "dominoes",                        // URL hash (#dominoes, #dominoes-2)
  title: { zh: "三十步", en: "Thirty steps" },
  enterWith: "flaps",                    // fade | portal-in | portal-out | fold | wash | flaps | slam | daybreak | line | tear
  hud: (s) => (s.beat > 1 ? "#241d16" : "#ffffff"),
  beats: [
    { dur: 3.2, hold: 3.0, page: "1", notes: { zh: "台词与（舞台提示）", en: "Script..." } },
    { dur: 10.0, hold: 4.0, page: "2", notes: { zh: "...", en: "..." } }
  ],
  create(ctx) {
    const { THREE, dom, Ease, lerp, logLerp, clamp } = ctx;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 1000);
    // Build meshes, lights, and scene-scoped DOM inside `dom` once here
    return {
      scene,
      camera,
      update(s) {
        // PURE FUNCTION OF `s`: never accumulate position += v*dt!
        // Use s.beat, s.p[i], s.k(beatIdx, t0, t1, Ease.io3), s.t, s.mouse, s.lang
      }
    };
  }
}
```
- **Crossing orders of magnitude**: Always interpolate camera distance with `ctx.logLerp(d0, d1, k)` and update `camera.near = Math.max(0.002, dist * 0.015); camera.far = dist * 14; camera.updateProjectionMatrix();`.
- **Natural oceans & meadows (V4 Physical Engine Standard)**: Never fake oceans with flat `PlaneGeometry` + `sin()` waves or meadows with green painted hills/cone trees. Use `ctx.createPhysicalOcean(...)` (polar-log 3D Gerstner swells with CCW `+Y` winding + 12-octave rotated isotropic capillary spectrum + backlit emerald wave-crest SSS + volumetric cloud-deck sky, ensuring `camera.far >= 320` and no `scene.fog`) and `ctx.createPhysicalMeadow(...)` + `ctx.createMossyBoulder(...)` (65,000+ clumped 5-segment tapered curved-normal 3D blades + traveling wind gusts + backlit translucency). See `references/studio-shaders.md` & `references/scene-recipes.md`.
- **Macro-zoomable horological & optical instruments (V5 Watchmaker Standard)**: Never build clocks, pressure gauges, vernier turntables, or calipers out of bare `CylinderGeometry` + flat `CircleGeometry` + `BoxGeometry` stick hands. Use the 4-layer craft pipeline (`ctx.createHorologicalChronometer`, `ctx.createBourdonGauge`, `ctx.createGoniometerStage`, `ctx.createPrecisionCaliper`): stepped `CAD.lathe` + coin-edge knurling + sloped rehaut, `1024–2048px` paired `map + bumpMap + roughnessMap` guilloché/brushed-brass textures, real 3D applied indices/slotted screws/sculpted `ExtrudeGeometry` Breguet hands/open-heart balance wheel, and true curved **dark AR-coated** `SphereGeometry` dome crystals (`color: 0x0b1624, opacity: 0.12–0.14` — never milky white).
- **Austere opening contrast**: Keep Scene 1 Beat 0 deliberately plain, flat, and unadorned (seamless flat sheet/slide with zero luxury 3D props or tile cracks) so shattering/transitioning into Beat 1 and subsequent 3D worlds delivers maximum dramatic contrast.
- **Architectural realism & living organic life (V6–V7 Standard)**:
  - Architectural props (observatories, lighthouses, museum galleries) must use 100+ structural 3D parts (corrugated steel/ashlar masonry `1024px` `map+bump+roughness` PBR, structural corner columns, individual beveled deck planks, dual-rail industrial handrails, recessed multi-pane windows with warm interior silhouettes & frost corners, triangular steel lattice towers, grouted stone tiles).
  - Living flocks & abyssal creatures must avoid boxy ribbon edges and solid core spheres: use **Box-Muller Gaussian silk-veil distribution** + 3D curl billowing + 2-joint wingtip phase lag + foreground parallax birds for flocks; use **anatomical 4-clover horseshoe Fresnel gonads** + 16 radial gastrovascular canals + out-of-phase jet contraction + ruffled oral curtains & 38 nematocyst filaments for medusae.
  - Pair adjacent scenes with **bespoke physical GLSL transitions** (`portal-out` vortex warp, `tear` 1200°C molten crust fissure, `sweep` turbulent sea-spray mist, `line` Cauchy rainbow prism curtain, `fold` 3D origami rim-lit hinge) + contrasting camera rhythms (macro dial inspect ↔ wide sweep, high overview ↔ low mirror-pool skim).
  - **V10–V14 Geological, Avian Origami, Pacing & Blind-Audit Standard (`references/indie-3d-noomo-techniques.md`)**:
    - Place high-contrast darkroom spectacles (like the photorealistic **Tyndall coherent laser + 6-point optical diffraction flares + Fraunhofer absorption bench**) right after an austere flat Scene 1 opener for maximal before/after shock.
    - Add a **Noomo-inspired GPU ping-pong wave-field pointer ripple shader** in the compositor (`?headless=1` clean bypass for 1080p QA).
    - **Avoid Uncanny-Valley Pseudo-Realistic Animals in Single-File WebGL (V14 Golden Rule)**: Hand-coded `CAD.lathe` birds look like plastic geese ("大鹅"), raw 2011 low-poly `.glb` storks show blocky creases & dangling stick legs, and leg-removed Sub-D smooth white birds look like legless roast ducks ("烤鸭") up close! Instead, embrace **Museum-Grade Stylized Japanese Washi Origami Cranes (`createOrigamiCrane`)** — crisp flat-faceted traditional *Orizuru* multi-fold geometry, fine golden crease edges (`EdgesGeometry`), Echizen handmade washi cotton-fiber grain + sunlit backlit paper translucency, curated 4-color washi palette, articulated 2-panel creased wings — flying along **true 3D Frenet-Serret aerodynamic banking & soaring trajectories** (`bank = clamp(-dot(acc, right) * gain, -0.78, 0.78)`), backed by **28,000 distant pinpoint anti-aliased curved V-wing SDF `THREE.Points`** (using explicit `aIdx`, not `gl_VertexID`). Zero external `.glb` bloat, zero uncanny valley, and strong poetic echo of paper/slides!
    - **3-Act Musical Pacing & 10 Unique Semantic Transitions**: Never repeat the same `enterWith` across consecutive scenes (for a 10-scene flagship deck, assign 10 distinct semantic transitions: e.g. `fade → flaps → line → iris → wash → sweep → portal-in → tear → fold → portal-out`). Sculpt a brisk ~90s 3-Act rhythm (Act I Hook & Wonder `2.0–3.2s` beats → Act II Cosmic/Deep Expansion `2.8–4.2s` → Act III Climax & Quiet Finale `2.6–3.4s`) instead of sluggish 8-second dead pauses.
    - Pair telephoto macro beats with wide panoramas using true **Near-Far Dolly-Zoom Stretch** (`camera.fov` `24° → 54°` synchronized with distance pullback).
  - **Full 6-Stage Craft Loop & V0→V14 Backtest Checklist**: Read `references/methodology-and-backtest.md` before building or iterating any deck!
- **Sound triggers**: Fire `ctx.sfx(name, opts)` only on threshold crossings guarded by `if (s.dt > 0 && ...)`, never on `setTimeout`.

### Step 5: Bundle into a Standalone Offline Single-File HTML
```bash
python3 /Users/chunxiangzhao/.agents/skills/cinematic-webgl-ppt/scripts/bundle-offline.py \
  /path/to/index.src.html \
  -o /path/to/Final-Presentation.html
```

### Step 6: Autonomous 10-Scene Blind Visual Audit (`verify-deck.mjs`)
```bash
node /Users/chunxiangzhao/.agents/skills/cinematic-webgl-ppt/scripts/verify-deck.mjs \
  /path/to/Final-Presentation.html \
  /tmp/deck-verify-shots
```
- Confirm **0 JS exceptions, 0 WebGL shader errors**, and **autonomously inspect ALL captured 1080p PNGs** (plus `99-overview-grid.png`) with `read_file` BEFORE showing the user. Check explicitly for: blown-out highlights on dials/lava, clipped bolts/frames, uncanny-valley close-ups, flat horizon strips, caption legibility over bright highlights, and visual cohesion across the overview grid. Fix any defect immediately and re-verify.

### Step 6b (Optional): Export a Butter-Smooth 1080p MP4 Video-PPT (`export-video.mjs`)
When the user wants a shareable video version of the WebGL PPT (for WeChat, Bilibili, Keynote embed, or async review):
```bash
node /Users/chunxiangzhao/.agents/skills/cinematic-webgl-ppt/scripts/export-video.mjs \
  /path/to/Final-Presentation.html \
  /path/to/Final-Presentation.mp4 \
  --fps 30 --lang zh --hold-scale 0.85
```
- Deterministically steps `window.__deck.step(0)` frame-by-frame via Headless Chrome CDP and pipes raw PNG frames directly into `ffmpeg` (`libx264`, `yuv420p`, `crf 18`, `+faststart`) — **zero dropped frames even on heavy 3D shaders**, auto-hides presenter HUD by default (`--show-hud` to keep it), and supports partial scene ranges (`--start 1 --end 3`).

### Step 7: Reveal Deliverable in Finder (macOS Rule)
Once verified clean, run `open -R "/path/to/Final-Presentation.html"` ONCE on the main output file right before concluding your response.
