# Blue Enamel Mech Refinement Process

[한국어](IMPROVEMENTS.md) · [日本語](IMPROVEMENTS.ja.md)

![First reference showing the full mech with the blue metal hatch closed and a close-up of the shoulder](References/BlueEnamelMech_Reference.png)

*First reference. The blue metal hatch, asymmetric shoulders and shins, three-lens sensor head, and broad feet set the design direction.*

![Second reference showing the full mech with the glass cockpit and a close-up of the shoulder](References/BlueEnamelMech_GlassCockpit.png)

*Second reference. The transparent canopy retains the exterior silhouette and reveals the seat, tan harness, and lower instrument panel.*

## 1. Establishing the joints and proportions in the first mesh

![Full-body Blender render of the original blockout](Renders/Blockout_Front.png)

The first mesh established the scale and pivots of the head, torso, pelvis, and limbs. The hydraulic barrels and rods track the endpoints mounted on separate links. The canopy, blue shin guard, and two blocks at the front of each foot helped establish the front three-quarter silhouette. The forearms and thighs began as long links, and the shoulder guard as a simple curved shell. [Original blockout file](BlueEnamelMech_Blockout.blend)

## 2. Setting the modeling standard with one blue shoulder

![Shoulder-only refinement with the reference close-up on the left and the Blender clay render on the right](Renders/English/Shoulder_Comparison.png)

The first refinement used four landmarks from the shoulder close-up. We matched the three bolts, the scalloped edge around the bearing, the cylindrical joint beneath the guard, and the piston angling down the arm. We used sections at different depths to give the curved shell thickness, then modeled the rolled-under tip and its mounting features. Beneath the guard, we built the split cast housing, concentric bearing rings, slotted outer link, hollow cylinder, polished rod, and oil hose as separate parts. The clay render shows the clearance between the guard’s lip and the housing. [Shoulder refinement file](BlueEnamelMech_Shoulder.blend)

## 3. Building up the eight assemblies

![Three assembly stages from left to right, starting with the head, arms, feet, and lower legs, then adding the cockpit interior and outer core, and finally the canopy and upper legs](Renders/English/Assembly_Progression.png)

From left to right, the first stage refines the head, arms, feet, and lower legs. The second adds the cockpit interior and outer core. The third adds the canopy and upper legs. All three use the feet from before the final proportion adjustment.

| Area | Design changes |
| --- | --- |
| Sensor head | The three lenses sit under a hood. A roof flange, rotating spindle, and lens-retaining rings show where the optics mount to the chassis. |
| Arms and grippers | A circular housing defines the exposed shoulder, and openings in the forearm castings reveal the pistons. Gear covers, pins, and gripping pads are separate parts. |
| Feet and ankles | Splayed toe shoes, a central toe block, open heels, and ankle forks add volume close to the floor. Tread grooves and upturned toe tips define the contact profile. |
| Knees and lower legs | Bushings and forks surround the joint pins. One shin carries a convex blue guard and the other carries an access cover. Hoses connect the joints. |
| Cockpit interior | Separate seat-back pads, headrest, harness and buckles, side sticks, lower console, and overhead lights keep the pilot’s station legible through the closed canopy. |
| Outer core | The torso casting and waist rotation drive were refined. The rear is a design interpretation, with radiator fins, a guarded fan, pressure vessels, and plumbing arranged as a service module. |
| Glass canopy | The 14 mm pane seats between a painted retainer and rubber gasket. The top hinge lets the canopy swing open, and two lower latches hold it closed. |
| Hips and upper legs | Rotary housings, open-web forged links, knee-end forks, and rod mounts make the load path visible. |

Three GPT-6.2-Astra workers at `max` reasoning effort took turns refining the eight areas. They used the same blockout pivots and the refined blue shoulder as shared references before integrating the parts into one scene.

### Keeping the cockpit readable with the canopy closed

![The original closed cockpit, the refined closed cockpit, and the refined cockpit opened to 65 degrees, all from the same camera](Renders/English/Cockpit_Stages.png)

We developed the initial seat and flat instrument panel into a cockpit with a deeper seat back, a more defined harness, and detailed side controls. The center panel shows how much of the cockpit remains visible through the glass, including its reflections and thickness. The last panel shows the seat, buckles, and console directly with the canopy lifted. We checked six angles from closed to 65° open. There were no rigid intersections between the canopy and the fixed parts included in the check. The rubber seal made contact at several sampled angles.

