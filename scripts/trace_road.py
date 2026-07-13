"""
Trace road between P1 (897, 516) and P2 (1033, 369) on the map PNG.
We look for light/tan road pixels and walk a path between the two points.
"""
from PIL import Image
import numpy as np

IMG_PATH = r'D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png'
img = Image.open(IMG_PATH)
arr = np.array(img)
h, w, _ = arr.shape
print(f"Image size: {w}x{h}")

# Scale factor: SVG 1700.79x1133.86 -> PNG
sx = w / 1700.79
sy = h / 1133.86
print(f"Scale factors: sx={sx:.4f}, sy={sy:.4f}")

def svg2png(sx_p, sy_p):
    return int(round(sx_p * sx)), int(round(sy_p * sy))

P1 = svg2png(896.65, 515.69)
P2 = svg2png(1033, 369)
print(f"P1 PNG: {P1}")
print(f"P2 PNG: {P2}")

# Sample a grid of points between P1 and P2 to find road colors
# The road is likely light tan/brown/gray
x_min, x_max = min(P1[0], P2[0]), max(P1[0], P2[0])
y_min, y_max = min(P1[1], P2[1]), max(P1[1], P2[1])

# Analyze colors along several horizontal lines between P1 and P2
print("\nColor samples along path region:")
for frac in np.linspace(0, 1, 20):
    x = int(P1[0] + (P2[0] - P1[0]) * frac)
    y = int(P1[1] + (P2[1] - P1[1]) * frac)
    if 0 <= y < h and 0 <= x < w:
        pixel = arr[y, x]
        # Also check a few pixels to left/right
        neighbors = []
        for dx in [-5, -3, -1, 0, 1, 3, 5]:
            nx = min(max(x + dx, 0), w-1)
            neighbors.append(arr[y, nx])
        avg_neighbor = np.mean(neighbors, axis=0)
        print(f"  frac={frac:.2f} SVG({896.65+(1033-896.65)*frac:.1f}, {515.69+(369-515.69)*frac:.1f}) center=({pixel[0]},{pixel[1]},{pixel[2]}) avg_near=({avg_neighbor[0]:.0f},{avg_neighbor[1]:.0f},{avg_neighbor[2]:.0f})")

# Now do a more thorough scan: check if there's a road-colored path
# Road colors are typically tan/beige/brown: R~150-220, G~130-200, B~100-180
def is_road_color(rgb, threshold=30):
    r, g, b = int(rgb[0]), int(rgb[1]), int(rgb[2])
    # Road is typically light brown/tan
    # Not too dark, not too bright, somewhat warm (R > G > B or similar)
    if r < 100 or r > 250 or g < 80 or g > 240:
        return False
    if abs(int(r) - int(g)) > 60:
        return False
    # Check if it's a warm gray/brown (not green, not blue, not red)
    return True

# Scan perpendicular lines between P1 and P2 to find road centers
# For each point along the line, scan perpendicular to find the road center
import math

dx = P2[0] - P1[0]
dy = P2[1] - P1[1]
length = math.sqrt(dx*dx + dy*dy)
ux = dx / length
uy = dy / length
# Perpendicular direction
px = -uy
py = ux

print(f"\nRoad scanning perpendicular to P1->P2 line:")
print(f"Direction vector: ({ux:.4f}, {uy:.4f})")
print(f"Perpendicular: ({px:.4f}, {py:.4f})")

# For each point along the path, scan perpendicular and find best road candidate
road_points = []
for frac in np.linspace(0, 1, 30):
    cx = P1[0] + dx * frac
    cy = P1[1] + dy * frac
    # Scan perpendicular
    best_score = 0
    best_perp = 0
    for perp_dist in np.linspace(-40, 40, 81):  # scan ±40px perpendicular
        sx = int(round(cx + px * perp_dist))
        sy = int(round(cy + py * perp_dist))
        if 0 <= sx < w and 0 <= sy < h:
            r, g, b = arr[sy, sx]
            # Score: how road-like is this color?
            # Road is tan/brown/beige: warm, not saturated
            avg = (int(r) + int(g) + int(b)) / 3
            warmth = int(r) - int(b)  # positive for warm colors
            # Roads are typically moderate brightness, warmish
            if 120 < avg < 220 and warmth > 5:
                score = avg + warmth * 0.5
                if score > best_score:
                    best_score = score
                    best_perp = perp_dist
    if best_perp != 0:
        sx = int(round(cx + px * best_perp))
        sy = int(round(cy + py * best_perp))
        road_points.append((frac, sx, sy, best_perp))
        svg_x = cx / sx * 1700.79 / w  # approximate
        print(f"  frac={frac:.2f} perp={best_perp:.0f}px PNG({sx},{sy}) color={arr[sy,sx]}")

if not road_points:
    print("\nNo clear road found. Trying broader search...")
    # Try larger perpendicular search
    for frac in np.linspace(0, 1, 20):
        cx = P1[0] + dx * frac
        cy = P1[1] + dy * frac
        best_score = 0
        best_sx, best_sy = 0, 0
        for perp_dist in np.linspace(-80, 80, 161):
            sx = int(round(cx + px * perp_dist))
            sy = int(round(cy + py * perp_dist))
            if 0 <= sx < w and 0 <= sy < h:
                r, g, b = arr[sy, sx]
                avg = (int(r) + int(g) + int(b)) / 3
                if 100 < avg < 230:
                    score = avg
                    if score > best_score:
                        best_score = score
                        best_sx, best_sy = sx, sy
        if best_score > 0:
            svg_x = best_sx / sx
            svg_y = best_sy / sy
            print(f"  frac={frac:.2f} PNG({best_sx},{best_sy}) SVG({svg_x:.2f},{svg_y:.2f}) color={arr[best_sy,best_sx]}")
