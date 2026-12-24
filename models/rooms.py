import math
import os

import bmesh
import bpy
import numpy as np
from kit import *
from cats import cats


def desk():
    shell(PINK, 0xF7BFD2, 0xA8628F, lambda: wall_left(LILAC, (-0.77, 1.7, 0.95, 1.55)))
    rug((-0.15, -0.35, 0), 2.7, 2.0, MINT, 0x8BE6D6)
    thing("desk", (-0.33, 1.34, 0))
    box(2.62, 1.1, 0.09, 0, 0, 0.95, CREAM, 0.035)
    for s in (-1, 1):
        box(0.14, 0.1, 0.93, s * 1.05, 0.1, 0.03, WHITE, 0.025)
        box(0.17, 0.95, 0.07, s * 1.05, 0, 0, WHITE, 0.03)
    box(2.0, 0.06, 0.12, 0, 0.12, 0.78, WHITE, 0.02)
    box(0.3, 0.03, 0.07, -0.95, -0.53, 0.87, INK, 0.012)
    thing("mat", (-0.36, 1.12, 1.04), on="desk")
    box(1.9, 0.56, 0.018, 0, 0, 0, SLATE, 0.008)
    for y in (-0.02, 0.05):
        tube([(-1.02, y + 0.2, 0.035), (-0.99, y - 0.28, 0.02)], 0.011, INK, 8)
        ball(0.0125, -0.99, y - 0.28, 0.02, CORAL)
    box(0.05, 0.16, 0.022, -1.0, -0.12, 0, MINT, 0.01)
    curved_screen()
    thing("keyboard", (-0.42, 1.07, 1.058), on="desk")
    box(1.05, 0.44, 0.05, 0, 0, 0, WHITE, 0.02)
    box(0.97, 0.37, 0.012, 0, 0, 0.045, lit(0xFF8FC0, 0.5), 0.004)
    thing("mouse", (0.4, 1.05, 1.058), on="desk")
    box(0.13, 0.22, 0.085, 0, 0, 0, INK, 0.042, taper=0.8, seg=6)
    box(0.02, 0.05, 0.02, 0, -0.045, 0.072, lit(MINT, 1), 0.008)
    thing("phones", (0.7, 1.1, 1.04), 40, 1.12, on="desk")
    cyl(0.15, 0.035, 0, 0, 0, COPPER, 0.012)
    box(0.055, 0.055, 0.46, 0, 0.05, 0.02, COPPER, 0.02)
    box(0.12, 0.12, 0.05, 0, 0.02, 0.45, COPPER, 0.022)
    tube(arc(0.185, -12, 192, 28, lambda x, y: (x, 0.02, 0.36 + y)), 0.026, WHITE, 12)
    tube(arc(0.165, 30, 150, 14, lambda x, y: (x, 0.02, 0.345 + y)), 0.03, 0xCFC3E0, 10)
    for s in (-1, 1):
        cyl(0.1, 0.055, s * 0.2, 0.02, 0.2675, WHITE, 0.02, (0, 90, 0))
        cyl(0.088, 0.06, s * 0.15, 0.02, 0.265, PINK, 0.025, (0, 90, 0))
    drawers()
    tower()
    cat("cat", (1.42, 1.43, 1.75), on="drawers")
    jinx_chair((-0.92, -0.02, 0), 217)
    loan()
    thing("shelf", (-1.82, 1.12, 1.62))
    box(0.3, 1.36, 0.05, 0, 0, 0, WHITE, 0.018)
    books(0, -0.63, 0.05, ((0.07, 0.34, VIOLET), (0.05, 0.3, WHITE), (0.08, 0.37, CORAL), (0.06, 0.32, MINT), (0.07, 0.28, SUN), (0.05, 0.35, INK)))
    lathe([(0, 0), (0.1, 0), (0.12, 0.09), (0.1, 0.09), (0.09, 0.02), (0, 0.02)], 0.02, 0.1, 0.05, SLATE)
    tube(curve([(0.02, 0.1, 0.1), (0.05, 0.07, 0.2), (0.0, 0.13, 0.3), (0.03, 0.2, 0.36)]), 0.016, 0x8A5A6A, 8)
    for x, y, z, r in ((0.02, 0.06, 0.34, 0.085), (0.04, 0.17, 0.4, 0.1), (0.0, 0.26, 0.36, 0.07), (0.05, 0.12, 0.44, 0.07)):
        ball(r, x, y, z, 0xFFB7C9, (1, 1, 0.8))
    hard_hat(0, 0.5, 0.05, SUN)
    thing("pan", (-1.95, 1.1, 1.28))
    box(0.03, 0.9, 0.04, 0, 0, 0.2, WHITE, 0.012)
    for y, r in ((-0.25, 0.17), (0.22, 0.13)):
        lathe([(0, 0), (r * 0.9, 0), (r, 0.08), (r * 0.93, 0.08), (r * 0.84, 0.015), (0, 0.015)], 0, y, -0.2, COPPER, (0, 90, 0))
        box(0.025, 0.035, 0.24, 0.04, y, -0.06, INK, 0.01)
    thing("post", (1.32, -0.98, 0))
    box(0.72, 0.72, 0.07, 0, 0, 0, VIOLET, 0.03)
    cyl(0.09, 0.82, 0, 0.08, 0.06, CREAM)
    box(0.6, 0.5, 0.07, 0, 0.06, 0.87, VIOLET, 0.03)
    for i in range(11):
        lathe([(0.09, 0), (0.098, 0.022), (0.09, 0.044)], 0, 0.08, 0.11 + i * 0.066, WOOD)
    tube([(0.2, -0.12, 0.87), (0.2, -0.12, 0.66)], 0.008, INK, 6)
    ball(0.062, 0.2, -0.12, 0.6, CORAL)
    luna("luna", (1.33, -0.92, 0.94), 42, on="post", scale=1.04)
    thing("bowl", (0.42, -1.5, 0))
    lathe([(0, 0), (0.17, 0), (0.14, 0.09), (0.115, 0.09), (0.1, 0.04), (0, 0.04)], 0, 0, 0, SUN)
    ball(0.105, 0, 0, 0.035, CORAL, (1, 1, 0.45))
    plant("plant", (-1.6, -1.55, 0), VIOLET, 8, 1.15)


