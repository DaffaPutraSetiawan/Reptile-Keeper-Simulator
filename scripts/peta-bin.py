#!/usr/bin/env python3
"""v95 (web): salinan peta sisik yang kebal kompresi browser hemat data (Opera Mini, dll.).
peta.webp menyimpan ANGKA (posisi sisik, 16 bit di kanal R & G), jadi rusak kalau dikompres ulang jadi gambar lossy.
Skrip ini membuat assets/<spesies>/peta.bin (4 byte 'MLP1' + isi peta.webp yang sama, supaya tidak dikenali sebagai gambar) dan mencetak
PETA_CEK untuk gecko-foto.js: 40 titik contoh [indeks piksel, R*256+G]. Jalankan ulang setiap kali peta.webp berubah."""
from PIL import Image
import json,random
out={}
for sp in ['ball','gecko','corn','bearded']:
    b=open(f'assets/{sp}/peta.webp','rb').read();open(f'assets/{sp}/peta.bin','wb').write(b'MLP1'+b)
    im=Image.open(f'assets/{sp}/peta.webp').convert('RGB');p=im.tobytes();n=im.width*im.height;r=random.Random(95)
    isi=[i for i in range(n) if p[i*3] and 8<p[i*3+1]<247]
    out[f'assets/{sp}/peta.webp']=[x for i in sorted(r.sample(isi,40)) for x in (i,p[i*3]*256+p[i*3+1])]
print('const PETA_CEK='+json.dumps(out,separators=(',',':'))+';')
