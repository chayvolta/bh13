import fitz, os

f = os.path.expanduser('~/Downloads/mapa interactivo 15.pdf')
doc = fitz.open(f)
page = doc[0]

print(f'Page size: {page.rect.width:.2f} x {page.rect.height:.2f}')

blocks = page.get_text('dict')['blocks']
print(f'Blocks: {len(blocks)}')

text_spans = []
for b in blocks:
    if b['type'] == 1:
        print(f'Image: bbox={b["bbox"]}')
    elif b['type'] == 0:
        for l in b['lines']:
            for s in l['spans']:
                t = s['text'].strip()
                if t and not t.isspace():
                    text_spans.append((s['bbox'][0], s['bbox'][1], t, s['font'], s['size']))

print(f'\nText spans: {len(text_spans)}')
# Look for numbers 1-15
numbers = []
for x, y, t, font, size in text_spans:
    try:
        n = int(t)
        if 1 <= n <= 15:
            numbers.append((n, x, y, t, font, size))
    except:
        # Check for multi-char numbers
        t_clean = t.strip()
        if t_clean.isdigit() and 1 <= int(t_clean) <= 15:
            numbers.append((int(t_clean), x, y, t_clean, font, size))

numbers.sort()
print(f'Puntos found: {len(numbers)}')
for num, x, y, t, font, size in numbers:
    print(f'  {num}: ({x:.2f}, {y:.2f}) font={font} size={size}')

# Also print ALL text to see what else is in there
print('\nAll text content:')
for x, y, t, font, size in sorted(text_spans, key=lambda s: (s[1], s[0])):
    print(f'  ({x:.1f}, {y:.1f}): [{t}] (font={font}, size={size})')

doc.close()