def curved_screen():
    radius, half = 2.1, 0.54

    def band(low, high, inner, outer, a, n=36):
        bm = bmesh.new()
        corners = ((inner, low), (outer, low), (outer, high), (inner, high))
        cuts = [
            [bm.verts.new((r * math.sin(t), -radius + r * math.cos(t) + 0.12, z)) for r, z in corners]
            for t in np.linspace(-a, a, n)
        ]
        for p, q in zip(cuts, cuts[1:]):
            for i in range(4):
                bm.faces.new((p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]))
        bm.faces.new(cuts[0])
        bm.faces.new(cuts[-1][::-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return bm

    thing("screen", (-0.4, 1.6, 1.04), on="desk")
    put(band(0.27, 0.97, radius - 0.01, radius + 0.06, half), INK, 0.018)
    box(0.24, 0.1, 0.4, 0, 0.2, 0.1, SLATE, 0.03)
    box(0.62, 0.34, 0.035, 0, 0.12, 0, SLATE, 0.016)
    box(0.3, 0.06, 0.07, 0, 0.07, 0.97, WHITE, 0.03)
    cyl(0.022, 0.02, 0, 0.035, 0.995, INK, 0, (90, 0, 0), n=16)
    thing("display", (-0.4, 1.6, 1.04), on="screen")
    bm, r = bmesh.new(), radius - 0.013
    cuts = [
        [bm.verts.new((r * math.sin(t), -radius + r * math.cos(t) + 0.12, z)) for z in (0.3, 0.94)]
        for t in np.linspace(0.014 - half, half - 0.014, 36)
    ]
    for p, q in zip(cuts, cuts[1:]):
        bm.faces.new((p[0], q[0], q[1], p[1]))
    put(bm, lit(0xB9A5FF, 1.6))


def drawers():
    at = (1.42, 1.42, 0)
    thing("drawers", at)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((0.76, 0.98, 0.8, 1)))
    front = min(bm.faces, key=lambda face: face.calc_center_median().y)
    bmesh.ops.inset_region(bm, faces=[front], thickness=0.04)
    pushed = bmesh.ops.extrude_discrete_faces(bm, faces=[front])["faces"][0]
    bmesh.ops.translate(bm, verts=pushed.verts, vec=(0, 0.945, 0))
    put(bm, WHITE, 0.012, (0, 0, 0.43))
    # Dark inside: the gap round a closed drawer must read as a line.
    for s in (-1, 1):
        box(0.006, 0.93, 0.72, s * 0.337, -0.01, 0.07, SLATE, 0)
    for z in (0.07, 0.784):
        box(0.68, 0.93, 0.006, 0, -0.01, z, SLATE, 0)
    box(0.68, 0.006, 0.72, 0, 0.452, 0.07, SLATE, 0)
    for i, name in enumerate(("drawer-3", "drawer-2", "drawer-1")):
        thing(name, (at[0], at[1], 0.075 + i * 0.24), on="drawers")
        box(0.67, 0.035, 0.228, 0, -0.485, 0, 0xFFFFFF, 0.012)
        box(0.24, 0.04, 0.035, 0, -0.518, 0.12, PINK, 0.014)
        box(0.64, 0.86, 0.02, 0, -0.04, 0.012, VIOLET, 0.004)
        for s in (-1, 1):
            box(0.02, 0.86, 0.15, s * 0.31, -0.04, 0.02, LILAC, 0.006)
        box(0.61, 0.02, 0.15, 0, 0.38, 0.02, LILAC, 0.006)


def tower():
    h = 0.92
    thing("tower", (1.42, 1.42, 0.83), on="drawers")
    box(0.56, 0.86, 0.04, 0, 0, 0, 0xB6A9CC, 0.012)
    box(0.56, 0.86, 0.05, 0, 0, h - 0.05, WHITE)
    box(0.04, 0.86, h - 0.04, -0.26, 0, 0.02, WHITE, 0.012)
    box(0.56, 0.04, h - 0.04, 0, 0.41, 0.02, WHITE, 0.01)
    box(0.56, 0.05, h - 0.06, 0, -0.4, 0.03, WHITE, 0.014)
    for i in range(6):
        for j in range(11):
            glow = lit(0xFF7DB4, 0.55) if 2 < j < 9 else 0x9C8FBE
            cyl(0.021, 0.01, -0.2 + i * 0.08 + (0.02 if j % 2 else -0.02), -0.4275, 0.115 + j * 0.068, glow, 0, (90, 0, 0), n=6)
    box(0.03, 0.76, h - 0.1, -0.225, 0, 0.05, INK, 0.004)
    box(0.5, 0.02, h - 0.1, 0, 0.385, 0.05, INK, 0.004)
    box(0.5, 0.02, h - 0.1, 0, -0.365, 0.05, INK, 0.004)
    box(0.5, 0.74, 0.015, 0, 0, 0.042, INK, 0.004)
    box(0.5, 0.74, 0.015, 0, 0, h - 0.068, INK, 0.004)
    box(0.36, 0.6, 0.1, -0.03, 0, 0.4, WHITE, 0.025)
    box(0.02, 0.5, 0.025, 0.155, 0, 0.44, lit(0xFF6FAE, 4), 0.004)
    for y in (-0.37, 0.39):
        box(0.04, 0.05, h - 0.08, 0.255, y, 0.04, WHITE, 0.008)
    for y, z, colour in ((-0.17, 0.22, MINT), (0.15, 0.22, 0xFF8FC0), (-0.02, 0.69, MINT)):
        lathe([(0.105, 0), (0.135, 0), (0.135, 0.03), (0.105, 0.03), (0.105, 0)], 0.12, y, z, lit(colour, 2.4), (0, 90, 0))
        cyl(0.035, 0.03, 0.13, y, z - 0.015, WHITE, 0.006, (0, 90, 0))
        for k in range(0, 360, 60):
            a = math.radians(k)
            box(0.012, 0.036, 0.085, 0.13, y - 0.058 * math.sin(a), z + 0.058 * math.cos(a) - 0.0425, 0xD9CDEB, 0.003, (k, 0, 0))


def worksite():
    STEEL = 0x8B74E8

    def scaffolding():
        for y in (-1.85, -0.65, 0.6, 1.95):
            for x in (-0.1, 0.42):
                tube([(x, y, 0), (x, y, 2.75)], 0.032, STEEL)
                cyl(0.07, 0.03, x, y, 0, INK, 0.008)
        for z, a, b in ((0.95, -1.95, 2.02), (1.9, -0.75, 2.02)):
            for x in (-0.1, 0.42):
                tube([(x, a, z), (x, b, z)], 0.026, STEEL, 8)
            for k in range(3):
                box(0.17, b - a - 0.06 * k, 0.045, -0.03 + k * 0.185, (a + b) / 2, z + 0.03, CREAM if k % 2 else WOOD, 0.012)
            tube([(0.42, a, z + 0.45), (0.42, b, z + 0.45)], 0.02, SUN, 8)
        tube([(-0.1, -1.85, 0.1), (-0.1, -0.65, 0.9)], 0.02, STEEL, 8)
        tube([(-0.1, 0.6, 1.0), (-0.1, 1.95, 1.85)], 0.02, STEEL, 8)
        for i in range(8):
            box(0.03, 0.3, 0.03, 0.5 - 0.02 * i, -1.25, 0.12 + i * 0.12, WHITE, 0.01)
        for y in (-1.4, -1.1):
            tube([(0.52, y, 0), (0.36, y, 1.1)], 0.02, WHITE, 8)

    shell(0xFFAE2B, 0xF9DCA6, 0xC27A34, scaffolding)
    podium(0xCFC3E6, 0xE4DAF2)
    thing("mast", (1.42, 1.42, 0))
    height, s = 3.5, 0.15
    box(0.62, 0.62, 0.16, 0, 0, 0, INK, 0.03)
    for x in (-s, s):
        for y in (-s, s):
            box(0.05, 0.05, height, x, y, 0.1, CORAL, 0.01)
    for i in range(12):
        z, d = 0.2 + i * 0.29, 1 if i % 2 else -1
        for q in (-s, s):
            tube([(-s * d, q, z), (s * d, q, z + 0.29)], 0.016, CORAL, 6)
            tube([(q, -s * d, z), (q, s * d, z + 0.29)], 0.016, CORAL, 6)
    box(0.4, 0.4, 0.08, 0, 0, height + 0.06, INK)
    thing("jib", (1.42, 1.42, height + 0.14), -130, on="mast")
    reach = 2.75
    box(0.36, 0.34, 0.36, 0.02, -0.3, -0.02, WHITE, 0.04)
    box(0.2, 0.02, 0.18, 0.06, -0.475, 0.1, SKY, 0.01)
    for y, z in ((-0.12, 0), (0.12, 0), (0, 0.26)):
        box(reach + 0.9, 0.045, 0.045, reach / 2 - 0.45, y, z, CORAL, 0.01)
    for i in range(16):
        x = -0.85 + i * 0.22
        for y in (-0.12, 0.12):
            tube([(x, y, 0.02), (x + 0.11, 0, 0.28), (x + 0.22, y, 0.02)], 0.012, CORAL, 6)
    box(0.34, 0.4, 0.34, -0.72, 0, -0.3, INK, 0.03)
    box(0.05, 0.05, 0.5, 0, 0, 0.2, CORAL, 0.01)
    tube([(0, 0, 0.68), (reach * 0.82, 0, 0.28)], 0.009, INK, 6)
    tube([(0, 0, 0.68), (-0.8, 0, 0.28)], 0.009, INK, 6)
    box(0.2, 0.26, 0.07, 2.2, 0, -0.07, INK)
    thing("cones", (0.75, -1.62, 0))
    for x, y, r in ((0, 0, 0), (-0.36, 0.06, 40)):
        box(0.27, 0.27, 0.03, x, y, 0, CORAL, 0.012, (0, 0, r))
        lathe([(0.095, 0.03), (0.07, 0.15)], x, y, 0, CORAL)
        lathe([(0.071, 0.15), (0.052, 0.24)], x, y, 0, WHITE)
        lathe([(0.053, 0.24), (0.03, 0.37), (0, 0.375)], x, y, 0, CORAL)
    thing("barrier", (-0.75, -1.62, 0), 4)
    for s in (-0.5, 0.5):
        box(0.06, 0.34, 0.05, s, 0, 0, INK)
        box(0.05, 0.05, 0.62, s, 0, 0.03, WHITE, 0.015)
    for z in (0.26, 0.47):
        box(1.2, 0.045, 0.15, 0, -0.03, z, WHITE, 0.012)
        for i in range(5):
            prism([(-0.07, 0), (0.05, 0), (0.11, 0.15), (-0.01, 0.15)], 0.05, CORAL, 0.002, (-0.48 + i * 0.235, -0.031, z))
    thing("pipes", (-0.72, 1.32, 0))
    for x, z, colour in ((-0.3, 0, VIOLET), (0, 0, 0x9A86F0), (0.3, 0, VIOLET), (-0.15, 0.26, 0x9A86F0), (0.15, 0.26, VIOLET), (0, 0.52, 0x9A86F0)):
        lathe([(0.09, -0.55), (0.145, -0.55), (0.145, 0.55), (0.09, 0.55), (0.09, -0.55)], x, 0, z + 0.15, colour, (90, 0, 0))
    thing("planks", (0.38, 1.6, 0), 2)
    for i in range(4):
        box(0.5 - 0.02 * (i % 2), 0.36, 0.06, 0, 0, i * 0.064, WOOD if i % 2 else CREAM, 0.01, (0, 0, (-2, 3, -1, 2)[i]))
    hard_hat(0, 0, 0.26, WHITE)
    thing("mixer", (-1.25, -0.72, 0), 25)
    for y in (-0.2, 0.2):
        tube([(-0.2, y, 0.05), (0, y * 0.8, 0.5), (0.24, y, 0.05)], 0.025, INK, 8)
    for y in (-0.25, 0.25):
        cyl(0.12, 0.06, -0.2, y, 0.09, INK, 0.02, (90, 0, 0))
        cyl(0.05, 0.07, -0.2, y, 0.085, SUN, 0.01, (90, 0, 0))
    drum = [(0, -0.26), (0.17, -0.25), (0.27, -0.05), (0.27, 0.08), (0.15, 0.3), (0.17, 0.33), (0.13, 0.33), (0.12, 0.28), (0, 0.2)]
    lathe(drum, 0, 0, 0.62, MINT, (0, 48, 0))
    lathe([(0.276, -0.02), (0.285, -0.02), (0.285, 0.04), (0.276, 0.04)], 0, 0, 0.62, WHITE, (0, 48, 0))
    thing("table", (1.6, -1.1, 0), 78)
    for x in (-0.42, 0.42):
        for y in (-0.2, 0.2):
            tube([(x, y, 0), (x, y * 0.35, 0.6)], 0.022, STEEL, 8)
    box(1.12, 0.62, 0.05, 0, 0, 0.6, CREAM)
    box(0.52, 0.44, 0.006, -0.22, -0.02, 0.65, 0x3F78D8, 0.001, (0, 0, 6))
    for x, y, w, d in ((-0.34, 0.06, 0.2, 0.012), (-0.34, -0.12, 0.2, 0.012), (-0.44, -0.03, 0.012, 0.18), (-0.24, -0.03, 0.012, 0.18), (-0.1, 0.0, 0.14, 0.012), (-0.1, -0.12, 0.14, 0.012)):
        box(w, d, 0.003, x, y, 0.656, WHITE, 0)
    cyl(0.035, 0.5, -0.22, 0.25, 0.44, 0x3F78D8, 0.004, (0, 90, 6))
    laptop(0.28, -0.02, 0.65, WHITE, -8, 0.95, 0x5AC8FA)
    cyl(0.045, 0.1, 0.02, -0.22, 0.65, WHITE, 0.01)
    thing("bricks", (-0.02, -1.5, 0), -8)
    box(0.62, 0.42, 0.05, 0, 0, 0, WOOD, 0.01)
    for z in range(2):
        for i in range(3):
            for j in range(2):
                box(0.185, 0.19, 0.1, -0.2 + i * 0.2, -0.1 + j * 0.2, 0.05 + z * 0.105, CORAL if (i + j + z) % 2 else 0xFF8A70, 0.012)


def home_care():
    BLUE, SOFT = 0x4DB3F0, 0xD5ECFB

    def left():
        wall_left(0xBFE3FA, (0.35, 1.5, 0.95, 1.5))
        tube([(0.16, -0.75, 2.62), (0.16, 1.45, 2.62)], 0.022, COPPER, 10)
        for side in (-0.62, 1.3):
            for i in range(5):
                box(0.09, 0.085, 1.95, 0.16, side + (i - 2) * 0.075, 0.66, 0xFFF1D8 if i % 2 else 0xFFFFFF, 0.035)

    shell(BLUE, 0xF3D9BD, 0x2F78B4, left)
    rug((0.05, -0.45, 0), 2.5, 2.0, CORAL, 0xFFB3A3)
    podium(WHITE, 0xFFE3DC, 0.78, (0.08, -0.42, 0.03))
    thing("bed", (0.72, 1.4, 0))
    for x in (-1.02, 1.02):
        box(0.07, 1.0, 0.95 if x > 0 else 0.7, x, 0, 0.08, WOOD, 0.03)
        for y in (-0.4, 0.4):
            cyl(0.06, 0.05, x, y, 0.035, INK, 0.015, (90, 0, 0))
    box(2.0, 0.92, 0.12, 0, 0, 0.3, WHITE, 0.03)
    box(1.42, 0.9, 0.17, -0.28, 0, 0.42, 0xFFFFFF, 0.06, seg=5)
    box(0.72, 0.9, 0.17, 0.66, 0, 0.53, 0xFFFFFF, 0.06, (0, -28, 0), seg=5)
    box(1.26, 0.97, 0.14, -0.34, 0, 0.51, MINT, 0.06, seg=5)
    box(0.24, 0.98, 0.05, 0.2, 0, 0.62, 0xBDF0E6, 0.02)
    box(0.34, 0.62, 0.15, 0.8, 0, 0.79, 0xFFFFFF, 0.07, (0, -28, 0), seg=5)
    for z in (0.66, 0.82):
        tube([(-0.32, -0.52, z), (0.42, -0.52, z)], 0.017, WHITE, 8)
    for x in (-0.32, 0.05, 0.42):
        tube([(x, -0.52, 0.35), (x, -0.52, 0.82)], 0.017, WHITE, 8)
    thing("bedside", (-0.72, 1.58, 0))
    box(0.56, 0.56, 0.56, 0, 0, 0.06, WHITE)
    for z in (0.12, 0.36):
        box(0.46, 0.03, 0.2, 0, -0.28, z, 0xFFFFFF, 0.012)
        ball(0.025, 0, -0.31, z + 0.1, COPPER)
    cyl(0.09, 0.03, 0.08, 0.12, 0.62, COPPER)
    cyl(0.016, 0.3, 0.08, 0.12, 0.64, COPPER, 0)
    lathe([(0.17, 0), (0.1, 0.22)], 0.08, 0.12, 0.88, lit(0xFFD79A, 2.2))
    for i in range(7):
        box(0.056, 0.09, 0.05, -0.18 + i * 0.06, -0.16, 0.62, (CORAL, SUN, MINT, SKY, VIOLET, PINK, LEAF)[i], 0.01)
    cyl(0.035, 0.1, -0.18, 0.04, 0.62, 0xDDF3FF, 0.004)
    thing("tablet", (-1.12, -0.42, 0), 62)
    for t in (90, 210, 330):
        c, s = math.cos(math.radians(t)), math.sin(math.radians(t))
        box(0.3, 0.05, 0.04, 0.15 * c, 0.15 * s, 0.02, WHITE, 0.015, (0, 0, t))
        ball(0.035, 0.3 * c, 0.3 * s, 0.035, INK)
    cyl(0.025, 0.92, 0, 0, 0.05, WHITE)
    box(0.74, 0.05, 0.54, 0, -0.05, 0.92, INK, 0.022)
    box(0.67, 0.006, 0.47, 0, -0.077, 0.955, lit(0x2E5F93, 0.9), 0.001)
    box(0.38, 0.006, 0.43, -0.125, -0.0785, 0.975, lit(0x9ED8F5, 1.0), 0.001)
    ball(0.075, -0.125, -0.085, 1.26, lit(0xF2B48C, 0.7), (1, 0.25, 1.1))
    ball(0.08, -0.125, -0.078, 1.295, lit(0x4A2E38, 0.5), (1.02, 0.22, 0.8))
    ball(0.13, -0.125, -0.079, 1.055, lit(WHITE, 0.8), (1, 0.16, 0.85))
    beat = [(0.095, 0), (0.15, 0), (0.17, 0.05), (0.195, -0.06), (0.22, 0.09), (0.24, 0), (0.31, 0)]
    for z, colour in ((1.3, 0xFF7D96), (1.17, 0x7DF0C8), (1.04, 0xFFD36B)):
        tube([(x, -0.082, z + y * 0.7) for x, y in beat], 0.0075, lit(colour, 2.2), 6)
    thing("armchair", (-1.3, 0.62, 0), 62)
    for x in (-0.3, 0.3):
        for y in (-0.26, 0.26):
            cyl(0.03, 0.12, x, y, 0, WOOD, 0.006)
    box(0.8, 0.74, 0.28, 0, 0, 0.11, SUN, 0.08, seg=5)
    box(0.56, 0.6, 0.14, 0, -0.06, 0.37, 0xFFD36B, 0.06, seg=5)
    box(0.78, 0.22, 0.72, 0, 0.3, 0.3, SUN, 0.1, (-9, 0, 0), 0.92, seg=6)
    for s in (-1, 1):
        box(0.17, 0.7, 0.32, s * 0.36, -0.02, 0.3, SUN, 0.075, seg=5)
    box(0.2, 0.74, 0.04, 0.36, -0.02, 0.61, CORAL, 0.018)
    box(0.2, 0.03, 0.26, 0.36, -0.385, 0.38, CORAL, 0.012)
    thing("bag", (1.5, -0.98, 0), -24)
    box(0.62, 0.34, 0.4, 0, 0, 0, CORAL, 0.07, seg=5)
    box(0.64, 0.36, 0.05, 0, 0, 0.27, WHITE, 0.015)
    tube(arc(0.15, 0, 180, 12, lambda x, y: (x, 0, 0.38 + y * 0.8)), 0.022, INK)
    box(0.2, 0.02, 0.065, 0, -0.17, 0.115, WHITE, 0.01)
    box(0.065, 0.02, 0.2, 0, -0.17, 0.05, WHITE, 0.01)
    thing("walker", (1.55, 0.18, 0), -80)
    for s in (-0.25, 0.25):
        tube(curve([(s, 0.24, 0), (s, 0.12, 0.62), (s, 0.02, 0.76), (s, -0.1, 0.62), (s, -0.24, 0)]), 0.022, WHITE)
        for y in (-0.24, 0.24):
            cyl(0.034, 0.05, s, y, 0, INK, 0.01)
        tube([(s, -0.12, 0.76), (s, 0.14, 0.76)], 0.032, VIOLET)
    tube([(-0.25, 0.13, 0.58), (0.25, 0.13, 0.58)], 0.02, WHITE)
    tube([(-0.25, 0.17, 0.35), (0.25, 0.17, 0.35)], 0.02, WHITE)
    thing("slippers", (0.95, 0.5, 0), -12)
    for x in (0, 0.18):
        box(0.12, 0.28, 0.035, x, 0, 0, VIOLET, 0.016)
        box(0.13, 0.14, 0.07, x, -0.06, 0.02, 0x9A86F0, 0.032)
    thing("pictures", (1.35, 1.94, 1.55))
    frame(-0.5, 0, 0.12, 0.42, 0.5, WHITE, 0xFFD9C9)
    ball(0.07, -0.55, -0.02, 0.4, 0xF2B48C, (1, 0.1, 1))
    ball(0.1, -0.55, -0.02, 0.26, VIOLET, (1, 0.1, 0.8))
    ball(0.055, -0.41, -0.022, 0.33, 0xF2B48C, (1, 0.1, 1))
    ball(0.08, -0.41, -0.022, 0.22, SUN, (1, 0.1, 0.8))
    frame(0.06, 0, 0.0, 0.5, 0.38, WOOD, 0xBFE9FF)
    prism([(-0.18, 0), (0.02, 0.17), (0.1, 0.08), (0.18, 0.13), (0.2, 0)], 0.01, LEAF, 0, (0.05, -0.024, 0.05))
    ball(0.035, 0.17, -0.022, 0.29, SUN, (1, 0.1, 1))
    plant("plant", (-1.62, -1.6, 0), 0x2F78B4, 8, 1.1)


def wrapped(drawing, colours, r, width, middle, z):
    """A flat drawing laid around a drum of radius `r`, one colour for each of its paths."""
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), drawing))
    paths = sorted(set(bpy.data.objects) - before, key=lambda path: path.name)
    for path in paths:
        path.data.resolution_u = 4
    bpy.context.view_layer.update()
    corners = [corner for path in paths for corner in path.bound_box]
    left, right, low = min(c[0] for c in corners), max(c[0] for c in corners), min(c[1] for c in corners)
    size = width / (right - left)
    for path, colour in zip(paths, colours, strict=True):
        bm = bmesh.new()
        bm.from_mesh(path.to_mesh())
        for v in bm.verts:
            a = math.radians(middle) + ((v.co.x - left) * size - width / 2) / r
            v.co = (r * math.cos(a), r * math.sin(a), z + (v.co.y - low) * size)
        bm.normal_update()
        for face in bm.faces:
            if face.normal.dot(face.calc_center_median() * Vector((1, 1, 0))) < 0:
                face.normal_flip()
        put(bm, colour)
        bpy.data.objects.remove(path)


