# Edit decision list for the Auto24 30 s ad (timeline seconds, source seconds)
import os
# The 5 original screen recordings (not versioned): put them in sources/ as clip1.mov ... clip5.mov
SRC = os.environ.get('AUTO24_SOURCES', 'sources')
CLIPS = {i: os.path.join(SRC, f'clip{i}.mov') for i in range(1, 6)}
FPS = 30
# (t0, t1, clip, src_in, speed, freeze_from)  freeze_from: timeline time after which the last frame holds
SEGS = [
    (0.00, 1.96, 1, 0.125, 1.00, None, 'logo build'),
    (1.96, 4.38, 1, 2.68, 0.62, 3.57, 'hero: automobile du monde'),
    (4.38, 5.83, 2, 4.70, 1.00, None, 'Le catalogue, pret a partir'),
    (5.83, 7.77, 2, 8.50, 1.50, None, 'catalogue grid'),
    (7.77, 8.73, 4, 5.35, 1.00, None, 'Importation sur commande'),
    (8.73, 9.70, 4, 12.95, 0.74, None, 'Quelle origine choisir'),
    (9.70, 11.15, 3, 24.10, 0.67, None, 'port aerial'),
    (11.15, 13.57, 2, 16.22, 1.00, None, 'click Je suis interesse + panel'),
    (13.57, 15.51, 3, 4.30, 0.48, None, 'Le monde entier, un seul interlocuteur'),
    (15.51, 17.44, 5, 5.17, 0.85, None, 'WhatsApp form'),
    (17.44, 17.92, 4, 7.90, 1.00, None, 'Vente de vehicules'),
    (17.92, 19.38, 4, 10.92, 0.70, None, 'Transport & dedouanement'),
    (19.38, 20.83, 3, 16.90, 1.48, None, 'Votre voiture, devant chez vous'),
    (20.83, 23.25, 4, 0.00, 0.66, None, 'Tout, de la commande aux cles'),
    (23.25, 24.22, 4, 1.90, 1.00, None, 'Camaro close-up'),
    (24.22, 25.18, 5, 8.62, 1.00, None, 'Mustang'),
]
END_T0 = 25.18
TOTAL = 30.0

def src_time(seg, t):
    t0, t1, clip, sin, sp, fz, _ = seg
    if fz is not None and t > fz:
        t = fz
    return sin + (t - t0) * sp

def src_range(seg):
    t0, t1 = seg[0], seg[1]
    return src_time(seg, t0), src_time(seg, t1 - 1.0 / FPS)
