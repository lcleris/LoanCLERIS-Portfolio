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


def thing(name, at=(0, 0, 0), rot=0, scale=1, on=None):
    global _now
    place = Matrix.Translation(at) @ Matrix.Rotation(math.radians(rot), 4, "Z")
    _now = {"parts": [], "place": place, "matrix": place @ Matrix.Scale(scale, 4), "on": on}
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


def cat(name, at, rot=0, sit=False, on=None):
    fur, white = 0x5B5568, 0xFBF6F4
    thing(name, at, rot, on=on)
    if sit:
        box(0.34, 0.36, 0.44, 0, 0.02, 0, fur, 0.15, taper=0.72, seg=6)
        box(0.2, 0.1, 0.3, 0, -0.135, 0.08, white, 0.05, (8, 0, 0), 0.8, seg=5)
        for s in (-1, 1):
            box(0.09, 0.16, 0.08, s * 0.08, -0.18, 0, white, 0.035, seg=4)
            box(0.12, 0.28, 0.2, s * 0.15, 0.02, 0, fur, 0.055, seg=5)
        tube([(0.12, 0.18, 0.05), (0.26, 0.16, 0.05), (0.33, 0.03, 0.05), (0.31, -0.12, 0.055), (0.22, -0.2, 0.06)], 0.043, fur)
        neck = (0, -0.05, 0.47)
    else:
        box(0.44, 0.74, 0.29, 0, 0.03, 0, fur, 0.14, taper=0.86, seg=6)
        box(0.27, 0.16, 0.2, 0, -0.3, 0.03, white, 0.07, taper=0.85, seg=5)
        for s in (-1, 1):
            box(0.12, 0.2, 0.09, s * 0.09, -0.38, 0, white, 0.042, seg=4)
        tube([(-0.05, 0.4, 0.06), (0.14, 0.42, 0.06), (0.24, 0.3, 0.06), (0.265, 0.1, 0.06), (0.25, -0.08, 0.06)], 0.045, fur)
        neck = (0, -0.3, 0.24)
    thing("head", point(neck), rot, on=name)
    box(0.36, 0.29, 0.27, 0, 0, 0, fur, 0.105, taper=0.93, seg=6)
    box(0.2, 0.07, 0.13, 0, -0.135, 0.015, white, 0.035, seg=4)
    box(0.05, 0.05, 0.14, 0, -0.127, 0.1, white, 0.02, (-6, 0, 0), 0.4)
    for s in (-1, 1):
        prism([(-0.075, 0), (0.075, 0), (s * 0.03, 0.15)], 0.06, fur, 0.015, (s * 0.115, 0.01, 0.235), (0, s * 9, 0))
        prism([(-0.04, 0), (0.04, 0), (s * 0.016, 0.09)], 0.02, 0xF7A8BD, 0.004, (s * 0.115, -0.018, 0.25), (0, s * 9, 0))
        tube(arc(0.036, 200, 340, 9, lambda x, y, s=s: (s * 0.1 + x, -0.152 + abs(x) * 0.3, 0.16 + y)), 0.0095, INK, 6)
    ball(0.019, 0, -0.173, 0.118, 0xF7A8BD, (1.3, 0.7, 0.8))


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
