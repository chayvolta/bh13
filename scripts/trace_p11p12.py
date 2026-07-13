from PIL import Image
import numpy as np
import math

img = Image.open('D:/Desarrollos/Tianguis1/public/assets/mapa_acapulco_interactivo.png')
arr = np.array(img)
h, w, _ = arr.shape
sx = w / 1700.79
sy = h / 1133.86

P11 = (int(868.35*sx), int(207.55*sy))
P12 = (int(712.74*sx), int(438.22*sy))

def is_road(rgb):
    r, g, b = int(rgb[0]), int(rgb[1]), int(rgb[2])
    # Broader road detection: warm tones, not too dark
    if r > 180 and abs(r-g) < 40 and abs(g-b) < 40 and r > b:
        return True
    return False

# Horizontal scans at various y levels to find road between P11 and P12
print("Horizontal scans between P11 and P12:")
svg_y_start = 207
svg_y_end = 438
for svg_y in range(svg_y_start, svg_y_end + 1, 20):
    png_y = int(round(svg_y * sy))
    if png_y >= h: break
    # Scan from x=650 to x=900 (SVG)
    min_x = int(650 * sx)
    max_x = int(920 * sx)
    road_x = []
    for png_x in range(min_x, max_x + 1):
        if is_road(arr[png_y, png_x]):
            road_x.append(png_x)
    if road_x:
        center = (road_x[0] + road_x[-1]) / 2 / sx
        print(f"  y={svg_y}: road x={road_x[0]/sx:.0f}-{road_x[-1]/sx:.0f} center={center:.1f} width={len(road_x)}px")

# Also walk from P11 using more relaxed detection
print("\nRelaxed walk from P11:")
def is_road_relaxed(rgb):
    r, g, b = int(rgb[0]), int(rgb[1]), int(rgb[2])
    avg = (r+g+b)/3
    # Accept more colors as long as they're warm-ish
    if avg > 180 and r > b-5:
        return True
    return False

# Find start
start = None
dx = P12[0] - P11[0]; dy = P12[1] - P11[1]
length = math.sqrt(dx*dx + dy*dy)
ux = dx/length; uy = dy/length
px = -uy; py = ux
for perp in np.linspace(-80, 80, 161):
    sx_p = int(round(P11[0] + px * perp))
    sy_p = int(round(P11[1] + py * perp))
    if 0 <= sx_p < w and 0 <= sy_p < h and is_road_relaxed(arr[sy_p, sx_p]):
        start = (sx_p, sy_p)
        break
if start:
    print(f"Start: SVG({start[0]/sx:.2f},{start[1]/sy:.2f})")
    road = [start]
    cx, cy = start
    for step in range(300):
        dx_t = P12[0] - cx; dy_t = P12[1] - cy
        dist = math.sqrt(dx_t*dx_t + dy_t*dy_t)
        if dist < 12:
            break
        ux_t = dx_t/dist; uy_t = dy_t/dist
        best = None; best_score = -999
        for angle in range(-80, 81, 5):
            a = math.radians(angle)
            fx = math.cos(a)*ux_t - math.sin(a)*uy_t
            fy = math.sin(a)*ux_t + math.cos(a)*uy_t
            for d in [2, 4, 6, 8, 10]:
                nx = int(round(cx + fx*d)); ny = int(round(cy + fy*d))
                if 0 <= nx < w and 0 <= ny < h and is_road_relaxed(arr[ny, nx]):
                    r = int(arr[ny, nx][0])
                    score = r - abs(angle)*2 - abs(d-5)*2
                    if score > best_score:
                        best_score = score; best = (nx, ny)
        if best and best not in road:
            road.append(best); cx, cy = best
        else:
            break
    print(f"Road points: {len(road)}")
    step = max(1, len(road)//12)
    for i in range(0, len(road), step):
        print(f"  SVG({road[i][0]/sx:.2f}, {road[i][1]/sy:.2f})")
    if len(road) > 0:
        print(f"  SVG({road[-1][0]/sx:.2f}, {road[-1][1]/sy:.2f}) [last]")

# Also try walking from P12 backward
print("\nWalk from P12 backward:")
start2 = None
for perp in np.linspace(-80, 80, 161):
    sx_p = int(round(P12[0] + px * perp))
    sy_p = int(round(P12[1] + py * perp))
    if 0 <= sx_p < w and 0 <= sy_p < h and is_road_relaxed(arr[sy_p, sx_p]):
        start2 = (sx_p, sy_p)
        break
if start2:
    print(f"Start: SVG({start2[0]/sx:.2f},{start2[1]/sy:.2f})")
    road2 = [start2]
    cx, cy = start2
    for step in range(300):
        dx_t = P11[0] - cx; dy_t = P11[1] - cy
        dist = math.sqrt(dx_t*dx_t + dy_t*dy_t)
        if dist < 12:
            break
        ux_t = dx_t/dist; uy_t = dy_t/dist
        best = None; best_score = -999
        for angle in range(-80, 81, 5):
            a = math.radians(angle)
            fx = math.cos(a)*ux_t - math.sin(a)*uy_t
            fy = math.sin(a)*ux_t + math.cos(a)*uy_t
            for d in [2, 4, 6, 8, 10]:
                nx = int(round(cx + fx*d)); ny = int(round(cy + fy*d))
                if 0 <= nx < w and 0 <= ny < h and is_road_relaxed(arr[ny, nx]):
                    r = int(arr[ny, nx][0])
                    score = r - abs(angle)*2 - abs(d-5)*2
                    if score > best_score:
                        best_score = score; best = (nx, ny)
        if best and best not in road2:
            road2.append(best); cx, cy = best
        else:
            break
    print(f"Road points (reverse): {len(road2)}")
    step = max(1, len(road2)//12)
    for i in range(0, len(road2), step):
        print(f"  SVG({road2[i][0]/sx:.2f}, {road2[i][1]/sy:.2f})")
    if len(road2) > 0:
        print(f"  SVG({road2[-1][0]/sx:.2f}, {road2[-1][1]/sy:.2f}) [last]")
