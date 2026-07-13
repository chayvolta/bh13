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

p1 = (896.65, 515.69)
rs = (946.3, 446.26)
p3 = (1142.64, 346.10)
p1_p = to_png(*p1)
rs_p = to_png(*rs)
p3_p = to_png(*p3)

# I'll sample EVERY pixel in the route corridor between P1 and the route start
# and look for circular bright areas
print("Looking for circular features in the corridor between P1 and route start...")

x1 = min(p1_p[0], rs_p[0]) - 40
y1 = min(p1_p[1], rs_p[1]) - 40
x2 = max(p1_p[0], rs_p[0]) + 40
y2 = max(p1_p[1], rs_p[1]) + 20

# Create a brightness map looking for white circles
# A white circle on the map would have a distinct bright spot

# Let me look for clusters of bright pixels that are circular
brightness = [[0]* (x2-x1) for _ in range(y2-y1)]
for y in range(y1, y2):
    for x in range(x1, x2):
        r, g, b = get_pixel(x, y)
        brightness[y-y1][x-x1] = (r+g+b)//3

# Find local maxima (bright spots)
candidates = []
for y in range(1, y2-y1-1):
    for x in range(1, x2-x1-1):
        b = brightness[y][x]
        # Local max in 5x5 window
        is_max = True
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                if dx == 0 and dy == 0:
                    continue
                if brightness[y+dy][x+dx] > b:
                    is_max = False
                    break
            if not is_max:
                break
        if is_max and b > 220:  # Very bright local max
            # Check if it's circular (similar brightness in all directions)
            svg_x = (x+x1)/2
            svg_y = (y+y1)/2
            candidates.append((svg_x, svg_y, b, x+x1, y+y1))

# Deduplicate
unique_candidates = []
for sx, sy, b, px_x, px_y in candidates:
    is_dup = False
    for ux, uy, _, _, _ in unique_candidates:
        if abs(sx-ux) < 10 and abs(sy-uy) < 10:
            is_dup = True
            break
    if not is_dup:
        unique_candidates.append((sx, sy, b, px_x, px_y))

print(f"\nBright spots in corridor P1->route start:")
for sx, sy, b, px_x, px_y in sorted(unique_candidates, key=lambda c: -c[2])[:20]:
    r, g, b_val = get_pixel(px_x, px_y)
    # Check for ring pattern
    ring_count = 0
    for radius in [18, 20, 22]:
        for angle in range(0, 360, 30):
            rad = math.radians(angle)
            nx = px_x + int(radius * math.cos(rad))
            ny = px_y + int(radius * math.sin(rad))
            if 0 <= nx < w and 0 <= ny < h:
                nr, ng, nb = get_pixel(nx, ny)
                if not (nr > 230 and ng > 220 and nb > 210):
                    ring_count += 1
    if ring_count > 0:
        print(f"  SVG({sx:.2f}, {sy:.2f}) brightness={b} ring={ring_count}")

# ALSO look at the broader area between P1 and P3
print(f"\n\nNow checking corridor P1 -> P3...")
x1b = min(p1_p[0], p3_p[0]) - 100
y1b = min(p1_p[1], p3_p[1]) - 100
x2b = max(p1_p[0], p3_p[0]) + 100
y2b = max(p1_p[1], p3_p[1]) + 50

# Check for white spots with non-white rings
for y in range(y1b, y2b, 3):
    for x in range(x1b, x2b, 3):
        r, g, b = get_pixel(x, y)
        if r > 235 and g > 220 and b > 210:
            # Check ring at radius ~20px
            ring_hits = 0
            ring_colors = []
            for radius in [18, 20, 22]:
                for angle in range(0, 360, 15):
                    rad = math.radians(angle)
                    nx = x + int(radius * math.cos(rad))
                    ny = y + int(radius * math.sin(rad))
                    if 0 <= nx < w and 0 <= ny < h:
                        nr, ng, nb = get_pixel(nx, ny)
                        ring_colors.append((nr, ng, nb))
                        if not (nr > 230 and ng > 220 and nb > 210):
                            ring_hits += 1
            
            if ring_hits > 8:
                avg_r = sum(c[0] for c in ring_colors) // len(ring_colors)
                avg_g = sum(c[1] for c in ring_colors) // len(ring_colors)
                avg_b = sum(c[2] for c in ring_colors) // len(ring_colors)
                svg_x, svg_y = x/2, y/2
                
                # Check if this is a known point
                known = [(896.65, 515.69), (1142.64, 346.10), (983.18, 268.27), 
                         (822.62, 310.77), (860.59, 359.51)]
                is_known = any(abs(svg_x-kx) < 12 and abs(svg_y-ky) < 12 for kx, ky in known)
                
                if not is_known:
                    print(f"  UNKNOWN at SVG({svg_x:.2f}, {svg_y:.2f}) "
                          f"ring_hits={ring_hits} ring_avg=({avg_r},{avg_g},{avg_b})")

print("\nDone")
