# 雨夜騎樓 — design contract

A first-person walk along one Taiwanese old street, in two eras joined by a time-crossing effect.
Benchmark for quality: norio/tokyo-platform (MIT). This is an original scene, not a reskin: no Kōenji
content, no copied assets. Read-only reference checkout for technique:
https://github.com/norio/tokyo-platform (if a function is adapted
closely, say so in your report so it can be credited).

**now (2026):** 21:40, steady rain, dense warm/pink/cyan sign light, wet asphalt reflections, lit shops,
steam from food stalls, an MRT train crossing the viaduct. Mood: cosy, humid, lived-in, cinematic.
**later (2126):** early morning, clear low sun raking through mist from azimuth of `sun` below; the same
street abandoned, flooded ankle-deep, swallowed by banyan roots, ferns and grass. Quiet, luminous, hopeful.

## Approach
Chosen: hand-written ES modules + Three.js r187 WebGPU/TSL from a CDN, everything procedural, no build step
(no Node on this machine). Rejected: forking the original (a reskin, needs Node and 130 MB of assets);
WebGL (weaker post effects).

## Space (metres, Y up) — constants in `src/kit.js`
- Street along Z, z -45..45. Asphalt x -4..4 at y 0. Arcades (騎樓) x 4..7.5 each side, floor y .15.
- Lots are 5 m deep along Z: 18 per side, lot i spans z = -45+5i .. -40+5i. Columns at |x| 4.3 on every lot
  boundary, .45 m square. Arcade ceiling underside y 3.5. Shopfront plane |x| = 7.5. Shop interiors |x| 7.5..10.5.
  Upper floors' facade is flush at |x| = 4, from y 3.5 up; 3–6 storeys of ~3.1 m.
- Viaduct: crosses along X, centred z -52, deck underside y 7.5, deck top y 8.8, 9 m wide, piers at |x| 9.
  Beyond it: a cross road, hazy city blocks. Temple forecourt/gate (廟): centred x 0, z 50..62, facing -Z.
- Walkable: |x| < 7.15, |z| < 46. Start (1.6, 20) looking towards -Z. Eye height 1.62.
- Keep a clear path at least 1.1 m wide along each arcade and most of the road.
- later: water surface at y .22 (over road and arcade floors; the walker wades).
- later sun direction (towards sun): normalize(-.1,.42,-.9). It shines down the street over the viaduct.

## Module contract
World modules export `async build(ctx)`, called once per era (`ctx.now` / `ctx.later`). Same seeds in both
eras so that objects line up through the crossing; in `later`, damage, tilt, drop or omit them, and turn signs off.
ctx: `root` (add static kit meshes; they are baked and merged), `scene` (add dynamic/custom objects),
`lamp(x,y,z,color,power,{dir:[x,y,z],size:[w,h],range})` registers a light for the baked light volume (power 1 ≈
one bright shop sign; every glowing thing that should light its surroundings needs one), `solid(cx,cy,cz,sx,sy,sz)`
light occluder, `block(cx,cz,sx,sz)` walking obstacle, `update((time,dt)=>{})`, `shared` ({time,age,trainX}).
- Static opaque geometry: kit helpers with `paint`/`label`/`glass` materials ONLY. They merge into few draws.
  Do not texture-load, do not create other materials for static things. Labels: total canvas area per module per era ≤ 12 MP.
- Moving or custom-shaded things: mesh with a `MeshStandardNodeMaterial`/`MeshBasicNodeMaterial` in TSL added to
  `ctx.scene`; set `userData.dynamic=true` on kit meshes that move. Use InstancedMesh for repetition.
- Transparent or foliage materials must set `castShadow` deliberately. Emissive HDR is fine (bloom exists).
- Tag: `mesh.userData.noReflect=true` to skip the planar reflection pass (rain, tiny clutter).
- Scene budget for all modules together: < 250 draws, < 2.5 M triangles per era, 60 fps on an RTX 5060 laptop,
  usable on an Intel iGPU. Load < 12 s. CPU boot of one module < 700 ms per era. No GC churn in updates.
- Fictional brands and names only, no real companies, no real people. Text in Traditional Chinese, checked for typos.
- Import `three/webgpu`, `three/tsl`, `three/addons/...` only. Never add another CDN or download files.

## Ownership (touch only your files; you may add files prefixed with your module name)
| Agent | Files |
|---|---|
| engine | `src/engine/*` materials, atlas, light volume, sky, planar wet reflections/water, shadows, AO, bloom, TAA, grading, time front |
| buildings | `src/world/buildings*.js` road, arcades, facades, balconies, iron window grilles, roof sheds, water towers, viaduct structure, temple gate, far city, and their 2126 ruin |
| shops | `src/world/shops*.js` shopfronts, interiors, signs, neon, lightboxes, posters, shutters, claw machines |
| props | `src/world/props*.js` scooters, bikes, food stall, stools, vending, AC units, poles, cables, umbrellas, plants, bins, cat, and their 2126 state |
| nature | `src/world/nature*.js` 2126 banyans, aerial roots, vines, ferns, grass, lilies, fish, birds, petals (now: only street trees/planters) |
| atmosphere | `src/world/atmosphere*.js`, `src/world/transit*.js`, `src/app/audio.js` rain, splashes, drips, steam, mist, MRT train, all procedural sound |
| app | `src/app/ui*`, `src/app/player.js`, `index.html`, touch, HUD, stats, photo mode |
Shared files (`kit.js`, `main.js`, `tools/`, this file) belong to the lead: report needed changes, do not edit.

## Verifying
Server already runs at 127.0.0.1:5326; never start or stop servers. Capture (always batch views in one call,
they run in parallel under a machine-wide limit of two):
`python tools/shot.py mod-a "only=mod&year=2026&cam=1.6,1.62,20,3,1" mod-b "only=mod,buildings&year=2126&cam=..."`
cam = x,y,z,yaw°,pitch° (yaw 0 looks to -Z, 90 to -X). Extra: `time=`, `age=0.5` (mid crossing), `frames=`.
Prefix capture names with your module. It prints errors and timings; Read `shots/NAME.jpg` to look at it.
Omit `only` for the full scene. Others are editing at the same time: if the full scene breaks in a file that is not
yours, fall back to `only=` and mention it. Look at your pictures critically, compare to the benchmark, iterate until
it is genuinely beautiful at eye level. Do not use the Browser pane, install anything, or use git.
