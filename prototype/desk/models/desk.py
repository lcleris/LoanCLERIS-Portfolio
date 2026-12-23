# Builds desk.glb: the desk, monitor, keyboard, mouse and lamp of the Desk scene, in the product look.
# Run from the repository root:
#   ~/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python prototype/desk/models/desk.py
# Positions and sizes are written in the units and axes of scene.js (y up, z towards the visitor),
# so a number here is the same number there. Colours are 0xRRGGBB integers.
import bpy, math, os, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
D = 1.5   # height of the desk top, as in scene.js
S = bpy.context.scene
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()

def lin(h):   # 0xRRGGBB in sRGB -> linear rgba
    c = [(h >> s & 255) / 255 for s in (16, 8, 0)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

def mat(name, colour, rough, metal=0, coat=0, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(colour)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .3 if name == 'wood' else .03
    if emit: b.inputs['Emission Color'].default_value = lin(colour); b.inputs['Emission Strength'].default_value = emit
    return m

M = {
    'wood':   mat('wood', 0x6B4630, .42, coat=.25),
    'steel':  mat('steel', 0x161719, .45, 1),      # powder-coated legs
    'alu':    mat('alu', 0xC4C6CA, .3, 1),         # monitor shell and stand, keyboard case, lamp: black would vanish on the dark page
    'glass':  mat('glass', 0x060607, .08, coat=1),
    'key':    mat('key', 0x26272B, .62),
    'sakura': mat('sakura', 0xFFB7C9, .62),        # scene.js gives it the token colour
    'mouse':  mat('mouse', 0x141517, .38),
    'glow':   mat('glow', 0xFFE2B8, .5, emit=1),   # the light strip of the lamp
}

def at(x, y, z): return (x, -z, y)   # scene.js axes -> Blender axes

def finish(o, m, bevel, seg, parent):
    o.data.materials.append(M[m])
    for p in o.data.polygons: p.use_smooth = True
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
        w = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    if parent: o.parent = parent
    return o

def box(m, w, h, d, x, y, z, bevel=.004, seg=3, turn=0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at(x, y, z), rotation=(0, 0, turn))
    o = bpy.context.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(scale=True)
    return finish(o, m, bevel, seg, parent)

def cyl(m, r, h, x, y, z, bevel=.003, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=48, location=at(x, y, z))
    return finish(bpy.context.object, m, bevel, 3, parent)

def empty(x, y, z, tilt=0, turn=0):
    bpy.ops.object.empty_add(location=at(x, y, z), rotation=(tilt, 0, turn)); return bpy.context.object

# ── Desk: a walnut top on four steel legs ──
top = box('wood', 4, .08, 1.9, 0, D - .04, 0, .014, 4)
for x in (-1.82, 1.82):
    for z in (-.8, .8): box('steel', .08, D - .08, .08, x, (D - .08) / 2, z, .008)
box('steel', 3.56, .06, .05, 0, D - .13, -.8, .006)

# ── Monitor: scene.js lays its screen picture (1.74 x .98) on the glass, at z = .0315 from the stand ──
mon = empty(0, D, -.6)
box('alu', 1.78, 1.02, .045, 0, .95, .005, .012, 4, parent=mon)
box('glass', 1.768, 1.008, .003, 0, .95, .0285, .001, 2, parent=mon)
box('alu', .11, .62, .035, 0, .33, -.045, .008, parent=mon)
box('alu', .62, .022, .42, 0, .011, -.02, .006, parent=mon)

# ── Keyboard: a wedge case, five rows of caps on its slope, three blossom keys for the three daily tools ──
KW, KD, PITCH, SLOPE = .81, .29, .052, math.radians(4)
case = box('alu', KW, .03, KD, 0, D + .015, .3, 0)
for v in case.data.vertices:   # raise the back edge of the top: the case becomes a wedge
    if v.co.z > 0 and v.co.y > 0: v.co.z += KD * math.tan(SLOPE)
finish(case, 'alu', .008, 3, None); case.data.materials.pop()
slope = empty(0, D + .03, .3 + KD / 2, tilt=SLOPE)
PINK = {(1, 4), (2, 6), (1, 9)}
caps = []
def cap(m, w, col, row):
    o = box(m, w, .02, .046, 0, 0, 0, 0, parent=slope)
    o.location = ((col - 7) * PITCH, (4 - row) * PITCH + .041, .008); caps.append(o)
for row in range(5):
    for col in range(15):
        if row == 4 and 4 <= col <= 9: continue
        cap('sakura' if (row, col) in PINK else 'key', .046, col, row)
cap('key', PITCH * 5 + .046, 6.5, 4)   # space bar
bpy.ops.object.select_all(action='DESELECT')
for o in caps: o.select_set(True)
bpy.context.view_layer.objects.active = caps[0]; bpy.ops.object.join()
keys = bpy.context.object
b = keys.modifiers.new('bevel', 'BEVEL'); b.width = .006; b.segments = 2; b.limit_method = 'ANGLE'

# ── Mouse: half of a squashed sphere, the other half is inside the desk ──
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=40, ring_count=20, location=at(.62, D, .34), rotation=(0, 0, -.14))
ms = bpy.context.object; ms.scale = (.066, .118, .072); bpy.ops.object.transform_apply(scale=True); finish(ms, 'mouse', 0, 0, None)

# ── Lamp: a foot, a pole and a bar that reaches over the right of the desk ──
arm = empty(1.02, D, -.8, turn=math.radians(-46))
cyl('alu', .13, .02, 0, .01, 0, .005, parent=arm)
cyl('alu', .014, .95, 0, .495, 0, 0, parent=arm)
box('alu', .66, .028, .075, .29, .975, 0, .01, parent=arm)
box('glow', .56, .004, .045, .31, .9595, 0, .001, 2, parent=arm)

# ── The top gets one picture: the grain, with the contact shadow of what stands on it ──
def uvs(o):   # the top face fills the picture; the edges and the underside reuse it
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    uv = o.data.uv_layers.active.data
    for l in o.data.loops:
        v = o.data.vertices[l.vertex_index].co
        uv[l.index].uv = ((v.x + 2) / 4, (v.y + .95) / 1.9)

def wood_nodes(m):
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.6, 10, 10)
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.5; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .62
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = .28; ramp.color_ramp.elements[1].position = .76
    ramp.color_ramp.elements[0].color = lin(0x472C1B); ramp.color_ramp.elements[1].color = lin(0x7E563A)
    l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], nz.inputs['Vector']); l.new(nz.outputs[0], ramp.inputs[0])
    l.new(ramp.outputs[0], b.inputs['Base Color'])
    return b