## 4. Refining the enamel and exposed metal

![Original procedural finish and final image-based PBR finish on the same shoulder geometry under the same camera and lighting](Renders/English/Finish_Stages.png)

Generated textures added color variation and fine relief to the initial procedural finish. The finished shoulder shows blue enamel, bright steel exposed where the paint has chipped, and rough iron oxide. Editable 4K masks control the enamel and oxidation. White in `COVERAGE` retains the enamel, and black exposes the substrate. In exposed areas, white in `OXIDE` selects iron oxide and black selects steel. Paint wear follows each part’s surface, and the polished piston rods carry machining marks along their axes.

![Six generated source images showing blue enamel, cast steel, iron oxide, honed steel, abrasion, and enamel flaking](Renders/English/Material_Sources.png)

We used six generated images as material inputs and for baking wear, then packed them into the final `.blend`. The swatches show enamel, cast steel, iron oxide, honed steel, and two wear maps.

## 5. Widening the feet after the full-body review

![Matched close-ups of the first detailed foot and the final foot after adjusting its proportions](Renders/English/Foot_Stages.png)

The first detailed feet looked small relative to the ankles and lower legs. To bring back the broad, low profile of the reference, we increased each foot’s maximum width and front-to-back length from **0.866 × 1.273 m to 1.116 × 1.559 m**. The width grew 28.9% and the length 22.5%. The toe shoes peak at 348 mm. In the rest pose, the six contact pads sit at Z = 0, and the ankle fork has 4.96 mm of radial axle clearance. At five angles within ±15°, we checked the foot meshes other than the fork against the lower leg and the knee and ankle hydraulic assemblies on the same side. The check found no surface intersections. Both panels use identical materials, lighting, and orthographic camera settings. The first detailed foot is on the left, and the resized foot is on the right.

## 6. Comparing the final model with the reference

![The full-body reference beside the final Blender render, reframed to match its composition](Renders/English/Refined_Comparison.png)

We adjusted the three-quarter camera angle and framing to bring the final render closer to the reference. The blue shoulder and opposite shin, three-lens head, tan harness behind the glass, and wider toe shoes can be compared side by side. The reference has denser fine scratches on the metal. In the final render, the canopy looks relatively larger and the blue shin guard shorter, and the tonal difference between exposed steel and iron oxide is stronger. The rear view shows the reconstructed cooling system and drivetrain. [Final rear render](Renders/Refined_Rear.png)

![Original shoulder close-up, final Blender clay render, and final Blender PBR render](Renders/English/Refined_Shoulder_Comparison.png)

The center panel shows the shell and joint geometry, and the right panel shows the paint and metal finishes. Geometry, UVs, and parent relationships matched for all 64 objects in the shoulder collection when checked against the integrated file.

![Final Blender renders of the head, arm, foot, lower leg, cockpit interior, rear core, canopy, and upper leg](Renders/English/Refined_Details.png)

![Clay renders from a common camera showing the blockout, shoulder refinement, and integrated eight assemblies from left to right](Renders/English/Structure_Stages.png)

The common three-quarter view shows how the shell gained depth at the shoulder before the forearm openings, thigh forks, and broad feet were integrated. [Final assembly file](BlueEnamelMech_Refined.blend)

## Verification scope

- The mech had 464 meshes with `Projection` UVs at blockout, 490 after the shoulder refinement, and 970 in the final assembly. The final height is 5.048 m, and the meshes contain 535,468 triangles.
- The final `Projection` UV layout uses 18 UDIM tiles at 4K. The check found no overlapping or collapsed UV triangles. The tile borders have roughly 8 px of clearance and the islands roughly 16 px between them. Island scale varies by part and visibility.
- We tested all 10 hydraulic actuators in the rest pose and in two poses with the joints rotated in opposite directions. The maximum axial deviation was 0.00087 mm, the minimum rod engagement was 149 mm, and the minimum barrel radial clearance was 7.00 mm. The tests covered joint geometry at the sampled poses. Gait and load were outside the scope. [Saved model validation results](Refinement_Validation.json)

## 7. Refining the armor and sensor optics

