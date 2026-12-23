"""The two cats of the desk room on their feet, in parts that `src/rooms/cat-body.ts` moves. Each faces -y."""

import kit
from kit import *

BACK = 0.27
SCALE = 1.04
# The hips and the shoulders, from the middle of the body. `src/rooms/cat-body.ts` holds the same places.
LEGS = {"front": (0.075, -0.2, -0.05), "hind": (0.082, 0.2, -0.04)}
HALF_LEG = 0.115


def cats():
    grey((0, 0, 0))
    luna((3, 0, 0))


def body(name, at, paint):
    thing(name, (at[0], at[1], at[2] + BACK * SCALE), scale=SCALE)
    skin([
        (0, -0.15, 0.0, 0.122, 0.165, 0.128),
        (0, 0.04, -0.012, 0.132, 0.24, 0.125),
        (0, 0.2, 0.0, 0.13, 0.135, 0.128),
        (0, -0.24, 0.06, 0.09, 0.095, 0.105),
        *((s * 0.078, -0.2, -0.04, 0.056, 0.075, 0.09) for s in (-1, 1)),
        *((s * 0.085, 0.2, -0.03, 0.062, 0.1, 0.1) for s in (-1, 1)),
    ], paint(), 3000)
    neck, root = point((0, -0.28, 0.085)), point((0, 0.3, 0.06))
    legs = {(end, side): point((side * x, y, z)) for end, (x, y, z) in LEGS.items() for side in (-1, 1)}
    return neck, root, legs


def leg(name, on, at, end, fur, paw):
    """Two halves, each hung from its own joint: the knee, and the hip or the shoulder."""
    wide = 0.054 if end == "hind" else 0.047
    thing(name, at, scale=SCALE, on=on)
    skin([(0, 0, -0.02, wide, wide * 1.25, 0.062), (0, 0, -0.08, wide * 0.82, wide * 0.95, 0.066)], fur, 420)
    knee = point((0, 0, -HALF_LEG))
    thing(f"{name}-paw", knee, scale=SCALE, on=name)
    skin([
        (0, 0, 0, wide * 0.8, wide * 0.9, 0.045),
        (0, 0, -0.05, wide * 0.72, wide * 0.8, 0.06),
        (0, -0.022, -HALF_LEG + 0.03, 0.045, 0.062, 0.031),
    ], paw(), 520)


def tail(name, on, at, paint):
    thing(name, at, scale=SCALE, on=on)
    path = curve([(0, -0.03, -0.01), (0, 0.09, 0.03), (0, 0.15, 0.15), (0, 0.14, 0.29), (0, 0.2, 0.39)], 6)
    skin([(*p, r, r, r) for p, r in ((p, 0.043 - 0.012 * i / len(path)) for i, p in enumerate(path))], paint(path), 900)


def grey(at):
    fur, white = 0x625C72, WHITE_FUR
    neck, root, legs = body("grey-up", at, lambda: coat(fur, [(0, -0.3, -0.05, 0.1, 0.15, 0.15, white), (0, -0.12, -0.13, 0.07, 0.2, 0.05, white)], 0.012))
    thing("grey-up-head", neck, scale=SCALE, on="grey-up")
    kit._cat_head(coat(fur, (*kit.FACE, (0, -0.15, 0.13, 0.028, 0.08, 0.075, white)), 0.008), fur, 0xF7A8BD, awake=True)
    tail("grey-up-tail", "grey-up", root, lambda path: fur)
    for (end, side), hip in legs.items():
        name = f"grey-up-{end}-{'left' if side > 0 else 'right'}"
        leg(name, "grey-up", hip, end, fur, lambda: coat(fur, [(0, -0.02, -0.1, 0.1, 0.12, 0.05, white)], 0.01))


def luna(at):
    neck, root, legs = body("luna-up", at, lambda: coat(TABBY, (
        (0, 0.06, 0.13, 0.06, 0.34, 0.04, TABBY_DARK),
        *((0, y, 0.03, 0.24, 0.0125, 0.13, TABBY_DARK) for y in (-0.1, -0.04, 0.02, 0.08, 0.14, 0.2, 0.26)),
        (0.13, 0.12, 0.02, 0.06, 0.09, 0.07, GINGER),
        (-0.13, -0.05, 0.03, 0.06, 0.075, 0.06, GINGER),
        (-0.13, 0.22, -0.02, 0.06, 0.07, 0.07, GINGER),
        (0, -0.3, -0.05, 0.095, 0.15, 0.14, WHITE_FUR),
        (0, -0.05, -0.14, 0.08, 0.25, 0.045, WHITE_FUR),
    ), 0.018))
    thing("luna-up-head", neck, scale=SCALE, on="luna-up")
    kit.calico_head(awake=True)
    tail("luna-up-tail", "luna-up", root, lambda path: coat(TABBY, (*kit.bands(path, 0.045, TABBY_DARK), (*path[-1], 0.06, 0.06, 0.06, TABBY_DARK)), 0.015))
    for (end, side), hip in legs.items():
        name = f"luna-up-{end}-{'left' if side > 0 else 'right'}"
        ginger = (end == "front") == (side > 0)
        sock = WHITE_FUR if end == "front" else CREAM_FUR
        leg(name, "luna-up", hip, end, GINGER if ginger else TABBY, lambda g=ginger, k=sock: coat(GINGER if g else TABBY, [(0, -0.02, -0.1, 0.1, 0.12, 0.05, k)], 0.01))
