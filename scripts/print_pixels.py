from PIL import Image
import math

img = Image.open(r"D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png")
w, h = img.size
px = img.load()

# Let me check pixel values at specific coordinates to look for circle patterns
# I'll check a grid between P1 and P3

# Key positions:
check_positions = []

# Along a line from P1 to route start
p1 = (896.65, 515.69)
rs = (946.3, 446.26)
for i in range(0, 11):
    t = i/10
    x = p1[0] + t*(rs[0]-p1[0])
    y = p1[1] + t*(rs[1]-p1[1])
    check_positions.append((x, y, f"P1->RS t={t:.1f}"))

# Along bezier from route start
def bezier(t):
    p0 = (946.3, 446.26)
    p1_b = (953.38, 423.14)
    p2_b = (967.86, 379.19)
    p3_b = (998.41, 382.00)
    mt = 1-t
    x = mt**3*p0[0] + 3*mt**2*t*p1_b[0] + 3*mt*t**2*p2_b[0] + t**3*p3_b[0]
    y = mt**3*p0[1] + 3*mt**2*t*p1_b[1] + 3*mt*t**2*p2_b[1] + t**3*p3_b[1]
    return (x, y)

for i in range(0, 11):
    t = i/10
    pt = bezier(t)
    check_positions.append((pt[0], pt[1], f"Bezier t={t:.1f}"))

# At each position, check pixel values in a grid around it
for sx, sy, label in check_positions:
    pp = (int(sx*2), int(sy*2))
    # Check a 40x40 area around this point
    features = []
    for dy in range(-20, 21, 2):
        for dx in range(-20, 21, 2):
            nx, ny = pp[0]+dx, pp[1]+dy
            if not (0 <= nx < w and 0 <= ny < h):
                continue
            r, g, b = px[nx, ny]
            if r > 235 and g > 220 and b > 210:  # White-ish center
                # Check ring at r=20px
                ring_colors = []
                for angle in range(0, 360, 20):
                    rad = math.radians(angle)
                    rx = nx + int(20 * math.cos(rad))
                    ry = ny + int(20 * math.sin(rad))
                    if 0 <= rx < w and 0 <= ry < h:
                        ring_colors.append(px[rx, ry])
                if ring_colors:
                    avg_r = sum(c[0] for c in ring_colors)/len(ring_colors)
                    avg_g = sum(c[1] for c in ring_colors)/len(ring_colors)
                    avg_b = sum(c[2] for c in ring_colors)/len(ring_colors)
                    sat = max(avg_r, avg_g, avg_b) - min(avg_r, avg_g, avg_b)
                    bright = (avg_r+avg_g+avg_b)/3
                    center_bright = (r+g+b)/3
                    contrast = center_bright - bright
                    if contrast > 5 and sat > 20:
                        features.append((nx/2, ny/2, sat, contrast, avg_r, avg_g, avg_b))
    
    if features:
        # Find best feature
        best = max(features, key=lambda f: f[2])
        print(f"{label}: Best at SVG({best[0]:.2f},{best[1]:.2f}) "
              f"sat={best[2]:.0f} contrast={best[3]:.0f} ring=({int(best[4])},{int(best[5])},{int(best[6])})")
    else:
        print(f"{label}: No circle features")

# Also check some specific coordinates that were detected earlier
print("\n--- Checking specific blue circle candidates ---")
candidates = [
    (1032, 370),
    (1030, 371),  
    (1028, 352),
    (1028, 367),
]
for cx, cy in candidates:
    pp = (int(cx*2), int(cy*2))
    r, g, b = px[pp[0], pp[1]]
    print(f"SVG({cx},{cy}): center=({r},{g},{b})")
    for radius in [18, 20, 22]:
        colors = []
        for angle in range(0, 360, 30):
            rad = math.radians(angle)
            nx = pp[0] + int(radius * math.cos(rad))
            ny = pp[1] + int(radius * math.sin(rad))
            if 0 <= nx < w and 0 <= ny < h:
                colors.append(px[nx, ny])
        avg_r = sum(c[0] for c in colors)//len(colors)
        avg_g = sum(c[1] for c in colors)//len(colors)
        avg_b = sum(c[2] for c in colors)//len(colors)
        print(f"  ring r={radius}: avg=({avg_r},{avg_g},{avg_b})")

print("\nDone")
