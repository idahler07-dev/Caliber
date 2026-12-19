# Traces Daler's 9-icon sheet (Dec 19) into one SVG path per colour (ink, accent).
# Usage: python3 scripts/trace-icons-v2.py <sheet.jpg> <out.json>  (needs: pip install potracer numpy pillow)
# Tiles are found from the sheet's own layout: 5 on the first row, 4 on the second.
import sys, json, numpy as np, potrace
from PIL import Image
src = Image.open(sys.argv[1]).convert("RGB")
UP = 3  # trace at 3x so curves come out smooth
W0, H0 = src.size
im = np.asarray(src.resize((W0*UP, H0*UP), Image.LANCZOS)).astype(np.int32)
r, g, b = im[...,0], im[...,1], im[...,2]
lum = (r*299 + g*587 + b*114)//1000
ink = (lum < 110) & ((im.max(-1) - im.min(-1)) < 70)
acc = (r > 150) & (r - b > 90) & (r - g > 70)
ORDER = ["essay", "gpa", "sat-check", "english", "rounds", "interviews", "recommendations", "activities", "aid"]
# tile boxes in sheet pixels (x0, y0, x1, y1), measured on the 1344x756 sheet, scaled to the input size
TILES = [(76,130,282,335),(322,130,528,335),(568,130,775,335),(815,130,1021,335),(1062,130,1268,335),
         (199,416,405,621),(446,416,652,621),(692,416,898,621),(939,416,1145,621)]
sx, sy = W0/1344*UP, H0/756*UP
boxes = []
for (x0,y0,x1,y1) in TILES:
    X0, Y0, X1, Y1 = int(x0*sx)+12, int(y0*sy)+12, int(x1*sx)-12, int(y1*sy)-12
    m = (ink|acc)[Y0:Y1, X0:X1]
    ys, xs = np.where(m)
    boxes.append((X0+xs.min(), Y0+ys.min(), X0+xs.max(), Y0+ys.max()))
side = max(max(b[2]-b[0], b[3]-b[1]) for b in boxes)
pad = side * 0.06
S = 48.0 / (side + 2*pad)
out = {}
for name, (xa, ya, xb, yb) in zip(ORDER, boxes):
    cx, cy = (xa+xb)/2, (ya+yb)/2
    ox, oy = cx - side/2 - pad, cy - side/2 - pad
    X0, Y0 = int(ox), int(oy); N = int(side + 2*pad) + 2
    res = []
    for lname, mask in (("ink", ink), ("accent", acc)):
        m = mask[Y0:Y0+N, X0:X0+N]
        if m.sum() < 60: continue
        plist = potrace.Bitmap(~m).trace(turdsize=120, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=0.4)
        f = lambda p: f"{(p.x + X0 - ox)*S:.2f} {(p.y + Y0 - oy)*S:.2f}"
        dd = []
        for curve in plist:
            dd.append("M" + f(curve.start_point))
            for seg in curve.segments:
                dd.append(("L" + f(seg.c) + "L" + f(seg.end_point)) if seg.is_corner else ("C" + f(seg.c1) + " " + f(seg.c2) + " " + f(seg.end_point)))
            dd.append("Z")
        res.append((lname, "".join(dd)))
    out[name] = res
json.dump(out, open(sys.argv[2], "w"))
print({k: [(l, len(p)) for l, p in v] for k, v in out.items()})
