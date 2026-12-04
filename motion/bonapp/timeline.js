// ─────────────────────────────────────────────────────────────────────────────
//  TIMELINE — tout le montage de la vidéo est décrit ici.
//  Pour refaire une vidéo du même style : changer les enregistrements
//  (sources.json), puis ajuster SCREEN, TAPS, KEYS et END ci-dessous.
//
//  Unités : temps en secondes, angles en degrés, distances en mm
//  (le téléphone mesure 71,6 × 147,6 mm). u/v = position sur l'écran du
//  téléphone, de 0 à 1 (0,0 = coin haut gauche).
// ─────────────────────────────────────────────────────────────────────────────

export const FPS = 30;
export const DURATION = 17.2;

// ── Mouvements caméra / téléphone (calqués sur la vidéo d'inspiration) ──────
// Chaque clé reprend les valeurs de la précédente si elles ne sont pas données.
// rx/ry/rz : rotation du téléphone · tu/tv : point de l'écran visé par la caméra
// dist : distance caméra · roll : inclinaison caméra · ap : flou de profondeur
// float : intensité du flottement · shift : décale le cadre vers le haut (fin)
export const KEYS = [
  // 1. Téléphone de face qui flotte (héro du site)
  { t: 0.0, rx: 10, ry: -26, rz: -5, px: 0, py: 0, tu: 0.5, tv: 0.5, dist: 610, az: 0, el: 0, roll: 0, ap: 0.8, float: 1, shift: 0 },
  { t: 2.15, ease: 'outCubic', rx: 5, ry: 14, rz: 2, dist: 485 },
  // 2. Bascule de profil
  { t: 2.9, ease: 'inOutCubic', rx: 12, ry: -66, rz: -12, dist: 445, roll: -3 },
  // 3. Plongée en gros plan sur le tableau de bord (commande qui arrive)
  { t: 3.7, ease: 'inOutExpo', rx: 26, ry: -32, rz: -12, tu: 0.3, tv: 0.4, dist: 140, roll: -6, ap: 2.2, float: 0.35 },
  { t: 5.2, ease: 'linear', rx: 22, ry: -25, rz: -10, tu: 0.34, tv: 0.43, dist: 122, roll: -4 },
  // 4. Travelling le long de l'écran (menu QR, 0 FCFA, Mobile Money)
  { t: 7.0, ease: 'inOutCubic', rx: 30, ry: 24, rz: 9, tu: 0.5, tv: 0.62, dist: 215, roll: 5, ap: 1.6, float: 0.45 },
  // 5. Recul, le téléphone tourne pendant que la page défile
  { t: 8.45, ease: 'inOutSine', rx: 14, ry: 40, rz: 12, tu: 0.5, tv: 0.5, dist: 520, roll: 0, ap: 0.8, float: 0.9 },
  // 6. Zoom éclair de face sur l'offre Pro + tap
  { t: 9.2, ease: 'inOutExpo', rx: 4, ry: 6, rz: 0, tu: 0.5, tv: 0.4, dist: 192, ap: 2.6, float: 0.25 },
  { t: 10.46, ease: 'linear', rx: 2, ry: -4, rz: 1, tu: 0.5, tv: 0.45, dist: 165 },
  // 7. Tour complet rapide (whip) → page d'inscription
  { t: 11.26, ease: 'inOutQuint', rx: 6, ry: -364, rz: -3, tu: 0.5, tv: 0.5, dist: 470, ap: 0.8, float: 1 },
  // 8. Retour face caméra, descente vers « Créer mon restaurant »
  { t: 12.4, ease: 'outCubic', rx: 8, ry: -350, rz: 2, tu: 0.5, tv: 0.66, dist: 300, ap: 1.2, float: 0.6 },
  { t: 13.3, ease: 'linear', rx: 6, ry: -354, rz: 1, tu: 0.5, tv: 0.7, dist: 282 },
  // 9. Plan de fin : le téléphone recule et monte, le logo apparaît dessous
  { t: 14.4, ease: 'inOutCubic', rx: 10, ry: -340, rz: 3, tu: 0.5, tv: 0.5, dist: 780, shift: 0.19, ap: 0.6, float: 1 },
  { t: 17.2, ease: 'linear', rx: 8, ry: -324, rz: 2 },
];

