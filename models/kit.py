import math

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

INK, WHITE, LILAC, CREAM, COPPER = 0x2A2438, 0xF7F2F6, 0xE4D8F2, 0xF6DDBB, 0xE87B4A
MINT, CORAL, SUN, VIOLET, PINK = 0x62D8C6, 0xFF6B57, 0xFFC23C, 0x7A63E0, 0xF2568C
LEAF, WOOD, SLATE, SKY = 0x2FB39B, 0xEFC78F, 0x3A3252, 0x8BD9F0

things = {}
_materials = {}
_now = None


def linear(colour):
    channels = [(colour >> shift & 255) / 255 for shift in (16, 8, 0)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels] + [1]


def lit(colour, glow=0):
    key = (colour, glow)
    if key not in _materials:
        material = bpy.data.materials.new(f"{colour:06x}-{glow}")
        material.use_nodes = True
        inputs = material.node_tree.nodes["Principled BSDF"].inputs
        inputs["Base Color"].default_value = linear(colour)
        inputs["Roughness"].default_value = 0.65
        inputs["Specular IOR Level"].default_value = 0.2
        if glow:
            inputs["Emission Color"].default_value = linear(colour)
            inputs["Emission Strength"].default_value = glow
        _materials[key] = material
    return _materials[key]


def coat(base, spots, wobble=0.05):
    """Fur painted in the axes of the thing in hand. A spot is (x, y, z, its three radii, colour)."""
    material = bpy.data.materials.new("coat")
    material.use_nodes = True
    tree = material.node_tree
    shader = tree.nodes["Principled BSDF"]
    shader.inputs["Roughness"].default_value = 0.65
    shader.inputs["Specular IOR Level"].default_value = 0.2

    def node(kind, *sources, **settings):
        made = tree.nodes.new(f"ShaderNode{kind}")
        for name, value in settings.items():
            setattr(made, name, value)
        for socket, source in zip(made.inputs, sources):
            if isinstance(source, bpy.types.NodeSocket):
                tree.links.new(source, socket)
            elif source is not None:
                socket.default_value = source
        return made

    # The position in the room, not in the object: the bake joins the objects.
    place, turn, size = _now["matrix"].inverted().decompose()
    at = node("Mapping", node("NewGeometry").outputs["Position"], place, turn.to_euler(), size).outputs[0]
    noise = node("TexNoise", at)
    noise.inputs["Scale"].default_value = 9
    shift = node("VectorMath", noise.outputs["Color"], (0.5, 0.5, 0.5), operation="SUBTRACT").outputs[0]
    shift = node("VectorMath", shift, (wobble * 2,) * 3, operation="MULTIPLY").outputs[0]
    at = node("VectorMath", at, shift, operation="ADD").outputs[0]
    colour = node("RGB").outputs[0]
    colour.default_value = linear(base)
    for x, y, z, rx, ry, rz, paint in spots:
        near = node("VectorMath", at, (x, y, z), operation="SUBTRACT").outputs[0]
        near = node("VectorMath", near, (rx, ry, rz), operation="DIVIDE").outputs[0]
        far = node("VectorMath", near, operation="LENGTH").outputs["Value"]
        inside = node("Math", far, 1.0, operation="LESS_THAN").outputs[0]
        colour = node("MixRGB", inside, colour, linear(paint)).outputs[0]
    tree.links.new(colour, shader.inputs["Base Color"])
    return material


def thing(name, at=(0, 0, 0), rot=0, scale=1, on=None, tilt=(0, 0, 0), shapes=None):
    """`shapes` are other forms of the thing: a name, and a function from a point at rest to its place."""
    global _now
    lean = Euler([math.radians(t) for t in tilt]).to_matrix().to_4x4()
    place = Matrix.Translation(at) @ Matrix.Rotation(math.radians(rot), 4, "Z") @ lean
    _now = {"parts": [], "place": place, "matrix": place @ Matrix.Scale(scale, 4), "on": on, "rot": rot, "scale": scale, "shapes": shapes or {}}
    things[name] = _now


def again(name):
    global _now
    _now = things[name]
    _now["matrix"] = Matrix.Identity(4)


def point(p):
    return tuple(_now["matrix"] @ Vector(p))


def put(bm, colour, bevel=0, loc=(0, 0, 0), rot=(0, 0, 0), smooth=40, seg=3):
    mesh = bpy.data.meshes.new("part")
    bm.to_mesh(mesh)
    bm.free()
    part = bpy.data.objects.new("part", mesh)
    bpy.context.scene.collection.objects.link(part)
    mesh.materials.append(lit(colour) if isinstance(colour, int) else colour)
    turn = Euler([math.radians(r) for r in rot]).to_matrix().to_4x4()
    part.matrix_world = Matrix.Translation(loc) @ turn
    if bevel:
        round_ = part.modifiers.new("round", "BEVEL")
        round_.width, round_.segments = bevel, seg
        round_.limit_method, round_.angle_limit = "ANGLE", math.radians(35)
    graph = bpy.context.evaluated_depsgraph_get()
    done = bpy.data.meshes.new_from_object(part.evaluated_get(graph))
    done.transform(_now["matrix"] @ part.matrix_world)
    bpy.data.objects.remove(part)
    done.shade_smooth()
    done.set_sharp_from_angle(angle=math.radians(smooth))
    _now["parts"].append(done)


def box(w, d, h, x, y, z, colour, b=0.02, rot=(0, 0, 0), taper=1, seg=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        k = taper if v.co.z > 0 else 1
        v.co = Vector((v.co.x * w * k, v.co.y * d * k, v.co.z * h))
    put(bm, colour, b, (x, y, z + h / 2), rot, seg=seg)


def cyl(r, h, x, y, z, colour, b=0.01, rot=(0, 0, 0), r2=None, n=32):
    bm = bmesh.new()
    top = r if r2 is None else r2
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=top, depth=h)
    put(bm, colour, b, (x, y, z + h / 2), rot)


