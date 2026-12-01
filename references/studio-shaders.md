# Studio GLSL Shader Library (`studio-shaders.md`)

**CRITICAL QUALITY FLOOR**: Never build water, skies, landscapes, or glass in `cinematic-webgl-ppt` out of bare `PlaneGeometry` + `Math.sin` vertex loops or flat unlit `MeshStandardMaterial` primitives. Always use multi-octave spectral heightfields, raymarched surfaces, Beer-Lambert absorption, Fresnel sky reflections, and HDR AGX/ACES post-processing below.

---

## 1. Raymarched Emerald Ocean + Volumetric Storm/Sunset Sky Shader

Extracted and distilled from Scene 3 (`#boat`) of *The Last Boring Slide*:
- **64-step sphere-marching + 6-step binary refinement** over a multi-swell + Gerstner-trochoid FBM wave field
- **Volumetric cloud deck** with directional sun self-shadowing (`cloudF(q + sunDir)`) and golden horizon break (`uOpen`)
- **Physical Fresnel (`pow(1 - dot(N, V), 5)`)** blending deep Beer-Lambert emerald-turquoise subsurface water (`exp(-vec3(0.30, 0.085, 0.10) * depth)`) with sky & sun specular path!

```glsl
// Fullscreen Ocean + Sky Fragment Shader (pass uTime, uAspect, uOpen 0..1, uSeaLevel, uCamPos, uLookAt)
precision highp float;
varying vec2 vUv;
uniform float uTime, uAspect, uOpen, uSeaLevel;
uniform vec3 uCamPos, uLookAt;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1,0)), f.x),
             mix(hash12(i + vec2(0,1)), hash12(i + vec2(1,1)), f.x), f.y);
}
float cloudFbm(vec2 q) {
  float s = 0.0, a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    s += a * vnoise(q);
    q = m * q * 2.07 + vec2(uTime * 0.03, -uTime * 0.02);
    a *= 0.49;
  }
  return s;
}

// Multi-swell + trochoidal wave heightfield
float waveH(vec2 p, int octaves) {
  float h = 0.0;
  h += 0.28 * cos(dot(p, vec2(0.28, 0.19)) - uTime * 1.35);
  h += 0.16 * cos(dot(p, vec2(-0.18, 0.34)) - uTime * 1.65 + 1.1);
  vec2 q = p * 0.55;
  float amp = 0.11;
  mat2 rot = mat2(0.82, -0.57, 0.57, 0.82);
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    float w = 1.0 - abs(sin(q.x + sin(q.y * 0.8) + uTime * (1.5 + float(i) * 0.35)));
    h += amp * pow(w, 1.65);
    q = rot * q * 1.92;
    amp *= 0.52;
  }
  return uSeaLevel + h;
}

vec3 waveNormal(vec2 p, float dist) {
  float eps = max(0.015, dist * 0.0025);
  float hc = waveH(p, 6);
  float hx = waveH(p + vec2(eps, 0.0), 6);
  float hz = waveH(p + vec2(0.0, eps), 6);
  return normalize(vec3(hc - hx, eps, hc - hz));
}

vec3 renderSky(vec3 rd, vec3 sunDir) {
  float y = max(rd.y, 0.0);
  float sunAmt = max(dot(rd, sunDir), 0.0);
  vec3 horizonGold = mix(vec3(0.78, 0.66, 0.46), vec3(1.38, 0.72, 0.32), uOpen);
  vec3 zenithSlate = mix(vec3(0.11, 0.16, 0.22), vec3(0.16, 0.28, 0.42), uOpen);
  vec3 col = mix(horizonGold * 0.55, zenithSlate, pow(y, 0.48));
  // Sun disc + Mie aureole
  col += horizonGold * pow(sunAmt, 14.0) * 0.55;
  col += vec3(2.4, 1.6, 0.85) * pow(sunAmt, 260.0);
  col += vec3(12.0, 8.5, 5.0) * smoothstep(0.9994, 0.99985, sunAmt);
  // Perspective storm cloud deck with self-shadowing
  if (rd.y > 0.01) {
    vec2 cq = rd.xz / (rd.y + 0.09) * 1.35 + vec2(uTime * 0.04, 0.0);
    float n = cloudFbm(cq);
    float nLit = cloudFbm(cq + sunDir.xz * 0.55);
    float selfLit = clamp((n - nLit) * 3.6 + 0.45, 0.0, 1.0);
    float cover = smoothstep(0.36 + uOpen * 0.12, 0.74, n) * smoothstep(0.01, 0.14, rd.y);
    vec3 cloudDark = vec3(0.07, 0.09, 0.12);
    vec3 cloudRim = mix(vec3(0.55, 0.48, 0.38), vec3(1.35, 0.78, 0.42), uOpen) * selfLit;
    col = mix(col, cloudDark + cloudRim * 0.85, cover * 0.88);
  }
  return col;
}

vec3 agxToneMap(vec3 hdr) {
  hdr *= 0.88;
  vec3 x = max(vec3(0.0), hdr - 0.004);
  return (x * (6.2 * x + 0.5)) / (x * (6.2 * x + 1.7) + 0.06);
}
```

