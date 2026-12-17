# Cottage · xhigh

Run `build.py` from this directory in Blender 4.5 with `--background --factory-startup -t 2 --python-exit-code 1 --python build.py`. The seeded script builds the exterior from custom mesh sections and writes `cottage.glb`. Run `node preview.mjs glb/xhigh` in the Cottage directory for the two supplied views.

- Oak U follows the grain along each post, board, arch and curled fascia. Whitewash spans each wall, fired clay follows the curved courses and ridge, and stone uses local side and top projections. Randomized crops stay inside inset atlas quadrants. The original PNG is embedded once, byte-for-byte.
- The atlas supplies peeling plaster, knots and mineral streaks. Rolled bevels, small chips, tapered wear marks and uneven masonry catch the light. Short-range ray occlusion and warm spill at the window are baked into vertex colors.
- One indexed mesh uses four atlas materials plus hardware, glass and grass. The supplied web viewer drew 51,876 triangles in 7 calls in both views. I checked front, reverse, overhead oblique and low views. UV quadrant, finite attribute, unit normal and zero-area triangle checks passed. The 5,971,028-byte GLB uses no external files or compression extensions.
- This is a static exterior. The door is closed, the chimney has a shallow flue and the glowing panes use emission without a light source. The rear and hidden side continue the construction inferred from the one reference. The fixed reverse camera leaves little clearance above the far ridge.