def ball(r, x, y, z, colour, s=(1, 1, 1), rot=(0, 0, 0), n=28):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=max(8, n * 4 // 7), radius=r)
    for v in bm.verts:
        v.co = Vector((v.co.x * s[0], v.co.y * s[1], v.co.z * s[2]))
    put(bm, colour, 0, (x, y, z), rot, 180)


def lathe(profile, x, y, z, colour, rot=(0, 0, 0), n=40, smooth=40):
    bm = bmesh.new()
    turns = np.linspace(0, 2 * math.pi, n, endpoint=False)
    rings = [
        [bm.verts.new((r * math.cos(t), r * math.sin(t), h)) for t in turns] for r, h in profile
    ]
    _skin(bm, rings, n)
    if profile[0][0] > 0:
        bm.faces.new(rings[0][::-1])
    if profile[-1][0] > 0 and profile[-1] != profile[0]:
        bm.faces.new(rings[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    put(bm, colour, 0, (x, y, z), rot, smooth)


def tube(points, r, colour, n=10, closed=False):
    points = [Vector(p) for p in points]
    bm, rings, up, last = bmesh.new(), [], None, len(points) - 1
    for i, p in enumerate(points):
        after = points[(i + 1) % len(points)] if closed else points[min(i + 1, last)]
        before = points[i - 1] if closed else points[max(i - 1, 0)]
        along = (after - before).normalized()
        up = along.orthogonal().normalized() if up is None else (up - along * up.dot(along)).normalized()
        side = along.cross(up)
        turns = np.linspace(0, 2 * math.pi, n, endpoint=False)
        rings.append([bm.verts.new(p + (up * math.cos(t) + side * math.sin(t)) * r) for t in turns])
    _skin(bm, rings + (rings[:1] if closed else []), n)
    if not closed:
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    put(bm, colour, 0, smooth=60)


def _skin(bm, rings, n):
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))


def arc(r, start, end, n, to_point):
    turns = np.radians(np.linspace(start, end, n))
    return [to_point(r * math.cos(t), r * math.sin(t)) for t in turns]


def curve(points, n=14):
    p = [Vector(points[0]), *map(Vector, points), Vector(points[-1])]
    out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(
                (b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t**2 + (b * 3 - a - c * 3 + d) * t**3) / 2
            )
    return [*out, p[-1]]


def prism(outline, depth, colour, b=0.02, loc=(0, 0, 0), rot=(0, 0, 0)):
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new((x, -depth / 2, z)) for x, z in outline])
    pulled = bmesh.ops.extrude_face_region(bm, geom=[face])["geom"]
    verts = [v for v in pulled if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=verts, vec=(0, depth, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    put(bm, colour, b, loc, rot)


def shell(wall, floor, plinth, left=None):
    thing("floor")
    box(4.32, 4.32, 0.26, 0, 0, -0.3, plinth, 0.03)
    box(4.06, 4.06, 0.06, 0, 0, -0.06, floor, 0.02)
    thing("right", (0, 2.05, 0))
    box(4.16, 0.16, 3, 0, 0, 0, wall, 0.025)
    if left is not None:
        thing("left", (-2.05, 0, 0))
        left()


def wall_left(colour, window=None, frame=WHITE):
    if window is None:
        box(0.16, 4.03, 3, 0, -0.055, 0, colour, 0.025)
        return
    y, w, z, h = window
    low, high = -2.07, 1.96
    box(0.16, y - w / 2 - low, 3, 0, (low + y - w / 2) / 2, 0, colour, 0.025)
    box(0.16, high - y - w / 2, 3, 0, (high + y + w / 2) / 2, 0, colour, 0.025)
    box(0.15, w, z, 0, y, 0, colour, 0.012)
    box(0.15, w, 3 - z - h, 0, y, z + h, colour, 0.012)
    box(0.3, w + 0.02, 0.07, 0.05, y, z, frame, 0.02)
    box(0.07, 0.06, h, 0, y, z, frame, 0.015)
    box(0.07, w, 0.06, 0, y, z + h / 2, frame, 0.015)


def podium(colour, top, r=1.2, at=(0.12, -0.1, 0)):
    thing("pad", at)
    cyl(r, 0.1, 0, 0, 0, colour, 0.03, n=64)
    cyl(r - 0.13, 0.012, 0, 0, 0.1, top, 0.004, n=64)


def skin(blobs, colour, faces=2600):
    """One smooth body from blobs that melt together. A blob is (x, y, z, its three radii[, turn])."""
    bm = bmesh.new()
    for x, y, z, rx, ry, rz, *turn in blobs:
        spin = Euler([math.radians(t) for t in (turn or [(0, 0, 0)])[0]]).to_matrix().to_4x4()
        size = Matrix.Diagonal((rx, ry, rz, 1))
        bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=1, matrix=Matrix.Translation((x, y, z)) @ spin @ size)
    mesh = bpy.data.meshes.new("skin")
    bm.to_mesh(mesh)
    bm.free()
    body = bpy.data.objects.new("skin", mesh)
    bpy.context.scene.collection.objects.link(body)
    melt = body.modifiers.new("melt", "REMESH")
    melt.mode, melt.voxel_size = "VOXEL", 0.009
    soft = body.modifiers.new("soft", "SMOOTH")
    soft.factor, soft.iterations = 0.5, 14
    graph = bpy.context.evaluated_depsgraph_get()
    count = len(body.evaluated_get(graph).data.polygons) * 2
    fewer = body.modifiers.new("fewer", "DECIMATE")
    fewer.ratio = min(1, faces / count)
    graph = bpy.context.evaluated_depsgraph_get()
    done = bmesh.new()
    done.from_mesh(body.evaluated_get(graph).data)
    bpy.data.objects.remove(body)
    put(done, colour, smooth=180)


def ear(side, fur, inner):
    for r, h, y, colour in ((0.074, 0.15, 0, fur), (0.052, 0.112, -0.021, inner)):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=r, radius2=r * 0.12, depth=h)
        for v in bm.verts:
            k = v.co.z / h + 0.5
            v.co = Vector((v.co.x * (1 + 0.5 * k * (1 - k)), v.co.y * 0.42 - 0.012 * math.sin(k * 3), v.co.z))
        put(bm, colour, 0.006 if y == 0 else 0, (side * 0.1, 0.012 + y, 0.283 - (0.01 if y else 0)), (6, side * 17, side * -12), 80)


