# Cottage · ultra · textured

The viewer passes the decoded 1254 × 1254 atlas to `createCottage`. The four finishes share a single sRGB texture. Camera, lighting, procedural shapes and the geometry random sequence are unchanged.

- Oak uses the top-left grain along the length of each board before bending. The keystone grain runs vertically. The stock coordinates also follow the curved eaves and door arch.
- Lime uses one continuous crop of the upper-right quadrant per wall, with transitions behind the corner posts. Exposed warm plaster and thin bright edges collect near the foundation and trim.
- Terracotta and masonry use the lower-left and lower-right quadrants. Individual tiles and stones receive deterministic crop sizes, offsets and flips. The three local projections blend over the bevels. Printed brushwork is reinforced with tapered wood splits, light catches on chipped edges and moss near the soil.

A 4.8% inset inside each quadrant and bounded filter gradients keep mip samples away from neighboring materials. The shader estimates shallow relief from the filtered pigment. It uses no extra normal map and does not displace the silhouette. At close zoom, detail is limited by the 627 × 627 source regions and individual brush marks can recur.

Ran `node preview.mjs textured/ultra` and inspected both 900 × 900 views. The final render reported 9 draw calls, 372,572 triangles and 2 textures including the shadow map. The PNG previews are review images and are never used by the model.
