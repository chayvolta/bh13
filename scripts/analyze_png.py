import fitz, os

doc = fitz.open(os.path.expanduser('~/Downloads/Mapa interactivo pdf.pdf'))
page = doc[0]

# Render the page at high resolution (4x for detail)
mat = fitz.Matrix(4.0, 4.0)
pix = page.get_pixmap(matrix=mat)
print('Rendered size: %d x %d' % (pix.width, pix.height))

# Save for reference
output_path = os.path.expanduser('~/Downloads/mapa_4x.png')
pix.save(output_path)
print('Saved to', output_path)

# Now we can examine pixels at double resolution
# The rendered image is 4x = 6804 x 4536
# SVG coords map as: pixel_x = svg_x * 4, pixel_y = svg_y * 4

# Check Punto 1 area (897, 516) -> pixel (3588, 2064)
px1, py1 = int(897 * 4), int(516 * 4)
print('\nPunto 1 at pixel (%d, %d)' % (px1, py1))
for dy in (-15, -10, -5, 0, 5, 10, 15):
    for dx in (-15, -10, -5, 0, 5, 10, 15):
        cx, cy = px1 + dx, py1 + dy
        if 0 <= cx < pix.width and 0 <= cy < pix.height:
            c = pix.pixel(cx, cy)
            print('  (%+d,%+d): RGB(%d,%d,%d)' % (dx, dy, c[0], c[1], c[2]))

# Now sample Punto 12 at my current value (841, 335) vs PDF value (713, 438)
print('\nPunto 12 CURRENT (841,335) at pixel (%d, %d)' % (int(841*4), int(335*4)))
for dy in (-10, 0, 10):
    for dx in (-10, 0, 10):
        cx, cy = int(841*4) + dx, int(335*4) + dy
        if 0 <= cx < pix.width and 0 <= cy < pix.height:
            c = pix.pixel(cx, cy)
            print('  (%+d,%+d): RGB(%d,%d,%d)' % (dx, dy, c[0], c[1], c[2]))

print('\nPunto 12 PDF TEXT (713,438) at pixel (%d, %d)' % (int(713*4), int(438*4)))
for dy in (-10, 0, 10):
    for dx in (-10, 0, 10):
        cx, cy = int(713*4) + dx, int(438*4) + dy
        if 0 <= cx < pix.width and 0 <= cy < pix.height:
            c = pix.pixel(cx, cy)
            print('  (%+d,%+d): RGB(%d,%d,%d)' % (dx, dy, c[0], c[1], c[2]))

# Check around Punto 2 interpolated (1020, 431)
print('\nPunto 2 (interpolated: 1020,431) at pixel (%d, %d)' % (int(1020*4), int(431*4)))
for dy in (-20, -15, -10, -5, 0, 5, 10, 15, 20):
    for dx in (-20, -15, -10, -5, 0, 5, 10, 15, 20):
        cx, cy = int(1020*4) + dx, int(431*4) + dy
        if 0 <= cx < pix.width and 0 <= cy < pix.height:
            c = pix.pixel(cx, cy)
            r, g, b = c[0], c[1], c[2]
            if not (230 < r < 256 and 230 < g < 256 and 230 < b < 256):
                print('  (%+d,%+d): RGB(%d,%d,%d)' % (dx, dy, r, g, b))

doc.close()