TABBY, TABBY_DARK, GINGER, CREAM_FUR, WHITE_FUR = 0xA47E5A, 0x352B2F, 0xEC8A38, 0xDDBE96, 0xFBF6F4


def bands(path, radius, colour):
    """Rings across a tail, each a thin disc square to the way the tail runs."""
    rings = []
    for i in range(2, len(path) - 1, 4):
        along = path[i + 1] - path[i - 1]
        thin, wide = radius * 0.42, radius * 1.6
        rings.append((*path[i], *((wide, thin) if abs(along.y) > abs(along.x) else (thin, wide)), wide, colour))
    return rings


def share(value, start, end):
    """How far `value` is between two marks, from 0 to 1, slow at both ends."""
    t = min(1, max(0, (value - start) / (end - start)))
    return t * t * (3 - 2 * t)


def lie_stretch(x, y, z):
    paws, rump = share(-y, 0.12, 0.4) * share(-z, -0.17, -0.05), share(y, -0.12, 0.25)
    return x, y - 0.12 * paws, z + 0.13 * rump * share(z, 0.02, 0.14) - 0.09 * z * share(-y, 0.05, 0.3)


def lie_flick(x, y, z):
    tip = share(x, 0.21, 0.235) * share(-y, -0.14, 0.18)
    return x + 0.08 * tip, y, z + 0.06 * tip


def sit_stretch(x, y, z):
    return x, y - 0.06 * share(z, 0.15, 0.45), z * (1 + 0.14 * share(z, 0.05, 0.4))


def sit_flick(x, y, z):
    tip = share(-y, 0.212, 0.232) * share(-x, -0.14, 0.05)
    return x, y - 0.03 * tip, z + 0.08 * tip


def curl_stretch(x, y, z):
    paws = share(x, 0.12, 0.24) * share(-y, 0.02, 0.12) * share(-z, -0.13, -0.06)
    feet = share(-y, 0.09, 0.18)
    return x - 0.06 * share(-x, 0.05, 0.25) + 0.1 * paws, y - 0.07 * feet - 0.03 * paws, z * (1 - 0.1 * share(z, 0.1, 0.25))


def curl_flick(x, y, z):
    tip = share(-y, 0.185, 0.215) * share(x, 0.06, 0.3)
    return x, y - 0.02 * tip, z + 0.12 * tip


TAILS = {
    "lie": [(0.0, 0.36, 0.07), (0.17, 0.34, 0.055), (0.265, 0.18, 0.05), (0.27, 0, 0.048), (0.22, -0.16, 0.046)],
    "sit": [(0.02, 0.24, 0.05), (0.17, 0.2, 0.047), (0.245, 0.04, 0.045), (0.2, -0.15, 0.045), (0.05, -0.245, 0.045), (-0.06, -0.25, 0.045)],
    "curl": [(-0.25, 0.0, 0.07), (-0.24, -0.13, 0.05), (-0.12, -0.215, 0.045), (0.04, -0.24, 0.043), (0.19, -0.235, 0.042), (0.31, -0.2, 0.04)],
}
BODIES = {
    "lie": [
        (0, 0.1, 0.165, 0.19, 0.29, 0.17),
        (0, -0.17, 0.17, 0.15, 0.16, 0.16),
        (0, -0.24, 0.26, 0.1, 0.1, 0.12),
        *((s * 0.135, 0.19, 0.125, 0.1, 0.165, 0.13) for s in (-1, 1)),
        *((s * 0.082, -0.3, 0.052, 0.05, 0.15, 0.048) for s in (-1, 1)),
        *((s * 0.082, -0.42, 0.042, 0.055, 0.062, 0.043) for s in (-1, 1)),
        *((s * 0.19, 0.04, 0.034, 0.05, 0.095, 0.036) for s in (-1, 1)),
    ],
    "sit": [
        (0, 0.09, 0.16, 0.17, 0.175, 0.165),
        (0, 0.02, 0.29, 0.13, 0.13, 0.2, (-10, 0, 0)),
        (0, -0.05, 0.35, 0.105, 0.095, 0.14),
        (0, -0.045, 0.47, 0.085, 0.085, 0.09),
        *((s * 0.125, 0.03, 0.12, 0.08, 0.145, 0.125) for s in (-1, 1)),
        *((s * 0.058, -0.115, 0.15, 0.043, 0.047, 0.16) for s in (-1, 1)),
        *((s * 0.06, -0.15, 0.036, 0.046, 0.066, 0.038) for s in (-1, 1)),
        *((s * 0.15, -0.1, 0.03, 0.042, 0.072, 0.032) for s in (-1, 1)),
    ],
    "curl": [
        (-0.05, 0.07, 0.125, 0.2, 0.155, 0.13),
        (-0.15, -0.03, 0.115, 0.125, 0.14, 0.115),
        (0.09, 0.08, 0.125, 0.13, 0.125, 0.12),
        (0.15, 0.0, 0.125, 0.085, 0.09, 0.09),
        (-0.02, -0.12, 0.05, 0.13, 0.055, 0.05),
        (0.1, -0.15, 0.036, 0.055, 0.045, 0.036),
        (0.2, -0.08, 0.045, 0.06, 0.09, 0.04),
        (0.25, -0.14, 0.038, 0.058, 0.05, 0.037),
    ],
}
SHAPES = {
    "lie": {"stretch": lie_stretch, "flick": lie_flick},
    "sit": {"stretch": sit_stretch, "flick": sit_flick},
    "curl": {"stretch": curl_stretch, "flick": curl_flick},
}
BIBS = {
    "lie": [(0, -0.36, 0.17, 0.125, 0.15, 0.18, WHITE_FUR), (0, -0.44, 0.04, 0.2, 0.17, 0.075, WHITE_FUR)],
    "sit": [(0, -0.2, 0.34, 0.1, 0.16, 0.19, WHITE_FUR), (0, -0.17, 0.12, 0.112, 0.065, 0.17, WHITE_FUR)],
}


