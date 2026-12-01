"""Editable PBR finishes. Coating and oxidation have independent masks."""

import bpy


def node(tree,kind,name,x,y):
    n=tree.nodes.new(kind)
    n.name=n.label=name
    n.location=(x,y)
    return n


def basic(name,color,metal,rough):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*color,1)
    m.metallic,m.roughness=metal,rough
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Metallic"].default_value=metal
    p.inputs["Roughness"].default_value=rough
    return m,p


def build_substrate():
    g=bpy.data.node_groups.new("Finish | steel and porous iron oxide","ShaderNodeTree")
    for name,typ in [("Clean steel","NodeSocketColor"),("Steel roughness","NodeSocketFloat"),
                     ("Oxide coverage","NodeSocketFloat")]:
        g.interface.new_socket(name=name,in_out='INPUT',socket_type=typ)
    g.interface.new_socket(name="Surface",in_out='OUTPUT',socket_type="NodeSocketShader")
    ins=node(g,"NodeGroupInput","Finish controls",-720,260)
    tex=node(g,"ShaderNodeTexCoord","Metre coordinates",-720,-110)
    gr=node(g,"ShaderNodeTexNoise","Oxide grain",-500,-110)
    gr.inputs["Scale"].default_value=180
    gr.inputs["Detail"].default_value=3.2
    g.links.new(tex.outputs["Object"],gr.inputs["Vector"])
    oxide_color=node(g,"ShaderNodeValToRGB","Iron oxide tones",-235,-100)
    ramp=oxide_color.color_ramp
    ramp.elements[0].position=.23
    ramp.elements[0].color=(.047,.017,.008,1)
    ramp.elements[1].position=.78
    ramp.elements[1].color=(.25,.079,.023,1)
    g.links.new(gr.outputs["Fac"],oxide_color.inputs[0])
    bump=node(g,"ShaderNodeBump","Porous surface",-200,-340)
    bump.inputs["Strength"].default_value=.26
    bump.inputs["Distance"].default_value=.0017
    g.links.new(gr.outputs["Fac"],bump.inputs["Height"])
    steel=node(g,"ShaderNodeBsdfPrincipled","Bare steel • metallic",35,370)
    steel.inputs["Metallic"].default_value=1
    g.links.new(ins.outputs["Clean steel"],steel.inputs["Base Color"])
    grain=node(g,"ShaderNodeMapRange","Fine roughness variation",-225,560)
    grain.inputs["To Min"].default_value=-.065
    grain.inputs["To Max"].default_value=.065
    g.links.new(gr.outputs["Fac"],grain.inputs["Value"])
    finish=node(g,"ShaderNodeMath","Machined roughness",25,610)
    finish.operation="ADD"
    g.links.new(ins.outputs["Steel roughness"],finish.inputs[0])
    g.links.new(grain.outputs[0],finish.inputs[1])
    g.links.new(finish.outputs[0],steel.inputs["Roughness"])
    oxide=node(g,"ShaderNodeBsdfPrincipled","Iron oxide • dielectric",35,-45)
    oxide.inputs["Metallic"].default_value=0.
    oxide.inputs["Roughness"].default_value=.86
    g.links.new(oxide_color.outputs[0],oxide.inputs["Base Color"])
    g.links.new(bump.outputs[0],oxide.inputs["Normal"])
    mix=node(g,"ShaderNodeMixShader","Oxidized fraction",365,190)
    g.links.new(ins.outputs["Oxide coverage"],mix.inputs[0])
    g.links.new(steel.outputs[0],mix.inputs[1])
    g.links.new(oxide.outputs[0],mix.inputs[2])
    out=node(g,"NodeGroupOutput","Surface",575,190)
    g.links.new(mix.outputs[0],out.inputs["Surface"])
    return g


def steel_material(name,color,rough,group,start,end):
    m,p=basic(name,color,1,rough)
    t=m.node_tree
    t.nodes.remove(p)
    coord=node(t,"ShaderNodeTexCoord","Metre coordinates",-760,110)
    noise=node(t,"ShaderNodeTexNoise","Localized oxidation",-550,110)
    noise.inputs["Scale"].default_value=5.8
    noise.inputs["Detail"].default_value=5
    noise.inputs["Roughness"].default_value=.68
    t.links.new(coord.outputs["Object"],noise.inputs[0])
    mask=node(t,"ShaderNodeValToRGB","Oxide threshold • white is corrosion",-330,110)
    mask.color_ramp.elements[0].position=start
    mask.color_ramp.elements[1].position=end
    t.links.new(noise.outputs["Fac"],mask.inputs[0])
    sub=node(t,"ShaderNodeGroup","Metal / oxide PBR",-25,160)
    sub.node_tree=group
    sub.inputs["Clean steel"].default_value=(*color,1)
    sub.inputs["Steel roughness"].default_value=rough
    t.links.new(mask.outputs[0],sub.inputs["Oxide coverage"])
    out=t.nodes.get("Material Output")
    out.location=(240,160)
    t.links.new(sub.outputs[0],out.inputs["Surface"])
    return m


