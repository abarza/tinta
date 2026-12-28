from PIL import Image
import fitz
for f in ['out.png','out.tif','out.psd']:
 im=Image.open(f);im.load();print(f,im.size,im.info.keys())
a=Image.open('out.png')
assert a.tobytes()==Image.open('out.tif').tobytes()
p=fitz.open('out.pdf')
print(p[0].rect)
assert fitz.Pixmap(p,p[0].get_images()[0][0]).samples==a.tobytes()
import struct
buf=open('film.psd','rb').read()
channels,h,w=struct.unpack_from('>HII',buf,12)
assert (w,h)==a.size and channels==7
offset=26
for _ in range(3):
 offset+=4+struct.unpack_from('>I',buf,offset)[0]
assert buf[offset:offset+2]==bytes(2)
start=offset+2+3*w*h
assert buf[start:start+w*h]==a.tobytes()
assert Image.open('film.psd').size==a.size
print('OK · PSD, PNG, TIFF, PDF')
