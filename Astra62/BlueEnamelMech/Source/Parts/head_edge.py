"""Photo-registered grey enamel on the existing sensor visor and its service joint.

The retained hood UVs are the 4K painting surface. A second, single-use UV strip
records where the supplied edge photograph meets the real folded perimeter.
"""

import hashlib
import math
import struct
import zlib

import bpy
import numpy as np
import OpenImageIO as oiio
from mathutils import Matrix
from mathutils.bvhtree import BVHTree

from armor_normals import image_file, png_rgb, sample_geometry, triangle_samples
from coating_wear import packed_mask
from mech_geometry import REST, TILE_SIZE, Surface, V, Z
from mech_materials import basic, node
from Parts.head import ACROSS, BACK, PREFIX
from projection_uv import PAD, png_gray, tile_origin
from refine_shoulder import socket_screw


VISOR = PREFIX + 'faceted overhanging visor'
BLISTER = PREFIX + 'recessed service blister'
YAW = 'Axis | sensor azimuth'
SOURCE = 'Head_Edge_Projection_Source.png'
PHOTO_UV = 'Head edge • photo registration'
INTACT_UV = 'Head coating • intact source'
FACE_ROLE = 'Head edge • outer/lining/return'
DISTANCE = 'Head edge • distance m'
JOINT = 'Head casing | transverse cover joggle'
CHANNELS = {'paint': 'Head_Paint_Coverage_1007.png', 'steel': 'Head_Exposed_Steel_1007.png',
            'oxide': 'Head_Iron_Oxide_1007.png', 'normal': 'Head_Coating_Step_Normal_1007.png'}
ROWS, COLS = 10, 19
OUTSIDE = (ROWS - 1) * (COLS - 1)
PHOTO_W, PHOTO_H = 1536, 1024
RIDGE_ROW, PHOTO_PX_PER_M = 512.4, 3050.
PAINT_M, OXIDE_M = .00033, .000045


def outer_grid(visor):
    """The original hood builder winds a transverse column before the next one."""
    grid = np.empty((ROWS, COLS), int)
    polygons = visor.data.polygons
    if len(polygons) != OUTSIDE * 2 + 2 * (ROWS + COLS - 2):
        raise ValueError('The saved visor no longer has its original formed-sheet topology')
    for c in range(COLS - 1):
        for r in range(ROWS - 1):
            a, b, h, g = polygons[c * (ROWS - 1) + r].vertices
            grid[r:r+2, c:c+2] = ((a, b), (g, h))
    return grid


def photo_registration(visor, grid):
    """Unroll the port front corner, brow and starboard return without a repeat."""
    mesh = visor.data
    xyz = np.array([tuple(visor.matrix_world @ v.co) for v in mesh.vertices])
    # The full side contours continue beyond the photograph on both ends. There
    # is no image wrapping or clamped copy on the aft quarters of the casing.
    ids = [*grid[::-1, 0], *grid[0, 1:], *grid[1:, -1]]
    path = xyz[ids]
    segments = np.diff(path, axis=0)
    lengths = np.linalg.norm(segments, axis=1)
    stations = np.concatenate(([0.], np.cumsum(lengths)))
    left, right = ROWS - 1, ROWS + COLS - 2
    start, end = stations[left] - .048, stations[right] + .130
    directions = segments / lengths[:, None]

    def closest(position):
        offset = position - path[:-1]
        along = np.clip(np.sum(offset * directions, axis=1), 0., lengths)
        dist = np.linalg.norm(offset - directions * along[:, None], axis=1)
        i = np.argmin(dist)
        return (stations[i] + along[i] - start) / (end - start), dist[i]

    placement = mesh.uv_layers.new(name=PHOTO_UV, do_init=False)
    role = mesh.attributes.new(FACE_ROLE, 'INT', 'FACE')
    distance = mesh.attributes.new(DISTANCE, 'FLOAT', 'CORNER')
    # Blender reallocates custom-data handles when a layer is added.
    placement = mesh.uv_layers[PHOTO_UV]
    role = mesh.attributes[FACE_ROLE]
    registered = [closest(p) for p in xyz]
    for poly in mesh.polygons:
        location = 1 if poly.index < OUTSIDE else 0 if poly.index < 2 * OUTSIDE else 2
        role.data[poly.index].value = location
        for li in poly.loop_indices:
            vid = mesh.loops[li].vertex_index
            u, dist = registered[vid]
            signed = -dist if location == 2 else dist
            distance.data[li].value = signed if location else -1.
            placement.data[li].uv = ((u, 1. - (RIDGE_ROW - signed * PHOTO_PX_PER_M + .5) / PHOTO_H)
                                     if location else (-1., -1.))
    original = mesh.uv_layers['Projection']
    original.active = original.active_render = True
    visor['edge_source_image'] = SOURCE
    visor['edge_registration_uv'] = PHOTO_UV
    visor['edge_projection_m'] = float(end - start)
    visor['edge_photo_x_at_port_and_starboard'] = [(stations[x] - start) / (end - start)
                                                  for x in (left, right)]
    visor['edge_coating_height_mm'] = PAINT_M * 1000
    visor['edge_lining'] = 'Excluded from projection; grey coating only'
    visor['edge_authoring'] = 'One source strip crosses the port corner, front lip and starboard return. '
    visor['edge_tangent_uv'] = 'Projection • tile 1007, OpenGL +Y'


