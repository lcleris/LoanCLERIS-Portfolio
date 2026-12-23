"""Turns the baked light of models/bake.py into the pictures the site loads.

python models/light.py <bake folder> <out folder> <room>...

The models are then packed: bun x @gltf-transform/cli@4.2.1 meshopt <bake folder>/<room>.glb
assets/rooms/<room>.glb --quantize-texcoord 14 --quantize-position 14
"""

import sys

import cv2
import numpy as np

source, out, *names = sys.argv[1:]
square = np.ones((3, 3), np.uint8)
wide = np.ones((5, 5), np.uint8)


def fill(light, known):
    if len(light) <= 4:
        return light / np.maximum(known, 1e-6)
    half = len(light) // 2
    small = cv2.resize(light, (half, half), interpolation=cv2.INTER_AREA)
    small_known = cv2.resize(known, (half, half), interpolation=cv2.INTER_AREA)[..., None]
    filled = cv2.resize(fill(small, small_known), (2 * half, 2 * half))
    return np.where(known > 0, light, filled)


for name in names:
    for kind in ("shell", "things", "empty"):
        light = np.load(f"{source}/{name}-{kind}.npy").astype(np.float32)
        known = cv2.erode((light.max(2) > 0.0045).astype(np.uint8), square if kind == "things" else wide).astype(np.float32)[..., None]
        light = fill(light * known, known)
        clean = np.log1p(light)
        light = np.expm1(cv2.bilateralFilter(cv2.medianBlur(clean, 3), 7, 0.06, 3)) * 1.22
        peak = light.max(2, keepdims=True)
        soft = np.where(peak > 0.62, 0.62 + 0.38 * np.tanh((peak - 0.62) / 0.75), peak)
        light = light * soft / np.maximum(peak, 1e-5)
        srgb = np.where(light <= 0.0031308, light * 12.92, 1.055 * np.maximum(light, 1e-6) ** (1 / 2.4) - 0.055)
        picture = (np.clip(srgb, 0, 1)[..., ::-1] * 255).astype(np.uint8)
        if kind != "things":
            dark = cv2.dilate((picture.max(2) < 58).astype(np.uint8), square)
            picture = cv2.inpaint(picture, dark, 3, cv2.INPAINT_TELEA)
        cv2.imwrite(f"{out}/{name}-{kind}.webp", picture, [cv2.IMWRITE_WEBP_QUALITY, 86])
