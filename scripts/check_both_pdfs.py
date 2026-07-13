import fitz, os

files = [
    os.path.expanduser('~/Downloads/Mapa interactivo pdf.pdf'),
    os.path.expanduser('~/Downloads/Mapa interactivo SVG.pdf'),
]

for f in files:
    print(f'\n=== {os.path.basename(f)} ===')
    doc = fitz.open(f)
    page = doc[0]
    print(f'  Page size: {page.rect.width:.2f} x {page.rect.height:.2f}')
    blocks = page.get_text('dict')['blocks']
    print(f'  Blocks: {len(blocks)}')
    
    # Check for images vs text
    img_count = 0
    text_spans = []
    for b in blocks:
        if b['type'] == 1:
            img_count += 1
            print(f'  Image block: bbox={b["bbox"]}')
        elif b['type'] == 0:
            for l in b['lines']:
                for s in l['spans']:
                    t = s['text'].strip()
                    if t and not t.isspace():
                        text_spans.append((s['bbox'][0], s['bbox'][1], t, s['font']))
    
    print(f'  Images: {img_count}')
    print(f'  Text spans: {len(text_spans)}')
    
    # Find numbered points
    numbers = []
    for x, y, t, font in text_spans:
        if t.isdigit() and 1 <= int(t) <= 15:
            numbers.append((int(t), x, y, font))
        elif len(t) <= 3 and any(c.isdigit() for c in t):
            try:
                n = int(t)
                if 1 <= n <= 15:
                    numbers.append((n, x, y, font))
            except:
                pass
    
    numbers.sort()
    print(f'  Numbered points found: {[n[0] for n in numbers]}')
    for num, x, y, font in numbers:
        print(f'    {num}: ({x:.1f}, {y:.1f}) font={font}')
    
    doc.close()