def reactor():
    WALL, GLOW = 0x3C4CC8, 0x3FE0FF

    def left():
        wall_left(0x5C6BE0)
        for z, r, colour in ((2.35, 0.13, MINT), (1.95, 0.09, WHITE), (0.42, 0.11, SUN)):
            tube([(0.26, -1.95, z), (0.26, 1.9, z)], r, colour, 20)
            for y in (-1.6, -0.35, 0.9):
                lathe([(r + 0.035, -0.03), (r + 0.035, 0.03)], 0.26, y, z, INK, (90, 0, 0))
        for y in (-0.95, 0.35):
            tube(curve([(0.26, y, 1.95), (0.26, y + 0.02, 1.4), (0.26, y, 0.42)]), 0.055, WHITE, 14)
        for y, z in ((-0.95, 1.2), (0.35, 1.2)):
            box(0.16, 0.16, 0.16, 0.26, y, z - 0.08, INK, 0.03)
        for y, a in ((1.3, 40), (-1.75, -30)):
            cyl(0.2, 0.05, 0.1, y, 1.28, WHITE, 0.015, (0, 90, 0))
            cyl(0.165, 0.01, 0.13, y, 1.3, 0xFDF6E3, 0, (0, 90, 0))
            tube([(0.142, y, 1.3), (0.142, y + 0.12 * math.sin(math.radians(a)), 1.3 + 0.12 * math.cos(math.radians(a)))], 0.011, CORAL, 6)

    shell(WALL, 0xD5DAF7, 0x262F86, left)
    again("floor")
    for i in range(44):
        a = math.radians(i * 360 / 44)
        box(0.2, 0.105, 0.012, 0.12 + 1.42 * math.cos(a), -0.12 + 1.42 * math.sin(a), 0, INK if i % 2 else SUN, 0.002, (0, 0, i * 360 / 44 + 90))
    thing("pool", (0.12, -0.12, 0))
    lathe([(1.08, 0), (1.27, 0), (1.27, 0.34), (1.24, 0.38), (1.1, 0.38), (1.08, 0.34), (1.08, 0)], 0, 0, 0, WHITE, n=72)
    cyl(1.1, 0.02, 0, 0, 0.25, lit(0x18A8E8, 1.5), 0, n=64)
    # Loan worked for Framatome too: its logo is on the wall of the pool, for whoever looks.
    wrapped("framatome.svg", (0x09357A, 0x09357A, 0xFE5815), 1.276, 1.05, -82, 0.1)
    for i in range(-4, 5):
        for j in range(-4, 5):
            if i * i + j * j < 19:
                box(0.15, 0.15, 0.03, i * 0.2, j * 0.2, 0.255, lit(GLOW if (i + j) % 2 else 0x9AF4FF, 2.2 if (i + j) % 2 else 1.6), 0.012)
    for s in (-0.17, 0.17):
        tube(curve([(-1.2 + s * 0.3, s - 0.75, 0.0), (-1.1 + s * 0.3, s - 0.75, 0.62), (-0.95 + s * 0.3, s - 0.7, 0.62), (-0.9 + s * 0.3, s - 0.68, 0.3)]), 0.02, SUN, 8)
    thing("console", (0.05, 1.56, 0))
    prism([(-0.36, 0), (0.36, 0), (0.36, 0.95), (0.12, 0.95), (-0.36, 0.66)], 2.5, WHITE, 0.03, rot=(0, 0, 90))
    slope = (31, 0, 0)
    box(2.3, 0.44, 0.02, 0, -0.13, 0.807, SLATE, 0.006, slope)
    for i in range(3):
        for j in range(8):
            colour = (CORAL, SUN, MINT, SKY, WHITE)[(i * 3 + j * 2) % 5]
            box(0.075, 0.05, 0.03, -0.98 + j * 0.115, -0.25 + i * 0.105, 0.755 + i * 0.063, lit(colour, 0.7), 0.01, slope)
    for x in (0.25, 0.5):
        cyl(0.08, 0.03, x, -0.18, 0.79, WHITE, 0.01, slope)
        box(0.018, 0.1, 0.03, x, -0.185, 0.81, CORAL, 0.006, slope)
    cyl(0.09, 0.05, 0.88, -0.18, 0.78, SUN, 0.012, slope)
    cyl(0.062, 0.09, 0.88, -0.195, 0.785, 0xFF4338, 0.02, slope)
    for i, x in enumerate((-0.82, 0, 0.82)):
        box(0.72, 0.06, 0.5, x, 0.14, 0.98, INK, 0.02)
        box(0.64, 0.006, 0.42, x, 0.107, 1.02, lit(0x16275E, 0.8), 0.001)
    for k, h in enumerate((0.1, 0.18, 0.14, 0.26, 0.22, 0.3)):
        box(0.06, 0.006, h, -1.05 + k * 0.092, 0.103, 1.06, lit(GLOW, 1.8), 0)
    tube([(x, 0.102, 1.23 + 0.1 * math.sin(x * 22)) for x in np.linspace(-0.27, 0.27, 40)], 0.008, lit(0x8CFFC8, 2.4), 6)
    for r in (0.07, 0.14):
        tube(arc(r, 0, 351, 40, lambda x, y: (0.82 + x, 0.102, 1.23 + y)), 0.006, lit(0xFFD36B, 2), 6, True)
    for a in (90, 210, 330):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        ball(0.02, 0.82 + 0.14 * c, 0.1, 1.23 + 0.14 * s, lit(0xFFD36B, 2.4))
    thing("cabinet", (1.62, 1.6, 0))
    box(0.64, 0.7, 0.72, 0, 0, 0, 0x6D7BEA, 0.03)
    for x in (-0.15, 0.15):
        box(0.26, 0.02, 0.56, x, -0.355, 0.08, 0x8A97F5, 0.012)
        box(0.03, 0.03, 0.12, x * 0.35, -0.375, 0.32, WHITE, 0.01)
    tower_line = [(0.27 - 0.13 * math.sin(k * 2.35) + (0.0 if k < 0.8 else (k - 0.8) * 0.1), k * 0.72) for k in np.linspace(0, 1, 16)]
    lathe([*tower_line, (tower_line[-1][0] - 0.03, 0.72), (0.12, 0.5)], 0, 0, 0.72, WHITE)
    lathe([(tower_line[13][0] + 0.004, tower_line[13][1]), (tower_line[14][0] + 0.004, tower_line[14][1])], 0, 0, 0.72, CORAL)
    thing("drums", (1.62, -0.78, 0))
    for x, y in ((0, 0), (-0.02, -0.52)):
        lathe([(0, 0), (0.22, 0), (0.22, 0.16), (0.235, 0.18), (0.22, 0.2), (0.22, 0.36), (0.235, 0.38), (0.22, 0.4), (0.22, 0.56), (0.2, 0.58), (0, 0.58)], x, y, 0, SUN if y else MINT)
    hard_hat(0, 0, 0.58, WHITE)
    thing("wheel", (-1.62, -1.42, 0.0))
    cyl(0.06, 0.66, 0, 0, 0, WHITE)
    lathe([(0.12, 0), (0.12, 0.05)], 0, 0, 0, INK)
    tube(arc(0.21, 0, 350, 36, lambda x, y: (x, y, 0.68)), 0.03, CORAL, 10, True)
    for a in (0, 60, 120):
        c, s = 0.2 * math.cos(math.radians(a)), 0.2 * math.sin(math.radians(a))
        tube([(-c, -s, 0.68), (c, s, 0.68)], 0.017, CORAL, 8)
    ball(0.045, 0, 0, 0.69, WHITE)


