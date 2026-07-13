import subprocess, os

try:
    subprocess.run(['tesseract', '--version'], capture_output=True)
    print('tesseract available')
except:
    print('tesseract not available')

try:
    import pytesseract
    print('pytesseract available')
except:
    print('pytesseract not available')

try:
    import easyocr
    print('easyocr available')
except:
    print('easyocr not available')

try:
    import PIL
    print('PIL available')
except:
    print('PIL not available')
