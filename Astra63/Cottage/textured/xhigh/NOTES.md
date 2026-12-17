# Textured cottage · xhigh

The viewer passes the decoded `atlas` to `createCottage`. The original procedural geometry, random sequence, camera and framing are unchanged.

- Oak uses the upper-left swatch. Grain follows the measured length of each timber, including the arch and swept eaves. Each piece gets a seeded crop. Bevel wear and short splits accent the painted grain.
- Lime uses one continuous upper-right crop per wall. The shader emphasizes the exposed ochre beneath broken edges and adds isolated chips near the foot of the wall.
- Terracotta uses the lower-left swatch. The slope and folded lips of each tile share a chart. Rotation, scale and offset vary with the tile seed. Scratches and worn rims catch the light.
- Masonry uses the lower-right swatch. Three projections blend by surface normal so the mineral strokes turn over rounded corners.

One mipmapped texture serves one indexed draw. Inset sampling and bounded gradients protect quadrant borders. Vertex sky visibility is calculated at startup. Very close views can reveal repeated motifs from the four swatches, and the window glow and contact lighting remain static approximations.

Verified front and rear in Chrome with `node preview.mjs textured/xhigh`. Both renders reported 212,104 triangles, one draw call and one texture.
