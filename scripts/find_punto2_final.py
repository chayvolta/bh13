from PIL import Image
import math

img = Image.open(r"D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png")
w, h = img.size
px = img.load()

def get_pixel(x, y):
    if 0 <= x < w and 0 <= y < h:
        return px[x, y]
    return (0, 0, 0)

def to_png(sx, sy):
    return (int(sx*2), int(sy*2))

# I know the exact positions of all 14 numbered circles from the SVG and PDF.
# Let me build a complete map and see which area between P1 and P3 is unaccounted for.

# All known points from SVG + PDF text
known = [
    (896.65, 515.69, "P1"),
    (1142.64, 346.10, "P3"),
    (1492, 240.96, "P4"),
    (1316.02, 210.42, "P5"),
    (1271.75, 218.81, "P6"),
    (1227.48, 224.13, "P7"),
    (983.18, 268.27, "P8"),
    (860.59, 359.51, "P9"),
    (822.62, 310.77, "P10"),
    (873.32, 207.56, "P11"),
    (712.74, 438.22, "P12"),
    (301.01, 637.55, "P13"),
    (230.67, 533.45, "P14"),
    (228.29, 617.68, "P15"),
]

# Route path from SVG:
# Main dashed route: M946.3,446.26 c... 
# Route start: (946.3, 446.26)
# First bezier end: (998.41, 382.00)

# Let me scan the area between P1 and the route start very carefully
# P1: (896.65, 515.69)
# Route start: (946.3, 446.26)

# I'll look for any feature that has a somewhat circular shape with a number near it.
# The numbered circles have radius ~20px (from SVG: r=20.26)
# In PNG that's ~40px diameter

# Let me use a template matching approach.
# A numbered circle has:
# - A center roughly RGB(251, 233, 233)  
# - A colored ring at r=20px
# - A dark number printed inside

# Key insight from P12 analysis:
# The circle has a white-ish center P12: (251,233,233)
# P3: (239,207,206) - more pink
# P1: (251,233,233) - same as P12

# The ring varies but is always a saturated color
# Let me check what's between P1 and route start

p1_p = to_png(896.65, 515.69)
rs_p = to_png(946.3, 446.26)
p3_p = to_png(1142.64, 346.10)

print(f"P1: PNG {p1_p}")
print(f"Route start: PNG {rs_p}")
print(f"P3: PNG {p3_p}")

# Let me scan along a line between P1 and route start
# and look for the characteristic circle pattern
print("\nScanning for circle centers along P1->route_start line:")
for i in range(21):
    t = i / 20
    cx = int(p1_p[0] + t * (rs_p[0] - p1_p[0]))
    cy = int(p1_p[1] + t * (rs_p[1] - p1_p[1]))
    
    # Check a window around this point
    found_circle = False
    for wy in range(-15, 16, 2):
        for wx in range(-15, 16, 2):
            nx, ny = cx + wx, cy + wy
            if not (0 <= nx < w and 0 <= ny < h):
                continue
            r, g, b = get_pixel(nx, ny)
            # White-ish center
            if r > 235 and g > 220 and b > 220:
                # Check for ring at distance ~20px
                ring_hits = 0
                for angle in range(0, 360, 15):
                    rad = math.radians(angle)
                    rx = nx + int(20 * math.cos(rad))
                    ry = ny + int(20 * math.sin(rad))
                    if 0 <= rx < w and 0 <= ry < h:
                        rr, rg, rb = get_pixel(rx, ry)
                        # Any non-white, saturated color
                        max_c = max(rr, rg, rb)
                        min_c = min(rr, rg, rb)
                        if max_c - min_c > 40 and not (rr > 200 and rg > 200 and rb > 200):
                            ring_hits += 1
                if ring_hits > 6:  # Multiple ring pixels found
                    if not found_circle:
                        svg_pt = (nx/2, ny/2)
                        print(f"  t={t:.2f}: Circle at SVG({svg_pt[0]:.2f}, {svg_pt[1]:.2f}) rings={ring_hits}")
                        found_circle = True

