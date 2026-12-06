# DAYOFF Noronha Edition · pipeline de imagens da rota /noronha
# uso: python3 tools/build_noronha_media.py
# Lê os masters aprovados em DAYOFF_NORONHA/02_ASSETS (nunca altera) e escreve
# WebP em public/media/noronha/img: {id}.webp (2000 px) e {id}_m.webp (1000 px).
import glob, os, re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
ROOT = os.path.abspath(APP + '/../..')
SRC = ROOT + '/DAYOFF_NORONHA/02_ASSETS'
OUT = APP + '/public/media/noronha/img'

def main():
    os.makedirs(OUT, exist_ok=True)
    files = sorted(glob.glob(SRC + '/*/NR_N*_APROVADO.png'))
    if not files:
        raise SystemExit('nenhum master aprovado encontrado em ' + SRC)
    for f in files:
        m = re.search(r'NR_(N\d\d)_', os.path.basename(f))
        nid = m.group(1).lower()
        im = Image.open(f).convert('RGB')
        for suffix, size, q in (('', 2000, 80), ('_m', 1000, 78)):
            c = im.copy()
            c.thumbnail((size, size), Image.LANCZOS)
            out = f'{OUT}/{nid}{suffix}.webp'
            c.save(out, 'WEBP', quality=q, method=6)
        print(nid, im.size, round(os.path.getsize(f'{OUT}/{nid}.webp') / 1e3), 'KB')

if __name__ == '__main__':
    main()
