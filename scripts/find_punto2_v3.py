from PIL import Image
import math

img = Image.open(r"D:\Desarrollos\Tianguis1\public\assets\mapa_acapulco_interactivo.png")
w, h = img.size
px = img.load()

def get_pixel(x, y):
    if 0 <= x < w and 0 <= y < h:
        return px[x, y]
    return (0, 0, 0)

# Known numbered circle characteristics (from P12 analysis):
# - Center: white (R~251, G~233, B~233)  - slightly pinkish white
# - Ring: orange (R~233, G~87, B~45) at radius ~15-25px
# - The center has a number printed in dark

# Let me scan the area between P1 and P3 in SVG coords
# P1: (896.65, 515.69)
# P3: (1140.02, 346.09)
# Scale to PNG (2x)

p1_svg = (896.65, 515.69)
p3_svg = (1140.02, 346.09)

def to_png(x, y):
    return (int(x*2), int(y*2))

p1_p = to_png(*p1_svg)
p3_p = to_png(*p3_svg)

# Region: expanded to cover from south of P1 to north of P3, 
# and from west of route start to east of P3
roi = (
    min(p1_p[0], p3_p[0]) - 300,  # x1
    min(p1_p[1], p3_p[1]) - 300,  # y1
    max(p1_p[0], p3_p[0]) + 300,  # x2
    max(p1_p[1], p3_p[1]) + 100   # y2
)

print(f"Scanning region PNG({roi[0]},{roi[1]}) to ({roi[2]},{roi[3]})")

# To look for the orange rings, I'll check each pixel as a potential ring pixel
# and check if it has the right color and has a white center nearby

found_circles = []

# Scan at 2-pixel intervals
for y in range(roi[1], roi[3], 3):
    for x in range(roi[0], roi[2], 3):
        r, g, b = get_pixel(x, y)
        
        # Check if this is an orange ring pixel (R>200, G<120, B<80)
        if r > 200 and g < 120 and b < 80 and r - g > 80 and r - b > 100:
            # Potential ring pixel found. Look for a white center nearby.
            # The ring should be around a white center with radius ~15-25px
            # Try to find the center by looking for white pixels within 25px
            
            for dy in range(-25, 26, 2):
                for dx in range(-25, 26, 2):
                    dist = math.sqrt(dx*dx + dy*dy)
                    if dist < 12 or dist > 28:
                        continue
                    
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h:
                        nr, ng, nb = get_pixel(nx, ny)
                        if nr > 240 and ng > 220 and nb > 220:
                            # Found a white center! This is likely a numbered circle
                            center_svg = (nx/2, ny/2)
                            
                            # Check if we already found this one
                            is_dup = False
                            for fc in found_circles:
                                if abs(fc[0] - center_svg[0]) < 20 and abs(fc[1] - center_svg[1]) < 20:
                                    is_dup = True
                                    break
                            
                            if not is_dup:
                                found_circles.append(center_svg)
                                print(f"  FOUND circle at SVG({center_svg[0]:.2f}, {center_svg[1]:.2f}) "
                                      f"PNG({nx},{ny}) ring=orange")
                            break
                else:
                    continue
                break

print(f"\nTotal circles found: {len(found_circles)}")
for i, (cx, cy) in enumerate(found_circles):
    print(f"  Circle {i+1}: SVG({cx:.2f}, {cy:.2f})")

# Also try a more targeted scan - look specifically at the area along the route path
# The route starts at (946.3, 446.26) in SVG
# First bezier: (946.3,446.26) to (998.41,382.00) through (953.38,423.14) and (967.86,379.19)
# Let me sample some positions along this curve

print(f"\n--- Sampling along the route path ---")
# Parametric cubic bezier
def bezier_point(t, p0, p1, p2, p3):
    mt = 1 - t
    x = mt*mt*mt*p0[0] + 3*mt*mt*t*p1[0] + 3*mt*t*t*p2[0] + t*t*t*p3[0]
    y = mt*mt*mt*p0[1] + 3*mt*mt*t*p1[1] + 3*mt*t*t*p2[1] + t*t*t*p3[1]
    return (x, y)

# First bezier segment
p0 = (946.3, 446.26)
p1 = (953.38, 423.14)
p2 = (967.86, 379.19)
p3 = (998.41, 382.00)

print("First bezier segment:")
for i in range(21):
    t = i / 20
    pt = bezier_point(t, p0, p1, p2, p3)
    pg = to_png(*pt)
    r, g, b = get_pixel(pg[0], pg[1])
    marker = ""
    # Check if near an orange ring    
    for dy in range(-20, 21, 2):
        for dx in range(-20, 21, 2):
            dist = math.sqrt(dx*dx + dy*dy)
            if dist < 12 or dist > 26:
                continue
            nx, ny = pg[0]+dx, pg[1]+dy
            if 0 <= nx < w and 0 <= ny < h:
                nr, ng, nb = get_pixel(nx, ny)
                if nr > 200 and ng < 120 and nb < 80:
                    marker = " <-- HAS ORANGE RING"
                    break
        if marker:
            break
    print(f"  t={t:.2f}: SVG({pt[0]:.2f},{pt[1]:.2f}) RGB({r},{g},{b}){marker}")

# Also check all known Puntos to see their pattern
print(f"\n--- Checking known numbered circles ---")
known_puntos = [
    (896.65, 515.69, "P1"),
    (1140.02, 346.09, "P3"),
    (712.74, 438.22, "P12"),
]
for sx, sy, name in known_puntos:
    pg = to_png(sx, sy)
    r, g, b = get_pixel(pg[0], pg[1])
    print(f"  {name} center PNG({pg[0]},{pg[1]}): RGB({r},{g},{b})")
    # Check for ring
    for radius in [15, 20, 25]:
        for angle in [0, 90, 180, 270]:
            rad = math.radians(angle)
            nx = int(pg[0] + radius * math.cos(rad))
            ny = int(pg[1] + radius * math.sin(rad))
            if 0 <= nx < w and 0 <= ny < h:
                nr, ng, nb = get_pixel(nx, ny)
                print(f"    ring r={radius} a={angle}: RGB({nr},{ng},{nb})")

print(f"\nDone")
