# Pure-Function Three.js Scene Recipes

Every recipe obeys `update(s)` purity: given `(s.beat, s.p, s.t)`, it computes exact transforms without mutating cumulative velocity/position state.

---

## Recipe 1: Crossing 5 Orders of Magnitude (`#dominoes` Log-Space Rig)

When objects grow exponentially (`h_i = h0 * r^i`), linear camera lerping fails (99% of travel happens in the first instant, and fixed `near/far` planes cause severe Z-fighting).

```js
// Inside update(s):
const rawK = s.k(1, 0.2, 12.0, Ease.io3);
const head = rawK * (N - 1);
const i0 = Math.floor(head), i1 = Math.min(N - 1, i0 + 1), f = head - i0;

const focusX = lerp(items[i0].x, items[i1].x, f);
const focusH = logLerp(items[i0].h, items[i1].h, f); // exp(lerp(log(h0), log(h1), f))
const dist = focusH * 3.4;

// Dynamically scale clip planes with camera distance!
camera.near = Math.max(0.002, dist * 0.015);
camera.far = Math.max(80, dist * 14.0);
camera.updateProjectionMatrix();

camera.position.set(focusX - dist * 0.35, focusH * 0.62, dist);
camera.lookAt(focusX + focusH * 0.15, focusH * 0.45, 0);
```

---

## Recipe 2: World-Pinned 3D → 2D Stage Callouts (`ctx.pin3D`)

Keep data labels razor-sharp in HTML while anchoring them to exact 3D geometry points inside the 1920×1080 stage:

```js
// In create(ctx):
dom.innerHTML = `<div class="st-pin ink-light" id="my-pin">40 hours</div>`;
const pinEl = dom.querySelector("#my-pin");

// In update(s):
ctx.pin3D(pinEl, new THREE.Vector3(barX, barHeight + 0.6, 0), camera);
```

---

## Recipe 3: `InstancedMesh` Morph (1 Node → Lattice → Rotating Globe)

Render thousands of elements in a single draw call and morph smoothly between two precomputed `Float32Array` layouts:

```js
const activeN = s.beat === 0 ? 1 : Math.floor(1 + (COUNT - 1) * Ease.in3(s.k(1, 0, 4.0, Ease.out4)));
const kMorph = s.k(2, 0, 4.5, Ease.io3);

for (let i = 0; i < COUNT; i++) {
  if (i >= activeN) {
    dummy.scale.setScalar(0.0001);
    dummy.position.set(0, 0, 999);
  } else {
    dummy.position.set(
      lerp(layoutA[i * 3],     layoutB[i * 3],     kMorph),
      lerp(layoutA[i * 3 + 1], layoutB[i * 3 + 1], kMorph),
      lerp(layoutA[i * 3 + 2], layoutB[i * 3 + 2], kMorph)
    );
    dummy.scale.setScalar(1);
  }
  dummy.updateMatrix();
  instMesh.setMatrixAt(i, dummy.matrix);
}
instMesh.instanceMatrix.needsUpdate = true;
```

---

## Recipe 4: Interactive Draggable Two-Worlds Shader (`s.splitX`)

When a scene's `id` is `"futures"` (or enabled on split handle), `s.splitX` (`0.08..0.92`) tracks the user's live mouse/touch drag across the viewport:

```glsl
bool isLeft = vUv.x < uSplit;
vec3 col = isLeft ? renderWorldA(vUv) : renderWorldB(vUv);
gl_FragColor = vec4(col, 1.0);
```

---

## Recipe 5: Baked Canvas Texture Atlas for Crisp 3D Numbers

Avoid loading external font geometry in Three.js; stamp crisp 2D canvas textures in `create(ctx)`:

```js
const cv = document.createElement("canvas");
cv.width = 256; cv.height = 512;
const c = cv.getContext("2d");
c.fillStyle = "#f7f2e8"; c.fillRect(0, 0, 256, 512);
c.fillStyle = "#2a221a"; c.font = "600 96px Georgia, serif";
c.textAlign = "center"; c.textBaseline = "middle";
c.fillText(String(num), 128, 148);
const tex = new THREE.CanvasTexture(cv);
tex.colorSpace = THREE.SRGBColorSpace;
```

---

## Recipe 6: Physical 3D Gerstner Ocean + Volumetric Storm/Sunset Sky (`ctx.createPhysicalOcean`)

Drop-in native-3D ocean that depth-tests cleanly against lighthouses, ships, piers, and rocky coastlines inside `samples: 4` MSAA scenes:

```js
// In create(ctx): ensure camera.far >= 320 and omit scene.fog!
const sunVec = new THREE.Vector3(0.26, 0.088, -0.962).normalize();
const oceanSys = ctx.createPhysicalOcean({
  seaLevel: -3.8,
  sunDir: sunVec,
  waveAmp: 1.52,       // 3D swell amplitude multiplier
  goldenMix: 0.82,     // 0 = moody North-Atlantic storm, 1 = golden break
  shoreCenter: new THREE.Vector2(-7.8, -8.5),
  shoreRadius: 3.35    // adds surging shoreline surf lace around coastal rock/island
});
scene.add(oceanSys.skyMesh, oceanSys.mesh);

// In update(s):
oceanSys.update(s.t, camera.position, sunVec);
```

---

## Recipe 7: 65,000-Blade Wind-Swept 3D Grass Meadow + Mossy Boulders (`ctx.createPhysicalMeadow`)

```js
// Place displaced mossy granite boulders first so grass skips rock interiors:
const boulders = [[2.35, 3.15, 0.68, 11], [3.65, 1.85, 0.82, 17]];
boulders.forEach(([bx, bz, br, seed]) => {
  const rock = ctx.createMossyBoulder(br, seed, sunVec);
  rock.position.set(bx, terrainHeight(bx, bz) + br * 0.18, bz);
  scene.add(rock);
});

const meadowSys = ctx.createPhysicalMeadow({
  count: 65000,
  radius: 5.55,
  tufts: 290,
  heightFn: terrainHeight,
  validFn: (x, z) => terrainHeight(x, z) > 0.05 &&
    boulders.every(([bx, bz, br]) => Math.hypot(x - bx, z - bz) > br * 0.72),
  sunDir: sunVec,
  bladeHeightMin: 0.18,
  bladeHeightMax: 0.56,
  bladeWidth: 0.020
});
scene.add(meadowSys.mesh);

// In update(s):
meadowSys.update(s.t, camera.position, sunVec);
```
