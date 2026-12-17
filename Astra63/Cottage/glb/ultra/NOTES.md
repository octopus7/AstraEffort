# Bramble End

Run `build.py` with the Blender 4.5 background command in GLB.md. The seeded build uses only Blender and the supplied `atlas.png`. Its front faces Blender −Y and glTF +Z.

The four textured PBR materials share one embedded copy of the unmodified PNG. Timber follows the top-left grain around the door arch and swept eaves. Projected ivory wall panels use the top right. Each tile and curved ridge section has a bottom-left chart, and the mason's blocks wrap the bottom-right stone around their sides with separate end projections. The ground and blades use tinted plaster detail. UV charts intentionally reuse atlas areas.

Raised whitewash flakes, worn arrises, tool cuts, irregular shingle lips and flared posts give the silhouette and finish some age. Vertex colours carry contact shading from short hemisphere rays. Brass, iron and emissive glazing use three additional materials.

The supplied viewer rendered both views at **59,364 triangles and 7 draw calls**. One static mesh occupies 7,549,256 bytes as a self-contained GLB. Binary checks found unit normals, nonzero triangle and UV areas, and a byte-identical embedded PNG. The cottage is an exterior with a fixed door and opaque glowing panes. The unseen walls follow the front's construction. The viewer supplies all scene lighting.
