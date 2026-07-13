from PIL import Image
import numpy as np
img = Image.open('D:/Desarrollos/Tianguis1/public/assets/mapa_acapulco_interactivo.png')
arr = np.array(img)
w, h, _ = arr.shape
sx = w / 1700.79
sy = h / 1133.86
def png(p): return int(round(p[0]*sx)), int(round(p[1]*sy))
P3 = png((1140.02, 346.09))
P4 = png((1488.08, 240.95))
print(f"P3 PNG: {P3}, P4 PNG: {P4}")
# Colors along the straight line from P3 to P4
print("Straight line P3->P4 colors:")
dx = P4[0]-P3[0]; dy = P4[1]-P3[1]
for i in range(21):
    f = i/20
    x = int(P3[0]+dx*f); y = int(P3[1]+dy*f)
    if 0 <= x < w and 0 <= y < h:
        rgb = arr[y,x]
        svg_x = x/sx; svg_y = y/sy
        print(f"  {f:.2f} SVG({svg_x:.0f},{svg_y:.0f}) rgb=({rgb[0]},{rgb[1]},{rgb[2]})")
# Scan perpendicular near P3 to find building
print("\nPerpendicular to line near P3 (frac=0.0-0.2):")
dx = P4[0]-P3[0]; dy = P4[1]-P3[1]
length = (dx*dx+dy*dy)**0.5
ux = dx/length; uy = dy/length
px = -uy; py = ux
for f in [0, 0.05, 0.1, 0.15, 0.2]:
    cx = P3[0]+dx*f; cy = P3[1]+dy*f
    for perp in range(-30, 31, 10):
        x = int(cx + px*perp); y = int(cy + py*perp)
        if 0 <= x < w and 0 <= y < h:
            rgb = arr[y,x]
            svg_x = x/sx; svg_y = y/sy
            print(f"  f={f:.2f} perp={perp} SVG({svg_x:.0f},{svg_y:.0f}) rgb=({rgb[0]},{rgb[1]},{rgb[2]})")
