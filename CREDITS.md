# Credits

- Inspired by, and technically indebted to, [norio/tokyo-platform](https://github.com/norio/tokyo-platform)
  (MIT, Copyright (c) 2026 norio). The scene, models, artwork, text and sound here are original. Techniques studied
  there include ambient-cube light sampling, node-material structure, TAA, the depth-aware time front, painted leaf cards with forward scattering,
  and the modelling-helper style. Its licence notice is reproduced in LICENSE because some rendering code follows it:
  - `src/engine/material.js`: structure of the node material
  - `src/engine/post.js`: structure of the temporal anti-aliasing, idea of the time front that uses depth
  - `src/engine/shared.js`: sampling of the ambient-cube light volume
  - `src/world/nature-parts.js`: painted leaf cards with forward scattering
  - `src/kit.js`: style of the modelling helpers

  This is an independent work; norio is not involved in it and does not endorse it. Thank you for sharing the original.
- [Three.js](https://threejs.org/) r187 (MIT), loaded from jsDelivr.
- [Rapier](https://rapier.rs/) 0.21 (Apache-2.0), the physics engine, loaded from jsDelivr.
- The idea of upscaling along edges and sharpening in one pass (`src/engine/post-upscale.js`) comes from
  [AMD FidelityFX Super Resolution 1](https://gpuopen.com/fidelityfx-superresolution/) (MIT); the code here was written anew.
- Fonts are the viewer's own system fonts. All shops, brands, addresses and phone numbers are fictional.
