from PIL import Image
import math

img = Image.open(r"D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png")
w, h = img.size
px = img.load()

def to_png(sx, sy):
    return (int(sx*2), int(sy*2))

def get_pixel(x, y):
    if 0 <= x < w and 0 <= y < h:
        return px[x, y]
    return (0, 0, 0)

# Punto 2 is a BLUE circle. Looking at the known circles:
# P7: ring avg=(170,186,219) - blue-ish
# P13: ring avg=(151,175,217) - blue
# So some points have blue rings.

# Strategy: Scan for circular features with BLUE rings (B > R, B > G, B > 150)
# between P1 (896.65, 515.69) and P3 (1140.02, 346.09)

p1_p = to_png(896.65, 515.69)
p3_p = to_png(1140.02, 346.09)

# Scan region expanded
x_min = min(p1_p[0], p3_p[0]) - 150
x_max = max(p1_p[0], p3_p[0]) + 150
y_min = min(p1_p[1], p3_p[1]) - 150
y_max = max(p1_p[1], p3_p[1]) + 100

print(f"Scanning blue circles region PNG({x_min},{y_min}) to ({x_max},{y_max})")
print(f"SVG region: ({x_min/2:.2f},{y_min/2:.2f}) to ({x_max/2:.2f},{y_max/2:.2f})")

# Crop and save the region for visual inspection
crop = img.crop((x_min, y_min, x_max, y_max))
crop.save(r"D:\Desarrollos\Tianguis1\public\assets\debug_region_p1_p3.png")
print(f"Saved debug image ({crop.size})")

# Find all blue-ring circles
# A blue ring pixel has B > R and B > G, and B is significant
found = []
for y in range(y_min, y_max, 2):
    for x in range(x_min, x_max, 2):
        r, g, b = get_pixel(x, y)
        # Check for white-ish center pixel
        if r > 230 and g > 220 and b > 210:
            # Look for blue ring at radius ~20px
            blue_hits = 0
            total_checked = 0
            for radius in [18, 20, 22]:
                for angle in range(0, 360, 10):
                    rad = math.radians(angle)
                    nx = x + int(radius * math.cos(rad))
                    ny = y + int(radius * math.sin(rad))
                    if 0 <= nx < w and 0 <= ny < h:
                        total_checked += 1
                        nr, ng, nb = get_pixel(nx, ny)
                        # Blue ring: B > R, B > G, and B > 140
                        if nb > nr and nb > ng and nb > 140 and nr < 200:
                            blue_hits += 1
            
            if total_checked > 0 and blue_hits / total_checked > 0.3:
                svg_pt = (x/2, y/2)
                # Deduplicate
                is_dup = False
                for fx, fy in found:
                    if abs(fx - svg_pt[0]) < 15 and abs(fy - svg_pt[1]) < 15:
                        is_dup = True
                        break
                if not is_dup:
                    found.append(svg_pt)
                    # Check ring color
                    ring_sample = []
                    for angle in range(0, 360, 30):
                        rad = math.radians(angle)
                        nx = x + int(20 * math.cos(rad))
                        ny = y + int(20 * math.sin(rad))
                        if 0 <= nx < w and 0 <= ny < h:
                            ring_sample.append(get_pixel(nx, ny))
                    avg_r = sum(c[0] for c in ring_sample)//len(ring_sample)
                    avg_g = sum(c[1] for c in ring_sample)//len(ring_sample)
                    avg_b = sum(c[2] for c in ring_sample)//len(ring_sample)
                    ratio = blue_hits/total_checked
                    print(f"  Circle at SVG({svg_pt[0]:.2f}, {svg_pt[1]:.2f}) "
                          f"blue_ratio={ratio:.2f} ring_avg=({avg_r},{avg_g},{avg_b})")

# Now let me also look for circles with ANY colored ring more precisely
# by using a sliding window correlation-like approach
print("\n--- Looking for all circles with colored rings ---")
# Check known points first as reference
known = {
    "P1": (896.65, 515.69),
    "P3": (1142.64, 346.10),
    "P8": (983.18, 268.27),
}
for name, (sx, sy) in known.items():
    pp = to_png(sx, sy)
    r, g, b = get_pixel(pp[0], pp[1])
    # Check blue ratio
    blue_hits = 0
    total = 0
    for radius in [18, 20, 22]:
        for angle in range(0, 360, 10):
            rad = math.radians(angle)
            nx = pp[0] + int(radius * math.cos(rad))
            ny = pp[1] + int(radius * math.sin(rad))
            if 0 <= nx < w and 0 <= ny < h:
                total += 1
                nr, ng, nb = get_pixel(nx, ny)
                if nb > nr and nb > ng and nb > 140:
                    blue_hits += 1
    print(f"  {name}: center=({r},{g},{b}) blue_ratio={blue_hits/total:.2f}")

print("\nDone")
