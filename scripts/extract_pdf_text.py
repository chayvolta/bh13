# Extract text from the original PDF to find all 15 point labels
import subprocess
import json

pdf_path = r"C:\Users\asfigueroa\Downloads\mapa interactivo 15.pdf"

# Try pdftotext if available
try:
    result = subprocess.run(
        ["pdftotext", pdf_path, "-", "-layout"], 
        capture_output=True, text=True, timeout=30
    )
    lines = result.stdout.split('\n')
    # Find all lines that contain numbers 1-15 or point names
    point_numbers = set(str(i) for i in range(1, 16))
    for line in lines:
        line = line.strip()
        if line and any(c.isdigit() for c in line):
            print(repr(line))
except FileNotFoundError:
    print("pdftotext not available")

# Try using pdfminer
try:
    from pdfminer.high_level import extract_pages
    from pdfminer.layout import LTTextBoxHorizontal, LTChar, LTTextLine
    
    print("\n--- PDFMiner extraction ---")
    for page_layout in extract_pages(pdf_path):
        for element in page_layout:
            if hasattr(element, 'get_text'):
                text = element.get_text().strip()
                if text and any(c.isdigit() for c in text):
                    if hasattr(element, 'bbox'):
                        print(f"  Text: {repr(text)} at bbox={element.bbox}")
except ImportError:
    print("pdfminer not available")
    
# Try PyMuPDF (fitz)
try:
    import fitz
    doc = fitz.open(pdf_path)
    for page_num in range(len(doc)):
        page = doc[page_num]
        # Get all text blocks
        blocks = page.get_text("dict")["blocks"]
        for block in blocks:
            if "lines" in block:
                for line in block["lines"]:
                    text = ""
                    for span in line["spans"]:
                        text += span["text"]
                    if text.strip() and any(c.isdigit() for c in text):
                        # Get position from first span
                        span = line["spans"][0]
                        x, y = span["origin"]
                        print(f"  Text: {repr(text.strip())} at ({x:.2f}, {y:.2f}) font={span['font']} size={span['size']}")
except ImportError:
    print("PyMuPDF not available")
    
print("\nDone")
