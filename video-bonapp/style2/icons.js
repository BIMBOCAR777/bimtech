/* Icônes du style 2 (dessinées ici, viewBox 100 × 100). */
"use strict";
const C = {
  orange: "#CF450C", ink: "#1A1410", red: "#E51E50", green: "#2F7A55", gold: "#C9A24A",
  forest: "#1F4D3A", cream: "#FBF7F1", yellow: "#F5A21E", blue: "#2B3A67", grey: "#8A7D72",
};
const sv = (body) => `<svg viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ICONS = {
  moon: sv(`<path d="M62 14 A36 36 0 1 0 86 64 A28 28 0 1 1 62 14 Z" fill="${C.yellow}"/><circle cx="26" cy="22" r="4" fill="${C.ink}"/><circle cx="80" cy="28" r="3" fill="${C.ink}"/>`),
  people: sv(`<circle cx="32" cy="34" r="13" fill="${C.ink}"/><path d="M10 82 c0-18 10-28 22-28 s22 10 22 28 Z" fill="${C.ink}"/><circle cx="68" cy="30" r="14" fill="${C.orange}"/><path d="M44 84 c0-20 11-31 24-31 s24 11 24 31 Z" fill="${C.orange}"/>`),
  notebook: sv(`<rect x="22" y="12" width="60" height="78" rx="8" fill="${C.blue}"/><rect x="32" y="12" width="50" height="78" rx="6" fill="#4A5C9A"/><path d="M42 32 h30 M42 46 h30 M42 60 h20" stroke="#fff" stroke-width="6"/><path d="M22 24 h-7 M22 42 h-7 M22 60 h-7 M22 78 h-7" stroke="${C.ink}" stroke-width="5"/>`),
  chili: sv(`<path d="M30 30 C20 50 30 80 68 88 C78 90 80 82 72 78 C48 68 44 50 48 34 Z" fill="${C.red}"/><path d="M38 30 C40 20 48 16 56 18" stroke="${C.green}" stroke-width="7"/><path d="M30 30 q8 -6 18 4" stroke="${C.green}" stroke-width="7"/>`),
  question: sv(`<circle cx="50" cy="50" r="38" fill="${C.yellow}"/><path d="M38 38 a12 12 0 1 1 18 10 c-5 3 -6 6 -6 11" stroke="${C.ink}" stroke-width="9"/><circle cx="50" cy="73" r="5" fill="${C.ink}"/>`),
  down: sv(`<path d="M50 12 v68 M22 54 l28 28 l28 -28" stroke="${C.red}" stroke-width="12"/>`),
  ghost: sv(`<path d="M24 86 V44 a26 26 0 0 1 52 0 V86 l-9 -7 l-8 7 l-9 -7 l-9 7 l-8 -7 Z" fill="#D9D4CE"/><circle cx="40" cy="46" r="5" fill="${C.ink}"/><circle cx="60" cy="46" r="5" fill="${C.ink}"/><path d="M44 62 q6 -5 12 0" stroke="${C.ink}" stroke-width="5"/>`),
  clock: sv(`<circle cx="50" cy="54" r="34" stroke="${C.red}" stroke-width="9"/><path d="M50 34 v21 l13 9" stroke="${C.ink}" stroke-width="9"/><path d="M38 12 h24" stroke="${C.ink}" stroke-width="9"/>`),
  chair: sv(`<path d="M30 14 v44 h40 M30 58 v28 M70 58 v28 M30 40 h34 v18" stroke="${C.ink}" stroke-width="9"/><path d="M30 58 h42" stroke="${C.orange}" stroke-width="10"/>`),
  user: sv(`<circle cx="50" cy="34" r="17" fill="${C.ink}"/><path d="M18 88 c0-22 14-34 32-34 s32 12 32 34 Z" fill="${C.ink}"/>`),
  userLost: sv(`<circle cx="44" cy="34" r="16" fill="${C.ink}" opacity=".35"/><path d="M14 88 c0-22 13-33 30-33 s30 11 30 33 Z" fill="${C.ink}" opacity=".35"/><circle cx="72" cy="70" r="20" fill="${C.red}"/><path d="M62 70 h20" stroke="#fff" stroke-width="8"/>`),
  qr: sv(`<rect x="12" y="12" width="32" height="32" rx="5" stroke="${C.ink}" stroke-width="8"/><rect x="56" y="12" width="32" height="32" rx="5" stroke="${C.ink}" stroke-width="8"/><rect x="12" y="56" width="32" height="32" rx="5" stroke="${C.ink}" stroke-width="8"/><rect x="24" y="24" width="8" height="8" fill="${C.ink}"/><rect x="68" y="24" width="8" height="8" fill="${C.ink}"/><rect x="24" y="68" width="8" height="8" fill="${C.ink}"/><path d="M58 58 h10 v10 M82 58 v6 M58 82 h6 M76 76 h10 v10" stroke="${C.orange}" stroke-width="8"/>`),
  phone: sv(`<rect x="28" y="6" width="44" height="88" rx="10" fill="${C.ink}"/><rect x="33" y="16" width="34" height="62" rx="4" fill="${C.forest}"/><rect x="38" y="24" width="24" height="8" rx="3" fill="${C.cream}"/><path d="M38 42 h24 M38 52 h18 M38 62 h22" stroke="${C.cream}" stroke-width="4"/>`),
  check: sv(`<circle cx="50" cy="50" r="40" fill="${C.green}"/><path d="M30 52 l14 14 l28 -30" stroke="#fff" stroke-width="10"/>`),
  bell: sv(`<path d="M24 68 V46 a26 26 0 0 1 52 0 V68 l9 8 H15 Z" fill="${C.orange}"/><circle cx="50" cy="86" r="7" fill="${C.orange}"/><path d="M82 22 a32 32 0 0 1 9 20 M18 22 a32 32 0 0 0 -9 20" stroke="${C.ink}" stroke-width="6"/>`),
  table: sv(`<rect x="10" y="30" width="80" height="14" rx="6" fill="${C.orange}"/><path d="M24 44 v40 M76 44 v40" stroke="${C.ink}" stroke-width="9"/><text x="50" y="25" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="26" fill="${C.ink}">N°5</text>`),
  shield: sv(`<path d="M50 8 L84 20 V48 C84 70 68 84 50 92 C32 84 16 70 16 48 V20 Z" fill="${C.green}"/><path d="M34 50 l11 11 l22 -24" stroke="#fff" stroke-width="9"/>`),
  megaphoneOff: sv(`<path d="M18 40 h14 l34 -20 v60 l-34 -20 h-14 Z" fill="${C.ink}"/><path d="M30 60 l6 22 h10 l-5 -22" fill="${C.ink}"/><path d="M12 12 L88 88" stroke="${C.red}" stroke-width="10"/>`),
  runnerOff: sv(`<circle cx="58" cy="16" r="9" fill="${C.ink}"/><path d="M40 40 l16 -8 l10 18 l14 4 M56 32 l-8 30 l-16 10 M48 62 l16 10 l-2 18" stroke="${C.ink}" stroke-width="9"/><path d="M12 12 L88 88" stroke="${C.red}" stroke-width="10"/>`),
  smile: sv(`<circle cx="50" cy="50" r="40" fill="${C.yellow}"/><circle cx="36" cy="42" r="6" fill="${C.ink}"/><circle cx="64" cy="42" r="6" fill="${C.ink}"/><path d="M32 60 q18 18 36 0" stroke="${C.ink}" stroke-width="8"/>`),
  chef: sv(`<path d="M28 44 a12 12 0 0 1 6 -22 a16 16 0 0 1 32 0 a12 12 0 0 1 6 22 v12 h-44 Z" fill="#fff" stroke="${C.ink}" stroke-width="6"/><rect x="28" y="56" width="44" height="10" fill="${C.ink}"/><path d="M36 76 q14 10 28 0" stroke="${C.ink}" stroke-width="7"/>`),
  gift: sv(`<rect x="16" y="40" width="68" height="48" rx="8" fill="${C.orange}"/><rect x="10" y="28" width="80" height="18" rx="6" fill="${C.orange}"/><path d="M50 28 v60" stroke="#fff" stroke-width="8"/><path d="M50 28 c-6 -16 -26 -16 -22 -2 M50 28 c6 -16 26 -16 22 -2" stroke="${C.ink}" stroke-width="6"/>`),
  menuStain: sv(`<rect x="20" y="10" width="60" height="80" rx="8" fill="#FFF7EA" stroke="${C.ink}" stroke-width="5"/><path d="M32 26 h36 M32 38 h28" stroke="${C.ink}" stroke-width="5"/><path d="M50 46 C64 44 74 54 70 66 C68 78 54 84 44 78 C34 74 30 60 38 52 C41 48 45 47 50 46 Z" fill="#B8742E" opacity=".85"/><circle cx="76" cy="50" r="5" fill="#B8742E" opacity=".85"/><circle cx="30" cy="80" r="4" fill="#B8742E" opacity=".85"/>`),
  plus: sv(`<circle cx="50" cy="50" r="40" fill="${C.ink}"/><path d="M50 30 v40 M30 50 h40" stroke="#fff" stroke-width="10"/>`),
  arrowUp: sv(`<path d="M50 86 V18 M24 44 L50 16 L76 44" stroke="#fff" stroke-width="12"/>`),
  flame: sv(`<path d="M50 8 C58 28 78 36 78 60 A28 28 0 0 1 22 60 C22 46 30 38 36 30 C38 42 44 46 48 46 C46 32 44 22 50 8 Z" fill="${C.orange}"/><path d="M50 52 C56 60 62 64 62 72 A12 12 0 0 1 38 72 C38 64 46 60 50 52 Z" fill="${C.yellow}"/>`),
  scooter: sv(`<circle cx="24" cy="72" r="12" stroke="${C.ink}" stroke-width="8"/><circle cx="78" cy="72" r="12" stroke="${C.ink}" stroke-width="8"/><path d="M24 72 h30 l12 -30 h12 M60 42 h-8" stroke="${C.ink}" stroke-width="8"/><rect x="18" y="34" width="26" height="22" rx="4" fill="${C.orange}"/>`),
  eraser: sv(`<path d="M18 62 L56 24 L82 50 L52 80 H30 Z" fill="${C.red}"/><path d="M18 62 L36 80" stroke="#fff" stroke-width="6"/><path d="M48 88 H86" stroke="${C.ink}" stroke-width="6" stroke-dasharray="6 8"/>`),
  bolt: sv(`<path d="M56 6 L20 56 H46 L40 94 L80 40 H54 Z" fill="${C.yellow}"/>`),
  calm: sv(`<circle cx="50" cy="50" r="40" fill="${C.green}"/><path d="M30 44 q6 -6 12 0 M58 44 q6 -6 12 0" stroke="#fff" stroke-width="7"/><path d="M34 62 q16 14 32 0" stroke="#fff" stroke-width="8"/>`),
  service: sv(`<path d="M14 70 h72" stroke="${C.ink}" stroke-width="8"/><path d="M20 66 a30 30 0 0 1 60 0 Z" fill="${C.orange}"/><circle cx="50" cy="30" r="6" fill="${C.ink}"/><path d="M50 82 v6" stroke="${C.ink}" stroke-width="8"/>`),
  cloche: sv(`<path d="M18 66 a32 32 0 0 1 64 0 Z" stroke="#fff" stroke-width="9"/><path d="M12 74 h76" stroke="#fff" stroke-width="9"/><circle cx="50" cy="28" r="5" fill="#fff"/>`),
  wallclock: sv(`<circle cx="50" cy="50" r="42" fill="#fff" stroke="${C.ink}" stroke-width="6"/><path d="M50 14 v6 M50 80 v6 M14 50 h6 M80 50 h6" stroke="${C.ink}" stroke-width="5"/>`),
};
if (typeof module !== "undefined") module.exports = { ICONS, C };
