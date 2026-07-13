import fitz, os

doc = fitz.open(os.path.expanduser('~/Downloads/Mapa interactivo pdf.pdf'))
page = doc[0]
mat = fitz.Matrix(4.0, 4.0)
pix = page.get_pixmap(matrix=mat)

# Scan FULL map for white centers surrounded by colored rings
# Step 1: Find all white-ish centers
# Step 2: Check for colored ring around them

print('Full-map scan for numbered circles...')
found_circles = []

for y in range(0, pix.height, 2):
    if y % 500 == 0:
        print(f'  Scanning row {y}/{pix.height}')
    for x in range(0, pix.width, 2):
        c = pix.pixel(x, y)
        r, g, b = c[0], c[1], c[2]
        # White-ish center (number area on colored circle)
        if r > 240 and g > 230 and b > 220:
            # Check ring at 12-16px offset - look for colored pixels (not white, not map bg)
            has_ring = False
            for dist in [12, 14, 16]:
                for angle in range(0, 360, 60):
                    dx = int(dist * __import__('math').cos(angle * 3.14159 / 180))
                    dy = int(dist * __import__('math').sin(angle * 3.14159 / 180))
                    rx, ry = x + dx, y + dy
                    if 0 <= rx < pix.width and 0 <= ry < pix.height:
                        c2 = pix.pixel(rx, ry)
                        r2, g2, b2 = c2[0], c2[1], c2[2]
                        # Check if it's a colored ring pixel (not white, not beige/brown map bg)
                        is_colored = (r2 - g2 > 40 or g2 - r2 > 40 or b2 - r2 > 40 or b2 - g2 > 40)
                        # Also not beige/tan map background (approximate check)
                        if is_colored and not (180 < r2 < 250 and 160 < g2 < 230 and 130 < b2 < 200):
                            has_ring = True
                            break
                if has_ring:
                    break
            if has_ring:
                # Convert to SVG coords (4x reduction)
                svg_x = x / 4.0
                svg_y = y / 4.0
                # Check if this matches a known Punto
                known = [(896.65, 515.69), (1142.64, 346.1), (1492, 240.96),
                         (1316.02, 210.42), (1271.75, 218.81), (1227.48, 224.13),
                         (983.18, 268.27), (860.59, 359.51), (822.62, 310.77),
                         (873.32, 207.56), (301.01, 637.55), (230.67, 533.45),
                         (228.29, 617.68)]
                # Check Punto 12 corrected position
                p12_text = (713, 438)
                # Convert PDF text to SVG: y + 27.74, x + 5
                known_extra = [(713 + 5, 438 + 27.74 - 9.45)]
                all_known = known + known_extra
                is_known = False
                for kx, ky in all_known:
                    if abs(svg_x - kx) < 15 and abs(svg_y - ky) < 15:
                        is_known = True
                        break
                if not is_known:
                    found_circles.append((svg_x, svg_y))

# Group nearby detections
print(f'\nFound {len(found_circles)} candidate circle centers')
grouped = {}
for x, y in found_circles:
    key = (int(x // 10), int(y // 10))
    if key not in grouped:
        grouped[key] = []
    grouped[key].append((x, y))

# Report group centers
print(f'\n{len(grouped)} distinct circle candidates:')
for key in sorted(grouped.keys()):
    pts = grouped[key]
    avg_x = sum(p[0] for p in pts) / len(pts)
    avg_y = sum(p[1] for p in pts) / len(pts)
    print(f'  Circle at SVG ({avg_x:.1f}, {avg_y:.1f}) - {len(pts)} samples')

doc.close()
