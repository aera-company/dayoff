# DAYOFF Noronha Edition · pipeline de mídia da rota /noronha
# uso: python3 tools/build_noronha_media.py [img|hero|clips|film|all]
# Lê os originais em DAYOFF_NORONHA (nunca altera) e escreve em public/media/noronha.
#   img/    WebP dos masters aprovados ({id}.webp 2000 px, {id}_m.webp 1000 px) + stills dos takes novos
#   hero/   montagens mudas e em loop: desktop 16:9 e mobile 9:16 (recomposta plano a plano)
#   clips/  um loop curto por experiência + poster
#   film/   filme final aprovado (FINAL_MASTER) em 1080p para web + poster
import glob, os, re, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
NR = os.path.abspath(APP + '/../../DAYOFF_NORONHA')
OUT = APP + '/public/media/noronha'
VID = NR + '/04_HIGGSFIELD/VIDEO_GENERATIONS/'
FINAL = NR + '/05_BRAND_FILM/FINAL_MASTER'
LOOK = "eq=saturation=0.93,curves=master='0/0.025 0.25/0.238 0.5/0.5 0.75/0.772 1/0.975'"

def v(code): return glob.glob(VID + f'BLOCO*/{code}_*.mp4')[0]
def run(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)

def img():
    os.makedirs(OUT + '/img', exist_ok=True)
    files = sorted(glob.glob(NR + '/02_ASSETS/*/NR_N*_APROVADO.png'))
    extra = {'t_scuba': 'NR_V02_N01_scuba', 't_toast': 'NR_V02_N06_toast', 't_brasa': 'NR_V02_N05a_brasa', 't_cruise': 'NR_FINAL_N04_cruise'}
    jobs = [(re.search(r'NR_(N\d\d)_', os.path.basename(f)).group(1).lower(), f) for f in files]
    for k, pat in extra.items():
        jobs.append((k, glob.glob(NR + f'/04_HIGGSFIELD/REFINED_IMAGES/V02_TAKES/{pat}*.png')[0]))
    for nid, f in jobs:
        im = Image.open(f).convert('RGB')
        for suffix, size, q in (('', 2000, 80), ('_m', 1000, 78)):
            c = im.copy(); c.thumbnail((size, size), Image.LANCZOS)
            c.save(f'{OUT}/img/{nid}{suffix}.webp', 'WEBP', quality=q, method=6)
    print('img', len(jobs))

# plano: (código, in s, duração s, âncora x do recorte vertical 0..1)
HERO = [('V25', 0.4, 1.5, 0.62), ('V37', 0.6, 1.3, 0.42), ('V03', 0.5, 1.3, 0.72), ('V18', 0.3, 1.2, 0.62),
        ('V02', 0.5, 1.3, 0.34), ('V42', 0.4, 1.2, 0.40), ('V01', 0.4, 1.3, 0.36), ('V05', 0.3, 1.0, 0.5), ('V45', 0.6, 1.4, 0.38)]
# a vertical troca dois planos largos por planos que funcionam em pé
HERO_M = [('V25', 0.4, 1.5, 0.60), ('V26', 1.0, 1.2, 0.56), ('V27', 0.5, 1.3, 0.45), ('V18', 0.3, 1.2, 0.66),
          ('V02', 0.5, 1.4, 0.33), ('V42', 0.4, 1.2, 0.40), ('V01', 0.4, 1.4, 0.34), ('V33', 0.8, 1.2, 0.5), ('V08', 0.6, 1.4, 0.36)]

def montage(shots, out, w, h, crf, vertical):
    tmp = []
    for i, (code, t, d, ax) in enumerate(shots):
        f = f'{OUT}/hero/_p{i}.mp4'
        if vertical:
            vf = f"crop=ih*9/16:ih:(iw-ih*9/16)*{ax}:0,scale={w}:{h}:flags=lanczos,{LOOK},unsharp=3:3:0.35,fps=30,setsar=1"
        else:
            vf = f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h},{LOOK},fps=30,setsar=1"
        run('-ss', str(t), '-i', v(code), '-t', str(d), '-vf', vf, '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', f)
        tmp.append(f)
    lst = f'{OUT}/hero/_l.txt'; open(lst, 'w').write(''.join(f"file '{f}'\n" for f in tmp))
    run('-f', 'concat', '-safe', '0', '-i', lst, '-an', '-c:v', 'libx264', '-crf', str(crf), '-preset', 'slow', '-pix_fmt', 'yuv420p',
        '-g', '30', '-movflags', '+faststart', out)
    run('-i', out, '-frames:v', '1', '-q:v', '3', out.replace('.mp4', '_poster.jpg'))
    for f in tmp + [lst]: os.remove(f)
    print(os.path.basename(out), round(os.path.getsize(out) / 1e6, 2), 'MB')

def hero():
    os.makedirs(OUT + '/hero', exist_ok=True)
    montage(HERO, OUT + '/hero/hero_desktop.mp4', 1600, 900, 27, False)
    montage(HERO_M, OUT + '/hero/hero_mobile.mp4', 720, 1280, 27, True)

# um loop por experiência (id, código, in, duração)
CLIPS = [('deep-blue', 'V42', 0.3, 4.2), ('deep-blue-2', 'V09', 1.2, 3.4), ('ocean-flow', 'V03', 0.3, 4.2), ('ocean-flow-2', 'V27', 0.3, 4.0),
         ('water-ride', 'V28', 0.3, 4.2), ('water-ride-2', 'V17', 0.2, 3.0), ('wild-trails', 'V07', 0.2, 3.6), ('wild-trails-2', 'V40', 0.2, 3.6),
         ('island-cruise', 'V45', 0.3, 4.4), ('island-cruise-2', 'V36', 0.6, 4.0), ('island-table', 'V44', 1.6, 3.2), ('island-table-2', 'V43', 0.0, 2.6),
         ('golden-hours', 'V08', 0.4, 4.4), ('golden-hours-2', 'V04', 0.4, 4.0), ('arrival', 'V11', 0.3, 4.0), ('irmaos', 'V37', 0.4, 4.2)]

def clips():
    os.makedirs(OUT + '/clips', exist_ok=True)
    for cid, code, t, d in CLIPS:
        o = f'{OUT}/clips/{cid}.mp4'
        run('-ss', str(t), '-i', v(code), '-t', str(d), '-vf', f"scale=1280:720:flags=lanczos,{LOOK},fps=30,setsar=1", '-an',
            '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-g', '30', '-movflags', '+faststart', o)
        run('-i', o, '-frames:v', '1', '-q:v', '4', o.replace('.mp4', '.jpg'))
    print('clips', len(CLIPS))

def film():
    os.makedirs(OUT + '/film', exist_ok=True)
    o = OUT + '/film/dayoff_noronha_film.mp4'
    run('-i', FINAL + '/EDIT/out/final_video.mp4', '-i', FINAL + '/SOUND/NR_FINAL_mix_C_FULL.wav', '-map', '0:v', '-map', '1:a',
        '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
        '-shortest', '-movflags', '+faststart', o)
    run('-ss', '25.6', '-i', o, '-frames:v', '1', '-q:v', '3', OUT + '/film/poster.jpg')
    print('film', round(os.path.getsize(o) / 1e6, 1), 'MB')

if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for name, fn in (('img', img), ('hero', hero), ('clips', clips), ('film', film)):
        if what in (name, 'all'): fn()
