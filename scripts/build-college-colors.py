"""
College colours for My list: the main saturated colour in each logo, plus how
far to enlarge a logo that carries a wide empty margin.
Run after scripts/fetch-college-logos.ts:  python3 scripts/build-college-colors.py
Writes src/server/college-colors.json: slug -> [hex or "", zoom, x%, y%].
Colours set by hand are in src/server/college-colors.ts and win over these.
"""
import colorsys, glob, json, os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
out = {}
for path in sorted(glob.glob(os.path.join(ROOT, "public/college-logos/*.png"))):
    a = np.asarray(Image.open(path).convert("RGBA")).astype(float)
    alpha = a[..., 3:] / 255
    rgb = a[..., :3] * alpha + 255 * (1 - alpha)
    h, w = rgb.shape[:2]
    ink = rgb.min(axis=2) < 236
    if not ink.any():
        continue
    ys, xs = np.where(ink)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    zoom = min(2.0, max(w, h) / max(x1 - x0, y1 - y0))
    dx = 100 * ((w / 2) - (x0 + x1) / 2) / max(w, h)
    dy = 100 * ((h / 2) - (y0 + y1) / 2) / max(w, h)

    px = rgb[ink]
    sat = px.max(axis=1) - px.min(axis=1)
    strong = px[(sat > 40) & (px.min(axis=1) < 200)]
    hex_ = ""
    if len(strong) > 0.06 * len(px):
        # Group close shades, keep the biggest group, weigh by how strong it is.
        keys = (strong // 32).astype(int)
        code = keys[:, 0] * 64 + keys[:, 1] * 8 + keys[:, 2]
        weight = (strong.max(axis=1) - strong.min(axis=1)) / 255 + 0.35
        totals = np.bincount(code, weights=weight)
        r, g, b = np.median(strong[code == totals.argmax()], axis=0)
        hex_ = "#%02x%02x%02x" % (int(r), int(g), int(b))
    out[os.path.basename(path)[:-4]] = [hex_, round(zoom, 2), round(dx, 1), round(dy, 1)]

with open(os.path.join(ROOT, "src/server/college-colors.json"), "w") as f:
    f.write("{\n" + ",\n".join(f"{json.dumps(k)}:{json.dumps(v, separators=(',', ':'))}" for k, v in out.items()) + "\n}\n")
print(len(out), "logos,", sum(1 for v in out.values() if v[0]), "with a colour")
