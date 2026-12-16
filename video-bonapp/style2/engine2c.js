/* BonApp — style 2, extensions pour les épisodes 05 à 08.
 * Composants : big (énorme chiffre qui tombe), counters (compteurs), plan (carte d'une formule), stairs (escalier des formules),
 * chrono (chronomètre en haut à droite, sur plusieurs scènes), web (téléphone à plusieurs écrans : site, formules, formulaire,
 * code à 6 chiffres, espace restaurateur, abonnement, paiement, confirmation) ; admin.alert (message de limite atteinte).
 * Dessins : kiosk (petit maquis de quartier), wallet (Awa sans carte bancaire).
 * Mêmes règles que engine2.js : tout est une fonction du temps, les temps s'écrivent avec les mots de la voix.
 */
"use strict";
BA.extend((A) => {
  const { $, cl, eo, eio, spring, ic, esc, resolve, sfx, add, pos, person, lights, twinkle, DRAW, COMP } = A;
  const R = (spec, sc) => (spec === "pre" ? -1e9 : resolve(spec, sc));
  const money = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const PLANS = [
    { n: "Gratuit", p: "0", l: "15 plats · 100 commandes / mois" },
    { n: "Starter", p: "15 000", l: "50 plats · 500 commandes / mois" },
    { n: "Pro", p: "35 000", l: "200 plats · 2 000 commandes / mois" },
    { n: "Business", p: "75 000", l: "Plats, commandes et tables illimités" },
  ];

  // position d'un élément dans l'écran du téléphone (sans les transformations)
  function offIn(n, root) {
    let x = 0, y = 0;
    while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y };
  }
  // doigt : taps = [{x, y, t, hover, hold}] ; hover = le doigt survole sans appuyer
  function finger(taps, SW, SH) {
    taps = taps.filter((k) => k && k.t > 0 && k.x !== undefined).sort((a, b) => a.t - b.t);
    return (t) => {
      for (let i = 0; i < taps.length; i++) {
        const k = taps[i], prev = taps[i - 1], near = prev && k.t - prev.t < 1.7, hold = k.hold || 0.3;
        if (t >= k.t - 0.5 && t <= k.t + hold) {
          const from = near ? [prev.x, prev.y] : [SW + 50, SH * 0.82];
          const p = eo((t - k.t + 0.5) / 0.4);
          return { x: from[0] + (k.x - from[0]) * p, y: from[1] + (k.y - from[1]) * p, press: !k.hover && Math.abs(t - k.t) < 0.12 };
        }
        if (near && t > prev.t + (prev.hold || 0.3) && t < k.t - 0.5) return { x: prev.x, y: prev.y, press: false };
      }
      return null;
    };
  }
  function moveFinger(el, f) {
    el.style.visibility = f ? "visible" : "hidden";
    if (f) el.style.transform = `translate(${(f.x - 37).toFixed(1)}px,${(f.y - 37).toFixed(1)}px) scale(${f.press ? 0.8 : 1})`;
  }
  const press = (el, t, at) => { el.style.transform = Math.abs(t - at) < 0.12 ? "scale(.95)" : "none"; };
  const showAt = (el, t, at, out) => { // apparition douce (et disparition éventuelle)
    const q = cl((t - at) / 0.2) * (out !== undefined ? 1 - cl((t - out) / 0.25) : 1);
    el.style.opacity = q.toFixed(3);
    el.style.transform = `translateY(${((1 - eo((t - at) / 0.3)) * -24).toFixed(1)}px)`;
  };

  // ================================================================ DESSINS
  // petit maquis de quartier en journée : une dizaine de tables, la vendeuse sourit derrière son comptoir
  DRAW.kiosk = (o, sc) => {
    const W = o.w, H = o.h, wave = R(o.waveAt === undefined ? 0.4 : o.waveAt, sc);
    let tables = "";
    const rows = [[H - 210, 0.62, 5], [H - 120, 0.85, 4]];
    rows.forEach(([y, s, n]) => {
      for (let i = 0; i < n; i++) {
        const x = (W / (n + 1)) * (i + 1) + (n === 4 ? 30 : 0);
        tables += `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-58" y="-34" width="22" height="34" rx="4" fill="${i % 2 ? "#E51E50" : "#2B6CB0"}" opacity=".9"/><rect x="36" y="-34" width="22" height="34" rx="4" fill="${i % 2 ? "#2B6CB0" : "#E51E50"}" opacity=".9"/>
          <ellipse cx="0" cy="-34" rx="54" ry="12" fill="#B87A48"/><path d="M-54 -34 q54 22 108 0 v8 q-54 22 -108 0 Z" fill="${i % 2 ? "#E8A33D" : "#2F7A55"}"/><rect x="-6" y="-26" width="12" height="40" fill="#7A4A2B"/></g>`;
      }
    });
    const vend = person(W * 0.3, 250, 1.6, { skin: "#8D5524", shirt: "#F5F0E6", hat: "wrap", wrap: "#2F7A55",
      extra: `<g id="kwv"><path d="M24 -20 C44 -36 46 -60 40 -76" stroke="#8D5524" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="40" cy="-80" r="8" fill="#8D5524"/></g>` });
    const h = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="kk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ED3EE"/><stop offset=".55" stop-color="#FFE8C4"/><stop offset="1" stop-color="#F3D2A2"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#kk)"/><circle cx="${W - 90}" cy="70" r="40" fill="#FFF3C4"/>
      <rect x="40" y="96" width="${W * 0.52}" height="230" fill="#E9CFA6"/><rect x="40" y="86" width="${W * 0.52}" height="20" fill="#C0392B"/>
      <g transform="rotate(-2 ${W * 0.3} 64)"><rect x="${W * 0.3 - 170}" y="30" width="340" height="62" rx="10" fill="#FFF6E5" stroke="#7A2E12" stroke-width="4"/>
      <text x="${W * 0.3}" y="76" text-anchor="middle" font-family="Hand" font-weight="700" font-size="44" fill="#7A2E12">Maquis du quartier</text></g>
      <path d="M${W * 0.56} 150 L${W - 30} 120" stroke="#1A1410" stroke-width="2" opacity=".5"/>${lights(W, 110, 30, 10, "kl")}
      ${vend}
      <rect x="40" y="250" width="${W * 0.52}" height="80" rx="8" fill="#A2683F"/><rect x="40" y="250" width="${W * 0.52}" height="14" fill="#7A4A2B"/>
      <g transform="translate(${W * 0.45} 236)"><rect x="-30" y="-36" width="60" height="38" rx="8" fill="#555"/><ellipse cx="0" cy="-36" rx="30" ry="7" fill="#777"/></g>
      <circle class="kst" r="10" fill="#fff"/><circle class="kst" r="10" fill="#fff"/><circle class="kst" r="10" fill="#fff"/>
      <rect y="${H - 260}" width="${W}" height="260" fill="#E4C08E" opacity=".55"/>${tables}</svg>`;
    const el = $(`<div>${h}</div>`);
    const wv = el.querySelector("#kwv"), st = [...el.querySelectorAll(".kst")];
    return { el, upd(lt, t) {
      twinkle(el, "kl", t);
      const q = t - wave;
      wv.setAttribute("transform", q > 0 ? `rotate(${(Math.sin(q * 10) * 12 * Math.exp(-q * 0.8)).toFixed(1)} 24 -20)` : "rotate(0)");
      st.forEach((c, i) => { const ph = (t * 0.5 + i / 3) % 1;
        c.setAttribute("cx", (W * 0.45 + Math.sin(ph * 6 + i) * 8).toFixed(1)); c.setAttribute("cy", (196 - ph * 90).toFixed(1));
        c.setAttribute("r", (8 + ph * 16).toFixed(1)); c.setAttribute("opacity", (0.5 * (1 - ph)).toFixed(3)); });
    } };
  };

  // Awa ouvre son portefeuille : des billets, pas de carte bancaire ; elle hausse les épaules en souriant, le téléphone à la main
  DRAW.wallet = (o, sc) => {
    const W = o.w, H = o.h, open = R(o.openAt === undefined ? 0.3 : o.openAt, sc), shrug = R(o.shrugAt, sc), ph = R(o.phoneAt, sc);
    const extra = `<g id="wsh"><path d="M-28 -20 q-16 -10 -24 -26" stroke="#8D5524" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M28 -20 q16 -10 24 -26" stroke="#8D5524" stroke-width="12" stroke-linecap="round" fill="none"/></g>`;
    const h = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="wb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7C2"/><stop offset="1" stop-color="#F4C489"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#wb)"/>${lights(W, 20, 40, 11, "wl")}<rect y="${H - 70}" width="${W}" height="70" fill="#D9A36A"/>
      <g id="awb" transform="translate(${W * 0.32} ${H - 30})">${person(0, 0, 2.5, { skin: "#8D5524", shirt: "#E8A33D", hat: "wrap", wrap: "#2F7A55", stand: false, extra })}</g>
      <g id="wal" transform="translate(${W * 0.66} ${H * 0.5})">
        <rect x="-150" y="-70" width="300" height="160" rx="22" fill="#7A3B1A"/><rect x="-150" y="-70" width="300" height="34" rx="14" fill="#5E2C12"/>
        <g id="wbills"><rect x="-120" y="-120" width="150" height="80" rx="8" fill="#3F7855" stroke="#1A1410" stroke-width="3"/><circle cx="-45" cy="-80" r="16" fill="#fff" opacity=".6"/>
        <rect x="-60" y="-110" width="150" height="80" rx="8" fill="#C9A24A" stroke="#1A1410" stroke-width="3"/><circle cx="15" cy="-70" r="16" fill="#fff" opacity=".6"/></g>
        <rect x="-150" y="-36" width="300" height="126" rx="20" fill="#8E4A22"/>
        <rect x="40" y="0" width="92" height="60" rx="8" fill="none" stroke="#F5E6D3" stroke-width="4" stroke-dasharray="10 8" opacity=".85"/>
        <g id="wq" opacity="0"><circle cx="86" cy="30" r="22" fill="#fff"/><text x="86" y="42" text-anchor="middle" font-family="Brico" font-weight="800" font-size="34" fill="#CF450C">?</text></g></g>
      <g id="wph" opacity="0" transform="translate(${W * 0.66} ${H * 0.5})"><rect x="-70" y="-130" width="140" height="250" rx="22" fill="#1A1410"/><rect x="-60" y="-116" width="120" height="210" rx="12" fill="#CF450C"/>
        <path d="M-24 -40 l24 -24 l24 24 M-24 -10 h48" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><text x="0" y="60" text-anchor="middle" font-family="Brico" font-weight="800" font-size="28" fill="#fff">BonApp</text></g></svg>`;
    const el = $(`<div>${h}</div>`);
    const wal = el.querySelector("#wal"), bills = el.querySelector("#wbills"), wq = el.querySelector("#wq"), sh = el.querySelector("#wsh"), awb = el.querySelector("#awb"), wph = el.querySelector("#wph");
    sfx("pop", open + 0.2, 0.4);
    return { el, upd(lt, t) {
      twinkle(el, "wl", t);
      const p = spring((t - open) / 0.5);
      bills.setAttribute("transform", `translate(0 ${((1 - p) * 60).toFixed(1)})`);
      wq.setAttribute("opacity", cl((t - open - 0.6) / 0.2).toFixed(2));
      const s = t - shrug, k = s > 0 && s < 1.2 ? Math.sin(Math.PI * cl(s / 1.2)) : 0;
      sh.setAttribute("transform", `translate(0 ${(-k * 14).toFixed(1)})`);
      awb.setAttribute("transform", `translate(${W * 0.32} ${(H - 30 - k * 8).toFixed(1)})`);
      const f = eo((t - ph) / 0.4);
      wal.setAttribute("opacity", (1 - f).toFixed(3));
      wph.setAttribute("opacity", f.toFixed(3));
      wph.setAttribute("transform", `translate(${W * 0.66} ${(H * 0.5 + (1 - spring((t - ph) / 0.5)) * 40).toFixed(1)})`);
    } };
  };

  // ================================================================ COMPOSANTS
  // un énorme texte qui tombe et rebondit sur un panneau de couleur, avec un sous-titre
  COMP.big = (o, sc, layer) => {
    const el = $(`<div class="it bigp ${o.bg || "orange"}" style="${pos(o)}"><div class="bt" style="font-size:${o.size || 220}px">${esc(o.text)}</div>${o.sub ? `<div class="bs" style="font-size:${o.subSize || 60}px">${esc(o.sub)}</div>` : ""}</div>`);
    const at = R(o.at, sc), drop = o.dropAt !== undefined ? R(o.dropAt, sc) : at + 0.12, subAt = o.sub ? R(o.subAt === undefined ? o.at : o.subAt, sc) : 0;
    sfx("impact", drop + 0.3, 0.9);
    const bt = el.querySelector(".bt"), bs = el.querySelector(".bs");
    return add(el, layer, { at, kind: o.kind || "pop", upd(lt, t) {
      const q = t - drop;
      let y = -900;
      if (q >= 0.3) { const b = q - 0.3; y = -Math.abs(Math.sin(b * 9)) * 80 * Math.exp(-b * 5); }
      else if (q >= 0) y = -900 * (1 - (q / 0.3) ** 2);
      bt.style.transform = `translateY(${y.toFixed(1)}px)`;
      bt.style.opacity = q < 0 ? 0 : 1;
      if (bs) { bs.style.opacity = cl((t - subAt) / 0.2); bs.style.transform = `translateY(${((1 - spring((t - subAt) / 0.45)) * 30).toFixed(1)}px)`; }
    } });
  };

  // compteurs qui apparaissent un par un (« 15 plats », « 100 commandes »…) ; item.v = nombre (compte depuis 0) ou item.text
  COMP.counters = (o, sc, layer) => {
    const cols = o.cols || 2, gap = o.gap || 22, n = o.items.length, rows = Math.ceil(n / cols);
    const cw = (o.w - gap * (cols - 1)) / cols, ch = (o.h - gap * (rows - 1)) / rows;
    const el = $(`<div class="it" style="${pos(o)}"></div>`);
    const its = o.items.map((x, i) => {
      const d = $(`<div class="ctr ${o.theme || ""} ${x.tone || ""}" style="left:${(i % cols) * (cw + gap)}px;top:${Math.floor(i / cols) * (ch + gap)}px;width:${cw}px;height:${ch}px">
        ${x.icon ? `<div class="ci">${ic(x.icon)}</div>` : ""}<div class="v" style="font-size:${x.size || o.size || 110}px">${esc(x.text === undefined ? "0" : x.text)}</div><div class="l" style="font-size:${o.labelSize || 34}px">${esc(x.label)}</div></div>`);
      el.appendChild(d);
      const a = R(x.at, sc);
      sfx(o.sound || "tick", a, 0.9);
      return { d, a, x, v: d.querySelector(".v") };
    });
    return add(el, layer, { at: Math.min(...its.map((k) => k.a)), kind: "none", upd(lt, t) {
      its.forEach((k) => {
        const p = spring((t - k.a) / 0.45);
        k.d.style.opacity = cl((t - k.a) / 0.12).toFixed(3);
        k.d.style.transform = `scale(${(0.7 + 0.3 * p).toFixed(3)})`;
        if (k.x.v !== undefined) k.v.textContent = money(k.x.v * eo((t - k.a) / 0.5)) + (k.x.suf || "");
      });
    } });
  };

  // carte d'une formule : nom, prix (qui compte), limites, fonctions cochées, badges qui s'ajoutent
  COMP.plan = (o, sc, layer) => {
    const lims = o.limits || [], fts = o.features || [], bds = o.badges || [];
    const z = o.zoom || 1;
    const el = $(`<div class="it" style="${pos({ ...o, h: 0 })}"><div class="plan ${o.theme || "cream"}" style="zoom:${z};width:${(o.w / z).toFixed(1)}px${o.h ? `;min-height:${(o.h / z).toFixed(1)}px` : ""}">
      <div class="ph"><span class="nm">${esc(o.name)}</span>${o.tag ? `<span class="tg">${esc(o.tag)}</span>` : ""}</div>
      ${o.price !== undefined ? `<div class="pr"><b class="pv">${money(o.price)}</b><small>${esc(o.per || "FCFA / mois")}</small></div>` : ""}
      ${lims.length ? `<div class="lims" style="grid-template-columns:repeat(${o.limCols || 2},1fr)">${lims.map((l) => `<div class="lm"><b>${esc(l.v)}</b><span>${esc(l.l)}</span></div>`).join("")}</div>` : ""}
      ${fts.length ? `<div class="fts">${fts.map((f) => `<div class="ft">${ic(f.icon || "check")}<span>${esc(f.text)}</span></div>`).join("")}</div>` : ""}
      ${bds.length ? `<div class="bds">${bds.map((b) => `<span class="bd">${b.icon ? ic(b.icon) : "+"}<span>${esc(b.text)}</span></span>`).join("")}</div>` : ""}</div></div>`);
    const at = R(o.at, sc), pAt = o.priceAt !== undefined ? R(o.priceAt, sc) : at;
    const pv = el.querySelector(".pv");
    const L = [...el.querySelectorAll(".lm")].map((n, i) => ({ n, a: R(lims[i].at, sc) }));
    const F = [...el.querySelectorAll(".ft")].map((n, i) => ({ n, a: R(fts[i].at, sc) }));
    const B = [...el.querySelectorAll(".bd")].map((n, i) => ({ n, a: R(bds[i].at, sc) }));
    L.forEach((x) => sfx("tick", x.a, 0.8)); F.forEach((x) => sfx("pop", x.a, 0.45)); B.forEach((x) => sfx("pop", x.a, 0.6));
    if (pv && o.price) for (let k = 0; k < 5; k++) sfx("tick", pAt + k * 0.1, 0.35);
    return add(el, layer, { at, kind: o.kind || "pop", dur: 0.55, upd(lt, t) {
      if (pv) { const p = eo((t - pAt) / 0.6); pv.textContent = money((o.price || 0) * p); }
      [...L, ...F].forEach((x) => { const p = spring((t - x.a) / 0.45); x.n.style.opacity = cl((t - x.a) / 0.12).toFixed(3); x.n.style.transform = `translateY(${((1 - p) * 24).toFixed(1)}px)`; });
      B.forEach((x) => { const p = spring((t - x.a) / 0.4); x.n.style.opacity = cl((t - x.a) / 0.1).toFixed(3); x.n.style.transform = `scale(${(0.6 + 0.4 * p).toFixed(3)})`; });
    } });
  };

  // l'escalier des formules : chaque marche contient tout ce qu'a celle du dessous, et plus
  COMP.stairs = (o, sc, layer) => {
    const n = o.steps.length, gap = 14, sw = (o.w - gap * (n - 1)) / n;
    const el = $(`<div class="it stairs" style="${pos(o)}">${o.steps.map((s, i) => {
      const hh = Math.round(o.h * (0.34 + 0.66 * (i / (n - 1))));
      return `<div class="stp ${s.tone || ""}" data-i="${i}" style="left:${i * (sw + gap)}px;width:${sw}px;height:${hh}px"><b>${esc(s.n)}</b>${i ? `<i>+</i>` : ""}</div>`;
    }).join("")}</div>`);
    const S = [...el.querySelectorAll(".stp")].map((d, i) => ({ d, a: R(o.steps[i].at, sc) }));
    S.forEach((x) => sfx("pop", x.a, 0.5));
    return add(el, layer, { at: R(o.at === undefined ? o.steps[0].at : o.at, sc), kind: "none", upd(lt, t) {
      S.forEach((x) => { const p = spring((t - x.a) / 0.5); x.d.style.opacity = cl((t - x.a) / 0.12).toFixed(3); x.d.style.transform = `scaleY(${(0.2 + 0.8 * p).toFixed(3)})`; });
    } });
  };

  // chronomètre en haut à droite, sur plusieurs scènes : s'arrête sur « end » (ex. "1:52") au mot stop de la scène stopScene
  COMP.chrono = (o, sc, layer) => {
    const SC = A.scenes(), stopSc = SC[o.stopScene === undefined ? sc.i : o.stopScene], outSc = SC[o.outScene === undefined ? stopSc.i : o.outScene];
    const start = R(o.startAt === undefined ? 0 : o.startAt, sc), stop = R(o.stopAt, stopSc);
    const [mm, ss] = String(o.end || "1:52").split(":").map(Number), endS = mm * 60 + ss;
    const el = $(`<div class="it chrono" style="left:${o.x === undefined ? 790 : o.x}px;top:${o.y === undefined ? 72 : o.y}px">${ic("stopwatch")}<span>0:00</span></div>`);
    const tx = el.querySelector("span");
    for (let k = start; k < R(o.tickUntil === undefined ? 3 : o.tickUntil, sc); k += 0.5) sfx("tick", k, 0.3);
    sfx("ding", stop, 0.8);
    return add(el, A.over(), { at: start - 0.15, kind: "pop", keep: true, out: o.outAt !== undefined ? R(o.outAt, outSc) : outSc.t1 - 0.18, upd(lt, t) {
      const s = Math.floor(endS * cl((t - start) / (stop - start)));
      tx.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
      const done = t >= stop;
      el.className = "it chrono" + (done ? " done" : "");
      if (done && t < stop + 0.6) el.style.transform += ` scale(${(1 + 0.12 * Math.sin(Math.PI * cl((t - stop) / 0.6))).toFixed(3)})`;
    } });
  };

  // ---------------------------------------------------------------- message de limite atteinte dans le téléphone du restaurateur
  const adminBase = COMP.admin;
  COMP.admin = (o, sc, layer) => {
    const it = adminBase(o, sc, layer);
    if (!o.alert) return it;
    const a = o.alert, at = R(a.at, sc), btnAt = a.btnAt !== undefined ? R(a.btnAt, sc) : null;
    const box = $(`<div class="alrt"><div class="ah">${ic("warning")}<b>${esc(a.title || "Limite atteinte")}</b></div><p>${esc(a.text)}</p>${a.button ? `<div class="ab">${esc(a.button)}</div>` : ""}</div>`);
    it.el.querySelector(".scr").appendChild(box);
    const ab = box.querySelector(".ab");
    sfx("buzz", at, 0.35); sfx("pop", at + 0.05, 0.5);
    const u0 = it.upd;
    it.upd = (lt, t) => {
      if (u0) u0(lt, t);
      const p = spring((t - at) / 0.5);
      box.style.opacity = cl((t - at) / 0.15).toFixed(3);
      box.style.transform = `translateY(${((1 - p) * 80).toFixed(1)}px)`;
      if (ab && btnAt !== null) { const q = t - btnAt; ab.style.boxShadow = q > 0 && q < 1.2 ? `0 0 0 ${(7 * Math.sin(Math.PI * cl(q / 1.2))).toFixed(1)}px rgba(212,168,74,.45)` : "none"; }
    };
    return it;
  };

  // ---------------------------------------------------------------- téléphone à plusieurs écrans
  const snav = () => `<div class="snav"><span class="lg">${ic("cloche")}</span><b>BonApp</b></div>`;
  const dtop = (page, badge) => `<div class="dtop"><div class="m">${ic("cloche")}</div><div><b>BonApp</b> <span>· Espace restaurateur</span></div></div><div class="dpg"><span>${esc(page)}</span>${badge ? `<small>${esc(badge)}</small>` : ""}</div>`;
  const SCR = {
    // page d'accueil du site : « Fini le menu taché et les commandes sur un cahier BonApp ! » -> « Commencer gratuitement »
    home(s, sc, c) {
      const el = $(`<div class="site">${snav()}<div class="hero"><div class="h1">Fini le menu taché et les commandes sur <span class="strk">un cahier<i></i></span></div><div class="hand">BonApp !</div>
        <div class="sub">Pour maquis, fast-foods, restos et traiteurs</div><div class="cta">Commencer gratuitement</div><div class="mini">Gratuit pour démarrer · Sans carte bancaire</div></div></div>`);
      const k = el.querySelector(".strk i"), hand = el.querySelector(".hand"), cta = el.querySelector(".cta");
      const st = R(s.strikeAt === undefined ? 0.15 : s.strikeAt, sc), tap = R(s.tap, sc);
      c.taps.push({ ref: cta, t: tap }); sfx("click", tap, 1); sfx("scribble", st, 0.5);
      return { el, upd(t) {
        k.style.width = `${(eo((t - st) / 0.3) * 100).toFixed(1)}%`;
        hand.style.clipPath = `inset(-20px ${((1 - eo((t - st - 0.3) / 0.5)) * 100).toFixed(1)}% -20px -10px)`;
        press(cta, t, tap);
      } };
    },
    // les 4 formules (site en crème, ou page Abonnement en noir et or)
    plans(s, sc, c) {
      const dark = s.theme === "dark", cur = s.current || null, pick = s.pick || null, btn = s.btn || null;
      const el = $(`<div class="${dark ? "dk" : "site"}">${dark ? dtop(s.page || "Abonnement") : `${snav()}<div class="ptl">${esc(s.title || "Choisis ta formule")}</div>`}
        <div class="pls">${PLANS.map((p, i) => `<div class="pl${cur && cur.i === i ? " cur" : ""}" data-i="${i}"><div class="pn"><span>${p.n}</span>${cur && cur.i === i ? `<em class="pst"></em>` : ""}${pick && pick.i === i ? `<em class="pk">✓</em>` : ""}</div>
          <div class="pp"><b>${p.p}</b> FCFA / mois</div><div class="plm">${p.l}</div>
          ${cur && cur.i === i ? (cur.notes || []).map((x) => `<div class="pnote">${ic(x.icon || "check")}<span>${esc(x.text)}</span></div>`).join("") : ""}
          ${btn && btn.i === i ? `<div class="pb">${esc(btn.text)}</div>` : ""}</div>`).join("")}</div>
        ${s.toast ? `<div class="wtoast">${ic(s.toast.icon || "check")}<span>${esc(s.toast.text)}</span></div>` : ""}</div>`);
      const ups = [];
      if (cur) {
        const pst = el.querySelector(".pst"), st = (cur.status || []).map((x) => ({ t: R(x[0], sc), text: x[1], tone: x[2] || "" }));
        st.forEach((x) => { if (x.t > 0) sfx("pop", x.t, 0.5); });
        const notes = [...el.querySelectorAll(".pnote")].map((n, i) => ({ n, a: R(cur.notes[i].at, sc) }));
        ups.push((t) => {
          let k = null; st.forEach((x) => { if (t >= x.t) k = x; });
          pst.style.visibility = k ? "visible" : "hidden";
          if (k) { pst.textContent = k.text; pst.className = "pst " + k.tone; pst.style.transform = t - k.t < 0.5 && k.t > 0 ? `scale(${(0.8 + 0.2 * spring((t - k.t) / 0.4)).toFixed(3)})` : "none"; }
          notes.forEach((x) => { x.n.style.opacity = cl((t - x.a) / 0.2).toFixed(3); });
        });
      }
      if (pick) {
        const card = el.querySelector(`.pl[data-i="${pick.i}"]`), mk = card.querySelector(".pk"), at = R(pick.at, sc);
        c.taps.push({ ref: card, t: at }); sfx("click", at, 1);
        ups.push((t) => { const on = t >= at; card.classList.toggle("on", on); mk.style.visibility = on ? "visible" : "hidden"; press(card, t, at); });
      }
      if (btn) {
        const b = el.querySelector(".pb"), at = R(btn.at, sc);
        c.taps.push({ ref: b, t: at, hover: !!btn.hover, hold: btn.hover ? 1.6 : 0.3 });
        if (!btn.hover) sfx("click", at, 1);
        ups.push((t) => { if (!btn.hover) press(b, t, at); b.classList.toggle("hv", t >= at - 0.1 && (!btn.hover || t < at + 1.6)); });
      }
      if (s.focus) { const f = s.focus.map((x) => [R(x[0], sc), el.querySelector(`.pl[data-i="${x[1]}"]`)]);
        ups.push((t) => f.forEach(([a, n]) => { const q = t - a; n.style.boxShadow = q > 0 && q < 1.2 ? `0 0 0 ${(6 * Math.sin(Math.PI * cl(q / 1.2))).toFixed(1)}px ${dark ? "rgba(212,168,74,.55)" : "rgba(207,69,12,.45)"}` : ""; })); }
      if (s.toast) { const ts = el.querySelector(".wtoast"), a = R(s.toast.at, sc), out = s.toast.out !== undefined ? R(s.toast.out, sc) : undefined; sfx("notif", a, 0.5); ups.push((t) => showAt(ts, t, a, out)); }
      return { el, upd(t) { ups.forEach((u) => u(t)); } };
    },
    // formulaire d'inscription : les champs se remplissent, puis « Créer mon restaurant »
    form(s, sc, c) {
      const el = $(`<div class="site">${snav()}<div class="ptl">${esc(s.title || "Créer mon restaurant")}</div>
        <div class="wfs">${s.fields.map((f) => `<div class="wfl"><label>${esc(f.label)}</label><div class="winp"><span class="v"></span><span class="cu"></span></div></div>`).join("")}
        <div class="cta wide">${esc(s.button || "Créer mon restaurant")}</div></div></div>`);
      const F = [...el.querySelectorAll(".wfl")].map((d, i) => {
        const f = s.fields[i], at = R(f.at, sc);
        for (let k = 0; k < Math.min(8, f.value.length); k++) sfx("type", at + k * 0.05, 0.4);
        return { at, value: f.value, v: d.querySelector(".v"), inp: d.querySelector(".winp"), cu: d.querySelector(".cu"), step: f.step || 0.045 };
      });
      const cta = el.querySelector(".cta"), tap = R(s.tap, sc);
      c.taps.push({ ref: cta, t: tap }); sfx("click", tap, 1); sfx("success", tap + 0.2, 0.5);
      return { el, upd(t) {
        F.forEach((f, i) => {
          const n = Math.max(0, Math.floor((t - f.at) / f.step));
          f.v.textContent = f.value.slice(0, n);
          const active = t >= f.at && (i + 1 >= F.length ? t < tap : t < F[i + 1].at);
          f.inp.className = "winp" + (active ? " on" : "");
          f.cu.style.opacity = active && Math.floor(t * 3) % 2 === 0 ? 1 : 0;
        });
        press(cta, t, tap);
      } };
    },
    // code à 6 chiffres reçu par email
    code(s, sc, c) {
      const code = String(s.code || "482719");
      const el = $(`<div class="site">${snav()}<div class="ptl">Vérifie ton email</div><div class="ctx">Entre le code à 6 chiffres reçu par email</div>
        <div class="cbx">${[...code].map(() => `<div class="cb"><span></span></div>`).join("")}</div>
        <div class="cok">${ic("check")}<span>Compte confirmé</span></div><div class="rsd">Renvoyer le code <span class="rt">· 0:59</span></div>
        <div class="mailn"><div class="mi">${ic("mail")}</div><div><small>BonApp · maintenant</small><b>Ton code : ${code.slice(0, 3)} ${code.slice(3)}</b></div></div></div>`);
      const mail = el.querySelector(".mailn"), boxes = [...el.querySelectorAll(".cb")], ok = el.querySelector(".cok"), rsd = el.querySelector(".rsd"), rt = el.querySelector(".rt");
      const nAt = R(s.notifAt, sc), ty = R(s.typeAt, sc), okAt = R(s.okAt, sc), rAt = s.resendAt !== undefined ? R(s.resendAt, sc) : null, step = s.step || 0.16;
      sfx("notif", nAt, 0.7);
      code.split("").forEach((_, i) => sfx("type", ty + i * step, 0.6));
      sfx("success", okAt, 0.7);
      c.taps.push({ ref: boxes[0], t: ty - 0.05 });
      return { el, upd(t) {
        const mp = spring((t - nAt) / 0.5), mo = eo((t - ty - 0.2) / 0.35);
        mail.style.transform = `translateY(${((1 - mp) * -160 - mo * 170).toFixed(1)}px)`;
        mail.style.visibility = t < nAt ? "hidden" : "visible";
        boxes.forEach((b, i) => { const on = t >= ty + i * step; b.firstChild.textContent = on ? code[i] : "";
          b.className = "cb" + (t >= okAt ? " ok" : on ? " on" : (t >= ty + (i - 1) * step && t > ty - 0.3) ? " cur" : ""); });
        showAt(ok, t, okAt);
        rsd.style.opacity = t >= okAt + 0.2 ? 1 : 0.95;
        if (rAt !== null) { const live = t >= rAt; rt.textContent = live ? "" : ` · 0:${String(Math.min(59, Math.max(0, 59 - Math.floor((t - okAt) * 3)))).padStart(2, "0")}`;
          rsd.className = "rsd" + (live ? " live" : ""); rsd.style.transform = live && t < rAt + 0.6 ? `scale(${(1 + 0.08 * Math.sin(Math.PI * cl((t - rAt) / 0.6))).toFixed(3)})` : "none"; }
      } };
    },
    // espace restaurateur : le menu (tableau de bord, commandes, carte, équipe), puis la page Carte avec ses catégories
    space(s, sc, c) {
      const menu = s.menu || [["Tableau de bord", "chart"], ["Commandes", "receipt"], ["Carte", "dish"], ["Employés", "team"], ["Abonnement", "file"]];
      const cats = s.cats || ["Plats", "Grillades", "Boissons"];
      const el = $(`<div class="dk">${dtop(s.page || "Bienvenue, Awa")}
        <div class="smenu">${menu.map((m) => `<div class="sm">${ic(m[1])}<span>${esc(m[0])}</span></div>`).join("")}</div>
        <div class="scarte"><div class="dpg"><span>Ma carte</span><small>0 plat</small></div>
          <div class="scats">${cats.map((x) => `<div class="sct"><b>${esc(x)}</b><span>prête</span></div>`).join("")}</div>
          <div class="sbtn add">+ Ajouter un plat</div><div class="sbtn qr">${ic("printer")}<span>Imprimer mes QR codes</span></div></div></div>`);
      const items = [...el.querySelectorAll(".sm")].map((n, i) => ({ n, a: R((s.menuAt || [])[i] === undefined ? 0.1 + i * 0.15 : s.menuAt[i], sc) }));
      const carte = el.querySelector(".scarte"), cAt = R(s.carteAt, sc), smenu = el.querySelector(".smenu");
      const cts = [...el.querySelectorAll(".sct")].map((n, i) => ({ n, a: cAt + 0.4 + i * 0.25 }));
      const bAdd = el.querySelector(".sbtn.add"), bQr = el.querySelector(".sbtn.qr"), aAt = R(s.addAt, sc), qAt = R(s.qrAt, sc);
      items.forEach((x) => sfx("tick", x.a, 0.5)); cts.forEach((x) => sfx("pop", x.a, 0.45));
      c.taps.push({ ref: items[2].n, t: cAt - 0.1 }); sfx("click", cAt - 0.1, 0.9);
      const glow = (n, a, t) => { const q = t - a; n.style.boxShadow = q > 0 && q < 1.2 ? `0 0 0 ${(6 * Math.sin(Math.PI * cl(q / 1.2))).toFixed(1)}px rgba(212,168,74,.55)` : "none"; };
      return { el, upd(t) {
        items.forEach((x) => { x.n.style.opacity = cl((t - x.a) / 0.15).toFixed(3); x.n.classList.toggle("hi", t >= x.a && t < x.a + 0.8); });
        const p = eo((t - cAt) / 0.35);
        carte.style.transform = `translateX(${((1 - p) * 100).toFixed(2)}%)`; carte.style.visibility = t < cAt ? "hidden" : "visible";
        smenu.style.opacity = (1 - 0.6 * p).toFixed(3);
        cts.forEach((x) => { const q = spring((t - x.a) / 0.45); x.n.style.opacity = cl((t - x.a) / 0.12).toFixed(3); x.n.style.transform = `scale(${(0.7 + 0.3 * q).toFixed(3)})`; });
        glow(bAdd, aAt, t); glow(bQr, qAt, t);
      } };
    },
    // page de paiement sécurisée (neutre, sans logo) : les 4 moyens de paiement, écrits
    pay(s, sc, c) {
      const ops = s.options || ["Orange Money", "Wave", "Moov Money", "Mobi Cash"];
      const el = $(`<div class="pay"><div class="pyh">${ic("lock")}<b>Paiement sécurisé</b></div>
        <div class="pym"><small>${esc(s.merchant || "BonApp · Formule Pro")}</small><b>${esc(s.amount || "35 000 FCFA")}</b></div>
        <div class="pyt">Choisis ton moyen de paiement</div>
        <div class="pys">${ops.map((x) => `<div class="pyo"><i></i><span>${esc(x)}</span></div>`).join("")}
        <div class="pyn"><label>Ton numéro</label><div>+223 •• •• •• ••</div></div><div class="pyb">Payer ${esc(s.amount || "35 000 FCFA")}</div></div></div>`);
      const O = [...el.querySelectorAll(".pyo")].map((n, i) => ({ n, a: R((s.hl || [])[i] === undefined ? 0.2 + i * 0.3 : s.hl[i], sc) }));
      const pk = s.pick === undefined ? 0 : s.pick, pAt = R(s.pickAt, sc), num = el.querySelector(".pyn"), pb = el.querySelector(".pyb"), payAt = s.payAt !== undefined ? R(s.payAt, sc) : null;
      O.forEach((x) => sfx("tick", x.a, 0.55));
      c.taps.push({ ref: O[pk].n, t: pAt }); sfx("click", pAt, 1);
      if (payAt !== null) { c.taps.push({ ref: pb, t: payAt }); sfx("click", payAt, 1); }
      return { el, upd(t) {
        O.forEach((x, i) => { const hi = t >= x.a && t < x.a + 0.7 && t < pAt; x.n.className = "pyo" + (t >= pAt && i === pk ? " on" : hi ? " hi" : ""); });
        num.style.opacity = (0.35 + 0.65 * cl((t - pAt - 0.2) / 0.3)).toFixed(3);
        if (payAt !== null) press(pb, t, payAt);
      } };
    },
    // demande de confirmation sur le téléphone (générique : pas l'écran d'un opérateur)
    confirm(s, sc, c) {
      const el = $(`<div class="cfm"><div class="cfb"><div class="cfi">${ic("confirm")}</div><b>Demande de paiement</b><p>Confirmer le paiement de <strong>${esc(s.amount || "35 000 FCFA")}</strong> à BonApp ?</p>
        <div class="cfr"><span class="no">Annuler</span><span class="yes">Confirmer</span></div><div class="cfd">${ic("check")}<span>Paiement confirmé</span></div></div></div>`);
      const yes = el.querySelector(".yes"), done = el.querySelector(".cfd"), at = R(s.tap, sc), box = el.querySelector(".cfb");
      c.taps.push({ ref: yes, t: at }); sfx("click", at, 1); sfx("success", at + 0.25, 0.8); sfx("buzz", R(s.at === undefined ? 0 : s.at, sc) + 0.1, 0.3);
      return { el, upd(t) { press(yes, t, at); showAt(done, t, at + 0.25); box.style.transform = `scale(${(0.9 + 0.1 * spring((t - sc.t0) / 0.4)).toFixed(3)})`; } };
    },
  };

  // o.over : le même téléphone reste d'une scène à l'autre (posé sur la carte, hors des calques de scène) ;
  // chaque écran peut alors viser une autre scène avec « scene » (index), et le téléphone sort à outScene / outAt
  COMP.web = (o, sc, layer) => {
    const W = o.w, H = o.h, SW = W - 28, SH = H - 28, SC = A.scenes();
    const scOf = (s) => (s.scene === undefined ? sc : SC[s.scene]);
    const el = $(`<div class="it wph" style="${pos(o)}"><div class="scr"><div class="finger"></div></div><div class="island"></div></div>`);
    const scr = el.querySelector(".scr"), fing = el.querySelector(".finger"), taps = [];
    const S = o.screens.map((s, i) => {
      if (!SCR[s.kind]) { A.err("écran inconnu : " + s.kind); return null; }
      const r = SCR[s.kind](s, scOf(s), { SW, SH, taps });
      r.el.classList.add("scrn");
      scr.insertBefore(r.el, fing);
      return { ...r, at: i === 0 ? -1e9 : R(s.at, scOf(s)) };
    }).filter(Boolean);
    S.slice(1).forEach((s) => sfx("swoosh", s.at, 0.5));
    let fp = null;
    let parent = layer, extra = {};
    if (o.over) {
      parent = A.over().parentNode.querySelector(".card");
      const outSc = SC[o.outScene === undefined ? sc.i : o.outScene];
      extra = { keep: true, out: o.outAt !== undefined ? R(o.outAt, outSc) : outSc.t1 - 0.18 };
    }
    return add(el, parent, { at: R(o.at, sc), kind: o.kind || "up", dur: 0.6, ...extra, upd(lt, t) {
      S.forEach((s, i) => {
        const nx = S[i + 1], pin = i === 0 ? 1 : eo((t - s.at) / 0.35), pout = nx ? eo((t - nx.at) / 0.35) : 0;
        const vis = t >= s.at && (!nx || t < nx.at + 0.36);
        s.el.style.opacity = vis ? 1 : 0; // l'opacité cache aussi les enfants « visibles »
        s.el.style.transform = `translateX(${((1 - pin) * 100 - pout * 30).toFixed(2)}%)`;
        if (vis) s.upd(t);
      });
      if (!fp) {
        taps.forEach((k) => { if (k.ref) { const p = offIn(k.ref, scr); k.x = p.x + k.ref.offsetWidth * (k.fx === undefined ? 0.5 : k.fx); k.y = p.y + k.ref.offsetHeight * (k.fy === undefined ? 0.5 : k.fy); } });
        fp = finger(taps, SW, SH);
      }
      moveFinger(fing, fp(t));
    } });
  };
});
