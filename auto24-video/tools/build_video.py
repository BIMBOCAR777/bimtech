import sys, json, math, subprocess, numpy as np, cv2
import os
os.makedirs('render', exist_ok=True)
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, 'tools')
from edl import SEGS, CLIPS, FPS, END_T0, TOTAL, src_time
from srcio import read_frames
from rectify import rect_maps

W, H = 1080, 1920
NF = int(round(TOTAL * FPS))
CW, CH, CX, CY, RAD = 1000, 800, 40, 440, 30
RED = (229, 29, 36)
FD = '/usr/share/fonts/opentype/inter/'
def font(n, s): return ImageFont.truetype(FD + n, s)
M = json.load(open('data/track_final.json'))
URL = None      # filled once the site link is known

def c01(x): return max(0.0, min(1.0, x))
def e_out3(x): x = c01(x); return 1 - (1 - x) ** 3
def e_io(x): x = c01(x); return 0.5 - 0.5 * math.cos(math.pi * x)
def e_back(x, s=1.6): x = c01(x) - 1; return 1 + (s + 1) * x ** 3 + s * x ** 2

# ---------------------------------------------------------------- static layers
def make_bg():
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    bg = np.array([20, 20, 25], np.float32) * (1 - yy) + np.array([9, 9, 12], np.float32) * yy
    bg = np.repeat(bg, W, axis=1)
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    g = np.exp(-(((X - 540) / 780) ** 2 + ((Y - 1290) / 640) ** 2) * 1.6)
    bg += g[..., None] * np.array(RED, np.float32) * 0.20
    g2 = np.exp(-(((X - 540) / 900) ** 2 + ((Y - 150) / 520) ** 2) * 2.0)
    bg += g2[..., None] * 255 * 0.03
    bg += np.random.default_rng(3).normal(0, 1.0, (H, W, 1)).astype(np.float32)
    return np.clip(bg, 0, 255)
BG = make_bg()
Yg, Xg = np.mgrid[0:H, 0:W].astype(np.float32)
END_GLOW = np.exp(-(((Xg - 540) / 620) ** 2 + ((Yg - 760) / 420) ** 2) * 1.5)[..., None] * np.array(RED, np.float32)
del Yg, Xg

def rrect(w, h, r, ss=4, stroke=None):
    im = Image.new('L', (w * ss, h * ss), 0); d = ImageDraw.Draw(im)
    if stroke: d.rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], radius=r * ss, outline=255, width=int(stroke * ss))
    else: d.rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], radius=r * ss, fill=255)
    return np.asarray(im.resize((w, h), Image.LANCZOS), np.float32) / 255
MASK = rrect(CW, CH, RAD)
RIM = rrect(CW, CH, RAD, stroke=2) * 0.18
PADS = 110
shp = np.zeros((CH + 2 * PADS, CW + 2 * PADS), np.float32)
shp[PADS + 26:PADS + 26 + CH, PADS:PADS + CW] = MASK
SHADOW = cv2.GaussianBlur(shp, (0, 0), 38) * 0.75

LOGO = Image.open('hi/logo_auto24_clean.png').convert('RGBA')
def logo_arr(hh):
    w = round(LOGO.width * hh / LOGO.height)
    return np.asarray(LOGO.resize((w, hh), Image.LANCZOS), np.float32)
TOPLOGO = logo_arr(46)
BIGLOGO = logo_arr(124)

def over(frame, rgba, x, y, alpha=1.0):
    """alpha-composite float RGBA (premultiplied=False) onto frame at integer x,y"""
    h, w = rgba.shape[:2]
    x0, y0 = max(0, x), max(0, y); x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0 or alpha <= 0: return
    src = rgba[y0 - y:y1 - y, x0 - x:x1 - x]
    a = src[..., 3:4] / 255 * alpha
    reg = frame[y0:y1, x0:x1]
    reg *= (1 - a); reg += src[..., :3] * a

def over_scaled(frame, rgba, cx, cy, scale, alpha):
    if scale != 1.0:
        h, w = rgba.shape[:2]
        rgba = cv2.resize(rgba, (max(1, round(w * scale)), max(1, round(h * scale))), interpolation=cv2.INTER_CUBIC if scale > 1 else cv2.INTER_AREA)
        rgba[..., 3] = np.clip(rgba[..., 3], 0, 255)
    h, w = rgba.shape[:2]
    over(frame, rgba, int(round(cx - w / 2)), int(round(cy - h / 2)), alpha)

