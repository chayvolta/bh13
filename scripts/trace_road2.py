"""
Find the road path around the water between P1 and P2.
The straight line crosses water from SVG y~460 to y~392.
We need to find where the tan road goes around it.
"""
from PIL import Image
import numpy as np
import math

IMG_PATH = r'D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png'
img = Image.open(IMG_PATH)
arr = np.array(img)
h, w, _ = arr.shape

sx = w / 1700.79
sy = h / 1133.86

def svg2png(sx_p, sy_p):
    return int(round(sx_p * sx)), int(round(sy_p * sy))

def png2svg(px, py):
    return px / sx, py / sy

P1 = svg2png(896.65, 515.69)
P2 = svg2png(1033, 369)

def is_road(rgb):
    r, g, b = int(rgb[0]), int(rgb[1]), int(rgb[2])
    avg = (r+g+b)/3
    # Road: warm tan ~(240-250, 215-235, 195-220)
    if 220 < avg < 255 and r > g > b and r > 230 and b > 180:
        return True
    # Lighter road/path
    if 200 < avg < 255 and abs(r-g) < 20 and abs(g-b) < 25 and r > b:
        return True
    return False

def is_water(rgb):
    r, g, b = int(rgb[0]), int(rgb[1]), int(rgb[2])
    # Blue water: ~(130-145, 160-175, 210-220)
    if b > g and b > r and b > 180 and g > 130:
        return True
    return False

# Scan horizontal transects at key SVG y levels
print("=== Horizontal scans to find road around water ===")
# The water is roughly between SVG y=460 and y=392
# Let's scan multiple y levels and find where the tan road is
for svg_y in [490, 480, 470, 460, 450, 440, 430, 420, 410, 400, 390, 380, 370]:
    png_y = int(round(svg_y * sy))
    if png_y >= h:
        continue
    # Scan x from P1.x-50 to P2.x+50 (in SVG space)
    min_svg_x = 850
    max_svg_x = 1080
    min_png_x = int(round(min_svg_x * sx))
    max_png_x = int(round(max_svg_x * sx))
    
    road_x_positions = []
    water_x_positions = []
    for png_x in range(min_png_x, max_png_x + 1):
        pixel = arr[png_y, png_x]
        if is_road(pixel):
            road_x_positions.append(png_x)
        if is_water(pixel):
            water_x_positions.append(png_x)
    
    if road_x_positions:
        road_svg_x_min = road_x_positions[0] / sx
        road_svg_x_max = road_x_positions[-1] / sx
        road_center = (road_x_positions[0] + road_x_positions[-1]) / 2 / sx
        print(f"SVG y={svg_y}: road at x={road_svg_x_min:.0f}-{road_svg_x_max:.0f} center={road_center:.1f} width={len(road_x_positions)}px")
    if water_x_positions:
        water_svg_x_min = water_x_positions[0] / sx
        water_svg_x_max = water_x_positions[-1] / sx
        print(f"  water at x={water_svg_x_min:.0f}-{water_svg_x_max:.0f} width={len(water_x_positions)}px")

# Now let's try to trace the road by walking from P1 to P2
# Following warm/tan pixels
print("\n=== Walking the road from P1 to P2 ===")
# Strategy: start at P1, move toward P2, but prefer road-colored pixels
# Look for the road continuing from the tan area near P1

# The road near P1: from perp scan, road was at perp=39px right
# Let me look at the area just above P1
print("Around P1 (896, 516):")
for dy in range(-20, 21, 5):
    y = P1[1] + dy
    if 0 <= y < h:
        row = arr[y, P1[0]-30:P1[0]+30]
        avg = np.mean(row, axis=0)
        print(f"  dy={dy} SVG y={515.69+dy/sy:.1f} avg=({avg[0]:.0f},{avg[1]:.0f},{avg[2]:.0f})", end="")
        # Find road-like pixels
        road_ranges = []
        for i in range(len(row)):
            if is_road(row[i]):
                if not road_ranges or road_ranges[-1][1] < i-1:
                    road_ranges.append([i, i])
                else:
                    road_ranges[-1][1] = i
        if road_ranges:
            svg_ranges = [(P1[0]-30+r[0])/sx for r in road_ranges]
            print(f" road at x: ", end="")
            for r in road_ranges:
                sx1 = (P1[0]-30+r[0])/sx
                sx2 = (P1[0]-30+r[1])/sx
                print(f"[{sx1:.0f}-{sx2:.0f}] ", end="")
            print()
        else:
            print()

# Look for the road coming from P1
# From the perpendicular scan: at frac=0 (P1), road was at perp=39px
# Let's verify and trace upward
print("\n=== Following tan/warm pixels from P1 region ===")
# Start at the road near P1, walk upward (decreasing y)
road_path_png = []  # (x, y) in PNG coords
# Find road starting point near P1
for perp in np.arange(-60, 61, 2):
    px = int(round(P1[0] + 0.7340 * perp))  # perpendicular x direction
    py = int(round(P1[1] + 0.6791 * perp))  # perpendicular y direction
    if 0 <= px < w and 0 <= py < h:
        if is_road(arr[py, px]):
            road_path_png.append((px, py))
            break

if road_path_png:
    print(f"Starting road at PNG({road_path_png[0][0]}, {road_path_png[0][1]}) SVG({road_path_png[0][0]/sx:.1f}, {road_path_png[0][1]/sy:.1f})")
    
    # Walk upward following road pixels
    cx, cy = road_path_png[0]
    for step in range(100):
        best = None
        best_score = -1
        # Search in a cone heading generally upward (toward P2)
        dx_target = P2[0] - cx
        dy_target = P2[1] - cy
        dist = math.sqrt(dx_target*dx_target + dy_target*dy_target)
        if dist < 10:
            break
        ux = dx_target / dist
        uy = dy_target / dist
        for angle in range(-60, 61, 5):
            a = math.radians(angle)
            # Forward direction ± angle
            fx = math.cos(a) * ux - math.sin(a) * uy
            fy = math.sin(a) * ux + math.cos(a) * uy
            for d in [2, 4, 6, 8, 10]:
                nx = int(round(cx + fx * d))
                ny = int(round(cy + fy * d))
                if 0 <= nx < w and 0 <= ny < h:
                    r, g, b = arr[ny, nx]
                    if is_road((r,g,b)):
                        # Score: prefer road-like colors, closer to target
                        score = (r+g+b)/3 + 50 - abs(angle) - abs(d-5)*2
                        if score > best_score:
                            best_score = score
                            best = (nx, ny)
        if best and best not in road_path_png:
            road_path_png.append(best)
            cx, cy = best
            if step % 10 == 9:
                svg_cx, svg_cy = best[0]/sx, best[1]/sy
                print(f"  Step {step+1}: PNG({best[0]},{best[1]}) SVG({svg_cx:.1f},{svg_cy:.1f}) color={arr[cy,cx]}")
        else:
            break

print(f"\nRoad path found: {len(road_path_png)} points")
# Convert to SVG
svg_points = [(p[0]/sx, p[1]/sy) for p in road_path_png]
for i, (sx_p, sy_p) in enumerate(svg_points):
    print(f"  {i}: SVG({sx_p:.2f}, {sy_p:.2f})")