def cat(name, at, rot=0, pose="lie", on=None, head="head", scale=1):
    """The grey cat, asleep on its paws or on its seat."""
    fur = 0x625C72
    _cat_body(name, at, rot, pose, on, scale, lambda tail: coat(fur, BIBS[pose], 0.014))
    neck = (0, -0.27, 0.255) if pose == "lie" else (0, -0.05, 0.475)
    thing(head, point(neck), rot, scale, on=name)
    _cat_head(coat(fur, (*FACE, (0, -0.15, 0.13, 0.028, 0.08, 0.075, WHITE_FUR)), 0.008), fur, 0xF7A8BD)


def luna(name, at, rot=0, on=None, scale=1):
    """The calico, curled up as in Loan's photo of her on the chair."""
    _cat_body(name, at, rot, "curl", on, scale, lambda tail: coat(TABBY, (
        (-0.04, 0.12, 0.27, 0.22, 0.1, 0.1, TABBY_DARK),
        *((x, 0.02, 0.2, 0.013, 0.15, 0.13, TABBY_DARK) for x in (-0.2, -0.145, -0.09, -0.035, 0.02, 0.075)),
        (-0.17, -0.14, 0.14, 0.075, 0.07, 0.065, GINGER),
        (-0.02, -0.12, 0.13, 0.06, 0.075, 0.05, GINGER),
        (-0.27, 0.02, 0.1, 0.07, 0.09, 0.07, GINGER),
        (0.06, 0.16, 0.14, 0.09, 0.08, 0.07, GINGER),
        (0.17, 0.02, 0.17, 0.055, 0.11, 0.1, WHITE_FUR),
        (0.27, -0.16, 0.03, 0.06, 0.06, 0.06, WHITE_FUR),
        *bands(tail, 0.045, TABBY_DARK),
        (*tail[-1], 0.1, 0.06, 0.06, TABBY_DARK),
    ), 0.026))
    # The head lies on its side on the front paws, the ears to the right.
    thing(f"{name}-head", point((0.105, -0.085, 0.1)), rot, scale, on=name, tilt=(12, 40, 6))
    calico_head()


def calico_head(awake=False):
    _cat_head(coat(TABBY, (
        *((s * 0.075, -0.135, 0.145, 0.062, 0.07, 0.05, CREAM_FUR) for s in (-1, 1)),
        (0.052, -0.11, 0.235, 0.042, 0.09, 0.055, GINGER),
        (-0.115, -0.07, 0.08, 0.05, 0.07, 0.035, GINGER),
        (0, 0.06, 0.28, 0.1, 0.11, 0.1, TABBY_DARK),
        *((x, -0.09, 0.25, 0.0105, 0.11, 0.055, TABBY_DARK) for x in (-0.085, -0.047, -0.01, 0.022)),
        (0.095, -0.08, 0.25, 0.011, 0.1, 0.045, TABBY_DARK),
        *((s * 0.17, -0.05, z, 0.055, 0.08, 0.011, TABBY_DARK) for s in (-1, 1) for z in (0.145, 0.095)),
        (0.012, -0.15, 0.115, 0.02, 0.05, 0.03, WHITE_FUR),
        *FACE,
    ), 0.014), TABBY, 0xF3B3A6, awake)


FACE = (
    (0, -0.165, 0.068, 0.088, 0.09, 0.056, WHITE_FUR),
    (0, -0.1, 0.0, 0.11, 0.12, 0.05, WHITE_FUR),
)


def _cat_body(name, at, rot, pose, on, scale, paint):
    thing(name, at, rot, scale, on=on, shapes=SHAPES[pose])
    tail = curve(TAILS[pose], 5)
    thick = [0.047 - 0.012 * i / len(tail) for i in range(len(tail))]
    skin([*BODIES[pose], *((*p, r, r, r) for p, r in zip(tail, thick))], paint(tail), 3600)


def _cat_head(fur, plain, inner, awake=False):
    skin([
        (0, 0, 0.15, 0.162, 0.142, 0.132),
        *((s * 0.078, -0.045, 0.1, 0.09, 0.095, 0.08) for s in (-1, 1)),
        *((s * 0.034, -0.128, 0.082, 0.047, 0.044, 0.037) for s in (-1, 1)),
        (0, -0.118, 0.055, 0.036, 0.036, 0.028),
        (0, -0.105, 0.125, 0.036, 0.055, 0.045),
    ], fur, 2400)
    for s in (-1, 1):
        ear(s, plain, inner)
        if awake:
            ball(0.036, s * 0.074, -0.118, 0.156, INK, (1.05, 0.62, 1), (0, 0, s * 22), 18)
            ball(0.031, s * 0.075, -0.1235, 0.156, 0xB9D94C, (1, 0.62, 1), (0, 0, s * 22), 18)
            ball(0.0165, s * 0.0745, -0.1375, 0.157, INK, (0.72, 0.5, 1.25), (0, 0, s * 22), 14)
            ball(0.0065, s * 0.0745 + 0.008, -0.1455, 0.168, 0xFFFFFF, n=8)
        else:
            tube(arc(0.034, 200, 340, 9, lambda x, y, s=s: (s * 0.074 + x, -0.139 + abs(s * 0.074 + x) * 0.16 - 0.006, 0.163 + y)), 0.0078, INK, 6)
        tube([(s * 0.002, -0.171, 0.082), (s * 0.014, -0.17, 0.07), (s * 0.03, -0.166, 0.071)], 0.0042, 0x6B4A52, 6)
    ball(0.0155, 0, -0.168, 0.098, 0xF0948F, (1.35, 0.7, 0.85), n=14)


