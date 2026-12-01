# Independent-Site 3D Craft, Noomo Shaders, Modeling Toolchain & Dolly-Zoom Stretch (V8 Standard)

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

### Path B: 100% Single-File Offline HTML (`cinematic-webgl-ppt` Standard, Zero External `.glb`)
When the deliverable MUST be a single portable offline `.html` file (`~1 MB`), **never fall back to crude 8-triangle paper wedges or bare primitives**:
- **Continuous Cambered Airfoil Surfaces**: Procedurally loft NACA-cambered 3D wing meshes (`makeSculptedWingSection`) with swept leading edge, dorsal arch, subtle scalloped trailing edge, articulated **2-joint shoulder + wrist hinges**, and 4 beveled primary pinion wingtip feathers.
- **Seamless Lathe Fuselage**: Turn body + neck + brow in a single continuous `CAD.lathe` profile (`32` radial segments) so there are zero hard neck seams or floating shoulder pads.

---

## 4. Two-Tier Photorealistic Crowd Architecture (Fixing the "Paper Confetti" Bird Failure Mode)

**Failure Mode (V7 Backtest)**: Rendering 18,000 flat 8-triangle wedges at mid-distance makes birds read as jagged black paper confetti.

**V8 Two-Tier Fix**:
1. **Tier 1 — Foreground Sculpted 3D Hero Birds (`3–5` birds)**: Continuous sculpted cambered airfoil wings, 2-joint phase-lagged wingbeats (`outerAngle = sin(wPhase - 0.85)`), Noomo thin-film iridescent plumage shader, flying close to the camera & landmarks.
2. **Tier 2 — Distant Atmospheric Pinpoint Murmuration (`28,000` `THREE.Points`)**:
   - **Never use `gl_VertexID` in WebGL1/default `ShaderMaterial`** — pass an explicit `aIdx` `BufferAttribute`.
   - Render each distant bird in `fragmentShader` using an **analytical anti-aliased curved V-wing bird-silhouette SDF** (`wingArch = -0.16 + vFlap * 0.36 * pow(abs(p.x), 1.15) - 0.24 * p.x * p.x`), sized `3.6–11.2 px` across two intertwined Box-Muller Gaussian sky ribbons.
   - Result: silky, BBC-wildlife smoke-like murmuration waves with **zero jagged polygon artifacts**.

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
