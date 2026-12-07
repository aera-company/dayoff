# DAYOFF Global Home · loops dos dois destinos para a hero global.
# uso: python3 tools/build_global_media.py
# Lê os takes originais (720p, Kling) das duas campanhas, nunca altera, e
# escreve em public/media/global:
#   rio_angra_global_hero_{desktop,mobile}.mp4 + _poster.jpg
#   noronha_global_hero_{desktop,mobile}.mp4 + _poster.jpg
# Montagem própria (cerca de 11 s), muda, sem texto, em loop.
# O Brand Manifesto (dayoff_manifesto.mp4) vem de 05_BRAND_FILM/MANIFESTO_V01 (Remotion + SOUND/mix.py). O mobile é
# recomposto plano a plano (âncora x do recorte vertical por take).
import glob, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
DAY = os.path.abspath(APP + '/../..')
OUT = APP + '/public/media/global'
RIO_N = DAY + '/04_HIGGSFIELD/V02/VIDEO/'
RIO_O = DAY + '/04_HIGGSFIELD/VIDEO_GENERATIONS/'
NR = DAY + '/DAYOFF_NORONHA/04_HIGGSFIELD/VIDEO_GENERATIONS/'
LOOK = "eq=saturation=0.93,curves=master='0/0.025 0.25/0.238 0.5/0.5 0.75/0.772 1/0.975'"

def rio(name): return glob.glob(RIO_N + name + '*')[0] if glob.glob(RIO_N + name + '*') else glob.glob(RIO_O + name + '*')[0]
def nr(code): return glob.glob(NR + f'BLOCO*/{code}_*.mp4')[0]

# (arquivo, in s, duração s, âncora x mobile)
RIO = [
    (rio('V09_CM01_aereo'), 0.6, 1.5, 0.55),          # Intermarine vista do alto
    (rio('F2-12_heroi_rio'), 2.0, 1.5, 0.50),         # Rio, a lancha
    (rio('V05_E2_ilhas'), 0.3, 1.2, 0.50),            # Angra, as ilhas
    (rio('V02_E8_jet'), 0.5, 1.0, 0.45),              # jet ski
    (rio('F2-33_aereo_seabob'), 1.0, 1.1, 0.50),      # Seabobs de cima
    (rio('F2-37_mergulhos'), 0.2, 1.1, 0.50),         # mergulho
    (rio('V10_D12_piscina'), 1.1, 1.2, 0.50),         # floating pool
    (rio('F2-20_brinde'), 0.9, 1.0, 0.50),            # brinde
    (rio('F2-44_por_do_sol'), 0.5, 1.6, 0.45),        # pôr do sol
]
NORONHA = [
    (nr('V37'), 0.5, 1.5, 0.30),   # Dois Irmãos
    (nr('V40'), 0.3, 1.1, 0.42),   # buggy
    (nr('V03'), 0.5, 1.2, 0.72),   # canoa havaiana
    (nr('V28'), 0.4, 1.1, 0.48),   # bicicletas aquáticas
    (nr('V42'), 0.4, 1.2, 0.40),   # mergulho com os personagens
    (nr('V07'), 0.3, 1.0, 0.40),   # trilha na chuva
    (nr('V44'), 1.8, 1.0, 0.45),   # peixe na brasa
    (nr('V43'), 0.0, 1.0, 0.50),   # o brinde
    (nr('V08'), 0.5, 1.7, 0.36),   # pôr do sol no Dois Irmãos
]

def run(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)

def montage(shots, out, w, h, vertical):
    parts = []
    for i, (src, t, d, ax) in enumerate(shots):
        f = f'{OUT}/_p{i}.mp4'
        if vertical:
            vf = f"crop=ih*9/16:ih:(iw-ih*9/16)*{ax}:0,scale={w}:{h}:flags=lanczos,{LOOK},unsharp=3:3:0.3,fps=30,setsar=1"
        else:
            vf = f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h},{LOOK},fps=30,setsar=1"
        run('-ss', str(t), '-i', src, '-t', str(d), '-vf', vf, '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', f)
        parts.append(f)
    lst = f'{OUT}/_l.txt'
    open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
    run('-f', 'concat', '-safe', '0', '-i', lst, '-an', '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-pix_fmt', 'yuv420p',
        '-g', '30', '-movflags', '+faststart', out)
    run('-i', out, '-frames:v', '1', '-q:v', '3', out.replace('.mp4', '_poster.jpg'))
    for p in parts + [lst]: os.remove(p)
    print(os.path.basename(out), round(os.path.getsize(out) / 1e6, 2), 'MB')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    montage(RIO, OUT + '/rio_angra_global_hero_desktop.mp4', 1600, 900, False)
    montage(RIO, OUT + '/rio_angra_global_hero_mobile.mp4', 720, 1280, True)
    montage(NORONHA, OUT + '/noronha_global_hero_desktop.mp4', 1600, 900, False)
    montage(NORONHA, OUT + '/noronha_global_hero_mobile.mp4', 720, 1280, True)
