# Physics, breeze and real plants: how it works now

- `src/engine/physics.js`: one Rapier world per era, `ctx.physics`; the walker is a driven 65 kg body. Loose things: `src/world/things*.js`.
- `src/world/tea-leaves.js`, `tea-leaves-wind.js`: 230 (2126) / 170 (2026) leaves as thin plates in the air. `twigs` are the points on the boughs
  where they let go: change them when a bough moves.
- `src/world/plants-lod.js`: `lod(ctx,entries)`; near and far form fade into each other by distance alone, in the shader. Far forms use the
  `plain` material (no veins): with the full one all plants together cost about a third more on the Intel GPU.
- Near forms: `plants-wood.js` (trees, bushes, twigs), `plants-herb.js` (small plants). Shadows are always those of the far form.
- Textures: `plants-maps.js` (leaves, relief), `plants-maps-bark.js`, atlas in `nature-parts.js`. `atlas().image` must stay a canvas.
- Restore point: `backup/before-physics-src`, `backup/before-physics-index.html`.

The brief the agents worked from follows; their copies in `work/` are gone.

---

# Living pass: shared brief for the five agents

What the user asked for (their words, translated): "Add a real physics engine to the environment, as true to reality as possible;
in the mountain tea house add a gentle breeze and leaves blown about by it; plants far from the person may be paper cards, but
near the person there must be real trees and real plant forms, not plain cards. Textures." Then: "swarm with mega cooking".
Read `DESIGN.md` and `docs/TEA-HOUSE.md` first (contract, coordinates, captures). This file wins where they differ.

## Where you work
You own a private full copy: `work/<you>/` (index.html + src). Edit ONLY there and ONLY the files listed for you; the lead merges
them. Never touch the top-level `src`, other copies, `backup/`, `tools/`. Capture your copy like this:
`BASE=work/tree/ python tools/shot.py tree-a "place=tea&year=2126&cam=0,4.82,20.5,10,8" tree-b "year=2126&cam=1.6,1.62,20,3,1"`
Names start with your tag and contain no dot. Extra: `time= frames= quality=.625 use= walk=x,z,seconds,run,yaw,y strip=GAP flicker=20
turn=deg/frame uitest=1 natdebug`. `GPU=low` = the user's Intel iGPU. Dev server 5326 is running: never start or stop servers, no Browser
pane, no installs, no git, no downloads, no new CDN (Rapier is already in the import map). At most two captures run at once machine-wide and
shot.py queues, so batch views in one call, ask for few, and keep each command under about a minute. Capture ONE year at a time. Files are
mostly CRLF: keep each file's line endings (edit with Python `newline=''` or the Edit tool).

## Already done by the lead (read, do not edit)
- `src/engine/physics.js`: Rapier 0.21, one world per era, `ctx.physics`. Its header documents `body`, `field`, `force`, `hit`, `layer`,
  `meets`. Floors, treads, obstacles, solids and doors are colliders already; the walker is a kinematic capsule.
- `src/engine/wind.js`: the only wind. `gust(t,x,z)` in JS, `gustAt(p)` in TSL, `windDir`.
- Plant atlas in `nature-parts.js` is now 4 x 6; cells 12..23 hold ONE leaf each (`cell.oneBanyan` .. `oneBamboo`), stem at the bottom centre
  (v=0), tip at the top (v=1), full cell height; `oneTwig` is bark. They are placeholders now; agent `tex` paints them.
  Model and map single leaves on these cells with `cellUV(id,u,v)`. Leaf outline = alpha of the cell, so a leaf is a folded, curved strip
  of 4 to 12 triangles, attached to a real twig by a stem.

## Hard rules
- The user sees flicker at once and dislikes it: nothing shimmers, pops, pulses or crawls. Compare `flicker=20` with the original (`BASE=` unset).
- An earlier complaint: leaves swayed far too much. Sway stays small and soft; keep today's amplitudes for plants on the ground.
- Another: manhole steam, splash particles from walking and harsh sound are unwanted. `src/app/audio.js` is final.
- The user plays on an Intel iGPU at `quality=.625`. Baseline there: street 52..54 ms, tea 23..26 ms median. Aim for at most +10 %.
  Measure old and new in the SAME call (`BASE=` unset is the old one), twice. On weak GPUs shorter near distances are allowed.
- Per era under 250 draws. Triangles ON SCREEN count: near geometry only within its radius. Street 2126 is already at 2.8 M: do not raise it
  by more than 5 %; tea may grow to 2.5 M. Build of one module stays under 700 ms per era; load must not grow by more than 0.7 s in all.
- Same moods and colours, same places of plants (views and paths stay open). No people, brands or new scenes.
- Compact code in the style of the neighbours, short comments that say why; delete what you replace. No GC churn in updates.
- Do not spawn further agents. Look at your pictures critically at eye level, close up and mid-distance; iterate until they are beautiful.
- Do not claim what you did not check.

## Owners
| tag | files in your copy | job |
|---|---|---|
| phys | `src/world/interact.js`, `src/world/tea-props-life.js` (loose things only), `src/world/props*.js` (loose things only), new `src/world/things*.js`, `src/app/ui-test.js`, `src/app/tea-test.js` | replace the hand-written bodies by Rapier: every loose thing |
| leaf | new `src/world/tea-leaves*.js`, `src/world/tea-air*.js` | breeze and flying leaves in the tea place |
| tree | `src/world/nature-tree.js`, `nature.js`, `tea-nature.js`, `tea-nature-parts.js`, `tea-vista*.js`, new `src/world/plants-lod.js`, new `src/world/plants-wood*.js` | real trees and bushes near, cards far, and the switch between |
| herb | `src/world/nature-plants.js`, new `src/world/plants-herb*.js` | real small plants near: ferns, shrubs, climbers, flowers, grass |
| tex | `src/world/nature-parts.js`, new `src/world/plants-maps*.js` | leaf and bark textures and materials |

## Interface between tree and herb
- herb keeps `plant(kind,v)` (today's light form, used far away) and adds `plantNear(kind,v)`: same origin, size and silhouette, but built
  from real stems and single leaves; returns `null` for kinds that need none (already real geometry). Same vertex attributes as `plant`.
  For the tea place herb also exports `frondNear(v)`; budget per near plant 300..1500 triangles.
- tree writes `lod(ctx,entries)` in `plants-lod.js`: entries `{near:geometry,far:geometry,mat,items,reach?,swap}`; it replaces `thinning` in both
  gardens and calls `plantNear` if the import has it. Swap per instance at its own distance (about 7..11 m, less on weak GPUs, with hysteresis);
  both forms never missing or doubled, and the change must be hard to notice while walking. Near plants cast shadows like today.
- Until merged, each tests alone: tree with its own trees, herb by temporarily using `plantNear` in place of `plant`.

## Report (under 300 words)
Files changed, what exists, numbers old/new (draws, triangles, Intel ms), what you looked at, known weak spots, what the lead must wire.
