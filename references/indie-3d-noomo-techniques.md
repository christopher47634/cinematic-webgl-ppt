# Independent-Site 3D Craft, Noomo Shaders, Origami Avian Standard & Pacing Grammar (V14 Standard)

Reference benchmark: **Noomo Agency — *The Power of Storytelling*** (`storytelling.noomoagency.com`, Awwwards *Mouse Interaction Shader* & SOTD) combined with optical-lab darkroom photography and BBC-grade wildlife composition.

> **Originality Rule**: Always borrow **mathematical techniques, shaders, camera grammar, color harmony, and modeling pipelines** — NEVER copy or scrape proprietary `.glb` meshes, paid fonts, or third-party source code.

---

## 1. GPU Ping-Pong Mouse Interaction Fluid Ripple Shader (Noomo-Inspired)

Instead of painting flat CSS cursor circles, run a **half-resolution (`512×288`) floating-point 2D wave-equation ping-pong buffer** right inside the main WebGL compositor:

1. **Dual `WebGLRenderTarget` (`ripRT[0]`, `ripRT[1]`)** with `HalfFloatType` (fallback `UnsignedByteType`) and `LinearFilter`.
2. **Wave Simulation Pass (`ripSimPass`)**:
   - Each frame, sample 4-neighbor Laplacian `(L + R + U + D) * 0.5 - prev`, multiply by viscous damping `0.955..0.972`.
   - Inject smooth Gaussian energy along the **pointer segment `uPrevMouse → uMouse`** proportional to pointer velocity `length(uMouse - uPrevMouse)` so fast sweeps leave a continuous silky liquid wake (never dotted beads!).
3. **Final Compositor Refraction + Iridescent Sheen (`finalPass`)**:
   - Compute surface gradient `(dR/dx, dR/dy)` from `tRipple`.
   - Displace sampled scene UV by `grad * 0.016 * uRipGain` with **subtle R/G/B chromatic offset** (`±0.0025`).
   - Tint specular wave crests with Noomo's iridescent gradient (`#88aeff` periwinkle → `#cebdf8` lilac → `#ff6e28` sunset rim).
   - **Headless 1080p Verification Hygiene**: Set `uRipGain = 0` when `?headless=1` so automated 1080p capture frames stay 100% razor-sharp while live interactive mouse motion produces full liquid glass shimmer.

---

## 2. Noomo Iridescent Thin-Film Palette & Hero Shader

| Role | Hex Token | Usage |
| :--- | :--- | :--- |
| Deep Midnight Indigo | `#060b1d` / `#091032` | Shadowed plumage core, darkroom/twilight depth |
| Cobalt Transition | `#2f58c8` | Curved dorsal wing midtones |
| Iridescent Periwinkle | `#88aeff` | Fresnel grazing angle reflection |
| Dreamy Lilac Violet | `#cebdf8` | Secondary thin-film shift & pointer ripple highlight |
| Pearlescent Blush | `#fdebfd` | Tight specular highlight on sculpted curves |
| Spectral Sunset Rim | `#ff6e28` | Backlit wingtip translucency & rim accent (sparingly) |

---

## 3. Independent-Site 3D Modeling Toolchain (Hybrid GLB vs Pure-Code Single-File HTML)

Top Awwwards / FWA 3D storytelling sites (Noomo, Active Theory, Lusion, Igloo) do **not** hand-type vertex arrays for complex organic heroes when external assets are allowed. Choose the right path for your delivery mode:

### Path A: External-Asset Production Site (Best for Rich Organic Characters & Sculpted Props)
1. **Blender 4.x** (Free, Open Source): Sub-D organic sculpting (birds, botanicals, anatomy), rigged wing/body armatures, NLA animation clips, UV baking (AO / Normal / Roughness).
2. **Plasticity** or **Fusion 360**: Precision NURBS CAD for hard-surface industrial instruments, chamfered bezels, optical benches, and horological housings.
3. **Spline** / **Nomad Sculpt**: Fast stylized interactive scenes and concept prototyping.
4. **WebGL Optimization Pipeline**:
   - `gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp` (or `gltfpack -i in.glb -o out.glb -cc -tc` for Draco/Meshopt + KTX2 BasisU GPU textures).
   - Target budget: **< 3–5 MB total compressed GLBs**, `< 100k` triangles per hero scene, `InstancedMesh` for crowds.