// ── Contenu de l'écran ──────────────────────────────────────────────────────
// Entre t0 et t1 (temps de la vidéo), on lit l'enregistrement 'src' de la
// seconde 'from' à la seconde 'to' (temps de l'enregistrement d'origine).
// from = to : image figée. 'ease' adoucit le défilement.
export const SCREEN = [
  { t0: 0.0, t1: 2.2, src: 'landing', from: 4.83, to: 5.9, ease: 'outSine' },      // héro « Fini le menu taché »
  { t0: 2.2, t1: 3.6, src: 'landing', from: 5.9, to: 7.53, ease: 'inOutSine' },    // défile vers le tableau de bord
  { t0: 3.6, t1: 4.6, src: 'landing', from: 7.53, to: 8.2, ease: 'outSine' },      // nouvelle commande en direct
  { t0: 4.6, t1: 5.25, src: 'landing', from: 8.2, to: 8.2 },
  { t0: 5.25, t1: 7.0, src: 'landing', from: 8.2, to: 11.6, ease: 'inSine' },      // menu QR + 0 FCFA / 1 clic
  { t0: 7.0, t1: 8.82, src: 'landing', from: 11.6, to: 15.37 },                     // « Le rush, c'est en cuisine »
  { t0: 8.82, t1: 10.86, src: 'signup', from: 2.067, to: 2.067 },                   // offre Pro 35 000 FCFA
  { t0: 10.86, t1: 11.7, src: 'signup', from: 7.1, to: 7.45, ease: 'outSine' },    // « Ton restaurant en ligne »
  { t0: 11.7, t1: 12.65, src: 'signup', from: 7.45, to: 9.967, ease: 'inOutSine' }, // descend au formulaire
  { t0: 12.65, t1: 99, src: 'signup', from: 9.967, to: 9.967 },                     // « Créer mon restaurant »
];

// ── Taps à l'écran (cercle de toucher + bouton pressé + contour lumineux) ───
export const TAPS = [
  { // la nouvelle commande #0427 qui vient d'arriver
    t: 4.75, u: 0.29, v: 0.395, until: 5.25,
    ring: { x0: 0.095, y0: 0.351, x1: 0.485, y1: 0.44, r: 0.022, color: '#E2502A', width: 0.007 },
  },
  { // « Passer au Pro »
    t: 9.84, u: 0.5, v: 0.481, until: 10.86,
    press: { x0: 0.106, y0: 0.455, x1: 0.894, y1: 0.507, r: 0.026 },
    ring: { x0: 0.035, y0: 0.237, x1: 0.965, y1: 0.934, r: 0.045, color: '#F2642F', width: 0.008, glow: 1 },
  },
  { // « Créer mon restaurant »
    t: 12.9, u: 0.52, v: 0.841, until: 99,
    press: { x0: 0.095, y0: 0.815, x1: 0.905, y1: 0.867, r: 0.026 },
  },
];

// ── Carte de fin (logo + promesse + bouton) ─────────────────────────────────
export const END = {
  start: 13.93,        // début de l'apparition des textes
  stagger: 0.13,       // décalage entre chaque ligne
  tagline: 'Ton restaurant en ligne,',
  hand: 'avant ce soir !',
  cta: 'Commencer gratuitement',
  small: ['Gratuit pour démarrer', 'Sans carte bancaire'],
};

