# Medium textured cottage

The viewer supplies the decoded atlas. One sRGB texture serves four materials, with UVs inset 3.8% inside each quadrant. The oak grain runs along the local length of each plank, arch and curved eave. Plaster uses wall-space projection so its peeling patches keep their shape on the tapered gables. Stone and clay use smaller, independently offset and flipped crops on each face. All variation uses the original deterministic parameters so geometry and framing remain unchanged.

The shader balances the painted colours against each part's tint and vertex occlusion in linear space. Uneven highlights follow bevels on the oak and tile edges. The exposed plaster, scratches, knots and stone veins come from the atlas. I adjusted fill and sunlight to keep the painted details legible in shadow.

The four surfaces each use one atlas sample per fragment. The original geometry batching remains in place. Both renders passed visual inspection at 28 calls and 272,288 triangles. The two reported textures are the atlas and shadow map.

Peeling is painted colour detail with no displacement. Individual face crops can change across bevels, and some motifs recur on close inspection. Very long beams spread one crop over their length to avoid seams.
