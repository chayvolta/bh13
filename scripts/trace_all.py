"""Trace the entire route road network from the map image"""
from PIL import Image
import numpy as np
import math

img = Image.open('D:/Desarrollos/Tianguis1/public/assets/mapa_acapulco_interactivo.png')
arr = np.array(img)
h, w, _ = arr.shape
sx = w / 1700.79
sy = h / 1133.86

SVG_PUNTOS = [
  (896.65, 515.69), (1033, 369), (1140.02, 346.09), (1488.08, 240.95),
  (1313.37, 210.41), (1268.54, 218.81), (1224.52, 224.12), (979.64, 268.27),
  (857.34, 359.51), (813.85, 310.77), (868.35, 207.55), (712.74, 438.22),
  (293.42, 637.55), (221.75, 533.44), (220.67, 618.03),
]

def is_road(rgb):
    r, g, b = int(rgb[0]), int(rgb[1]), int(rgb[2])
    avg = (r+g+b)/3
    return 200 < avg < 255 and r > g > b and r > 220 and b > 170

def walk_road(start_svg, end_svg, max_steps=200, step_dist=6):
    p0 = (int(start_svg[0]*sx), int(start_svg[1]*sy))
    p1 = (int(end_svg[0]*sx), int(end_svg[1]*sy))
    
    # Find road start
    dx = p1[0]-p0[0]; dy = p1[1]-p0[1]
    length = math.sqrt(dx*dx+dy*dy)
    if length < 5: return []
    ux = dx/length; uy = dy/length
    px = -uy; py = ux
    
    cx, cy = p0
    path = [p0]
    for _ in range(max_steps):
        dx_t = p1[0]-cx; dy_t = p1[1]-cy
        dist = math.sqrt(dx_t*dx_t+dy_t*dy_t)
        if dist < 12: break
        ux_t = dx_t/dist; uy_t = dy_t/dist
        best = None; best_score = -999
        for angle in range(-80, 81, 10):
            a = math.radians(angle)
            fx = math.cos(a)*ux_t - math.sin(a)*uy_t
            fy = math.sin(a)*ux_t + math.cos(a)*uy_t
            for d in [step_dist, step_dist*2]:
                nx = int(round(cx + fx*d)); ny = int(round(cy + fy*d))
                if 0 <= nx < w and 0 <= ny < h and is_road(arr[ny, nx]):
                    score = (int(arr[ny, nx][0])+int(arr[ny, nx][1])+int(arr[ny, nx][2]))/3 - abs(angle)*2
                    if score > best_score: best_score = score; best = (nx, ny)
        if best and best not in path: path.append(best); cx, cy = best
        else: break
    return [(p[0]/sx, p[1]/sy) for p in path]

# Trace all segments
print("=== Road traces for each segment ===")
waypoints = {}
for i in range(len(SVG_PUNTOS)-1):
    start, end = SVG_PUNTOS[i], SVG_PUNTOS[i+1]
    path = walk_road(start, end, max_steps=300, step_dist=5)
    # Downsample to ~8 points
    if len(path) > 2:
        step = max(1, len(path)//8)
        sampled = [start] + [path[j] for j in range(0, len(path), step)] + [end]
        # Remove duplicates
        unique = [sampled[0]]
        for p in sampled[1:]:
            dx_p = p[0]-unique[-1][0]; dy_p = p[1]-unique[-1][1]
            if math.sqrt(dx_p*dx_p+dy_p*dy_p) > 3:
                unique.append(p)
        waypoints[f"{i+1}->{i+2}"] = unique
    else:
        waypoints[f"{i+1}->{i+2}"] = [start, end]
    pts = waypoints[f"{i+1}->{i+2}"]
    print(f"P{i+1}->P{i+2}: {len(pts)} points")
    for p in pts:
        print(f"  SVG({p[0]:.2f}, {p[1]:.2f})")