---

## 2. Salar de Uyuni Wet Salt-Flat Mirror Shader (`#tower` Style)

For charts, monoliths, or architectural monuments: place the data board standing on a `y = 0` wet salt-flat plane where rays with `rd.y < 0` reflect the sky and monument with subtle polygonal salt-crust ripples (`Fresnel` + ripple normal perturbation).

---

## 3. Sunlit Macro Desk + Bokeh Depth-of-Field (`#dominoes` Style)

When crossing from centimeter scale (`1 cm`) to kilometer scale (`1.3 km`):
1. Place warm tactile scale cues next to item `#1` (a wooden tabletop tint, a pencil silhouette, human `1.75 m` & skyscraper `828 m` silhouettes further along the chain).
2. Interpolate camera position strictly in **log space** (`exp(lerp(log(a), log(b), k))`) and dynamically scale `camera.near = dist * 0.015`, `camera.far = dist * 14.0`.

---

## 4. Production-Tested Native-3D Physical Ocean (`ctx.createPhysicalOcean`)

When an ocean must coexist with true 3D depth-buffered geometry (lighthouses, piers, ships, coastal headlands) inside a `samples: 4` WebGL2 MSAA scene:
- **Polar-Logarithmic 3D Grid (`200×160` rings, `0..210 m`)**: Razor-dense (~8 cm) near the camera while sweeping cleanly to the horizon.
  - **CRITICAL WINDING TRAP**: In a right-handed XZ plane (`x = cos(th)*r, z = sin(th)*r`), triangles MUST use CCW upward (`+Y`) index winding `idx.push(a, a + 1, b, a + 1, b + 1, b)`. Reversed `(a, b, a + 1)` backface-culls every flat wave triangle and reveals the lower sky dome!
