"""Encode the published game URL locally. No third-party scan redirect."""
from ctypes import CDLL, Structure, POINTER, c_int, c_ubyte, c_void_p, c_char_p
from pathlib import Path
import re, sys

url = (sys.argv[1] if len(sys.argv)>1 else 'https://tuhachiz.github.io/phonglinh/mobile/').encode('ascii')
class QR(Structure):
    _fields_ = [('version', c_int), ('width', c_int), ('data', POINTER(c_ubyte))]

qr = CDLL('libqrencode.so.4')
qr.QRcode_encodeString8bit.restype = POINTER(QR)
code = qr.QRcode_encodeString8bit(url, 0, 1).contents
w = code.width
side = w + 8
cells = ''.join(f'M{x+4} {y+4}h1v1h-1z' for y in range(w) for x in range(w) if code.data[y*w+x] & 1)
svg = Path('docs/play.svg')
svg.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{side*8}" height="{side*8}" viewBox="0 0 {side} {side}" shape-rendering="crispEdges"><rect width="{side}" height="{side}" fill="white"/><path fill="#101934" d="{cells}"/></svg>\n')

# Decode the generated file at the actual display size, quiet zone included.
zbar = CDLL('libzbar.so.0')
zbar.zbar_image_scanner_create.restype = zbar.zbar_image_create.restype = zbar.zbar_image_first_symbol.restype = c_void_p
zbar.zbar_symbol_get_data.restype = c_char_p
scanner = c_void_p(zbar.zbar_image_scanner_create())
modules = {(int(x),int(y)) for x,y in re.findall(r'M([0-9]+) ([0-9]+)h1v1h-1z',svg.read_text())}
for n in [123,135,270]:
    coords = [int((i+0.5)*side/n) for i in range(n)]
    pixels = bytes(20 if (x,y) in modules else 255 for y in coords for x in coords)
    assert len(pixels)==n*n
    image = c_void_p(zbar.zbar_image_create())
    zbar.zbar_image_set_format(image,int.from_bytes(b'Y800','little'))
    zbar.zbar_image_set_size(image,n,n)
    zbar.zbar_image_set_data(image,pixels,len(pixels),None)
    assert zbar.zbar_scan_image(scanner,image)>0
    symbol = c_void_p(zbar.zbar_image_first_symbol(image))
    assert zbar.zbar_symbol_get_data(symbol)==url
    print('QR validated at',n,'pixels,',side,'modules.',url.decode())
    zbar.zbar_image_destroy(image)
zbar.zbar_image_scanner_destroy(scanner)
