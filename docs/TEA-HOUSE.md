# 山城茶屋 — module contract

Second place of the project, `?place=tea`. Read `DESIGN.md` first (kit, `ctx`, performance rules, captures); this file says
what differs. Spec in Chinese: `docs/superpowers/specs/2026-12-28-tea-house-design.md`.
**All coordinates are in `src/world/tea-plan.js`. Import them, never retype them.** `src/world/tea-ground.js` (lead) holds
every floor, wall and rock one walks on or bumps into. What you draw must match it: `grey=1` draws its massing in grey.

## The place
A steep hillside in northern Taiwan's mining country, invented. It climbs towards -Z; valley, sea and the 2126 sunrise are at +Z.
Foot (y 0) → flight one → lane (3.2) → dark passage under the house → flight two → forecourt (6.4) → flight three → lookout (9.6).
The tea house 候雨茶屋 has a charcoal room (3.2), a tea room (6.4) and a bridge room spanning the passage with one big window.
- **now, 2026, 21:40:** drizzle and thick drifting fog, near-black hillside, one large warm window glowing in the fog, a few
  uneven lanterns, wet stone. Intimate, quiet, slightly lonely, cinematic. Darkness is welcome, but the way must be readable.
- **later, 2126, 06:10:** after a landslide. Low golden sun from the valley, cloud sea below, felt and rafters mostly gone, stone
  walls standing, a waterfall over the middle of flight two staining rock ochre, tree ferns through the roof. Luminous, hopeful.
- **Real sources of character:** herringbone "horsetail stone" retaining walls (long stones laid slanting, interlocked, dry); black
  tar-felt roofs patched and re-tarred, weighted with old mine rails; tie-down chains; lanes along the contour crossed by one
  steep stair; low dark passages under houses; timber doors and window frames; silvergrass, tree ferns, wall ferns, moss.
- **Never:** a stair street hung with rows of red lanterns, Japanese signage or tiled castle roofs, bathhouse, spirits, masks,
  or anything that recalls an animated film. At most 9 lanterns. No real shop, brand or place name.

## What differs from the street
- No planar mirror, no flood sheet, no train. Wet flat stone gets puddles and rain rings by itself wherever `openSky` is open
  (needs `ctx.solid` roofs). 2126 moss and streaks are automatic in the shared material, on every paint finish.
- Light volume: x -14..14, y -1..17, z -20..38. Lamps and occluders work only inside it. Terrain occluders are already registered.
- `ctx.wall(x0,y0,z0,x1,y1,z1)` obstacle + occluder. `ctx.obstacles.push([x0,z0,x1,z1,y0,y1])` obstacle only (always give y0,y1).
  `ctx.solid(cx,cy,cz,sx,sy,sz)` occluder only. `ctx.floor(...)` exists, but floors belong to the lead.
- `ctx.use({id,x,y,z,r,reach,label,act,when})` makes a thing usable (E, click, tap). `label` is a short Chinese verb phrase or a
  function returning one or null. `act()` must tolerate being called at any moment. English: `import {translate} from
  '../app/ui.js'` and call `translate({'點燈籠':'Light the lantern'})`.
- `src/deeds.js`: `deeds.set(key)` in 2026; in 2126 build both variants, choose with `deeds.has(key)` and switch in `deeds.on`.
  Keys: `window`, `tea`, `lantern0`..`lantern2`, `cat`. Both eras are built at load, so 2126 objects that depend on a deed must be
  separate `userData.dynamic` meshes toggled by `visible`, never baked.
- `shared` is common to both eras: `shared.doors.{front,coal,window}.open` 0..1 (2026), `shared.windowOpen` 0..1,
  `shared.walker` {x,y,z,vx,vz,speed} (feet), `shared.audio?.use(kind,{x,y,z,on})`.
- Sound kinds: `door` {on}, `window` {on}, `kettle`, `pour`, `cup`, `match`, `bell`, `purr`, `knock`, `flock`.
- `clearing` (uniform in `src/engine/shared.js`, 0 fog .. 1 clear): set by the bell for about 15 s, read by fog and valley.
- Moving kit meshes lose their procedural finish; give them a `label()` texture or a TSL material if seen close.
- The sun shadow is redrawn only when the walker moves on. After moving a big shadow caster in 2126:
  `ctx.scene.userData.sun.shadow.needsUpdate=true` (not every frame for long).
- No spray particles from footsteps. Moving water and mist must not flicker or crawl: animate slowly, avoid sub-pixel detail, fade
  noise with distance, prefer smooth noise to hard thresholds. The user is sensitive to flicker.
- Budget for each era, all modules together: < 250 draws, < 2.5 M triangles. Yours is in your assignment. Build < 600 ms per era.

## Captures
Server runs on 5326; never start or stop it. Batch views in one call:
`python tools/shot.py hs-a "place=tea&year=2026&only=tea-ground,tea-house&cam=0,8.02,12.2,180,-5" hs-b "place=tea&year=2126&cam=..."`
cam = x,y,z,yaw°,pitch° (yaw 0 looks to -Z uphill, 180 to the valley, 90 to -X). Eye = floor + 1.62. `time=` seconds, `age=0.5` mid
crossing, `frames=`, `use=door-front,window` uses things first (one second each), `deeds=tea,cat` for 2126 variants,
`walk=x,z,seconds,run,yaw°,y`, `flicker=20` heat map and numbers, `GPU=low SIZE=609,769 DPR=1.5` for the user's own setup.
At most two captures run at once on this machine, shared by everybody: ask for the views you need, not dozens. Prefix names with your tag.
Look at the pictures (Read `shots/NAME.jpg`) and iterate until they are beautiful at eye level. Good views:
foot `.3,1.62,32.4,2,9` · lane `0,4.82,20.5,10,8` · passage `0,4.82,14.3,0,8` · forecourt `-3,8.02,-1,195,0` · tea room `5,8.02,7,150,0` ·
bridge room `-.2,8.02,12.2,180,-5` · charcoal `4,4.82,14,60,0` · lookout `0,11.22,-14,180,-4` · flight two `0,4.82,10.6,0,12`.

## Rules
Touch only your own files (you may add files with your prefix). Shared files belong to the lead: report needs, do not edit. No git, no
installs, no downloads, no network except the existing CDN import map. Do not use the Browser pane. Others work at the same time: if the
full scene breaks in somebody else's file, capture with `only=` and mention it. Compact, readable code in the style of the existing modules.
Report at the end (under 350 words): what exists, exports, draws/triangles per era, what you checked and saw, known weak spots, requests.
