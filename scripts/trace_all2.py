from PIL import Image
import numpy as np
import math

img = Image.open('D:/Desarrollos/Tianguis1/public/assets/mapa_acapulco_interactivo.png')
arr = np.array(img)
h, w, _ = arr.shape
sx = w / 1700.79; sy = h / 1133.86

SVG_PUNTOS = [
  (896.65, 515.69), (1033, 369), (1140.02, 346.09), (1488.08, 240.95),
  (1313.37, 210.41), (1268.54, 218.81), (1224.52, 224.12), (979.64, 268.27),
  (857.34, 359.51), (813.85, 310.77), (868.35, 207.55), (712.74, 438.22),
  (293.42, 637.55), (221.75, 533.44), (220.67, 618.03),
]

# More lenient road detection
def is_road(rgb):
    r, g, b = int(rgb[0]), int(rgb[1]), int(rgb[2])
    avg = (r+g+b)/3
    # Any warm-ish light color
    if avg > 180 and r > b - 10 and abs(r-g) < 60 and abs(g-b) < 60:
        return True
    return False

# First, scan the area between each pair to find the road corridor
print("=== Road corridors ===")
for i in range(len(SVG_PUNTOS)-1):
    s, e = SVG_PUNTOS[i], SVG_PUNTOS[i+1]
    ps = (int(s[0]*sx), int(s[1]*sy))
    pe = (int(e[0]*sx), int(e[1]*sy))
    
    # Sample along the line and perpendicular to find road
    dx = pe[0]-ps[0]; dy = pe[1]-ps[1]
    length = math.sqrt(dx*dx+dy*dy)
    if length < 10: 
        print(f"P{i+1}->P{i+2}: too short")
        continue
    
    ux = dx/length; uy = dy/length
    px = -uy; py = ux
    
    road_points = []
    for f in np.linspace(0, 1, 30):
        cx = ps[0] + dx*f; cy = ps[1] + dy*f
        # Scan perpendicular for road
        found_road = False
        for perp in np.linspace(-60, 60, 25):
            nx = int(cx + px*perp); ny = int(cy + py*perp)
            if 0 <= nx < w and 0 <= ny < h and is_road(arr[ny, nx]):
                road_points.append((nx, ny, f))
                found_road = True
                break
        if not found_road:
            # Try just the center point
            nx, ny = int(cx), int(cy)
            if 0 <= nx < w and 0 <= ny < h:
                road_points.append((nx, ny, f))
    
    # Downsample to ~6 key waypoints (excluding endpoints)
    if len(road_points) > 2:
        step = max(1, len(road_points)//6)
        unique = []
        for j in range(0, len(road_points), step):
            p = road_points[j]
            unique.append((p[0]/sx, p[1]/sy))
        print(f"P{i+1}->P{i+2}: {len(unique)} waypoints")
        for p in unique:
            print(f"  SVG({p[0]:.2f}, {p[1]:.2f})")
    else:
        print(f"P{i+1}->P{i+2}: no waypoints found")