def plant(name, at, pot, n=7, h=1, leaf=LEAF, on=None):
    thing(name, at, on=on)
    lathe([(0, 0), (0.16, 0), (0.21, 0.3), (0.23, 0.3), (0.23, 0.36), (0.19, 0.36), (0.18, 0.3), (0, 0.3)], 0, 0, 0, pot)
    for i in range(n):
        t, r = i * 2.4, 0.16 + 0.2 * (i % 3) / 2
        z = h * (0.62 + 0.38 * ((i * 5) % n) / n)
        c, s = math.cos(t), math.sin(t)
        tip = Vector((r * c, r * s, z))
        a, b = Vector((0, 0, 0.3)), Vector((r * 0.35 * c, r * 0.35 * s, z * 0.7))
        tube([a.lerp(b, k).lerp(b.lerp(tip, k), k) for k in np.linspace(0, 1, 7)], 0.014, leaf, 6)
        bm, rows = bmesh.new(), []
        for k in np.linspace(0, 1, 9):
            w = 0.13 * math.sin(math.pi * min(1, k * 1.02 + 0.02)) ** 0.7 * (1 - 0.25 * k)
            rows.append([bm.verts.new((side * w, k * 0.3, -0.12 * k * k + abs(side) * 0.03)) for side in (-1, 0, 1)])
        for u, v in zip(rows, rows[1:]):
            for j in (0, 1):
                bm.faces.new((u[j], u[j + 1], v[j + 1], v[j]))
        bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.018)
        put(bm, leaf if i % 2 else 0x57CDB2, 0, tip, (28, 0, math.degrees(t) - 90), 60)


def books(x, y, z, sizes, d=0.22, along="y"):
    for w, h, colour in sizes:
        if along == "y":
            box(d, w, h, x, y + w / 2, z, colour, 0.008)
            y += w + 0.006
        else:
            box(w, d, h, x + w / 2, y, z, colour, 0.008)
            x += w + 0.006


def hard_hat(x, y, z, colour):
    lathe([(0, 0), (0.17, 0), (0.2, 0.02), (0.17, 0.03), (0.15, 0.13), (0.09, 0.19), (0, 0.2)], x, y, z, colour)
    box(0.3, 0.035, 0.04, x, y, z + 0.15, 0xFFFFFF, 0.015)


def chef_hat(x, y, z, s=1):
    lathe([(0, 0), (0.17 * s, 0), (0.17 * s, 0.16 * s), (0, 0.16 * s)], x, y, z, 0xFFFFFF)
    for i in range(7):
        t = math.radians(i * 51.4)
        ball(0.105 * s, x + 0.115 * s * math.cos(t), y + 0.115 * s * math.sin(t), z + 0.22 * s, 0xFFFFFF)
    ball(0.14 * s, x, y, z + 0.28 * s, 0xFFFFFF)


def laptop(x, y, z, colour=WHITE, rot=0, s=1, page=0xB9A5FF):
    a = math.radians(rot)

    def at(u, v):
        return x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s

    box(0.46 * s, 0.32 * s, 0.025 * s, *at(0, 0), z, colour, 0.008, (0, 0, rot))
    box(0.38 * s, 0.15 * s, 0.006 * s, *at(0, 0.04), z + 0.023 * s, SLATE, 0.002, (0, 0, rot))
    box(0.46 * s, 0.022 * s, 0.31 * s, *at(0, 0.2), z + 0.015 * s, colour, 0.008, (-14, 0, rot))
    box(0.41 * s, 0.004 * s, 0.255 * s, *at(0, 0.186), z + 0.043 * s, lit(page, 1.5), 0, (-14, 0, rot))
    for i, (w, c) in enumerate(((0.12, PINK), (0.22, WHITE), (0.17, WHITE))):
        box(w * s, 0.004 * s, 0.024 * s, *at(-0.17 + w / 2, 0.1815 + (0.018 if i == 0 else 0.004 - i * 0.004) * 0.6), z + (0.235 - i * 0.055) * s, lit(c, 1.2), 0, (-14, 0, rot))


def office_chair(name, at, rot, seat):
    thing(name, at, rot)
    for i in range(5):
        t = i * 72 + 20
        c, s = math.cos(math.radians(t)), math.sin(math.radians(t))
        box(0.34, 0.06, 0.05, 0.17 * c, 0.17 * s, 0.09, WHITE, 0.02, (0, 0, t))
        ball(0.05, 0.33 * c, 0.33 * s, 0.055, INK)
    cyl(0.035, 0.4, 0, 0, 0.1, WHITE)
    box(0.62, 0.6, 0.13, 0, 0, 0.5, seat, 0.055, seg=5)
    box(0.58, 0.12, 0.72, 0, -0.33, 0.68, seat, 0.055, (8, 0, 0), 0.9, seg=5)
    box(0.08, 0.05, 0.3, 0, -0.36, 0.5, WHITE, 0.02)
    for s in (-1, 1):
        box(0.05, 0.05, 0.24, s * 0.34, 0.02, 0.5, WHITE, 0.015)
        box(0.09, 0.34, 0.05, s * 0.34, 0.02, 0.73, INK, 0.022)