def trading():
    WALL = 0x2FAE78

    def left():
        box(0.16, 4.03, 0.5, 0, -0.055, 0, 0xD9F2E3, 0.025)
        box(0.16, 4.03, 0.25, 0, -0.055, 2.75, 0xD9F2E3, 0.025)
        for y in (-2.02, -0.7, 0.62, 1.91):
            box(0.12, 0.1, 2.3, 0, y, 0.48, WHITE, 0.02)
        box(0.34, 4.0, 0.06, 0.06, -0.055, 0.5, WHITE)
        for y, w, h, colour in ((-1.72, 0.5, 1.25, 0x8AA6F0), (-1.2, 0.42, 1.9, 0xA9BDF7), (-0.72, 0.46, 1.05, 0x7E93E8), (-0.2, 0.4, 1.55, 0xB9A5F7), (0.3, 0.5, 2.05, 0x8AA6F0), (0.84, 0.4, 1.3, 0xA9BDF7), (1.32, 0.5, 1.75, 0x9A86F0), (1.76, 0.28, 1.1, 0x7E93E8)):
            box(0.12, w, h, -0.13, y, 0.42, colour, 0.012)
            for r in range(int(h / 0.24) - 1):
                for c in range(2):
                    box(0.01, w * 0.24, 0.1, -0.066, y + (c - 0.5) * w * 0.46, 0.66 + r * 0.24, lit(0xFFE9A8, 1.1) if (r * 3 + c + int(h * 10)) % 3 else 0x5F74D8, 0)

    shell(WALL, 0xDDEFE2, 0x1C6E50, left)
    podium(WHITE, 0xC9EEDA, 1.12, (0.16, -0.22, 0))
    thing("desk", (0.15, 1.5, 0))
    box(2.5, 0.92, 0.07, 0, 0, 0.78, WHITE, 0.03)
    for x in (-1.05, 1.05):
        box(0.36, 0.8, 0.76, x, 0.02, 0.02, INK)
        for z in (0.08, 0.3, 0.52):
            box(0.29, 0.02, 0.19, x, -0.39, z, SLATE, 0.01)
    candles = ((0.05, 0.1), (0.09, 0.12), (0.07, 0.09), (0.14, 0.13), (0.19, 0.1), (0.16, 0.14), (0.24, 0.11))
    for i in range(3):
        for j in range(2):
            x, z, turn = (i - 1) * 0.72, 1.0 + j * 0.5, (1 - i) * 13
            y = 0.2 - abs(i - 1) * 0.07
            place(x, y, z, turn, i * 2 + j, candles)
    cyl(0.03, 0.75, 0, 0.27, 0.84, SLATE)
    box(0.5, 0.3, 0.03, 0, 0.2, 0.85, SLATE, 0.012)
    box(0.72, 0.24, 0.035, -0.05, -0.2, 0.85, INK, 0.012)
    for i in range(12):
        for j in range(4):
            colour = SUN if j == 3 and i < 8 else (LEAF if i == 11 and j < 2 else CORAL if i == 0 and j == 3 else 0x6A6286)
            box(0.046, 0.042, 0.02, -0.355 + i * 0.0555, -0.275 + j * 0.05, 0.88, colour, 0.006)
    cyl(0.05, 0.1, 0.62, -0.18, 0.85, CORAL, 0.012)
    tube(arc(0.032, -90, 90, 9, lambda x, y: (0.665 + x, -0.18, 0.9 + y)), 0.009, CORAL, 6)
    office_chair("chair", (-0.98, 0.52, 0), 205, 0x7A63E0)
    thing("ticker", (0.0, 1.94, 2.62 - 0.72))
    box(3.4, 0.09, 0.3, 0.12, 0, 0.0, INK, 0.02)
    for i in range(9):
        up = i % 3 != 1
        x, colour = -1.42 + i * 0.37, lit(0x5CF0A8 if up else 0xFF6B6B, 2.4)
        tip = [(-0.035, 0), (0.035, 0), (0, 0.065)] if up else [(-0.035, 0.065), (0, 0), (0.035, 0.065)]
        prism(tip, 0.012, colour, 0, (x, -0.05, 0.12))
        for k in range(3):
            box(0.034, 0.012, (0.1, 0.07, 0.1)[(i + k) % 3], x + 0.075 + k * 0.05, -0.05, 0.1, colour, 0.002)
    thing("clocks", (1.5, 1.95, 2.42))
    for i, hour in enumerate((40, 220, 130)):
        x = -0.62 + i * 0.46
        cyl(0.17, 0.05, x, 0, 0.1, WHITE, 0.015, (90, 0, 0))
        cyl(0.14, 0.01, x, -0.025, 0.12, INK, 0, (90, 0, 0))
        for a, length in ((hour, 0.07), (hour * 3 + 60, 0.105)):
            tube([(x, -0.035, 0.125), (x + length * math.sin(math.radians(a)), -0.035, 0.125 + length * math.cos(math.radians(a)))], 0.009, SUN, 6)
    thing("printer", (1.58, 0.5, 0), 4)
    box(0.7, 0.56, 0.5, 0, 0, 0, SLATE, 0.03)
    box(0.62, 0.5, 0.26, 0, 0, 0.5, WHITE, 0.04)
    box(0.44, 0.03, 0.03, 0, -0.245, 0.6, INK, 0.006)
    box(0.09, 0.02, 0.05, 0.2, -0.25, 0.68, lit(MINT, 2), 0.004)
    path = curve([(0, -0.2, 0.615), (0, -0.36, 0.6), (0, -0.44, 0.4), (0, -0.42, 0.18), (0, -0.52, 0.03), (0, -0.72, 0.012)], 8)
    for p, q in zip(path, path[1:]):
        d = q - p
        box(0.38, d.length + 0.012, 0.008, 0, (p.y + q.y) / 2, (p.z + q.z) / 2 - 0.004, 0xFFFFFF, 0, (math.degrees(math.atan2(d.z, d.y)), 0, 0))
        k = path.index(p)
        if k % 2 == 0:
            box(0.26, 0.018, 0.004, -0.03, (p.y + q.y) / 2 - 0.004, (p.z + q.z) / 2 + 0.004, SUN if k % 6 == 0 else 0xB9B2CC, 0, (math.degrees(math.atan2(d.z, d.y)), 0, 0))
    thing("transcripts", (1.3, -1.35, 0), 28)
    for i in range(9):
        box(0.5, 0.66, 0.034, 0.012 * ((i * 7) % 5 - 2), 0.01 * ((i * 3) % 5 - 2), i * 0.036, 0xFFFFFF if i % 2 else 0xEDE8F6, 0.005, (0, 0, (i * 37) % 9 - 4))
    for i in range(7):
        box(0.3 if i % 3 else 0.36, 0.022, 0.003, -0.02, 0.22 - i * 0.065, 0.3245, SUN if i in (1, 4) else 0xB9B2CC, 0)
    tube(arc(0.15, 0, 351, 40, lambda x, y: (0.06 + x, -0.02 + y, 0.385)), 0.022, CORAL, 10, True)
    cyl(0.14, 0.008, 0.06, -0.02, 0.375, 0xC5F0FF, 0)
    tube([(0.17, -0.13, 0.385), (0.36, -0.31, 0.385)], 0.032, INK, 12)
    thing("files", (-1.6, 1.62, 0))
    box(0.56, 0.6, 1.3, 0, 0, 0, 0x7A63E0)
    for z in (0.06, 0.47, 0.88):
        box(0.48, 0.02, 0.36, 0, -0.305, z, 0x9A86F0, 0.012)
        box(0.18, 0.03, 0.035, 0, -0.325, z + 0.24, WHITE, 0.01)
    lathe([(0, 0), (0.12, 0), (0.15, 0.16), (0.12, 0.16), (0.1, 0.03), (0, 0.03)], 0, 0, 1.3, SUN)
    for i in range(6):
        a = math.radians(i * 60)
        ball(0.09, 0.09 * math.cos(a), 0.09 * math.sin(a), 1.52 + (i % 2) * 0.06, LEAF)
    plant("plant", (-1.6, -1.58, 0), CORAL, 8, 1.15)


def place(x, y, z, turn, kind, candles):
    a = math.radians(turn)

    def at(u, front=0.0):
        return x + u * math.cos(a) + front * math.sin(a), y + u * math.sin(a) - front * math.cos(a)

    def bar(u, w, h, bottom, colour, glow=1.8):
        px, py = at(u, 0.034)
        box(w, 0.006, h, px, py, z + bottom, lit(colour, glow), 0, (0, 0, turn))

    box(0.68, 0.05, 0.46, x, y, z, INK, 0.018, (0, 0, turn))
    bar(0, 0.61, 0.39, 0.035, 0x12302C, 0.7)
    if kind in (0, 5):
        for k, (low, h) in enumerate(candles):
            colour = 0x5CF0A8 if k % 3 else 0xFF6B6B
            bar(-0.23 + k * 0.077, 0.04, h, low + 0.02, colour)
            bar(-0.23 + k * 0.077, 0.009, h + 0.08, low - 0.02, colour)
    elif kind in (1, 4):
        line = [(-0.27, 0.1), (-0.18, 0.15), (-0.1, 0.12), (-0.01, 0.22), (0.08, 0.19), (0.17, 0.31), (0.27, 0.35)]
        tube([(*at(u, 0.036), z + v) for u, v in line], 0.009, lit(SUN if kind == 1 else 0x7DE8FF, 2.6), 6)
        for v in (0.12, 0.2, 0.28):
            bar(0, 0.56, 0.004, v, 0x3F6A62, 0.9)
    else:
        for k in range(6):
            bar(-0.19, 0.16, 0.02, 0.075 + k * 0.057, 0xFFB347 if k % 2 else 0xF3EFFF, 1.3)
            bar(0.0 + 0.04 * (k % 3), 0.12, 0.02, 0.075 + k * 0.057, 0x7DE8FF, 1.3)
            bar(0.22, 0.09, 0.02, 0.075 + k * 0.057, 0x5CF0A8 if k % 3 else 0xFF6B6B, 1.6)