- **6-Train Trochoidal Gerstner Vertex Displacement**: Pinches crests sharper via 2nd-harmonic correction (`a * sin(ph) + 0.14 * a * cos(2*ph)`) and computes exact analytical `cross(tanZ, tanX)` surface normals.
- **12-Octave Isotropic Rotated Capillary Slope Spectrum**: Rotate the wave propagation vector `dir = rot * dir` on each octave (`mat2(0.7373, 0.6755, -0.6755, 0.7373)`) with distance specular AA (`1 / (1 + dist * freq * 0.0075)`). Never accumulate gradients along an unrotated fixed vector.
- **Physical Beer-Lambert Troughs + Backlit Emerald Wave-Crest SSS + Trough AO**: Keep troughs abyssal navy (`vec3(0.0012, 0.012, 0.028)`), clamp grazing Fresnel (`<= 0.82`) modulated by trough AO so low cameras don't wash out into horizon beige, and add forward-scattered emerald-turquoise translucency (`pow(dot(V, -L + N * 0.62), 2.6)`) through thin crests!
- **Shared Volumetric Cloud-Deck Sky Dome (`SphereGeometry(220)`)**: Set `camera.far >= 320` and disable linear `scene.fog` (use the shader's own exponential horizon blend into `evalPhysicalSky`).

---

## 5. 65,000-Blade Clumped Wind-Swept 3D Grass Meadow (`ctx.createPhysicalMeadow` + `ctx.createMossyBoulder`)

Distilled from Scene 10 (`#lamp`) of *The Last Boring Slide*:
- **Never fake natural meadows with green painted hills or cone trees.**
- **Geometry**: Single `InstancedBufferGeometry` draw call of `65,000–100,000` 5-segment parabolic-tapered 3D blades (`12` vertices, `10` triangles/blade), with `58%` distributed in `260–290` Gaussian botanical tufts (`sqrt(-2 * ln(1 - u))`), `42%` ambient cover, and `7.5%` tall golden seedheads (`1.42×` height). Embed roots `-2.5 cm` into dark humus loam soil so blades never float on slopes.
- **Curved Cylindrical Blade Normals**: Bend the vertex normal across the blade width (`n = normalize(n + side * sideSign * 0.58)`) so grazing sunlight catches realistic specular highlights along each curved leaf.
- **Coherent Traveling Wind-Gust Field**: `gWave = sin(uTime * 1.05 + root.x * 0.42 + root.z * 0.28) * 0.5 + 0.5` sweeps visible golden-emerald ripples across the meadow simultaneously, combined with high-frequency per-blade tip flutter.
- **Backlit Subsurface Translucency + Root AO**: Multiply albedo by `rootAO = mix(0.24, 1.12, pow(t, 0.72))` and add forward-scattered golden sunlight `pow(clamp(dot(-V, L), 0.0, 1.0), 3.0)` so backlit grass glows organically.
- **Displaced Mossy Granite Boulders (`ctx.createMossyBoulder`)**: `IcosahedronGeometry(1, 4)` displaced by multi-frequency ridge harmonics + cleaved flat facets, shaded with fragment-level micro-normal perturbation and upward-facing olive moss/lichen masks. Exclude grass roots inside `0.72 * boulder.radius`.

---

## 6. Watchmaker & Optical Instrument 4-Layer Macro Craft Pipeline (V5)

When close-up gauges, pocket watches, vernier dials, or calipers appear in foreground or macro zoom, bare primitives break illusion instantly. Enforce all 4 layers (implemented in `02-hdr-engine.js`):
1. **Stepped Machined Housing**: `CAD.lathe` concave bezel + sloped recessed rehaut + `CAD.knurledRing` coin-edge band + `CAD.hexBoltRing` mounting flanges + `CAD.tube` copper capillary pipes.
2. **1024–2048px Paired PBR Canvas Baking (`map` + `bumpMap` + `roughnessMap`)**: Engine-turned guilloché waves, concentric lathe brushed brass, inlaid silvered `0°..360°` degree tracks, railway minute tracks, crimson danger redlines, and crisp serif/monospace engraving.
3. **Sub-Millimeter 3D Applied Hardware**: Real 3D faceted baton indices (`InstancedMesh`), sculpted `ExtrudeGeometry` Breguet/Dauphine hands with counterweights and turned brass central collet, spinning open-heart balance wheel & ruby jewel, miniature slotted brass screws, stationary ruby-hairline vernier bracket + micrometer tangent worm-screw.
4. **True Curved Dark AR-Coated Sapphire Dome (`makeDomedCrystal`)**: `SphereGeometry` spherical cap with **`color: 0x0b1624`, `opacity: 0.12–0.14`, `roughness: 0.02`, `clearcoat: 1.0`**. Never use white/pale tint (`0xe8f4ff`, `opacity > 0.20`), which creates a milky veil over dark enamel dials!
5. **Optional External DCC Escalation (when > 5 MB budget is allowed)**: Model hero mechanical cages in Blender/Plasticity → bake 2K–4K normal/AO/roughness maps → export Draco-compressed `.glb` + KTX2/BasisU textures via `GLTFLoader`.


---

## Geological Photorealism: Alpine Fjord Mountains, Volcanic Sea-Islands & Cleaved Rocks (V10 Standard)

Never build mountains from coarse vertex-colored noise cones or sea islands from squashed spheres:
- **Alpine Fjord Mountains (`ctx.createPhotorealFjordRange`)**: `240 × 200` mesh using **domain-warped 6-octave ridged multifractal noise + glacial erosion gullies + distant closing alpine range** (eliminating empty horizon gaps), paired with a **per-pixel analytical finite-difference micro-normal shader** (Lofoten gneiss strata, vertical frost fissures, sharp slope-driven snow ledges, blue glacial ice veins, live aurora bounce & shoreline mist).
- **Coastal Volcanic Sea-Islands (`ctx.createPhotorealSeaIsland`)**: `160 × 160` terraced basalt headland/sea-stack terrain with optional flat crown plateau (`plateauRadius`) for lighthouses, plus a **4-zone per-pixel coastal geology shader**:
  1. Glossy wet obsidian tidal splash zone (`specPow = 128`) + animated surging white breaking surf foam lace;
  2. Olive-charcoal barnacle spray shelf;
  3. Stratified vertical columnar basalt cliffs with crevice AO;
  4. Wind-swept Faroe-Islands moss & heather turf crown + exponential dusk horizon haze.
- **Cleaved Granite Outcrops (`ctx.createMossyBoulder`)**: `IcosahedronGeometry(1, 5)` sculpted by 5 deterministic fracture cleavage planes + finite-difference rock-strata micro-normals & wet tidal skirts (zero blurry potatoes).

- **Sculpted Icelandic Columnar Basalt & Pahoehoe Magma Canyon (`#fault` V11 Standard)**:
  - **NEVER use bare smooth `extrudePolygon(6)` prisms** (they read as plastic board-game hex tiles). Subdivide every column (`24` perimeter × `18` vertical segments) with irregular hexagonal corner radii, chipped vertical bevels, horizontal cooling-joint grooves, and a **concave fractured "ball-and-socket" multi-ring top cap** (verify outward CCW winding on BOTH side walls and top cap!).
  - **Per-Pixel Obsidian-Charcoal Basalt Shader**: Keep outer columns pitch-dark Reynisfjara charcoal (`#0f1218..#353a44`) with crisp cool twilight top-cap sheen, restricting fiery crimson-orange reflection & incandescent micro-fissures strictly to inner cliff faces facing the chasm (`dot(N, Llava) > 0`), and keep fog dark volcanic obsidian (`0x0d0a0f`) so foreground rock never washes out to muddy brown.
  - **Pahoehoe Lava River + Obsidian Caldera Horizon**: Keep ~78% dark bumped ropy obsidian crust plates shearing over narrow blazing 1200°C Planckian magma veins, backed by dark volcanic caldera ridges (never green-moss islands) and rising backlit ash smoke wisps.
