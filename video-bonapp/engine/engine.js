/* BonApp TikTok — moteur d'animation image par image.
 *
 * Tout est fonction du temps : BA.seek(t) dessine l'image exacte de l'instant t.
 * Le rendu (tools/render.mjs) appelle seek() pour chaque image puis fait une capture.
 *
 * Un script = une liste de « beats » (une ligne de voix off chacun).
 * Un beat qui a un champ `scene` ouvre une nouvelle scène ; les beats suivants
 * sans `scene` continuent la même scène (étapes 1, 2, 3...).
 */
(function () {
  "use strict";
  const W = 1080, H = 1920;

  // ------------------------------------------------------------------ outils
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = {
    linear: (t) => t,
    in: (t) => t * t * t,
    out: (t) => 1 - Math.pow(1 - t, 3),
    out5: (t) => 1 - Math.pow(1 - t, 5),
    inout: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: (t) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    backin: (t) => { const c1 = 1.7, c3 = c1 + 1; return c3 * t * t * t - c1 * t * t; },
    elastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * (2 * Math.PI) / 3) + 1),
    bounce: (t) => {
      const n1 = 7.5625, d1 = 2.75;
      if (t < 1 / d1) return n1 * t * t;
      if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
      if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
      return n1 * (t -= 2.625 / d1) * t + 0.984375;
    },
  };
  /** progression 0→1 entre `a` et `a+d`, avec courbe */
  const P = (t, a, d = 0.4, e = "out") => (ease[e] || ease.out)(clamp((t - a) / d));
  const fmtNum = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  function h(tag, cls, html, style) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (style) Object.assign(e.style, style);
    return e;
  }
  /** élément positionné par son centre (x, y) */
  function node(parent, html, x = W / 2, y = H / 2, cls = "", style) {
    const e = h("div", ("n " + cls).trim(), html, style);
    e._x = x; e._y = y;
    parent.appendChild(e);
    set(e, {});
    return e;
  }
  /** place un élément : x, y (centre), s (échelle), sx, sy, r (degrés), o (opacité), b (flou) */
  function set(e, p) {
    const x = p.x != null ? p.x : e._x, y = p.y != null ? p.y : e._y;
    const s = p.s != null ? p.s : 1;
    const sx = p.sx != null ? p.sx : s, sy = p.sy != null ? p.sy : s;
    e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) translate(-50%, -50%) rotate(${(p.r || 0).toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    e.style.opacity = p.o != null ? clamp(p.o) : 1;
    e.style.filter = p.b ? `blur(${p.b}px)` : "";
    e.style.visibility = p.o === 0 ? "hidden" : "visible";
  }
  /** apparition « pop » : renvoie {s, o} */
  function pop(t, at, d = 0.42) {
    if (t < at) return { s: 0.4, o: 0 };
    const k = clamp((t - at) / d);
    return { s: lerp(0.4, 1, ease.back(k)), o: clamp(k * 3) };
  }
  function rise(t, at, d = 0.45, dist = 70) {
    const k = P(t, at, d, "out");
    return { dy: (1 - k) * dist, o: clamp((t - at) / (d * 0.6)) };
  }
  function shake(t, amp = 10, f = 30) {
    return { dx: Math.sin(t * f) * amp * Math.cos(t * f * 0.37), dy: Math.cos(t * f * 1.13) * amp * 0.6, r: Math.sin(t * f * 0.71) * amp * 0.12 };
  }
  const blink = (t, hz = 2.2) => (Math.sin(t * Math.PI * 2 * hz) > -0.35 ? 1 : 0.25);
  const floaty = (t, amp = 12, f = 1.6, ph = 0) => Math.sin(t * f + ph) * amp;
  const pulse = (t, amp = 0.05, f = 5) => 1 + Math.sin(t * f) * amp;

  /** texte avec accents : *orange*  !rouge!  +vert+  _jaune_ ; | = retour à la ligne */
  function rich(s) {
    return String(s)
      .replace(/\*([^*]+)\*/g, '<span class="acc">$1</span>')
      .replace(/!([^!]+)!/g, '<span class="red">$1</span>')
      .replace(/\+([^+]+)\+/g, '<span class="grn">$1</span>')
      .replace(/_([^_]+)_/g, '<span class="yel">$1</span>')
      .replace(/\|/g, "<br>");
  }

  // valeurs de config.json utilisables dans les textes : {price}, {wa}, {test3g}
  let VARS = {};
  const fill = (s) => (typeof s === "string" ? s.replace(/\{(\w+)\}/g, (m, k) => (VARS[k] != null ? VARS[k] : m)) : s);
  function deepFill(o) {
    if (typeof o === "string") return fill(o);
    if (Array.isArray(o)) return o.map(deepFill);
    if (o && typeof o === "object") { const r = {}; for (const k in o) r[k] = deepFill(o[k]); return r; }
    return o;
  }

  // ------------------------------------------------------------------ logo
  const LOGO_SVG = `<svg viewBox="0 0 160 160" class="mark">
    <rect width="160" height="160" rx="44" fill="#FF6A13"/>
    <path d="M34 84h92a46 46 0 0 1-92 0z" fill="#FFF3E3"/>
    <rect x="28" y="76" width="104" height="12" rx="6" fill="#FFF3E3"/>
    <path d="M62 62c-6-8 6-14 0-24M80 62c-6-8 6-14 0-24M98 62c-6-8 6-14 0-24" stroke="#FFF3E3" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`;
  const logoHTML = (size = 1) => `<div class="logo" style="transform:scale(${size})">${LOGO_SVG}<div class="wm">Bon<b>App</b></div></div>`;

  // ------------------------------------------------------------------ état
  const SCENES = {};
  const st = { script: null, timing: null, cfg: null, scenes: [], beats: [], subs: [], total: 0, events: [], fx: [], overlays: [] };

  const PILLARS = {
    1: { name: "Galères de resto", color: "#FF4A3D" },
    2: { name: "BonApp en 20 secondes", color: "#FF6A13" },
    3: { name: "Conseils de pro", color: "#FFC83D" },
    4: { name: "Côté clients", color: "#FF4F9A" },
    5: { name: "Vos questions & coulisses", color: "#36D3C2" },
  };

  /** convertit une indication de temps en secondes (relatives à la scène).
   *  1.2 | "@2" (début du 3e beat de la scène) | "@2+0.3" | "end-0.5" | "vo@1" (fin de la voix du beat 1) */
  function timeOf(spec, ctx) {
    if (typeof spec === "number") return spec;
    if (spec == null) return 0;
    const f = String(spec).match(/^@(\d*)~([\d.]+)([+-][\d.]+)?$/);
    if (f) { const b = ctx.beats[Math.min(parseInt(f[1] || "0", 10), ctx.beats.length - 1)]; return b.start + b.voOff + parseFloat(f[2]) * b.vo + (f[3] ? parseFloat(f[3]) : 0); }
    const m = String(spec).match(/^(@|vo@|end)(\d*)([+-][\d.]+)?$/);
    if (!m) return parseFloat(spec) || 0;
    const off = m[3] ? parseFloat(m[3]) : 0;
    if (m[1] === "end") return ctx.dur + off;
    const k = Math.min(parseInt(m[2] || "0", 10), ctx.beats.length - 1);
    const b = ctx.beats[k];
    if (m[1] === "vo@") return b.start + b.voOff + b.vo + off;
    return b.start + off;
  }

  // ------------------------------------------------------------------ sous-titres
  function buildSubs() {
    const subs = [];
    st.beats.forEach((b, bi) => {
      const src = st.script.beats[bi];
      if (src.subs === false || !src.vo || !b.vo) return;
      const text = fill(src.vo).replace(/\s+/g, " ").trim();
      // la ponctuation isolée (« » ? ! : …) reste collée au mot voisin (espace insécable)
      const words = text.replace(/([«“]) /g, "$1\u00A0").replace(/ ([»”?!:;…%])/g, "\u00A0$1")
        .replace(/(\d) (?=\d{3}\b)/g, "$1\u00A0").replace(/(\d) (?=(F|francs)\b)/g, "$1\u00A0").split(" ");
      const weights = words.map((w) => {
        let k = w.replace(/[^\p{L}\p{N}]/gu, "").length + 1.2;
        if (/\d/.test(w)) k += w.replace(/\D/g, "").length * 1.6; // les nombres se disent longuement
        return k;
      });
      const pauses = words.map((w) => (/[.?!…]$/.test(w) ? 5 : /[,:;]$/.test(w) ? 3 : 0));
      const totalW = weights.reduce((a, c, i) => a + c + pauses[i], 0) - pauses[pauses.length - 1];
      let acc = 0;
      const ws = words.map((w, i) => {
        const s = b.start + b.voOff + (acc / totalW) * b.vo;
        acc += weights[i];
        const e = b.start + b.voOff + (acc / totalW) * b.vo;
        acc += pauses[i];
        return { w, s, e };
      });
      // découpe en morceaux courts (lisibles d'un coup d'œil)
      let cur = [];
      const flush = () => { if (cur.length) subs.push({ words: cur, beat: bi }); cur = []; };
      ws.forEach((x, i) => {
        const len = cur.map((c) => c.w).join(" ").length;
        if (cur.length && len + x.w.length + 1 > 22) flush();
        cur.push(x);
        const L = cur.map((c) => c.w).join(" ").length;
        if (/[.?!…:]$/.test(x.w) && L > 3) flush();
        else if (/[,;]$/.test(x.w) && L >= 11) flush();
      });
      flush();
    });
    subs.forEach((c) => { c.start = c.words[0].s - 0.06; });
    subs.forEach((c, i) => {
      const nxt = subs[i + 1];
      const beatEnd = st.beats[c.beat].start + st.beats[c.beat].dur;
      c.end = nxt && nxt.beat === c.beat ? nxt.start : Math.min(beatEnd, c.words[c.words.length - 1].e + 0.45);
    });
    st.subs = subs;
  }

  let subEl, curChunk = -1;
  function drawSubs(t) {
    const i = st.subs.findIndex((c) => t >= c.start && t < c.end);
    if (i !== curChunk) {
      subEl.innerHTML = "";
      curChunk = i;
      if (i >= 0) {
        const c = st.subs[i];
        const span = h("div", "chunk");
        c.words.forEach((w) => { const e = h("span", "w", w.w); span.appendChild(e); w.el = e; });
        subEl.appendChild(span);
        c.el = span;
        const y = st.script.beats[c.beat].subY;
        const def = st.beatScene[c.beat] === "cta" ? 1340 : 1300;
        subEl.style.top = (y != null ? y : st.script.subY != null ? st.script.subY : def) + "px";
      }
    }
    if (i < 0) return;
    const c = st.subs[i];
    const k = P(t, c.start, 0.16, "back");
    c.el.style.transform = `scale(${lerp(0.86, 1, k).toFixed(3)})`;
    c.el.style.opacity = clamp((t - c.start) / 0.08);
    c.words.forEach((w) => { w.el.className = "w" + (t >= w.s - 0.02 && t < w.e + 0.08 ? " on" : ""); });
  }

  // ------------------------------------------------------------------ effets plein écran
  let fxEl, stageEl, frameEl;
  function drawFx(t) {
    let flash = 0, vhs = 0, shk = null, zoom = 1, dark = false;
    for (const f of st.fx) {
      const lt = t - f.t;
      if (lt < 0 || lt > f.d) continue;
      if (f.kind === "flash") flash = Math.max(flash, (1 - lt / f.d) * (f.amt || 0.85));
      if (f.kind === "shake") { const a = (f.amt || 16) * (1 - lt / f.d); shk = shake(t, a, 46); }
      if (f.kind === "zoom") zoom *= 1 + (f.amt || 0.06) * Math.sin(Math.PI * clamp(lt / f.d));
      if (f.kind === "punch") zoom *= 1 + (f.amt || 0.05) * (1 - ease.out(clamp(lt / f.d)));
      if (f.kind === "rewind") vhs = Math.max(vhs, Math.sin(Math.PI * clamp(lt / f.d)) > 0 ? 1 : 0);
      if (f.kind === "dark") dark = true;
    }
    fxEl.querySelector(".flash").style.opacity = flash;
    fxEl.querySelector(".vhs").style.opacity = vhs ? 1 : 0;
    fxEl.querySelector(".vhs-label").style.opacity = vhs ? blink(t, 2.5) : 0;
    frameEl.classList.toggle("dark", dark);
    let tr = `scale(${zoom.toFixed(4)})`;
    if (shk) tr = `translate(${shk.dx.toFixed(1)}px, ${shk.dy.toFixed(1)}px) rotate(${shk.r.toFixed(2)}deg) ` + tr;
    if (vhs) {
      const j = Math.sin(t * 90) * 14;
      tr = `translateX(${j.toFixed(1)}px) ` + tr;
      stageEl.style.filter = `contrast(1.25) saturate(1.4) hue-rotate(${(Math.sin(t * 40) * 12).toFixed(1)}deg)`;
    } else stageEl.style.filter = "";
    stageEl.style.transform = tr;
  }

  // ------------------------------------------------------------------ fond
  let g1, g2, dots;
  function drawBg(t) {
    g1.style.transform = `translate(${(560 + Math.sin(t * 0.35) * 160).toFixed(1)}px, ${(-120 + Math.cos(t * 0.27) * 90).toFixed(1)}px)`;
    g2.style.transform = `translate(${(-180 + Math.cos(t * 0.3) * 140).toFixed(1)}px, ${(1240 + Math.sin(t * 0.22) * 120).toFixed(1)}px)`;
    dots.style.transform = `translateY(${((t * 14) % 54).toFixed(1)}px)`;
  }

  // ------------------------------------------------------------------ chargement
  function load(script, timing, cfg) {
    st.cfg = cfg || {};
    VARS = {
      price: st.cfg.price_after_trial || "TARIF À COMPLÉTER",
      test3g: st.cfg.test_3g_seconds || "?",
      wa: st.cfg.whatsapp_display || st.cfg.whatsapp || "",
    };
    st.script = script;
    st.timing = timing;
    st.total = timing.total;
    st.beats = timing.beats.map((b) => ({ start: b.start, dur: b.dur, vo: b.vo, voOff: b.vo_off || 0 }));
    st.events = [];
    st.fx = [];
    st.overlays = [];
    frameEl = document.getElementById("frame");
    stageEl = document.getElementById("stage");
    fxEl = document.getElementById("fx");
    subEl = document.getElementById("subs");
    g1 = document.querySelector("#bg .g1");
    g2 = document.querySelector("#bg .g2");
    dots = document.querySelector("#bg .dots");
    stageEl.innerHTML = "";

    const pil = PILLARS[script.pillar] || PILLARS[2];
    document.documentElement.style.setProperty("--accent", script.accent || pil.color);
    const pill = document.getElementById("pill");
    pill.innerHTML = `<span class="dot"></span><span>${pil.name}</span>${script.ep ? `<span class="ep">#${script.ep}</span>` : ""}`;
    document.getElementById("keyword").innerHTML = script.kw ? "📍 " + script.kw : "";

    // regroupe les beats en scènes
    const groups = [];
    script.beats.forEach((b, i) => {
      if (b.scene || !groups.length) groups.push({ name: b.scene || "title", p: b.p || {}, beats: [i], tr: b.tr });
      else groups[groups.length - 1].beats.push(i);
    });
    st.beatScene = [];
    groups.forEach((g) => g.beats.forEach((bi) => (st.beatScene[bi] = g.name)));
    const PRE = script.pre != null ? script.pre : 0.4; // la 1re image doit déjà montrer quelque chose
    st.scenes = groups.map((g, gi) => {
      const start = st.beats[g.beats[0]].start - (gi === 0 ? PRE : 0);
      const last = st.beats[g.beats[g.beats.length - 1]];
      const dur = last.start + last.dur - start;
      const root = h("div", "scene");
      stageEl.appendChild(root);
      const ctx = {
        dur, start, index: gi, cfg: st.cfg, script, W, H,
        beats: g.beats.map((bi) => ({ start: st.beats[bi].start - start, dur: st.beats[bi].dur, vo: st.beats[bi].vo, voOff: st.beats[bi].voOff, src: script.beats[bi] })),
        T: null, step: null,
        sfx: (name, at, vol = 1) => st.events.push({ name, t: +(start + at).toFixed(3), vol }),
        fx: (kind, at, d = 0.3, amt) => st.fx.push({ kind, t: start + at, d, amt }),
        overlay: (o) => st.overlays.push({ ...o, start: start + (o.start || 0) }),
      };
      ctx.T = (spec) => timeOf(spec, ctx);
      ctx.step = (t) => { let k = 0; ctx.beats.forEach((b, i) => { if (t >= b.start - 0.001) k = i; }); return k; };
      const fn = SCENES[g.name];
      if (!fn) throw new Error("Scène inconnue : " + g.name);
      const update = fn(root, deepFill(g.p), ctx) || (() => {});
      // transition d'entrée
      const tr = g.tr || (gi === 0 ? "none" : "rise");
      if (gi > 0 && tr !== "cut" && tr !== "none" && g.p.whoosh !== false) ctx.sfx("whoosh", 0, 0.8);
      if (tr === "flash") ctx.fx("flash", 0, 0.22);
      return { root, update, start, dur, tr, ctx };
    });

    // bruitages et effets écrits dans le script (temps relatifs au beat)
    script.beats.forEach((b, i) => {
      const bt = st.beats[i];
      (b.sfx || []).forEach(([name, at = 0, vol = 1]) => st.events.push({ name, t: +(bt.start + (typeof at === "string" && at.startsWith("vo") ? bt.voOff + bt.vo + parseFloat(at.slice(2) || 0) : at)).toFixed(3), vol }));
      (b.fx || []).forEach(([kind, at = 0, d = 0.3, amt]) => st.fx.push({ kind, t: bt.start + at, d: d < 0 ? bt.dur - at + 0.02 : d, amt }));
    });

    buildSubs();
    curChunk = -1;
    st.events.sort((a, b) => a.t - b.t);
    return { total: st.total, sfx: st.events, overlays: st.overlays };
  }

  // ------------------------------------------------------------------ dessin d'une image
  function seek(t) {
    drawBg(t);
    const idx = st.scenes.findIndex((s) => t >= s.start && t < s.start + s.dur);
    const cur = idx < 0 ? st.scenes.length - 1 : idx;
    st.scenes.forEach((s, i) => {
      const lt = t - s.start;
      let show = i === cur, o = 1, dy = 0, sc = 1;
      if (i === cur && i > 0) {
        if (s.tr === "rise") { const k = P(lt, 0, 0.38, "out"); o = clamp(lt / 0.2); dy = (1 - k) * 90; sc = lerp(0.96, 1, k); }
        if (s.tr === "zoom") { const k = P(lt, 0, 0.4, "out"); o = clamp(lt / 0.18); sc = lerp(1.25, 1, k); }
        if (s.tr === "slide") { const k = P(lt, 0, 0.42, "out"); dy = 0; s.root.style.transform = `translateX(${((1 - k) * 1080).toFixed(1)}px)`; }
      }
      // la scène précédente sort pendant que la nouvelle entre
      const next = st.scenes[i + 1];
      if (i === cur - 1 && next && next.tr !== "cut" && t - next.start < 0.24) {
        show = true;
        const k = clamp((t - next.start) / 0.24);
        o = 1 - k; sc = lerp(1, 1.05, k); dy = -k * 40;
      }
      s.root.style.display = show ? "block" : "none";
      if (!show) return;
      s.update(lt);
      if (s.tr !== "slide" || i !== cur) s.root.style.transform = `translateY(${dy.toFixed(1)}px) scale(${sc.toFixed(4)})`;
      s.root.style.opacity = o;
      s.root.style.zIndex = i === cur ? 2 : 1;
    });
    // haut de l'écran
    const hud = document.getElementById("hud");
    hud.style.opacity = st.script.hud === false ? 0 : 1;
    const kw = document.getElementById("keyword");
    kw.style.opacity = t < 3.4 ? clamp(t / 0.25) : clamp(1 - (t - 3.4) / 0.4);
    drawFx(t);
    drawSubs(t);
  }

  // ------------------------------------------------------------------ couverture (image fixe pour la grille du profil)
  function cover(script) {
    const pil = PILLARS[script.pillar] || PILLARS[2];
    document.documentElement.style.setProperty("--accent", script.accent || pil.color);
    document.getElementById("pill").innerHTML = `<span class="dot"></span><span>${pil.name}</span>${script.ep ? `<span class="ep">#${script.ep}</span>` : ""}`;
    document.getElementById("pill").style.top = "300px";
    document.getElementById("keyword").innerHTML = "";
    const stage = document.getElementById("stage");
    stage.innerHTML = "";
    g1 = document.querySelector("#bg .g1"); g2 = document.querySelector("#bg .g2"); dots = document.querySelector("#bg .dots");
    drawBg(2);
    const words = String(script.cover || script.title).toUpperCase();
    const e = script.coverE || "🍽️";
    stage.innerHTML = `
      <div class="n" style="transform:translate(540px,700px) translate(-50%,-50%)"><div style="width:440px;height:440px;border-radius:50%;background:radial-gradient(circle, var(--accent) 0%, transparent 68%);opacity:.45;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)"></div><span class="emoji" style="font-size:300px;position:relative">${e}</span></div>
      <div class="n" style="transform:translate(540px,1110px) translate(-50%,-50%);width:960px;text-align:center"><div class="title" style="font-size:${script.coverSize || 150}px;white-space:normal;line-height:.95">${rich(script.coverRich || words)}</div></div>
      <div class="n" style="transform:translate(540px,1450px) translate(-50%,-50%)">${logoHTML(0.6)}</div>`;
    document.getElementById("subs").innerHTML = "";
  }

  // ------------------------------------------------------------------ API
  window.BA = { load, seek, cover, register: (name, fn) => (SCENES[name] = fn), W, H };
  window.K = { clamp, lerp, ease, P, h, node, set, pop, rise, shake, blink, floaty, pulse, rich, fmtNum, logoHTML, LOGO_SVG, fill, PILLARS };
})();
