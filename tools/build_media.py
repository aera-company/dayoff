# DAYOFF Digital Experience V02 · pipeline de mídia
# uso: python3 tools/build_media.py [hero|clips|images|film|all]
# Lê os originais (nunca altera) e escreve versões web em public/media/.
import os, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
ROOT = os.path.abspath(APP + '/../..')
OUT = APP + '/public/media'
V2 = ROOT + '/04_HIGGSFIELD/V02/VIDEO/'
V1 = ROOT + '/04_HIGGSFIELD/VIDEO_GENERATIONS/'
KF = ROOT + '/04_HIGGSFIELD/V02/KEYFRAMES/'
RI = ROOT + '/04_HIGGSFIELD/REFINED_IMAGES/'
KV = ROOT + '/02_ASSETS/KEY_VISUALS/'
SH = ROOT + '/04_HIGGSFIELD/V02/SHEETS/'
NB = ROOT + '/04_HIGGSFIELD/PROMPTS/NB2_KIT/'
MR = ROOT + '/02_ASSETS/MERCHANDISING/'
FILM = ROOT + '/05_BRAND_FILM/DAYOFF_FINAL_MASTER_V03/PREVIEW/DAYOFF_FINAL_MASTER_V03_R2_PREVIEW_LEVE.mp4'

SRC = {
    'heroi': V2 + 'F2-12_heroi_rio_720p_10s_V01.mp4', 'salto': V2 + 'F2-03_salto4_720p_5s_V01.mp4',
    'entrada': V2 + 'F2-04_entrada_720p_5s_V01.mp4', 'frontal': V2 + 'F2-31_frontal_720p_10s_V01.mp4',
    'brinde': V2 + 'F2-20_brinde_720p_5s_V01.mp4', 'grito': V2 + 'F2-40_superficie_720p_5s_V01.mp4',
    'mergulhos': V2 + 'F2-37_mergulhos_720p_5s_V01.mp4', 'sol': V2 + 'F2-44_por_do_sol_720p_5s_V01.mp4',
    'bandeira': V2 + 'F2-11_bandeira_720p_5s_V01.mp4', 'casco': V2 + 'F2-13_casco_720p_5s_V01.mp4',
    'lateral': V2 + 'F2-32_lateral_720p_5s_V01.mp4', 'aereo_sb': V2 + 'F2-33_aereo_seabob_720p_5s_V01.mp4',
    'entrada_sb': V2 + 'F2-30_entrada_seabob_720p_5s_V01.mp4', 'seabobs': V2 + 'F2-27_seabobs_produto_720p_5s_V01.mp4',
    'taste_a': V2 + 'F3-TASTE_A_preparo_720p_5s_V01.mp4', 'taste_b': V2 + 'F3-TASTE_B_mesa_720p_5s_V01.mp4',
    'garrafa': V2 + 'F2-17_garrafa_720p_5s_V01.mp4', 'servir': V2 + 'F2-18_servir_720p_5s_V01.mp4',
    'protetor': V2 + 'F2-16_protetor_720p_5s_V01.mp4', 'oculos': V2 + 'F2-09_oculos_720p_5s_V01.mp4',
    'espuma': V2 + 'F2-38_espuma_720p_5s_V01.mp4', 'toalha': V2 + 'F2-25_toalha_720p_5s_V01.mp4',
    'pier': V2 + 'F2-07_pier_720p_5s_V01.mp4',
    'ilhas': V1 + 'V05_E2_ilhas.mp4', 'circulo': V1 + 'V08_E1_circulo.mp4', 'aereo': V1 + 'V09_CM01_aereo.mp4',
    'piscina': V1 + 'V10_D12_piscina.mp4', 'picole': V1 + 'V11_E4_picole.mp4', 'rosto': V1 + 'V15_CM02_rosto.mp4',
    'rio': V1 + 'V16_CM08_rio.mp4', 'jet': V1 + 'V02_E8_jet_kling25_720p.mp4', 'onda': V1 + 'V04_D4_onda_kling25_720p.mp4',
    'tartaruga': V1 + 'V14_E5_tartaruga.mp4', 'mao': V1 + 'V01_D1_kling25_720p.mp4', 'gelo': V1 + 'V12_CM07_gelo.mp4',
    'cinema': V1 + 'V17_E6_cinema.mp4',
}
# mesma grade do filme V03 (sem sharpening)
LOOK = {
    'day': "eq=saturation=0.93,curves=master='0/0.025 0.25/0.235 0.5/0.5 0.75/0.775 1/0.975'",
    'water': "eq=saturation=0.92,curves=master='0/0.03 0.25/0.24 0.5/0.5 0.75/0.77 1/0.97'",
    'sunset': "eq=saturation=0.96,curves=master='0/0.02 0.25/0.23 0.5/0.5 0.75/0.78 1/0.98'",
}