# The rocket launcher on the back of the chair, read off a picture of the shop and laid flat.
FISHBONES = (
    ((343, 655), (339, 659), (326, 724), (326, 737), (331, 759), (351, 720), (355, 705), (354, 674), (350, 663)),
    ((374, 641), (365, 650), (377, 709), (388, 724), (419, 759), (396, 658), (387, 644)),
    ((174, 547), (169, 562), (171, 575), (190, 600), (211, 603), (209, 596), (214, 592), (235, 584), (247, 587), (264, 601), (275, 617), (280, 635), (276, 653), (280, 663), (293, 641), (291, 620), (279, 585), (259, 556), (246, 544), (224, 532), (216, 540), (209, 543), (197, 542), (189, 534)),
    ((319, 541), (313, 532), (300, 545), (275, 553), (284, 556), (297, 555), (311, 548)),
    ((393, 516), (382, 559), (363, 590), (348, 600), (336, 598), (320, 584), (313, 585), (306, 593), (304, 614), (309, 628), (319, 638), (327, 641), (345, 640), (356, 634), (371, 619), (381, 600), (390, 577), (395, 550)),
    ((315, 470), (307, 487), (290, 511), (271, 529), (258, 535), (276, 534), (286, 529), (295, 521), (310, 496)),
    ((399, 454), (411, 497), (412, 539), (406, 577), (392, 617), (396, 626), (413, 646), (423, 633), (419, 464), (416, 460)),
    ((301, 446), (292, 462), (271, 488), (253, 503), (236, 511), (241, 519), (247, 519), (259, 513), (275, 498), (289, 476)),
    ((264, 464), (231, 420), (220, 420), (204, 429), (187, 435), (176, 434), (160, 428), (146, 435), (150, 444), (171, 467), (194, 485), (214, 494), (227, 494), (242, 488)),
    ((368, 425), (360, 425), (346, 435), (341, 442), (323, 502), (322, 519), (325, 528), (347, 556), (355, 555), (364, 546), (382, 500), (387, 475), (385, 456)),
    ((70, 275), (64, 291), (63, 306), (84, 378), (95, 388), (112, 396), (173, 409), (180, 402), (188, 386), (187, 384), (176, 384), (172, 381), (176, 351), (174, 341), (145, 362), (140, 354), (138, 329), (126, 341), (123, 342), (119, 339), (111, 293), (97, 318), (90, 323), (83, 315)),
    ((359, 294), (356, 311), (360, 328), (358, 337), (346, 355), (332, 403), (315, 442), (387, 388), (397, 371), (406, 345), (397, 332), (390, 336), (384, 333)),
    ((178, 269), (172, 270), (158, 291), (150, 341), (172, 324), (183, 304), (189, 279)),
    ((140, 228), (122, 250), (128, 319), (150, 287), (150, 272)),
    ((75, 213), (70, 231), (93, 300), (102, 281), (113, 250)),
    ((36, 195), (36, 207), (50, 249), (55, 252), (62, 237)),
    ((267, 114), (245, 130), (238, 138), (240, 146), (252, 139), (259, 140), (266, 148), (275, 175), (280, 213), (280, 246), (274, 293), (254, 366), (256, 378), (291, 430), (297, 423), (323, 353), (327, 320), (327, 284), (320, 241), (299, 176), (273, 115)),
    ((36, 97), (30, 108), (32, 177), (35, 174), (39, 176), (63, 215), (67, 202), (75, 195), (116, 235), (120, 234), (141, 208), (146, 208), (162, 267), (177, 255), (190, 260), (197, 269), (194, 309), (187, 322), (197, 373), (202, 376), (225, 368), (229, 360), (237, 322), (244, 267), (244, 218), (234, 161), (223, 133), (211, 112), (203, 104), (195, 101), (167, 98), (106, 100)),
    ((358, 95), (342, 93), (328, 97), (313, 107), (298, 123), (330, 216), (347, 182), (358, 167), (378, 151), (397, 141), (387, 119), (370, 101)),
)
FISHBONES_CUTS = (
    ((362, 361), (365, 368), (363, 381), (358, 390), (355, 393), (350, 393), (346, 388), (349, 373), (356, 362)),
    ((381, 340), (385, 346), (384, 353), (381, 358), (376, 360), (373, 357), (374, 346)),
    ((298, 325), (304, 335), (302, 350), (298, 359), (294, 363), (290, 364), (285, 358), (284, 353), (286, 337), (289, 330), (293, 326)),
    ((313, 253), (317, 258), (319, 267), (316, 287), (312, 296), (308, 300), (302, 300), (297, 294), (296, 275), (303, 258), (309, 253)),
    ((207, 174), (206, 178), (203, 180), (190, 173), (175, 169), (188, 198), (188, 200), (185, 202), (157, 191), (147, 190), (140, 193), (130, 202), (121, 206), (116, 205), (104, 197), (95, 183), (80, 150), (79, 139), (94, 131), (97, 134), (97, 137), (92, 146), (100, 156), (112, 155), (148, 160), (140, 139), (141, 134), (144, 132), (154, 132), (169, 138), (185, 150)),
)
FISHBONES_EYE = ((103, 175), (106, 183), (111, 188), (121, 191), (133, 186), (144, 177), (145, 174), (134, 169), (116, 168), (104, 171))


