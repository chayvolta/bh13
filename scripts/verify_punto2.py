import fitz, os, math

doc = fitz.open(os.path.expanduser('~/Downloads/Mapa interactivo pdf.pdf'))
page = doc[0]
mat = fitz.Matrix(4.0, 4.0)
pix = page.get_pixmap(matrix=mat)

# Verify candidate Punto 2 at (1030, 360)
cx, cy = 1030 * 4, 360 * 4
print(f'Punto 2 candidate ({1030:.1f}, {360:.1f}) -> pixel ({cx}, {cy})')

# Sample in a grid to see the pattern
for dy in range(-40, 41, 5):
    for dx in range(-40, 41, 5):
        x, y = int(cx + dx), int(cy + dy)
        if 0 <= x < pix.width and 0 <= y < pix.height:
            c = pix.pixel(x, y)
            print(f'  ({dx:+d},{dy:+d}): RGB({c[0]:3d},{c[1]:3d},{c[2]:3d})', end='')
            r, g, b = c[0], c[1], c[2]
            # Mark blue-ish
            if b > r + 30 and b > g + 10:
                print(' <- BLUE', end='')
            # Mark white-ish 
            if r > 240 and g > 230 and b > 220:
                print(' <- WHITE', end='')
            print()

# Also check what the original interpolated position (1020, 431) looks like 
print(f'\nOriginal interpolated ({1020:.1f}, {431:.1f}) -> pixel ({1020*4}, {431*4})')
cx2, cy2 = 1020 * 4, 431 * 4
for dy in range(-15, 16, 5):
    for dx in range(-15, 16, 5):
        x, y = int(cx2 + dx), int(cy2 + dy)
        if 0 <= x < pix.width and 0 <= y < pix.height:
            c = pix.pixel(x, y)
            print(f'  ({dx:+d},{dy:+d}): RGB({c[0]:3d},{c[1]:3d},{c[2]:3d})')

# Compare with Punto 1 pattern at (897, 516)
print(f'\nPunto 1 reference ({897:.1f}, {516:.1f}) -> pixel ({897*4}, {516*4})')
cx3, cy3 = 897 * 4, 516 * 4
for dy in range(-40, 41, 10):
    for dx in range(-40, 41, 10):
        x, y = int(cx3 + dx), int(cy3 + dy)
        if 0 <= x < pix.width and 0 <= y < pix.height:
            c = pix.pixel(x, y)
            print(f'  ({dx:+d},{dy:+d}): RGB({c[0]:3d},{c[1]:3d},{c[2]:3d})')

doc.close()
