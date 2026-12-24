"""Lights one toy room and exports it.

blender -b --factory-startup --python models/bake.py -- <room> <out folder> [--look]

Writes <room>.glb and three pictures of light as .npy (the room, the room emptied, what stands in
it), which models/light.py turns into .webp. `cats` has no walls, and so the last picture only.
`--look` renders one still of the models and stops.
"""

import math
import os
import random
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import rooms  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1 :]
ROOM, OUT, LOOK = args[0], args[1], "--look" in args
SAMPLES, ATLAS = 128, 2048
SHELL = ("floor", "right", "left")

scene = bpy.context.scene
random.seed(4)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
dict(rooms.ROOMS)[ROOM]()


def joined(name, thing):
    materials, bm = [], bmesh.new()
    for part in thing["parts"]:
        first = len(bm.faces)
        bm.from_mesh(part)
        material = part.materials[0]
        if material not in materials:
            materials.append(material)
        bm.faces.ensure_lookup_table()
        for face in bm.faces[first:]:
            face.material_index = materials.index(material)
    bm.transform(thing["place"].inverted())
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for material in materials:
        mesh.materials.append(material)
    done = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(done)
    done.matrix_world = thing["place"]
    return done


objects = {name: joined(name, thing) for name, thing in kit.things.items() if thing["parts"]}


def area(at, towards, power, size, colour):
    light = bpy.data.lights.new("area", "AREA")
    light.energy, light.size, light.color = power, size, colour
    lamp = bpy.data.objects.new("area", light)
    scene.collection.objects.link(lamp)
    lamp.location = at
    lamp.rotation_euler = (Vector(towards) - Vector(at)).to_track_quat("-Z", "Y").to_euler()


def sun(at, power, size, colour):
    light = bpy.data.lights.new("sun", "SUN")
    light.energy, light.angle, light.color = power, math.radians(size), colour
    lamp = bpy.data.objects.new("sun", light)
    scene.collection.objects.link(lamp)
    lamp.rotation_euler = Vector(at).to_track_quat("Z", "Y").to_euler()


if ROOM == "cats":
    # The lamps of a room, from too far to tell one cat from the next, and one below: a cat leaps.
    sun((3.4, -3.2, 6.2), 2.3, 12, (1, 0.93, 0.86))
    sun((-1.5, -6, 2.5), 0.9, 35, (0.78, 0.72, 1))
    sun((6.5, 0, 2), 0.6, 35, (1, 0.8, 0.85))
    sun((-2, -1, -5), 0.7, 60, (1, 0.84, 0.9))
else:
    area((3.4, -3.2, 6.2), (0, 0.2, 0.4), 430, 1.5, (1, 0.93, 0.86))
    area((-1.5, -6, 2.5), (0, 0, 0.8), 95, 4, (0.78, 0.72, 1))
    area((6.5, 0, 2), (0, 0, 0.8), 70, 4, (1, 0.8, 0.85))
scene.world = bpy.data.worlds.new("world")
scene.world.use_nodes = True
sky = scene.world.node_tree.nodes["Background"]
sky.inputs[0].default_value = (0.62, 0.55, 0.95, 1)
sky.inputs[1].default_value = 0.36

scene.render.engine = "CYCLES"
scene.cycles.samples = 24 if LOOK else SAMPLES
scene.cycles.device = "GPU"
scene.cycles.sample_clamp_indirect = 5
scene.view_settings.view_transform = "Standard"
cycles = bpy.context.preferences.addons["cycles"].preferences
cycles.compute_device_type = "METAL"
cycles.get_devices()
for device in cycles.devices:
    device.use = True