# ---------------------------------------------------------------- shots
MT = {13: 25, 14: 20}
BOX = {   # seg: [(frac, cx, cy, bw)]  in rectified (u,v) coordinates; bh = bw / 1.25
    0: [(0, 340, 300, 640), (1, 340, 305, 430)],
    1: [(0, 358, 306.4, 716), (1, 350, 330, 700)],
    2: [(0, 360, 297, 716), (1, 360, 290, 680)],
    3: [(0, 360, 276.5, 680), (1, 360, 276, 650)],
    4: [(0, 360, 283.5, 696), (1, 400, 300, 620)],
    5: [(0, 360, 285, 700), (1, 360, 310, 640)],
    6: [(0, 360, 300, 716), (1, 380, 330, 560)],
    7: [(0, 360, 280, 690), (0.42, 360, 280, 690), (1, 498, 215, 440)],
    8: [(0, 330, 300, 660), (1, 325, 330, 650)],
    9: [(0, 360, 292, 716), (0.25, 360, 292, 716), (1, 470, 390, 480)],
    10: [(0, 345, 282, 690), (1, 343, 288, 650)],
    11: [(0, 372, 287.6, 694), (1, 355, 269, 590)],
    12: [(0, 360, 290.4, 716), (1, 360, 276, 680)],
    13: [(0, 373.5, 314.2, 693), (0.5, 373.5, 314.2, 693), (1, 335, 308, 670)],
    14: [(0, 360, 316, 700), (1, 420, 300, 560)],   # starts lower: chrome edge visible down to v~33 in the first frames
    15: [(0, 360, 303.2, 688), (1, 360, 300, 600)],   # starts lower: browser chrome dips to v=23 in the first frames
}
PUNCH = {2, 4, 7, 9, 10, 13}
PUNCH_AX = {10: 0.0}   # horizontal point of the box that stays fixed during the punch (0 = left edge)
# extra horizontal offset (rectified px) vs. time in shot: follows a late phone pan so the laptop bezel stays out of frame
HOFF = {7: ([2.18, 2.22, 2.25, 2.28, 2.32, 2.35, 2.38, 2.42], [0, -7, -11, -19, -28, -37, -45, -51])}

def box_at(si, f, t_in):
    kf = BOX[si]
    for (f0, *b0), (f1, *b1) in zip(kf[:-1], kf[1:]):
        if f <= f1 or (f1 == kf[-1][0]):
            u = 0 if f1 == f0 else (f - f0) / (f1 - f0)
            u = e_io(u) if len(kf) > 2 else c01(u)
            cx, cy, bw = [a + (b - a) * u for a, b in zip(b0, b1)]
            break
    if si in PUNCH:
        bw0 = bw
        bw /= 1 + 0.07 * (1 - e_out3(t_in / 0.30))
        cx += (bw - bw0) * (0.5 - PUNCH_AX.get(si, 0.5))
    if si in HOFF:
        cx += float(np.interp(t_in, *HOFF[si]))
    return cx - bw / 2, cy - bw / 2.5, bw, bw / 1.25

def check_boxes():
    for si in BOX:
        m = M[str(si)]; Hr = m['Hr']; mt = MT.get(si, 4)
        for f in np.linspace(0, 1, 21):
            bx, by, bw, bh = box_at(si, f, 10)
            if bx < 1.5 or bx + bw > 718.5 or by < mt - 0.5 or by + bh > Hr - 3.5:
                print(f'  box warning seg {si} f={f:.2f}: u {bx:.0f}-{bx+bw:.0f} v {by:.0f}-{by+bh:.0f} Hr {Hr}')

def compute_grade(img):
    f = img.astype(np.float32)
    L = f @ np.array([0.299, 0.587, 0.114], np.float32)
    p_hi = np.percentile(L, 92)
    sel = L >= p_hi
    ref = f[sel].mean(axis=0)
    gains = np.clip(ref.mean() / ref, 0.94, 1.06)
    lo = min(np.percentile(L, 0.7), 45.0); hi = max(np.percentile(L, 99.6), 170.0)
    scale = min(1.30, (247 - 8) / max(1.0, hi - lo))
    x = np.arange(256, dtype=np.float32)
    lut = np.zeros((1, 256, 3), np.uint8)
    for c in range(3):
        y = (x * gains[c] - lo) * scale + 8
        s = np.clip(y / 255, 0, 1)
        s = s + 0.30 * s * (1 - s) * (2 * s - 1)
        lut[0, :, c] = np.clip(s * 255 + 0.5, 0, 255).astype(np.uint8)
    return lut

