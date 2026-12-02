# Transitions & Procedural Web Audio Reference

## 1. Choosing Transitions Semantically (`enterWith`)

Every transition in `engine-template.html` renders **both** the outgoing scene (`rtA`) and incoming scene (`rtB`) live every frame, and automatically reverses at `0.65×` duration when navigating backwards (`←`).

| `enterWith` | Form | Visual Mechanism | Best Narrative Fit |
| :--- | :--- | :--- | :--- |
| `fade` | Fragment | Smooth cross-dissolve | Quiet openings or calm epilogues |
| `portal-in` | Fragment | Aspect-corrected circular lens expanding from center with rim refraction | Zooming inside a system, chart, or microscopic scale |
| `portal-out` | Fragment | Outgoing scene shrinks through a circular aperture into wider world | Stepping back to macro / philosophical perspective |
| `fold` | Cylindrical UV/3D | Page rolled around a tilted moving cylinder with paper back & cast shadow | Turning to a fable or metaphor chapter (e.g., paper boat) |
| `wash` | Fragment FBM | Wet ink front driven by multi-octave `fbm` noise with pooled pigment rim | Organic / recursive / conceptual transition |
| `flaps` | 16×9 Split-Flap | Staggered departure-board tiles flipping in 3D perspective (`A` front, `B` back) | Entering mechanical, countable, or sequential scenes (`#dominoes`) |
| `slam` | Fragment + Shake | Incoming scene drops from `2.6×` scale onto `A` with decaying camera shake | Hard reality check, sudden compression (`#calendar`) |
| `daybreak` | Luminance Flood | Warm golden light rising through `(1 - y) + (1 - luma(A)) + fbm` | Optimism, illumination, cosmic expansion |
| `line` | Laser Scan | Vertical scanning horizon with subtle sine string vibration | Precision geometry, measurement, alignment (`#aim`) |
| `tear` | Fibrous / Lava Rip | Outgoing frame splits down a jagged FBM tear (or 1,200°C molten crust fissure) swinging apart with drop shadows | Forking into two futures, tectonic fault rupture (`#fault`) |
| `sweep` | Turbulent Mist | Diagonal FBM wind-blown sea-spray & sunlit mist curtain wiping cleanly across worlds | Entering open sea/coastal wind worlds (`#murmuration`) |
| `iris` | 8-Blade Brass Shutter | Mechanical 8-blade brass camera aperture opening/closing radially | Entering precision horological, optical, or gravitational instrument scenes (`#blackhole`) |

### Zero-Repeat 10-Scene Transition Rule (V14)
In a 10-scene flagship deck, **never reuse the same `enterWith` on consecutive scenes** (and aim for **10 distinct transitions across 10 scenes**):
`fade` → `flaps` → `line` → `iris` → `wash` → `sweep` → `portal-in` → `tear` → `fold` → `portal-out`.

### Writing a Custom Transition
Add an entry to `buildTransitions(THREE, renderer)`:
- Guarantee `p = 0` outputs pure `tA` and `p = 1` outputs pure `tB` so there is never a 1-frame pop.
- Multiply horizontal distances by `uAspect` before computing radial masks (`vec2 d = (vUv - 0.5) * vec2(uAspect, 1.0);`).
- Use standard Three.js GLSL (`texture2D`, `gl_FragColor`, `varying vec2 vUv`) and avoid reserved GLSL ES 3 identifiers (`half`, `input`, `output`, `sample`, `filter`).

---

## 2. Procedural Web Audio Bank (`ctx.sfx(name, opts)`)

All audio is synthesised at boot into native-sample-rate `AudioBuffer`s using **Modal Resonators** (`addMode` rotating complex phasor — zero trig inside sample loops) and **Trapezoidal State-Variable Filters** (`SVF`).

| Sound Name | Synthesis Recipe | Typical Usage |
| :--- | :--- | :--- |
| `tick` | High modal pings (2.3 / 3.9 / 0.98 kHz) + 4ms bandpass click | Beat step subtle cue, small trigger |
| `key` | 195 Hz + 512 Hz body + bandpass key click + 58ms keycap release | Live typewriter text (`#questions`) |
| `select` | Stereo detuned fifth chime (`6×` and `9×` harmonic root, 68ms apart) | Editor Selection Box appearing |
| `delete` | Falling sine sweep `175 → 42 Hz` + lowpass thump | Smashing/deleting corporate template |
| `domino` | 5 ivory/stone modes (`236–3620 Hz`) + 6ms transient click | Sequential cascade impacts |
| `thud` | `96 → 34 Hz` sweep + `128 Hz` mode + `340 Hz` lowpass burst | Medium-mass impacts (meters scale) |
| `boom` | 1.65s stereo sub-bass sweep (`68 → 26 Hz`) + filtered rumble | Megastructure / kilometer-scale impacts |
| `creak` | 14 staggered modal grains + sweeping narrow bandpass noise | Settling monoliths |
| `flaps` / `tear` / `whoosh` | Multi-burst clacks / highpass fibrous rip / stereo-delayed bandpass sweep | Scored automatically on transitions |
| `bell` | Inharmonic bell partials `[1, 1.5, 2, 2.76, 4.07]` | Bookend `1.0°` slide tilt or revelation |

### Threshold Crossing Discipline
Because `update(s)` may be called with `s.dt === 0` during shader warm-up, window resize, or thumbnail capture, **always guard audio triggers**:
```js
if (s.dt > 0 && curValue > prevValue) {
  ctx.sfx("domino", { pitch: 1.2, gain: 0.5, pan: 0.1 });
}
prevValue = curValue;
```