def jinx_chair(at, rot):
    """The Jinx edition of the Secretlab Titan, as sold: its foot stays, the rest turns."""
    BLACK, MAGENTA, CYAN = 0x2B2733, 0xE8259F, 0x35B6DC
    thing("foot", at, rot)
    for i in range(5):
        t = i * 72 + 18
        c, s = math.cos(math.radians(t)), math.sin(math.radians(t))
        box(0.36, 0.065, 0.05, 0.18 * c, 0.18 * s, 0.09, BLACK, 0.02, (0, 0, t))
        ball(0.05, 0.35 * c, 0.35 * s, 0.055, INK)
    cyl(0.04, 0.36, 0, 0, 0.1, BLACK)
    thing("chair", at, rot, on="foot")
    box(0.36, 0.36, 0.06, 0, 0, 0.44, BLACK, 0.02)
    box(0.66, 0.64, 0.14, 0, 0.02, 0.49, BLACK, 0.055, seg=5)
    for s in (-1, 1):
        box(0.15, 0.2, 0.155, s * 0.262, 0.255, 0.483, MAGENTA, 0.055, seg=5)
        for i in range(4):
            box(0.012, 0.045, 0.02, s * 0.333, -0.2 + i * 0.1, 0.54 + 0.03 * (i % 2), CYAN, 0.004, (s * 25, 0, 0))
        box(0.05, 0.06, 0.24, s * 0.37, 0.0, 0.5, BLACK, 0.015)
        box(0.1, 0.36, 0.05, s * 0.375, 0.05, 0.735, INK, 0.022)

    lean, foot = math.radians(8), Vector((0, -0.31, 0.58))

    def on_back(outline, depth, y, colour, b=0.0):
        prism(outline, depth, colour, b, foot + Vector((0, y * math.cos(lean), y * math.sin(lean))), (8, 0, 0))

    half = [(0.25, 0), (0.29, 0.3), (0.35, 0.56), (0.34, 0.78), (0.22, 0.94), (0.19, 1.12), (0.14, 1.17)]
    on_back([*half, *((-x, z) for x, z in reversed(half))], 0.13, 0, BLACK, 0.04)
    for s in (-1, 1):
        wing = [(0.215, 0.46), (0.352, 0.6), (0.343, 0.78), (0.24, 0.93), (0.215, 0.9)]
        on_back([(s * x, z) for x, z in wing], 0.04, -0.056, lit(MAGENTA, 0.3), 0.012)
        side = [(0.19, 0.06), (0.262, 0.06), (0.298, 0.3), (0.35, 0.54), (0.2, 0.54)]
        on_back([(s * x, z) for x, z in side], 0.06, 0.055, MAGENTA, 0.015)
        for i in range(3):
            x = 0.205 + i * 0.03
            on_back([(s * x, 0.08), (s * (x + 0.012), 0.08), (s * (x + 0.02 + i * 0.012), 0.52), (s * (x + 0.004 + i * 0.012), 0.52)], 0.01, 0.087, 0x8E1762)
        for x, z, r in ((0.29, 0.62, 0.035), (0.265, 0.72, 0.03), (0.31, 0.76, 0.024)):
            curl = [(s * (x + r * (1 - k / 26) * math.cos(k * 0.36)), 0.07, z + r * (1 - k / 26) * math.sin(k * 0.36)) for k in range(22)]
            turn = Matrix.Rotation(lean, 3, "X")
            tube([foot + turn @ Vector(p) for p in curl], 0.0055, CYAN, 6)
    # The bake sees this side turned to the wall: the drawing carries some light of its own. It
    # lies almost flat, or the edges of the bones fill the gaps between them.
    def drawn(outline):
        return [((x - 226) * 0.00095, 0.89 - (y - 90) * 0.0008) for x, y in outline]

    for bone in FISHBONES:
        on_back(drawn(bone), 0.014, -0.061, lit(WHITE, 0.5))
    for cut in FISHBONES_CUTS:
        on_back(drawn(cut), 0.014, -0.0625, BLACK)
    on_back(drawn(FISHBONES_EYE), 0.014, -0.064, lit(MAGENTA, 0.8))
    turn = Matrix.Rotation(lean, 3, "X")
    for x, z, r, way in ((-0.17, 0.12, 0.06, 1), (-0.1, 0.16, 0.045, 1), (0.14, 0.99, 0.045, -1)):
        curl = [(x + way * r * (1 - k / 30) * math.cos(k * 0.36), -0.066, z + r * (1 - k / 30) * math.sin(k * 0.36)) for k in range(25)]
        tube([foot + turn @ Vector(p) for p in curl], 0.007, 0x443E52, 6)
    for y in (-0.064, 0.064):
        for facet in (((-0.052, 1.1), (-0.004, 1.086), (-0.004, 1.02)), ((0.052, 1.1), (0.004, 1.086), (0.004, 1.02)), ((-0.044, 1.108), (0.044, 1.108), (0, 1.094))):
            on_back(facet, 0.012, y, lit(CYAN, 0.3))


SKIN, HAIR, BEARD, POLO, SEAM, JEANS = 0xF0B78E, 0x2C2630, 0x5E4238, 0x6B5C54, 0x4A3F3B, 0x4467A8


def loan():
    """Loan in the chair, from the photo of the team page: call it right after `jinx_chair`."""
    chair = things["chair"]
    place = chair["rot"]
    thing("loan", chair["place"].translation, place, on="chair")
    loan_top()
    for s in (-1, 1):
        tube(curve([(s * 0.11, -0.05, 0.72), (s * 0.13, 0.22, 0.73), (s * 0.145, 0.38, 0.68), (s * 0.15, 0.4, 0.5), (s * 0.15, 0.4, 0.14)], 8), 0.083, JEANS, 16)
        loan_shoe(s * 0.155, 0.45)
    # One arm on the armrest, the other says hello.
    tube(curve([(-0.2, -0.1, 1.07), (-0.29, -0.09, 1.0), (-0.34, -0.06, 0.9)], 6), 0.08, POLO, 14)
    tube(curve([(-0.33, -0.06, 0.92), (-0.37, -0.02, 0.84), (-0.37, 0.16, 0.825)], 6), 0.052, SKIN, 12)
    ball(0.062, -0.37, 0.2, 0.825, SKIN, (0.9, 1.2, 0.7), n=16)
    tube(curve([(0.2, -0.1, 1.07), (0.3, -0.08, 1.02), (0.4, -0.04, 1.0)], 6), 0.08, POLO, 14)

    face, elbow = point((0, -0.07, 1.18)), point((0.44, -0.03, 1.02))
    thing("forearm", elbow, place, on="loan")
    loan_forearm()
    thing("face", face, place, on="loan")
    loan_face()


