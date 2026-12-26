#!/usr/bin/env python3
"""Regenerate local contact & share QR codes when public config changes.
Requires reportlab and Pillow; no network calls. Deploy committed PNGs and vCard.
"""
from pathlib import Path
import re
from PIL import Image, ImageDraw
from reportlab.graphics.barcode import qrencoder
root=Path(__file__).resolve().parents[1]
config=(root/'includes/config.php').read_text(encoding='utf-8')
def value(key):
    return re.search(r"define\('"+key+r"', '([^']+)'\);",config).group(1)
email=value('EDU_TOOLS_CONTACT_EMAIL')
url=value('EDU_TOOLS_PUBLIC_URL')
name=value('EDU_TOOLS_AUTHOR')
vcard='\r\n'.join(['BEGIN:VCARD','VERSION:3.0','N:Μαγιολαδίτης;Μάριος;;;','FN:'+name,'EMAIL;TYPE=INTERNET:'+email,'URL:'+url,'END:VCARD',''])
(root/'assets/contact-marios.vcf').write_bytes(vcard.encode('utf-8'))
def qr(text,file):
    code=qrencoder.QRCode(None,qrencoder.QRErrorCorrectLevel.M)
    if not text.isascii():
        code.addData(qrencoder.QRECI(26))  # UTF-8 for the Greek name
    code.addData(qrencoder.QR8bitByte(text.encode('utf-8')))
    code.make()
    n=code.getModuleCount();scale=8;quiet=4
    image=Image.new('RGB',((n+quiet*2)*scale,)*2,'white')
    d=ImageDraw.Draw(image)
    for r in range(n):
        for c in range(n):
            if code.isDark(r,c):
                x=(c+quiet)*scale;y=(r+quiet)*scale
                d.rectangle((x,y,x+scale-1,y+scale-1),fill='#18202b')
    image.save(root/'assets/icons'/file,optimize=True)
qr(vcard,'contact-vcard-qr.png');qr(url,'toolbox-share-qr.png')
print('Generated vCard and two QR codes.')