### Path B: 100% Single-File Offline HTML — Museum-Grade Stylized Origami Craft + Frenet-Serret Flight (`cinematic-webgl-ppt` V14 Standard!)
**HARD EMPIRICAL LESSONS LEARNED (V7 → V14 Avian Uncanny-Valley Backtest)**:
- **V7 Failure**: 18,000 flat 8-triangle wedges at mid-distance read as jagged black paper confetti.
- **V8 Failure**: Hand-coding organic foreground birds with `CAD.lathe` looks like a chubby plastic white goose ("大鹅").
- **V9 Failure**: Raw 2011 `Stork.glb` (542 tris) shows coarse low-poly facets & stiff dangling stick legs up close.
- **V12 Failure**: Leg-removed Loop-Subdivided smooth white `Stork.glb` looks like a smooth legless white roast duck ("烤鸭") at telephoto close-up!

**V14 Gold-Standard Winner (0 KB External GLB Bloat + Zero Uncanny Valley + Deep Poetic Resonance!)**:
1. **Museum-Grade Japanese Washi Origami Cranes (`createOrigamiCrane`, Traditional *Orizuru*)**:
   - In stylized WebGL storytelling (especially decks about breaking free from flat paper/spreadsheets), **razor-crisp architectural origami folds beat pseudo-realistic procedural animals every time**!
   - Build a true multi-fold 3D diamond fuselage, upturned triangular neck + folded head/beak, angled diamond tail, and **articulated 2-panel creased wings** (inner wing root + outer folded tip flapping with physical phase lag) using crisp flat-faceted geometry (`computeVertexNormals()` on non-indexed triangles) accented by subtle golden crease-edge lines (`EdgesGeometry`).
   - Material: handmade Echizen Washi cotton-fiber procedural `bumpMap` + `roughnessMap`, warm sunlit backlit paper translucency (`onBeforeCompile` thin-sheet SSS), and a curated 4-color washi palette (Ivory `#f7f0e2`, Noomo Wisteria `#dcdcf8`, Aizome Indigo `#456296`, Cinnabar Vermilion `#c94a36`).
2. **True 3D Frenet-Serret Aerodynamic Flight Trajectories + Physics-Coupled Flap-vs-Glide**:
   - Never bob birds in place or use flat rigid circles. Sample `p0 = path(t)`, `p1 = path(t+dt)`, `p2 = path(t+2*dt)` along sweeping 3D coastal S-curves & tilted figure-8 thermals.
   - Compute exact 3D heading/climb pitch (`fwd = normalize(p1 - p0)`) and **centripetal bank roll** (`bank = clamp(-dot(acc, right) * bankGain, -0.78, +0.78)`), constructing an orthonormal quaternion (`makeBasis(rightRolled, upRolled, -fwd)`).
   - **Time-Lagged Cascading Lead Flock**: 7 hero origami cranes follow the same sweeping S-curve with staggered `timeLag` & local-frame offsets so trailing cranes visibly cascade through turns (`k = 7`), tracked by an **85mm air-to-air telephoto chase camera** that stretches out to a 28mm wide panorama.
   - **Physics-Coupled Flap-vs-Glide**: Climb triggers energetic creased-wing beats; dives & steep banks smoothly unfold into majestic soaring glide.

---

## 4. Two-Tier Stylized-Hero + Atmospheric-Swarm Crowd Architecture (V14 Standard)

1. **Tier 1 — 32 Museum-Grade Washi Origami Cranes (7 Lead + 25 Coastal)**: Crisp architectural paper folds, golden crease highlights, 4-color artisanal washi palette, varied scales (`0.42× .. 1.05×`), asynchronous flap frequencies (`0.72× .. 1.48×`), staggered phases, and true Frenet-Serret aerodynamic banking.
2. **Tier 2 — Distant Atmospheric Pinpoint Murmuration (`28,000` `THREE.Points`)**:
   - **Never use `gl_VertexID` in WebGL1/default `ShaderMaterial`** — pass an explicit `aIdx` `BufferAttribute`.
   - Render each distant bird in `fragmentShader` using an **analytical anti-aliased curved V-wing bird-silhouette SDF** (`wingArch = -0.16 + vFlap * 0.36 * pow(abs(p.x), 1.15) - 0.24 * p.x * p.x`), sized `3.6–11.2 px` across two intertwined Box-Muller Gaussian sky ribbons.
   - Result: tactile sunlit origami paper cranes soaring right past the telephoto lens, seamlessly dissolving into silky BBC-wildlife atmospheric murmuration ribbons in the distance!

---

## 5. Cinematic Near-Far Dolly-Zoom Stretch ("近景远景拉伸")

