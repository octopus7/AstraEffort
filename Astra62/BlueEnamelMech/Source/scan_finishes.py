"""Connect the generated surface colours and abrasion mask to the mechanical PBR finishes."""

import bpy

from mech_materials import node
from coating_wear import baked_masks


def load_scans(root):
    scans = {}
    for key in ("Blue_Enamel", "Cast_Steel", "Iron_Oxide", "Honed_Steel", "Abrasion", "Enamel_Flakes"):
        path = root / "Textures" / "Generated" / (key + ".png")
        im = bpy.data.images.load(str(path), check_existing=True)
        im.colorspace_settings.name = "Non-Color" if key in {"Abrasion","Enamel_Flakes"} else "sRGB"
        if key == "Enamel_Flakes":
            im.use_fake_user = True  # retained as the source of the baked, editable chips
        im.pack()
        im.filepath = "//Textures/Generated/" + path.name
        for packed in im.packed_files:
            packed.filepath = im.filepath
        scans[key] = im
    return scans


def sample_surface(tree, image, tile_width, x, y, cylindrical=False):
    tex = node(tree, "ShaderNodeTexImage", "Surface image | " + image.name, x+435, y)
    tex.image = image
    tex.extension = 'REPEAT'
    tex.width = 225
    tex.interpolation = 'Linear'
    coord = node(tree, "ShaderNodeTexCoord", "Local metres | " + image.name, x, y)
    if cylindrical:
        # Piston carrier meshes have +Z along their bore. Longitudinal grind marks
        # follow the shaft through the stroke, including islands rotated in the atlas.
        split = node(tree, "ShaderNodeSeparateXYZ", "Shaft-local axes", x, y-255)
        tree.links.new(coord.outputs["Object"], split.inputs[0])
        angle = node(tree, "ShaderNodeMath", "Angular coordinate", x+155, y-250)
        angle.operation = 'ARCTAN2'
        tree.links.new(split.outputs["Y"], angle.inputs[0])
        tree.links.new(split.outputs["X"], angle.inputs[1])
        u = node(tree, "ShaderNodeMath", "Two repeats around the shaft", x+155, y-435)
        u.operation = 'MULTIPLY'
        u.inputs[1].default_value = 1 / 3.14159265
        tree.links.new(angle.outputs[0], u.inputs[0])
        v = node(tree, "ShaderNodeMath", "Axial length in texture widths", x+155, y-620)
        v.operation = 'MULTIPLY'
        v.inputs[1].default_value = 1 / tile_width
        tree.links.new(split.outputs["Z"], v.inputs[0])
        mapping = node(tree, "ShaderNodeCombineXYZ", "Axially aligned grain", x+310, y-365)
        tree.links.new(u.outputs[0], mapping.inputs["X"])
        tree.links.new(v.outputs[0], mapping.inputs["Y"])
    else:
        mapping = node(tree, "ShaderNodeVectorMath", "Physical repeat | " + image.name, x+195, y)
        mapping.operation = 'SCALE'
        mapping.inputs['Scale'].default_value = 1 / tile_width
        tree.links.new(coord.outputs["Object"], mapping.inputs[0])
        tex.projection = 'BOX'
        tex.projection_blend = .25
    tree.links.new(mapping.outputs[0], tex.inputs["Vector"])
    return tex.outputs["Color"]


def value_range(tree, source, label, low_in, high_in, low_out, high_out, x, y):
    remap = node(tree, "ShaderNodeMapRange", label, x, y)
    remap.clamp = True
    for name, value in (("From Min",low_in), ("From Max",high_in),
                        ("To Min",low_out), ("To Max",high_out)):
        remap.inputs[name].default_value = value
    tree.links.new(source, remap.inputs["Value"])
    return remap.outputs[0]


def mix_color(tree, a, b, factor, operation, label, x, y):
    mix = node(tree, "ShaderNodeMixRGB", label, x, y)
    mix.blend_type = operation
    mix.inputs[0].default_value = factor
    tree.links.new(a, mix.inputs[1])
    tree.links.new(b, mix.inputs[2])
    return mix.outputs[0]


def relief(tree, shader, source, label, strength, distance, x, y):
    bump = node(tree, "ShaderNodeBump", label, x, y)
    bump.inputs["Strength"].default_value = strength
    bump.inputs["Distance"].default_value = distance
    previous = shader.inputs["Normal"].links
    if previous:
        tree.links.new(previous[0].from_socket, bump.inputs["Normal"])
    tree.links.new(source, bump.inputs["Height"])
    tree.links.new(bump.outputs["Normal"], shader.inputs["Normal"])