def run(args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args, check=True)

def vf(w, h, look, cx=0.5, cy=0.5):
    # cover-fit com âncora (cx, cy) em fração da sobra
    return (f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,"
            f"crop={w}:{h}:(iw-{w})*{cx}:(ih-{h})*{cy},{LOOK[look]},setsar=1,fps=30")

# (fonte, entrada, duração, grade, âncora x no corte vertical)
HERO_D = [('heroi', 1.2, 1.5, 'day'), ('ilhas', 0.6, 1.1, 'day'), ('salto', 1.0, 1.0, 'water'),
          ('entrada', 0.5, 0.9, 'water'), ('frontal', 0.6, 1.3, 'water'), ('brinde', 0.3, 0.8, 'day'),
          ('circulo', 2.6, 1.0, 'day'), ('grito', 0.2, 0.9, 'water'), ('mergulhos', 0.9, 1.0, 'day'),
          ('sol', 0.5, 1.5, 'sunset')]
HERO_M = [('salto', 1.0, 1.1, 'water', 0.55), ('entrada', 0.5, 0.9, 'water', 0.42), ('bandeira', 0.5, 0.9, 'day', 0.5),
          ('frontal', 0.6, 1.3, 'water', 0.30), ('brinde', 0.3, 0.9, 'day', 0.5), ('rosto', 0.5, 1.1, 'day', 0.5),
          ('circulo', 2.6, 1.0, 'day', 0.80), ('grito', 0.2, 0.9, 'water', 0.5), ('mergulhos', 0.9, 1.0, 'day', 0.42),
          ('sol', 0.5, 1.5, 'sunset', 0.5)]

def hero(name, shots, w, h, crf):
    tmp = OUT + '/_tmp'; os.makedirs(tmp, exist_ok=True); parts = []
    for i, s in enumerate(shots):
        cx = s[4] if len(s) > 4 else 0.5
        p = f'{tmp}/{name}_{i:02d}.mp4'
        run(['-ss', str(s[1]), '-i', SRC[s[0]], '-t', str(s[2]), '-vf', vf(w, h, s[3], cx), '-an',
             '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', p])
        parts.append(p)
    lst = f'{tmp}/{name}.txt'
    open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
    out = f'{OUT}/hero/{name}.mp4'; os.makedirs(os.path.dirname(out), exist_ok=True)
    run(['-f', 'concat', '-safe', '0', '-i', lst, '-an', '-c:v', 'libx264', '-crf', str(crf), '-preset', 'slow',
         '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-g', '30', out])
    run(['-i', out, '-frames:v', '1', '-q:v', '3', f'{OUT}/hero/{name}_poster.jpg'])
    print(name, round(os.path.getsize(out) / 1e6, 2), 'MB')

