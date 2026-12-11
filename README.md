# cinematic-webgl-ppt

Build cinematic, full-window interactive **WebGL2 + Three.js + GLSL** presentations as a single self-contained HTML file — distilled from *The Last Boring Slide* and fourteen iterative 1080p visual backtests (**V0 → V14**).

**Three.js is not included.** The engine template loads Three.js r160 from jsDelivr (`https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js`, pinned with an SRI hash), so the unbundled template and the example deck need internet. To deliver a fully offline file, run `npm install three@0.160.0` in your deck folder and bundle with `scripts/bundle-offline.py`, which inlines that local copy.

## Key Capabilities & 6-Stage Craft Methodology
- **Stage 0 · Austere Opening Contrast**: Stark, seamless plain flat opening (`Beat 0`) shattering into deep 3D cosmic/physical space (`Beat 1`).
- **Stage 1 · Studio HDR Pipeline**: WebGL2 `4× MSAA` + `HalfFloatType` + 6-level dual-filter Jimenez Bloom + Troy Sobotka AgX + `PMREMGenerator` Studio IBL + `2048×2048 PCFSoftShadowMap`.
- **Stage 2 · Five Photorealistic Procedural Craft Studios**:
  - **Physical 3D Ocean (`createPhysicalOcean`)**: Polar-log 3D grid (CCW `+Y` winding) + 6-train trochoidal Gerstner swells + 12-octave rotated isotropic capillary spectrum + emerald backlit wave-crest SSS + shared volumetric cloud-deck sky.
  - **65,000-Blade Wind-Swept Meadow (`createPhysicalMeadow` + `createMossyBoulder`)**: Clumped 5-segment curved-normal 3D blades + traveling wind gusts + backlit translucency + Root AO + fragment-normal mossy granite boulders.
  - **4-Layer Watchmaker & Optical Instruments (`createHorologicalChronometer`, `createBourdonGauge`, `createGoniometerStage`, `createPrecisionCaliper`)**: Stepped `CAD.lathe` + coin-edge knurling + 1024–2048px paired `map/bump/roughness` PBR + real 3D applied indices/open-heart balance wheel/Breguet hands + dark AR-coated curved `SphereGeometry` sapphire domes.
  - **120+ Part Photorealistic Architecture**: Corrugated steel/ashlar stone masonry PBR, planked timber piers, recessed warm-interior windows, triangular steel lattice towers, honed grouted museum floors.
  - **Organic Flocks & Deep-Sea Medusae**: 18,000 Box-Muller Gaussian silk-veil starlings + foreground gulls; anatomical 4-clover horseshoe Fresnel gonads + 16 radial gastrovascular canals + ruffled oral curtains & 38 glowing filaments.
- **Stage 3 · Bespoke Physical GLSL Transitions & Kinetic Camera Rhythms**: Gravitational vortex `portal-out`, 1200°C molten crust `tear`, turbulent ocean-spray `sweep`, Cauchy rainbow prism `line`, paper page-roll `fold`, 8-blade brass `iris`.
- **Stage 4 · Automated 1080p Headless Visual Backtest (`scripts/verify-deck.mjs`)**: Zero-dependency Chrome CDP 0-error verification + full-scene + Beat 0 1080p PNG inspection loop.
- **Stage 5 · Offline Single-File Bundler (`scripts/bundle-offline.py`)**: swaps the pinned Three.js CDN tag for your local `npm install three@0.160.0` copy (hash-checked) and bundles the deck into a single 100% offline HTML file; it refuses to write a file that still needs the network unless you pass `--allow-cdn`. Install the skill into your agent's skills directory to use it.

See [`SKILL.md`](./SKILL.md) and [`references/methodology-and-backtest.md`](./references/methodology-and-backtest.md) for the complete operational workflow.
