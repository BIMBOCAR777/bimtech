/* BonApp TikTok — bibliothèque de scènes réutilisables.
 * Chaque scène reçoit (root, p, ctx) et renvoie update(t), t = temps local de la scène.
 * Toutes les scènes acceptent aussi `extra` : une liste d'éléments libres (voir items()).
 */
(function () {
  "use strict";
  const { clamp, lerp, ease, P, h, node, set, pop, rise, shake, blink, floaty, pulse, rich, fmtNum, logoHTML } = K;
  const W = 1080, CX = 540, CY = 780;

  // ================================================================ éléments libres
  function itemHTML(it) {
    const c = it.c != null ? String(it.c) : "";
    const fs = it.size ? `font-size:${it.size}px;` : "";
    const st = fs + (it.color ? `color:${it.color};` : "") + (it.css || "");
    switch (it.t || "emoji") {
      case "emoji": return `<span class="emoji" style="display:inline-block;font-size:${it.size || 160}px;${it.flip ? "transform:scaleX(-1);" : ""}${it.css || ""}">${c}</span>`;
      case "chrono": return `<div class="big" style="font-size:${it.size || 150}px;color:${it.color || "var(--cream)"}">0,0 s</div>`;
      case "title": return `<div class="title ${it.cls || ""}" style="${st}">${rich(c)}</div>`;
      case "big": return `<div class="big ${it.cls || ""}" style="${st}">${rich(c)}</div>`;
      case "text": return `<div class="label ${it.cls || ""}" style="${st}">${rich(c)}</div>`;
      case "small": return `<div class="small ${it.cls || ""}" style="${st}">${rich(c)}</div>`;
      case "chip": return `<div class="chip ${it.cls || ""}" style="${st}">${rich(c)}</div>`;
      case "bubble": return `<div class="bubble ${it.cls || "tail-l"}" style="${st}">${rich(c)}</div>`;
      case "stamp": return `<div class="stamp" style="${st}">${rich(c)}</div>`;
      case "paper": return `<div class="paper" style="${st}">${(it.lines || [c]).map((l, i) => (i === 0 ? `<b>${l}</b>` : `<div>${l}</div>`)).join("")}</div>`;
      case "box": return `<div style="width:${it.w || 300}px;height:${it.h || 300}px;border-radius:${it.radius != null ? it.radius : 30}px;background:${it.bg || "var(--card)"};border:${it.border || "3px solid var(--line)"};display:grid;place-items:center;text-align:center;font:900 ${it.size || 48}px/1.1 var(--display);color:${it.color || "var(--cream)"};${it.css || ""}">${rich(c)}</div>`;
      case "logo": return logoHTML(it.size || 1);
      case "mark": return `<div style="width:${it.size || 150}px;height:${it.size || 150}px">${K.LOGO_SVG.replace('class="mark"', 'style="width:100%;height:100%"')}</div>`;
      case "qr": return qrSVG(it.size || 220, it.seed || 3);
      case "av": return `<div class="av" style="${it.size ? `width:${it.size}px;height:${it.size}px;font-size:${it.size * 0.58}px;` : ""}${it.color ? `border-color:${it.color};` : ""}">${c}</div>`;
      case "icon": return ICONS[c] ? ICONS[c](it.size || 200, it.color) : "";
      case "html": return c;
      default: return c;
    }
  }

  /** items : éléments libres animés par images clés.
   *  { t:"emoji", c:"🧾", x, y, s, r, o, size, in:"pop|rise|fade|drop|left|right|stamp|zoom|up", at, out, outAnim:"fade|pop|fall|up",
   *    k:[[temps, {x,y,s,r,o}, durée, courbe], ...], loop:"float|blink|shake|pulse|spin|tremble|swing", sfx:"pop" | [["nom", temps], ...] } */
  function items(root, list, ctx) {
    const objs = list.map((it, i) => {
      const e = node(root, itemHTML(it), it.x != null ? it.x : CX, it.y != null ? it.y : CY);
      if (it.z) e.style.zIndex = it.z;
      const at = ctx.T(it.at != null ? it.at : 0);
      const out = it.out != null ? ctx.T(it.out) : null;
      const base = { x: it.x != null ? it.x : CX, y: it.y != null ? it.y : CY, s: it.s != null ? it.s : 1, r: it.r || 0, o: it.o != null ? it.o : 1 };
      const kfs = (it.k || []).map(([tm, props, d = 0.5, e2 = "inout"]) => ({ t: ctx.T(tm), props, d, e: e2 }));
      kfs.sort((a, b) => a.t - b.t);
      let prev = base;
      kfs.forEach((k) => { k.from = prev; k.to = { ...prev, ...k.props }; prev = k.to; });
      if (it.sfx) {
        if (typeof it.sfx === "string") ctx.sfx(it.sfx, at, it.vol || 0.8);
        else it.sfx.forEach(([n, tm, v]) => ctx.sfx(n, ctx.T(tm), v || 0.8));
      }
      if (it.in === "stamp") { ctx.sfx("stamp", at + 0.12, 0.9); ctx.fx("shake", at + 0.14, 0.25, 9); }
      if (it.overlay && ctx.cfg[it.overlay]) ctx.overlay({ file: ctx.cfg[it.overlay], x: base.x, y: base.y, w: it.w || 600, h: it.h || 1000, start: at, dur: (out != null ? out : ctx.dur) - at });
      return { it, e, at, out, base, kfs, ph: it.phase != null ? it.phase : i * 1.7 };
    });
    return (t) => {
      objs.forEach(({ it, e, at, out, base, kfs, ph }) => {
        let q = { ...base };
        for (const k of kfs) {
          if (t >= k.t) { const f = (ease[k.e] || ease.inout)(clamp((t - k.t) / k.d)); q = {}; for (const key in k.to) q[key] = lerp(k.from[key], k.to[key], f); }
        }
        const lt = t - at;
        if (t < at) { set(e, { ...q, o: 0 }); return; }
        switch (it.in) {
          case "pop": { const p = pop(t, at, it.d || 0.42); q.s *= p.s; q.o *= p.o; break; }
          case "rise": { const p = rise(t, at, it.d || 0.45); q.y += p.dy; q.o *= p.o; break; }
          case "up": { const k = P(t, at, it.d || 0.5, "out"); q.y += (1 - k) * 700; q.o *= clamp(lt / 0.15); break; }
          case "fade": q.o *= clamp(lt / (it.d || 0.3)); break;
          case "drop": { const k = P(t, at, it.d || 0.75, "bounce"); q.y -= (1 - k) * 1100; break; }
          case "left": { const k = P(t, at, it.d || 0.5, "out"); q.x -= (1 - k) * 1100; break; }
          case "right": { const k = P(t, at, it.d || 0.5, "out"); q.x += (1 - k) * 1100; break; }
          case "stamp": { const k = P(t, at, 0.2, "in"); q.s *= lerp(2.6, 1, k); q.o *= clamp(lt / 0.08); q.r += -8; break; }
          case "zoom": { const k = P(t, at, it.d || 0.6, "elastic"); q.s *= k; break; }
          case "type": { const n = Math.floor(clamp(lt / (it.d || 0.8)) * String(it.c).length); e.firstChild.textContent = String(it.c).slice(0, n); break; }
          default: break;
        }
        if (it.t === "chrono") {
          const stop = it.stop != null ? ctx.T(it.stop) : 1e9;
          const goal = parseFloat(String(it.to != null ? it.to : "").replace(",", "."));
          const rate = goal > 0 && stop < 1e9 && stop > at ? goal / (stop - at) : it.rate || 1;
          const v = Math.max(0, Math.min(t, stop) - at) * rate;
          e.firstChild.textContent = t >= stop && it.final ? it.final : "⏱ " + v.toFixed(1).replace(".", ",") + " s";
        }
        switch (it.loop) {
          case "float": q.y += floaty(t, it.amp || 14, 1.8, ph); break;
          case "blink": q.o *= blink(t, it.hz || 2.2); break;
          case "shake": { const s = shake(t, it.amp || 9); q.x += s.dx; q.y += s.dy; q.r += s.r; break; }
          case "tremble": { const s = shake(t, it.amp || 3.5, 55); q.x += s.dx; q.y += s.dy; break; }
          case "pulse": q.s *= pulse(t, it.amp || 0.06, it.hz || 6); break;
          case "spin": q.r += t * (it.speed || 120); break;
          case "swing": q.r += Math.sin(t * (it.hz || 7)) * (it.amp || 14); break;
          case "bob": q.y -= Math.abs(Math.sin(t * (it.hz || 5))) * (it.amp || 26); break;
          case "orbit": { const a = t * (it.hz || 1.2) + ph; q.x += Math.cos(a) * (it.amp || 330); q.y += Math.sin(a) * (it.amp || 330) * (it.squash || 0.55); q.s *= 0.85 + 0.15 * Math.sin(a); break; }
          case "pace": { const a = t * (it.hz || 3); q.x += Math.sin(a) * (it.amp || 300); const dir = Math.cos(a) >= 0 ? 1 : -1; e.firstChild.style.transform = `scaleX(${it.flip ? -dir : dir})`; q.y -= Math.abs(Math.sin(t * 14)) * 12; break; }
          default: break;
        }
        if (out != null && t >= out) {
          const k = P(t, out, it.od || 0.3, "in");
          if (it.outAnim === "pop") q.s *= 1 - k;
          else if (it.outAnim === "fall") { q.y += k * 1300; q.r += k * 50; }
          else if (it.outAnim === "up") { q.y -= k * 1300; }
          else if (it.outAnim === "left") { q.x -= k * 1200; }
          else if (it.outAnim === "right") { q.x += k * 1200; }
          q.o *= it.outAnim && it.outAnim !== "fade" ? 1 : 1 - k;
        }
        set(e, q);
      });
    };
  }

  function S(name, fn) {
    BA.register(name, (root, p, ctx) => {
      const u = fn(root, p, ctx);
      const x = p.extra ? items(root, p.extra, ctx) : null;
      return (t) => { if (u) u(t); if (x) x(t); };
    });
  }

  // ================================================================ petits dessins
  function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
  function qrSVG(size, seed = 3) {
    const n = 21, r = rng(seed);
    let rects = "";
    const finder = (x, y) => { rects += `<rect x="${x}" y="${y}" width="7" height="7" rx="1.2"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".6"/>`; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inF = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!inF && r() > 0.52) rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
    }
    finder(0, 0); finder(14, 0); finder(0, 14);
    return `<div class="qr" style="width:${size}px;height:${size}px;padding:${size * 0.07}px"><svg viewBox="0 0 21 21" width="100%" height="100%" fill="#1A0F08">${rects}</svg></div>`;
  }

  const ICONS = {
    share: (s, c = "#fff") => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><path d="M27 8l17 15-17 15v-9c-11 0-18 3-23 11 1-12 7-22 23-24z" fill="${c}"/></svg>`,
    save: (s, c = "#FFC83D") => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><path d="M12 5h24a3 3 0 0 1 3 3v35l-15-10-15 10V8a3 3 0 0 1 3-3z" fill="${c}"/></svg>`,
    comment: (s, c = "#fff") => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><path d="M24 6c11 0 20 7.4 20 16.5S35 39 24 39c-2 0-4-.3-6-.8L8 43l2.6-8.2C6.5 31.9 4 27.4 4 22.5 4 13.4 13 6 24 6z" fill="${c}"/><circle cx="15" cy="22.5" r="2.8" fill="#161823"/><circle cx="24" cy="22.5" r="2.8" fill="#161823"/><circle cx="33" cy="22.5" r="2.8" fill="#161823"/></svg>`,
    wa: (s, c = "#fff") => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><path d="M24 4a20 20 0 0 0-17.3 30L4 44l10.3-2.7A20 20 0 1 0 24 4z" fill="${c}"/><path d="M17.5 14.5c.5-.1 1.2 0 1.6.8l2 4.4c.2.5.1 1-.2 1.4l-1.4 1.6c1.4 2.7 3.5 4.8 6.2 6.2l1.6-1.4c.4-.3.9-.4 1.4-.2l4.4 2c.8.4.9 1.1.8 1.6-.6 2.6-3 4-5.6 3.6-7.4-1.2-13.2-7-14.4-14.4-.4-2.6 1-5 3.6-5.6z" fill="#25D366"/></svg>`,
    bolt: (s, c = "#FFC83D") => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><path d="M27 3L9 28h13l-3 17 20-27H25z" fill="${c}"/></svg>`,
    cloud: (s, c = "#fff") => `<svg width="${s}" height="${s * 0.68}" viewBox="0 0 64 44"><path d="M50 42H15a13 13 0 0 1-1.5-25.9A17 17 0 0 1 46 13a14.5 14.5 0 0 1 4 29z" fill="${c}"/></svg>`,
    lock: (s, c = "#FFC83D") => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><rect x="9" y="21" width="30" height="23" rx="5" fill="${c}"/><path d="M15 21v-6a9 9 0 0 1 18 0v6" stroke="${c}" stroke-width="5" fill="none"/><circle cx="24" cy="31" r="3.5" fill="#1A0F08"/></svg>`,
    check: (s, c = "#2BD46A") => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="${c}"/><path d="M14 25l7 7 14-15" stroke="#1A0F08" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    cross: (s, c = "#FF3B30") => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="${c}"/><path d="M16 16l16 16M32 16L16 32" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/></svg>`,
    slash: (s, c = "#FF3B30") => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" stroke="${c}" stroke-width="5" fill="none"/><path d="M10 38L38 10" stroke="${c}" stroke-width="5" stroke-linecap="round"/></svg>`,
    follow: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#FE2C55"/><path d="M24 14v20M14 24h20" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,
    keypad: (s) => `<svg width="${s * 0.55}" height="${s}" viewBox="0 0 44 80"><rect x="2" y="2" width="40" height="76" rx="9" fill="#2a2a30" stroke="#55555f" stroke-width="2"/><rect x="7" y="8" width="30" height="22" rx="3" fill="#9fd4a8"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${8 + (i % 3) * 10}" y="${36 + Math.floor(i / 3) * 9.5}" width="8" height="7" rx="2" fill="#77777f"/>`).join("")}</svg>`,
    appstore: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><rect x="2" y="2" width="44" height="44" rx="11" fill="#2F7BF6"/><path d="M17 33l10-18M31 33L21 15M13 28h22" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    android: (s, c = "#3DDC84") => `<svg width="${s}" height="${s}" viewBox="0 0 48 48"><path d="M10 22a14 14 0 0 1 28 0z" fill="${c}"/><circle cx="18" cy="16" r="1.8" fill="#1A0F08"/><circle cx="30" cy="16" r="1.8" fill="#1A0F08"/><path d="M15 8l3 4M33 8l-3 4" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/><rect x="10" y="24" width="28" height="17" rx="4" fill="${c}"/></svg>`,
  };
  ICONS.waround = (s) => `<div style="width:${s}px;height:${s}px;border-radius:50%;background:#25D366;display:grid;place-items:center">${ICONS.wa(s * 0.62, "#fff")}</div>`;
  window.ICONS = ICONS;

  // ================================================================ TITRE CHOC
  /* p: { lines: "TABLE 4|*35 MIN*", size, y, e: "🧾" | ["🍗","🍚"], eSize, eY, sub, subY, anim: "pop|words|drop|stamp|rise", loop: "blink|shake|pulse", chip, chipY, at } */
  S("title", (root, p, ctx) => {
    const y = p.y || 760, at = ctx.T(p.at || 0);
    const els = [];
    const lines = (Array.isArray(p.lines) ? p.lines : String(p.lines || "").split("|"));
    const size = p.size || 128;
    const lh = size * 0.98;
    const y0 = y - ((lines.length - 1) * lh) / 2;
    lines.forEach((l, i) => els.push({ e: node(root, `<div class="title" style="font-size:${size}px">${rich(l)}</div>`, CX, y0 + i * lh), i }));
    const emos = p.e ? (Array.isArray(p.e) ? p.e : [p.e]) : [];
    const eY = p.eY || y0 - lh / 2 - (p.eSize || 190) * 0.75;
    const gap = Math.min(220, 900 / Math.max(1, emos.length));
    const em = emos.map((c, i) => node(root, `<span class="emoji" style="font-size:${p.eSize || 190}px">${c}</span>`, CX + (i - (emos.length - 1) / 2) * gap, eY));
    const sub = p.sub ? node(root, `<div class="label" style="font-size:${p.subSize || 54}px;color:var(--muted)">${rich(p.sub)}</div>`, CX, p.subY || y0 + (lines.length - 1) * lh + lh * 0.5 + 70) : null;
    const chip = p.chip ? node(root, `<div class="chip acc">${rich(p.chip)}</div>`, CX, p.chipY || y0 - lh / 2 - 70) : null;
    if (p.anim === "stamp") { ctx.sfx("stamp", at + 0.15, 0.9); ctx.fx("shake", at + 0.17, 0.25, 10); }
    if (p.anim === "drop") ctx.sfx("impact", at + 0.32, 0.7);
    return (t) => {
      els.forEach(({ e, i }) => {
        const a = at + (p.anim === "words" ? i * 0.16 : 0);
        let q = { s: 1, o: 1, x: CX, y: y0 + i * lh, r: 0 };
        if (p.anim === "drop") { const k = P(t, a + i * 0.08, 0.6, "bounce"); q.y -= (1 - k) * 1200; }
        else if (p.anim === "stamp") { const k = P(t, a, 0.2, "in"); q.s = lerp(2.4, 1, k); q.o = clamp((t - a) / 0.08); }
        else if (p.anim === "rise") { const r = rise(t, a + i * 0.1, 0.5); q.y += r.dy; q.o = r.o; }
        else if (p.anim !== "none") { const pp = pop(t, a, 0.45); q.s = pp.s; q.o = pp.o; }
        if (p.loop === "blink") q.o *= blink(t);
        if (p.loop === "shake") { const s = shake(t, p.amp || 8); q.x += s.dx; q.y += s.dy; q.r += s.r; }
        if (p.loop === "pulse") q.s *= pulse(t, 0.035, 5);
        if (p.loop === "tremble") { const s = shake(t, 3, 55); q.x += s.dx; q.y += s.dy; }
        set(e, q);
      });
      em.forEach((e, i) => { const pp = pop(t, at + 0.12 + i * 0.1); set(e, { s: pp.s, o: pp.o, y: eY + floaty(t, 12, 2, i) }); });
      if (sub) { const r = rise(t, at + 0.3); set(sub, { y: sub._y + r.dy, o: r.o }); }
      if (chip) { const pp = pop(t, at + 0.05); set(chip, pp); }
    };
  });

  // ================================================================ CHRONO / HORLOGE
  /* p: { v:"35:00", values:[["12:59",0],["13:00","@1"]], run:true, color:"red|cream|acc|grn", label:"TABLE 4", labelColor, y, blink, icon:"⏱", e:"🧍", sub } */
  S("clock", (root, p, ctx) => {
    const y = p.y || 740;
    const col = { red: "var(--red)", cream: "var(--cream)", acc: "var(--accent)", grn: "var(--green)", yel: "var(--yellow)" }[p.color || "red"];
    const card = node(root, `<div class="card" style="padding:40px 70px;display:flex;align-items:center;gap:40px;border-color:${col};border-width:5px;color:${col}">
       <span class="emoji" style="font-size:130px">${p.icon || "⏱️"}</span><span class="big" style="font-size:${p.size || 230}px">--:--</span></div>`, CX, y);
    const big = card.querySelector(".big");
    const label = p.label ? node(root, `<div class="chip ${p.labelCls || ""}" style="font-size:52px;padding:20px 38px">${rich(p.label)}</div>`, CX, y - 250) : null;
    const sub = p.sub ? node(root, `<div class="label" style="font-size:52px;color:var(--muted)">${rich(p.sub)}</div>`, CX, y + 230) : null;
    const vals = (p.values || [[p.v || "00:00", 0]]).map(([v, tm, c]) => [v, ctx.T(tm), c]);
    vals.slice(1).forEach(([, tm]) => ctx.sfx(p.changeSfx || "drop", tm, 0.9));
    if (p.tick) for (let s = 0.3; s < Math.min(ctx.dur, p.tickUntil ? ctx.T(p.tickUntil) : 99); s += 0.5) ctx.sfx("tick", s, 0.5);
    const toSec = (v) => { const [a, b] = v.split(":").map(Number); return a * 60 + b; };
    const show = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    return (t) => {
      let cur = vals[0], ci = 0;
      vals.forEach((v, i) => { if (t >= v[1]) { cur = v; ci = i; } });
      let txt = cur[0];
      if (p.run && !p.values) txt = show(toSec(cur[0]) + t * (p.speed || 1));
      if (p.count) { const [a, b, tm, d] = p.count; const k = P(t, ctx.T(tm), d || 1, "inout"); txt = show(lerp(toSec(a), toSec(b), k)); }
      big.textContent = txt;
      if (cur[2]) big.style.color = { red: "var(--red)", cream: "var(--cream)", acc: "var(--accent)", grn: "var(--green)" }[cur[2]] || cur[2];
      else big.style.color = "";
      const pp = pop(t, 0, 0.5);
      let q = { s: pp.s, o: pp.o };
      if (ci > 0) { const k = P(t, cur[1], 0.35, "back"); q.s *= lerp(1.35, 1, k); }
      if (p.blink) big.style.opacity = blink(t, 1.6);
      if (p.shake) { const s = shake(t, 6); q.x = CX + s.dx; q.y = y + s.dy; }
      set(card, q);
      if (label) set(label, pop(t, 0.12));
      if (sub) { const r = rise(t, ctx.T(p.subAt || 0.35)); set(sub, { y: sub._y + r.dy, o: r.o }); }
    };
  });

  // ================================================================ COMPTEUR
  /* p: { formula:["2 commandes × 3 000 F","× 30 jours"], fAt:[0,"@0+0.8"], to:180000, from:0, at, d, unit:" F", after:"/ mois", label, color, y } */
  S("counter", (root, p, ctx) => {
    const y = p.y || 820;
    const lines = (p.formula || []).map((f, i) => node(root, `<div class="label" style="font-size:${p.fSize || 64}px">${rich(f)}</div>`, CX, (p.fY || 470) + i * (p.fGap || 100)));
    const fAt = (p.fAt || lines.map((_, i) => i * 0.6)).map(ctx.T);
    const col = { red: "var(--red)", acc: "var(--accent)", grn: "var(--green)", yel: "var(--yellow)", cream: "var(--cream)" }[p.color || "acc"];
    const big = node(root, `<div style="display:flex;align-items:baseline;gap:20px"><span class="big" style="color:${col};font-size:${p.size || 200}px">0</span><span class="label" style="font-size:${p.unitSize || 90}px;color:${col}">${p.unit || ""}</span></div>`, CX, y);
    const num = big.querySelector(".big");
    const after = p.after ? node(root, `<div class="label" style="font-size:64px">${rich(p.after)}</div>`, CX, y + (p.afterGap || 170)) : null;
    const label = p.label ? node(root, `<div class="chip ${p.labelCls || "acc"}">${rich(p.label)}</div>`, CX, (p.labelY || y - 200)) : null;
    const at = ctx.T(p.at != null ? p.at : 0.2), d = p.d || 1.3;
    if (p.cash !== false) ctx.sfx(p.endSfx || "cash", at + d, 0.8);
    if (p.ticks !== false) for (let s = 0; s < d; s += 0.09) ctx.sfx("tick", at + s, 0.25);
    lines.forEach((_, i) => ctx.sfx("pop", fAt[i], 0.5));
    return (t) => {
      lines.forEach((e, i) => { const r = rise(t, fAt[i], 0.4); set(e, { y: e._y + r.dy, o: r.o }); });
      const k = P(t, at, d, "out");
      const v = lerp(p.from || 0, p.to, k);
      num.textContent = p.text && k >= 1 ? p.text : (p.decimals ? v.toFixed(p.decimals) : fmtNum(v));
      const pp = pop(t, at - 0.15, 0.4);
      const punch = t > at + d ? 1 + 0.12 * (1 - P(t, at + d, 0.3, "out")) : 1;
      set(big, { s: pp.s * punch, o: pp.o });
      if (after) { const r = rise(t, at + d * 0.6); set(after, { y: after._y + r.dy, o: r.o }); }
      if (label) set(label, pop(t, ctx.T(p.labelAt || 0)));
    };
  });

  // ================================================================ TÉLÉPHONE
  const MENU = [
    { e: "🍗", n: "Poulet braisé", p: "2 500 F" },
    { e: "🍚", n: "Riz gras", p: "1 500 F" },
    { e: "🐟", n: "Capitaine braisé", p: "4 000 F" },
    { e: "🥘", n: "Tô sauce gombo", p: "1 000 F" },
    { e: "🧃", n: "Jus de gingembre", p: "500 F" },
    { e: "🍷", n: "Bissap", p: "500 F" },
  ];
  window.MENU = MENU;
  const dishHTML = (d, cls = "") => `<div class="dish ${cls}"><div class="ph">${d.e}</div><div><div class="nm">${d.n}</div><div class="pr">${d.p}</div></div><div class="add">+</div></div>`;

  /** fabrique un téléphone avec des écrans. views: [[nom, temps, options], ...] */
  function makePhone(root, p, ctx) {
    const x = p.x != null ? p.x : CX, y = p.y != null ? p.y : 790;
    const ph = node(root, `<div class="phone"><div class="scr"><div class="island"></div></div></div>`, x, y);
    const baseS = p.s || (p.small ? 0.7 : 1);
    const scr = ph.querySelector(".scr");
    const views = (p.views || [["menu", 0]]).map(([name, tm, o = {}]) => {
      const v = h("div", "view");
      const lt = ctx.T(tm);
      const resto = o.resto || p.resto || "Chez Awa";
      const table = o.table || p.table || "Table 3";
      switch (name) {
        case "scan":
          v.style.padding = "0";
          v.innerHTML = `<div class="cam"></div><div class="cam"><div style="position:absolute;left:50%;top:46%;transform:translate(-50%,-50%) rotate(-4deg)">${qrSVG(220, 5)}</div><div class="frame"><i></i><i></i><i></i><i></i></div>
            <div class="scanline" style="position:absolute;left:24%;right:24%;height:6px;border-radius:3px;background:var(--orange);box-shadow:0 0 24px var(--orange)"></div>
            <div class="hint">${o.hint || "Scanne le QR code de la table"}</div></div>`;
          break;
        case "menu": {
          const list = (o.items || p.items || MENU.slice(0, 5)).map((d) => (typeof d === "number" ? MENU[d] : d));
          v.innerHTML = `<div class="app-h"><div>Menu<div class="resto">${resto} · ${table}</div></div><div style="font:48px/1 var(--emoji)">🛒</div></div>
            <div class="list">${list.map((d, i) => dishHTML(d, (o.off || []).includes(i) ? "off" : "")).join("")}</div>
            <div class="badge" style="position:absolute;right:20px;top:66px;min-width:44px;height:44px;border-radius:22px;background:var(--red);color:#fff;font:900 26px/44px var(--display);text-align:center;padding:0 10px">0</div>`;
          break;
        }
        case "cart": {
          const list = (o.items || [[MENU[0], 2], [MENU[1], 1], [MENU[4], 2]]).map(([d, q]) => [typeof d === "number" ? MENU[d] : d, q]);
          v.innerHTML = `<div class="app-h"><div>Ton panier<div class="resto">${resto} · ${table}</div></div></div>
            ${list.map(([d, q]) => `<div class="dish"><div class="ph">${d.e}</div><div><div class="nm">${q} × ${d.n}</div><div class="pr">${d.p}</div></div></div>`).join("")}
            ${o.note ? `<div class="field on"><div class="k">Remarque</div><div class="v">${o.note}</div></div>` : ""}
            <div style="display:flex;justify-content:space-between;margin-top:14px;font:900 34px/1 var(--display)"><span>Total</span><span>${o.total || "7 500 F"}</span></div>
            <div class="btn">${o.btn || "Commander"} ➜</div>`;
          break;
        }
        case "sent":
          v.innerHTML = `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px;background:#E9FBEF">
            ${ICONS.check(200)}<div style="font:900 44px/1.1 var(--display);text-align:center">${o.title || "Commande envoyée !"}</div>
            <div style="font:700 28px/1.3 var(--font);color:#4b6b55;text-align:center;padding:0 30px">${o.sub || "La cuisine l'a reçue 🍳"}</div></div>`;
          break;
        case "note": {
          v.innerHTML = `<div class="app-h"><div>Ta commande<div class="resto">${resto} · ${table}</div></div></div>
            ${dishHTML(o.dish || MENU[0])}
            <div class="field on"><div class="k">Remarque pour la cuisine</div><div class="v typed"></div></div>
            <div class="btn">Commander ➜</div>`;
          v._type = o.text || "Sans piment 🙏";
          break;
        }
        case "form": {
          const f = o.fields || [["Nom", "Moussa"], ["Quartier", "Badalabougou"], ["Téléphone", "76 •• •• ••"], ["Commande", "2 × Poulet braisé"]];
          v.innerHTML = `<div class="app-h"><div>Livraison 🛵<div class="resto">${resto}</div></div></div>
            ${f.map(([k]) => `<div class="field"><div class="k">${k}</div><div class="v"></div></div>`).join("")}
            <div class="btn">Envoyer la commande ➜</div>`;
          v._fields = f;
          break;
        }
        case "admin": {
          const list = (o.items || MENU.slice(0, 5)).map((d) => (typeof d === "number" ? MENU[d] : d));
          v.innerHTML = `<div class="app-h"><div>Mon menu<div class="resto">BonApp · Gérant</div></div><div style="font:48px/1 var(--emoji)">⚙️</div></div>
            ${list.map((d, i) => `<div class="dish adm" data-i="${i}"><div class="ph">${d.e}</div><div><div class="nm">${d.n}</div><div class="pr">${d.p}</div></div>
              <div class="tg" style="margin-left:auto;width:86px;height:50px;border-radius:25px;background:var(--green);position:relative;flex:none"><i style="position:absolute;top:5px;left:41px;width:40px;height:40px;border-radius:50%;background:#fff"></i></div></div>`).join("")}`;
          break;
        }
        case "orders": {
          v.innerHTML = `<div class="app-h"><div>Commandes<div class="resto">${resto} · en direct</div></div><div style="font:48px/1 var(--emoji)">🔔</div></div><div class="ol"></div>`;
          v._orders = o.orders || [["Table 2", "2 × Riz gras"], ["Table 5", "1 × Capitaine"], ["Table 1", "3 × Bissap"], ["Livraison", "Poulet braisé"]];
          v._orders.forEach((_, i) => ctx.sfx(o.sound || "notif", lt + 0.2 + i * (o.every || 0.7), 0.6));
          break;
        }
        case "dash":
          v.innerHTML = `<div class="app-h"><div>Aujourd'hui<div class="resto">${resto}</div></div><div style="font:48px/1 var(--emoji)">📊</div></div>
            <div style="border-radius:26px;background:#fff;padding:24px;box-shadow:0 6px 20px rgba(60,30,10,.08)"><div style="font:800 22px/1 var(--font);color:#8B6F5C">VENTES DU JOUR</div><div class="dv" style="font:900 64px/1.1 var(--display);margin-top:8px">0 F</div></div>
            <div class="ol" style="margin-top:20px"></div>`;
          v._orders = o.orders || [["#58 · Table 4", "5 000 F"], ["#59 · Livraison", "3 500 F"], ["#60 · Table 1", "4 000 F"]];
          v._to = o.to || 187500;
          break;
        case "store":
          v.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:26px;padding-top:120px">${ICONS.appstore(170)}<div style="font:900 40px/1 var(--display)">Installer l'appli ?</div>
            <div style="padding:20px 60px;border-radius:30px;background:#2F7BF6;color:#fff;font:900 34px/1 var(--display)">Télécharger</div><div style="font:700 26px/1 var(--font);color:#8B6F5C">245 Mo · 4 min…</div></div>`;
          break;
        case "home":
          v.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-items:center;background:var(--bg);">${logoHTML(0.55)}</div>`;
          break;
        default:
          v.innerHTML = o.html || "";
      }
      scr.appendChild(v);
      return { name, v, t: lt, o };
    });
    const taps = (p.taps || []).map(([tx, ty, tm]) => {
      const e = h("div", "", "", { position: "absolute", left: tx - 45 + "px", top: ty - 45 + "px", width: "90px", height: "90px", borderRadius: "50%", background: "rgba(255,106,19,.35)", border: "5px solid rgba(255,255,255,.9)", zIndex: 10, opacity: 0 });
      scr.appendChild(e);
      const tt = ctx.T(tm);
      ctx.sfx("click", tt, 0.8);
      return { e, t: tt };
    });
    return {
      el: ph, x, y,
      update(t, q = {}) {
        // écran actif + glissement entre écrans
        let ai = 0;
        views.forEach((v, i) => { if (t >= v.t) ai = i; });
        views.forEach((v, i) => {
          const isA = i === ai, isPrev = i === ai - 1;
          const k = P(t, views[ai].t, 0.32, "out");
          if (isA) { v.v.style.display = "block"; v.v.style.transform = ai > 0 ? `translateX(${((1 - k) * 100).toFixed(2)}%)` : ""; }
          else if (isPrev && k < 1) { v.v.style.display = "block"; v.v.style.transform = `translateX(${(-k * 35).toFixed(2)}%)`; }
          else v.v.style.display = "none";
          v.v.style.zIndex = isA ? 2 : 1;
          const lt = t - v.t;
          if (v.name === "scan") { const sl = v.v.querySelector(".scanline"); sl.style.top = (30 + 34 * (0.5 + 0.5 * Math.sin(lt * 4))).toFixed(1) + "%"; }
          if (v.name === "menu") {
            const adds = v.o.adds || [];
            let n = 0;
            adds.forEach(([idx, tm]) => { if (t >= ctx.T(tm)) n++; });
            const b = v.v.querySelector(".badge"); b.textContent = n; b.style.transform = `scale(${n ? 1 + 0.3 * (1 - P(t, Math.max(...adds.map(([, tm]) => ctx.T(tm)).filter((x) => x <= t), -9), 0.25)) : 1})`;
            v.v.querySelectorAll(".dish .add").forEach((a, i) => { const hit = adds.find(([idx, tm]) => idx === i && t >= ctx.T(tm)); a.style.background = hit ? "var(--green)" : ""; a.textContent = hit ? "✓" : "+"; });
            if (v.o.scroll) { const k2 = P(t, ctx.T(v.o.scroll[0]), v.o.scroll[2] || 1.2, "inout"); v.v.querySelector(".list").style.transform = `translateY(${(-k2 * v.o.scroll[1]).toFixed(1)}px)`; }
            (v.o.offAt || []).forEach(([idx, tm]) => { const d = v.v.querySelectorAll(".dish")[idx]; if (d) d.classList.toggle("off", t >= ctx.T(tm)); });
          }
          if (v.name === "note") { const n = Math.floor(clamp((lt - 0.4) / 0.9) * v.v._type.length); v.v.querySelector(".typed").textContent = v.v._type.slice(0, n); }
          if (v.name === "form") {
            const fs = v.v.querySelectorAll(".field");
            v.v._fields.forEach(([, val], i) => { const a = 0.25 + i * (v.o.step || 0.55); const n = Math.floor(clamp((lt - a) / 0.45) * val.length); fs[i].querySelector(".v").textContent = val.slice(0, n); fs[i].classList.toggle("on", lt >= a && lt < a + (v.o.step || 0.55)); });
          }
          if (v.name === "admin") {
            (v.o.offAt || []).forEach(([idx, tm]) => { const d = v.v.querySelectorAll(".dish")[idx]; const on = t >= ctx.T(tm); d.classList.toggle("off", on); const tg = d.querySelector(".tg"); tg.style.background = on ? "#bbb" : "var(--green)"; tg.querySelector("i").style.left = on ? "5px" : "41px"; });
            (v.o.price || []).forEach(([idx, val, tm]) => { const d = v.v.querySelectorAll(".dish")[idx]; const pr = d.querySelector(".pr"); if (pr._p == null) pr._p = pr.textContent; const on = t >= ctx.T(tm); pr.textContent = on ? val : pr._p; pr.style.color = on ? "var(--green)" : ""; pr.style.transform = on ? `scale(${1 + 0.4 * (1 - P(t, ctx.T(tm), 0.3))})` : ""; pr.style.transformOrigin = "left center"; });
          }
          if (v.name === "orders" || v.name === "dash") {
            const ol = v.v.querySelector(".ol");
            const every = v.o.every || 0.7;
            const n = Math.max(0, Math.min(v.v._orders.length, Math.floor((lt - 0.2) / every) + 1));
            if (ol._n !== n) {
              ol.innerHTML = v.v._orders.slice(0, n).reverse().map(([a, b], i) => `<div class="dish" style="${i === 0 ? "outline:5px solid var(--yellow)" : ""}"><div class="ph" style="width:64px;height:64px;font-size:38px">🧾</div><div><div class="nm">${a}</div><div class="pr">${b}</div></div></div>`).join("");
              ol._n = n;
            }
            if (v.name === "dash") v.v.querySelector(".dv").textContent = fmtNum(lerp(0, v.v._to, P(t, v.t + 0.3, 1.4, "out"))) + " F";
          }
        });
        taps.forEach(({ e, t: tt }) => { const lt = t - tt; e.style.opacity = lt < 0 || lt > 0.45 ? 0 : 1 - lt / 0.45; e.style.transform = `scale(${lerp(0.5, 1.3, clamp(lt / 0.45))})`; });
        set(ph, { x: q.x != null ? q.x : x, y: q.y != null ? q.y : y, s: q.s != null ? q.s : baseS, r: q.r || 0, o: q.o != null ? q.o : 1 });
      },
    };
  }
  window.makePhone = makePhone;

  /* p: { x, y, s, views:[["scan",0],["menu","@1",{adds:[[0,"@1+0.6"]]}],["cart","@2"],["sent","@2+1"]], taps:[[x,y,t]], label, enter:"rise|pop|right", float } */
  S("phone", (root, p, ctx) => {
    const ph = makePhone(root, p, ctx);
    (p.views || []).forEach(([name, tm, o]) => { if (name === "sent") ctx.sfx("success", ctx.T(tm), 0.6); });
    const label = p.label ? node(root, `<div class="chip acc" style="font-size:44px">${rich(p.label)}</div>`, p.labelX || CX, p.labelY || 300) : null;
    return (t) => {
      let q = {};
      if (p.enter === "pop") { const pp = pop(t, 0); q.s = (p.s || 1) * pp.s; q.o = pp.o; }
      else if (p.enter === "right") { const k = P(t, 0, 0.5); q.x = ph.x + (1 - k) * 900; }
      else { const r = rise(t, 0, 0.55, 160); q.y = ph.y + r.dy; q.o = r.o; }
      if (p.float) q.y = (q.y != null ? q.y : ph.y) + floaty(t, 10, 1.6);
      if (p.zoom) { const [tm, sc, dx, dy] = p.zoom; const k = P(t, ctx.T(tm), 0.6, "inout"); q.s = lerp(p.s || 1, sc, k); q.x = ph.x + (dx || 0) * k; q.y = (q.y != null ? q.y : ph.y) + (dy || 0) * k; }
      ph.update(t, q);
      if (label) set(label, pop(t, 0.15));
    };
  });

  // ================================================================ ÉCRAN CUISINE
  function makeKitchen(root, p, ctx) {
    const x = p.x != null ? p.x : CX, y = p.y != null ? p.y : 780;
    const el = node(root, `<div class="kds"><div class="scr"><div class="top"><span>🍳 ${p.title || "Cuisine"}</span><span class="live"><i></i>EN DIRECT</span></div><div class="lane"></div>
      <div class="empty">${p.empty || ""}</div><div class="dingf" style="position:absolute;inset:0;background:var(--yellow);opacity:0;mix-blend-mode:overlay"></div>
      <div class="dingt" style="position:absolute;z-index:6;left:50%;top:50%;transform:translate(-50%,-50%);font:900 150px/1 var(--display);color:#fff;opacity:0;text-shadow:0 10px 40px rgba(0,0,0,.6)">DING&nbsp;!</div></div></div>`, x, y);
    const lane = el.querySelector(".lane");
    const compact = p.compact;
    const big = p.big;
    const cw = big ? 862 : compact ? 270 : 420, chh = big ? 340 : compact ? 210 : 270, cols = big ? 1 : compact ? 3 : 2;
    const orders = (p.orders || []).map((o, i) => {
      const at = ctx.T(o.at != null ? o.at : 0.2);
      const c = h("div", "order " + (o.cls || ""), `<div class="oh"><span>${o.t || "Table " + (i + 1)}</span><small>${o.tag || "à l'instant"}</small></div><div class="ob">${(o.items || ["2 × Poulet braisé"]).join("<br>")}${o.note ? `<div class="note">${o.note}</div>` : ""}</div>`);
      c.style.width = cw - 18 + "px";
      if (big) { c.querySelector(".ob").style.font = "800 48px/1.4 var(--display)"; c.querySelector(".ob").style.padding = "26px 34px"; c.querySelector(".oh").style.font = "900 50px/1 var(--display)"; c.querySelector(".oh").style.padding = "26px 34px"; c.querySelector(".oh small").style.font = "800 30px/1 var(--font)"; const nt = c.querySelector(".note"); if (nt) nt.style.font = "900 44px/1.1 var(--display)"; }
      if (compact) { c.style.fontSize = "0.8em"; c.querySelector(".ob").style.font = "800 24px/1.3 var(--display)"; c.querySelector(".oh").style.font = "900 26px/1 var(--display)"; c.querySelector(".oh").style.padding = "14px 18px"; }
      lane.appendChild(c);
      if (o.ding !== false && !p.silent) ctx.sfx(p.sfx || "ding", at, 0.9);
      return { c, at, i, o };
    });
    const dingTimes = orders.filter((o) => o.o.ding !== false).map((o) => o.at);
    return {
      el, x, y,
      update(t, q = {}) {
        const arrived = orders.filter((o) => t >= o.at);
        orders.forEach((o) => {
          const lt = t - o.at;
          if (lt < 0) { o.c.style.opacity = 0; return; }
          // la plus récente en premier (en haut à gauche)
          const rank = arrived.length - 1 - arrived.indexOf(o);
          const slot = p.fifo ? o.i : rank;
          const cx = (slot % cols) * (cw + 12), cy = Math.floor(slot / cols) * (chh + 14);
          let k = P(lt, 0, 0.45, "back");
          let op = slot >= (big ? 1 : cols * 2) ? 0 : clamp(lt / 0.12);
          if (o.o.gone != null) { const g = ctx.T(o.o.gone); if (t >= g) { const kk = P(t, g, 0.5, "in"); k = 1 - kk; op *= 1 - kk; } }
          o.c.style.opacity = op;
          o.c.style.transform = `translate(${cx}px, ${(cy - (1 - k) * 120).toFixed(1)}px) scale(${lerp(0.7, 1, k).toFixed(3)})`;
          o.c.classList.toggle("new", lt < 1.2 && rank === 0 && !p.noFlash);
        });
        el.querySelector(".empty").style.opacity = arrived.length ? 0 : 1;
        let f = 0, dt = 0;
        dingTimes.forEach((d) => { const lt = t - d; if (lt >= 0 && lt < 0.6) { f = Math.max(f, 1 - lt / 0.6); } if (lt >= 0 && lt < 0.7) dt = Math.max(dt, 1 - lt / 0.7); });
        el.querySelector(".dingf").style.opacity = (f * 0.5).toFixed(3);
        const dtEl = el.querySelector(".dingt");
        dtEl.style.opacity = p.bigDing === false ? 0 : (dt > 0 ? clamp(dt * 2) : 0);
        dtEl.style.transform = `translate(-50%,-50%) scale(${lerp(1.3, 0.9, 1 - dt).toFixed(3)})`;
        set(el, { x: q.x != null ? q.x : x, y: q.y != null ? q.y : y, s: (q.s != null ? q.s : p.s || 1) * (1 + f * 0.03), o: q.o != null ? q.o : 1, r: q.r || 0 });
      },
    };
  }
  window.makeKitchen = makeKitchen;

  /* p: { orders:[{t:"TABLE 3", tag:"NOUVELLE COMMANDE", items:[...], note, at}], title, empty, compact, y, s, label } */
  S("kitchen", (root, p, ctx) => {
    const k = makeKitchen(root, p, ctx);
    const label = p.label ? node(root, `<div class="chip acc" style="font-size:46px">${rich(p.label)}</div>`, CX, p.labelY || (k.y - 420 * (p.s || 1))) : null;
    return (t) => {
      const r = p.enter === "none" ? { dy: 0, o: 1 } : rise(t, 0, 0.5, 120);
      let q = { y: k.y + r.dy, o: r.o };
      if (p.zoom) { const [tm, sc] = p.zoom; q.s = lerp(p.s || 1, sc, P(t, ctx.T(tm), 0.6, "inout")); }
      k.update(t, q);
      if (label) set(label, pop(t, ctx.T(p.labelAt || 0.1)));
    };
  });

  // ================================================================ FLUX téléphone → (serveur) → cuisine
  /* p: { phone:{views...}, at (départ du paquet), via:"cloud", order:{...}, label, packet:"🧾" } */
  S("flow", (root, p, ctx) => {
    const ph = makePhone(root, { small: true, x: p.px || 300, y: p.py || 700, views: p.views || [["cart", 0], ["sent", p.at != null ? p.at : 0.9]], ...(p.phone || {}) }, ctx);
    const kd = makeKitchen(root, { x: p.kx || 620, y: p.ky || 1030, s: p.ks || 0.66, orders: p.orders || [{ t: "Table 3", tag: "nouvelle", items: ["2 × Poulet braisé", "1 × Riz gras"], at: (p.at != null ? p.at : 0.9) + (p.via ? 1.4 : 0.6) }], title: "Cuisine" }, ctx);
    const at = ctx.T(p.at != null ? p.at : 0.9);
    const cloud = p.via ? node(root, `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">${ICONS.cloud(250, "#FFF3E3")}<div class="label" style="font-size:40px">${p.viaLabel || "Serveur 🔒"}</div></div>`, 790, 600) : null;
    const pk = node(root, `<span class="emoji" style="font-size:110px">${p.packet || "🧾"}</span>`, 0, 0);
    const trail = node(root, ICONS.bolt(120), 0, 0);
    ctx.sfx("swoosh", at, 0.8);
    if (p.via) ctx.sfx("swoosh", at + 0.75, 0.7);
    const pts = p.via ? [[ph.x + 40, ph.y - 60], [790, 600], [kd.x, kd.y - 40]] : [[ph.x + 60, ph.y + 40], [kd.x, kd.y - 40]];
    const label = p.label ? node(root, `<div class="chip acc" style="font-size:50px">${rich(p.label)}</div>`, p.labelX || 770, p.labelY || 470) : null;
    return (t) => {
      const r = rise(t, 0, 0.5, 120);
      ph.update(t, { y: ph.y + r.dy, o: r.o });
      kd.update(t, { y: kd.y + rise(t, 0.15, 0.5, 120).dy, o: rise(t, 0.15).o });
      if (cloud) { const pp = pop(t, 0.3); set(cloud, { ...pp, y: 600 + floaty(t, 8) }); }
      // le paquet voyage
      const seg = pts.length - 1, D = p.via ? 1.3 : 0.6;
      const k = clamp((t - at) / D);
      const f = k * seg, si = Math.min(seg - 1, Math.floor(f)), sk = ease.inout(f - si);
      const [x0, y0] = pts[si], [x1, y1] = pts[si + 1];
      const arc = Math.sin(sk * Math.PI) * -80;
      const vis = t >= at && t < at + D + 0.05;
      set(pk, { x: lerp(x0, x1, sk), y: lerp(y0, y1, sk) + arc, s: vis ? 1 : 0.3, o: vis ? 1 : 0, r: sk * 20 });
      set(trail, { x: lerp(x0, x1, sk) - 60, y: lerp(y0, y1, sk) + arc - 50, o: vis ? 0.9 : 0, s: 0.6 });
      if (label) set(label, pop(t, 0.1));
    };
  });

  // ================================================================ TABLEAU DE BORD
  /* p: { sales:187500, top:[["Poulet braisé",100,"48"],...], tables:"ggoggoggog", focus:[null,"sales","top","tables"], y } */
  S("dashboard", (root, p, ctx) => {
    const y = p.y || 790;
    const top = p.top || [["🍗 Poulet braisé", 100, "48"], ["🍚 Riz gras", 74, "35"], ["🐟 Capitaine", 52, "24"]];
    const tables = (p.tables || "ggoggogggo").split("");
    const el = node(root, `<div class="dash"><div class="dh">📊 Tableau de bord<span>${p.date || "Aujourd'hui · 22h"}</span></div>
      <div class="tile t-sales"><div class="k">Ventes du jour</div><div class="v"><span class="sv">0</span> F</div><div style="font:800 26px/1 var(--font);color:var(--green);margin-top:8px">▲ ${p.orders || 75} commandes</div></div>
      <div class="tile t-top"><div class="k">Plats les plus vendus</div>${top.map(([n, w, v]) => `<div class="bar"><span class="bn">${n}</span><span class="bt"><i data-w="${w}" style="width:0%"></i></span><span class="bv">${v}</span></div>`).join("")}</div>
      <div class="tile t-tab"><div class="k">Tables en ce moment</div><div class="tables">${tables.map((c, i) => `<i style="background:${c === "g" ? "var(--green)" : c === "o" ? "var(--orange)" : "#cfc3b6"}">${i + 1}</i>`).join("")}</div></div></div>`, CX, y);
    const sv = el.querySelector(".sv");
    const bars = el.querySelectorAll(".bar i");
    const tiles = { sales: el.querySelector(".t-sales"), top: el.querySelector(".t-top"), tables: el.querySelector(".t-tab") };
    const focus = p.focus || [];
    const sAt = ctx.T(p.salesAt != null ? p.salesAt : (focus.indexOf("sales") >= 0 ? "@" + focus.indexOf("sales") : 0.3));
    const tAt = ctx.T(p.topAt != null ? p.topAt : (focus.indexOf("top") >= 0 ? "@" + focus.indexOf("top") : 0.6));
    ctx.sfx("cash", sAt + 1.2, 0.6);
    for (let s = 0; s < 1.2; s += 0.1) ctx.sfx("tick", sAt + s, 0.2);
    return (t) => {
      const st = ctx.step(t);
      const fz = focus[st];
      let s = p.s || 1;
      if (p.zoomOut) s *= lerp(1.6, 1, P(t, 0, 0.7, "out"));
      const r = rise(t, 0, 0.5, 120);
      set(el, { y: y + r.dy, o: r.o, s });
      sv.textContent = fmtNum(lerp(0, p.sales || 187500, P(t, sAt, 1.2, "out")));
      bars.forEach((b, i) => { b.style.width = (b.dataset.w * P(t, tAt + i * 0.15, 0.7, "out")).toFixed(1) + "%"; });
      Object.entries(tiles).forEach(([k, e]) => {
        const on = !fz || fz === k;
        e.style.opacity = on ? 1 : 0.3;
        e.style.transform = fz === k ? `scale(${lerp(1, 1.04, P(t, ctx.beats[st].start, 0.3))})` : "";
        e.style.outline = fz === k ? "5px solid var(--orange)" : "none";
      });
    };
  });

  // ================================================================ AVANT / MAINTENANT
  /* p: { left:{h:"AVANT", e:"🙋🏾‍♂️", lines:["⏱ 15 min","« S'il vous plaît ! »"], loop:"swing"}, right:{h:"MAINTENANT", e:"📱", lines:[...], ok:true}, focus:[null,"l","r","both"] } */
  S("split", (root, p, ctx) => {
    const side = (s, x, cls) => node(root, `<div class="card" style="width:480px;height:820px;display:flex;flex-direction:column;align-items:center;padding:40px 24px;gap:26px">
        <div class="chip ${cls}" style="font-size:44px">${s.h}</div><div class="emoji em" style="font-size:200px;margin-top:20px">${s.e}</div>
        ${(s.lines || []).map((l) => `<div class="label ln" style="font-size:42px;white-space:normal">${rich(l)}</div>`).join("")}</div>`, x, 790);
    const L = side(p.left, 290, "red"), Rr = side(p.right, 790, "grn");
    const vs = node(root, `<div style="width:120px;height:120px;border-radius:50%;background:var(--cream);color:var(--ink);display:grid;place-items:center;font:900 44px/1 var(--display)">VS</div>`, CX, 790);
    const focus = p.focus || [];
    const okM = node(root, ICONS.check(130), 975, 385);
    const xM = node(root, ICONS.cross(130), 475, 385);
    const lineAt = (side, i) => ctx.T((p[side].at || [])[i] != null ? p[side].at[i] : (side === "left" ? "@1" : "@2") + "+" + (0.3 + i * 0.5));
    [...L.querySelectorAll(".ln")].forEach((_, i) => ctx.sfx("pop", lineAt("left", i), 0.5));
    [...Rr.querySelectorAll(".ln")].forEach((_, i) => ctx.sfx("pop", lineAt("right", i), 0.5));
    const okAt = ctx.T(p.okAt || "@2+1.2"), xAt = ctx.T(p.xAt || "@1+1.4");
    ctx.sfx("success", okAt, 0.7); ctx.sfx("buzz", xAt, 0.5);
    return (t) => {
      const f = focus[ctx.step(t)];
      const rl = P(t, 0, 0.5), rr = P(t, 0.12, 0.5);
      set(L, { x: 290 - (1 - rl) * 700, s: f === "l" ? 1.04 : f === "r" ? 0.94 : 1, o: f === "r" ? 0.45 : 1 });
      set(Rr, { x: 790 + (1 - rr) * 700, s: f === "r" ? 1.04 : f === "l" ? 0.94 : 1, o: f === "l" ? 0.45 : 1 });
      set(vs, pop(t, 0.35));
      [...L.querySelectorAll(".ln")].forEach((e, i) => { e.style.opacity = clamp((t - lineAt("left", i)) / 0.2); });
      [...Rr.querySelectorAll(".ln")].forEach((e, i) => { e.style.opacity = clamp((t - lineAt("right", i)) / 0.2); });
      const le = L.querySelector(".em"), re = Rr.querySelector(".em");
      le.style.transform = `rotate(${(Math.sin(t * 8) * (p.left.loop === "swing" ? 12 : 0)).toFixed(1)}deg)`;
      re.style.transform = `scale(${pulse(t, 0.04, 4).toFixed(3)})`;
      set(okM, pop(t, okAt));
      set(xM, pop(t, xAt));
    };
  });

  // ================================================================ LISTES (étapes, astuces, raisons, check-list, 4 cases)
  /* p: { title, titleSize, items:[{e, t, sub, v, n}], layout:"rows|grid|check", offset:1, y0, gap, ok:[[i,"@4"]], x:[[i,"@4"]], dimPast } */
  S("list", (root, p, ctx) => {
    const off = p.offset != null ? p.offset : 1;
    const layout = p.layout || "rows";
    const title = p.title ? node(root, `<div class="title" style="font-size:${p.titleSize || 96}px">${rich(p.title)}</div>`, CX, p.titleY || 410) : null;
    const n = p.items.length;
    const els = p.items.map((it, i) => {
      let html, x = CX, y;
      if (layout === "grid") {
        html = `<div class="box4"><div class="k">${rich(it.t)}</div><div class="v">${it.e ? `<span class="emoji" style="font-size:80px">${it.e}</span>` : ""}</div></div>`;
        x = i % 2 ? 790 : 290; y = (p.y0 || 690) + Math.floor(i / 2) * 370;
      } else if (layout === "check") {
        html = `<div class="row"><div class="cb"></div>${it.e ? `<div class="ic">${it.e}</div>` : ""}<div class="tx">${rich(it.t)}${it.sub ? `<small>${rich(it.sub)}</small>` : ""}</div></div>`;
        y = (p.y0 || 600) + i * (p.gap || 190);
      } else {
        html = `<div class="row ${p.mark === "x" ? "x" : ""}"><div class="num">${p.mark === "x" ? "✕" : it.n || i + 1}</div>${it.e ? `<div class="ic">${it.e}</div>` : ""}<div class="tx">${rich(it.t)}${it.sub ? `<small>${rich(it.sub)}</small>` : ""}</div>${it.v ? `<div class="val">${rich(it.v)}</div>` : ""}</div>`;
        y = (p.y0 || 600) + i * (p.gap || 190);
      }
      const e = node(root, html, x, y);
      const at = ctx.T(it.at != null ? it.at : p.all ? 0.2 + i * 0.12 : "@" + (i + off));
      ctx.sfx(layout === "check" ? "success" : p.mark === "x" ? "buzz" : "pop", at + (layout === "check" ? 0.35 : 0), p.mark === "x" ? 0.35 : 0.6);
      return { e, at, it, x, y };
    });
    const okT = {}, xT = {};
    (p.ok || []).forEach(([i, tm]) => { okT[i] = ctx.T(tm); ctx.sfx("success", okT[i], 0.5); });
    (p.x || []).forEach(([i, tm]) => { xT[i] = ctx.T(tm); });
    return (t) => {
      if (title) { const pp = pop(t, 0); set(title, pp); }
      els.forEach(({ e, at, it, x, y }, i) => {
        const lt = t - at;
        if (lt < 0) {
          if (layout === "grid") { set(e, { o: 1 }); e.firstChild.classList.remove("full"); e.querySelector(".v").style.opacity = 0; }
          else if (p.ghost) { set(e, { o: 0.25 }); const cb = e.querySelector(".cb"); if (cb) { cb.classList.remove("on"); cb.textContent = ""; cb.style.transform = ""; } }
          else set(e, { o: 0 });
          return;
        }
        if (layout === "grid") {
          const b = e.firstChild;
          b.classList.add("full");
          const v = b.querySelector(".v");
          v.style.opacity = 1;
          if (it.v && !it.e) {
            const num = parseFloat(String(it.v).replace(/[^\d]/g, ""));
            const k = P(t, at + 0.15, 0.8, "out");
            const fa = it.fAt != null ? ctx.T(it.fAt) - at : 0, fd = it.fDur || 1.6;
            if (it.formula && lt < fa) v.innerHTML = "?";
            else if (it.formula && lt < fa + fd) v.innerHTML = `<span style="font-size:46px">${it.formula}</span>`;
            else v.innerHTML = fmtNum(num * (it.formula ? 1 : k)) + (it.unit || "");
          }
          const pp = pop(t, at, 0.4);
          set(e, { s: lerp(0.9, 1, pp.s), o: 1 });
          return;
        }
        const k = P(t, at, 0.45, "out");
        const cur = ctx.step(t) === i + off;
        set(e, { x: x + (1 - k) * 600, o: clamp(lt / 0.2), s: p.dimPast && !cur ? 0.97 : 1 });
        const row = e.firstChild;
        row.classList.toggle("on", cur && !p.noHi);
        if (p.dimPast) row.style.opacity = cur || ctx.step(t) < off ? 1 : 0.55;
        if (layout === "check") { const cb = row.querySelector(".cb"); const on = lt > 0.35; cb.classList.toggle("on", on); cb.textContent = on ? "✓" : ""; cb.style.transform = `scale(${on ? 1 + 0.3 * (1 - P(t, at + 0.35, 0.3)) : 1})`; }
        const num = row.querySelector(".num");
        if (num && num._t == null) num._t = num.textContent;
        const isOk = okT[i] != null && t >= okT[i];
        row.classList.toggle("ok", isOk);
        if (num) num.textContent = isOk ? "✓" : num._t;
        if (isOk) row.style.opacity = 1;
        else if (xT[i] != null && t >= xT[i]) row.style.opacity = 0.4;
        else if (!p.dimPast) row.style.opacity = 1;
      });
    };
  });

  // ================================================================ COMMENTAIRE (réponse à un commentaire)
  /* p: { text, user:"aminata_bko", e:"👩🏾", y, answer:"On te répond 👇" } */
  S("comment", (root, p, ctx) => {
    const y = p.y || 720;
    const c = node(root, `<div class="comment"><div class="tag">Réponse au commentaire de ${p.user || "@restaurateur_bko"}</div><div class="who"><div class="av">${p.e || "👨🏾‍🍳"}</div>${p.user || "@restaurateur_bko"} · il y a 2 h</div><div class="txt">${rich(p.text)}</div></div>`, CX, y);
    const ans = p.answer ? node(root, `<div class="label" style="font-size:60px">${rich(p.answer)}</div>`, CX, y + 330) : null;
    ctx.sfx("notif", 0.1, 0.6);
    return (t) => {
      const pp = pop(t, 0.05, 0.5);
      set(c, { s: pp.s, o: pp.o, r: lerp(-4, -2, P(t, 0, 0.5)), y: y + floaty(t, 6, 1.5) });
      if (ans) { const r = rise(t, ctx.T(p.answerAt || 0.9)); set(ans, { y: ans._y + r.dy, o: r.o }); }
    };
  });

  // ================================================================ FIN (appel à l'action)
  /* p: { kind:"wa|save|share|comment|follow|tag|logo", line, sub, trial:true|"texte", at } */
  S("cta", (root, p, ctx) => {
    const at = ctx.T(p.at || 0);
    const kind = p.kind || "wa";
    const logo = node(root, logoHTML(p.kind === "logo" ? 0.85 : 0.62), CX, p.logoY || (kind === "logo" ? 700 : 430));
    let main;
    const wa = ctx.cfg.whatsapp_display || ctx.cfg.whatsapp;
    if (kind === "wa") {
      main = node(root, `<div class="wa-card" style="transform-origin:center"><div class="wa-head"><div class="wa-ic">${ICONS.wa(70, "#fff")}</div><div>BonApp<small>WhatsApp Business${wa ? " · " + wa : ""}</small></div></div>
        <div class="wa-msg">TIKTOK<small>15:31 ✓✓</small></div></div>`, CX, 780);
      ctx.sfx("notif", at + 0.7, 0.8);
    } else if (kind === "save" || kind === "share" || kind === "comment" || kind === "tag") {
      const ic = kind === "tag" ? `<span style="font:900 150px/1 var(--display);color:#fff">@</span>` : ICONS[kind](150);
      const txt = { save: "Enregistre", share: "Partage", comment: "Commente", tag: "Tague" }[kind];
      main = node(root, `<div class="tk-btn"><div class="c">${ic}</div><div class="t">${p.btn || txt}</div></div>`, CX, 790);
      ctx.sfx("pop", at + 0.3, 0.7);
    } else if (kind === "follow") {
      main = node(root, `<div style="display:flex;flex-direction:column;align-items:center;gap:26px"><div style="position:relative">${K.LOGO_SVG.replace('class="mark"', 'width="230" height="230"')}<div style="position:absolute;left:50%;bottom:-40px;transform:translateX(-50%)">${ICONS.follow(86)}</div></div>
        <div style="margin-top:40px;padding:26px 80px;border-radius:20px;background:#FE2C55;color:#fff;font:900 56px/1 var(--display)">${p.btn || "S'abonner"}</div></div>`, CX, 790);
      ctx.sfx("pop", at + 0.3, 0.7);
    }
    if (kind === "wa" && p.sub === undefined) p.sub = wa ? "📲 " + wa : "Numéro dans la bio 👆";
    const line = p.line ? node(root, `<div class="cta-line" style="${p.lineSize ? `font-size:${p.lineSize}px` : ""}">${rich(p.line)}</div>`, CX, p.lineY || (kind === "logo" ? 900 : 1035)) : null;
    const sub = p.sub ?node(root, `<div class="cta-sub">${rich(p.sub)}</div>`, CX, p.subY || (kind === "logo" ? 1000 : 1118)) : null;
    const trial = p.trial ? node(root, `<div class="trial">${p.trial === true ? "🎁 Essai gratuit 1 mois" : rich(p.trial)}</div>`, CX, p.trialY || (p.sub || p.kind === "wa" ? 1215 : 1150)) : null;
    return (t) => {
      set(logo, { ...pop(t, at), y: logo._y + floaty(t, 6, 1.4) });
      if (main) { const pp = pop(t, at + 0.15, 0.5); set(main, { s: pp.s * (kind !== "wa" ? pulse(t, 0.04, 5) : 1), o: pp.o }); }
      if (line) { const r = rise(t, at + 0.3); set(line, { y: line._y + r.dy, o: r.o }); }
      if (sub) { const r = rise(t, at + 0.45); set(sub, { y: sub._y + r.dy, o: r.o }); }
      if (trial) { const pp = pop(t, at + 0.6); set(trial, { s: pp.s * pulse(t, 0.03, 4), o: pp.o }); }
    };
  });

  // ================================================================ ICÔNES (rangée ou grille)
  /* p: { title, items:[{e, t, at, x:"@1" (barré), ok:"@1" (validé), off:"@1" (éteint)}], cols, y0, rowGap } */
  S("icons", (root, p, ctx) => {
    const n = p.items.length, cols = p.cols || (n <= 3 ? n : 2);
    const title = p.title ? node(root, `<div class="title" style="font-size:${p.titleSize || 88}px">${rich(p.title)}</div>`, CX, p.titleY || 420) : null;
    const els = p.items.map((it, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const inRow = Math.min(cols, n - r * cols);
      const gapX = p.gapX || (cols === 3 ? 330 : 440);
      const x = CX + (c - (inRow - 1) / 2) * gapX;
      const y = (p.y0 || (n > cols ? 650 : 760)) + r * (p.rowGap || 390);
      const sm = p.small ? "width:170px;height:170px;border-radius:48px;font-size:96px;" : "";
      const e = node(root, `<div class="ico"><div class="disc" style="${sm}${it.size ? `font-size:${it.size}px` : ""}">${it.e}<div class="mark"></div></div><div class="t" style="${p.small ? "font-size:36px" : ""}">${rich(it.t || "")}</div></div>`, x, y);
      const at = ctx.T(it.at != null ? it.at : 0.15 + i * 0.18);
      ctx.sfx("pop", at, 0.45);
      if (it.x != null) ctx.sfx("buzz", ctx.T(it.x), 0.35);
      if (it.ok != null) ctx.sfx("success", ctx.T(it.ok), 0.45);
      if (it.off != null) ctx.sfx("powerdown", ctx.T(it.off), 0.6);
      return { e, at, it, x, y };
    });
    return (t) => {
      if (title) set(title, pop(t, 0));
      els.forEach(({ e, at, it, x, y }) => {
        const pp = pop(t, at);
        const ico = e.firstChild;
        const isX = it.x != null && t >= ctx.T(it.x), isOk = it.ok != null && t >= ctx.T(it.ok), isOff = it.off != null && t >= ctx.T(it.off);
        ico.classList.toggle("x", isX); ico.classList.toggle("ok", isOk); ico.classList.toggle("off", isOff);
        const m = ico.querySelector(".mark");
        m.textContent = isX ? "✕" : isOk ? "✓" : "";
        m.style.display = isX || isOk ? "grid" : "none";
        const tm = isX ? ctx.T(it.x) : isOk ? ctx.T(it.ok) : null;
        m.style.transform = tm != null ? `scale(${ease.back(clamp((t - tm) / 0.3)).toFixed(3)})` : "";
        set(e, { s: pp.s, o: pp.o, y: y + (it.float ? floaty(t, 8, 2, x) : 0) });
      });
    };
  });

  // ================================================================ PERSONNAGE (série « les 5 clients »)
  /* p: { n:1, name:"Le pressé", e:"😤", bubble:"Grand frère, ça arrive ?", prop:"⏱️", propLoop:"shake", row:["😤","🤔","😎","👥","🗣️"] } */
  S("character", (root, p, ctx) => {
    const badge = node(root, `<div style="display:flex;align-items:center;gap:24px"><div class="num" style="width:110px;height:110px;border-radius:32px;background:var(--accent);color:var(--ink);display:grid;place-items:center;font:900 70px/1 var(--display)">${p.n}</div><div class="title" style="font-size:${p.nameSize || 92}px;text-transform:none">${rich(p.name)}</div></div>`, CX, 410);
    const av = node(root, `<div class="av" style="width:330px;height:330px;font-size:200px">${p.e}</div>`, CX, 720);
    const prop = p.prop ? node(root, `<span class="emoji" style="font-size:${p.propSize || 150}px">${p.prop}</span>`, p.propX || 820, p.propY || 600) : null;
    const bub = p.bubble ? node(root, `<div class="bubble tail-l" style="font-size:${p.bubbleSize || 58}px">${rich(p.bubble)}</div>`, p.bubbleX || CX, p.bubbleY || 1010) : null;
    const row = (p.row || []).map((e, i) => node(root, `<div style="width:120px;height:120px;border-radius:50%;background:var(--card2);display:grid;place-items:center;font:72px/1 var(--emoji);border:5px solid ${i + 1 === p.n ? "var(--accent)" : "transparent"}">${e}</div>`, CX + (i - 2) * 150, 1170));
    const extra = (p.bubbles || []).map((b, i) => node(root, `<div class="bubble red tail-r" style="font-size:52px">${rich(b.c)}</div>`, b.x, b.y));
    (p.bubbles || []).forEach((b) => ctx.sfx("pop", ctx.T(b.at), 0.6));
    if (p.bubble) ctx.sfx("pop", ctx.T(p.bubbleAt || 0.5), 0.5);
    return (t) => {
      set(badge, pop(t, 0));
      const pp = pop(t, 0.1, 0.5);
      let q = { s: pp.s, o: pp.o };
      if (p.loop === "shake") { const s = shake(t, 6); q.x = CX + s.dx; q.y = 720 + s.dy; }
      if (p.loop === "bob") q.y = 720 - Math.abs(Math.sin(t * 5)) * 24;
      if (p.loop === "swing") q.r = Math.sin(t * 3) * 10;
      set(av, q);
      if (prop) {
        const pr = pop(t, 0.3);
        let r = 0, x = prop._x, y = prop._y;
        if (p.propLoop === "spin") r = t * 220;
        if (p.propLoop === "shake") { const s = shake(t, 8); x += s.dx; y += s.dy; r = s.r * 3; }
        if (p.propLoop === "cycle") { const list = p.propCycle; prop.firstChild.textContent = list[Math.floor(t * 3) % list.length]; }
        set(prop, { ...pr, r, x, y: y + floaty(t, 10, 2) });
      }
      if (bub) { const b = pop(t, ctx.T(p.bubbleAt || 0.5)); set(bub, b); }
      extra.forEach((e, i) => { const b = pop(t, ctx.T(p.bubbles[i].at)); const s = shake(t + i, 5); set(e, { ...b, x: e._x + s.dx, r: (i % 2 ? 6 : -6) + s.r }); });
      row.forEach((e, i) => set(e, { ...pop(t, 0.2 + i * 0.05), s: (i + 1 === p.n ? 1.15 : 0.9) * pop(t, 0.2 + i * 0.05).s, o: (i + 1 === p.n ? 1 : 0.5) * pop(t, 0.2 + i * 0.05).o }));
    };
  });

  // ================================================================ JAUGE
  /* p: { value:36, mark:30, max:60, label } */
  S("gauge", (root, p, ctx) => {
    const R = 330, cx = CX, cy = 900, max = p.max || 60;
    const ang = (v) => Math.PI + (v / max) * Math.PI;
    const pt = (v, r) => [cx + Math.cos(ang(v)) * r, cy + Math.sin(ang(v)) * r];
    const arc = (a, b, col) => { const [x0, y0] = pt(a, R), [x1, y1] = pt(b, R); return `<path d="M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}" stroke="${col}" stroke-width="70" fill="none"/>`; };
    const [mx0, my0] = pt(p.mark || 30, R - 60), [mx1, my1] = pt(p.mark || 30, R + 60);
    const svg = node(root, `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="overflow:visible">${arc(0, p.mark || 30, "#2BD46A")}${arc(p.mark || 30, (p.mark || 30) + 10, "#FF9A4D")}${arc((p.mark || 30) + 10, max, "#FF3B30")}
      <line x1="${mx0}" y1="${my0}" x2="${mx1}" y2="${my1}" stroke="#FFF3E3" stroke-width="10" stroke-linecap="round"/>
      <g class="needle"><line x1="${cx}" y1="${cy}" x2="${cx - R + 40}" y2="${cy}" stroke="#FFF3E3" stroke-width="16" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="34" fill="#FFF3E3"/></g></svg>`, CX, 960);
    const markL = node(root, `<div class="chip grn" style="font-size:38px">${p.markLabel || "Repère : 30 %"}</div>`, mx1 - 40, my1 - 60);
    const val = node(root, `<div class="gauge-t" style="color:var(--orange2)">0 %</div>`, cx, cy + 150);
    const lbl = p.label ? node(root, `<div class="label" style="font-size:52px">${rich(p.label)}</div>`, CX, p.labelY || 370) : null;
    const nd = svg.querySelector(".needle");
    const at = ctx.T(p.at || 0.3);
    ctx.sfx("riser", at, 0.5); ctx.sfx("buzz", at + 1.3, 0.35);
    return (t) => {
      const k = P(t, at, 1.3, "elastic");
      const v = lerp(0, p.value, k);
      nd.setAttribute("transform", `rotate(${(v / max) * 180} ${cx} ${cy})`);
      val.firstChild.textContent = Math.round(lerp(0, p.value, P(t, at, 1.0, "out"))) + " %";
      set(svg, { o: clamp(t / 0.3) });
      set(markL, pop(t, ctx.T(p.markAt || "@1")));
      set(val, pop(t, at));
      if (lbl) set(lbl, pop(t, 0));
    };
  });

  // ================================================================ CARTE DU MALI
  const MALI = [[-12.17, 14.62], [-11.83, 14.8], [-11.67, 15.39], [-11.35, 15.41], [-10.65, 15.13], [-10.09, 15.33], [-9.7, 15.26], [-9.55, 15.49], [-5.54, 15.5], [-5.32, 16.2], [-5.49, 16.32], [-6.05, 20.64], [-4.92, 24.97], [-1.55, 22.79], [1.82, 20.61], [2.06, 20.14], [2.68, 19.86], [3.15, 19.69], [3.16, 19.06], [4.27, 19.16], [4.27, 16.85], [3.72, 16.18], [3.64, 15.57], [2.75, 15.41], [1.39, 15.32], [1.02, 14.97], [0.37, 14.93], [-0.27, 14.92], [-0.52, 15.12], [-1.07, 14.97], [-2, 14.56], [-2.19, 14.25], [-2.97, 13.8], [-3.1, 13.54], [-3.52, 13.34], [-4.01, 13.47], [-4.28, 13.23], [-4.43, 12.54], [-5.22, 11.71], [-5.2, 11.38], [-5.47, 10.95], [-5.4, 10.37], [-5.82, 10.22], [-6.05, 10.1], [-6.21, 10.52], [-6.49, 10.41], [-6.67, 10.43], [-6.85, 10.14], [-7.62, 10.15], [-7.9, 10.3], [-8.03, 10.21], [-8.34, 10.49], [-8.28, 10.79], [-8.41, 10.91], [-8.62, 10.81], [-8.58, 11.14], [-8.38, 11.39], [-8.79, 12], [-8.91, 12.09], [-9.13, 12.31], [-9.33, 12.33], [-9.57, 12.19], [-9.89, 12.06], [-10.17, 11.84], [-10.59, 11.92], [-10.87, 12.18], [-11.04, 12.21], [-11.3, 12.08], [-11.46, 12.08], [-11.51, 12.44], [-11.47, 12.75], [-11.55, 13.14], [-11.93, 13.42], [-12.12, 13.99]];
  S("map", (root, p, ctx) => {
    const k = 52, ox = 540 - (4.27 - 12.17) / 2 * k - 4.27 * k + (4.27 + 12.17) / 2 * k, lon0 = -12.17, lat0 = 24.97;
    const px = (lon) => 110 + (lon - lon0) * k, py = (lat) => 360 + (lat0 - lat) * k;
    const d = "M" + MALI.map(([a, b]) => `${px(a).toFixed(1)} ${py(b).toFixed(1)}`).join(" L") + " Z";
    const bx = px(-8.0), by = py(12.65);
    const map = node(root, `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="overflow:visible"><defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14B53A"/><stop offset=".5" stop-color="#FCD116"/><stop offset="1" stop-color="#CE1126"/></linearGradient></defs>
      <path d="${d}" fill="url(#mg)" fill-opacity=".22" stroke="#FFF3E3" stroke-width="5" stroke-linejoin="round"/>
      <circle class="ring" cx="${bx}" cy="${by}" r="30" fill="none" stroke="#FF6A13" stroke-width="6"/><circle cx="${bx}" cy="${by}" r="16" fill="#FF6A13"/></svg>`, CX, 960);
    const lbl = node(root, `<div class="chip acc" style="font-size:50px">📍 Bamako</div>`, bx, by - 90);
    const big = node(root, `<div class="title" style="font-size:120px">${rich(p.title || "Créé *ici*")}</div>`, CX, p.titleY || 1130);
    const zAt = ctx.T(p.zoomAt || 0.5);
    ctx.sfx("pop", zAt + 0.9, 0.6);
    return (t) => {
      const z = P(t, zAt, 1.2, "inout");
      const s = lerp(1, p.zoom || 1.7, z);
      const cxz = lerp(bx, 540, z), cyz = lerp(by, 760, z);
      const tx = cxz - bx * s, ty = cyz - by * s;
      map.style.transformOrigin = "0 0";
      map.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
      map.style.opacity = clamp(t / 0.3);
      const ring = map.querySelector(".ring");
      const rk = (t * 1.2) % 1;
      ring.setAttribute("r", 20 + rk * 60);
      ring.setAttribute("opacity", 1 - rk);
      const pp = pop(t, zAt + 0.9);
      set(lbl, { x: cxz, y: cyz - 110, s: pp.s, o: pp.o });
      const pb = pop(t, ctx.T(p.titleAt || 0.15));
      set(big, pb);
    };
  });

  // ================================================================ CODE (lignes de code qui s'écrivent)
  /* p: { code:"...", then:[["📱","Appli","@1"],["🍽️","Resto","@1+0.6"]], badge:"Fait à *Bamako*" } */
  S("code", (root, p, ctx) => {
    const src = p.code || `<span class="k">const</span> commande = <span class="f">scanner</span>(<span class="s">"table-3"</span>);\n<span class="k">await</span> cuisine.<span class="f">recevoir</span>(commande);\n<span class="c">// ding ! 🔔</span>\n<span class="f">ding</span>();`;
    const box = node(root, `<div class="code"><div class="cc"></div></div>`, CX, p.y || 620);
    const cc = box.querySelector(".cc");
    const plain = src.replace(/<[^>]+>/g, "");
    const chain = (p.then || []).map(([e, l, tm], i, arr) => ({ el: node(root, `<div class="ico"><div class="disc" style="width:200px;height:200px;font-size:110px">${e}</div><div class="t">${rich(l)}</div></div>`, CX + (i - (arr.length - 1) / 2) * 360, p.chainY || 1060), at: ctx.T(tm) }));
    const arrows = chain.slice(1).map((c, i) => node(root, `<div style="font:900 90px/1 var(--display);color:var(--accent)">➜</div>`, CX + (i + 0.5 - (chain.length - 1) / 2) * 360, (p.chainY || 1060) - 40));
    chain.forEach((c) => ctx.sfx("pop", c.at, 0.6));
    const badge = p.badge ? node(root, `<div class="chip acc" style="font-size:52px">${rich(p.badge)}</div>`, CX, p.badgeY || 1000) : null;
    const dur = p.typeDur || 1.6;
    for (let s = 0.1; s < dur; s += 0.6) ctx.sfx("type", s, 0.5);
    return (t) => {
      set(box, { ...pop(t, 0, 0.4), s: pop(t, 0, 0.4).s * (p.s || 1) });
      // révèle le code caractère par caractère sans casser les balises
      const n = Math.floor(clamp((t - 0.1) / dur) * plain.length);
      let out = "", cnt = 0, i = 0;
      while (i < src.length && cnt < n) {
        if (src[i] === "<") { const j = src.indexOf(">", i); out += src.slice(i, j + 1); i = j + 1; continue; }
        out += src[i]; i++; cnt++;
      }
      const opens = (out.match(/<span/g) || []).length - (out.match(/<\/span>/g) || []).length;
      cc.innerHTML = out + "</span>".repeat(Math.max(0, opens)) + (Math.sin(t * 12) > 0 ? '<span class="o">▌</span>' : "");
      chain.forEach((c) => set(c.el, pop(t, c.at)));
      arrows.forEach((a, i) => set(a, { o: clamp((t - chain[i + 1].at + 0.1) / 0.2) }));
      if (badge) set(badge, pop(t, ctx.T(p.badgeAt || "@1")));
    };
  });

  // ================================================================ MENU TROP LONG
  /* p: { n:40, keep:12, shrinkAt:"@0~0.5", scroll:true, badge:"40 PLATS" } */
  const DISHES = ["Poulet braisé", "Riz gras", "Tô sauce gombo", "Capitaine braisé", "Fakoye", "Mafé", "Yassa poulet", "Sauce arachide", "Fonio", "Couscous", "Brochettes", "Alloco", "Salade", "Spaghetti", "Frites", "Omelette", "Riz sauce", "Poisson frit", "Soupe", "Pintade", "Haricots", "Attiéké", "Lafidi", "Dégué", "Jus de bissap", "Gingembre", "Tamarin", "Café", "Thé", "Sandwich", "Burger", "Pizza", "Chawarma", "Steak", "Lasagnes", "Nems", "Crêpes", "Yaourt", "Glace", "Gâteau"];
  const KEEP = [0, 1, 2, 3, 4, 5, 6, 10, 11, 24, 25, 26];
  S("longmenu", (root, p, ctx) => {
    const n = p.n || 40;
    const rows = DISHES.slice(0, n).map((d, i) => `<div class="mr" data-i="${i}" style="display:flex;justify-content:space-between;padding:14px 6px;border-bottom:2px solid #EADBCB;font:800 34px/1.2 var(--display);overflow:hidden"><span>${d}</span><span style="color:var(--orange)">${(1 + (i * 7) % 5) * 500} F</span></div>`).join("");
    const card = node(root, `<div style="width:620px;height:820px;border-radius:40px;background:#FFF8F0;color:var(--ink);overflow:hidden;box-shadow:0 40px 100px rgba(0,0,0,.5);position:relative">
      <div style="padding:30px 36px 14px;font:900 46px/1 var(--display);background:#FFF8F0;position:relative;z-index:2">📋 Menu</div><div class="ml" style="padding:0 30px">${rows}</div></div>`, 470, 800);
    const badge = node(root, `<div class="chip red" style="font-size:52px;padding:20px 34px">${p.badge || n + " PLATS"}</div>`, 860, 470);
    const after = node(root, `<div class="chip grn" style="font-size:52px;padding:20px 34px">${p.after || (p.keep || 12) + " PLATS"}</div>`, 860, 470);
    const ml = card.querySelector(".ml");
    const items = [...card.querySelectorAll(".mr")];
    const sh = p.shrinkAt != null ? ctx.T(p.shrinkAt) : null;
    if (sh != null) { ctx.sfx("swoosh", sh, 0.7); ctx.sfx("success", sh + 1.0, 0.6); }
    return (t) => {
      set(card, { ...pop(t, 0, 0.45), r: -2 });
      if (sh == null || t < sh) {
        const y = p.scroll === false ? 0 : -((t * 420) % (n * 64 - 600));
        ml.style.transform = `translateY(${y.toFixed(1)}px)`;
        items.forEach((e) => { e.style.height = ""; e.style.opacity = 1; e.style.padding = ""; });
        set(badge, { ...pop(t, 0.2), r: 8, s: pop(t, 0.2).s * pulse(t, 0.05, 6) });
        set(after, { o: 0 });
      } else {
        const k = P(t, sh, 0.9, "inout");
        ml.style.transform = `translateY(0px)`;
        items.forEach((e, i) => {
          const keep = KEEP.includes(i);
          if (!keep) { e.style.opacity = 1 - k; e.style.height = (64 * (1 - k)).toFixed(1) + "px"; e.style.padding = `${(14 * (1 - k)).toFixed(1)}px 6px`; e.style.borderBottomWidth = k > 0.9 ? "0" : "2px"; }
        });
        set(badge, { o: 1 - P(t, sh, 0.3), r: 8 });
        set(after, { ...pop(t, sh + 0.6), r: 8 });
      }
    };
  });

  // ================================================================ SCÈNE LIBRE
  /* p: { items:[...] } — voir items() */
  S("stage", (root, p, ctx) => items(root, p.items || [], ctx));
})();