# loops curtos de seção: id → (fonte, entrada, duração, grade, largura, altura, cx)
CLIPS = {
    'brinde': ('brinde', 0.2, 3.2, 'day', 960, 540, .5), 'taste_a': ('taste_a', 0.4, 4.0, 'sunset', 960, 540, .5),
    'taste_b': ('taste_b', 0.4, 4.0, 'sunset', 960, 540, .5), 'picole': ('picole', 0.3, 3.5, 'day', 960, 540, .5),
    'piscina': ('piscina', 0.3, 4.2, 'day', 1280, 720, .5), 'rosto': ('rosto', 0.3, 4.0, 'day', 720, 900, .5),
    'mergulhos': ('mergulhos', 0.6, 2.6, 'day', 960, 540, .5), 'protetor': ('protetor', 0.3, 3.0, 'day', 720, 720, .35),
    'tartaruga': ('tartaruga', 0.4, 4.2, 'water', 960, 540, .5), 'mao': ('mao', 0.3, 3.0, 'day', 960, 540, .5),
    'oculos': ('oculos', 0.3, 3.0, 'day', 720, 720, .55), 'heroi': ('heroi', 0.8, 6.0, 'day', 1280, 720, .5),
    'frontal': ('frontal', 0.3, 3.2, 'water', 1280, 720, .5), 'lateral': ('lateral', 0.3, 3.5, 'water', 960, 540, .5),
    'jet': ('jet', 0.3, 3.5, 'day', 960, 540, .5), 'sol': ('sol', 0.2, 4.6, 'sunset', 1920, 1080, .5),
    'rio': ('rio', 0.3, 4.4, 'sunset', 1280, 720, .5), 'ilhas': ('ilhas', 0.3, 4.4, 'day', 1280, 720, .5),
    'aereo': ('aereo', 0.3, 4.4, 'day', 1280, 720, .5), 'casco': ('casco', 0.3, 3.5, 'day', 960, 540, .5),
    'bandeira': ('bandeira', 0.3, 3.5, 'day', 960, 540, .5), 'seabobs': ('seabobs', 0.3, 3.5, 'day', 960, 540, .5),
    'onda': ('onda', 0.3, 3.5, 'day', 1280, 720, .5), 'entrada': ('entrada', 0.3, 2.6, 'water', 1280, 720, .5),
    'aereo_sb': ('aereo_sb', 0.3, 3.5, 'water', 960, 540, .5), 'garrafa': ('garrafa', 0.3, 3.0, 'day', 960, 540, .5),
    'espuma': ('espuma', 0.3, 3.5, 'day', 960, 540, .5), 'cinema': ('cinema', 0.3, 4.0, 'sunset', 960, 540, .5),
    'circulo': ('circulo', 1.0, 3.6, 'day', 960, 540, .5),
}

def clips():
    os.makedirs(OUT + '/clips', exist_ok=True)
    for k, (s, t, d, look, w, h, cx) in CLIPS.items():
        out = f'{OUT}/clips/{k}.mp4'
        run(['-ss', str(t), '-i', SRC[s], '-t', str(d), '-vf', vf(w, h, look, cx), '-an', '-c:v', 'libx264',
             '-crf', '27' if w < 1900 else '25', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out])
        run(['-i', out, '-frames:v', '1', '-q:v', '4', f'{OUT}/clips/{k}.jpg'])
    tot = sum(os.path.getsize(f'{OUT}/clips/{k}.mp4') for k in CLIPS)
    print('clips', len(CLIPS), round(tot / 1e6, 1), 'MB')

