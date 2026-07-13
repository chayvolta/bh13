import fitz, os, math

f = os.path.expanduser('~/Downloads/mapa interactivo 15.pdf')
doc = fitz.open(f)
page = doc[0]
mat = fitz.Matrix(4.0, 4.0)
pix = page.get_pixmap(matrix=mat)

# Use a faster approach: scan for blue circles specifically
# Only where B > R + 50 and B > G + 30 (strong blue ring)
# and a white center nearby

print('Fast scan for blue circles...')
found = {}

for y in range(0, pix.height, 4):
    for x in range(0, pix.width, 4):
        c = pix.pixel(x, y)
        r, g, b = c[0], c[1], c[2]
        
        # Blue ring pixel
        if b > r + 50 and b > g + 30 and b > 150 and r < 180:
            # Look for white center within 15px
            for dy in range(-15, 16, 3):
                for dx in range(-15, 16, 3):
                    wx, wy = x + dx, y + dy
                    if 0 <= wx < pix.width and 0 <= wy < pix.height:
                        wc = pix.pixel(wx, wy)
                        if wc[0] > 235 and wc[1] > 220 and wc[2] > 210:
                            svg_x, svg_y = wx / 4.0, wy / 4.0
                            key = (round(svg_x), round(svg_y))
                            if key not in found:
                                found[key] = 0
                            found[key] += 1
                            break
            break

# Filter to only high-confidence finds (at least 3 hits in same spot)
high_conf = {k: v for k, v in found.items() if v >= 3}
print(f'High confidence blue circles: {len(high_conf)}')
for (sx, sy), count in sorted(high_conf.items(), key=lambda x: -x[1]):
    # Check if it's near a known Punto
    known_puntos = [(896.65, 515.69), (1142.64, 346.1), (1492, 240.96),
                    (1316.02, 210.42), (1271.75, 218.81), (1227.48, 224.13),
                    (983.18, 268.27), (860.59, 359.51), (822.62, 310.77),
                    (873.32, 207.56), (301.01, 637.55), (230.67, 533.45),
                    (228.29, 617.68)]
    # Also add P12 corrected
    known_extra = [(712.74, 438.22)]
    
    is_known = False
    for kx, ky in known_puntos + known_extra:
        if abs(sx - kx) < 15 and abs(sy - ky) < 15:
            is_known = True
            break
    
    if not is_known:
        print(f'  UNKNOWN blue circle at SVG ({sx}, {sy}) [hits={count}]')

# Also do a quick broader search for any white circle pattern
print('\nQuick scan for ANY circle patterns (blue OR red)...')
for y in range(0, pix.height, 6):
    for x in range(0, pix.width, 6):
        c = pix.pixel(x, y)
        r, g, b = c[0], c[1], c[2]
        
        # Skip map background (beige tones)
        if 160 < r < 220 and 140 < g < 200 and 100 < b < 170:
            continue
        
        # White-ish pixel: potential circle center
        if r > 235 and g > 220 and b > 210:
            # Check 4 directions for colored ring at ~12px
            has_colored_ring = False
            ring_type = None
            for dist in [10, 12, 14]:
                for angle in [0, 90, 180, 270]:
                    rx = int(x + dist * math.cos(angle * math.pi / 180))
                    ry = int(y + dist * math.sin(angle * math.pi / 180))
                    if 0 <= rx < pix.width and 0 <= ry < pix.height:
                        rc = pix.pixel(rx, ry)
                        rr, rg, rb = rc[0], rc[1], rc[2]
                        # Red
                        if rr > rg + 40 and rr > rb + 40 and rr > 180:
                            has_colored_ring = True
                            ring_type = 'RED'
                            break
                        # Blue
                        if rb > rr + 40 and rb > rg + 20 and rb > 150:
                            has_colored_ring = True
                            ring_type = 'BLUE'
                            break
                if has_colored_ring:
                    break
            if has_colored_ring:
                svg_x, svg_y = x / 4.0, y / 4.0
                # Check if new
                known_puntos = [(896.65, 515.69), (1142.64, 346.1), (1492, 240.96),
                                (1316.02, 210.42), (1271.75, 218.81), (1227.48, 224.13),
                                (983.18, 268.27), (860.59, 359.51), (822.62, 310.77),
                                (873.32, 207.56), (301.01, 637.55), (230.67, 533.45),
                                (228.29, 617.68), (712.74, 438.22)]
                is_known = any(abs(svg_x - kx) < 12 and abs(svg_y - ky) < 12 for kx, ky in known_puntos)
                if not is_known:
                    print(f'  {ring_type} circle at SVG ({svg_x:.1f}, {svg_y:.1f})')

doc.close()
print('\nDone')
