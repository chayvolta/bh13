from PIL import Image
import math

img = Image.open(r"D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png")
arr = list(img.getdata())
w, h = img.size
print(f"Image size: {w}x{h}")

# Get pixel function
def get_pixel(x, y):
    if 0 <= x < w and 0 <= y < h:
        return arr[y * w + x]
    return (0, 0, 0)

# Known Puntos in SVG coords (to check against)
p1_svg = (896.65, 515.69)
p3_svg = (1140.02, 346.09)
p12_svg = (712.74, 438.22)  # Confirmed Punto 12

# Convert to PNG coords
def to_png(svg):
    return (int(svg[0]*2), int(svg[1]*2))

def to_svg(png):
    return (png[0]/2, png[1]/2)

p1_p, p3_p = to_png(p1_svg), to_png(p3_svg)
print(f"P1: PNG {p1_p}")
print(f"P3: PNG {p3_p}")

# Let me look for the route line using a simpler approach.
# The route line seems to be a red-ish line on the map.
# Let me scan perpendicular to the P1->P3 direction at several points
# and find where the red line crosses.

# Direction from P1 to P3
dx = p3_p[0] - p1_p[0]
dy = p3_p[1] - p1_p[1]
length = math.sqrt(dx*dx + dy*dy)
# Perpendicular direction (normalized)
px = -dy / length
py = dx / length

print(f"\nScanning perpendicular to route direction at 20 points along P1->P3:")
for i in range(21):
    t = i / 20
    cx = p1_p[0] + t * dx
    cy = p1_p[1] + t * dy
    
    # Scan perpendicular at this point
    found_route = False
    for s in range(-100, 101, 1):
        sx = int(cx + px * s)
        sy = int(cy + py * s)
        if 0 <= sx < w and 0 <= sy < h:
            r, g, b = get_pixel(sx, sy)
            # Route line: bright red (R>200, G<80, B<80) or similar
            if r > 180 and g < 100 and b < 100 and (r - g) > 80:
                if not found_route:
                    svg_pt = to_svg((sx, sy))
                    print(f"  t={t:.2f}: Route at SVG({svg_pt[0]:.2f}, {svg_pt[1]:.2f}) RGB({r},{g},{b}) offset={s}")
                    found_route = True

# Also check Punto 12 to validate detection method
print(f"\n--- Validating at Punto 12 ---")
p12_p = to_png(p12_svg)
print(f"P12: PNG {p12_p}")
r, g, b = get_pixel(p12_p[0], p12_p[1])
print(f"P12 center RGB: ({r},{g},{b})")
# Check ring
for angle in range(0, 360, 30):
    rad = math.radians(angle)
    for radius in [15, 20, 25]:
        cx = p12_p[0] + int(radius * math.cos(rad))
        cy = p12_p[1] + int(radius * math.sin(rad))
        if 0 <= cx < w and 0 <= cy < h:
            r, g, b = get_pixel(cx, cy)
            print(f"  P12 offset r={radius} angle={angle}: RGB({r},{g},{b})")

# Now let me look for blue circular features (the numbered circles)
# Original numbered circles seem to be blue rings (R~60, G~130, B~210) with white centers
print(f"\n--- Looking for numbered circles (blue rings) ---")
# Scan area between P1 and P3
x_min = min(p1_p[0], p3_p[0]) - 200
x_max = max(p1_p[0], p3_p[0]) + 200
y_min = min(p1_p[1], p3_p[1]) - 200
y_max = max(p1_p[1], p3_p[1]) + 200

print(f"Scanning region: ({x_min},{y_min}) to ({x_max},{y_max})")
# Scan every 5 pixels for blue features
blue_features = []
for y in range(y_min, y_max, 5):
    for x in range(x_min, x_max, 5):
        r, g, b = get_pixel(x, y)
        # Blue pixel criteria
        if b > 150 and r < 120 and g < 180 and b - r > 60:
            # Found a blue-ish pixel, check if there's a white center nearby
            for wy in range(-20, 21, 5):
                for wx in range(-20, 21, 5):
                    nx, ny = x+wx, y+wy
                    if 0 <= nx < w and 0 <= ny < h:
                        nr, ng, nb = get_pixel(nx, ny)
                        if nr > 200 and ng > 200 and nb > 200:
                            svg_pt = to_svg((nx, ny))
                            blue_features.append(svg_pt)
                            break
                else:
                    continue
                break

# Deduplicate features
unique_features = []
for f in blue_features:
    is_dup = False
    for uf in unique_features:
        if abs(f[0]-uf[0]) < 30 and abs(f[1]-uf[1]) < 30:
            is_dup = True
            break
    if not is_dup:
        unique_features.append(f)
        print(f"  Blue circle feature at SVG({f[0]:.2f}, {f[1]:.2f})")

print(f"\nFound {len(unique_features)} unique blue features")

# Also look for the text labels near each point
# The text label "2" should be near the circle
# Let me dump all non-white, non-brown text-like pixels in a region
# Actually, let me check what the route path SVG looks like more carefully
print("\nDone")
