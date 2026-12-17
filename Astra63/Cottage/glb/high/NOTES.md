# Cottage · high

Run build.py from this folder with Blender 4.5 in background mode, factory startup and two threads. From the Cottage directory, run `node preview.mjs glb/high` for the two web views.

- Oak grain follows the lengths of bowed posts, rafters and door arch. Wall grids expose chipped whitewash. Clay shingles have offset UV crops and rolled lips. Irregular stones use separate top and side projections. Tinted light pigment also supplies grass, soil, metal and window detail.
- Uneven chamfers, tapered paint flecks, staggered stonework and a worn approach add age. A 24-ray vertex visibility bake gives warm contact shadows. Four opaque emissive panes suggest a lit interior.
- One mesh, seven material draws, 48,805 triangles, 6,428,724 bytes. The four building surfaces, iron, brass and glass share one embedded PNG and sampler. The original atlas matches the embedded bytes. No external files, compression extensions, lights or cameras.
- Blender mesh validation passed. Both supplied viewer angles rendered and were inspected. Binary checks covered position, normal and UV data, unit normals, UV bounds and texture references.
- This is a static exterior. The rear is inferred from the front. The door stays closed and glass does not cast light. Joints overlap by design. The supplied orthographic view shows more rooftop than the reference illustration.
