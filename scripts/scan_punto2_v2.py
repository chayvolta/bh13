import fitz, os

doc = fitz.open(os.path.expanduser('~/Downloads/Mapa interactivo pdf.pdf'))
page = doc[0]
mat = fitz.Matrix(4.0, 4.0)
pix = page.get_pixmap(matrix=mat)

# Let me systematically scan between Puntos 1 and 3
# looking for circle patterns: white center surrounded by blue ring
# Punto 1: (897, 516) -> pixel (3588, 2064)
# Punto 3: (1143, 346) -> pixel (4572, 1384)

# Define search region expanded
x1, y1 = 3588, 2064  # P1 pixel
x3, y3 = 4572, 1384  # P3 pixel

# Scan for white-to-blue gradient patterns (circle edge)
# A circle at 4x has ~12-16px radius
# White center ~8px diameter, colored ring ~12-16px out

print('Scanning for circle patterns between P1 and P3...')

# For each pixel that's white-ish, check if there's a colored ring ~15px away
candidates = []
for y in range(min(y1, y3) - 100, max(y1, y3) + 100, 2):
    for x in range(min(x1, x3) - 100, max(x1, x3) + 100, 2):
        if 0 <= x < pix.width and 0 <= y < pix.height:
            c_center = pix.pixel(x, y)
            r, g, b = c_center[0], c_center[1], c_center[2]
            # White center check (number text area)
            if r > 240 and g > 230 and b > 230:
                # Check ring at ~14px radius - should be colored
                ring_dist = 14
                for angle in range(0, 360, 45):
                    dx = int(ring_dist * __import__('math').cos(angle * 3.14159 / 180))
                    dy = int(ring_dist * __import__('math').sin(angle * 3.14159 / 180))
                    rx, ry = x + dx, y + dy
                    if 0 <= rx < pix.width and 0 <= ry < pix.height:
                        c_ring = pix.pixel(rx, ry)
                        rr, rg, rb = c_ring[0], c_ring[1], c_ring[2]
                        # Blue ring: blue > red and blue > green
                        if rb > rr + 20 and rb > rg + 20 and rb > 150:
                            candidates.append((x/4, y/4, rr, rg, rb))
                            break

# Deduplicate and report
seen = set()
for sx, sy, rr, rg, rb in candidates:
    key = (int(sx//10), int(sy//10))
    if key not in seen:
        seen.add(key)
        print(f'  Blue circle candidate at SVG ({sx:.1f}, {sy:.1f})')

# If no blue circles found, search for blue circles more broadly
if not candidates:
    print('\nNo blue circles found. Scanning for red/orange circles (like other Puntos)...')
    for y in range(min(y1, y3) - 100, max(y1, y3) + 100, 2):
        for x in range(min(x1, x3) - 100, max(x1, x3) + 100, 2):
            if 0 <= x < pix.width and 0 <= y < pix.height:
                c_center = pix.pixel(x, y)
                r, g, b = c_center[0], c_center[1], c_center[2]
                if r > 240 and g > 230 and b > 230:
                    ring_dist = 14
                    for angle in range(0, 360, 60):
                        dx = int(ring_dist * __import__('math').cos(angle * 3.14159 / 180))
                        dy = int(ring_dist * __import__('math').sin(angle * 3.14159 / 180))
                        rx, ry = x + dx, y + dy
                        if 0 <= rx < pix.width and 0 <= ry < pix.height:
                            c_ring = pix.pixel(rx, ry)
                            rr, rg, rb = c_ring[0], c_ring[1], c_ring[2]
                            # Red ring: red > green + 20 and red > blue + 20
                            if rr > rg + 20 and rr > rb + 20 and rr > 180:
                                candidates.append((x/4, y/4, rr, rg, rb))
                                break
    
    seen = set()
    for sx, sy, rr, rg, rb in candidates:
        key = (int(sx//10), int(sy//10))
        if key not in seen:
            seen.add(key)
            print(f'  Red circle candidate at SVG ({sx:.1f}, {sy:.1f})')

doc.close()
print('\nDone')
