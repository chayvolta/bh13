import fitz, os

doc = fitz.open(os.path.expanduser('~/Downloads/Mapa interactivo pdf.pdf'))
page = doc[0]
mat = fitz.Matrix(4.0, 4.0)
pix = page.get_pixmap(matrix=mat)

# Known Punto positions at 4x
# Punto 1: (897, 516) -> (3588, 2064), has red ring + white center
# The circle at 4x has ~15px radius (the colored ring) + ~8px white text area

# Let's find Punto 2 by scanning for blue circles.
# Expected: blue ring (~130,160,210) surrounding a white center (~250,240,240)
# The white center should be roughly 8-10px wide at 4x

# To narrow the search, let's first understand the route geography.
# Punto 1 is at (897, 516). Punto 3 is at (1143, 346). 
# Punto 2 should be somewhere between them and along a natural path.

# Let me scan a broad area between Puntos 1 and 3
px1, py1 = 897*4, 516*4  # Punto 1 pixel
px3, py3 = 1143*4, 346*4  # Punto 3 pixel

# Search rectangle from min to max
min_x = int(min(px1, px3) - 200)
max_x = int(max(px1, px3) + 200)
min_y = int(min(py1, py3) - 200)
max_y = int(max(py1, py3) + 200)

print(f'Searching between Punto 1 ({px1},{py1}) and Punto 3 ({px3},{py3})')
print(f'Search rect: x={min_x}-{max_x}, y={min_y}-{max_y}')

candidates = []
for y in range(min_y, max_y, 2):
    for x in range(min_x, max_x, 2):
        if 0 <= x < pix.width and 0 <= y < pix.height:
            c = pix.pixel(x, y)
            r, g, b = c[0], c[1], c[2]
            # Look for white center (number text) - near white but not pure
            if 230 < r < 255 and 230 < g < 255 and 230 < b < 255:
                # Check if surrounded by blue ring
                # Check pixel at (x+15, y) - should be blue
                if x+15 < pix.width:
                    c2 = pix.pixel(x+15, y)
                    if 100 < c2[0] < 180 and 130 < c2[1] < 200 and 180 < c2[2] < 240:
                        candidates.append((x, y, r, g, b))

print(f'Found {len(candidates)} candidates')

# If too many, try a more specific approach: look for the white text "2" 
# The number "2" is a specific shape. Let's instead look at known Punto positions
# and interpolate.

# For each known Punto, calculate the distance between SVG coord and center of white area
# Punto 1: center of white area should be near (3588, 2064)
# From the sample, the white area at Punto 1 is centered around (3588, 2064)
# White pixels at Punto 1 were at offsets (-5,-5) to (+5,+5), so center ~ (3588, 2064)
# SVG center: (896.65, 515.69) * 4 = (3586.6, 2062.8)
# Offset: ~(1.4, 1.2) = negligible

# For blue circles, let me scan more broadly on the full map
# The map's numbered points are scattered throughout. Let me find ALL colored circles
# by scanning for colored ring patterns.

# First, let's characterize Punto 1's red:
# Red ring: RGB(~237,~126,~128)
# White center: RGB(~251,~233,~233)

# For a blue circle (Punto 2), look for:
# Blue ring: RGB(~130,~160,~210)
# White center: RGB(~251,~233,~233)

# Let me scan the entire map at lower resolution first
print('\nFull map scan for blue circles...')
blue_candidates = []
for y in range(0, pix.height, 4):
    for x in range(0, pix.width, 4):
        c = pix.pixel(x, y)
        r, g, b = c[0], c[1], c[2]
        # Blue pixel: blue component significantly higher than red/green
        if b > 180 and b - r > 40 and b - g > 20:
            # Check if there's a nearby white pixel (the number)
            for dy in (-16, -8, 0, 8, 16):
                for dx in (-16, -8, 0, 8, 16):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < pix.width and 0 <= ny < pix.height:
                        nc = pix.pixel(nx, ny)
                        if nc[0] > 235 and nc[1] > 225 and nc[2] > 225:
                            blue_candidates.append(((x + nx)//2, (y + ny)//2))

# Remove duplicates and report
seen = set()
for x, y in blue_candidates:
    key = (x // 20, y // 20)
    if key not in seen:
        seen.add(key)
        svg_x = x / 4.0
        svg_y = y / 4.0
        # Check if this is near any known Punto
        is_known = False
        known_puntos = [(896.65, 515.69), (1142.64, 346.1), (1492, 240.96), 
                        (1316.02, 210.42), (1271.75, 218.81), (1227.48, 224.13),
                        (983.18, 268.27), (860.59, 359.51), (822.62, 310.77), 
                        (873.32, 207.56), (301.01, 637.55), (230.67, 533.45), 
                        (228.29, 617.68), (707.8, 447.64)]  # Punto 12 approx
        for kx, ky in known_puntos:
            if abs(svg_x - kx) < 20 and abs(svg_y - ky) < 20:
                is_known = True
                break
        if not is_known:
            print(f'  Unknown blue circle at SVG ({svg_x:.1f}, {svg_y:.1f}) - pixel ({x},{y})')

doc.close()
print('Done')
