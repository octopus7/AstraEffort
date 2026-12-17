# Textured cottage · max

The procedural mesh, framing, light direction and camera are unchanged. The viewer supplies the decoded atlas. All charts are fitted at runtime in `mapping.js`.

- **Oak** follows the measured arc of each timber and wraps over its bevels. Crops vary by part. A few narrow checks and light-catching cuts accent the painted grain.
- **Lime** uses continuous projections across the two halves of each gable and separate projections on the side walls. The painted flakes and cracks combine with localized ochre undercoat and raised pale edges.
- **Terracotta** follows each tile and curved ridge section. The lips unfold onto separate axes. Extra abrasion picks out the corners and scored channels.
- **Stone** uses three normal-weighted projections within each block’s bounds. Chipped edges and a little moss break up the courses.

A 3.5% inset per quadrant and capped filter footprints limit bleeding. Normalized 16-bit chart coordinates keep the extra vertex data to six bytes per vertex. One shader shares the atlas and draws the cottage and terrain together.

The supplied preview completed successfully. Both 900 × 900 views showed 209,692 triangles, one main draw call and two textures including the shadow map. The last build took 3.94 seconds, including CPU vertex occlusion.

The supplied swatches are shared, so individual motifs can recur. Peeling is painted surface detail. The original tall chimney, close rear framing and small areas of wood visible between rear tiles remain for comparison.
