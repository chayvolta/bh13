from PIL import Image
import math

img = Image.open(r"D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png")
w, h = img.size
px = img.load()

def get_pixel(x, y):
    if 0 <= x < w and 0 <= y < h:
        return px[x, y]
    return (0, 0, 0)

# Route path from SVG Linea_recorrido:
# Start: (946.3, 446.26) -> first bezier to (998.41, 382.00) -> second to (1232.34, 372.25) -> line to (1422.51, 363.21)
# All in SVG coords. Convert to PNG (2x)
def svg_to_png(x, y):
    return (int(x*2), int(y*2))

# The route starts at (946.3, 446.26) in SVG
route_start_svg = (946.3, 446.26)
route_start_png = svg_to_png(*route_start_svg)
print(f"Route start: SVG {route_start_svg} -> PNG {route_start_png}")

# Route between P1 and P3. The SVG path goes from (946.3, 446.26) 
# through two bezier curves.
# Let me approximate positions along the first bezier:
# Start: (946.3, 446.26)
# CP1: (953.38, 423.14)
# CP2: (967.86, 379.19)
# End: (998.41, 382.00)

# Let me look for Punto 2 near the route start area
# P1 is at (896.65, 515.69) -> PNG (1793, 1031)

# Let me scan an area around the route and look for things that look like
# numbered circles. The numbered circles in the PDF have orange/red rings (233,87,45)
# or BLUE rings that I couldn't find earlier.

# Actually, let me try to find the WHITE AREA where the number is written.
# The numbered circle has a white center where the number is printed.
# Let me look for white circles in the region between P1 and route start.

# Region of interest: between P1 and route start
roi_x1 = min(svg_to_png(896, 0)[0], svg_to_png(950, 0)[0]) - 50
roi_x2 = max(svg_to_png(1000, 0)[0], svg_to_png(1050, 0)[0]) + 50
roi_y1 = svg_to_png(0, 515)[1] - 150
roi_y2 = svg_to_png(0, 446)[1] + 50

print(f"\nROI: ({roi_x1},{roi_y1}) to ({roi_x2},{roi_y2})")

# Find white-ish circular areas
white_clusters = []
checked = set()

for y in range(roi_y1, roi_y2, 3):
    for x in range(roi_x1, roi_x2, 3):
        key = (x//10, y//10)
        if key in checked:
            continue
        checked.add(key)
        
        r, g, b = get_pixel(x, y)
        # White-ish pixel
        if r > 200 and g > 200 and b > 200:
            # Check if there's a colored ring around it
            # Look for orange or blue pixels at distance ~15-25px
            found_ring = False
            ring_color = None
            for dist in range(15, 30, 2):
                for angle in range(0, 360, 30):
                    rad = math.radians(angle)
                    nx = x + int(dist * math.cos(rad))
                    ny = y + int(dist * math.sin(rad))
                    if 0 <= nx < w and 0 <= ny < h:
                        nr, ng, nb = get_pixel(nx, ny)
                        # Orange ring (like P12): R~233, G~87, B~45
                        if nr > 200 and ng < 120 and nb < 80 and nr - ng > 80:
                            found_ring = True
                            ring_color = "orange"
                            break
                        # Blue ring: B>150, R<120, G<180
                        if nb > 150 and nr < 120 and ng < 180 and nb - nr > 60:
                            found_ring = True
                            ring_color = "blue"
                            break
                        # Red ring: R>200, G<100, B<100
                        if nr > 200 and ng < 100 and nb < 100 and nr - ng > 100:
                            found_ring = True
                            ring_color = "red"
                            break
                if found_ring:
                    break
            
            if found_ring:
                svg_x = x / 2
                svg_y = y / 2
                print(f"  Numbered circle candidate at SVG({svg_x:.2f}, {svg_y:.2f}) PNG({x},{y}) ring={ring_color}")

# Also specifically check around the route start point for any white circles
print(f"\n--- Dense scan around route start ---")
cx, cy = route_start_png
for dy in range(-80, 81, 2):
    for dx in range(-80, 81, 2):
        x, y = cx + dx, cy + dy
        if 0 <= x < w and 0 <= y < h:
            r, g, b = get_pixel(x, y)
            if r > 230 and g > 230 and b > 230:
                # Check ring pattern
                for dist in range(16, 26, 2):
                    for angle in range(0, 360, 45):
                        rad = math.radians(angle)
                        nx = x + int(dist * math.cos(rad))
                        ny = y + int(dist * math.sin(rad))
                        if 0 <= nx < w and 0 <= ny < h:
                            nr, ng, nb = get_pixel(nx, ny)
                            if nr > 200 and ng < 100 and nb < 100 and nr - ng > 100:
                                svg_x, svg_y = x/2, y/2
                                print(f"   White center at SVG({svg_x:.2f}, {svg_y:.2f}) with ring")
                                break
                    else:
                        continue
                    break

# Look at specific coordinates along the route between P1 (896.65, 515.69) and route start (946.3, 446.26)
print(f"\n--- Scan along route between P1 and path start ---")
# The route goes from P1 area northeast to route start
# Let me sample along a rough line from P1 toward the route start
p1_png = svg_to_png(896.65, 515.69)
rs_png = route_start_png

for t in range(0, 101, 5):
    t = t / 100
    x = int(p1_png[0] + t * (rs_png[0] - p1_png[0]))
    y = int(p1_png[1] + t * (rs_png[1] - p1_png[1]))
    r, g, b = get_pixel(x, y)
    svg_x, svg_y = x/2, y/2
    is_interesting = " <--" if (r > 200 or b > 150) else ""
    print(f"  t={t:.2f}: SVG({svg_x:.2f}, {svg_y:.2f}) RGB({r},{g},{b}){is_interesting}")

print(f"\nDone")