def server_room():
    WALL = 0xF26A58
    CABLES = (SUN, MINT, VIOLET, SKY)

    def left():
        wall_left(0xFFD9CF)
        box(0.05, 1.0, 2.15, 0.09, -0.75, 0, WHITE, 0.02)
        box(0.06, 0.84, 2.02, 0.1, -0.75, 0, 0x8FE0D2, 0.02)
        cyl(0.2, 0.03, 0.135, -0.75, 1.42, WHITE, 0.01, (0, 90, 0))
        cyl(0.16, 0.02, 0.15, -0.75, 1.425, 0xD8F6FF, 0.004, (0, 90, 0))
        box(0.05, 0.05, 0.26, 0.15, -0.42, 0.92, COPPER, 0.02)
        box(0.06, 0.62, 0.62, 0.1, 0.62, 1.55, WHITE, 0.03)
        box(0.03, 0.42, 0.14, 0.135, 0.62, 1.79, lit(0x3FD69A, 1.1), 0.01)
        box(0.03, 0.14, 0.42, 0.135, 0.62, 1.65, lit(0x3FD69A, 1.1), 0.01)

    shell(WALL, 0xF6E4DC, 0x9E3F3C, left)
    again("floor")
    for i in range(6):
        for j in range(6):
            x, y = -1.675 + i * 0.67, -1.675 + j * 0.67
            box(0.645, 0.645, 0.014, x, y, 0, 0xFFF4EE if (i * 5 + j * 3) % 7 else 0xF2C9BD, 0.006)
            if (i * 5 + j * 3) % 7 == 0:
                for a in range(4):
                    for b in range(4):
                        cyl(0.035, 0.002, x - 0.2 + a * 0.133, y - 0.2 + b * 0.133, 0.014, 0xB87468, 0, n=10)
    for r in range(3):
        rack(r, (-0.82 + r * 0.86, 1.52, 0), CABLES)
    thing("tray", (0.05, 1.5, 2.12))
    for y in (-0.16, 0.16):
        box(3.0, 0.03, 0.09, 0, y, 0, WHITE, 0.01)
    for i in range(13):
        box(0.03, 0.34, 0.02, -1.44 + i * 0.24, 0, 0, WHITE, 0.006)
    for k, colour in enumerate(CABLES):
        tube(curve([(-1.5, -0.1 + k * 0.06, 0.05), (-0.5, -0.12 + k * 0.07, 0.055), (0.5, -0.09 + k * 0.05, 0.05), (1.5, -0.1 + k * 0.06, 0.055)]), 0.024, colour, 8)
    thing("switch", (0.12, -0.15, 0))
    box(0.92, 0.92, 0.2, 0, 0, 0.02, INK, 0.05, seg=4)
    box(0.8, 0.8, 0.02, 0, 0, 0.215, SLATE, 0.008)
    for side in range(4):
        a = math.radians(side * 90)
        for i in range(6):
            u, v = -0.3 + i * 0.12, -0.462
            x, y = u * math.cos(a) - v * math.sin(a), u * math.sin(a) + v * math.cos(a)
            box(0.075, 0.012, 0.055, x, y, 0.07, 0x8D84A8, 0.004, (0, 0, side * 90))
            box(0.022, 0.012, 0.018, x, y, 0.145, lit(0x5CF0A8 if (i + side) % 3 else SUN, 3), 0, (0, 0, side * 90))
    seats = ((-0.98, -1.18, 14), (1.38, -1.1, -14), (-1.28, 0.42, 60), (1.5, 0.42, 6))
    for k, (x, y, turn) in enumerate(seats):
        desktop(f"computer{k}", (x, y, 0), turn, CABLES[k])
    thing("cables")
    for (x, y, _), colour, start in zip(seats, CABLES, ((-0.3, -0.62), (0.42, -0.62), (-0.36, 0.02), (0.6, 0.05))):
        mid = ((x + start[0]) / 2 + 0.12, (y + start[1]) / 2 - 0.1, 0.035)
        tube(curve([(start[0], start[1], 0.09), (start[0] + (x - start[0]) * 0.15, start[1] + (y - start[1]) * 0.15, 0.035), mid, (x, y, 0.035)]), 0.026, colour, 10)
    thing("ladder", (1.72, 1.36, 0), -84)
    for s in (-0.17, 0.17):
        tube([(s, -0.26, 0), (s * 0.8, 0.12, 1.7)], 0.024, SUN, 8)
    for i in range(6):
        k = (i + 0.7) / 6.6
        tube([(-0.17, -0.26 + 0.38 * k, 1.7 * k), (0.17, -0.26 + 0.38 * k, 1.7 * k)], 0.019, WHITE, 8)


