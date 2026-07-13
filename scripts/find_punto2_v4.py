from PIL import Image
import math

img = Image.open(r"D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png")
w, h = img.size
px = img.load()

def to_png(x, y):
    return (int(x*2), int(y*2))

def get_pixel(x, y):
    if 0 <= x < w and 0 <= y < h:
        return px[x, y]
    return (0, 0, 0)

# Now I know the ring colors vary. Let me check the ring color at each Punto
# to build a better understanding:
known_puntos = {
    1: (896.65, 515.69),
    3: (1140.02, 346.09),
    4: (1488.08, 240.95),
    5: (1313.37, 210.41),
    6: (1268.54, 218.81),
    7: (1224.52, 224.12),
    8: (979.64, 268.27),
    9: (857.34, 359.51),
    10: (813.85, 310.77),
    11: (868.35, 207.55),
    12: (712.74, 438.22),
    13: (293.42, 637.55),
    14: (221.75, 533.44),
    15: (220.67, 618.03),
}

print("Ring colors at known Puntos:")
for pid, (sx, sy) in sorted(known_puntos.items()):
    pg = to_png(sx, sy)
    cx, cy = pg
    # Check ring at radius ~18px at different angles
    ring_colors = []
    for angle in range(0, 360, 30):
        rad = math.radians(angle)
        nx = cx + int(18 * math.cos(rad))
        ny = cy + int(18 * math.sin(rad))
        if 0 <= nx < w and 0 <= ny < h:
            ring_colors.append(get_pixel(nx, ny))
    # Average ring color
    avg_r = sum(c[0] for c in ring_colors) // len(ring_colors)
    avg_g = sum(c[1] for c in ring_colors) // len(ring_colors)
    avg_b = sum(c[2] for c in ring_colors) // len(ring_colors)
    
    # Center color
    center_rgb = get_pixel(cx, cy)
    print(f"  P{pid}: ring avg=({avg_r},{avg_g},{avg_b}) center=({center_rgb[0]},{center_rgb[1]},{center_rgb[2]})")

# Now scan specifically between P1 and P3 for ANY colored ring around a white center
# P1: (896.65, 515.69)
# P3: (1140.02, 346.09)
p1_p = to_png(*known_puntos[1])
p3_p = to_png(*known_puntos[3])

roi = (
    p1_p[0] - 200,
    min(p1_p[1], p3_p[1]) - 200,
    max(p1_p[0], p3_p[0]) + 200,
    max(p1_p[1], p3_p[1]) + 200
)
print(f"\nScanning region ({roi[0]},{roi[1]}) to ({roi[2]},{roi[3]})")

# Look for white/cream centers (RGB all > 200)
# surrounded by colored rings at 15-25px distance
found = []
for y in range(roi[1], roi[3], 2):
    for x in range(roi[0], roi[2], 2):
        r, g, b = get_pixel(x, y)
        # White/cream center pixel (various shades)
        if r > 220 and g > 210 and b > 200:
            # Look for a colored ring around this center
            # Check multiple radii at multiple angles
            has_ring = False
            ring_count = 0
            for radius in [14, 16, 18, 20, 22]:
                for angle in range(0, 360, 15):
                    rad = math.radians(angle)
                    nx = x + int(radius * math.cos(rad))
                    ny = y + int(radius * math.sin(rad))
                    if 0 <= nx < w and 0 <= ny < h:
                        nr, ng, nb = get_pixel(nx, ny)
                        # Check various ring patterns:
                        # Type 1 (P12): Orange - R>200, G<120, B<80
                        # Type 2 (P1): Pink - R>200, 100<G<150, 100<B<150
                        # Type 3 (P3): Dark red - 150<R<200, G<60, B<40
                        is_ring = False
                        if nr > 190 and ng < 140 and nb < 140:  # red-ish ring
                            is_ring = True
                        if nr > 150 and ng < 80 and nb < 60:  # dark red ring
                            is_ring = True
                        if nr > 180 and ng < 120 and nb > 100:  # pink ring
                            is_ring = True
                        if is_ring:
                            ring_count += 1
            
            if ring_count >= 4:  # Multiple ring pixels detected around this center
                svg_pt = (x/2, y/2)
                is_dup = False
                for fx, fy in found:
                    if abs(fx - svg_pt[0]) < 20 and abs(fy - svg_pt[1]) < 20:
                        is_dup = True
                        break
                if not is_dup:
                    found.append(svg_pt)
                    print(f"  Circle center at SVG({svg_pt[0]:.2f}, {svg_pt[1]:.2f}) "
                          f"PNG({x},{y}) rings={ring_count}")

print(f"\nTotal: {len(found)} circles found")
for i, (fx, fy) in enumerate(found):
    print(f"  [{i+1}] SVG({fx:.2f}, {fy:.2f})")

print("\nDone")
