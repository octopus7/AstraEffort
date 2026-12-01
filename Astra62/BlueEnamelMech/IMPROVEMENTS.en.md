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