def materials():
    sub=build_substrate()
    m={}
    for key,name,color,rough,lo,hi in [
        ("cast","02 | Manganese steel • rough casting",(.235,.221,.192),.39,.57,.72),
        ("dark","03 | Gunmetal • recessed casting",(.126,.142,.148),.41,.60,.78),
        ("rim","04 | Machined bearing faces",(.52,.53,.50),.24,.64,.78),
        ("nickel","05 | Ground jaw and foot steel",(.34,.335,.302),.30,.60,.76)]:
        m[key]=steel_material(name,color,rough,sub,lo,hi)
    for key,name,color,met,rough in [
        ("chrome","06 | Polished piston rod",(.72,.78,.82),1,.155),
        ("bronze","07 | Oilite bushing",(.35,.209,.089),.83,.33),
        ("rubber","08 | Nitrile seals and cables",(.023,.028,.029),0,.57),
        ("seat","09 | Upholstery • graphite",(.052,.061,.067),0,.61),
        ("belt","10 | Ochre seat harness",(.47,.254,.081),.02,.65),
        ("inside","11 | Cabin lining",(.118,.140,.141),.18,.49),
        ("scope","12 | Optical lens",(.017,.095,.11),.52,.12),
        ("display","13 | Instrument phosphor",(.091,.49,.40),.14,.31),
        ("lamp","14 | Warm reading lamp",(.95,.74,.49),.05,.28)]:
        mat,p=basic(name,color,met,rough)
        m[key]=mat
        if key=="chrome":
            p.inputs["Anisotropic"].default_value=.34
        if key in ("lamp","display"):
            p.inputs["Emission Color"].default_value=(*color,1)
            p.inputs["Emission Strength"].default_value=2.0 if key=="lamp" else .65
        if key=="scope":
            p.inputs["Coat Weight"].default_value=.8
    glass,p=basic("15 | Clear safety glass • tempered",(.82,.94,.96),0,.022)
    p.inputs["Transmission Weight"].default_value=1
    p.inputs["IOR"].default_value=1.51
    p.inputs["Base Color"].default_value=(.977,.996,.997,1)
    glass.diffuse_color=(.62,.87,.90,.20)
    # Both physical interfaces refract each ray. Independently mixing transparent
    # rays at each interface produces a second, laterally displaced image of the seat.
    p.label="Clear tempered pane • 14 mm"
    m["glass"]=glass
    armor,p=basic("01 | Cobalt enamel over exposed steel • PAINT MASK",(.034,.117,.32),0,.34)
    p.name=p.label="Fired cobalt enamel • dielectric"
    p.location=(30,390)
    p.inputs["Coat Weight"].default_value=.34
    p.inputs["Coat Roughness"].default_value=.24
    t=armor.node_tree
    coords=node(t,"ShaderNodeTexCoord","Coating coordinates",-825,710)
    mottling=node(t,"ShaderNodeTexNoise","Faded pigment",-615,710)
    mottling.inputs["Scale"].default_value=8.5
    mottling.inputs["Detail"].default_value=4
    t.links.new(coords.outputs["Object"],mottling.inputs[0])
    pigment=node(t,"ShaderNodeValToRGB","Cobalt enamel tones",-330,705)
    pigment.color_ramp.elements[0].position=.18
    pigment.color_ramp.elements[0].color=(.018,.063,.179,1)
    pigment.color_ramp.elements[1].position=.82
    pigment.color_ramp.elements[1].color=(.057,.151,.332,1)
    t.links.new(mottling.outputs["Fac"],pigment.inputs[0])
    t.links.new(pigment.outputs[0],p.inputs["Base Color"])
    substrate=node(t,"ShaderNodeGroup","Exposed substrate • polished steel / oxide",20,-110)
    substrate.node_tree=sub
    substrate.inputs["Clean steel"].default_value=(.55,.56,.54,1)
    substrate.inputs["Steel roughness"].default_value=.225
    uv=node(t,"ShaderNodeUVMap","Projection UV • tile 1001",-810,160)
    uv.uv_map="Projection"
    for k,label,y in [("COVERAGE","01  Paint coverage • white = enamel",335),
                      ("OXIDE","02  Oxide coverage • white = rust",-130)]:
        image=node(t,"ShaderNodeTexImage",k,-575,y)
        image.label=label
        image.width=260
        image.extension="EXTEND"
        t.links.new(uv.outputs["UV"],image.inputs["Vector"])
    t.links.new(t.nodes["OXIDE"].outputs["Color"],substrate.inputs["Oxide coverage"])
    cover=node(t,"ShaderNodeMixShader","Enamel coverage",350,240)
    t.links.new(t.nodes["COVERAGE"].outputs["Color"],cover.inputs[0])
    t.links.new(substrate.outputs[0],cover.inputs[1])
    t.links.new(p.outputs[0],cover.inputs[2])
    out=t.nodes.get("Material Output")
    out.location=(600,240)
    t.links.new(cover.outputs[0],out.inputs["Surface"])
    t.nodes.active=t.nodes["COVERAGE"]
    m["paint"]=armor
    return m


def attach_masks(mat,paths):
    for key,path in zip(("COVERAGE","OXIDE"),paths):
        im=bpy.data.images.load(str(path))
        im.colorspace_settings.name="Non-Color"
        im.pack()
        im.filepath="//Textures/"+path.name
        for packed in im.packed_files:
            packed.filepath=im.filepath
        mat.node_tree.nodes[key].image=im