// ── Sons (utilisés par mix.mjs) ─────────────────────────────────────────────
// La musique (117,5 BPM) démarre à MUSIC.offset : ses temps forts tombent alors
// sur 2.18 · 3.20 · 4.74 · 5.25 · 8.82 (drop) · 9.84 · 10.86 · 12.90 · 13.93 s.
// 'at' = instant où le pic du son doit tomber.
export const MUSIC = { file: 'music', offset: 0.19, gain: -2, fadeOut: 0.35 };
export const AUDIO = [
  { file: 'whoosh_b', at: 2.6, gain: -10 },  // bascule de profil
  { file: 'whoosh_a', at: 3.25, gain: -5 },  // plongée gros plan
  { file: 'tap', at: 4.74, gain: -2 },
  { file: 'whoosh_c', at: 6.0, gain: -11 },  // travelling
  { file: 'whoosh_a', at: 8.8, gain: -3 },   // zoom éclair Pro (sur le drop)
  { file: 'tap', at: 9.84, gain: -2 },
  { file: 'whip', at: 10.86, gain: -3 },     // tour complet
  { file: 'tap', at: 12.9, gain: -2 },
  { file: 'impact', at: 13.93, gain: -4 },   // logo
];
// Voix off (version optionnelle) : extrait [from, to] de audio/voice.mp3 placé à 'at'
export const VOICE = [
  { from: 0.08, to: 2.62, at: 0.35 },  // « Fini le menu taché. Fini le cahier. »
  { from: 2.62, to: 5.98, at: 3.0 },   // « Avec BonApp, les commandes arrivent en cuisine, en direct. »
  { from: 5.98, to: 8.18, at: 6.45 },  // « Menu QR code, paiement Mobile Money. »
  { from: 8.18, to: 9.56, at: 11.25 }, // « Prêt en dix minutes. »
  { from: 9.56, to: 12.9, at: 13.88 }, // « BonApp. Ton restaurant en ligne… avant ce soir ! »
];

// ─────────────────────────────────────────────────────────────────────────────
//  Moteur d'interpolation (rien à modifier ci-dessous pour une nouvelle vidéo)
// ─────────────────────────────────────────────────────────────────────────────

export const EASE = {
  linear: (x) => x,
  inSine: (x) => 1 - Math.cos((x * Math.PI) / 2),
  outSine: (x) => Math.sin((x * Math.PI) / 2),
  inOutSine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  outCubic: (x) => 1 - Math.pow(1 - x, 3),
  inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  inOutQuint: (x) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
  outExpo: (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  inOutExpo: (x) =>
    x === 0 ? 0 : x === 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2,
  outBack: (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2),
};

const PARAMS = ['rx', 'ry', 'rz', 'px', 'py', 'tu', 'tv', 'dist', 'az', 'el', 'roll', 'ap', 'float', 'shift'];

// Complète chaque clé avec les valeurs héritées.
const FULL = (() => {
  const out = [];
  let prev = {};
  for (const k of KEYS) {
    const full = { ...prev, ...k };
    out.push(full);
    prev = full;
  }
  return out;
})();

const lerp = (a, b, x) => a + (b - a) * x;

export function stateAt(t) {
  let s;
  if (t <= FULL[0].t) s = { ...FULL[0] };
  else if (t >= FULL[FULL.length - 1].t) s = { ...FULL[FULL.length - 1] };
  else {
    let i = 0;
    while (FULL[i + 1].t < t) i++;
    const a = FULL[i];
    const b = FULL[i + 1];
    const x = (EASE[b.ease || 'inOutCubic'])((t - a.t) / (b.t - a.t));
    s = {};
    for (const p of PARAMS) s[p] = lerp(a[p], b[p], x);
  }
  // Flottement organique (comme un objet en apesanteur)
  const f = s.float;
  const TAU = Math.PI * 2;
  s.rx += f * 2.2 * Math.sin(TAU * 0.19 * t + 1.0);
  s.ry += f * 3.0 * Math.sin(TAU * 0.15 * t);
  s.rz += f * 1.1 * Math.sin(TAU * 0.12 * t + 2.0);
  s.py += f * 1.6 * Math.sin(TAU * 0.22 * t + 0.5);
  s.t = t;
  return s;
}

// Quel moment de quel enregistrement afficher à l'instant t.
// speed = secondes d'enregistrement par seconde de vidéo (sert au fondu entre images).
export function screenAt(t) {
  const seg = SCREEN.find((s) => t >= s.t0 && t < s.t1) || SCREEN[SCREEN.length - 1];
  const x = Math.min(1, Math.max(0, (t - seg.t0) / (seg.t1 - seg.t0)));
  const e = EASE[seg.ease || 'linear'](x);
  return { src: seg.src, sec: seg.from + (seg.to - seg.from) * e, speed: Math.abs(seg.to - seg.from) / (seg.t1 - seg.t0) };
}