def loan_top(up=0):
    box(0.42, 0.27, 0.54, 0, -0.1, up + 0.61, POLO, 0.1, taper=1.04, seg=6)
    for s in (-1, 1):
        box(0.1, 0.06, 0.05, s * 0.055, 0.015, up + 1.115, SEAM, 0.015, (35, 0, s * -24))
    box(0.055, 0.012, 0.17, 0, 0.038, up + 0.94, SEAM, 0.004)
    for z in (0.98, 1.05):
        ball(0.011, 0, 0.047, up + z, WHITE, n=10)
    cyl(0.075, 0.12, 0, -0.08, up + 1.1, SKIN, 0.01)


def loan_shoe(x, y, upper=WHITE, sole=CORAL):
    box(0.15, 0.29, 0.11, x, y, 0.02, upper, 0.045, seg=5)
    box(0.155, 0.295, 0.035, x, y, 0.015, sole, 0.012)


def loan_forearm(sleeve=SKIN, hand=SKIN):
    tube(curve([(-0.06, -0.02, -0.02), (0.01, 0, 0.02), (0.05, 0.04, 0.22)], 6), 0.052, sleeve, 12)
    box(0.115, 0.055, 0.12, 0.055, 0.05, 0.215, hand, 0.026, (0, 6, 0), seg=4)
    for i in range(4):
        box(0.026, 0.04, 0.085, 0.017 + i * 0.03, 0.05, 0.31 + 0.012 * (i in (1, 2)), hand, 0.012, (0, -9 + i * 9, 0))
    box(0.03, 0.04, 0.075, -0.007, 0.05, 0.245, hand, 0.013, (0, -48, 0))


def loan_face():
    box(0.36, 0.33, 0.37, 0, 0, 0, SKIN, 0.13, taper=1.04, seg=7)
    for s in (-1, 1):
        ball(0.045, s * 0.185, -0.01, 0.17, SKIN, (0.5, 0.8, 1.15), n=14)
        ball(0.022, s * 0.078, 0.158, 0.19, INK, (1.1, 0.5, 1), n=14)
        ball(0.006, s * 0.078 + 0.007, 0.169, 0.198, 0xFFFFFF, n=8)
        box(0.092, 0.02, 0.022, s * 0.084, 0.16, 0.235, HAIR, 0.009, (0, s * 7, 0))
        tube(curve([(s * 0.008, 0.166, 0.122), (s * 0.034, 0.165, 0.12), (s * 0.058, 0.159, 0.109)], 5), 0.0062, BEARD, 8)
    ball(0.026, 0, 0.168, 0.15, 0xE5A67C, (1, 0.8, 0.8), n=14)
    prism([(-0.052, 0), (0.052, 0), *arc(0.052, 0, -180, 12, lambda x, y: (x, y * 0.62))][2:], 0.02, 0xFFFFFF, 0.003, (0, 0.158, 0.1))
    box(0.042, 0.02, 0.02, 0, 0.152, 0.026, BEARD, 0.009)
    # Black waves, full on the sides, parted off the middle.
    box(0.4, 0.3, 0.3, 0, -0.065, 0.12, HAIR, 0.09, taper=1.02, seg=6)
    ball(0.21, 0, -0.045, 0.33, HAIR, (1.06, 0.95, 0.66))
    for x, y, z, r, size, turn in (
        (-0.085, 0.125, 0.375, 0.1, (1.3, 0.62, 0.55), (0, -30, 12)),
        (-0.165, 0.09, 0.315, 0.075, (0.95, 0.75, 1.0), (0, -20, 25)),
        (0.12, 0.12, 0.38, 0.095, (1.15, 0.62, 0.58), (0, 32, -12)),
        (0.18, 0.08, 0.31, 0.075, (0.85, 0.75, 1.05), (0, 18, -25)),
        (-0.205, -0.02, 0.265, 0.075, (0.6, 1.0, 1.25), (0, 12, 0)),
        (0.208, -0.02, 0.265, 0.075, (0.6, 1.0, 1.25), (0, -12, 0)),
        (-0.1, 0.03, 0.41, 0.105, (1.25, 0.9, 0.5), (0, -20, 25)),
        (0.1, 0.02, 0.42, 0.11, (1.2, 0.9, 0.5), (0, 22, -20)),
        (0.015, -0.09, 0.43, 0.11, (1.3, 1.0, 0.4), (-10, 0, 0)),
    ):
        ball(r, x, y, z, HAIR, size, turn, 20)


def rug(at, w, d, edge, middle):
    thing("rug", at)
    box(w, d, 0.035, 0, 0, 0, edge, 0.017)
    box(w - 0.25, d - 0.25, 0.037, 0, 0, 0, middle, 0.017)


def frame(x, y, z, w, h, colour, picture, wall="right"):
    if wall == "right":
        box(w, 0.04, h, x, y, z, colour, 0.012)
        box(w - 0.09, 0.01, h - 0.09, x, y - 0.02, z + 0.045, picture, 0.002)
    else:
        box(0.04, w, h, x, y, z, colour, 0.012)
        box(0.01, w - 0.09, h - 0.09, x + 0.02, y, z + 0.045, picture, 0.002)
