# Bent oak cottage · max

`build.py` makes the exterior from scratch in Blender 4.5. The GLB faces +Z with Y up. Both 900 px views come from the supplied Three.js preview.

## Surfaces

The original PNG is embedded once, byte for byte. UVs stay inside the four painted squares with a gutter. Upper-left oak follows the length of each beam, arch, jamb and board. Upper-right limewash spans each elevation, with different crops and orientations for the peeling edges. Lower-left clay wraps the roof courses and ridge covers. Lower-right stone uses local projections on individually cut blocks. Glass, foliage and earth tint the pale plaster pigment. Iron and brass use separate metallic finishes.

The roof has 52 overlapping tiles and six raised ridge collars. Tapered streaks pick out exposed wood fibres, fired edges and stone chips. Vertex colour carries local tint and short-range occlusion from 24 rays per point. The window has four emissive panes.

## Checks and limits

Two Blender 4.5.12 builds produced identical GLBs of 6,535,584 bytes. The supplied viewer reported 63,158 triangles and nine draw calls from either side. The file contains one indexed mesh grouped by material, one PNG and one texture descriptor. Inspection of exported indices, normals and UVs found no collapsed triangles or UV faces. There are no external dependencies, lights, cameras or compression extensions.

The unseen elevations are an interpretation of the reference, with exposed rear braces and uninterrupted plaster walls. This is a static exterior. The door is fixed and the glowing glass casts no light. Thin overlapping wear marks and two-sided leaves can soften at distance.