We revisited both references using `BlueEnamelMech_Refined.blend` as the starting point. We addressed missing armor parts, the pressed and chipped surface normals, image projection on the head edge, and the three optical cameras as separate tasks before integrating them into a new file. GPT-6.2-Astra workers at `max` handled individual modeling assignments. GPT-6.2-Sol at `xhigh` documented this follow-up. [Armor and optics Blender file](BlueEnamelMech_ArmorDetail.blend)

### Adding missing armor parts and refining the bends

![Shoulder, shin, and toe each shown in the reference, the earlier render, and the revised render](Renders/ArmorDetail/Armor_Comparison.png)

*From top to bottom, the shoulder, shin, and toe. Each row shows the original reference, the previous Blender render, and the revised Blender render from left to right.*

The shoulder gained a folded inboard retaining flange and a corrugated sleeve around its return hose. A steel crosspiece sits just behind the upper blue canopy rail. The shin guard has a more pronounced crown, with captive pins and a through-slot on its inboard return. A blue wear strip wraps around the right outboard toe casting, with polished metal visible on its narrow upper fold. The forming angles of the shoulder flange, shin guard, toe strip, and head lap joint can be adjusted through Blender’s Bend modifiers.

### Using normals for press marks and chipped paint edges

![The same shoulder surface under the same lighting with the armor normal map off and on](Renders/ArmorDetail/Normal_Comparison.png)

*Normal map off on the left and on at the right. Matching geometry, lighting, and a single-color material show the shallow press marks and the relief along the chipped paint.*

We baked the forming marks and 0.31 mm paint-edge step on the shoulder, shin, canopy frame, and toe into 4K tangent-space normal maps on the existing `Projection` UVs. Enamel, steel, and iron oxide share the normals so the surface relief continues across material boundaries. Separate masks keep paint coverage and oxidation editable.

### Projecting wear onto the head edge from one generated image

![Sensor head shown in the reference, the earlier Blender render, and the revised Blender render](Renders/ArmorDetail/Head_Comparison.png)

*Left to right, the original reference, the previous Blender render, and the revised Blender render. Compare the low projecting hood and the proportions of the three circular openings.*

The reference shows a worn front edge on the hood and narrow metal rims around the three openings. The model adds a transverse lap joint and flush fasteners to the hood. An auxiliary UV layer projects a single generated photographic texture across the front lip and both corners without tiling. The image directly drives exposed-steel roughness. We baked the chip boundaries to the `Projection` UVs at 4K as paint, exposed steel, and iron oxide masks, plus a normal map for the 0.33 mm paint step. Clean areas of the same image provide subtle color and roughness variation across the intact gray enamel. The measured areas of exposed steel and oxide were each 0 cm² beyond 35 mm from the edge and on the inner lining. [Generated source image](Textures/ArmorDetail/Head_Edge_Projection_Source.png) · [ImageGen prompt](Textures/ArmorDetail/Head_Edge_Projection_Source.txt)

![Blender close-up showing chipped paint on the hood’s front corner and the broad gray surface](Renders/ArmorDetail/Head_Edge.png)

*Front-corner close-up. Bright steel and patches of oxide appear along the narrow lip, and gray enamel extends over the broad faces.*

### Modeling the three cameras and their internal optics

![Revised Blender close-up showing convex front lenses and retaining rings on the three cameras](Renders/ArmorDetail/Camera_Optics.png)

In the reference, the center opening is wider and projects farther forward than the two side openings. The convex front lenses and metal retaining rings follow those proportions. Separate meshes for the barrels, internal baffles, diaphragms, rear relay lenses, and light traps are a design interpretation. The mounting bridge uses a dark phosphated-steel finish. The optical assembly has 35 meshes. Geometric ray tests confirmed that three on-axis rays passed through the front and rear lenses to the light traps and that 12 off-axis test rays struck the diaphragms. The check found zero intersections across 30 glass-to-hardware pairs.

### Follow-up model verification

- The final saved file contains 1,005 meshes with `Projection` UVs, 629,774 triangles, and 23 UDIM tiles. The shoulder geometry, enamel masks, and oxidation masks matched the previous file. The check also verified four active Bend modifiers and confirmed that 11 packed images matched their external PNGs.
- Sightlines through the closed 14 mm canopy reached 45 interior parts. Across six angles from closed to 65° open, the canopy had zero intersections with the rigid parts included in the check.
- The added toe strip had zero intersections with the 96 neighboring parts included in the check at five ankle angles from −15° to +15°. [Follow-up validation results](ArmorDetail_Validation.json)
