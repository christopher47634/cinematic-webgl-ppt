# Storytelling, Metaphors & Beat Choreography

Distilled from the narrative architecture of *"The Last Boring Slide"* and cinematic WebGL keynotes.

---

## 1. Seven Laws of a Cinematic Code Talk

1. **One Sentence**: Write the single sentence the audience will repeat tomorrow at the top of your plan. Every scene serves it.
2. **Every Number Gets a Machine**: Never put a big stat in a rounded card when you can build a physical mechanism the viewer can count:
   - `2×` faster → two meshed gears with a `2:1` tooth ratio where the small wheel visibly turns twice per big turn.
   - `26%` share → a 26-blade turbine where 7 blades ignite.
   - `1.5×` compounding over 30 steps → 30 dominoes (`h = 0.01 * 1.5^i` m) growing from `1 cm` past `828 m` Burj Khalifa to `1.28 km`.
   - `1°` alignment error → two rays diverging by `tan(1°)`: `17.5 cm` off at `10 m`, `6,709 km` off at the Moon.
   - Accelerating calendar → 365 wall tiles physically resized by how much happens inside each day.
3. **One Idea in One Place per Scene**: If a scene carries two metaphors, split it into two scenes.
4. **Beats Transform the World, Not Bullet Lists**:
   - Beat 0 establishes the calm place and headline (`dur: 3–4s`).
   - Middle beats change scale, water level, lighting, count, or camera altitude (`dur: 4–14s`).
   - Final beat lands the takeaway and holds cleanly (this frame also becomes the Overview thumbnail!).
5. **The Boring Opener & Bookend (Use Only When Breaking Convention Is the Point)**:
   - Open on a deliberately sterile corporate slide (`Arial`, `#ffffff`, cliché agenda bullets) for 2 beats, then have the talk's UI motif smash/delete it within seconds.
   - Return to that exact corporate slide on the final scene — subtly altered (rewritten question, tilted by `1.0°`) so the frame echoes the journey.
6. **Epistemic Honesty Earns Spectacle**:
   - Cinematic visuals amplify emotional impact, so data labels must be *more* rigorous, not looser. Distinguish measured points from extrapolations (dashed lines), label illustrative models (`"One modelled run"`, `"Speculation"`), and cite sources right on stage.
7. **Corner Counter as Subtext**:
   - The bottom-right HUD index doesn't have to say `1 / 13` → `13 / 13`. It can follow Fibonacci (`1, 2, 3, 21, 34, 55, 89...`), orders of magnitude (`10^80`, `∞`), and snap back to `1` when returning to today.

---

## 2. Abstract-to-Physical Metaphor Lookup

| Abstract Concept | Physical World / Mechanism |
| :--- | :--- |
| Exponential / compounding growth | `1.5^i` dominoes (`1 cm → 1.28 km`); monument columns piercing cloud decks; resized calendar cells |
| Anchoring / legacy mental models | Paper boat tethered to the sea floor by a fixed-length chain while the sea rises |
| Recursive self-improvement | Droste frames inside frames + `2:1` meshed gears |
| Massive parallelism / agent swarms | Single pulsing node blooming via `InstancedMesh` into 30,000 lattice nodes → lit planetary night-side + live running clock |
| Knowledge / intelligence horizon | Lantern radius on dark procedural terrain → sunrise revealing mountains that were always there |
| Small initial error at huge scale | `1°` ray from a `10 m` lab bench out to the Moon and nearest star |
| Two outcomes from the same power | Same coastal bay rendered twice in GLSL with a live mouse-draggable split divider |
| Where we stand today | Callback wall stacking every scene vertically into the sky; camera rides down to the flat bottom |

---

## 3. Bilingual & CJK Typography Rules

- **Spoken Headlines**: Write what the speaker says out loud, with a period at the end (`"松手。"` / `"Let go."`), never bureaucratic labels (`"锚定效应分析"`).
- **Line Discipline**: Maximum 2 lines per headline; break at natural spoken pauses.
- **CJK Spacing**: Give Chinese display serif headlines slightly smaller pixel size (`~92%` of Latin) and looser line-height (`1.22–1.26` vs `1.08–1.12` for Latin).
- **Notes as Performance Script**: Put stage directions in parentheses inside `notes`:
  - `"（用念周报的平淡语气读完，按下一步后立刻停住不说话。）"`