def wear_nodes():
    # A single reusable surface mask also works on parts whose UVs are rotated for packing.
    g = bpy.data.node_groups.new("Surface | local abrasion", "ShaderNodeTree")
    g.interface.new_socket(name="Scoring", in_out='OUTPUT', socket_type="NodeSocketFloat")
    out = node(g, "NodeGroupOutput", "Fine tool marks", 190, 0)
    src = sample_surface(g, bpy.data.images["Abrasion.png"], .38, -665, 0)
    intensity = value_range(g, src, "Bright worn line density", .018, .27, 0, 1, 0, 0)
    g.links.new(intensity, out.inputs[0])
    return g


def wear_sample(tree, group, x, y):
    marks = node(tree, "ShaderNodeGroup", "Contact wear micro mask", x, y)
    marks.node_tree = group
    return marks.outputs[0]


def weathered_substrate(group, scans, abrasion):
    steel = group.nodes["Bare steel • metallic"]
    rust = group.nodes["Iron oxide • dielectric"]
    steel_tex = sample_surface(group, scans["Cast_Steel"], .43, -1320, 1290)
    cast_value = value_range(group, steel_tex, "Cast grains and broad rubbing",
                             .027, .16, .65, 1.18, -625, 1230)
    cast_colour = mix_color(group, group.nodes["Finish controls"].outputs["Clean steel"],
                            cast_value, .90, "MULTIPLY", "Alloy tint × cast surface", -340, 1030)
    scored = wear_sample(group, abrasion, -650, 1540)
    burnish = node(group, "ShaderNodeMixRGB", "Fresh scratches on exposed metal", -100, 1070)
    burnish.inputs[2].default_value = (.62, .64, .62, 1)
    group.links.new(scored, burnish.inputs[0])
    group.links.new(cast_colour, burnish.inputs[1])
    group.links.new(burnish.outputs[0], steel.inputs["Base Color"])
    cast_rough = value_range(group, steel_tex, "Rough casting / burnished grain",
                             .027, .16, .110, -.095, -625, 890)
    group.links.new(cast_rough, group.nodes["Machined roughness"].inputs[1])
    relief(group, steel, cast_value, "Cast surface relief", .32, .0029, -330, 1410)

    oxide_tex = sample_surface(group, scans["Iron_Oxide"], .40, -1320, -685)
    pigment = node(group, "ShaderNodeHueSaturation", "Oxide albedo exposure", -630, -670)
    pigment.inputs["Value"].default_value = 2.5
    group.links.new(oxide_tex, pigment.inputs["Color"])
    oxide_color = mix_color(group, group.nodes["Iron oxide tones"].outputs[0],
                            pigment.outputs[0], .80, 'MIX', "Hydrated iron oxide", -355, -600)
    group.links.new(oxide_color, rust.inputs["Base Color"])
    rough = value_range(group, oxide_tex, "Dry oxide roughness", .009, .092, .95, .78, -595, -895)
    group.links.new(rough, rust.inputs["Roughness"])
    pits = value_range(group, oxide_tex, "Porosity height", .01, .092, 0, 1, -585, -1175)
    relief(group, rust, pits, "Pitted corrosion relief", .35, .0022, -265, -930)


def cast_oxidation(material, oxide_tex, low, high):
    tree = material.node_tree
    source = sample_surface(tree, oxide_tex, .56, -1450, -290)
    pattern = value_range(tree, source, "Patchy native oxide", .009, .087, 0, 1, -780, -285)
    broad = tree.nodes["Localized oxidation"]
    variation = mix_color(tree, broad.outputs["Fac"], pattern, .24, "MIX",
                          "Broad patina with broken oxide edges", -520, -245)
    mask = tree.nodes["Oxide threshold • white is corrosion"]
    mask.color_ramp.interpolation = 'EASE'
    mask.color_ramp.elements[0].position = low
    mask.color_ramp.elements[1].position = high
    tree.links.new(variation, mask.inputs[0])


def cobalt(material, enamel, abrasion):
    tree = material.node_tree
    shader = tree.nodes["Fired cobalt enamel • dielectric"]
    shader.inputs["Coat Weight"].default_value = .15
    shader.inputs["Coat Roughness"].default_value = .32
    shader.inputs["Specular IOR Level"].default_value = .32
    sample = sample_surface(tree, enamel, .55, -1490, 1370)
    pigment = node(tree, "ShaderNodeHueSaturation", "Cobalt pigment exposure", -765, 1300)
    pigment.inputs["Value"].default_value = .84
    tree.links.new(sample, pigment.inputs["Color"])
    color = mix_color(tree, tree.nodes["Cobalt enamel tones"].outputs[0], pigment.outputs[0],
                      .73, 'MIX', "Fired pigment and faded areas", -390, 1120)
    tree.links.new(color, shader.inputs["Base Color"])
    rough = value_range(tree, sample, "Enamel orange peel / polished peaks",
                        .025, .095, .50, .365, -400, 1445)
    scored = wear_sample(tree, abrasion, -620, 1780)
    scuffs = node(tree, "ShaderNodeMixRGB", "Scuffed clearcoat roughness", -175, 1500)
    scuffs.inputs[2].default_value = (.55, .55, .55, 1)
    tree.links.new(scored, scuffs.inputs[0])
    tree.links.new(rough, scuffs.inputs[1])
    tree.links.new(scuffs.outputs[0], shader.inputs["Roughness"])
    relief(tree, shader, sample, "Fine enamel texture", .17, .00045, -370, 1700)
    relief(tree, shader, tree.nodes["COVERAGE"].outputs["Color"],
           "Raised enamel edge", .38, .00065, -20, 1835)
    tree.nodes.active = tree.nodes["COVERAGE"]


