import fitz
import os

doc = fitz.open(os.path.expanduser('~/Downloads/Mapa interactivo pdf.pdf'))
page = doc[0]

# Try to get text as blocks to see the structure
blocks = page.get_text('dict')['blocks']
print('Total blocks:', len(blocks))
for i, b in enumerate(blocks):
    if b['type'] == 0:  # text block
        for l in b['lines']:
            for s in l['spans']:
                t = s['text'].strip()
                if t and not t.isspace():
                    print('Block %d TEXT: bbox=%s, font=%s, text=[%s]' % (i, s['bbox'], s['font'], t))
    elif b['type'] == 1:  # image block
        print('Block %d IMAGE: bbox=%s, w=%d, h=%d' % (i, b['bbox'], b.get('width',0), b.get('height',0)))

# Also check for embedded files
print('\nEmbedded files:', doc.embfile_count())

# Check all xrefs for images
print('\nSearching for all content...')
page_content = page.get_text('text')
# Search for number 2 in raw text
print('\nRaw text (first 2000 chars):')
print(page_content[:2000])

doc.close()