def bake(o, kind, **kw):
    img = bpy.data.images.new(kind, 2048, 1024)
    node = o.active_material.node_tree.nodes.new('ShaderNodeTexImage'); node.image = img
    o.active_material.node_tree.nodes.active = node
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type=kind, margin=8, **kw)
    px = np.empty(2048 * 1024 * 4, dtype=np.float32); img.pixels.foreach_get(px)
    o.active_material.node_tree.nodes.remove(node); bpy.data.images.remove(img)
    return px.reshape(-1, 4)

uvs(top); bsdf = wood_nodes(M['wood'])
S.render.engine = 'CYCLES'; S.cycles.samples = 64; S.cycles.device = 'CPU'
S.world = bpy.data.worlds.new('w'); S.world.light_settings.distance = .22
grain = bake(top, 'DIFFUSE', pass_filter={'COLOR'}); S.cycles.samples = 256
shade = bake(top, 'AO')
grain[:, :3] *= .25 + .75 * shade[:, :3]; grain[:, 3] = 1
img = bpy.data.images.new('desk-top', 2048, 1024); img.pixels.foreach_set(grain.ravel())
img.filepath_raw = os.path.join(tempfile.mkdtemp(), 'desk-top.png'); img.file_format = 'PNG'; img.save()
n, l = M['wood'].node_tree.nodes, M['wood'].node_tree.links
for x in [x for x in n if x.type in ('TEX_NOISE', 'VALTORGB', 'MAPPING', 'TEX_COORD')]: n.remove(x)
tex = n.new('ShaderNodeTexImage'); tex.image = img; l.new(tex.outputs['Color'], bsdf.inputs['Base Color'])

bpy.ops.export_scene.gltf(filepath=os.path.join(HERE, 'desk.glb'), export_format='GLB', export_apply=True,
                          export_image_format='JPEG', export_image_quality=82, export_cameras=False, export_lights=False)
print('BUILD_OK', os.path.getsize(os.path.join(HERE, 'desk.glb')), 'bytes')