# Now check if the ROI was wide enough
# Let me also scan a broader area around the expected P2 position
print("\nBroad scan for circles between P1 and route start:")

# Look at a specific region along the path between P1 and route start
for y in range(min(p1_p[1], rs_p[1]) - 60, max(p1_p[1], rs_p[1]) + 60, 4):
    for x in range(min(p1_p[0], rs_p[0]) - 60, max(p1_p[0], rs_p[0]) + 60, 4):
        if not (0 <= x < w and 0 <= y < h):
            continue
        r, g, b = get_pixel(x, y)
        if r > 235 and g > 220 and b > 220:
            # Check for ring at r=20
            ring_hits = 0
            for angle in range(0, 360, 15):
                rad = math.radians(angle)
                rx = x + int(20 * math.cos(rad))
                ry = y + int(20 * math.sin(rad))
                if 0 <= rx < w and 0 <= ry < h:
                    rr, rg, rb = get_pixel(rx, ry)
                    max_c = max(rr, rg, rb)
                    min_c = min(rr, rg, rb)
                    if max_c - min_c > 40 and not (rr > 200 and rg > 200 and rb > 200):
                        ring_hits += 1
            if ring_hits > 6:
                # Check if this is already a known point
                svg_x, svg_y = x/2, y/2
                is_known = False
                for kx, ky, name in known:
                    if abs(kx - svg_x) < 15 and abs(ky - svg_y) < 15:
                        is_known = True
                        break
                if not is_known:
                    print(f"  UNKNOWN circle at SVG({svg_x:.2f}, {svg_y:.2f}) rings={ring_hits}")

# Also check an area along the bezier curve between route start and P3
print("\nScan along bezier route start -> first segment end:")
# First bezier: from (946.3, 446.26) to (998.41, 382.00)
def bezier_pt(t):
    p0 = (946.3, 446.26)
    p1 = (953.38, 423.14)
    p2 = (967.86, 379.19)
    p3 = (998.41, 382.00)
    mt = 1 - t
    x = mt**3*p0[0] + 3*mt**2*t*p1[0] + 3*mt*t**2*p2[0] + t**3*p3[0]
    y = mt**3*p0[1] + 3*mt**2*t*p1[1] + 3*mt*t**2*p2[1] + t**3*p3[1]
    return (x, y)

for t_pt in [i/20 for i in range(21)]:
    pt = bezier_pt(t_pt)
    pp = to_png(*pt)
    # Check a window
    for wy in range(-20, 21, 4):
        for wx in range(-20, 21, 4):
            nx, ny = pp[0] + wx, pp[1] + wy
            if not (0 <= nx < w and 0 <= ny < h):
                continue
            r, g, b = get_pixel(nx, ny)
            if r > 235 and g > 220 and b > 220:
                ring_hits = 0
                for angle in range(0, 360, 15):
                    rad = math.radians(angle)
                    rx = nx + int(20 * math.cos(rad))
                    ry = ny + int(20 * math.sin(rad))
                    if 0 <= rx < w and 0 <= ry < h:
                        rr, rg, rb = get_pixel(rx, ry)
                        max_c = max(rr, rg, rb)
                        min_c = min(rr, rg, rb)
                        if max_c - min_c > 40 and not (rr > 200 and rg > 200 and rb > 200):
                            ring_hits += 1
                if ring_hits > 6:
                    svg_x, svg_y = nx/2, ny/2
                    is_known = False
                    for kx, ky, name in known:
                        if abs(kx - svg_x) < 15 and abs(ky - svg_y) < 15:
                            is_known = True
                            break
                    if not is_known:
                        print(f"  UNKNOWN at t={t_pt:.2f}: SVG({svg_x:.2f}, {svg_y:.2f}) rings={ring_hits}")

print("\nDone")
