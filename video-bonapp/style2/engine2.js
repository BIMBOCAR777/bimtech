/* BonApp — moteur du style 2 (carte crème, mots-clés, tuiles-icônes, sous-titres mot par mot).
 * Tout est une fonction du temps : BA.seek(t) dessine l'image à l'instant t.
 * Les temps des éléments s'écrivent avec les mots de la voix : "cahier", "cahier+0.2", "table#2", "start", "end-0.5" ou un nombre (s après le début de la scène).
 */
"use strict";
const BA = (() => {
  const CARD = { x: 22, y: 250, w: 1036, h: 960 };
  const IMG = "img/";
  let S, T, TOTAL = 0, WORDS = [], SCENES = [], CHUNKS = [], SFX = [], MUSIC = [], ERR = [];
  let stage, card, capEl, tilesEl, overEl, headerEl;
  const all = []; // éléments animés

  // ---------------------------------------------------------------- outils
  const $ = (h) => { const d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstElementChild; };
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const eo = (p) => 1 - Math.pow(1 - cl(p), 3);
  const eio = (p) => { p = cl(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  const spring = (p) => (p <= 0 ? 0 : p >= 1.6 ? 1 : 1 - Math.exp(-7 * p) * Math.cos(9 * p));
  const norm = (w) => w.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const ic = (n) => ICONS[n] || (ERR.push("icône inconnue : " + n), "");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  function resolve(spec, sc) {
    if (spec === undefined || spec === null || spec === "start") return sc.t0;
    if (typeof spec === "number") return sc.t0 + spec;
    const m = String(spec).match(/^\s*([^+#]+?)(?:#(\d+))?\s*([+-]\s*[\d.]+)?\s*$/);
    if (!m) { ERR.push("temps illisible : " + spec); return sc.t0; }
    const off = m[3] ? parseFloat(m[3].replace(/\s/g, "")) : 0;
    const key = m[1].trim();
    if (key === "end") return sc.t1 + off;
    if (key === "start") return sc.t0 + off;
    if (/^-?[\d.]+$/.test(key)) return sc.t0 + parseFloat(key) + off;
    const n = norm(key), occ = m[2] ? parseInt(m[2]) : 1;
    let k = 0;
    for (const w of WORDS) {
      if (w.t < sc.t0 - 0.05 || w.t >= sc.t1) continue;
      if ((w.n.startsWith(n) || w.n2.startsWith(n)) && ++k === occ) return w.t + off;
    }
    ERR.push(`mot introuvable dans la scène ${sc.i + 1} : « ${key} »`);
    return sc.t0 + off;
  }
  const wordEnd = (spec, sc) => { // fin du mot (pour un compteur, une action qui suit la parole)
    const t = resolve(spec, sc);
    const w = WORDS.find((x) => Math.abs(x.t - t) < 1e-6);
    return w ? w.e : t + 0.3;
  };
  const sfx = (name, t, vol = 1) => SFX.push({ name, t: +Math.max(0, t).toFixed(3), vol });

  // ---------------------------------------------------------------- animation générique
  // kind : pop | up | drop | fade | slam | none
  function add(el, parent, o) {
    parent.appendChild(el);
    const it = { el, at: o.at, dur: o.dur || 0.5, kind: o.kind || "pop", out: o.out, rot: o.rot || 0, upd: o.upd, keep: o.keep, base: o.base || "", disp: el.style.display || "" };
    all.push(it);
    return it;
  }
  function apply(it, t) {
    const { el } = it;
    // display:none et pas visibility : un enfant « visible » resterait affiché
    if (t < it.at - 0.001 || (it.out !== undefined && t > it.out + 0.3)) { el.style.display = "none"; return; }
    const p = (t - it.at) / it.dur;
    let op = 1, sc = 1, tx = 0, ty = 0, bl = 0;
    if (it.kind === "pop") { sc = 0.8 + 0.2 * spring(p); op = cl(p * 3); bl = (1 - cl(p * 2.5)) * 10; }
    else if (it.kind === "up") { ty = (1 - spring(p)) * 60; op = cl(p * 3); bl = (1 - cl(p * 2.5)) * 8; }
    else if (it.kind === "drop") { ty = -(1 - spring(p)) * 70; sc = 0.9 + 0.1 * spring(p); op = cl(p * 3); bl = (1 - cl(p * 2.5)) * 6; }
    else if (it.kind === "fade") { op = eo(p); bl = (1 - eo(p)) * 6; }
    else if (it.kind === "slam") { sc = 2.1 - 1.1 * eo(p * 1.5); op = cl(p * 5); }
    if (it.out !== undefined && t > it.out) { const q = cl((t - it.out) / 0.26); op *= 1 - q; bl += q * 14; sc *= 1 - 0.04 * q; }
    el.style.display = op <= 0.002 ? "none" : it.disp; // garde un display:flex d'origine
    el.style.opacity = op.toFixed(3);
    el.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : "none";
    el.style.transform = `${it.base} translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${it.rot}deg)`;
    if (it.upd && op > 0.002) it.upd(t - it.at, t);
  }
  const pos = (o) => `left:${o.x || 0}px;top:${o.y || 0}px;${o.w ? `width:${o.w}px;` : ""}${o.h ? `height:${o.h}px;` : ""}`;

  // bloc mot-clé qui s'ouvre (comme un surligneur)
  function wipe(el, lt, d = 0.35) {
    const p = eo(lt / d);
    el.style.clipPath = `inset(0 ${((1 - p) * 100).toFixed(1)}% 0 0 round 22px)`;
  }

  // ---------------------------------------------------------------- dessins
  function person(x, y, s, o = {}) { // buste (assis derrière une table) ou debout
    const skin = o.skin || "#8D5524", shirt = o.shirt || "#2B3A67";
    const smile = o.smile === "flat" ? `<path d="M-7 -55 h14" stroke="#1A1410" stroke-width="3" stroke-linecap="round"/>`
      : o.smile === "sad" ? `<path d="M-7 -52 q7 -6 14 0" stroke="#1A1410" stroke-width="3" fill="none" stroke-linecap="round"/>`
        : `<path d="M-8 -56 q8 8 16 0" stroke="#1A1410" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const hat = o.hat === "wrap" ? `<path d="M-21 -72 q0 -24 21 -24 q21 0 21 24 q-21 -8 -42 0 Z" fill="${o.wrap || "#CF450C"}"/><circle cx="16" cy="-92" r="8" fill="${o.wrap || "#CF450C"}"/>`
      : o.hat === "toque" ? `<path d="M-17 -74 a9 9 0 0 1 3 -18 a13 13 0 0 1 28 0 a9 9 0 0 1 3 18 Z" fill="#fff" stroke="#1A1410" stroke-width="2.5"/><rect x="-17" y="-78" width="34" height="8" fill="#fff" stroke="#1A1410" stroke-width="2.5"/>` : "";
    const legs = o.stand ? `<rect x="-17" y="8" width="13" height="62" rx="6" fill="#1A1410"/><rect x="4" y="8" width="13" height="62" rx="6" fill="#1A1410"/>` : "";
    return `<g transform="translate(${x},${y}) scale(${s})" ${o.id ? `id="${o.id}"` : ""}>${legs}
      <path d="M-28 12 C-28 -26 -16 -38 0 -38 C16 -38 28 -26 28 12 Z" fill="${shirt}"/>
      <rect x="-6" y="-46" width="12" height="12" fill="${skin}"/>
      <circle cx="0" cy="-62" r="19" fill="${skin}"/>${hat}
      <circle cx="-7" cy="-65" r="2.6" fill="#1A1410"/><circle cx="7" cy="-65" r="2.6" fill="#1A1410"/>${smile}${o.extra || ""}</g>`;
  }
  const bezier = (p0, p1, p2, s) => [(1 - s) ** 2 * p0[0] + 2 * (1 - s) * s * p1[0] + s * s * p2[0], (1 - s) ** 2 * p0[1] + 2 * (1 - s) * s * p1[1] + s * s * p2[1]];
  function lights(w, y0, sag, n, id) {
    const P0 = [-10, y0], P1 = [w / 2, y0 + sag], P2 = [w + 10, y0 - 10];
    let h = `<path d="M${P0} Q${P1} ${P2}" stroke="#1A1410" stroke-width="2.5" fill="none" opacity=".7"/>`;
    const cols = ["#FFD36B", "#FF8A3D", "#FF5A5A", "#8BE3A8", "#FFE6A0"];
    for (let i = 0; i < n; i++) {
      const [x, y] = bezier(P0, P1, P2, (i + 0.5) / n);
      h += `<circle class="${id}" cx="${x.toFixed(1)}" cy="${(y + 9).toFixed(1)}" r="20" fill="${cols[i % 5]}" opacity=".3"/><circle cx="${x.toFixed(1)}" cy="${(y + 9).toFixed(1)}" r="7" fill="${cols[i % 5]}"/>`;
    }
    return h;
  }
  const twinkle = (root, cls, t) => root.querySelectorAll("." + cls).forEach((c, i) => c.setAttribute("opacity", (0.18 + 0.22 * (0.5 + 0.5 * Math.sin(t * 3.1 + i * 1.7))).toFixed(3)));
  function smoke(root, cls, t, x0, y0) {
    root.querySelectorAll("." + cls).forEach((c, i) => {
      const ph = ((t * 0.55 + i / 4) % 1);
      c.setAttribute("cx", (x0 + Math.sin(ph * 6 + i) * 10).toFixed(1));
      c.setAttribute("cy", (y0 - ph * 120).toFixed(1));
      c.setAttribute("r", (10 + ph * 22).toFixed(1));
      c.setAttribute("opacity", (0.45 * (1 - ph)).toFixed(3));
    });
  }

  const DRAW = {
    // samedi soir au maquis : guirlandes, tables pleines, grill qui fume, la serveuse
    maquis(o, sc) {
      const W = o.w, H = o.h;
      const fill = resolve(o.fullAt, sc), wait = resolve(o.waitressAt, sc);
      const ppl = [[92, 250, "#8D5524", "#2F7A55"], [150, 246, "#6B4226", "#E5A23D"], [208, 252, "#C68642", "#2B3A67"],
        [372, 256, "#6B4226", "#E51E50"], [430, 250, "#8D5524", "#F5F0E6"], [488, 256, "#C68642", "#1F4D3A"], [270, 258, "#6B4226", "#9B5DE5"]];
      let h = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="mq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#21130C"/><stop offset=".65" stop-color="#3C2417"/><stop offset="1" stop-color="#5A3621"/></linearGradient>
        <radialGradient id="cg"><stop offset="0" stop-color="#FFB25C"/><stop offset="1" stop-color="#FF6A1F" stop-opacity="0"/></radialGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#mq)"/><circle cx="${W - 60}" cy="58" r="24" fill="#F5E6B8" opacity=".9"/>
        ${lights(W, 30, 70, 13, "bl")}<rect y="${H - 92}" width="${W}" height="92" fill="#4A2C1B"/>`;
      ppl.forEach((p, i) => { h += `<g class="pp" data-i="${i}">${person(p[0], p[1], 0.95, { skin: p[2], shirt: p[3] })}</g>`; });
      h += `<ellipse cx="150" cy="282" rx="104" ry="20" fill="#A2683F"/><rect x="138" y="290" width="24" height="70" fill="#7A4A2B"/>
        <ellipse cx="430" cy="288" rx="104" ry="20" fill="#A2683F"/><rect x="418" y="296" width="24" height="70" fill="#7A4A2B"/>
        <g id="grill"><ellipse cx="${W - 34}" cy="300" rx="60" ry="40" fill="url(#cg)" opacity=".8"/><rect x="${W - 86}" y="292" width="104" height="22" rx="6" fill="#2B2B2B"/><rect x="${W - 80}" y="286" width="92" height="8" rx="3" fill="#FF7A2E"/>
        <rect x="${W - 76}" y="314" width="10" height="60" fill="#2B2B2B"/><rect x="${W - 2}" y="314" width="10" height="60" fill="#2B2B2B"/>
        <circle class="sm" r="12" fill="#cfc6bd"/><circle class="sm" r="12" fill="#cfc6bd"/><circle class="sm" r="12" fill="#cfc6bd"/><circle class="sm" r="12" fill="#cfc6bd"/></g>
        <g id="fanta">${person(300, 300, 1.25, { skin: "#8D5524", shirt: "#E8A33D", hat: "wrap", wrap: "#CF450C", stand: true,
          extra: `<rect x="20" y="-30" width="30" height="38" rx="4" fill="#FFFDF6" stroke="#1A1410" stroke-width="2.5" transform="rotate(-12 35 -11)"/><path d="M26 -20 h16 M26 -12 h14" stroke="#22336B" stroke-width="2.5" transform="rotate(-12 35 -11)"/>` })}</g></svg>`;
      const el = $(`<div>${h}</div>`);
      const pp = [...el.querySelectorAll(".pp")], fanta = el.querySelector("#fanta");
      return { el, upd(lt, t) {
        twinkle(el, "bl", t);
        smoke(el, "sm", t, W - 34, 270);
        pp.forEach((g, i) => { const a = sc.t0 + (fill - sc.t0) * (i / (pp.length - 1)) - 0.25; const p = spring((t - a) / 0.45);
          g.style.opacity = cl((t - a) / 0.15); g.style.transform = `translateY(${((1 - p) * 30).toFixed(1)}px)`; });
        const pf = spring((t - wait) / 0.5);
        fanta.style.opacity = cl((t - wait) / 0.15);
        fanta.style.transform = `translateX(${((1 - pf) * 120).toFixed(1)}px)`;
      } };
    },
    // le cahier : lignes écrites à la main, ratures, entourage, ligne qui disparaît
    notebook(o, sc) {
      const fs = o.size || 58;
      let h = `<div class="nb">`;
      (o.stains || []).forEach((s) => { h += `<div class="${s.k || "stain"}" style="left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px"></div>`; });
      o.lines.forEach((ln, i) => {
        let txt = esc(ln.text);
        if (ln.circle) txt = txt.replace(esc(ln.circle), `<span class="circ">${esc(ln.circle)}<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M6 22 C4 6 40 2 62 4 C88 6 98 14 96 24 C94 36 60 39 36 37 C14 35 2 28 8 16" fill="none" stroke="#E51E50" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg></span>`);
        h += `<div class="ln" data-i="${i}" style="top:${ln.y}px;font-size:${ln.size || fs}px;${ln.color ? `color:${ln.color};` : ""}"><span class="w">${txt}</span>${ln.strike ? `<svg class="scr" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 11 L100 9" stroke="#22336B" stroke-width="2.2" fill="none" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>` : ""}</div>`;
      });
      h += `</div>`;
      const el = $(h);
      const L = o.lines.map((ln, i) => {
        const node = el.querySelector(`.ln[data-i="${i}"]`);
        const at = ln.at === "pre" ? -1e9 : resolve(ln.at, sc);
        const wd = Math.min(1.2, Math.max(0.55, ln.text.length * 0.035));
        if (ln.at !== "pre" && o.sound !== false) sfx("scribble", at, 0.9);
        return { node, w: node.querySelector(".w"), at, wd, strike: ln.strike ? (ln.strike === "pre" ? -1e9 : resolve(ln.strike, sc)) : null,
          circ: ln.circle ? resolve(ln.circleAt, sc) : null, gone: ln.goneAt ? resolve(ln.goneAt, sc) : null,
          sp: node.querySelector(".scr path"), cp: node.querySelector(".circ path") };
      });
      L.forEach((l) => { if (l.circ !== null) sfx("scribble", l.circ, 0.6); });
      return { el, upd(lt, t) {
        L.forEach((l) => {
          const p = cl((t - l.at) / l.wd);
          l.node.style.visibility = p <= 0 ? "hidden" : "visible";
          l.w.style.clipPath = `inset(-20px ${((1 - p) * 100).toFixed(1)}% -20px -10px)`;
          if (l.sp) l.sp.setAttribute("stroke-dashoffset", (100 - 100 * eo((t - l.strike) / 0.35)).toFixed(1));
          if (l.cp) l.cp.setAttribute("stroke-dashoffset", (100 - 100 * eo((t - l.circ) / 0.5)).toFixed(1));
          if (l.gone !== null) { const q = cl((t - l.gone) / 0.7);
            l.node.style.opacity = (1 - q).toFixed(3); l.node.style.filter = q > 0 ? `blur(${(q * 9).toFixed(2)}px)` : "none";
            l.node.style.letterSpacing = `${(q * 14).toFixed(1)}px`; l.node.style.transform = `translateY(${(-q * 26).toFixed(1)}px)`; }
        });
      } };
    },
    // le client attend, se lève et part ; la chaise reste vide
    waiting(o, sc) {
      const W = o.w, H = o.h;
      const c0 = resolve(o.clockFrom, sc), c1 = wordEnd(o.clockTo, sc), up = resolve(o.leaveAt, sc);
      const h = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E7D3"/><stop offset="1" stop-color="#EBD3B5"/></linearGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#wl)"/><rect y="${H - 110}" width="${W}" height="110" fill="#C89B6E"/>
        <g transform="translate(${W - 95},78)"><circle r="52" fill="#fff" stroke="#1A1410" stroke-width="6"/><path d="M0 -40 v8 M0 32 v8 M-40 0 h8 M32 0 h8" stroke="#1A1410" stroke-width="5"/>
          <line id="mh" x1="0" y1="0" x2="0" y2="-36" stroke="#E51E50" stroke-width="6" stroke-linecap="round"/><line id="hh" x1="0" y1="0" x2="0" y2="-22" stroke="#1A1410" stroke-width="7" stroke-linecap="round"/><circle r="6" fill="#1A1410"/></g>
        <g id="chair"><rect x="96" y="210" width="16" height="120" rx="6" fill="#7A4A2B"/><rect x="96" y="268" width="96" height="16" rx="6" fill="#7A4A2B"/><rect x="176" y="284" width="14" height="66" fill="#7A4A2B"/><rect x="98" y="284" width="14" height="66" fill="#7A4A2B"/></g>
        <g id="ibra">${person(152, 270, 1.15, { skin: "#6B4226", shirt: "#2B3A67", smile: "sad", id: "ib" })}</g>
        <ellipse cx="${W / 2 + 70}" cy="262" rx="150" ry="22" fill="#A2683F"/><rect x="${W / 2 + 58}" y="272" width="24" height="88" fill="#7A4A2B"/>
        <ellipse cx="${W / 2 + 70}" cy="250" rx="46" ry="10" fill="#fff" stroke="#d8cfc4" stroke-width="3"/><rect x="${W / 2 + 140}" y="214" width="22" height="38" rx="5" fill="#E51E50" opacity=".85"/></svg>`;
      const el = $(`<div>${h}</div>`);
      const mh = el.querySelector("#mh"), hh = el.querySelector("#hh"), ib = el.querySelector("#ibra");
      for (let k = c0; k < c1; k += 0.22) sfx("tick", k, 0.7);
      return { el, upd(lt, t) {
        const p = eio((t - c0) / (c1 - c0));
        mh.setAttribute("transform", `rotate(${(p * 240).toFixed(1)})`);
        hh.setAttribute("transform", `rotate(${(30 + p * 20).toFixed(1)})`);
        const s = eo((t - up) / 0.35), w = eio((t - up - 0.3) / 1.1);
        ib.style.transform = `translate(${(w * (W - 60)).toFixed(1)}px, ${(-s * 30).toFixed(1)}px)`;
        ib.style.opacity = (1 - cl((t - up - 0.9) / 0.5)).toFixed(3);
      } };
    },
    // au service : Moussa sourit au grill, Awa traverse la salle tranquillement
    service(o, sc) {
      const W = o.w, H = o.h;
      const h = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="sv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7C2"/><stop offset="1" stop-color="#F4C489"/></linearGradient>
        <radialGradient id="sg"><stop offset="0" stop-color="#FFB25C"/><stop offset="1" stop-color="#FF6A1F" stop-opacity="0"/></radialGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#sv)"/>${lights(W, 24, 60, 17, "sl")}<rect y="${H - 90}" width="${W}" height="90" fill="#D9A36A"/>
        <ellipse cx="200" cy="300" rx="110" ry="50" fill="url(#sg)" opacity=".7"/><rect x="110" y="292" width="190" height="26" rx="8" fill="#2B2B2B"/><rect x="118" y="285" width="174" height="9" rx="4" fill="#FF7A2E"/>
        <rect x="124" y="318" width="12" height="70" fill="#2B2B2B"/><rect x="274" y="318" width="12" height="70" fill="#2B2B2B"/>
        <circle class="ss" r="12" fill="#e9dfd2"/><circle class="ss" r="12" fill="#e9dfd2"/><circle class="ss" r="12" fill="#e9dfd2"/><circle class="ss" r="12" fill="#e9dfd2"/>
        ${person(380, 300, 1.35, { skin: "#6B4226", shirt: "#F5F0E6", hat: "toque", stand: true,
          extra: `<g id="chk"><path d="M-30 -8 C-60 -10 -70 -40 -50 -50 C-36 -56 -26 -40 -30 -8 Z" fill="#B5652B"/><rect x="-58" y="-62" width="8" height="18" rx="4" fill="#F5E6D3"/></g>` })}
        <g id="awa">${person(W - 150, 300, 1.35, { skin: "#8D5524", shirt: "#2F7A55", hat: "wrap", wrap: "#E5A23D", stand: true })}</g>
        <ellipse cx="${W / 2 + 60}" cy="318" rx="120" ry="18" fill="#A2683F"/><rect x="${W / 2 + 48}" y="326" width="24" height="64" fill="#7A4A2B"/></svg>`;
      const el = $(`<div>${h}</div>`);
      const awa = el.querySelector("#awa"), chk = el.querySelector("#chk");
      return { el, upd(lt, t) {
        twinkle(el, "sl", t); smoke(el, "ss", t, 205, 270);
        awa.style.transform = `translateX(${(-eio(lt / 3.2) * 210).toFixed(1)}px) translateY(${(Math.abs(Math.sin(lt * 5)) * -5).toFixed(1)}px)`;
        chk.style.transform = `translateY(${(-eo((lt - 0.4) / 0.6) * 26).toFixed(1)}px)`;
      } };
    },
  };

  // ---------------------------------------------------------------- composants
  const COMP = {
    pill(o, sc, layer) {
      const el = $(`<div class="it pill"><span>${esc(o.text)}</span></div>`);
      return add(el, layer, { at: resolve(o.at, sc), kind: "drop", dur: 0.5 });
    },
    title(o, sc, layer) {
      const el = $(`<div class="it title" style="top:${o.y || 36}px"><div class="t1" style="font-size:${o.size || 52}px">${esc(o.text)}</div>${o.kw ? `<div class="kwb" style="font-size:${o.kwSize || 92}px;margin-top:14px">${esc(o.kw)}</div>` : ""}</div>`);
      const kb = el.querySelector(".kwb"), kat = o.kwAt !== undefined ? resolve(o.kwAt, sc) : null;
      return add(el, layer, { at: resolve(o.at, sc), kind: o.kind || "pop", upd(lt, t) {
        if (!kb) return;
        if (kat !== null) wipe(kb, t - kat); else kb.style.clipPath = "none";
        if (o.wiggle !== undefined) { const w = resolve(o.wiggle, sc), q = t - w; kb.style.transform = q > 0 && q < 0.7 ? `rotate(${(Math.sin(q * 30) * 4 * (1 - q / 0.7)).toFixed(2)}deg) scale(${(1 + 0.06 * Math.sin(Math.PI * cl(q / 0.35))).toFixed(3)})` : "none"; }
      } });
    },
    photo(o, sc, layer) {
      const d = DRAW[o.draw]({ ...o, w: o.w, h: o.h }, sc);
      const el = $(`<div class="it photo" style="${pos(o)}${o.radius ? `border-radius:${o.radius}px;` : ""}"></div>`);
      el.appendChild(d.el);
      return add(el, layer, { at: resolve(o.at, sc), kind: o.kind || "pop", dur: 0.55, upd: d.upd, rot: o.rot });
    },
    chip(o, sc, layer) {
      const el = $(`<div class="it chip ${o.tone || ""}" style="${pos(o)}"><div class="ic">${ic(o.icon)}</div><div>${o.sub ? `<div class="sub">${esc(o.sub)}</div>` : ""}<div class="tx" ${o.size ? `style="font-size:${o.size}px"` : ""}>${esc(o.text)}</div></div>${o.badge ? `<div class="badge">${ic("check")}</div>` : ""}</div>`);
      const at = resolve(o.at, sc), bat = o.badge ? resolve(o.badge, sc) : null, b = el.querySelector(".badge");
      if (o.sfx !== false) sfx(o.sfx || "pop", at, 0.35);
      if (bat !== null) sfx("pop", bat, 0.4);
      return add(el, layer, { at, kind: o.kind || "pop", upd(lt, t) {
        if (b) { const p = spring((t - bat) / 0.4); b.style.opacity = cl((t - bat) / 0.1); b.style.transform = `scale(${p.toFixed(3)})`; }
        if (o.flash !== undefined) { const q = t - resolve(o.flash, sc); el.style.boxShadow = q > 0 && q < 0.9 ? `0 0 0 ${(8 * Math.sin(Math.PI * q / 0.9)).toFixed(1)}px rgba(207,69,12,.35), 0 12px 26px rgba(60,40,25,.12)` : ""; }
      } });
    },
    side(o, sc, layer) {
      const el = $(`<div class="it side" style="${pos(o)}"><div class="s1">${esc(o.s1 || "")}</div><div class="s2">${esc(o.s2 || "")}</div>${o.kw ? `<div class="kwb ${o.tone || ""}" style="font-size:${o.kwSize || 92}px">${esc(o.kw)}</div>` : ""}</div>`);
      const kb = el.querySelector(".kwb"), kat = resolve(o.kwAt !== undefined ? o.kwAt : o.at, sc);
      return add(el, layer, { at: resolve(o.at, sc), kind: "up", upd(lt, t) { if (kb) { kb.style.visibility = t < kat ? "hidden" : "visible"; wipe(kb, t - kat); } } });
    },
    kw(o, sc, layer) {
      const el = $(`<div class="it" style="${pos(o)}${o.center ? "left:0;right:0;text-align:center;" : ""}"><span class="kwb ${o.tone || ""}" style="font-size:${o.size || 92}px">${esc(o.text)}</span></div>`);
      const kb = el.querySelector(".kwb"), at = resolve(o.at, sc);
      return add(el, layer, { at, kind: "fade", dur: 0.2, upd(lt) { wipe(kb, lt); } });
    },
    text(o, sc, layer) {
      const el = $(`<div class="it txt" style="${pos(o)}font-size:${o.size || 56}px;${o.center ? "left:0;right:0;text-align:center;" : ""}${o.color ? `color:${o.color};` : ""}${o.weight ? `font-weight:${o.weight};` : ""}">${esc(o.text)}</div>`);
      return add(el, layer, { at: resolve(o.at, sc), kind: o.kind || "up" });
    },
    stat(o, sc, layer) {
      const el = $(`<div class="it stat" style="${pos(o)}"><div class="lab">${esc(o.label || "")}</div><div class="num"><span class="v">${o.from}</span><small>${esc(o.unit || "")}</small></div></div>`);
      const v = el.querySelector(".v"), num = el.querySelector(".num");
      const a = resolve(o.countFrom, sc), b = wordEnd(o.countTo, sc);
      return add(el, layer, { at: resolve(o.at, sc), kind: "up", upd(lt, t) {
        const p = eio((t - a) / (b - a)), val = Math.round(o.from + (o.to - o.from) * p);
        v.textContent = val;
        const moving = p > 0 && p < 1;
        num.style.filter = moving ? "blur(1.2px)" : "none";
      } });
    },
    stamp(o, sc, layer) {
      const el = $(`<div class="it stamp" style="${pos(o)}">${esc(o.text)}</div>`);
      const at = resolve(o.at, sc);
      sfx("stamp", at + 0.08, 1);
      return add(el, layer, { at, kind: "slam", dur: 0.35, rot: o.rot || -8 });
    },
    eq(o, sc, layer) {
      const el = $(`<div class="it eq" style="${pos(o)}">=</div>`);
      return add(el, layer, { at: resolve(o.at, sc), kind: "pop" });
    },
    flash(o, sc, layer) { // le logo BonApp qui surgit au centre de la carte
      const el = $(`<div class="it flash">${ic("cloche")}</div>`);
      const at = resolve(o.at, sc);
      sfx("whoosh", at - 0.1, 0.9); sfx("ding", at + 0.12, 0.55);
      return add(el, layer, { at, kind: "pop", dur: 0.5, out: at + (o.hold || 0.75) });
    },
    phone(o, sc, layer) { return PHONE(o, sc, layer); },
    tablet(o, sc, layer) { return TABLET(o, sc, layer); },
    endcard(o, sc) { return END(o, sc); },
  };

  // ---------------------------------------------------------------- téléphone : scan du QR code, menu, panier, validation
  function qrSvg(n = 25) {
    let h = `<svg viewBox="0 0 ${n} ${n}" width="184" height="184" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/>`;
    let s = 1234567;
    const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
    const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#1A1410"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#1A1410"/>`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && rnd() > 0.52) h += `<rect x="${x}" y="${y}" width="1" height="1" fill="#1A1410"/>`;
    }
    return h + finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + `</svg>`;
  }
  function PHONE(o, sc, layer) {
    const W = o.w, H = o.h;
    const dish = (img, n, p, id) => `<div class="itm"><img src="${IMG}${img}.png"><div><div class="n">${n}</div><div class="p">${p}</div></div><div class="add" ${id ? `id="${id}"` : ""}>+ Ajouter</div></div>`;
    const el = $(`<div class="it phone" style="${pos(o)}"><div class="scr">
      <div class="cam"><div class="tbl"></div><div class="qrst">${qrSvg()}<div class="qrl">Table 5</div><div class="qrb">Scanne pour commander</div></div>
        <div class="fr"><i style="left:0;top:0;border-right:0;border-bottom:0;border-radius:16px 0 0 0"></i><i style="right:0;top:0;border-left:0;border-bottom:0;border-radius:0 16px 0 0"></i><i style="left:0;bottom:0;border-right:0;border-top:0;border-radius:0 0 0 16px"></i><i style="right:0;bottom:0;border-left:0;border-top:0;border-radius:0 0 16px 0"></i></div>
        <div class="laser"></div><div class="ok">✓ QR code détecté</div></div>
      <div class="menu"><div class="hd"><span class="tb">Table 5</span><div class="bv">Bienvenue chez</div><div class="nm">${esc(o.resto || "Maquis Awa")}</div><img src="${IMG}plat.png"></div>
        <div class="tabs"><span class="on">Plats</span><span>Grillades</span><span>Boissons</span></div>
        ${dish("poulet", "Poulet braisé", "4 500 F", "addp")}${dish("attieke", "Attiéké poisson", "3 000 F")}${dish("alloco", "Alloco", "1 000 F")}${dish("bissap", "Jus de bissap", "500 F")}
        <div class="bar"><span id="bl">Panier · 1 plat</span><span>4 500 F</span></div></div>
      <div class="sent">${ic("check")}<b>Commande envoyée<br>en cuisine</b></div>
      <div class="finger"></div></div><div class="island"></div></div>`);
    const cam = el.querySelector(".cam"), laser = el.querySelector(".laser"), ok = el.querySelector(".ok"), fr = el.querySelector(".fr");
    const menu = el.querySelector(".menu"), addp = el.querySelector("#addp"), bar = el.querySelector(".bar"), bl = el.querySelector("#bl");
    const sent = el.querySelector(".sent"), fing = el.querySelector(".finger");
    const scan = resolve(o.scanAt, sc), okAt = scan + 0.85, mAt = resolve(o.menuAt, sc), tap = resolve(o.tapAt, sc), val = resolve(o.validAt, sc);
    sfx("pop", okAt, 0.5); sfx("swoosh", mAt - 0.05, 0.6); sfx("click", tap, 1); sfx("click", val, 1); sfx("success", val + 0.18, 0.7);
    // positions du doigt (dans l'écran)
    const SW = W - 28, SH = H - 28;
    const pBtn = [SW - 80, 230 + 70 + 18 + 8 + 10 + 47], pBar = [SW / 2, SH - 55];
    return add(el, layer, { at: resolve(o.at, sc), kind: "up", dur: 0.6, upd(lt, t) {
      // caméra
      const lp = cl((t - scan) / 0.8);
      laser.style.top = `${(196 + lp * 255).toFixed(1)}px`;
      laser.style.opacity = lp > 0 && lp < 1 ? 1 : 0;
      ok.style.opacity = cl((t - okAt) / 0.15); ok.style.transform = `translateX(-50%) scale(${(0.8 + 0.2 * spring((t - okAt) / 0.4)).toFixed(3)})`;
      fr.style.transform = `scale(${(1 + 0.03 * Math.sin(t * 6)).toFixed(4)})`;
      fr.querySelectorAll("i").forEach((i) => (i.style.borderColor = t > okAt ? "#4CFF9A" : "#fff"));
      // menu qui monte
      const mp = eo((t - mAt) / 0.45);
      menu.style.transform = `translateY(${((1 - mp) * 105).toFixed(2)}%)`;
      menu.style.visibility = t < mAt ? "hidden" : "visible";
      cam.style.visibility = mp >= 1 ? "hidden" : "visible";
      const added = t >= tap;
      addp.textContent = added ? "✓ Ajouté" : "+ Ajouter";
      addp.className = "add" + (added ? " done" : "");
      addp.style.transform = Math.abs(t - tap) < 0.12 ? "scale(.9)" : "none";
      const bp = spring((t - tap - 0.1) / 0.45);
      bar.style.transform = `translateY(${((1 - bp) * 140).toFixed(1)}px)`;
      bl.textContent = t >= val - 0.45 ? "Valider" : "Panier · 1 plat";
      bar.style.filter = Math.abs(t - val) < 0.12 ? "brightness(1.25)" : "none";
      // doigt : vers le bouton, puis vers la barre
      let fx = null, fy = null, press = 0;
      if (t > tap - 0.5 && t < tap + 0.35) { const k = eo((t - tap + 0.5) / 0.4); fx = SW + 40 - (SW + 40 - pBtn[0]) * k; fy = SH * 0.75 - (SH * 0.75 - pBtn[1]) * k; press = Math.abs(t - tap) < 0.12 ? 1 : 0; }
      else if (t > val - 0.55 && t < val + 0.3) { const k = eo((t - val + 0.55) / 0.45); fx = pBtn[0] + (pBar[0] - pBtn[0]) * k; fy = pBtn[1] + (pBar[1] - pBtn[1]) * k; press = Math.abs(t - val) < 0.12 ? 1 : 0; }
      fing.style.visibility = fx === null ? "hidden" : "visible";
      if (fx !== null) fing.style.transform = `translate(${(fx - 37).toFixed(1)}px,${(fy - 37).toFixed(1)}px) scale(${press ? 0.8 : 1})`;
      // commande envoyée
      const sp = cl((t - val - 0.15) / 0.25);
      sent.style.opacity = sp; sent.style.visibility = sp > 0 ? "visible" : "hidden";
      const svg = sent.querySelector("svg"); svg.style.transform = `scale(${spring((t - val - 0.15) / 0.5).toFixed(3)})`;
    } });
  }

  // ---------------------------------------------------------------- tablette en cuisine (espace restaurateur, noir et or)
  function TABLET(o, sc, layer) {
    const el = $(`<div class="it tab" style="${pos(o)}"><div class="scr"><div class="top"><div class="m">${ic("cloche")}</div><div><b>BonApp</b> <span>· Espace restaurateur</span></div><div class="live">● En direct</div></div>
      <div class="h">Commandes en cours</div><div class="list"></div></div></div>`);
    const list = el.querySelector(".list");
    const ords = o.orders.map((d, idx) => {
      const at = d.at === "pre" ? -1e6 + idx : resolve(d.at, sc); // les plus anciennes d'abord
      const node = $(`<div class="ord ${d.gold ? "new" : ""}"><div class="id">${esc(d.id)}</div><div class="wh">${esc(d.where)}</div><div class="its">${esc(d.items)}</div><div class="nt">${esc(d.note || "")}</div>${d.status ? `<div class="st"></div>` : ""}</div>`);
      list.appendChild(node);
      if (d.at !== "pre") sfx(d.sound || "tick", at, d.sound ? 1 : 0.8);
      const st = (d.status || []).map((x) => ({ t: x[0] === "pre" ? -1e9 : resolve(x[0], sc), text: x[1], tone: x[2] || "" }));
      st.forEach((x) => { if (x.t > 0) sfx("click", x.t, 0.8); });
      return { node, at, st, stEl: node.querySelector(".st"), hl: d.hl ? d.hl.map((x) => [resolve(x[0], sc), x[1]]) : [] };
    });
    const ROW = 112;
    return add(el, layer, { at: resolve(o.at, sc), kind: "up", dur: 0.6, upd(lt, t) {
      ords.forEach((od) => {
        // décalé vers le bas par chaque commande arrivée après elle
        let y = 0;
        ords.forEach((x) => { if (x.at > od.at) y += ROW * eo((t - x.at) / 0.35); });
        const p = od.at < 0 ? 1 : spring((t - od.at) / 0.5);
        if (t < od.at) { od.node.style.visibility = "hidden"; return; }
        od.node.style.visibility = "visible";
        od.node.style.transform = `translateY(${(y - (1 - p) * ROW).toFixed(1)}px)`;
        od.node.style.opacity = cl((t - od.at) / 0.2);
        const glow = od.at > 0 ? cl(1 - (t - od.at) / 1.4) : 0;
        od.node.style.boxShadow = glow > 0 ? `0 0 ${(30 * glow).toFixed(0)}px rgba(212,168,74,${(0.7 * glow).toFixed(2)})` : "none";
        if (od.stEl) { let cur = null; od.st.forEach((x) => { if (t >= x.t) cur = x; });
          od.stEl.style.visibility = cur ? "visible" : "hidden";
          if (cur) { od.stEl.textContent = cur.text; od.stEl.className = "st " + cur.tone;
            const q = t - cur.t; od.stEl.style.transform = `scale(${(q < 0.5 && cur.t > 0 ? 0.8 + 0.2 * spring(q / 0.4) : 1).toFixed(3)})`; } }
        od.hl.forEach(([ht, sel]) => { const q = t - ht; const n = od.node.querySelector(sel);
          n.style.boxShadow = q > 0 && q < 1.1 ? `0 0 0 ${(5 * Math.sin(Math.PI * cl(q / 1.1))).toFixed(1)}px #D4A84A` : "none";
          n.style.borderRadius = "10px"; });
      });
    } });
  }

  // ---------------------------------------------------------------- écran de fin
  function END(o, sc) {
    const el = $(`<div class="end">
      <div class="abs e1" style="left:420px;top:330px">${""}<div class="bigmark">${ic("cloche")}</div></div>
      <div class="abs e2" style="left:0;right:0;top:600px;text-align:center"><span class="bw">BonApp</span></div>
      <div class="abs e3" style="left:0;right:0;top:800px;display:flex;justify-content:center"><div class="chip ${o.freeTone || "green"}" style="position:relative"><div class="ic">${ic(o.freeIcon || "check")}</div><div class="tx" style="font-size:40px">${esc(o.free || "Gratuit pour commencer")}</div></div></div>
      <div class="abs e4" style="left:0;right:0;top:950px;display:flex;justify-content:center"><div class="tease"><div class="ic">${ic(o.nextIcon || "menuStain")}</div><div><small>Épisode suivant</small><b>${esc(o.next || "")}</b></div></div></div>
      <div class="abs e5" style="left:0;right:0;top:1110px;display:flex;justify-content:center"><div class="bio">${ic("arrowUp")}Lien dans la bio</div></div></div>`);
    overEl.appendChild(el);
    const at = resolve(o.at, sc);
    const sub = [[".e1", at, "pop"], [".e2", at + 0.18, "up"], [".e3", resolve(o.freeAt, sc), "pop"], [".e4", resolve(o.nextAt, sc), "up"], [".e5", resolve(o.bioAt, sc), "pop"]];
    sub.forEach(([s, a, k]) => { add(el.querySelector(s), el, { at: a, kind: k, dur: 0.5 }); if (s !== ".e2") sfx("pop", a, 0.45); });
    return add(el, overEl, { at, kind: "fade", dur: 0.35, keep: true });
  }

  // ---------------------------------------------------------------- sous-titres
  function buildChunks() {
    let cur = [];
    const push = () => { if (cur.length) CHUNKS.push(cur); cur = []; };
    WORDS.forEach((w, i) => {
      const prev = WORDS[i - 1];
      if (cur.length && (cur.length >= 4 || /[.,;:?!…]$/.test(prev.w) || w.beat !== prev.beat || w.t - prev.e > 0.35)) push();
      cur.push(w);
    });
    push();
    CHUNKS = CHUNKS.map((ws, k) => {
      const nx = CHUNKS[k + 1];
      const t0 = ws[0].t - 0.16;
      let t1 = nx ? nx[0].t - 0.16 : TOTAL;
      if (nx && nx[0].t - ws[ws.length - 1].e > 0.9) t1 = ws[ws.length - 1].e + 0.5;
      const sc = SCENES.find((s) => ws[0].t >= s.t0 - 0.05 && ws[0].t < s.t1) || SCENES[0];
      const kws = (sc.kw || []).map(norm);
      const el = $(`<div class="cap" style="visibility:hidden"></div>`);
      const spans = ws.map((w) => {
        const k = kws.some((x) => w.n.startsWith(x) || w.n2.startsWith(x));
        const sp = $(`<span class="cw ${k ? "k" : ""}">${esc(w.w.replace(/[,;:]$/, ""))}</span>`);
        el.appendChild(sp);
        return { sp, w, k };
      });
      capEl.appendChild(el);
      return { t0, t1, el, spans };
    });
  }
  function drawCaps(t) {
    CHUNKS.forEach((c) => {
      const on = t >= c.t0 && t < c.t1;
      c.el.style.visibility = on ? "visible" : "hidden";
      if (!on) return;
      c.spans.forEach(({ sp, w, k }) => {
        const g = cl((t - (w.t - 0.16)) / 0.08), f = cl((t - w.t) / 0.1);
        const op = g * (0.28 + 0.72 * f);
        const s = k ? 0.75 + 0.25 * spring((t - w.t) / 0.45) : 1;
        sp.style.opacity = op.toFixed(3);
        sp.style.filter = f < 1 ? `blur(${((1 - f) * 2).toFixed(2)}px)` : "none";
        sp.style.transform = `translateY(${((1 - f) * 8).toFixed(1)}px) scale(${s.toFixed(3)})`;
      });
    });
  }

  // ---------------------------------------------------------------- tuiles du bas
  function buildTiles(sc) {
    (sc.tiles || []).forEach((tl, i) => {
      const el = $(`<div class="it" style="left:${145 + i * 300}px;top:1402px;width:190px;height:190px"><div class="tile">${ic(tl.icon)}</div><div class="tlab">${esc(tl.label)}</div></div>`);
      const at = resolve(tl.at, sc);
      add(el, tilesEl, { at, kind: "drop", dur: 0.55, out: sc.last ? undefined : sc.t1 - 0.18 });
    });
  }

  // ---------------------------------------------------------------- chargement
  function load(script, timing, cfg) {
    S = script; T = timing; TOTAL = timing.total;
    stage = document.getElementById("stage");
    stage.innerHTML = `<div class="floor"></div>`;
    WORDS = [];
    T.beats.forEach((b, bi) => (b.words || []).forEach((w) => {
      const prev = WORDS[WORDS.length - 1];
      if (!/[\p{L}\p{N}]/u.test(w.w) && prev && prev.beat === bi) { prev.w += "\u00A0" + w.w; return; } // « ? » « : » collés au mot d'avant
      WORDS.push({ w: w.w, n: norm(w.w), n2: norm(w.w.split(/['’]/).pop()), t: b.start + (b.vo_off || 0) + w.t, e: b.start + (b.vo_off || 0) + w.e, beat: bi });
    }));
    SCENES = S.scenes.map((s, i) => ({ ...s, i }));
    SCENES.forEach((s, i) => {
      s.t0 = i === 0 ? 0 : T.beats[s.beat].start;
      s.t1 = i + 1 < SCENES.length ? T.beats[SCENES[i + 1].beat].start : TOTAL;
      s.last = i === SCENES.length - 1;
    });
    headerEl = $(`<div class="header"><div class="brand"><div class="mark">${ic("cloche")}</div><div class="word">BonApp</div></div><div class="ep"><i></i>ÉPISODE ${esc(S.episode || "")}</div></div>`);
    stage.appendChild(headerEl);
    card = $(`<div class="card"></div>`); stage.appendChild(card);
    overEl = $(`<div class="abs" style="inset:0"></div>`); stage.appendChild(overEl);
    capEl = $(`<div class="abs" style="inset:0"></div>`); stage.appendChild(capEl);
    tilesEl = $(`<div class="abs" style="inset:0"></div>`); stage.appendChild(tilesEl);
    SCENES.forEach((sc) => {
      const layer = $(`<div class="scene"></div>`); card.appendChild(layer);
      sc.layer = layer;
      if (sc.pill) COMP.pill(typeof sc.pill === "string" ? { text: sc.pill } : sc.pill, sc, layer);
      (sc.els || []).forEach((o) => {
        if (!COMP[o.type]) { ERR.push("élément inconnu : " + o.type); return; }
        const it = COMP[o.type](o, sc, layer);
        if (it && !it.keep && it.out === undefined && o.type !== "endcard") it.out = o.out !== undefined ? resolve(o.out, sc) : sc.t1 - 0.18;
        if (it && o.out !== undefined && o.type !== "endcard") it.out = resolve(o.out, sc);
      });
      buildTiles(sc);
      (sc.sfx || []).forEach((x) => sfx(x.name, resolve(x.at, sc), x.vol || 1));
    });
    buildChunks();
    MUSIC = (S.music || []).map((m) => { const sc = SCENES[m.scene || 0]; return ["@" + resolve(m.at, sc).toFixed(3), m.mood]; });
    if (S.endDing !== false && WORDS.length) sfx("ding", WORDS[WORDS.length - 1].e + 0.12, 0.8);
    SFX.sort((a, b) => a.t - b.t);
    if (ERR.length) console.error("ERREURS :\n" + [...new Set(ERR)].join("\n"));
    seek(0);
    return { total: TOTAL, sfx: SFX, overlays: [], music: MUSIC, errors: [...new Set(ERR)] };
  }

  function seek(t) {
    const end = SCENES.find((s) => s.last);
    const endOn = end && (end.els || []).some((o) => o.type === "endcard") && t >= end.t0 - 0.05;
    headerEl.style.opacity = endOn ? Math.max(0, 1 - (t - end.t0) / 0.3) : 1;
    card.style.transform = `translateY(${(Math.sin(t * 1.1) * 3).toFixed(2)}px)`;
    SCENES.forEach((sc) => { sc.layer.style.display = t >= sc.t0 - 0.05 && t < sc.t1 + 0.35 ? "block" : "none"; });
    all.forEach((it) => apply(it, t));
    drawCaps(t);
  }

  function cover() { /* la couverture = une image de la vidéo (voir build2.sh) */ }
  // extensions (style2/engine2b.js) : nouveaux dessins et composants, avec les mêmes outils
  function extend(fn) {
    fn({ $, cl, eo, eio, spring, norm, ic, esc, resolve, wordEnd, sfx, add, pos, wipe, person, lights, twinkle, smoke, qrSvg,
      DRAW, COMP, IMG, over: () => overEl, scenes: () => SCENES, err: (m) => ERR.push(m) });
  }
  return { load, seek, cover, extend };
})();