class Shot:
    def __init__(self, si):
        self.si = si; self.seg = SEGS[si]; self.m = M[str(si)]
        t0, t1 = self.seg[0], self.seg[1]
        ks = [src_time(self.seg, i / FPS) * FPS for i in range(int(math.ceil(t0 * FPS - 1e-6)), int(math.ceil(t1 * FPS - 1e-6)))]
        self.klo = int(math.floor(min(ks))); self.khi = min(int(math.ceil(max(ks))), self.m['k0'] + self.m['n'] - 1)
        self.frames = read_frames(CLIPS[self.seg[2]], self.klo, self.khi)
        mid = (self.klo + self.khi) // 2
        self.lut = compute_grade(self.raw_content(mid, box_at(si, 0.5, 10)))
    def raw_content(self, k, box):
        m = self.m; j = k - m['k0']
        mx, my = rect_maps(m['at'][j], m['bt'][j], m['ab'][j], m['bb'][j], m['Hr'], box, CW, CH)
        return cv2.remap(self.frames[k - self.klo], mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    def content(self, t):
        t0, t1, clip, sin, sp, fz, _ = self.seg
        f = (t - t0) / (t1 - t0)
        box = box_at(self.si, f, t - t0)
        fs = src_time(self.seg, t) * FPS
        if sp >= 1.0 or (fz is not None and t > fz):
            k = min(max(int(round(fs)), self.klo), self.khi)
            img = self.raw_content(k, box).astype(np.float32)
        else:
            k0 = int(math.floor(fs)); w = fs - k0
            k0 = min(max(k0, self.klo), self.khi); k1 = min(k0 + 1, self.khi)
            a = self.raw_content(k0, box).astype(np.float32)
            if w > 0.06 and k1 != k0:
                img = a * (1 - w) + self.raw_content(k1, box).astype(np.float32) * w
            else:
                img = a
        img = cv2.LUT(np.clip(img + 0.5, 0, 255).astype(np.uint8), self.lut).astype(np.float32)
        L = img @ np.array([0.299, 0.587, 0.114], np.float32)
        img = L[..., None] + (img - L[..., None]) * 1.08
        bl = cv2.GaussianBlur(img, (0, 0), 1.3)
        img = img * 1.55 - bl * 0.55
        return np.clip(img, 0, 255)

# ---------------------------------------------------------------- captions
WORDS = [w for w in json.load(open('data/vo_B_words.json')) if not w['text'].startswith('[')]
VOCH = [(0.00, 3.61, 0.40), (3.61, 10.12, 4.20), (10.12, 16.00, 11.00), (16.00, 19.23, 17.25), (19.23, 22.05, 20.85)]
def tl(ts):
    for s, e, T in VOCH:
        if s <= ts < e + 0.2: return T + (ts - s)
CHUNK_IDX = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20], [21, 22],
             [23, 24, 25, 26, 27], [28, 29], [30, 31, 32, 33], [34, 35, 36, 37, 38], [39, 40, 41, 42, 43],
             [44, 45, 46, 47], [48, 49], [50], [51], [52, 53], [54, 55, 56, 57], [58, 59], [60, 61, 62], [63, 64, 65]]
NB = ' '
CHUNKS = []
for idx in CHUNK_IDX:
    toks = []
    for i in idx:
        w = WORDS[i]; txt = w['text'].replace('...', '…')
        st, en = tl(w['start']) - 0.06, tl(w['end'])
        if txt in ('!', ':', '?') and toks:
            toks[-1][0] += NB + txt; toks[-1][2] = en
        else:
            toks.append([txt, st, en])
    CHUNKS.append(toks)
for ci, toks in enumerate(CHUNKS):
    start = toks[0][1] - 0.04
    nxt = CHUNKS[ci + 1][0][1] - 0.04 if ci + 1 < len(CHUNKS) else 1e9
    end = min(nxt, toks[-1][2] + 0.45)
    CHUNKS[ci] = dict(toks=toks, start=start, end=end, joined=(nxt - toks[-1][2] < 0.5))
CF = font('InterDisplay-ExtraBold.otf', 70)
CAP_Y, CAP_MAXW, LINE_H = 1380, 940, 90
SPACE = CF.getlength(' ')