if LOOK:
    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    camera.data.lens = 62
    scene.collection.objects.link(camera)
    camera.location = (8.6, -8.6, 6.4)
    camera.rotation_euler = (Vector((0, 0, 1.25)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = camera
    scene.render.resolution_x = scene.render.resolution_y = 900
    scene.cycles.use_denoising = True
    scene.render.filepath = f"{OUT}/{ROOM}-look.png"
    bpy.ops.render.render(write_still=True)
    print("LOOK_OK", ROOM)
    sys.exit()


def select(group):
    bpy.ops.object.select_all(action="DESELECT")
    for item in group:
        item.select_set(True)
    bpy.context.view_layer.objects.active = group[0]


def bake(group, name, size, margin=None):
    """Bakes one joined copy: Blender bakes the whole picture once for each object."""
    copies = []
    for item in group:
        copy = item.copy()
        copy.data = item.data.copy()
        scene.collection.objects.link(copy)
        copy.hide_render = False
        copies.append(copy)
    hidden = [item.hide_render for item in group]
    for item in group:
        item.hide_render = True
    select(copies)
    if len(copies) > 1:
        bpy.ops.object.join()
    copy = bpy.context.view_layer.objects.active
    image = bpy.data.images.new(name, size, size, float_buffer=True)
    targets = []
    for material in {slot.material for slot in copy.material_slots}:
        node = material.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = image
        material.node_tree.nodes.active = node
        targets.append((material, node))
    bpy.ops.object.bake(type="COMBINED", pass_filter={"DIRECT", "INDIRECT", "DIFFUSE", "EMIT"}, margin=max(4, size // 256) if margin is None else margin)
    for material, node in targets:
        material.node_tree.nodes.remove(node)
    pixels = np.empty(size * size * 4, np.float32)
    image.pixels.foreach_get(pixels)
    bpy.data.objects.remove(copy)
    for item, was in zip(group, hidden):
        item.hide_render = was
    return pixels.reshape(size, size, 4)[::-1, :, :3].astype(np.float16)


def save(name, light):
    np.save(f"{OUT}/{ROOM}-{name}.npy", light)


walls = [o for name, o in objects.items() if name in SHELL]
standing = [o for name, o in objects.items() if name not in (*SHELL, "display")]
for group, margin in ((walls, 0.004), (standing, 0.0015)):
    if not group:
        continue
    select(group)
    for item in group:
        item.data.uv_layers.new(name="UVMap")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=margin, area_weight=0.2)
    bpy.ops.object.mode_set(mode="OBJECT")

if "display" in objects:
    mesh = objects["display"].data
    layer = mesh.uv_layers.new(name="UVMap")
    radius = 2.087
    half = math.asin(max(v.co.x for v in mesh.vertices) / radius)
    low, high = min(v.co.z for v in mesh.vertices), max(v.co.z for v in mesh.vertices)
    for loop in mesh.loops:
        co = mesh.vertices[loop.vertex_index].co
        layer.data[loop.index].uv = (math.asin(co.x / radius) / half / 2 + 0.5, (co.z - low) / (high - low))

# Baked without the things beside it that move in the page: their shadow would stay behind.
APART = {
    "rug": ("chair", "luna"),
    "chair": ("loan",),
    "tower": ("cat",),
    "post": ("luna",),
    "luna": ("luna-head",),
    "luna-head": ("luna",),
    "cat": ("head",),
    "head": ("cat",),
    "bowl": ("whisk",),
    "ship": ("cargo",),
    **({"bench": ("ship", "crab", "palm")} if ROOM == "stack" else {}),
}
# They leave the room for good, at times: no shadow of them on its walls.
LEAVING = {"desk": ("loan", "cat", "luna"), "stack": ("ship", "crab", "palm")}.get(ROOM, ())
# Baked with these pulled out: no light reaches the inside of a closed drawer.
DRAWERS = ("drawer-1", "drawer-2", "drawer-3")
PULLED = {"drawers": DRAWERS, **{name: (name,) for name in DRAWERS}}


def hangs(name, root):
    carrier = kit.things[name]["on"]
    return name == root or bool(carrier) and hangs(carrier, root)


def keep_coat(item, by):
    """A coat is painted by its place in the room: it goes along with the thing that wears it."""
    for material in item.data.materials:
        tree = material.node_tree
        for link in [link for link in tree.links if link.from_node.type == "NEW_GEOMETRY"]:
            back = tree.nodes.new("ShaderNodeVectorMath")
            back.operation = "SUBTRACT"
            back.inputs[1].default_value = (by, 0, 0)
            target = link.to_socket
            tree.links.new(link.from_socket, back.inputs[0])
            tree.links.new(back.outputs[0], target)


if walls:
    gone = [o for name, o in objects.items() if any(hangs(name, root) for root in LEAVING)]
    for item in gone:
        item.hide_render = True
    save("shell", bake(walls, "shell", ATLAS // 2))
    for item in gone:
        item.hide_render = False
# Each part of a cat moves on its own: lit far from the others, it keeps no shadow of them.
spread = standing if ROOM == "cats" else ()
for i, item in enumerate(spread):
    item.location.x += 4 * i
    keep_coat(item, 4 * i)
light = bake(standing, "things", ATLAS)
for i, item in enumerate(spread):
    item.location.x -= 4 * i
bpy.context.view_layer.update()
for still in objects:
    away, pulled = APART.get(still, ()), [objects[name] for name in PULLED.get(still, ()) if name in objects]
    moving = [o for name, o in objects.items() if name != still and any(hangs(name, root) for root in away)]
    if not moving and not pulled:
        continue
    for item in moving:
        item.hide_render = True
    for item in pulled:
        item.location.y -= 0.5
    # Two pixels past the edge, and no further: the next island starts at three.
    alone = bake([objects[still]], still, ATLAS, 2)
    light = np.where(alone.max(2, keepdims=True) > 0, alone, light)
    for item in moving:
        item.hide_render = False
    for item in pulled:
        item.location.y += 0.5
save("things", light)
if walls:
    for item in objects.values():
        item.hide_render = item not in walls
    save("empty", bake(walls, "empty", ATLAS // 2))

# Every object hangs from an empty at the point it stands on: compression may move a mesh, never
# the empty, and the site scales and turns the empties.
pivots = {}
for name, item in objects.items():
    pivot = bpy.data.objects.new(name, None)
    scene.collection.objects.link(pivot)
    pivot.matrix_world = item.matrix_world
    pivots[name] = pivot
bpy.context.view_layer.update()
for name, item in objects.items():
    item.name = f"{name}-mesh"
    pivots[name].name = name
    item.parent = pivots[name]
    item.matrix_parent_inverse = Matrix.Identity(4)
    item.matrix_basis = Matrix.Identity(4)
    carrier = kit.things[name]["on"]
    if carrier:
        pivots[name].parent = pivots[carrier]
        pivots[name].matrix_parent_inverse = pivots[carrier].matrix_world.inverted()
    # After the bake: it joins copies of the objects, and that breaks their shapes.
    thing = kit.things[name]
    if thing["shapes"]:
        item.shape_key_add(name="rest")
    for shape, move in thing["shapes"].items():
        key = item.shape_key_add(name=shape, from_mix=False)
        for point in key.data:
            point.co = Vector(move(*(point.co / thing["scale"]))) * thing["scale"]
select([*objects.values(), *pivots.values()])
bpy.ops.export_scene.gltf(
    filepath=f"{OUT}/{ROOM}.glb",
    export_format="GLB",
    use_selection=True,
    export_normals=False,
    export_morph_normal=False,
    export_materials="NONE",
    export_yup=True,
)
print("BAKE_OK", ROOM)
