from PIL import Image
import math

img = Image.open(r"D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png")
w, h = img.size
px = img.load()

def to_png(sx, sy): return (int(sx*2), int(sy*2))

# Let me check for circular features using a SCORE approach
# A numbered circle has:
# - White/cream center at r=0
# - Darker ring at r=18-22px
# - The ring has some color (saturation > ~30)

# I'll scan the exact area between P1 and P3 and score each pixel

scores_p1p3 = []
for y_png in range(1753, 2285, 2):  # x range
    for x_png in range(892, 1131, 2):  # y range reversed... 
        pass

# Actually, let me just scan a grid and check each pixel as a potential circle center
p1_p = to_png(896.65, 515.69)
p3_p = to_png(1142.64, 346.10)

xmin = min(p1_p[0], p3_p[0]) - 60
xmax = max(p1_p[0], p3_p[0]) + 60
ymin = min(p1_p[1], p3_p[1]) - 60
ymax = max(p1_p[1], p3_p[1]) + 20

best_hits = []
for y in range(ymin, ymax, 2):
    for x in range(xmin, xmax, 2):
        r, g, b = px[x, y]
        
        # Skip non-white centers
        if r < 230 or g < 210 or b < 200:
            continue
        
        # Score: how much does this look like a numbered circle?
        ring_pixels = []
        for radius in range(16, 26, 2):
            for angle in range(0, 360, 10):
                rad = math.radians(angle)
                nx = x + int(radius * math.cos(rad))
                ny = y + int(radius * math.sin(rad))
                if 0 <= nx < w and 0 <= ny < h:
                    ring_pixels.append(px[nx, ny])
        
        if len(ring_pixels) < 10:
            continue
        
        # Calculate ring characteristics
        avg_r = sum(p[0] for p in ring_pixels) / len(ring_pixels)
        avg_g = sum(p[1] for p in ring_pixels) / len(ring_pixels)
        avg_b = sum(p[2] for p in ring_pixels) / len(ring_pixels)
        
        # Ring saturation
        sat = max(avg_r, avg_g, avg_b) - min(avg_r, avg_g, avg_b)
        
        # Ring vs center contrast
        center_bright = (r + g + b) / 3
        ring_bright = (avg_r + avg_g + avg_b) / 3
        contrast = center_bright - ring_bright
        
        if sat > 15 and contrast > 5:
            svg_x, svg_y = x/2, y/2
            # Check if this matches a known point
            known_pts = [(896.65, 515.69), (1142.64, 346.10), (983.18, 268.27),
                         (822.62, 310.77), (860.59, 359.51), (712.74, 438.22)]
            is_known = any(abs(svg_x-kx) < 10 and abs(svg_y-ky) < 10 for kx, ky in known_pts)
            
            if not is_known:
                best_hits.append((svg_x, svg_y, sat, contrast, int(avg_r), int(avg_g), int(avg_b)))

# Report top candidates
print(f"Circle candidates between P1 and P3:")
best_hits.sort(key=lambda h: -h[2])  # Sort by saturation
for sx, sy, sat, contrast, ar, ag, ab in best_hits[:30]:
    color_label = ""
    if ab > ar and ab > ag and ab > 140:
        color_label = " BLUE"
    elif ar > ag and ar > ab and ar > 180:
        color_label = " RED"
    elif ag > ar and ag > ab:
        color_label = " GREEN"
    print(f"  SVG({sx:.2f}, {sy:.2f}) sat={sat:.0f} contrast={contrast:.0f} "
          f"ring=({ar},{ag},{ab}){color_label}")

# Also specifically look for the gap by checking pixel colors in the corridor
print(f"\n--- Checking specific path positions ---")
# Check along the bezier from route start toward P3
def bezier_pt(t):
    p0 = (946.3, 446.26)
    p1 = (953.38, 423.14)
    p2 = (967.86, 379.19)
    p3_b = (998.41, 382.00)
    mt = 1 - t
    x = mt**3*p0[0] + 3*mt**2*t*p1[0] + 3*mt*t**2*p2[0] + t**3*p3_b[0]
    y = mt**3*p0[1] + 3*mt**2*t*p1[1] + 3*mt*t**2*p2[1] + t**3*p3_b[1]
    return (x, y)

for t in [i/10 for i in range(11)]:
    pt = bezier_pt(t)
    pp = to_png(*pt)
    # Check 50x50 window around this point for circle patterns
    best = None
    for wy in range(-25, 26, 2):
        for wx in range(-25, 26, 2):
            nx, ny = pp[0]+wx, pp[1]+wy
            if not (0 <= nx < w and 0 <= ny < h):
                continue
            r, g, b = px[nx, ny]
            if r < 235 or g < 220 or b < 210:
                continue
            ring_p = []
            for radius in [18, 20, 22]:
                for angle in range(0, 360, 15):
                    rad = math.radians(angle)
                    rx = nx + int(radius * math.cos(rad))
                    ry = ny + int(radius * math.sin(rad))
                    if 0 <= rx < w and 0 <= ry < h:
                        ring_p.append(px[rx, ry])
            if len(ring_p) > 10:
                sat = max([p[0] for p in ring_p]) - min([p[0] for p in ring_p])
                if sat > 20:
                    svg_pt = (nx/2, ny/2)
                    best = (svg_pt, sat)
    
    if best:
        print(f"  t={t:.1f}: Found circle at SVG({best[0][0]:.2f}, {best[0][1]:.2f}) sat={best[1]:.0f}")
    else:
        print(f"  t={t:.1f}: No circle found near SVG({pt[0]:.2f}, {pt[1]:.2f})")

print("\nDone")