def polished_rod(material, honed):
    tree = material.node_tree
    shader = tree.nodes["Principled BSDF"]
    sample = sample_surface(tree, honed, .33, -1060, 210, cylindrical=True)
    refl = value_range(tree, sample, "Ground steel reflectance", .32, .72, .69, .93, -335, 360)
    tint = node(tree, "ShaderNodeRGB", "Polished steel tint", -360, 520)
    tint.outputs[0].default_value = (.92, .96, 1., 1.)
    color = mix_color(tree, tint.outputs[0], refl, 1., "MULTIPLY", "Polished alloy", -115, 365)
    tree.links.new(color, shader.inputs["Base Color"])
    rough = value_range(tree, sample, "Longitudinal finish roughness", .32, .72, .21, .097, -310, 80)
    tree.links.new(rough, shader.inputs["Roughness"])
    relief(tree, shader, sample, "Fine honing marks", .12, .000085, -105, -207)


def instrument_glass():
    for obj in bpy.context.scene.objects:
        if obj.get("refined_region") != "cabin":
            continue
        if obj.name.endswith("instrument display well"):
            mat = obj.active_material.copy()
            mat.name = "Cockpit | phosphor display backing"
            shader = mat.node_tree.nodes["Principled BSDF"]
            shader.inputs["Base Color"].default_value = (.007, .022, .024, 1)
            shader.inputs["Coat Weight"].default_value = 0.
            shader.inputs["Metallic"].default_value = 0.
            shader.inputs["Specular IOR Level"].default_value = .06
            shader.inputs["Roughness"].default_value = .46
            obj.data.materials[0] = mat
        elif obj.name.endswith("console cover glass"):
            mat = obj.active_material.copy()
            mat.name = "Cockpit | anti-reflection instrument glass"
            shader = mat.node_tree.nodes["Principled BSDF"]
            shader.inputs["Specular IOR Level"].default_value = .16
            shader.inputs["Roughness"].default_value = .055
            t = mat.node_tree
            direct = node(t,"ShaderNodeBsdfTransparent","Anti-reflection pass",40,-210)
            finish = node(t,"ShaderNodeMixShader","Coated instrument window",300,190)
            finish.inputs[0].default_value = .06
            t.links.new(direct.outputs[0],finish.inputs[1])
            t.links.new(shader.outputs[0],finish.inputs[2])
            t.links.new(finish.outputs[0],t.nodes["Material Output"].inputs["Surface"])
            obj.data.materials[0] = mat
    display = next(m for m in bpy.data.materials if m.name.startswith("13 |"))
    p = display.node_tree.nodes["Principled BSDF"]
    p.inputs["Emission Color"].default_value = (.035,.57,.37,1)
    p.inputs["Emission Strength"].default_value = 1.6


def apply_finishes(root, mask_directory=None):
    scans = load_scans(root)
    baked_masks(root, scans["Enamel_Flakes"], scans["Abrasion"], mask_directory)
    abrasion = wear_nodes()
    weathered_substrate(bpy.data.node_groups["Finish | steel and porous iron oxide"], scans, abrasion)
    alloys = {"02": ((.15,.14,.122),.45,.495,.605), "03": ((.065,.076,.08),.45,.52,.63),
              "04": ((.48,.47,.44),.26,.61,.70), "05": ((.29,.275,.245),.34,.55,.65)}
    for mat in bpy.data.materials:
        if mat.use_nodes and mat.node_tree.nodes.get("COVERAGE"):
            cobalt(mat, scans["Blue_Enamel"], abrasion)
        elif mat.name[:2] in alloys and mat.use_nodes and mat.node_tree.nodes.get("Metal / oxide PBR"):
            color,rough,low,high = alloys[mat.name[:2]]
            sub = mat.node_tree.nodes["Metal / oxide PBR"]
            sub.inputs["Clean steel"].default_value = (*color,1)
            sub.inputs["Steel roughness"].default_value = rough
            cast_oxidation(mat, scans["Iron_Oxide"], low, high)
    rod = next(m for m in bpy.data.materials if m.name.startswith("06 |"))
    polished_rod(rod, scans["Honed_Steel"])
    instrument_glass()
