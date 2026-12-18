# Traces the 12 core icons from the icon sheet into one SVG path per colour.
# Usage: python3 scripts/trace-icons.py <sheet.jpg> <out.json>  (needs: pip install potracer numpy pillow)
import sys, json, numpy as np, potrace
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(np.int32)
H, W, _ = im.shape
PAL = {"bg": (255,255,255), "stone": (227,221,211), "ink": (28,24,22), "accent": (234,88,12)}
names = list(PAL)
d = np.stack([((im - np.array(c))**2).sum(-1) for c in PAL.values()], -1)
lab = d.argmin(-1)
r,g,b = im[...,0], im[...,1], im[...,2]
lum = (r*299+g*587+b*114)//1000
chroma = im.max(-1)-im.min(-1)
ink_m = (lum < 120) & (chroma < 60)
acc_m = (r > 180) & (r-b > 120) & (g < 175)
white_m = (lum > 236) & (chroma < 20)
stone_raw = ~(ink_m|acc_m|white_m) & (chroma < 40) & (lum > 175)
def ero(m, rr=1):
    o = m.copy()
    for dy in range(-rr, rr+1):
        for dx in range(-rr, rr+1):
            o &= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
def dil0(m, rr=1):
    o = m.copy()
    for dy in range(-rr, rr+1):
        for dx in range(-rr, rr+1):
            o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
stone_m = dil0(ero(stone_raw, 3), 3)
lab = np.zeros(lum.shape, np.int32)
lab[stone_m] = 1; lab[ink_m] = 2; lab[acc_m] = 3
def dil(m, r=1):
    o = m.copy()
    for dy in range(-r, r+1):
        for dx in range(-r, r+1):
            o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
ORDER = ["timed","gpa","english","rounds","essay","aid","sat-check","explore","desmos","reference","review","shortlist"]
cells = []
for r in range(3):
    for c in range(4):
        y0, y1 = r*H//3, (r+1)*H//3; x0, x1 = c*W//4, (c+1)*W//4
        sub = lab[y0:y1, x0:x1] != 0
        ys, xs = np.where(sub)
        cells.append((y0, x0, ys.min()+y0, ys.max()+y0, xs.min()+x0, xs.max()+x0))
side = max(max(b[3]-b[2], b[5]-b[4]) for b in cells) * 1.0
pad = side * 0.04
S = 48.0 / (side + 2*pad)
out = {}
for name, (y0, x0, ya, yb, xa, xb) in zip(ORDER, cells):
    cy, cx = (ya+yb)/2, (xa+xb)/2
    oy, ox = cy - side/2 - pad, cx - side/2 - pad
    Y0, X0 = int(oy), int(ox); N = int(side + 2*pad) + 2
    L = lab[Y0:Y0+N, X0:X0+N]
    stone, ink, acc = (L==1), (L==2), (L==3)
    layers = {
      "stone": stone | (dil(stone,2) & (ink|acc)),
      "ink": ink | (dil(ink,2) & acc),
      "accent": acc,
    }
    res = []
    for lname in ["stone","ink","accent"]:
        m = layers[lname]
        if m.sum() < 30: continue
        bmp = potrace.Bitmap(~m)
        plist = bmp.trace(turdsize=40, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=0.3)
        dd = []
        f = lambda p: f"{(p.x + X0 - ox)*S:.2f} {(p.y + Y0 - oy)*S:.2f}"
        for curve in plist:
            dd.append("M" + f(curve.start_point))
            for seg in curve.segments:
                if seg.is_corner:
                    dd.append("L" + f(seg.c) + "L" + f(seg.end_point))
                else:
                    dd.append("C" + f(seg.c1) + " " + f(seg.c2) + " " + f(seg.end_point))
            dd.append("Z")
        res.append((lname, "".join(dd)))
    out[name] = res
json.dump(out, open(sys.argv[2], "w"))
print({k: [(l, len(p)) for l,p in v] for k,v in out.items()})