def soften_pressing(visor, grid):
    mesh = visor.data
    # The rolled shoulders share shading normals. The shallow central stiffening
    # channels and the border to the cut edge retain their manufactured creases.
    crown = {tuple(sorted(edge)) for p in mesh.polygons[:OUTSIDE] for edge in p.edge_keys}
    hard = {tuple(sorted((grid[r, c], grid[r+1, c])))
            for c in (0, 5, 6, 7, 8, 10, 11, 12, 13, COLS-1) for r in range(ROWS-1)}
    hard |= {tuple(sorted((grid[r, c], grid[r, c+1])))
             for r in (0, ROWS-1) for c in range(COLS-1)}
    for p in mesh.polygons[:OUTSIDE]:
        p.use_smooth = True
    for edge in mesh.edges:
        key = tuple(sorted(edge.vertices))
        if key in crown:
            edge.use_edge_sharp = key in hard
    mesh.update()


def casing_hardware(ctx, visor, grid, finish):
    b = ctx.bench
    yaw = ctx.obj(YAW)
    coords = [visor.matrix_world @ v.co for v in visor.data.vertices]
    roof = BVHTree.FromPolygons(coords, [list(p.vertices) for p in visor.data.polygons[:OUTSIDE]])
    fastener, _ = basic('Head casing | blackened captive screws', (.16, .151, .140), .92, .36)
    gasket, _ = basic('Head casing | compressed graphite joint', (.027, .025, .023), .05, .62)
    b.mats['head grey'], b.mats['head screw'] = finish, fastener

    # A narrow folded lap behind the removable nose, with the shadow of its
    # compression gasket exposed on the aft side. Neutral stock is retained.
    row = 4
    datum = coords[grid[row, COLS//2]]
    basis = Matrix((-BACK, -Z, ACROSS)).transposed()
    radius = 1.04
    section = [(-.0049, -.0010), (.0037, -.0010), (.0040, -.0002), (.0035, .00042),
               (.0020, .00065), (.0012, .0017), (-.0018, .0022), (-.0038, .0016),
               (-.0049, .00035)]
    rings = []
    for c in range(COLS):
        p = coords[grid[row, c]]
        across = coords[grid[row, min(c+1, COLS-1)]] - coords[grid[row, max(c-1, 0)]]
        fore_aft = (coords[grid[row+1, c]] - coords[grid[row-1, c]]).normalized()
        normal = across.cross(fore_aft).normalized()
        ring = []
        for fore, height in section:
            formed = basis.transposed() @ (p + fore_aft * fore + normal * height - datum)
            arm = radius - formed.y
            blank = V((formed.x, radius-math.hypot(arm, formed.z),
                       radius*math.atan2(formed.z, arm)))
            ring.append(datum + basis @ blank)
        rings.append(ring)
    surface = Surface()
    surface.wrap(rings, smooth=True)
    surface.cap(rings[0][::-1])
    surface.cap(rings[-1])
    joint = b.part(JOINT, surface, 'head grey', yaw, 1.04)
    joint.data.materials.append(gasket)
    for p in joint.data.polygons[2*(COLS-1):4*(COLS-1)]:
        p.material_index = 1
    center = sum(surface.verts, V((0, 0, 0))) / len(surface.verts)
    for v in joint.data.vertices:
        v.co = basis.transposed() @ (v.co + center - datum)
    joint.location = datum - REST[yaw.name]
    joint.rotation_euler = basis.to_euler()
    extent = max(v.co.z for v in joint.data.vertices) - min(v.co.z for v in joint.data.vertices)
    bend = joint.modifiers.new('Press the transverse crown | 1040 mm die', 'SIMPLE_DEFORM')
    bend.deform_method, bend.deform_axis, bend.angle = 'BEND', 'X', extent / radius
    joint['bend_radius_mm'], joint['stock_thickness_mm'] = radius*1000, 3.2
    joint['installed_centerline'] = [n for c in range(COLS) for n in coords[grid[row, c]]]

    for x, y, which in ((-.211, -.254, 'port nose'), (.214, -.253, 'starboard nose'),
                        (-.234, .092, 'port aft'), (.232, .089, 'starboard aft')):
        origin = REST[yaw.name] + ACROSS*x + BACK*y + Z*.52
        hit, normal, _, _ = roof.ray_cast(origin, -Z, .35)
        if hit is None:
            raise ValueError('Captive fixing misses the formed cover: ' + which)
        b.part('Head casing | ' + which + ' flush fixing',
               socket_screw(hit - normal*.0012, normal, .0092), 'head screw', yaw, .92)

    cover = ctx.obj(BLISTER)
    cover.data.materials[0] = finish
    chamfer = cover.modifiers.new('Break the inspection-cover edges | 1.25 mm', 'BEVEL')
    chamfer.width, chamfer.segments, chamfer.limit_method = .00125, 3, 'ANGLE'
    chamfer.angle_limit = math.radians(35)
    for side in ('port', 'starboard'):
        ctx.obj(PREFIX + side + ' removable visor return').data.materials[0] = finish
        for i in range(1, 4):
            ctx.obj(PREFIX + f'{side} visor screw {i}').data.materials[0] = fastener


def smooth(lo, hi, value):
    t = np.clip((value-lo)/(hi-lo), 0., 1.)
    return t*t*(3.-2.*t)


def source_fields(path):
    """Separate metal and oxide by the actual photograph's material boundaries."""
    handle = oiio.ImageInput.open(str(path))
    if not handle:
        raise ValueError('Cannot read the head edge original: ' + str(path))
    pixels = handle.read_image(oiio.UINT8)[:, :, :3].astype(np.float32)
    handle.close()
    if pixels.shape != (PHOTO_H, PHOTO_W, 3):
        raise ValueError('The projection requires the registered 1536 × 1024 original')
    x = np.arange(PHOTO_W)
    y = np.arange(PHOTO_H, dtype=np.float32)[:, None]
    # Clean samples on each side of the photographed fold remove its illumination
    # gradient. Guides loosely enclose the observed chips in source-image pixels.
    def paint_sample(start):
        line = np.median(pixels[start:start+34], axis=0)
        return np.stack([np.convolve(np.pad(channel, 25, mode='edge'),
                         np.full(51, 1/51), 'valid') for channel in line.T], axis=-1).astype(np.float32)

    top, bottom = paint_sample(365), paint_sample(600)
    t = np.clip((y-382.)/235., 0., 1.)[:, :, None]
    difference = pixels - (top*(1.-t) + bottom*t)
    luma = difference @ np.array([.28, .59, .13], dtype=np.float32)
    warmth = difference[:, :, 0] - difference[:, :, 2]
    # Columns are x, upper y and lower y, measured in the supplied original.
    limits = np.array([(0,506,520),(19,474,535),(68,441,545),(98,417,547),
        (153,411,539),(164,447,534),(217,461,548),(243,479,534),(270,446,535),
        (327,451,552),(355,479,566),(404,484,565),(442,490,566),(480,496,558),
        (527,493,563),(576,498,554),(624,501,555),(654,494,548),(666,504,521),
        (738,504,523),(760,498,541),(808,496,534),(838,484,532),(878,469,554),
        (908,498,535),(929,503,522),(954,489,523),(978,493,522),(998,475,531),
        (1034,483,543),(1060,493,537),(1088,485,537),(1106,503,526),
        (1129,497,544),(1153,487,531),(1174,496,529),(1210,505,524),
        (1280,503,524),(1380,505,524),(1467,498,526),(1535,501,522)])
    upper, lower = (np.interp(x, limits[:, 0], limits[:, i]) for i in (1, 2))
    boundary = smooth(upper-4., upper+1., y) * (1.-smooth(lower-1., lower+4., y))
    bright = smooth(6., 28., luma)
    dark = smooth(9., 30., -luma)
    warm = smooth(5., 20., warmth)
    exposed = (boundary * smooth(.11, .76, np.maximum.reduce((bright, .92*dark, warm)))).astype(np.float32)
    oxide = np.maximum(smooth(8., 26., warmth) * (1.-.68*smooth(22., 63., luma)),
                       .76 * dark * smooth(1., 13., warmth))
    oxide = exposed * oxide
    # A physical coating step, with a small rounded wall; source brightness by
    # itself is never interpreted as geometric height or as a normal vector.
    height = PAINT_M * (1.-exposed) + OXIDE_M * oxide
    for axis in (0, 1):
        height = .24*np.roll(height, 1, axis) + .52*height + .24*np.roll(height, -1, axis)
    gy, gx = np.gradient(height)
    return np.stack((exposed, oxide, gx, gy), axis=-1)


def read_positions(obj):
    layer = obj.data.uv_layers[PHOTO_UV]
    stroke = np.empty(len(layer.data)*2, np.float32)
    layer.data.foreach_get('uv', stroke)
    stroke = stroke.reshape(-1, 2)
    return np.stack((stroke[:, 0]*(PHOTO_W-1), (1.-stroke[:, 1])*PHOTO_H-.5), axis=1)


def filtered(fields, xx, yy):
    x = np.clip(xx, 0., PHOTO_W-1.001)
    y = np.clip(yy, 0., PHOTO_H-1.001)
    ix, iy = x.astype(np.int32), y.astype(np.int32)
    fx, fy = (x-ix)[:, None], (y-iy)[:, None]
    sample = ((1.-fy)*((1.-fx)*fields[iy, ix] + fx*fields[iy, ix+1]) +
              fy*((1.-fx)*fields[iy+1, ix] + fx*fields[iy+1, ix+1]))
    sample[(xx < 0) | (xx > PHOTO_W-1) | (yy < 0) | (yy > PHOTO_H-1)] = 0.
    return sample


def bake_projection(visor, directory):
    fields = source_fields(directory / SOURCE)
    sheet = sample_geometry(visor, visor.active_material)
    mesh = sheet[0]
    registration = read_positions(visor)
    # The tangent and color atlas use the original metric UVs. MikkTSpace can
    # rotate a chart independently of the photographed edge's two coordinates.
    rgb = np.full((TILE_SIZE, TILE_SIZE, 3), (128, 128, 255), dtype=np.uint8)
    metal, rust = (np.zeros((TILE_SIZE, TILE_SIZE), np.uint8) for _ in range(2))
    cover = np.zeros((TILE_SIZE, TILE_SIZE), bool)
    transform = visor.matrix_world.to_3x3()
    for ys, xs, w1, w2, points, loops, *_ in triangle_samples(*sheet):
        cover[ys, xs] = True
        source = registration[loops]
        if (source[:, 0].max() < 0 or source[:, 0].min() > PHOTO_W-1 or
                source[:, 1].max() < 399 or source[:, 1].min() > 580):
            continue
        p, q = source[1]-source[0], source[2]-source[0]
        where = source[0] + w1[:, None]*p + w2[:, None]*q
        exposed, oxide, hx, hy = filtered(fields, where[:, 0], where[:, 1]).T
        total = np.rint(255.*exposed).astype(np.uint8)
        oxide_bytes = np.minimum(total, np.rint(255.*oxide).astype(np.uint8))
        metal[ys, xs], rust[ys, xs] = total-oxide_bytes, oxide_bytes
        a, b = points[1]-points[0], points[2]-points[0]
        normal = np.cross(a, b)
        norm2 = np.sum(normal*normal)
        dual_a, dual_b = np.cross(b, normal)/norm2, np.cross(normal, a)/norm2
        d_x, d_y = p[0]*dual_a + q[0]*dual_b, p[1]*dual_a + q[1]*dual_b
        weights = np.stack((1.-w1-w2, w1, w2), axis=1)
        # Interpolate loop tangent frames on the smoothly shaded front roll.
        tangent = np.array([tuple(transform @ mesh.loops[i].tangent) for i in loops])
        bitangent = np.array([tuple(transform @ mesh.loops[i].bitangent) for i in loops])
        tx = -(hx*(weights @ (tangent @ d_x)) + hy*(weights @ (tangent @ d_y)))
        ty = -(hx*(weights @ (bitangent @ d_x)) + hy*(weights @ (bitangent @ d_y)))
        length = np.sqrt(tx*tx + ty*ty + 1.)
        rgb[ys, xs] = np.rint(127.5 + 127.5*np.stack((tx/length, ty/length, 1./length), axis=1))
    mesh.free_tangents()
    # The atlas shares tile 1007 with other parts, but only the visor samples it.
    # Pad by the project chart margin to protect the front cut edge in mipmaps.
    for _ in range(PAD):
        grown = cover.copy()
        for axis, step in ((0, 1), (0, -1), (1, 1), (1, -1)):
            iy, ix = np.nonzero(np.roll(cover, step, axis) & ~grown)
            sy, sx = (iy-step, ix) if axis == 0 else (iy, ix-step)
            for channel in (metal, rust, rgb):
                channel[iy, ix] = channel[sy, sx]
            grown[iy, ix] = True
        cover = grown
    png_gray(directory / CHANNELS['paint'], 255-metal-rust)
    png_gray(directory / CHANNELS['steel'], metal)
    png_gray(directory / CHANNELS['oxide'], rust)
    png_rgb(directory / CHANNELS['normal'], rgb)


def intact_enamel_group(image):
    """Photographic pigment and satin variation only; coverage never enters here."""
    group = bpy.data.node_groups.new('Head casing | unbroken grey enamel', 'ShaderNodeTree')
    group.interface.new_socket(name='Pigment', in_out='OUTPUT', socket_type='NodeSocketColor')
    group.interface.new_socket(name='Roughness', in_out='OUTPUT', socket_type='NodeSocketFloat')
    uv = node(group, 'ShaderNodeUVMap', 'Intact coating registration', -730, 115)
    uv.uv_map = INTACT_UV
    photo = node(group, 'ShaderNodeTexImage', 'Unused intact fields of the original', -530, 115)
    photo.image, photo.extension = image, 'CLIP'
    group.links.new(uv.outputs['UV'], photo.inputs['Vector'])
    grey = node(group, 'ShaderNodeRGBToBW', 'Intact grey surface value', -270, 145)
    group.links.new(photo.outputs['Color'], grey.inputs[0])
    color = node(group, 'ShaderNodeValToRGB', 'Warm grey pigment', -50, 230)
    low, high = color.color_ramp.elements
    low.position, low.color = .058, (.109, .097, .084, 1)
    high.position, high.color = .125, (.188, .170, .152, 1)
    group.links.new(grey.outputs[0], color.inputs[0])
    rough = node(group, 'ShaderNodeMapRange', 'Satin microfinish', -50, -25)
    rough.inputs['From Min'].default_value, rough.inputs['From Max'].default_value = .062, .119
    rough.inputs['To Min'].default_value, rough.inputs['To Max'].default_value = .50, .31
    group.links.new(grey.outputs[0], rough.inputs['Value'])
    out = node(group, 'NodeGroupOutput', 'Intact finish', 255, 140)
    group.links.new(color.outputs['Color'], out.inputs['Pigment'])
    group.links.new(rough.outputs[0], out.inputs['Roughness'])
    return group


def grey_materials(ctx):
    grey = (.137, .125, .112)
    clean, paint = basic('Head casing | satin grey enamel', grey, 0., .41)
    paint.inputs['Coat Weight'].default_value = .27
    paint.inputs['Coat Roughness'].default_value = .26
    worn = clean.copy()
    worn.name = 'Head casing | grey enamel, exposed steel and oxide • 1007'
    tree = worn.node_tree
    paint = tree.nodes['Principled BSDF']
    paint.name = paint.label = 'Grey enamel'
    paint.location = (100, 650)
    output = tree.nodes['Material Output']
    output.location = (955, 245)
    metal = node(tree, 'ShaderNodeBsdfPrincipled', 'Bare steel', 100, 260)
    metal.inputs['Base Color'].default_value = (.60, .585, .55, 1)
    metal.inputs['Metallic'].default_value = 1.
    metal.inputs['Anisotropic'].default_value = .16
    oxide = node(tree, 'ShaderNodeBsdfPrincipled', 'Iron oxide', 100, -195)
    oxide.inputs['Base Color'].default_value = (.14, .055, .020, 1)
    oxide.inputs['Roughness'].default_value = .80

    uv = node(tree, 'ShaderNodeUVMap', 'Projection UV • retained 1007', -1310, 675)
    uv.uv_map = 'Projection'
    offset = node(tree, 'ShaderNodeVectorMath', 'Tile 1007 to image', -1100, 675)
    offset.operation = 'SUBTRACT'
    offset.inputs[1].default_value = (*tile_origin(1007), 0)
    tree.links.new(uv.outputs[0], offset.inputs[0])
    textures = {}
    for channel, y in [('paint', 820), ('steel', 520), ('oxide', 220), ('normal', -90)]:
        tex = node(tree, 'ShaderNodeTexImage', 'Head ' + channel, -815, y)
        tex.image = image_file(ctx.texture_dir / CHANNELS[channel], ctx.root)
        tex.extension = 'EXTEND'
        tex.label = {'paint': 'Remaining grey coating', 'steel': 'Exposed metal coverage',
                     'oxide': 'Oxide only inside chips', 'normal': '4K coating step • tangent +Y'}[channel]
        tree.links.new(offset.outputs['Vector'], tex.inputs['Vector'])
        textures[channel] = tex

    normal = node(tree, 'ShaderNodeNormalMap', 'Coating step • tangent', -420, -125)
    normal.uv_map, normal.space = 'Projection', 'TANGENT'
    tree.links.new(textures['normal'].outputs['Color'], normal.inputs['Color'])
    for bsdf in (paint, metal, oxide):
        bsdf.hide = True
        tree.links.new(normal.outputs['Normal'], bsdf.inputs['Normal'])
    tree.links.new(normal.outputs['Normal'], paint.inputs['Coat Normal'])

    photo_uv = node(tree, 'ShaderNodeUVMap', 'Unrolled edge registration', -1310, -575)
    photo_uv.uv_map = PHOTO_UV
    photo = node(tree, 'ShaderNodeTexImage', 'Head projected photograph', -1070, -575)
    photo.image = image_file(ctx.texture_dir / SOURCE, ctx.root, non_color=False)
    photo.extension, photo.label = 'CLIP', 'Generated original • port to starboard, once'
    tree.links.new(photo_uv.outputs['UV'], photo.inputs['Vector'])
    pristine = intact_enamel_group(photo.image)
    for material, shader in ((clean, clean.node_tree.nodes['Principled BSDF']), (worn, paint)):
        sample = node(material.node_tree, 'ShaderNodeGroup', 'Intact grey film', -290, 655)
        sample.node_tree = pristine
        material.node_tree.links.new(sample.outputs['Pigment'], shader.inputs['Base Color'])
        material.node_tree.links.new(sample.outputs['Roughness'], shader.inputs['Roughness'])
    # Within the exposed steel only, the real photograph also controls polish.
    # Intact paint and all inner faces are independent of the photo's lighting.
    grey = node(tree, 'ShaderNodeRGBToBW', 'Photographed surface value', -780, -560)
    rough = node(tree, 'ShaderNodeMapRange', 'Local polish within exposed steel', -500, -530)
    rough.inputs['From Min'].default_value, rough.inputs['From Max'].default_value = .035, .64
    rough.inputs['To Min'].default_value, rough.inputs['To Max'].default_value = .44, .24
    tree.links.new(photo.outputs['Color'], grey.inputs[0])
    tree.links.new(grey.outputs[0], rough.inputs['Value'])
    tree.links.new(rough.outputs[0], metal.inputs['Roughness'])

    # The three editable masks are literal area fractions that sum to one at
    # each texel. An unset shader socket carries a zero closure in Cycles.
    weighted = []
    for channel, surface, y in [('paint', paint, 650), ('steel', metal, 300), ('oxide', oxide, -100)]:
        fraction = node(tree, 'ShaderNodeMixShader', 'Area fraction • '+channel, 365, y)
        tree.links.new(textures[channel].outputs['Color'], fraction.inputs[0])
        tree.links.new(surface.outputs[0], fraction.inputs[2])
        weighted.append(fraction)
    combined = node(tree, 'ShaderNodeAddShader', 'Coating and steel', 570, 510)
    tree.links.new(weighted[0].outputs[0], combined.inputs[0])
    tree.links.new(weighted[1].outputs[0], combined.inputs[1])
    all_surfaces = node(tree, 'ShaderNodeAddShader', 'Finish and local oxide', 755, 315)
    tree.links.new(combined.outputs[0], all_surfaces.inputs[0])
    tree.links.new(weighted[2].outputs[0], all_surfaces.inputs[1])
    tree.links.new(all_surfaces.outputs[0], output.inputs['Surface'])
    for n in tree.nodes:
        n.select = False
    tree.nodes.active = textures['paint']
    textures['paint'].select = True
    return clean, worn


def apply(ctx):
    visor = ctx.obj(VISOR)
    grid = outer_grid(visor)
    soften_pressing(visor, grid)
    photo_registration(visor, grid)
    bake_projection(visor, ctx.texture_dir)
    clean, worn = grey_materials(ctx)
    visor.data.materials[0] = worn
    casing_hardware(ctx, visor, grid, clean)
    # The original trunnion body and roof mounting are dark cast/turned metal.
    # The former generic finish scattered orange flecks on their broad faces.
    # Keep cast, machined, gunmetal and bronze as separate physical materials.
    casing, _ = basic('Head casing | manganese casting, sealed', (.194, .177, .151), .88, .48)
    gunmetal, _ = basic('Head casing | blued instrument housing', (.094, .093, .090), .91, .43)
    bearing, _ = basic('Head casing | ground bearing steel', (.395, .383, .356), 1., .30)
    for label in ('roof mounting flange', 'stationary bearing housing', 'yoke saddle',
                  'port saddle ear', 'starboard saddle ear', 'twin-gland roof box',
                  'inboard deck feed-through', 'outboard deck feed-through'):
        ctx.obj(PREFIX + label).data.materials[0] = casing
    for label in ('trunnion-bored instrument casting', 'port keeper screw', 'starboard keeper screw',
                  'inboard rear plug seat', 'outboard rear plug seat',
                  *(f'azimuth flange screw {i}' for i in range(1, 5))):
        ctx.obj(PREFIX + label).data.materials[0] = gunmetal
    for label in ('rotating spindle and thrust shoulder', 'transverse elevation axle',
                  'port bearing keeper', 'starboard bearing keeper',
                  'inboard deck gland nut', 'outboard deck gland nut'):
        ctx.obj(PREFIX + label).data.materials[0] = bearing


def finish(ctx):
    """Place untouched photo regions once, after the new joint's metric UV pack."""
    visor = ctx.obj(VISOR)
    yaw = ctx.obj(YAW)
    for obj in (visor, ctx.obj(BLISTER), ctx.obj(PREFIX+'port removable visor return'),
                ctx.obj(PREFIX+'starboard removable visor return'), ctx.obj(JOINT)):
        mesh = obj.data
        layer = mesh.uv_layers.new(name=INTACT_UV, do_init=False)
        src = mesh.uv_layers['Projection']
        origin = tile_origin(obj['projection_tile'])
        for li, loop in enumerate(mesh.loops):
            if obj == visor:
                local = obj.matrix_world @ mesh.vertices[loop.vertex_index].co - REST[yaw.name]
                u = .04 + .92*(local.dot(ACROSS)+.317)/.634
                v = .680 + .280*(local.dot(BACK)+.422)/.682
            else:
                x, y = src.data[li].uv
                u = .035 + .93*(x - origin[0])
                v0, h = (.286, .055) if obj.name == JOINT else (.044, .221)
                v = v0 + h*(y - origin[1])
            layer.data[li].uv = (u, v)
        src.active = src.active_render = True


def packed_rgb(image):
    data = image.packed_file.data
    chunks, pos = [], 8
    while pos+12 <= len(data):
        size, tag = struct.unpack_from('>I4s', data, pos)
        if tag == b'IDAT':
            chunks.append(data[pos+8:pos+8+size])
        pos += 12 + size
    rows = np.frombuffer(zlib.decompress(b''.join(chunks)), np.uint8).reshape(TILE_SIZE, 1+3*TILE_SIZE)
    if rows[:, 0].any():
        pixels = np.empty(len(image.pixels), dtype=np.float32)
        image.pixels.foreach_get(pixels)
        return np.rint(255*pixels.reshape(TILE_SIZE, TILE_SIZE, -1)[:, :, :3]).astype(np.uint8)
    return rows[::-1, 1:].reshape(TILE_SIZE, TILE_SIZE, 3)


def metric_mesh_check(obj):
    mesh = obj.data
    mesh.calc_loop_triangles()
    uv = np.empty(len(mesh.loops)*2, np.float32)
    mesh.uv_layers['Projection'].data.foreach_get('uv', uv)
    uv = uv.reshape(-1, 2) - tile_origin(1026)
    assert mesh.uv_layers.active.name == 'Projection' and obj['projection_tile'] == 1026
    assert np.min(uv) > 0. and np.max(uv) < 1.
    uses = np.zeros(len(mesh.edges), np.int32)
    signed = np.zeros(len(mesh.edges), np.int32)
    for poly in mesh.polygons:
        for a, b in zip(poly.loop_indices, [*poly.loop_indices[1:], poly.loop_indices[0]]):
            edge = mesh.loops[a].edge_index
            uses[edge] += 1
            signed[edge] += 1 if mesh.loops[b].vertex_index > mesh.loops[a].vertex_index else -1
    assert np.all(uses == 2) and np.all(signed == 0), 'Open or inconsistent mesh: ' + obj.name
    area_uv, area_mesh = 0., 0.
    for tri in mesh.loop_triangles:
        a, b, c = uv[list(tri.loops)]
        area_uv += abs((b[0]-a[0])*(c[1]-a[1]) - (c[0]-a[0])*(b[1]-a[1])) * .5
        area_mesh += tri.area
    return {'name': obj.name, 'faces': len(mesh.polygons), 'closed_oriented': True,
            'metric_uv_px_per_m': round(float(TILE_SIZE*math.sqrt(area_uv/area_mesh)), 2)}


def verify():
    """Read actual packed maps and geometry from the currently open saved model."""
    obj = bpy.data.objects[VISOR]
    sheet = sample_geometry(obj, obj.active_material)
    mesh = sheet[0]
    original_uv = np.empty(len(mesh.loops)*2, np.float32)
    original_co = np.empty(len(mesh.vertices)*3, np.float32)
    mesh.uv_layers['Projection'].data.foreach_get('uv', original_uv)
    mesh.vertices.foreach_get('co', original_co)
    uv_hash = hashlib.sha256(original_uv.tobytes()).hexdigest()
    shape_hash = hashlib.sha256(original_co.tobytes()).hexdigest()
    # Independent fingerprints taken from BlueEnamelMech_Refined.blend.
    assert uv_hash == 'b96e185565eae4f3036607684673d81d37fa3c3100a5a282443fcc9e998791d3'
    assert shape_hash == '9d4865c71f699e73a06f8b666adece455585c4573bafd7cb5ac74df16b98b0a1'
    tree = obj.active_material.node_tree
    nodes = tree.nodes
    tex = {key: nodes['Head ' + key] for key in CHANNELS}
    images = {key: n.image for key, n in tex.items()}
    images['source'] = nodes['Head projected photograph'].image
    projection = nodes['Projection UV • retained 1007']
    offset = nodes['Tile 1007 to image']
    normal = nodes['Coating step • tangent']
    assert obj['projection_tile'] == 1007 and mesh.uv_layers.active.name == 'Projection'
    assert projection.uv_map == normal.uv_map == 'Projection' and normal.space == 'TANGENT'
    assert offset.inputs[0].links[0].from_node == projection and offset.operation == 'SUBTRACT'
    assert tuple(offset.inputs[1].default_value) == (*tile_origin(1007), 0.)
    for key, image in images.items():
        relative = image.filepath.replace('\\', '/')
        assert image.packed_file and relative.startswith('//Textures/ArmorDetail/Head_')
        assert image.packed_files[0].filepath.replace('\\', '/') == relative
        if key != 'source':
            assert tuple(image.size) == (4096, 4096) and image.colorspace_settings.name == 'Non-Color'
            assert tex[key].inputs['Vector'].links[0].from_node == offset
    photo = nodes['Head projected photograph']
    assert tuple(images['source'].size) == (PHOTO_W, PHOTO_H) and photo.extension == 'CLIP'
    assert photo.inputs['Vector'].links[0].from_node.uv_map == PHOTO_UV
    assert nodes['Photographed surface value'].inputs[0].links[0].from_node == photo
    assert nodes['Local polish within exposed steel'].inputs['Value'].links[0].from_node == nodes['Photographed surface value']
    assert nodes['Bare steel'].inputs['Roughness'].links[0].from_node == nodes['Local polish within exposed steel']
    assert normal.inputs['Color'].links[0].from_node == tex['normal']
    film = nodes['Intact grey film']
    intact_sample = film.node_tree.nodes['Unused intact fields of the original']
    assert intact_sample.image == images['source'] and intact_sample.extension == 'CLIP'
    assert nodes['Grey enamel'].inputs['Base Color'].links[0].from_node == film
    assert nodes['Grey enamel'].inputs['Roughness'].links[0].from_node == film
    for key, name in [('paint', 'Grey enamel'), ('steel', 'Bare steel'), ('oxide', 'Iron oxide')]:
        area = nodes['Area fraction • '+key]
        assert area.inputs[0].links[0].from_node == tex[key] and area.inputs[2].links[0].from_node == nodes[name]
        assert nodes[name].inputs['Normal'].links[0].from_node == normal
    assert nodes['Grey enamel'].inputs['Coat Normal'].links[0].from_node == normal
    assert nodes['Material Output'].inputs['Surface'].links[0].from_node == nodes['Finish and local oxide']
    wear = {k: packed_mask(images[k]) for k in ('paint', 'steel', 'oxide')}
    assert np.all(wear['paint'].astype(np.uint16) + wear['steel'] + wear['oxide'] == 255)
    report = {label: dict(surface_cm2=0., steel_cm2=0., oxide_cm2=0.) for label in
              ('0–4 mm', '4–10 mm', '10–20 mm', '20–35 mm', '35–45 mm', 'over 45 mm', 'inner lining')}
    by_source = {'0–35% (port)': 0., '35–72% (brow)': 0., '72–100% (starboard)': 0.}
    max_worn, tilt_count, peak_tilt = 0., 0, 0.
    distance = np.empty(len(mesh.loops), np.float32)
    mesh.attributes[DISTANCE].data.foreach_get('value', distance)
    role = mesh.attributes[FACE_ROLE]
    loop_face = np.empty(len(mesh.loops), np.int32)
    for poly in mesh.polygons:
        loop_face[list(poly.loop_indices)] = role.data[poly.index].value
    source_xy = read_positions(obj)
    rgb = packed_rgb(images['normal'])
    bins = np.array([.004, .010, .020, .035, .045])
    for ys, xs, w1, w2, pts, loops, _, _, det in triangle_samples(*sheet):
        area = np.linalg.norm(np.cross(pts[1]-pts[0], pts[2]-pts[0])) / abs(det) * 10000.
        coat = wear['paint'][ys, xs]
        steel = wear['steel'][ys, xs]/255.
        oxide = wear['oxide'][ys, xs]/255.
        d = distance[loops]
        gap = np.abs(d[0] + w1*(d[1]-d[0]) + w2*(d[2]-d[0]))
        indices = np.searchsorted(bins, gap) if loop_face[loops[0]] else np.full(len(ys), 6)
        for i, values in enumerate(report.values()):
            m = indices == i
            values['surface_cm2'] += int(m.sum())*area
            values['steel_cm2'] += float(np.sum(steel[m]))*area
            values['oxide_cm2'] += float(np.sum(oxide[m]))*area
        active = coat < 128
        if active.any():
            max_worn = max(max_worn, float(gap[active].max()))
        xx = source_xy[loops, 0]/(PHOTO_W-1)
        position = xx[0] + w1*(xx[1]-xx[0]) + w2*(xx[2]-xx[0])
        sector = np.searchsorted((.35, .72), position)
        for i, key in enumerate(by_source):
            by_source[key] += float(np.sum((steel+oxide)[sector==i]))*area
        nz = np.clip((rgb[ys, xs, 2].astype(np.float32)-127.5)/127.5, 0., 1.)
        tilt_count += int(np.sum(nz < math.cos(math.radians(5))))
        peak_tilt = max(peak_tilt, math.degrees(math.acos(float(nz.min()))))
    mesh.free_tangents()
    assert report['over 45 mm']['steel_cm2'] + report['over 45 mm']['oxide_cm2'] < .0001
    assert report['inner lining']['steel_cm2'] + report['inner lining']['oxide_cm2'] < .0001
    assert max_worn > .004 and tilt_count > 50 and by_source['0–35% (port)'] > by_source['72–100% (starboard)']
    joint = bpy.data.objects[JOINT]
    bend = next(m for m in joint.modifiers if m.type == 'SIMPLE_DEFORM')
    assert bend.deform_method == 'BEND' and bend.show_render and bend.show_viewport
    evaluated = joint.evaluated_get(bpy.context.evaluated_depsgraph_get())
    formed = BVHTree.FromPolygons([evaluated.matrix_world @ v.co for v in evaluated.data.vertices],
                                  [list(p.vertices) for p in evaluated.data.polygons])
    reference = np.array(joint['installed_centerline']).reshape(-1, 3)
    deviation = max(formed.find_nearest(V(p))[3] for p in reference)
    assert deviation < .004, f'Folded joint seat error {1000*deviation:.3f} mm'
    exterior = [bpy.data.objects[name] for name in (BLISTER, PREFIX+'port removable visor return',
                                                   PREFIX+'starboard removable visor return')]
    assert all(o.active_material.name == 'Head casing | satin grey enamel' for o in exterior)
    intact_bounds = {}
    for part in (obj, *exterior, joint):
        layer = part.data.uv_layers[INTACT_UV]
        values = np.empty(len(layer.data)*2, np.float32)
        layer.data.foreach_get('uv', values)
        vv = values.reshape(-1, 2)[:, 1]
        assert vv.min() > .66 if part == obj else vv.max() < .35
        intact_bounds[part.name] = [round(float(vv.min()), 5), round(float(vv.max()), 5)]
    assert not any(n.type in {'TEX_NOISE', 'TEX_VORONOI'} for n in tree.nodes)
    hardware = [o for o in bpy.data.objects if o.type == 'MESH' and o.get('armor_detail_pass') == 'head_edge']
    assert len(hardware) == 5 and all(o.parent == obj.parent for o in hardware)
    return dict(visor=obj.name, painting_uv='Projection', tile=1007, source_uv=PHOTO_UV,
                source_binding='Single non-wrapping mesh-corner UV strip, fixed in the articulated visor',
                source_image_drives='Exposed-steel roughness live; original chip boundaries baked to Projection',
                source_span_mm=round(obj['edge_projection_m']*1000., 2), coating_step_mm=1000*PAINT_M,
                max_majority_exposed_distance_mm=round(max_worn*1000., 2),
                wear_by_distance={k: {key: round(float(v), 5) for key, v in entry.items()} for k, entry in report.items()},
                exposed_area_by_source_cm2={k: round(float(v), 4) for k, v in by_source.items()},
                normal_texels_above_5_deg=tilt_count, max_normal_tilt_deg=round(peak_tilt, 2),
                images={k: {'path': i.filepath.replace('\\', '/'), 'size': list(i.size), 'packed': bool(i.packed_file),
                            'color_space': i.colorspace_settings.name} for k, i in images.items()},
                clean_outer_covers=[o.name for o in exterior], new_metric_tile=joint['projection_tile'],
                original_projection_sha256=uv_hash, original_visor_geometry_sha256=shape_hash,
                intact_photo_v_bounds=intact_bounds,
                added_closed_meshes=[metric_mesh_check(o) for o in hardware],
                cover_fold_angle_degrees=round(math.degrees(bend.angle), 3),
                max_folded_joint_seat_error_mm=round(1000*deviation, 3))
