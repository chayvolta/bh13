from PIL import Image
import math

img = Image.open(r"D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png")
w, h = img.size
px = img.load()

# Refine Punto 2 position around SVG(1032, 370)
x_png = 1032 * 2  # 2064
y_png = 370 * 2   # 740

print(f"Scanning around PNG({x_png}, {y_png})")
print(f"Testing center candidates:")

best_center = None
best_score = 0

for dy in range(-10, 11):
    for dx in range(-10, 11):
        cx = x_png + dx
        cy = y_png + dy
        if not (0 <= cx < w and 0 <= cy < h):
            continue
        
        r, g, b = px[cx, cy]
        
        # Skip non-white centers
        if r < 240 or g < 235 or b < 230:
            continue
        
        # Check ring at radius 20px
        ring_hits = 0
        ring_colors = []
        for angle in range(0, 360, 15):
            rad = math.radians(angle)
            nx = cx + int(20 * math.cos(rad))
            ny = cy + int(20 * math.sin(rad))
            if 0 <= nx < w and 0 <= ny < h:
                nr, ng, nb = px[nx, ny]
                ring_colors.append((nr, ng, nb))
                # Blue ring: B > 180, B > R, B > G
                if nb > 180 and nb > nr and nb > ng:
                    ring_hits += 1
        
        # Score: blue ring hits
        score = ring_hits
        if score > best_score:
            best_score = score
            best_center = (cx, cy, r, g, b)
            
        if score >= 18:  # 18+ out of 24 angles
            svg_x, svg_y = cx/2, cy/2
            avg_r = sum(c[0] for c in ring_colors)//len(ring_colors)
            avg_g = sum(c[1] for c in ring_colors)//len(ring_colors)
            avg_b = sum(c[2] for c in ring_colors)//len(ring_colors)
            print(f"  SVG({svg_x:.2f}, {svg_y:.2f}) center=({r},{g},{b}) "
                  f"ring=({avg_r},{avg_g},{avg_b}) blue_hits={score}")

if best_center:
    cx, cy, r, g, b = best_center
    print(f"\nBest: SVG({cx/2:.2f}, {cy/2:.2f}) center=({r},{g},{b}) score={best_score}")

# Also check ring consistency at different radii
print(f"\nRing analysis at SVG({x_png/2:.2f}, {y_png/2:.2f}):")
for radius in range(14, 30, 2):
    ring_colors = []
    for angle in range(0, 360, 30):
        rad = math.radians(angle)
        nx = x_png + int(radius * math.cos(rad))
        ny = y_png + int(radius * math.sin(rad))
        if 0 <= nx < w and 0 <= ny < h:
            ring_colors.append(px[nx, ny])
    if ring_colors:
        avg_r = sum(c[0] for c in ring_colors)//len(ring_colors)
        avg_g = sum(c[1] for c in ring_colors)//len(ring_colors)
        avg_b = sum(c[2] for c in ring_colors)//len(ring_colors)
        blue_note = " BLUE" if avg_b > avg_r and avg_b > avg_g and avg_b > 150 else ""
        print(f"  r={radius}: avg=({avg_r},{avg_g},{avg_b}){blue_note}")

# Also check total number of blue circles on the map
print(f"\n--- Full map scan for blue circles ---")
blue_circles = []
for y in range(0, h, 10):
    for x in range(0, w, 10):
        r, g, b = px[x, y]
        if r > 240 and g > 235 and b > 230:
            blue_hits = 0
            for angle in range(0, 360, 15):
                rad = math.radians(angle)
                nx = x + int(20 * math.cos(rad))
                ny = y + int(20 * math.sin(rad))
                if 0 <= nx < w and 0 <= ny < h:
                    nr, ng, nb = px[nx, ny]
                    if nb > 180 and nb > nr and nb > ng:
                        blue_hits += 1
            if blue_hits >= 15:
                svg_x, svg_y = x/2, y/2
                is_known = False
                known_pts = [(896.65, 515.69), (1142.64, 346.10), (983.18, 268.27),
                            (1227.48, 224.13), (301.01, 637.55)]
                for kx, ky in known_pts:
                    if abs(svg_x-kx) < 20 and abs(svg_y-ky) < 20:
                        is_known = True
                        break
                if not is_known:
                    ring_colors = []
                    for angle in range(0, 360, 30):
                        rad = math.radians(angle)
                        nx = x + int(20 * math.cos(rad))
                        ny = y + int(20 * math.sin(rad))
                        if 0 <= nx < w and 0 <= ny < h:
                            ring_colors.append(px[nx, ny])
                    avg_r = sum(c[0] for c in ring_colors)//len(ring_colors)
                    avg_g = sum(c[1] for c in ring_colors)//len(ring_colors)
                    avg_b = sum(c[2] for c in ring_colors)//len(ring_colors)
                    blue_circles.append((svg_x, svg_y, blue_hits, avg_r, avg_g, avg_b))

print(f"Found {len(blue_circles)} blue circle candidates:")
for sx, sy, hits, ar, ag, ab in sorted(blue_circles, key=lambda c: -c[2]):
    print(f"  SVG({sx:.2f}, {sy:.2f}) hits={hits} ring=({ar},{ag},{ab})")

print("\nDone")
