from PIL import Image
import math

# Load the cropped region
img = Image.open(r"D:\Desarrollos\Tianguis1\public\assets\debug_region_p1_p3.png")
w, h = img.size
px = img.load()

# The crop starts at PNG(1643, 542) in the original image
# So to convert crop coords to SVG: svg_x = (1643 + crop_x) / 2, svg_y = (542 + crop_y) / 2
OX, OY = 1643, 542

def crop_to_svg(cx, cy):
    return ((OX + cx) / 2, (OY + cy) / 2)

def get_pixel(x, y):
    if 0 <= x < w and 0 <= y < h:
        return px[x, y]
    return (0, 0, 0)

# Known points in this crop region (SVG coords -> crop coords)
known_crop = {
    "P1": (896.65, 515.69),
    "P3": (1140.02, 346.09),
}

print("Known points in crop coordinates:")
for name, (sx, sy) in known_crop.items():
    cx = int(sx * 2 - OX)
    cy = int(sy * 2 - OY)
    print(f"  {name}: crop({cx},{cy}) SVG({sx},{sy})")

# Now let me look for white circles with ANY kind of colored ring
# I'll use a much simpler approach: look for a gradient from white center
# to colored edge

# The numbered circle pattern:
# Center: white-ish (R>235, G>220, B>200)
# Ring at r~20: colored (saturated, not white/gray)
# Outside: map background

# Let me scan the entire crop for circles
circles = []
checked = set()

for y in range(0, h, 2):
    for x in range(0, w, 2):
        r, g, b = get_pixel(x, y)
        
        # Potential circle center (white-ish pixel)
        if r > 230 and g > 215 and b > 200:
            # Check ring at radius 18-22 pixels
            ring_colors = []
            for radius in [18, 20, 22]:
                for angle in range(0, 360, 30):
                    rad = math.radians(angle)
                    nx = x + int(radius * math.cos(rad))
                    ny = y + int(radius * math.sin(rad))
                    if 0 <= nx < w and 0 <= ny < h:
                        ring_colors.append(get_pixel(nx, ny))
            
            if not ring_colors:
                continue
            
            # Analyze ring: is it colored (not white/gray)?
            avg_r = sum(c[0] for c in ring_colors) / len(ring_colors)
            avg_g = sum(c[1] for c in ring_colors) / len(ring_colors)
            avg_b = sum(c[2] for c in ring_colors) / len(ring_colors)
            
            # Saturation = max - min
            sat = max(avg_r, avg_g, avg_b) - min(avg_r, avg_g, avg_b)
            
            # Non-white rings have saturation > 20 and aren't too bright
            if sat > 30 and not (avg_r > 220 and avg_g > 220 and avg_b > 220):
                svg_x, svg_y = crop_to_svg(x, y)
                
                # Deduplicate
                is_dup = False
                for fx, fy, _, _ in circles:
                    if abs(fx - svg_x) < 15 and abs(fy - svg_y) < 15:
                        is_dup = True
                        break
                
                if not is_dup:
                    circles.append((svg_x, svg_y, sat, (int(avg_r), int(avg_g), int(avg_b))))
                    print(f"  Circle at SVG({svg_x:.2f}, {svg_y:.2f}) "
                          f"crop({x},{y}) sat={sat:.0f} ring_avg=({int(avg_r)},{int(avg_g)},{int(avg_b)})")

print(f"\nTotal circles found: {len(circles)}")
print("\nAll circles with saturation > 30 sorted by Y:")
circles.sort(key=lambda c: c[1])
for sx, sy, sat, rgb in circles:
    print(f"  SVG({sx:.2f}, {sy:.2f}) sat={sat:.0f} ring={rgb}")

# Now compare with known point positions
known_svg = {
    1: (896.65, 515.69),
    3: (1142.64, 346.10),
    4: (1492, 240.96),
    5: (1316.02, 210.42),
    6: (1271.75, 218.81),
    7: (1227.48, 224.13),
    8: (983.18, 268.27),
    9: (860.59, 359.51),
    10: (822.62, 310.77),
    11: (873.32, 207.55),
    12: (712.74, 438.22),
    13: (301.01, 637.55),
    14: (230.67, 533.45),
    15: (228.29, 617.68),
}

print("\nMatching to known Puntos:")
for sx, sy, sat, rgb in circles:
    matched = False
    for pid, (kx, ky) in known_svg.items():
        if abs(sx - kx) < 15 and abs(sy - ky) < 15:
            print(f"  P{pid}: SVG({sx:.2f}, {sy:.2f}) matches known ({kx}, {ky})")
            matched = True
            break
    if not matched:
        print(f"  UNKNOWN: SVG({sx:.2f}, {sy:.2f}) - CANDIDATE!")

print("\nDone")
