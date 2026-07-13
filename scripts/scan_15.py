import fitz, os, math

f = os.path.expanduser('~/Downloads/mapa interactivo 15.pdf')
doc = fitz.open(f)
page = doc[0]

# Render at 4x for detailed analysis
mat = fitz.Matrix(4.0, 4.0)
pix = page.get_pixmap(matrix=mat)
print(f'Rendered: {pix.width}x{pix.height}')

# Known Punto text positions from this PDF (PDF coordinates)
# Convert PDF text to SVG: x_svg = x_pdf, y_svg = y_pdf + 27.74 (offset)
# Then circle center = text_x + 5, text_y + 27.74 - 9.45
# Actually let me just sample around the known text positions to find the circle centers

pdf_text_positions = {
    1:  (891.68, 497.38),
    3:  (1135.05, 327.78),
    4:  (1483.11, 222.64),
    5:  (1308.40, 192.10),
    6:  (1263.57, 200.50),
    7:  (1219.55, 205.81),
    8:  (974.67, 249.96),
    9:  (852.37, 341.20),
    10: (808.88, 292.46),
    11: (863.38, 189.24),
    12: (707.77, 419.91),
    13: (288.45, 619.24),
    14: (216.78, 515.13),
    15: (215.70, 599.72),
}

# For each known Punto, find the circle center by scanning for the white center
# surrounded by colored ring
scale = 4.0
circle_centers = {}

for num, (tx, ty) in pdf_text_positions.items():
    px, py = int(tx * scale), int(ty * scale)  # text pixel position
    print(f'\nPunto {num}: PDF text ({tx:.1f}, {ty:.1f}) -> pixel ({px}, {py})')
    
    # Scan around text for white center of circle
    found_center = None
    best_score = 0
    
    for dy in range(-40, 41, 1):
        for dx in range(-40, 41, 1):
            sx, sy = px + dx, py + dy
            if 0 <= sx < pix.width and 0 <= sy < pix.height:
                c = pix.pixel(sx, sy)
                r, g, b = c[0], c[1], c[2]
                # Score white center candidates
                if r > 235 and g > 220 and b > 210:
                    # Check ring at ~12px
                    ring_score = 0
                    for angle in range(0, 360, 30):
                        rd = 12
                        rx = int(sx + rd * math.cos(angle * math.pi / 180))
                        ry = int(sy + rd * math.sin(angle * math.pi / 180))
                        if 0 <= rx < pix.width and 0 <= ry < pix.height:
                            c2 = pix.pixel(rx, ry)
                            r2, g2, b2 = c2[0], c2[1], c2[2]
                            # Colored ring (not white, not map bg)
                            if (r2 > 180 and g2 < 150 and b2 < 150) or \
                               (r2 < 150 and g2 < 150 and b2 > 180) or \
                               (r2 > 200 and g2 > 100 and b2 < 100):
                                ring_score += 1
                    if ring_score > best_score:
                        best_score = ring_score
                        found_center = (sx, sy)
    
    if found_center:
        cx, cy = found_center
        svg_cx, svg_cy = cx / scale, cy / scale
        circle_centers[num] = (svg_cx, svg_cy)
        print(f'  Circle center at SVG ({svg_cx:.2f}, {svg_cy:.2f}) [score={best_score}]')

# Now that we found all known circles, look for Punto 2 by scanning the full image
print('\n\n=== Searching for Punto 2 ===')
# Punto 2 should be between Punto 1 (897, 516) and Punto 3 (1143, 346)
# But it wasn't found as text, so it might be in a different location

# Scan the full image for any circle pattern NOT matching known positions
known_centers = list(circle_centers.values())
print(f'Known centers: {known_centers}')

# Look for blue circles specifically (Punto 2 is blue)
print('\nScanning for BLUE circles...')
blue_candidates = []

for y in range(0, pix.height, 2):
    for x in range(0, pix.width, 2):
        c = pix.pixel(x, y)
        r, g, b = c[0], c[1], c[2]
        # White center
        if r > 235 and g > 220 and b > 210 and not (r > 252 and g > 252 and b > 252):
            # Check for blue ring at 10-14px
            for rd in [10, 12, 14]:
                has_blue_ring = False
                for angle in range(0, 360, 45):
                    rx = int(x + rd * math.cos(angle * math.pi / 180))
                    ry = int(y + rd * math.sin(angle * math.pi / 180))
                    if 0 <= rx < pix.width and 0 <= ry < pix.height:
                        c2 = pix.pixel(rx, ry)
                        r2, g2, b2 = c2[0], c2[1], c2[2]
                        if b2 > r2 + 40 and b2 > g2 + 20 and b2 > 160:
                            has_blue_ring = True
                            break
                if has_blue_ring:
                    svg_x, svg_y = x / scale, y / scale
                    # Check if this matches any known center
                    is_known = False
                    for kx, ky in known_centers:
                        if abs(svg_x - kx) < 12 and abs(svg_y - ky) < 12:
                            is_known = True
                            break
                    if not is_known:
                        blue_candidates.append((svg_x, svg_y))
                    break

print(f'Blue candidates: {len(blue_candidates)}')
# Group
blue_groups = {}
for sx, sy in blue_candidates:
    key = (int(sx // 10), int(sy // 10))
    if key not in blue_groups:
        blue_groups[key] = []
    blue_groups[key].append((sx, sy))

print(f'Distinct blue groups: {len(blue_groups)}')
for key in sorted(blue_groups.keys()):
    pts = blue_groups[key]
    avg_x = sum(p[0] for p in pts) / len(pts)
    avg_y = sum(p[1] for p in pts) / len(pts)
    print(f'  Blue circle at SVG ({avg_x:.1f}, {avg_y:.1f}) [{len(pts)} samples]')

# Save the rendered image for reference
pix.save(os.path.expanduser('~/Downloads/mapa_15_4x.png'))
print('\nSaved reference image')

doc.close()