# imagens: id → (arquivo, largura máx, corte opcional em frações x0,y0,x1,y1)
IMAGES = {
    'cm01_aereo': (KV + 'CM01_flutuando_16x9_V02_APROVADO.png', 1920, None),
    'cm02_roupao': (KV + 'CM02_depois_mergulho_9x16_V01_APROVADO.png', 1100, None),
    'cm03_submersa': (KV + 'CM03_submersa_16x9_V01_APROVADO.png', 1600, None),
    'cm04_kit': (KV + 'CM04_kit_em_uso_4x5_V01_APROVADO.png', 1200, None),
    'cm05_piscina': (KV + 'CM05_piscina_16x9_V01_APROVADO.png', 1920, None),
    'cm06_pulseira': (KV + 'CM06_pulseira_16x9_V02_APROVADO.png', 1400, None),
    'cm07_mesa': (KV + 'CM07_mesa_4x5_V01_APROVADO.png', 1200, None),
    'cm08_rio': (KV + 'CM08_rio_16x9_V02_APROVADO.png', 1920, None),
    'cm09_jet': (KV + 'CM09_jet_16x9_V01_APROVADO.png', 1600, None),
    'd1_chegada': (RI + 'D1_chegada_16x9_V02.png', 1600, None),
    'd3_fly': (RI + 'D3_fly_4x5_V02.png', 1200, None),
    'd4_velocidade': (RI + 'D4_velocidade_16x9_V01.png', 1920, None),
    'd7_escada': (RI + 'D7_escada_9x16_V01.png', 1000, None),
    'e2_canal': (RI + 'E2_aerea_canal_16x9_V01.png', 1920, None),
    'e3_pilotando': (RI + 'E3_pilotando_16x9_V01.png', 1600, None),
    'e4_picole': (RI + 'E4_picole_canoa_16x9_V01.png', 1600, None),
    'e5_tartaruga': (RI + 'E5_tartaruga_9x16_V01.png', 1000, None),
    'e6_cinema': (RI + 'E6_cinema_16x9_V01.png', 1600, None),
    'e7_pier': (RI + 'E7_pier_16x9_V02.png', 1600, None),
    'e8_jet': (RI + 'E8_jet_fechado_16x9_V01.png', 1600, None),
    'barco_perfil': (NB + '1_barco_dayoff.png', 1376, None),
    'f_salto': (KF + 'F2-03_salto4_16x9_V02.png', 1920, None),
    'f_entrada': (KF + 'F2-04_entrada_16x9_V01.png', 1920, None),
    'f_pier': (KF + 'F2-07_pier_16x9_V01.png', 1600, None),
    'f_embarque': (KF + 'F2-08_embarque_16x9_V01.png', 1600, None),
    'f_oculos': (KF + 'F2-09_oculos_16x9_V01.png', 1600, None),
    'f_bandeira': (KF + 'F2-11_bandeira_16x9_V01.png', 1600, None),
    'f_heroi': (KF + 'F2-12_heroi_rio_16x9_V01.png', 1920, None),
    'f_protetor': (KF + 'F2-16_protetor_16x9_V01.png', 1400, None),
    'f_garrafa': (KF + 'F2-17_garrafa_16x9_V01.png', 1600, None),
    'f_servir': (KF + 'F2-18_servir_16x9_V01.png', 1600, None),
    'f_brinde': (KF + 'F2-20_brinde_16x9_V01.png', 1600, None),
    'f_toalha': (KF + 'F2-25_toalha_16x9_V01.png', 1600, None),
    'f_seabobs': (KF + 'F2-27_seabobs_produto_16x9_V02.png', 1920, None),
    'f_seabob_macro': (KF + 'F2-28_seabob_macro_16x9_V01.png', 1600, None),
    'f_alcas': (KF + 'F2-29_alcas_16x9_V01.png', 1600, None),
    'f_frontal': (KF + 'F2-31_frontal_16x9_V02.png', 1920, None),
    'f_lateral': (KF + 'F2-32_lateral_16x9_V01.png', 1600, None),
    'f_mergulhos': (KF + 'F2-37_mergulhos_16x9_V01.png', 1600, None),
    'f_grito': (KF + 'F2-40_superficie_16x9_V01.png', 1600, None),
    'f_sol': (KF + 'F2-44_por_do_sol_16x9_V01.png', 1920, None),
    'f_taste_a': (KF + 'F3-TASTE_A_preparo_16x9_V01.png', 1600, None),
    'f_taste_b': (KF + 'F3-TASTE_B_mesa_16x9_V01.png', 1600, None),
    # masters dos Seabobs: quadrante de cima à esquerda (vista de topo) e de cima à direita (3/4)
    'sb_laranja': (SH + 'SB1_seabob_laranja_16x9_V02.png', 1200, (0.5, 0.0, 1.0, 0.5)),
    'sb_azul': (SH + 'SB2_seabob_azul_16x9_V01.png', 1200, (0.5, 0.0, 1.0, 0.5)),
    'sb_laranja_topo': (SH + 'SB1_seabob_laranja_16x9_V02.png', 1200, (0.0, 0.0, 0.5, 0.5)),
    'sb_azul_topo': (SH + 'SB2_seabob_azul_16x9_V01.png', 1200, (0.0, 0.0, 0.5, 0.5)),
    # recortes para a Supply (peças que já existem nas fotos aprovadas)
    'sup_toalha': (KF + 'F2-25_toalha_16x9_V01.png', 1200, (0.22, 0.0, 0.78, 1.0)),
    'sup_bag': (KF + 'F2-07_pier_16x9_V01.png', 1200, (0.42, 0.0, 0.98, 1.0)),
    'sup_shades': (KF + 'F2-09_oculos_16x9_V01.png', 1200, (0.2, 0.0, 0.76, 1.0)),
    'sup_kit': (KV + 'CM04_kit_em_uso_4x5_V01_APROVADO.png', 1200, None),
    'sup_drybag': (KV + 'CM04_kit_em_uso_4x5_V01_APROVADO.png', 1200, (0.42, 0.52, 1.0, 1.0)),
    'sup_roupao': (KV + 'CM02_depois_mergulho_9x16_V01_APROVADO.png', 1100, (0.0, 0.18, 1.0, 0.88)),
    # fotos de produto da Supply (Magnific, 05/12/2026)
    'p_tee': (MR + 'S01_off_tee_4x5_V01_APROVADO.png', 1200, None), 'p_cap': (MR + 'S02_day_cap_4x5_V01_APROVADO.png', 1200, None),
    'p_garrafa': (MR + 'S03_garrafa_4x5_V01_APROVADO.png', 1200, None), 'p_necessaire': (MR + 'S04_necessaire_4x5_V01_APROVADO.png', 1200, None),
    'p_toalha': (MR + 'S05_ocean_towel_4x5_V01_APROVADO.png', 1200, None), 'p_bag': (MR + 'S06_escape_bag_4x5_V01_APROVADO.png', 1200, None),
    'p_drybag': (MR + 'S07_dry_bag_4x5_V01_APROVADO.png', 1200, None), 'p_shades': (MR + 'S08_off_shades_4x5_V01_APROVADO.png', 1200, None),
}

def images():
    os.makedirs(OUT + '/img', exist_ok=True); tot = 0
    for k, (f, mw, crop) in IMAGES.items():
        im = Image.open(f).convert('RGB'); w, h = im.size
        if crop: im = im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
        if im.width > mw: im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
        out = f'{OUT}/img/{k}.webp'; im.save(out, 'WEBP', quality=80, method=6); tot += os.path.getsize(out)
    print('imagens', len(IMAGES), round(tot / 1e6, 1), 'MB')

def film():
    os.makedirs(OUT + '/film', exist_ok=True)
    run(['-i', FILM, '-c', 'copy', '-movflags', '+faststart', OUT + '/film/dayoff_film_preview_v03r2.mp4'])
    run(['-ss', '8.2', '-i', FILM, '-frames:v', '1', '-q:v', '3', OUT + '/film/poster.jpg'])
    print('filme ok')

if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if what in ('hero', 'all'):
        hero('hero_desktop', HERO_D, 1600, 900, 28)
        hero('hero_mobile', HERO_M, 720, 1280, 27)
    if what in ('clips', 'all'): clips()
    if what in ('images', 'all'): images()
    if what in ('film', 'all'): film()
