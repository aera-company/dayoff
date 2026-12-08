# DAYOFF Supply · Island Drop · pipeline das fotos de produto
# uso: python3 tools/build_island_drop_media.py
# Lê os PNGs originais do asset pack (nunca altera), faz um retoque local de
# remoção (selos ® e ™ não autorizados e alegações técnicas sem validação) e
# exporta WebP para public/media/supply/island ({sku}.webp até 1440 px e
# {sku}_m.webp 720 px). Os retocados em PNG vão para 05_RETOQUE_LOCAL do pack.
# Não reconstrói logotipo: o wordmark gerado continua lá até chegar o vetor oficial.
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
PACK = os.path.abspath(APP + '/../../DAYOFF_ISLAND_DROP_ASSET_PACK_V01')
SRC = PACK + '/01_ORIGINAIS/produtos'
RET = PACK + '/05_RETOQUE_LOCAL'
OUT = APP + '/public/media/supply/island'

# sku do site → pasta do pack, e as marcas a remover:
# (x0, y0, x1, y1, 'light'|'dark', limiar, dx, dy) · dx/dy = de onde vem a textura do tecido
JOBS = {
    # (x0, y0, x1, y1, tipo, limiar, dx, dy, área máxima do componente)
    'wild-tee':      ('01_wild-tee',      [(611, 207, 619, 218, 'box', 0, 0, 34, 0), (603, 543, 620, 564, 'dark', 30, 30, 0, 120)]),
    'ocean-skin':    ('02_ocean-skin',    [(607, 149, 614, 160, 'box', 0, 26, 0, 0), (645, 365, 660, 387, 'light', 30, 32, 0, 160)]),
    'island-shorts': ('03_island-shorts', []),
    'explorer-cap':  ('04_explorer-cap',  [(643, 579, 672, 610, 'dark', 35, 44, 6, 400)]),
    'deep-mask':     ('05_deep-mask',     [(652, 756, 784, 820, 'light', 12, 0, 0, 220)]),           # TEMPERED GLASS: só difusão (plástico liso)
    'wild-bag':      ('06_wild-bag',      [(624, 790, 648, 820, 'light', 30, 34, 0, 260)]),
    'island-bottle': ('07_island-bottle', [(674, 625, 694, 648, 'light', 30, 0, 30, 200),             # ™
                                           (346, 1002, 476, 1058, 'box', 0, 0, 72, 0)]),         # COLD 24H / HOT 12H
    'trail-kit':     ('08_trail-kit',     []),
    'island-towel':  ('09_ocean-towel',   [(279, 361, 301, 392, 'box', 0, 34, 0, 0)]),           # ™
}

def diffuse(a, known, iters=400):
    # começa pela cor média da borda conhecida (máscaras grandes não escurecem)
    start = a[known].mean(axis=0) if known.any() else np.zeros(3)
    out = np.where(known[..., None], a, start).astype(np.float32)
    for _ in range(iters):
        p = np.pad(out, ((1, 1), (1, 1), (0, 0)), mode='edge')
        avg = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4
        out = np.where(known[..., None], out, avg)
    return out

def blur(a, r):
    return np.stack([np.asarray(Image.fromarray(a[..., c].astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) for c in range(3)], -1)

def retouch(im, marks):
    """Tom pela difusão das bordas + textura transplantada do tecido vizinho, com borda suave."""
    arr = np.asarray(im.convert('RGB')).astype(np.float32)
    for (x0, y0, x1, y1, kind, t, dx, dy, amax) in marks:
        pad = 12
        X0, Y0, X1, Y1 = x0 - pad, y0 - pad, x1 + pad, y1 + pad
        win = arr[Y0:Y1, X0:X1].copy()
        src = arr[Y0 + dy:Y1 + dy, X0 + dx:X1 + dx].copy()
        wl = win.mean(axis=2); med = np.median(wl)
        sel = (wl - med > t) if kind == 'light' else (med - wl > t)
        # só os componentes pequenos com centro dentro da caixa: o símbolo sai, as letras do logotipo ficam
        lab, n = ndimage.label(sel)
        keep = np.zeros_like(sel)
        for i in range(1, n + 1):
            comp = lab == i
            area = int(comp.sum())
            cy, cx = ndimage.center_of_mass(comp)
            if area <= amax and x0 - X0 <= cx <= x1 - X0 and y0 - Y0 <= cy <= y1 - Y0:
                keep |= comp
        if kind == 'box':  # área inteira da caixa (texto com sombra sobre fundo liso)
            keep = np.zeros_like(sel); keep[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = True
        mask = np.asarray(Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3 if kind == 'box' else 5))) > 0
        if not mask.any():
            print('  sem marca detectada em', (x0, y0, x1, y1)); continue
        tone = diffuse(win, ~mask)
        tone = blur(tone, 2)
        grain = src - blur(src, 3) if (dx or dy) else 0
        patch = np.clip(tone + grain, 0, 255)
        alpha = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)[..., None] / 255
        arr[Y0:Y1, X0:X1] = win * (1 - alpha) + patch * alpha
        print(f'  {kind} {x0},{y0} → {int(mask.sum())} px')
    return Image.fromarray(arr.astype(np.uint8))

def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(RET, exist_ok=True)
    for sku, (folder, marks) in JOBS.items():
        print(sku)
        im = Image.open(f'{SRC}/{folder}/studio.png').convert('RGB')
        if marks:
            im = retouch(im, marks)
            im.save(f'{RET}/{folder}_studio_retoque.png')
        for suffix, size, q in (('', 1440, 82), ('_m', 720, 80)):
            c = im.copy(); c.thumbnail((size, size), Image.LANCZOS)
            c.save(f'{OUT}/{sku}{suffix}.webp', 'WEBP', quality=q, method=6)
        w, h = im.size
        print(f'  {w}x{h} → {round(os.path.getsize(f"{OUT}/{sku}.webp") / 1e3)} KB')

if __name__ == '__main__':
    main()
