import fitz, os, sys

doc = fitz.open(os.path.expanduser('~/Downloads/Mapa interactivo pdf.pdf'))
page = doc[0]

# Find images via get_images
images = page.get_images(full=True)
print('Images found:', len(images))
for img in images:
    xref = img[0]
    print('xref=%d, w=%d, h=%d' % (xref, img[2], img[3]))
    pix = fitz.Pixmap(doc, xref)
    print('Pixmap: %d x %d, n=%d' % (pix.width, pix.height, pix.n))

    # Check colors around Punto 1 (897, 516) in page coords
    # The image might not fill the full page - need to check its placement
    # First find where this image is placed on the page
    page_blocks = page.get_text('dict')['blocks']
    for b in page_blocks:
        if b['type'] == 1 and b.get('xref') == xref:
            bbox = b['bbox']
            print('Image placed at bbox:', bbox)
            page_w = bbox[2] - bbox[0]
            page_h = bbox[3] - bbox[1]
            scale_x = pix.width / page_w
            scale_y = pix.height / page_h
            print('Scale: %.4f x %.4f' % (scale_x, scale_y))

            # Check Punto 1 area
            px1 = int(897 * scale_x)
            py1 = int(516 * scale_y)
            print('Punto 1 pixel: (%d, %d)' % (px1, py1))
            if 0 <= px1 < pix.width and 0 <= py1 < pix.height:
                c = pix.pixel(px1, py1)
                print('  Center: RGB(%d,%d,%d)' % (c[0], c[1], c[2]))

            # Check Punto 2 area (interpolated)
            px2 = int(1020 * scale_x)
            py2 = int(431 * scale_y)
            print('Punto 2 pixel (interpolated): (%d, %d)' % (px2, py2))
            if 0 <= px2 < pix.width and 0 <= py2 < pix.height:
                c = pix.pixel(px2, py2)
                print('  Center: RGB(%d,%d,%d)' % (c[0], c[1], c[2]))

            # Check Punto 12 area (from PDF text)
            px12 = int(713 * scale_x)
            py12 = int(438 * scale_y)
            print('Punto 12 pixel (PDF text): (%d, %d)' % (px12, py12))
            if 0 <= px12 < pix.width and 0 <= py12 < pix.height:
                c = pix.pixel(px12, py12)
                print('  Center: RGB(%d,%d,%d)' % (c[0], c[1], c[2]))

doc.close()
print('Done')