def layout(toks):
    ws = [CF.getlength(t[0]) for t in toks]
    total = sum(ws) + SPACE * (len(ws) - 1)
    lines = [list(range(len(toks)))]
    if total > CAP_MAXW and len(toks) > 1:
        best = None
        for cut in range(1, len(toks)):
            a = sum(ws[:cut]) + SPACE * (cut - 1); b = sum(ws[cut:]) + SPACE * (len(ws) - cut - 1)
            if best is None or max(a, b) < best[0]: best = (max(a, b), cut)
        lines = [list(range(best[1])), list(range(best[1], len(toks)))]
    pos = {}
    bw_, bh_ = 1040, LINE_H * len(lines) + 40
    for li, ln in enumerate(lines):
        lw = sum(ws[i] for i in ln) + SPACE * (len(ln) - 1)
        x = (bw_ - lw) / 2; y = 20 + li * LINE_H
        for i in ln:
            pos[i] = (x, y, ws[i]); x += ws[i] + SPACE
    return pos, (bw_, bh_)

ASC = CF.getbbox('ÉAÊbdhkl')[1]; DESC = CF.getbbox('gjpqy')[3]
def caption_rgba(ch, t):
    toks = ch['toks']; pos, (bw_, bh_) = layout(toks)
    active = 0
    for i, tk in enumerate(toks):
        if t >= tk[1]: active = i
    im = Image.new('RGBA', (bw_, bh_), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # pill (slides from previous word)
    def rect(i):
        x, y, w = pos[i]
        return (x - 16, y + ASC - 12, x + w + 16, y + DESC + 10)
    r1 = rect(active)
    if active > 0:
        u = e_out3((t - toks[active][1]) / 0.09)
        r0 = rect(active - 1); r = tuple(a + (b - a) * u for a, b in zip(r0, r1))
    else:
        r = r1
    if t >= toks[0][1]:
        d.rounded_rectangle(r, radius=16, fill=RED + (255,))
    for i, tk in enumerate(toks):
        x, y, w = pos[i]
        a = 255 if (i <= active and t >= tk[1]) else 140
        d.text((x, y), tk[0], font=CF, fill=(255, 255, 255, a))
    return np.asarray(im, np.float32)

def draw_caption(frame, t):
    for ch in CHUNKS:
        if ch['start'] <= t < ch['end']:
            a_in = c01((t - ch['start']) / 0.08)
            sc = 0.86 + 0.14 * e_back((t - ch['start']) / 0.16)
            a_out = 1.0 if ch['joined'] else c01((ch['end'] - t) / 0.10)
            over_scaled(frame, caption_rgba(ch, t), 540, CAP_Y, sc, a_in * a_out)
            return

# ---------------------------------------------------------------- end card
def text_rgba(txt, fnt, fill=(255, 255, 255, 255), pad=10):
    l, tp, r, b = fnt.getbbox(txt)
    im = Image.new('RGBA', (int(r - l) + 2 * pad, int(b - tp) + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((pad - l, pad - tp), txt, font=fnt, fill=fill)
    return np.asarray(im, np.float32)
F_H1 = font('InterDisplay-Bold.otf', 66)
F_H2 = font('InterDisplay-Medium.otf', 42)
F_CTA = font('InterDisplay-Bold.otf', 46)
F_URL = font('InterDisplay-SemiBold.otf', 40)
END_L1 = text_rgba('Commandez directement', F_H1)
END_L2 = text_rgba('sur le site.', F_H1)
END_S1 = text_rgba('Un expert Auto 24 valide', F_H2, (255, 255, 255, 205))
END_S2 = text_rgba('votre commande avec vous.', F_H2, (255, 255, 255, 205))
def cta_rgba():
    t = text_rgba('Commander maintenant  →', F_CTA)
    h, w = t.shape[:2]
    pw, ph = w + 84, 108
    im = Image.new('RGBA', (pw * 4, ph * 4), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle([0, 0, pw * 4 - 1, ph * 4 - 1], radius=ph * 2, fill=RED + (255,))
    pill = np.asarray(im.resize((pw, ph), Image.LANCZOS), np.float32).copy()
    ox, oy = (pw - w) // 2, (ph - h) // 2 + 1
    a = t[..., 3:4] / 255
    reg = pill[oy:oy + h, ox:ox + w]
    reg[..., :3] = reg[..., :3] * (1 - a) + t[..., :3] * a
    return pill
CTA = cta_rgba()
URL_IMG = text_rgba(URL, F_URL, (255, 255, 255, 235)) if URL else None

def draw_end(frame, t):
    u = t - END_T0
    if u < 0: return
    glow = 0.10 + 0.22 * math.exp(-u / 0.35) * c01(u / 0.05)
    frame += END_GLOW * glow
    np.clip(frame, 0, 255, out=frame)
    over_scaled(frame, BIGLOGO, 540, 712, 1.0 + 0.20 * (1 - e_back(u / 0.45, 1.3)), c01(u / 0.10))
    bar = e_out3((u - 0.22) / 0.35) * 150
    if bar > 2:
        x0, x1 = int(540 - bar / 2), int(540 + bar / 2)
        frame[820:826, x0:x1] = np.array(RED, np.float32)
    for img, y, t0 in ((END_L1, 900, 0.30), (END_L2, 974, 0.38), (END_S1, 1062, 0.55), (END_S2, 1112, 0.62)):
        p = e_out3((u - t0) / 0.38)
        if p > 0: over_scaled(frame, img, 540, y + 26 * (1 - p), 1.0, p)
    p = (u - 0.85) / 0.42
    if p > 0:
        pulse = 0.022 * (0.5 - 0.5 * math.cos(2 * math.pi * max(0, u - 1.6) / 1.25))
        over_scaled(frame, CTA, 540, 1236, (0.82 + 0.18 * e_back(p)) * (1 + pulse), c01(p * 2.5))
    if URL_IMG is not None:
        p = e_out3((u - 1.10) / 0.4)
        if p > 0: over_scaled(frame, URL_IMG, 540, 1342, 1.0, p)

# ---------------------------------------------------------------- frame assembly
def compose(t, content, card_scale=1.0, card_alpha=1.0):
    frame = BG.copy()
    if content is not None and card_alpha > 0:
        if card_scale == 1.0:
            sx, sy = CX - PADS, CY - PADS
            x0, y0 = max(0, sx), max(0, sy)
            x1, y1 = min(W, sx + SHADOW.shape[1]), min(H, sy + SHADOW.shape[0])
            reg = frame[y0:y1, x0:x1]
            reg *= (1 - SHADOW[y0 - sy:y1 - sy, x0 - sx:x1 - sx, None] * card_alpha)
            m = MASK[..., None] * card_alpha
            reg2 = frame[CY:CY + CH, CX:CX + CW]
            reg2 *= (1 - m); reg2 += content * m
            reg2 += (255 - reg2) * RIM[..., None] * card_alpha
        else:
            rgba = np.dstack([content, MASK * 255])
            over_scaled(frame, rgba, CX + CW / 2, CY + CH / 2, card_scale, card_alpha)
    # top logo during the main part
    la = c01((t - 4.38) / 0.30) * c01((25.10 - t) / 0.18)
    if la > 0: over(frame, TOPLOGO, 540 - TOPLOGO.shape[1] // 2, 300 - TOPLOGO.shape[0] // 2, la)
    draw_caption(frame, t)
    draw_end(frame, t)
    return frame

def seg_of(t):
    for i, s in enumerate(SEGS):
        if s[0] <= t < s[1]: return i
    return None

def run(mode, arg):
    check_boxes()
    if mode == 'stills':
        times = [float(x) for x in arg.split(',')]
        cache = {}
        for t in times:
            si = seg_of(t)
            content = None
            if si is not None:
                if si not in cache: cache = {si: Shot(si)}
                content = cache[si].content(t)
            elif t < END_T0 + 0.12:
                last = Shot(len(SEGS) - 1); content = last.content(SEGS[-1][1] - 1 / FPS)
            cs, ca = card_anim(t)
            fr = compose(t, content, cs, ca)
            Image.fromarray(np.clip(fr + 0.5, 0, 255).astype(np.uint8)).save(f'render/still_{t:05.2f}.png')
            print('still', t, si)
        return
    out = arg
    audio = 'render/audio_final.wav'
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
           '-i', audio, '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd,format=yuv420p',
           '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-level', '4.2', '-g', '60',
           '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
           '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-t', f'{TOTAL:.3f}', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    shot = None; last_content = None
    for i in range(NF):
        t = i / FPS
        si = seg_of(t)
        if si is not None:
            if shot is None or shot.si != si:
                shot = None; shot = Shot(si)
            content = shot.content(t); last_content = content
        else:
            content = last_content
        cs, ca = card_anim(t)
        fr = compose(t, content if ca > 0 else None, cs, ca)
        p.stdin.write(np.clip(fr + 0.5, 0, 255).astype(np.uint8).tobytes())
        if i % 60 == 0: print(f'frame {i}/{NF}', flush=True)
    p.stdin.close(); p.wait()
    print('done', out, p.returncode)

def card_anim(t):
    if t < END_T0 - 0.08: return 1.0, 1.0
    u = (t - (END_T0 - 0.08)) / 0.18
    return 1.0 - 0.08 * e_out3(u), 1.0 - c01(u)

if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2])