To create dramatic spatial decompression between Beat 0 and Beat 1 (as seen on Noomo & cinema Hitchcock/Spielberg reveals):
- **Beat 0 (Telephoto Macro Compression)**: Set `camera.fov = 24` (~85 mm telephoto equivalent), positioned tightly (`~4.2 m`) beside the sculpted foreground hero subject. Background landmarks (lighthouse, sunset, distant flock) appear **monumental and compressed** right behind the hero.
- **Beat 1 (Simultaneous Pullback + Wide-Angle Stretch)**: Interpolate BOTH camera distance (`4.2 m → 17.2 m`) AND `camera.fov = lerp(24.0, 54.0, Ease.io3(kPull))` (~28 mm wide), calling `camera.updateProjectionMatrix()` every frame.
- The space physically stretches open from intimate sculptural macro detail into a vast panoramic world.

---

## 6. Photorealistic Volumetric Coherent Tyndall Laser Optical Bench + Scene #1→#2 Shock Contrast

- **Narrative Placement**: Move the darkroom coherent laser prism bench (`#prism`) immediately to **Scene #2** right after the austere flat paper-white `#excel` opener (Scene #1) for maximal before/after visual contrast.
- **6 Physical Elements That Make a WebGL Laser Look Photorealistic**:
  1. **3-Plane Crossed Coherent Filament Core (`0° / 60° / 120°`)**: Needle-tight incandescent Gaussian core (`sigma = 0.019`, HDR gain `5.2`) + narrow collimated waist + drifting 2D `noise` Tyndall air-scattering sheath.
  2. **6-Point Optical Diffraction Starburst Flares**: Billboarded `ShaderMaterial` flares (`core + Airy halo + cos(ang*3)^26 + horizontal anamorphic streak`) anchored right on the SF11 flint-glass entry & exit facets.
  3. **Glancing Fresnel Entry Reflection + Internal TIR Echo**: A real glass interface always reflects ~8% off the entry facet and produces a faint internal secondary reflection inside the prism.
  4. **36 Crisp Chromatic Laser Shafts Terminating Flush**: Match wavelength direction (`400 nm` Violet top → `700 nm` Red bottom) cleanly to the curved Fraunhofer porcelain screen and apply `smoothstep(1.0, 0.90, vUv.x)` so beams land flush without overhanging the screen edge.
  5. **450 Darkroom Tyndall Dust Motes (`THREE.Points`)**: Analytically lit **only** when their drifting 3D position falls inside the incident laser cylinder or diverging spectral fan.
  6. **Fraunhofer Dark Absorption Lines (`C/D/E/F/G`) + Live Bounce `PointLight`**: Paint real dark spectral lines onto the curved porcelain detector canvas and tint the brass Zeiss goniometer below with live spectral bounce light.

---

## 7. Three-Act Musical Pacing & 10-Unique-Transition Discipline (V14 Standard)

Never let an autoplay presentation drag with uniform 5–8s holds or repeat the same transition shader back-to-back. Choreograph the whole deck like a **~90-second 3-act film score**:

| Act | Scenes | Musical Tempo (`dur` / `hold`) | Semantic `enterWith` Progression (Zero Repeats!) | Visual Rhythm |
| :--- | :--- | :--- | :--- | :--- |
| **Act I: Hook & Optical Shock** | #1 → #3 | Brisk & crisp (`2.0–3.2s` / `2.2–3.0s`) | `fade` → `flaps` → `line` | Sterile 2D sheet → darkroom laser spectrum → serene brass gallery mirror pool |
| **Act II: Scale, Sky & Deep Sea** | #4 → #7 | Breathing expansion (`2.8–4.2s` / `2.6–3.4s`) | `iris` → `wash` → `sweep` → `portal-in` | Black-hole pocket chronometers → arctic fjord aurora → sunlit coastal origami flock → 3,800 m bathyscaphe abyss |
| **Act III: Climax, Comparison & Quiet Finale** | #8 → #10 | Punchy climax → lingering quiet (`2.6–3.6s` / `2.8–3.8s`) | `tear` → `fold` → `portal-out` | 1,200°C basalt canyon fissure → live dual-world split lens → quiet sunlit water-ripple notebook |

- **Rule of Zero Adjacent/Global Transition Duplicates**: Every scene entry in a 10-scene deck uses a **distinct physical GLSL transition** matched directly to its narrative shift (`tear` for lava fault, `sweep` for sea mist, `line` for optical laser, `fold` for dual-world paper fold, `portal-in` for bathyscaphe porthole plunge).
- **Video-PPT Ready**: Pair this brisk 3-act beat table directly with `scripts/export-video.mjs` (`--fps 30 --hold-scale 0.85`) to export a tight, watchable ~75–90s 1080p MP4 keynote reel with zero dull dead air.