def rack(index, at, cables):
    thing(f"rack{index}", at)
    box(0.8, 0.86, 1.98, 0, 0, 0.03, INK, 0.03)
    box(0.68, 0.03, 1.8, 0, -0.42, 0.11, 0x17132A, 0.006)
    z, k = 0.14, 0
    while z < 1.78:
        h = (0.13, 0.13, 0.2, 0.09)[(k + index * 2) % 4]
        if index == 1 and 0.75 < z < 1.2:
            box(0.64, 0.05, 0.3, 0, -0.435, z, WHITE, 0.008)
            for i in range(8):
                for j in range(2):
                    x, up = -0.26 + i * 0.074, z + 0.06 + j * 0.13
                    box(0.045, 0.02, 0.045, x, -0.462, up, SLATE, 0.004)
                    if (i + j) % 2 == 0:
                        drop = 0.16 + 0.04 * (i % 3)
                        tube(curve([(x, -0.46, up + 0.02), (x + 0.03, -0.56, up - 0.02), (x + 0.08, -0.55, up - drop), (x + 0.15, -0.46, up - drop - 0.12)]), 0.014, cables[(i // 2 + j) % 4], 8)
            z += 0.33
            k += 1
            continue
        face = (0xE9E2F5, 0xCFC3E6, 0x6D628F, 0xF7F2F6)[(k + index) % 4]
        box(0.64, 0.05, h - 0.02, 0, -0.435, z, face, 0.01)
        for i in range(4):
            glow = (0x5CF0A8, 0x5CF0A8, SUN, 0x5AC8FA)[(i + k + index) % 4]
            box(0.024, 0.012, 0.024, 0.15 + i * 0.045, -0.464, z + h / 2 - 0.022, lit(glow, 3), 0.003)
        for i in range(5):
            box(0.05, 0.012, h * 0.42, -0.27 + i * 0.07, -0.462, z + h * 0.2, 0x8D84A8 if face > 0x800000 else INK, 0.004)
        z += h
        k += 1


def desktop(name, at, turn, colour):
    thing(name, at, turn)
    box(0.56, 0.46, 0.1, 0, 0, 0.02, 0xF6EBDD, 0.02)
    box(0.48, 0.42, 0.4, 0, 0.02, 0.14, 0xF6EBDD, 0.05, seg=4)
    box(0.4, 0.03, 0.3, 0, -0.185, 0.2, INK, 0.03)
    box(0.33, 0.012, 0.23, 0, -0.203, 0.235, lit(0x2B3F6E, 0.8), 0.01)
    for i, w in enumerate((0.2, 0.13, 0.17)):
        box(w, 0.008, 0.022, -0.13 + w / 2, -0.211, 0.4 - i * 0.055, lit(colour, 2), 0)
    box(0.12, 0.012, 0.02, 0.14, -0.232, 0.06, SLATE, 0.004)
    box(0.44, 0.15, 0.035, 0, -0.36, 0.0, 0xF6EBDD, 0.012)
    box(0.38, 0.1, 0.012, 0, -0.36, 0.032, 0xCFC3E6, 0.004)


def kitchen():
    TEAL = 0x2FBFAE

    def left():
        box(0.16, 4.03, 3, 0, -0.055, 0, 0xEAF7F2, 0.025)
        for i in range(10):
            for j in range(4):
                box(0.02, 0.375, 0.27, 0.085, -1.75 + i * 0.4, 1.0 + j * 0.295, WHITE if (i + j) % 5 else 0x9BE3D6, 0.012)

    shell(TEAL, 0xD9F2EA, 0x1F7C7E, left)
    again("floor")
    for i in range(8):
        for j in range(8):
            if (i + j) % 2:
                box(0.5, 0.5, 0.004, -1.75 + i * 0.5, -1.75 + j * 0.5, 0, 0x8FD9CC, 0)

    def unit(name, x0, x1, y=1.55, d=0.86):
        w, x = x1 - x0, (x0 + x1) / 2
        thing(name, (x, y, 0))
        box(w, d, 0.84, 0, 0, 0.08, WHITE, 0.015)
        box(w - 0.06, d - 0.1, 0.1, 0, 0.02, 0, INK, 0.01)
        box(w + 0.03, d + 0.06, 0.07, 0, -0.01, 0.92, CREAM)
        n = max(1, round(w / 0.55))
        for i in range(n):
            u = -w / 2 + (i + 0.5) * w / n
            box(w / n - 0.06, 0.03, 0.72, u, -d / 2 - 0.005, 0.14, 0xFFFFFF, 0.012)
            box(0.2, 0.035, 0.035, u, -d / 2 - 0.03, 0.76, COPPER, 0.014)

    unit("counter", -1.95, -0.5)
    unit("counter2", 1.05, 1.98)
    thing("range", (0.28, 1.5, 0))
    box(1.5, 0.96, 0.9, 0, 0, 0.06, SLATE, 0.025)
    box(1.5, 0.96, 0.05, 0, 0, 0.95, INK, 0.015)
    box(1.2, 0.03, 0.48, 0, -0.485, 0.16, INK)
    box(1.0, 0.02, 0.3, 0, -0.5, 0.25, lit(0xFF8A3C, 1.3))
    tube([(-0.55, -0.54, 0.71), (0.55, -0.54, 0.71)], 0.025, COPPER)
    for i in range(5):
        cyl(0.045, 0.05, -0.55 + i * 0.275, -0.495, 0.795, SUN if i == 2 else WHITE, 0.012, (90, 0, 0), n=20)
    for x in (-0.4, 0.4):
        for y in (-0.2, 0.24):
            lathe([(0.15, 0), (0.19, 0), (0.19, 0.03), (0.15, 0.03), (0.15, 0)], x, y, 1.0, 0x55496F)
            lathe([(0.07, 0), (0.09, 0), (0.09, 0.02), (0.07, 0.02), (0.07, 0)], x, y, 1.0, lit(0x6FB6FF, 2))
    thing("hood", (0.28, 1.62, 2.12))
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        top = v.co.z > 0
        v.co = Vector((v.co.x * (0.62 if top else 1.5), (v.co.y - 0.5) * (0.42 if top else 0.85) + 0.38, 0.12 + 0.4 * top))
    put(bm, WHITE, 0.02)
    box(1.54, 0.87, 0.12, 0, -0.05, 0, COPPER)
    box(0.6, 0.4, 0.5, 0, 0.18, 0.5, WHITE)
    box(1.2, 0.6, 0.01, 0, -0.05, -0.005, lit(0xFFE2B0, 2), 0)
    thing("pot", (-0.12, 1.74, 1.03), on="range")
    lathe([(0, 0), (0.21, 0), (0.22, 0.02), (0.22, 0.3), (0.235, 0.31), (0.2, 0.31), (0.2, 0.04), (0, 0.04)], 0, 0, 0, COPPER)
    cyl(0.2, 0.02, 0, 0, 0.235, 0xFFC76B, 0)
    for s in (-1, 1):
        tube([(s * 0.21, -0.06, 0.22), (s * 0.29, -0.05, 0.22), (s * 0.29, 0.05, 0.22), (s * 0.21, 0.06, 0.22)], 0.016, SUN, 8)
    thing("skillet", (0.62, 1.26, 1.04), on="range")
    lathe([(0, 0), (0.25, 0), (0.34, 0.11), (0.355, 0.11), (0.355, 0.125), (0.32, 0.125), (0.24, 0.025), (0, 0.025)], 0, 0, 0, INK, n=48)
    tube([(0.2, -0.27, 0.09), (0.3, -0.42, 0.13), (0.42, -0.62, 0.17)], 0.03, COPPER, 12)
    thing("pans", (-1.86, 0.2, 2.32))
    tube([(0, -1.5, 0.3), (0, 1.35, 0.3)], 0.022, COPPER)
    for y in (-1.4, 1.25):
        box(0.14, 0.04, 0.04, -0.05, y, 0.28, COPPER, 0.01)
    for y, r, colour in ((-1.15, 0.24, COPPER), (-0.55, 0.19, INK), (-0.05, 0.27, COPPER), (0.55, 0.16, COPPER), (0.98, 0.2, INK)):
        lathe([(0, 0), (r * 0.85, 0), (r, 0.1), (r * 0.93, 0.1), (r * 0.8, 0.02), (0, 0.02)], 0, y, -0.18 - r, colour, (0, 90, 0))
        box(0.025, 0.04, 0.4, 0.03, y, -0.2, SUN if colour == INK else INK, 0.012)
        tube([(0.03, y, 0.17), (0.03, y, 0.27), (0, y, 0.33)], 0.01, INK, 6)
    thing("pass", (-0.72, -0.42, 0))
    box(1.62, 0.86, 0.08, 0, 0, 0.9, CREAM, 0.03)
    box(1.5, 0.74, 0.06, 0, 0, 0.28, WOOD)
    for x in (-0.7, 0.7):
        for y in (-0.33, 0.33):
            box(0.09, 0.09, 0.9, x, y, 0, WHITE)
    for i, (colour, r) in enumerate(((WHITE, 0.2), (PINK, 0.2), (WHITE, 0.19), (MINT, 0.19), (WHITE, 0.18))):
        lathe([(0, 0), (r * 0.6, 0), (r, 0.035), (r * 0.97, 0.045), (r * 0.6, 0.015), (0, 0.015)], -0.45, 0, 0.34 + i * 0.035, colour)
    lathe([(0, 0), (0.16, 0), (0.17, 0.02), (0.17, 0.24), (0.15, 0.24), (0.15, 0.04), (0, 0.04)], 0.1, 0.02, 0.34, VIOLET)
    box(0.36, 0.3, 0.22, 0.5, 0, 0.34, WOOD)
    for x in (-0.72, 0.72):
        tube([(x, 0.36, 0.95), (x, 0.36, 1.52)], 0.02, COPPER, 8)
    box(1.5, 0.05, 0.05, 0, 0.36, 1.5, COPPER, 0.015)
    for i, (w, h) in enumerate(((0.15, 0.26), (0.14, 0.2), (0.16, 0.3), (0.14, 0.23), (0.15, 0.27))):
        x = -0.54 + i * 0.27
        box(w, 0.008, h, x, 0.33, 1.51 - h, 0xFFFFFF if i % 2 else 0xFFF3C9, 0.001, (3, 0, (i * 5) % 7 - 3))
        for k in range(3):
            box(w * 0.6, 0.004, 0.012, x - w * 0.08, 0.3235, 1.46 - k * 0.045, CORAL if k == 0 else 0x9A91B5, 0)
    for x, colour in ((-0.5, CORAL), (0.02, SUN)):
        lathe([(0, 0), (0.14, 0), (0.22, 0.03), (0.215, 0.04), (0.14, 0.014), (0, 0.014)], x, -0.12, 0.98, 0xFFFFFF)
        ball(0.075, x - 0.02, -0.12, 1.0, colour, (1, 1, 0.6))
        for k in range(5):
            ball(0.018, x + 0.12 * math.cos(k * 0.5 - 0.4), -0.12 + 0.12 * math.sin(k * 0.5 - 0.4), 1.005, LEAF)
    lathe([(0, 0), (0.09, 0), (0.09, 0.02), (0.075, 0.025), (0.07, 0.06), (0.04, 0.09), (0, 0.1)], 0.5, -0.16, 0.98, SUN)
    ball(0.016, 0.5, -0.16, 1.09, INK)
    thing("jars", (-1.35, 1.72, 0.99), on="counter")
    for i, (colour, h) in enumerate(((SUN, 0.3), (CORAL, 0.24), (VIOLET, 0.34), (LEAF, 0.22))):
        x = -0.42 + i * 0.27
        lathe([(0, 0), (0.1, 0), (0.105, 0.02), (0.105, h - 0.03), (0.08, h), (0, h)], x, 0, 0, colour)
        cyl(0.088, 0.05, x, 0, h - 0.005, CREAM, 0.012)
    thing("knives", (1.55, 1.72, 0.99), on="counter2")
    box(0.3, 0.22, 0.3, 0, 0, 0, 0xE9A95F, 0.025, (14, 0, 0))
    for i in range(3):
        box(0.045, 0.05, 0.15, -0.09 + i * 0.09, -0.07, 0.27, INK, 0.014, (14, 0, 0))
    thing("hat", (1.45, 1.86, 1.72))
    box(0.1, 0.12, 0.05, 0, 0.03, 0.28, COPPER)
    chef_hat(0, -0.06, 0)
    thing("camera", (1.5, -1.02, 0), -128)
    for t in (90, 210, 330):
        c, s = math.cos(math.radians(t)), math.sin(math.radians(t))
        tube([(0.34 * c, 0.34 * s, 0.03), (0, 0, 0.72)], 0.026, INK, 8)
        ball(0.045, 0.34 * c, 0.34 * s, 0.045, SUN)
    cyl(0.06, 0.2, 0, 0, 0.68, SLATE)
    box(0.3, 0.52, 0.3, 0, 0, 0.88, VIOLET, 0.045, seg=4)
    cyl(0.12, 0.22, 0, -0.35, 0.92, INK, 0.02, (90, 0, 0))
    lathe([(0.12, 0), (0.17, 0.1), (0.155, 0.1), (0.1, 0)], 0, -0.45, 1.03, SLATE, (90, 0, 0))
    cyl(0.095, 0.02, 0, -0.455, 1.02, 0x9AD9F5, 0.004, (90, 0, 0))
    box(0.09, 0.3, 0.06, 0, 0.04, 1.2, INK)
    for y in (-0.1, 0.18):
        cyl(0.13, 0.09, 0, y, 1.24, INK, 0.02, (0, 90, 0))
        cyl(0.05, 0.1, 0, y, 1.235, SUN, 0.01, (0, 90, 0))
    box(0.05, 0.03, 0.05, 0.1, -0.262, 1.1, lit(0xFF4B4B, 4), 0.008)
    thing("live", (-1.42, 1.94, 1.5))
    box(0.8, 0.12, 0.3, 0, 0, 0, INK, 0.04)
    box(0.7, 0.03, 0.2, 0, -0.06, 0.05, lit(0xFF5A52, 1.7), 0.02)
    ball(0.045, -0.24, -0.075, 0.15, lit(0xFFFFFF, 2), (1, 0.3, 1))
    for i, w in enumerate((0.1, 0.07, 0.12)):
        box(w, 0.012, 0.05, -0.1 + i * 0.15, -0.078, 0.125, lit(0xFFFFFF, 2), 0.004)
    plant("herbs", (-1.6, -1.62, 0), COPPER, 7, 0.9)


def school():
    WALL = 0x9B84F0

    def left():
        wall_left(0xE3DBFB)
        for i, (y, colour) in enumerate(((-0.82, SUN), (-0.12, CORAL), (0.58, MINT), (1.28, PINK))):
            frame(0.09, y, 1.72, 0.58, 0.46, WOOD if i % 2 else WHITE, 0xFFFDF5, "left")
            box(0.008, 0.3, 0.03, 0.118, y, 2.05, INK, 0)
            for k in range(3):
                box(0.008, 0.36 - 0.06 * k, 0.014, 0.118, y, 1.98 - k * 0.045, 0xB9B2CC, 0)
            cyl(0.045, 0.012, 0.12, y + 0.17, 1.82, colour, 0.002, (0, 90, 0), n=18)

    shell(WALL, 0xF6E3C8, 0x5E4BB0, left)
    podium(WHITE, 0xD9CEFA, 1.05, (0.2, -0.3, 0))
    thing("board", (0.62, 1.94, 1.08))
    box(2.35, 0.07, 1.02, 0, 0, 0, WOOD)
    box(2.2, 0.02, 0.88, 0, -0.04, 0.07, 0x23554C, 0.004)
    box(1.2, 0.1, 0.03, 0, -0.07, -0.01, WOOD, 0.008)
    for i, colour in enumerate((0xFFFFFF, SUN, 0xFFB7C9)):
        cyl(0.012, 0.09, -0.3 + i * 0.14, -0.1, -0.02, colour, 0.002, (0, 90, 0), n=10)
    chalk = 0xF4FFF9
    y = -0.055
    tube(arc(0.13, 0, 350, 26, lambda a, b: (-0.72 + a, y, 0.62 + b * 0.8)), 0.011, chalk, 6, True)
    tube(arc(0.055, 0, 350, 20, lambda a, b: (-0.72 + a, y, 0.62 + b * 1.9)), 0.009, chalk, 6, True)
    tube([(-0.72, y, 0.51), (-0.72, y, 0.2)], 0.018, chalk, 6)
    tube(curve([(-0.45, y, 0.5), (-0.3, y, 0.56), (-0.15, y, 0.5)]), 0.011, SUN, 6)
    tube([(-0.22, y, 0.57), (-0.15, y, 0.5), (-0.24, y, 0.45)], 0.011, SUN, 6)
    for pts in ([(0.22, 0.72), (0.04, 0.5), (0.22, 0.28)], [(0.5, 0.76), (0.36, 0.24)], [(0.64, 0.72), (0.82, 0.5), (0.64, 0.28)]):
        tube([(a, y, b) for a, b in pts], 0.02, chalk, 8)
    thing("bench", (-1.12, 1.42, 0))
    box(1.4, 0.8, 0.07, 0, 0, 0.84, 0xEDE8F4, 0.025)
    for x in (-0.6, 0.6):
        for yy in (-0.3, 0.3):
            box(0.07, 0.07, 0.84, x, yy, 0, WHITE)
    box(1.3, 0.7, 0.04, 0, 0, 0.3, 0xD9D2E8, 0.015)
    lathe([(0, 0), (0.14, 0), (0.2, 0.2), (0.21, 0.2), (0.21, 0.215), (0.185, 0.215), (0.12, 0.02), (0, 0.02)], -0.3, 0, 0.34, COPPER)
    box(0.42, 0.34, 0.2, 0.3, 0, 0.34, SUN, 0.02)
    tube([(0.05, -0.2, 0.955), (0.45, -0.12, 0.955)], 0.045, WOOD, 16)
    for a, b in (((-0.02, -0.214), (0.05, -0.2)), ((0.45, -0.12), (0.52, -0.106))):
        tube([(*a, 0.955), (*b, 0.955)], 0.02, COPPER, 10)
    ball(0.12, 0.3, 0.14, 0.93, 0xFFF3DC, (1.3, 1, 0.5))
    thing("bowl", (-1.48, 1.47, 0.91), on="bench")
    lathe([(0, 0), (0.13, 0), (0.24, 0.17), (0.25, 0.17), (0.25, 0.185), (0.225, 0.185), (0.11, 0.02), (0, 0.02)], 0, 0, 0, MINT)
    ball(0.15, 0, 0, 0.12, 0xFFF3DC, (1.3, 1.3, 0.5))
    thing("whisk", (-1.48, 1.47, 0.91), on="bench")
    for k in range(4):
        a = math.radians(k * 45)
        tube([(0.055 * math.sin(t) * math.cos(a) + 0.1 * u, 0.055 * math.sin(t) * math.sin(a), 0.11 + 0.2 * u) for t, u in zip(np.linspace(0, 2 * math.pi, 16), [*np.linspace(1, 0, 8), *np.linspace(0, 1, 8)])], 0.006, WHITE, 6)
    tube([(0.1, 0, 0.31), (0.19, 0, 0.49)], 0.02, CORAL, 10)
    thing("coats", (-1.9, -1.62, 0.78))
    box(0.05, 0.8, 0.07, 0, 0.1, 0.92, WOOD, 0.015)
    for y, colour, dark in ((-0.12, 0xFFFFFF, 0xDAD3E8), (0.36, SLATE, INK)):
        cyl(0.018, 0.08, 0.05, y, 0.87, COPPER, 0.004, (0, 90, 0), n=12)
        box(0.13, 0.32, 0.66, 0.06, y, 0.24, colour, 0.055, taper=0.86, seg=5)
        for s in (-1, 1):
            box(0.1, 0.1, 0.52, 0.06, y + s * 0.18, 0.33, colour, 0.045, (s * 8, 0, 0), seg=5)
        ball(0.09, 0.06, y, 0.87, dark, (0.8, 1.1, 0.6))
        for k in range(4):
            if colour == 0xFFFFFF:
                for s in (-0.05, 0.05):
                    ball(0.014, 0.128, y + s, 0.38 + k * 0.12, INK)
    for s in (-0.05, 0.05):
        tube([(0.13, 0.36 + s, 0.82), (0.135, 0.36 + s, 0.62)], 0.009, PINK, 6)
    thing("desk", (0.98, 1.42, 0))
    box(1.45, 0.72, 0.07, 0, 0, 0.7, CREAM, 0.03)
    for x in (-0.62, 0.62):
        box(0.07, 0.6, 0.7, x, 0, 0, WHITE)
    books(0.42, 0.12, 0.77, ((0.07, 0.3, PINK), (0.06, 0.34, VIOLET), (0.08, 0.27, MINT)), 0.22, "x")
    box(0.28, 0.2, 0.05, 0.42, -0.2, 0.77, SUN, 0.008, (0, 0, 14))
    box(0.25, 0.18, 0.045, 0.42, -0.2, 0.822, WHITE, 0.008, (0, 0, -6))
    thing("laptop", (0.8, 1.42, 0.77), on="desk")
    laptop(0, 0, 0, SLATE, 0, 1.2, 0x3A2F66)
    thing("stool", (0.82, 0.86, 0))
    for t in range(45, 405, 90):
        c, s = math.cos(math.radians(t)), math.sin(math.radians(t))
        tube([(0.2 * c, 0.2 * s, 0), (0.12 * c, 0.12 * s, 0.44)], 0.02, WHITE, 8)
    cyl(0.2, 0.06, 0, 0, 0.44, CORAL, 0.02)
    thing("backpack", (1.6, 0.72, 0), -62)
    box(0.42, 0.26, 0.54, 0, 0, 0, 0x4DB3F0, 0.1, taper=0.86, seg=6)
    box(0.3, 0.12, 0.24, 0, -0.16, 0.05, 0x2F78B4, 0.05, seg=5)
    tube(arc(0.07, 0, 180, 10, lambda a, b: (a, 0, 0.53 + b)), 0.016, INK, 8)
    thing("globe", (1.72, -0.36, 0))
    box(0.42, 0.42, 0.62, 0, 0, 0, WOOD, 0.025)
    box(0.34, 0.02, 0.24, 0, -0.21, 0.32, CREAM, 0.01)
    cyl(0.12, 0.03, 0, 0, 0.62, COPPER)
    tube(arc(0.235, -75, 105, 24, lambda a, b: (a, 0, 0.94 + b)), 0.016, COPPER, 8)
    thing("earth", (1.72, -0.36, 0.94), on="globe")
    ball(0.2, 0, 0, 0, 0x4DB3F0)
    for a, b, s in ((0.3, 0.4, 1.2), (1.5, -0.2, 1.0), (2.7, 0.5, 1.3), (4.0, 0.1, 1.1), (5.2, -0.5, 0.9), (5.0, 0.8, 0.8)):
        ball(0.085 * s, 0.137 * math.cos(a) * math.cos(b), 0.137 * math.sin(a) * math.cos(b), 0.137 * math.sin(b), 0x57CDA0)


def workshop():
    WALL = 0xFFD23C

    def left():
        wall_left(0xFFF0C2)
        box(0.05, 2.5, 1.35, 0.1, -0.15, 1.12, 0xFFFFFF)
        for i in range(12):
            for j in range(6):
                cyl(0.014, 0.004, 0.126, -1.25 + i * 0.2, 1.22 + j * 0.22, 0xD6CBE6, 0, (0, 90, 0), n=8)
        x = 0.16
        box(0.05, 0.07, 0.5, x, -1.12, 1.45, CORAL, 0.02)
        box(0.09, 0.3, 0.11, x, -1.12, 1.95, SLATE, 0.03)
        box(0.05, 0.08, 0.6, x, -0.66, 1.45, VIOLET, 0.02)
        lathe([(0.055, -0.025), (0.12, -0.025), (0.12, 0.025), (0.055, 0.025), (0.055, -0.025)], x, -0.66, 2.12, VIOLET, (0, 90, 0), 6)
        lathe([(0.04, -0.025), (0.09, -0.025), (0.09, 0.025), (0.04, 0.025), (0.04, -0.025)], x, -0.66, 1.42, VIOLET, (0, 90, 0), 6)
        cyl(0.05, 0.24, x, -0.24, 1.42, SUN, 0.02)
        cyl(0.018, 0.4, x, -0.24, 1.66, SLATE, 0.004)
        cyl(0.05, 0.24, x, -0.04, 1.42, MINT, 0.02)
        cyl(0.018, 0.34, x, -0.04, 1.66, SLATE, 0.004)
        prism([(0, 0), (0.62, 0.1), (0.62, 0.24), (0, 0.22)], 0.02, 0xCFC3E6, 0.002, (x, 0.22, 1.7), (0, 0, 90))
        box(0.06, 0.2, 0.26, x, 0.2, 1.64, WOOD, 0.04)

    shell(WALL, 0xE9DFF7, 0xB98A17, left)
    podium(WHITE, 0xD9CEFA, 1.22, (0.16, -0.3, 0))
    thing("bench", (0.15, 1.52, 0))
    box(3.0, 0.86, 0.12, 0, 0, 0.8, WOOD, 0.03)
    for x in (-1.32, 1.32):
        for y in (-0.32, 0.32):
            box(0.13, 0.13, 0.8, x, y, 0, WHITE)
    box(2.7, 0.7, 0.05, 0, 0, 0.24, CREAM, 0.015)
    for i, colour in enumerate((VIOLET, CORAL, MINT)):
        box(0.62, 0.5, 0.34, -0.85 + i * 0.84, -0.04, 0.29, colour, 0.03)
        box(0.26, 0.02, 0.07, -0.85 + i * 0.84, -0.295, 0.45, WHITE, 0.015)
    thing("ship", (-0.86, 1.5, 0.92), on="bench")
    prism([(-0.5, 0), (0.42, 0), (0.6, 0.2), (-0.56, 0.2)], 0.4, 0x3D8BF2, 0.03)
    box(1.04, 0.3, 0.03, -0.02, 0, 0.2, WHITE, 0.01)
    box(0.13, 0.24, 0.22, -0.44, 0, 0.22, WHITE, 0.02)
    thing("cargo", (-0.86, 1.5, 1.14), on="ship")
    for i in range(4):
        for j in range(3 - (i == 0) - (i == 3)):
            box(0.19, 0.28, 0.13, -0.26 + i * 0.2, 0, 0.01 + j * 0.135, (SKY, WHITE, 0x3D8BF2, SUN, CORAL)[(i * 2 + j) % 5], 0.012)
            for k in range(3):
                box(0.012, 0.29, 0.1, -0.31 + i * 0.2 + k * 0.05, 0, 0.025 + j * 0.135, 0xE9F3FF, 0)
    thing("crab", (0.2, 1.36, 0.92), -14, on="bench")
    RUST = 0xF0642E
    ball(0.17, 0, 0, 0.16, RUST, (1.35, 0.85, 0.72))
    for k in range(7):
        a = math.radians(30 + k * 20)
        ball(0.035, 0.215 * math.cos(a), 0.02, 0.16 + 0.125 * math.sin(a), RUST, (1, 1.4, 1), n=14)
    for s in (-1, 1):
        for k in range(3):
            tube(curve([(s * 0.14, -0.02 + k * 0.05, 0.1), (s * 0.25, -0.04 + k * 0.07, 0.12), (s * 0.29, -0.05 + k * 0.08, 0.015)], 6), 0.02, 0xD9501F, 8)
        tube(curve([(s * 0.18, -0.06, 0.16), (s * 0.29, -0.1, 0.2), (s * 0.29, -0.12, 0.3)], 6), 0.026, RUST, 8)
        ball(0.07, s * 0.29, -0.12, 0.34, RUST, (0.9, 0.6, 1.05), n=14)
        ball(0.045, s * 0.25, -0.12, 0.42, RUST, (0.55, 0.6, 1.2), (0, s * 18, 0), n=14)
        ball(0.04, s * 0.33, -0.12, 0.415, RUST, (0.55, 0.6, 1.2), (0, -s * 18, 0), n=14)
        ball(0.042, s * 0.06, -0.125, 0.22, INK, (1, 0.6, 1.15), n=14)
        ball(0.014, s * 0.06 + 0.012, -0.152, 0.238, 0xFFFFFF, n=14)
    tube(curve([(-0.035, -0.148, 0.15), (0, -0.155, 0.135), (0.035, -0.148, 0.15)], 6), 0.008, INK, 6)
    thing("typescript", (0.78, 1.55, 0.92), on="bench")
    box(0.5, 0.42, 0.5, 0, 0, 0, 0x3178C6, 0.045)
    box(0.18, 0.03, 0.045, -0.105, -0.215, 0.27, 0xFFFFFF, 0.008)
    box(0.05, 0.03, 0.21, -0.105, -0.215, 0.08, 0xFFFFFF, 0.008)
    tube(curve([(0.185, -0.215, 0.262), (0.14, -0.215, 0.292), (0.075, -0.215, 0.275), (0.075, -0.215, 0.215), (0.125, -0.215, 0.187), (0.18, -0.215, 0.158), (0.175, -0.215, 0.1), (0.115, -0.215, 0.083), (0.06, -0.215, 0.115)], 6), 0.024, 0xFFFFFF, 10)
    thing("palm", (1.36, 1.42, 0.92), on="bench")
    cyl(0.25, 0.035, 0, 0, 0, SKY, 0.012)
    ball(0.17, 0, 0, 0.035, 0xFFE0A3, (1.15, 1.15, 0.42))
    trunk = [(0.02, 0, 0.09), (-0.03, 0, 0.2), (-0.02, 0, 0.32), (0.05, 0, 0.43)]
    tube(curve(trunk, 6), 0.03, 0x9A6A48, 10)
    for k in range(6):
        a = math.radians(k * 60 + 20)
        c, s = math.cos(a), math.sin(a)
        ball(0.12, 0.05 + 0.1 * c, 0.1 * s, 0.445, LEAF, (1.15, 0.4, 0.22), (0, 24, math.degrees(a)), n=16)
    for a, b in ((0.02, -0.04), (0.085, -0.03)):
        ball(0.028, a, b, 0.41, CORAL, n=14)
    thing("git", (1.12, 1.93, 1.75))
    box(1.5, 0.05, 0.86, 0, 0, 0, INK, 0.03)
    for pts, colour in (([(-0.6, 0.2), (0.6, 0.2)], WHITE), ([(-0.35, 0.2), (-0.15, 0.44), (0.2, 0.44), (0.4, 0.2)], PINK), ([(-0.15, 0.44), (0.0, 0.66), (0.42, 0.66)], MINT)):
        line = [(a, -0.045, b) for a, b in pts]
        tube(curve(line, 8) if len(line) > 2 else line, 0.02, colour, 8)
    for a, b, colour in ((-0.6, 0.2, WHITE), (-0.35, 0.2, WHITE), (0.05, 0.2, WHITE), (0.4, 0.2, WHITE), (0.6, 0.2, WHITE), (-0.15, 0.44, PINK), (0.2, 0.44, PINK), (0.0, 0.66, MINT), (0.42, 0.66, MINT)):
        ball(0.052, a, -0.045, b, colour, (1, 0.7, 1))
    thing("belt", (1.6, -0.3, 0), 84)
    track = [*arc(0.2, 90, 270, 12, lambda a, b: (a - 0.3, b, 0)), *arc(0.2, -90, 90, 12, lambda a, b: (a + 0.3, b, 0))]
    tube([(a, b, 0.42) for a, b, _ in track], 0.085, SLATE, 12, True)
    for x in (-0.3, 0.3):
        cyl(0.05, 0.4, x, 0, 0, WHITE)
        cyl(0.13, 0.03, x, 0, 0, INK)
    for (a, b, _), colour in zip(track[2::7], (LEAF, SUN, LEAF, CORAL)):
        box(0.15, 0.15, 0.15, a, b, 0.5, colour, 0.02, (0, 0, 20))
    thing("toolbox", (-1.5, -1.3, 0), 50)
    box(0.8, 0.4, 0.34, 0, 0, 0, CORAL, 0.03)
    box(0.7, 0.3, 0.02, 0, 0, 0.33, INK, 0.004)
    box(0.8, 0.06, 0.34, 0, 0.23, 0.32, 0xFF8A70, 0.025, (-24, 0, 0))
    for i, (h, colour) in enumerate(((0.3, SUN), (0.22, MINT), (0.34, VIOLET), (0.25, WHITE))):
        tube([(-0.26 + i * 0.17, 0, 0.3), (-0.24 + i * 0.17, -0.02, 0.33 + h)], 0.03, colour, 10)
    box(0.09, 0.02, 0.09, 0, -0.205, 0.2, SUN, 0.01)
    thing("lamp", (-0.15, 1.96, 2.42))
    for a in (0, 60, 120):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        tube([(0.34 * math.cos(t) * c - 0.13 * math.sin(t) * s, -0.09, 0.34 * math.cos(t) * s + 0.13 * math.sin(t) * c) for t in np.linspace(0, 2 * math.pi, 48, endpoint=False)], 0.016, lit(0x5BE3FF, 2.6), 8, True)
    ball(0.062, 0, -0.09, 0, lit(0xB5F3FF, 3))
    cyl(0.05, 0.06, 0, -0.03, -0.03, INK, 0.01, (90, 0, 0))


def porch():
    GRASS, STONE = 0x9BDDA0, 0xF3E3EC

    def left():
        for i in range(9):
            y = -1.85 + i * 0.46
            box(0.05, 0.26, 0.72, 0.08, y, 0, WHITE)
            prism([(-0.13, 0), (0.13, 0), (0, 0.13)], 0.05, WHITE, 0.012, (0.08, y, 0.71), (0, 0, 90))
        for z in (0.2, 0.52):
            box(0.04, 3.95, 0.07, 0.04, -0.03, z, WHITE, 0.012)

    shell(0xFF8FAE, GRASS, 0x6E4C8C, left)
    again("right")
    for i in range(9):
        box(4.16, 0.03, 0.02, 0, 1.96, 0.3 + i * 0.32, 0xE8708F, 0.006)
    box(4.3, 0.4, 0.12, 0, 1.94, 2.95, WHITE, 0.03)
    again("floor")
    for x, y, w, d, r in ((0.5, -1.72, 0.7, 0.42, 6), (0.42, -1.18, 0.62, 0.42, -5), (0.52, -0.64, 0.7, 0.4, 3), (0.46, -0.1, 0.64, 0.42, -4)):
        box(w, d, 0.03, x, y, 0, STONE, 0.012, (0, 0, r))
    for i in range(26):
        a, b = -1.8 + (i * 0.733) % 3.6, -1.85 + (i * 1.37) % 3.3
        if not (0.0 < a < 0.95 and b < 0.3):
            for s in (-0.03, 0, 0.03):
                box(0.02, 0.02, 0.1, a + s, b, 0, 0x6CC588, 0.004, (0, s * 500, 0), 0.4)
    thing("porch", (0.48, 1.42, 0))
    box(1.7, 1.02, 0.12, 0, 0, 0, STONE, 0.03)
    box(1.3, 0.3, 0.06, 0, -0.62, 0, STONE)
    thing("door", (0.48, 1.95, 0.12), on="porch")
    box(1.06, 0.1, 2.0, 0, 0, 0, WHITE)
    box(0.86, 0.08, 1.86, 0, -0.03, 0, VIOLET, 0.02)
    for z in (0.14, 0.7):
        for x in (-0.19, 0.19):
            box(0.28, 0.03, 0.44 if z < 0.5 else 0.3, x, -0.065, z, 0x8E79EE, 0.012)
    cyl(0.2, 0.03, 0, -0.07, 1.36, WHITE, 0.01, (90, 0, 0))
    cyl(0.16, 0.02, 0, -0.085, 1.365, lit(0xFFE2A8, 2.6), 0.002, (90, 0, 0))
    ball(0.045, 0.33, -0.1, 0.96, SUN)
    thing("canopy", (0.48, 1.6, 2.28))
    prism([(-0.72, 0), (0.72, 0), (0.6, 0.12), (0, 0.5), (-0.6, 0.12)], 0.78, 0x9A86F0, 0.025)
    thing("lantern", (-0.42, 1.86, 1.72))
    box(0.06, 0.16, 0.04, 0, 0, 0.2, INK, 0.012)
    box(0.15, 0.15, 0.22, 0, -0.1, 0, lit(0xFFD98A, 3.2), 0.02)
    for z in (-0.02, 0.21):
        box(0.19, 0.19, 0.03, 0, -0.1, z, INK, 0.01)
    thing("window", (1.6, 1.94, 1.1))
    box(0.66, 0.08, 0.96, 0, 0, 0, WHITE)
    for x in (-0.145, 0.145):
        for z in (0.07, 0.5):
            box(0.26, 0.02, 0.39, x, -0.04, z, lit(0xFFE2A8, 2.0), 0.004)
    box(0.8, 0.22, 0.18, 0, -0.14, -0.2, COPPER, 0.025)
    for i in range(7):
        ball(0.075, -0.3 + i * 0.1, -0.14 - 0.04 * (i % 2), 0.03, (PINK, SUN, CORAL, 0xFFFFFF)[i % 4])
        ball(0.06, -0.27 + i * 0.09, -0.1, -0.02, LEAF)
    thing("letterbox", (1.6, -0.95, 0), -16)
    box(0.11, 0.11, 0.82, 0, 0, 0, WOOD)
    prism([*arc(0.19, 0, 180, 14, lambda a, b: (a, 0.2 + b)), (-0.19, 0), (0.19, 0)], 0.62, 0x4DB3F0, 0.02, (0, 0, 0.82))
    prism([*arc(0.155, 0, 180, 14, lambda a, b: (a, 0.2 + b)), (-0.155, 0.03), (0.155, 0.03)], 0.02, 0x2F78B4, 0.004, (0, -0.31, 0.82))
    for i, colour in enumerate((0xFFFFFF, 0xFFE9B8)):
        box(0.25, 0.2, 0.02, 0, -0.36, 0.93 + i * 0.035, colour, 0.003, (0, 0, i * 7 - 3))
    thing("flag", (1.8, -0.95, 1.02), -16, on="letterbox")
    box(0.02, 0.04, 0.3, 0.0, 0, 0, WHITE, 0.006)
    box(0.02, 0.17, 0.11, 0.0, -0.08, 0.2, CORAL, 0.006)
    thing("mat", (0.48, 1.16, 0.12), on="porch")
    box(0.86, 0.42, 0.03, 0, 0, 0, SUN, 0.012)
    box(0.74, 0.3, 0.032, 0, 0, 0, 0xE89A3C, 0.008)
    cat("cat", (0.98, 1.2, 0.12), 12, "sit", on="porch")
    thing("parcels", (-0.22, 1.36, 0.0), 12)
    box(0.44, 0.38, 0.34, 0, 0, 0, WOOD, 0.015)
    box(0.07, 0.385, 0.345, 0, 0, 0, 0xFFF3DC, 0.012)
    box(0.3, 0.26, 0.2, 0.03, -0.01, 0.34, 0xE0AE74, 0.012, (0, 0, 14))
    thing("tree", (-1.22, 0.5, 0))
    BARK = 0x7A4F62
    tube(curve([(0, 0, 0), (0.06, 0, 0.5), (-0.03, 0.02, 1.0), (0.05, 0, 1.5)]), 0.1, BARK, 14)
    for tip in ((0.52, -0.3, 1.85), (-0.38, 0.32, 1.95), (0.12, 0.42, 2.1), (-0.2, -0.45, 1.75)):
        tube(curve([(0, 0.01, 1.05), (tip[0] * 0.5, tip[1] * 0.5, 1.45), tip]), 0.045, BARK, 10)
    for i, (x, y, z, r) in enumerate(((0, 0, 2.2, 0.52), (0.52, -0.3, 1.98, 0.38), (-0.4, 0.34, 2.06, 0.4), (0.14, 0.5, 2.2, 0.38), (-0.22, -0.48, 1.9, 0.36), (0.38, 0.2, 2.42, 0.34), (-0.2, -0.05, 2.52, 0.36), (0.72, -0.05, 2.12, 0.24), (-0.02, -0.66, 2.12, 0.24))):
        ball(r, x, y, z, 0xFFB7C9 if i % 3 else 0xFFD0DC, (1, 1, 0.82), n=24)
    for i in range(15):
        a, r = i * 2.4, 0.25 + (i % 5) * 0.17
        ball(0.035, r * math.cos(a), r * math.sin(a), 0.008, 0xFFB7C9, (1.2, 0.8, 0.25), n=10)
    thing("seat", (-1.12, -1.28, 0), 40)
    for x in (-0.44, 0.44):
        box(0.07, 0.36, 0.34, x, 0, 0, INK)
        box(0.06, 0.06, 0.42, x, 0.17, 0.33, INK, 0.015, (-10, 0, 0))
    for y in (-0.13, 0, 0.13):
        box(1.12, 0.11, 0.045, 0, y, 0.34, SUN, 0.015)
    for z in (0.48, 0.63):
        box(1.12, 0.035, 0.1, 0, 0.19 + (z - 0.48) * 0.18, z, SUN, 0.015, (-10, 0, 0))


ROOMS = (
    ("desk", desk),
    ("vertuoza", worksite),
    ("masana", home_care),
    ("orano", reactor),
    ("candriam", trading),
    ("cognacq-jay", server_room),
    ("tf1", kitchen),
    ("school", school),
    ("stack", workshop),
    ("contact", porch),
    ("cats", cats),
)
