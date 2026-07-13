import fitz, os, math

# Render fresh at 3x resolution
doc = fitz.open(os.path.expanduser('~/Downloads/Mapa interactivo pdf.pdf'))
page = doc[0]
mat = fitz.Matrix(3.0, 3.0)
pix = page.get_pixmap(matrix=mat)

# Search for circle patterns (white center surrounded by colored ring)
# Scale: 3x, so SVG coord * 3 = pixel coord
# Circle radius at 3x ~ 10-12px

# First, verify known Punto 1 at (897, 516) -> pixel (2691, 1548)
print('Punto 1 verification:')
px1, py1 = int(897 * 3), int(516 * 3)
for dy in (-8, -4, 0, 4, 8):
    for dx in (-8, -4, 0, 4, 8):
        x, y = int(px1 + dx), int(py1 + dy)
        if 0 <= x < pix.width and 0 <= y < pix.height:
            c = pix.pixel(x, y)
            print(f'  ({dx:+d},{dy:+d}): RGB({c[0]:3d},{c[1]:3d},{c[2]:3d})', end='')
            if c[0] > 180 and c[1] < 150 and c[2] < 150:
                print(' <- RED', end='')
            if c[0] > 230 and c[1] > 210 and c[2] > 190:
                print(' <- WHITE', end='')
            print()

# Now scan the full map for circular patterns (white center + colored ring)
print('\nFull scan for circle patterns...')
circles = []
scale = 3

for y in range(0, pix.height, 3):
    for x in range(0, pix.width, 3):
        c = pix.pixel(x, y)
        r, g, b = c[0], c[1], c[2]
        
        # White-ish center
        if r > 235 and g > 220 and b > 210:
            # Skip if too close to pure white (map bg)
            if r > 252 and g > 252 and b > 252:
                continue
            
            # Check for colored ring at ~10px distance
            has_ring = False
            ring_color = None
            for dist in [9, 11, 13]:
                for angle in range(0, 360, 45):
                    dx = int(dist * math.cos(angle * math.pi / 180))
                    dy = int(dist * math.sin(angle * math.pi / 180))
                    rx, ry = x + dx, y + dy
                    if 0 <= rx < pix.width and 0 <= ry < pix.height:
                        c2 = pix.pixel(rx, ry)
                        r2, g2, b2 = c2[0], c2[1], c2[2]
                        # Colored ring means one channel dominates
                        if (r2 > g2 + 30 and r2 > b2 + 30) or (b2 > r2 + 30 and b2 > g2 + 30) or (g2 > r2 + 30 and g2 > b2 + 30):
                            has_ring = True
                            ring_color = (r2, g2, b2)
                            break
                if has_ring:
                    break
            
            if has_ring:
                svg_x = x / scale
                svg_y = y / scale
                circles.append((svg_x, svg_y, ring_color))

# Group by proximity
print(f'Found {len(circles)} circle pixels')
groups = {}
for sx, sy, rc in circles:
    key = (int(sx // 15), int(sy // 15))
    if key not in groups:
        groups[key] = []
    groups[key].append((sx, sy, rc))

print(f'\n{len(groups)} distinct circle groups:')
for key in sorted(groups.keys()):
    pts = groups[key]
    avg_x = sum(p[0] for p in pts) / len(pts)
    avg_y = sum(p[1] for p in pts) / len(pts)
    # Get dominant ring color
    r_avg = sum(p[2][0] for p in pts) / len(pts)
    g_avg = sum(p[2][1] for p in pts) / len(pts)
    b_avg = sum(p[2][2] for p in pts) / len(pts)
    
    # Classify color
    color_type = 'OTHER'
    if r_avg > g_avg + 30 and r_avg > b_avg + 30:
        color_type = 'RED'
    elif b_avg > r_avg + 30 and b_avg > g_avg + 20:
        color_type = 'BLUE'
    elif g_avg > r_avg + 20 and g_avg > b_avg + 20:
        color_type = 'GREEN'
    
    # Check if matches known Punto
    known_puntos = [(896.65, 515.69), (1142.64, 346.1), (1492, 240.96),
                    (1316.02, 210.42), (1271.75, 218.81), (1227.48, 224.13),
                    (983.18, 268.27), (860.59, 359.51), (822.62, 310.77),
                    (873.32, 207.56), (301.01, 637.55), (230.67, 533.45),
                    (228.29, 617.68)]
    known_extra = [(713 + 4.97, 419.9 + 27.74 - 9.45)]  # Punto 12
    
    is_known = False
    for kx, ky in known_puntos + known_extra:
        if abs(avg_x - kx) < 12 and abs(avg_y - ky) < 12:
            is_known = True
            break
    
    label = 'KNOWN' if is_known else 'UNKNOWN'
    if label == 'UNKNOWN':
        print(f'  SVG ({avg_x:.1f}, {avg_y:.1f}) {color_type:5s} ring=({r_avg:.0f},{g_avg:.0f},{b_avg:.0f}) [{len(pts):3d}px] {label}')

doc.close()
