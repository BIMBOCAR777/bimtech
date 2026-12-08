/* BonApp — style 2, extensions pour les épisodes 02 à 04.
 * Nouveaux dessins (menu papier, client qui plisse les yeux, nuit des comptes, gros plans, entrée du maquis, QR sur la table, taxi)
 * et nouveaux composants (liste barrée, numéro d'étape, téléphone du restaurateur, tableau de bord, menu client, commande, suivi).
 * Mêmes règles que engine2.js : tout est une fonction du temps, les temps s'écrivent avec les mots de la voix.
 */
"use strict";
BA.extend((A) => {
  const { $, cl, eo, eio, spring, ic, esc, resolve, wordEnd, sfx, add, pos, person, lights, twinkle, smoke, qrSvg, DRAW, COMP, IMG } = A;
  const R = (spec, sc) => (spec === "pre" ? -1e9 : resolve(spec, sc));
  const money = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  // doigt qui vient toucher l'écran : taps = [{x, y, t}] (coordonnées dans l'écran)
  function fingerAt(taps, SW, SH) {
    taps = taps.filter((k) => k && k.t > 0).sort((a, b) => a.t - b.t);
    return (t) => {
      for (let i = 0; i < taps.length; i++) {
        const k = taps[i], prev = taps[i - 1], near = prev && k.t - prev.t < 1.7;
        if (t >= k.t - 0.5 && t <= k.t + 0.3) {
          const from = near ? [prev.x, prev.y] : [SW + 50, SH * 0.82];
          const p = eo((t - k.t + 0.5) / 0.4);
          return { x: from[0] + (k.x - from[0]) * p, y: from[1] + (k.y - from[1]) * p, press: Math.abs(t - k.t) < 0.12 };
        }
        if (near && t > prev.t + 0.3 && t < k.t - 0.5) return { x: prev.x, y: prev.y, press: false };
      }
      return null;
    };
  }
  function moveFinger(el, f) {
    el.style.visibility = f ? "visible" : "hidden";
    if (f) el.style.transform = `translate(${(f.x - 37).toFixed(1)}px,${(f.y - 37).toFixed(1)}px) scale(${f.press ? 0.8 : 1})`;
  }
  // texte tapé : de « from » à « to » (efface puis écrit), à partir de t0
  function typed(from, to, t0, t, step = 0.07) {
    let k = 0;
    while (k < from.length && k < to.length && from[k] === to[k]) k++;
    const del = from.length - k, n = Math.floor((t - t0) / step);
    if (t < t0) return from;
    if (n <= del) return from.slice(0, from.length - n);
    return to.slice(0, Math.min(to.length, k + n - del));
  }

  // ================================================================ DESSINS
  // menu papier plastifié, taché, coins cornés ; une assiette qu'on pose ; un prix raturé et réécrit au stylo
  DRAW.papermenu = (o, sc) => {
    const fs = o.fs || 44, y0 = o.rowY0 || 150, rh = o.rowH || 78;
    let h = `<div class="pm"><div class="pmh" style="top:${o.titleY || 26}px;font-size:${o.titleSize || 84}px">${esc(o.title || "Menu")}</div>`;
    (o.stains || []).forEach((s) => { h += `<div class="${s.k || "stain"}" style="left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px"></div>`; });
    o.items.forEach((it, i) => {
      h += `<div class="pmr" data-i="${i}" style="left:${o.padX || 50}px;right:${o.padX || 50}px;top:${y0 + i * rh}px;font-size:${fs}px"><span>${esc(it.n)}</span><span class="dots"></span>
        <span class="pr">${esc(it.p)}${o.edit && o.edit.row === i ? `<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 24 C30 18 60 26 100 16" stroke="#1D3FA8" stroke-width="6" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>
        <span class="np" style="font-size:${Math.round(fs * 1.35)}px;right:calc(100% + 14px);top:-${Math.round(fs * 0.55)}px;background:#FFF9EC;padding:0 8px">${esc(o.edit.to)}</span>` : ""}</span></div>`;
    });
    h += `<div class="gloss"></div><div class="dog"></div>`;
    if (o.plate) h += `<div class="arm" style="position:absolute;width:120px;height:520px;border-radius:60px;background:#8D5524;left:${o.plate.x + o.plate.d / 2 - 60}px;top:${o.plate.y - 470}px"></div><div class="plate" style="left:${o.plate.x}px;top:${o.plate.y}px;width:${o.plate.d}px;height:${o.plate.d}px"><img src="${IMG}${o.plate.img || "poulet"}.png"></div>`;
    if (o.edit) h += `<div class="penx">${ic("pen")}</div>`;
    h += `</div>`;
    const el = $(h);
    const plate = el.querySelector(".plate"), arm = el.querySelector(".arm"), pen = el.querySelector(".penx");
    const pAt = o.plate ? R(o.plate.at, sc) : 0;
    if (o.plate) { sfx("glass", pAt + 0.32, 0.7); }
    let E = null;
    if (o.edit) {
      E = { at: R(o.edit.at, sc), wr: R(o.edit.writeAt || o.edit.at, sc), row: el.querySelector(`.pmr[data-i="${o.edit.row}"]`) };
      E.pr = E.row.querySelector(".pr"); E.path = E.pr.querySelector("path"); E.np = E.pr.querySelector(".np");
      sfx("scribble", E.at, 0.9); sfx("scribble", E.wr, 0.9);
    }
    return { el, upd(lt, t) {
      if (plate) {
        const p = spring((t - pAt) / 0.55), q = cl((t - pAt) / 0.15);
        plate.style.opacity = q; plate.style.transform = `translateY(${((1 - p) * -380).toFixed(1)}px) scale(${(1.15 - 0.15 * p).toFixed(3)})`;
        const up = eio((t - pAt - 0.7) / 0.6);
        arm.style.opacity = q; arm.style.transform = `translateY(${((1 - p) * -380 - up * 520).toFixed(1)}px)`;
      }
      if (E) {
        E.path.setAttribute("stroke-dashoffset", (100 - 100 * eo((t - E.at) / 0.35)).toFixed(1));
        const w = eo((t - E.wr) / 0.6);
        E.np.style.clipPath = `inset(-20px ${((1 - w) * 100).toFixed(1)}% -20px -10px)`;
        E.np.style.visibility = t < E.wr ? "hidden" : "visible";
        // le stylo : va sur le prix, le raye, puis écrit le nouveau prix à côté
        const px = E.row.offsetLeft + E.pr.offsetLeft, py = E.row.offsetTop + E.pr.offsetTop, pw = E.pr.offsetWidth, nw = E.np.offsetWidth;
        let x = null, y = null;
        if (t > E.at - 0.4 && t < E.at + 0.4) { const k = eo((t - E.at + 0.4) / 0.4), s = cl((t - E.at) / 0.35); x = px - 40 + (1 - k) * 160 + s * pw; y = py - 40 + (1 - k) * 120; }
        else if (t >= E.at + 0.4 && t < E.wr + 0.9) { const k = cl((t - E.wr) / 0.6); x = px - nw - 14 - 30 + k * nw; y = py - 60 + Math.sin(t * 40) * 6; if (t < E.wr) { const m = eo((t - E.at - 0.4) / Math.max(0.2, E.wr - E.at - 0.4)); x = px + pw - 40 + (px - nw - 44 - (px + pw - 40)) * m; y = py - 40 - m * 20; } }
        pen.style.visibility = x === null ? "hidden" : "visible";
        if (x !== null) pen.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(-10deg)`;
      }
    } };
  };

  // Ibrahim, le client, plisse les yeux devant le menu raturé
  DRAW.reader = (o, sc) => {
    const W = o.w, H = o.h, sq = R(o.squintAt, sc);
    const extra = `<g id="eyesq" opacity="0"><circle cx="-7" cy="-65" r="4.5" fill="#6B4226"/><circle cx="7" cy="-65" r="4.5" fill="#6B4226"/><path d="M-12 -66 l8 2 M12 -66 l-8 2" stroke="#1A1410" stroke-width="2.8" stroke-linecap="round"/></g>
      <g id="menuR"><rect x="-34" y="-24" width="68" height="46" rx="5" fill="#FFF9EC" stroke="#7A2E12" stroke-width="2.5" transform="rotate(-6)"/><path d="M-24 -12 h36 M-24 -2 h28 M-24 8 h34" stroke="#2B211B" stroke-width="2.2" transform="rotate(-6)"/><circle cx="14" cy="10" r="7" fill="#B8742E" opacity=".7"/></g>`;
    const h = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7C2"/><stop offset="1" stop-color="#F4C489"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#rd)"/>${lights(W, 18, 40, 7, "rl")}<rect y="${H - 70}" width="${W}" height="70" fill="#D9A36A"/>
      <g id="ib2" transform="translate(${W / 2} ${H - 40})">${person(0, 0, 2.3, { skin: "#6B4226", shirt: "#DCE6F0", smile: "flat", extra })}</g>
      <g id="qm" opacity="0"><circle cx="${W / 2 + 120}" cy="70" r="34" fill="#fff" stroke="#1A1410" stroke-width="4"/><text x="${W / 2 + 120}" y="86" text-anchor="middle" font-family="Brico" font-weight="800" font-size="46" fill="#CF450C">?</text></g></svg>`;
    const el = $(`<div>${h}</div>`);
    const eyes = el.querySelector("#eyesq"), qm = el.querySelector("#qm"), ib = el.querySelector("#ib2");
    return { el, upd(lt, t) {
      twinkle(el, "rl", t);
      const p = cl((t - sq) / 0.2);
      eyes.setAttribute("opacity", p.toFixed(2));
      const lean = eo((t - sq) / 0.5);
      ib.setAttribute("transform", `translate(${W / 2} ${H - 40 + lean * 10}) scale(${(1 + lean * 0.06).toFixed(3)})`);
      const q = spring((t - sq - 0.3) / 0.45);
      qm.setAttribute("opacity", cl((t - sq - 0.3) / 0.15).toFixed(2));
      qm.setAttribute("transform", `translate(0 ${((1 - q) * 20).toFixed(1)})`);
    } };
  };

  // 23 h, salle vide, chaises retournées ; Awa compte ses billets sous l'ampoule
  DRAW.night = (o, sc) => {
    const W = o.w, H = o.h;
    let tables = "";
    [[90, 290], [W - 120, 300]].forEach(([x, y]) => {
      tables += `<ellipse cx="${x}" cy="${y}" rx="80" ry="14" fill="#3B2A20"/><rect x="${x - 8}" y="${y + 6}" width="16" height="70" fill="#2C1E16"/>
        <g transform="translate(${x - 40} ${y - 14})"><path d="M0 0 v-46 h44 v46 M6 -46 v-30 M38 -46 v-30" stroke="#4C382B" stroke-width="7" fill="none" transform="scale(1 1)"/></g>
        <g transform="translate(${x + 4} ${y - 14})"><path d="M0 0 v-46 h44 v46 M6 -46 v-30 M38 -46 v-30" stroke="#4C382B" stroke-width="7" fill="none"/></g>`;
    });
    const awa = person(W / 2, 300, 1.55, { skin: "#8D5524", shirt: "#2F7A55", hat: "wrap", wrap: "#CF450C",
      extra: `<g id="hand"><rect x="-38" y="-6" width="26" height="14" rx="6" fill="#8D5524"/></g>` });
    const h = `<svg viewBox="0 0 ${W} ${H}"><defs><radialGradient id="ng" cx="50%" cy="22%" r="62%"><stop offset="0" stop-color="#6B4A2E"/><stop offset=".45" stop-color="#2A1C14"/><stop offset="1" stop-color="#120C08"/></radialGradient>
      <radialGradient id="bg2"><stop offset="0" stop-color="#FFE2A0" stop-opacity=".85"/><stop offset="1" stop-color="#FFB85C" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#ng)"/>
      <g transform="translate(${W - 92} 70)"><circle r="40" fill="#F5EDE0" stroke="#1A1410" stroke-width="5"/><path d="M0 -28 v-0 M0 0 L0 -26 M0 0 L-2 -16" stroke="#1A1410" stroke-width="5" stroke-linecap="round" transform="rotate(-30)"/><path d="M0 0 L0 -28" stroke="#E51E50" stroke-width="3" stroke-linecap="round" id="sec"/><circle r="4" fill="#1A1410"/></g>
      ${tables}
      <g id="bulb"><path d="M${W / 2} 0 v66" stroke="#1A1410" stroke-width="3"/><circle cx="${W / 2}" cy="84" r="120" fill="url(#bg2)"/><circle cx="${W / 2}" cy="82" r="16" fill="#FFE9A8"/></g>
      ${awa}
      <rect x="${W / 2 - 170}" y="318" width="340" height="22" rx="8" fill="#5A3E2B"/><rect x="${W / 2 - 150}" y="340" width="18" height="${H - 340}" fill="#3B2A20"/><rect x="${W / 2 + 132}" y="340" width="18" height="${H - 340}" fill="#3B2A20"/>
      <g id="pile"></g>
      <rect x="${W / 2 + 70}" y="286" width="54" height="36" rx="5" fill="#1A1410"/><rect x="${W / 2 + 76}" y="290" width="42" height="10" rx="2" fill="#BFD8C6"/>
      <rect x="${W / 2 - 150}" y="292" width="70" height="30" rx="3" fill="#FFFDF6" transform="rotate(-6 ${W / 2 - 115} 307)"/><path d="M${W / 2 - 142} 300 h50 M${W / 2 - 142} 308 h40" stroke="#22336B" stroke-width="2" transform="rotate(-6 ${W / 2 - 115} 307)"/></svg>`;
    const el = $(`<div>${h}</div>`);
    const pile = el.querySelector("#pile"), sec = el.querySelector("#sec"), bulb = el.querySelector("#bulb");
    const notes = [];
    for (let i = 0; i < 9; i++) {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.innerHTML = `<rect x="-26" y="-12" width="52" height="24" rx="3" fill="${["#3F7855", "#C9A24A", "#4F6BA8"][i % 3]}" stroke="#1A1410" stroke-width="1.5"/><circle r="6" fill="#fff" opacity=".7"/>`;
      pile.appendChild(g); notes.push(g);
    }
    const c0 = R(o.countAt || 0.3, sc);
    for (let k = 0; k < 6; k++) sfx("tick", c0 + k * 0.5, 0.5);
    return { el, upd(lt, t) {
      sec.setAttribute("transform", `rotate(${(Math.floor(t) * 6) % 360})`);
      bulb.setAttribute("transform", `rotate(${(Math.sin(t * 1.6) * 2.5).toFixed(2)} ${W / 2} 0)`);
      notes.forEach((g, i) => { // un billet passe du tas de gauche au tas de droite toutes les 0,45 s
        const moved = cl((t - c0 - i * 0.45) / 0.3);
        const x = W / 2 - 60 + moved * 100, y = 312 - (moved > 0.99 ? i * 3 : (9 - i) * 3) - Math.sin(Math.PI * moved) * 30;
        g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(-6 + i * 2).toFixed(0)})`);
      });
    } };
  };

  // gros plans des comptes : billets, transferts reçus (sans logo), ardoise des crédits, Awa qui se frotte le front
  DRAW.bills = (o, sc) => {
    const W = o.w, H = o.h;
    let h = `<svg viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#3A2A1F"/><rect y="${H * 0.55}" width="${W}" height="${H * 0.45}" fill="#5A3E2B"/>`;
    const cols = ["#3F7855", "#C9A24A", "#4F6BA8", "#B4532A", "#3F7855", "#C9A24A"];
    cols.forEach((c, i) => { h += `<g class="bn" data-i="${i}"><rect x="-120" y="-56" width="240" height="112" rx="10" fill="${c}" stroke="#1A1410" stroke-width="3"/><rect x="-104" y="-40" width="208" height="80" rx="6" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/><circle r="26" fill="#fff" opacity=".6"/><text x="80" y="-14" text-anchor="end" font-family="Brico" font-weight="800" font-size="26" fill="#fff" opacity=".9">F</text></g>`; });
    h += `</svg>`;
    const el = $(`<div>${h}</div>`);
    const bn = [...el.querySelectorAll(".bn")];
    return { el, upd(lt) {
      bn.forEach((g, i) => { const p = spring((lt - 0.1 - i * 0.12) / 0.5);
        g.setAttribute("transform", `translate(${(W / 2 + (i - 2.5) * 18).toFixed(1)} ${(H / 2 + 20 - i * 6 - (1 - p) * 160).toFixed(1)}) rotate(${(-14 + i * 6).toFixed(0)})`);
        g.setAttribute("opacity", cl((lt - 0.1 - i * 0.12) / 0.12).toFixed(2)); });
    } };
  };
  DRAW.notifs = (o, sc) => {
    const W = o.w, H = o.h;
    const items = o.items || ["Transfert reçu · +5 000 F", "Transfert reçu · +2 500 F", "Transfert reçu · +3 500 F"];
    let h = `<div style="position:relative;width:100%;height:100%;background:linear-gradient(#2B3A67,#1A2240);overflow:hidden">
      <div style="position:absolute;left:50%;top:22px;width:${W - 90}px;margin-left:-${(W - 90) / 2}px;height:${H + 40}px;border-radius:40px;background:#111;padding:12px">
      <div style="position:relative;width:100%;height:100%;border-radius:30px;background:linear-gradient(#3b4f8a,#22305a);overflow:hidden">
      <div style="text-align:center;color:#fff;font-weight:800;font-size:46px;margin-top:26px;letter-spacing:-1px">23:04</div>`;
    items.forEach((s, i) => { h += `<div class="nf" style="position:absolute;left:14px;right:14px;top:${100 + i * 66}px;height:58px;border-radius:16px;background:rgba(255,255,255,.92);display:flex;align-items:center;gap:10px;padding:0 14px;font-weight:700;font-size:21px;color:#1A1410;white-space:nowrap">
      <span style="width:32px;height:32px;border-radius:9px;background:#3F7855;flex:none;display:grid;place-items:center;color:#fff;font-size:20px">↓</span>${esc(s)}</div>`; });
    h += `</div></div></div>`;
    const el = $(h);
    const nf = [...el.querySelectorAll(".nf")];
    const ts = (o.at2 || []).map((x) => R(x, sc));
    ts.forEach((x) => sfx("notif", x, 0.35));
    return { el, upd(lt, t) {
      nf.forEach((n, i) => { const a = ts[i] !== undefined ? ts[i] : sc.t0 + 0.2 + i * 0.4; const p = spring((t - a) / 0.45);
        n.style.opacity = cl((t - a) / 0.15); n.style.transform = `translateY(${((1 - p) * -40).toFixed(1)}px)`; });
    } };
  };
  DRAW.slate = (o, sc) => {
    const el = $(`<div style="position:relative;width:100%;height:100%;background:#7A4A2B;padding:16px"><div style="position:relative;width:100%;height:100%;border-radius:8px;background:#2E3A34;box-shadow:inset 0 0 40px rgba(0,0,0,.45)">
      <div class="ch" style="position:absolute;left:26px;top:30px;font-family:Hand;font-weight:700;font-size:${o.fs || 52}px;color:#EDEAE0;white-space:nowrap;line-height:1.15">${(o.lines || []).map((l) => `<div><span class="w">${esc(l)}</span></div>`).join("")}</div></div></div>`);
    const ws = [...el.querySelectorAll(".w")], at = R(o.writeAt, sc);
    sfx("scribble", at, 0.8);
    return { el, upd(lt, t) {
      ws.forEach((w, i) => { const p = cl((t - at - i * 0.7) / 0.7); w.style.display = "inline-block"; w.style.clipPath = `inset(-20px ${((1 - p) * 100).toFixed(1)}% -20px -10px)`; });
    } };
  };
  DRAW.worried = (o, sc) => {
    const W = o.w, H = o.h, at = R(o.rubAt, sc);
    const extra = `<g id="rub"><path d="M22 -10 C34 -30 30 -60 14 -76" stroke="#8D5524" stroke-width="12" stroke-linecap="round" fill="none"/></g><g id="drop" opacity="0"><path d="M-26 -84 q-6 10 0 14 q6 -4 0 -14 Z" fill="#8FD3F5"/></g>`;
    const h = `<svg viewBox="0 0 ${W} ${H}"><defs><radialGradient id="wg" cx="50%" cy="20%" r="70%"><stop offset="0" stop-color="#5A3E28"/><stop offset="1" stop-color="#1A120C"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#wg)"/><g id="aw" transform="translate(${W / 2} ${H - 20})">${person(0, 0, 2.2, { skin: "#8D5524", shirt: "#2F7A55", hat: "wrap", wrap: "#CF450C", smile: "sad", extra })}</g></svg>`;
    const el = $(`<div>${h}</div>`);
    const rub = el.querySelector("#rub"), drop = el.querySelector("#drop");
    return { el, upd(lt, t) {
      const q = t - at;
      rub.setAttribute("transform", q > 0 ? `translate(${(Math.sin(q * 9) * 4).toFixed(1)} 0)` : "translate(0 40)");
      rub.setAttribute("opacity", cl(q / 0.2).toFixed(2));
      drop.setAttribute("opacity", cl((q - 0.3) / 0.2).toFixed(2));
      drop.setAttribute("transform", `translate(0 ${(cl((q - 0.3) / 1.2) * 26).toFixed(1)})`);
    } };
  };

  // fin d'après-midi, devant l'entrée du maquis : Awa tend son téléphone vers nous
  DRAW.entrance = (o, sc) => {
    const W = o.w, H = o.h, ph = R(o.phoneAt, sc);
    const extra = `<g id="aph"><rect x="26" y="-44" width="34" height="58" rx="7" fill="#1A1410"/><rect x="30" y="-38" width="26" height="42" rx="3" fill="#CF450C"/><path d="M36 -22 l7 -7 l7 7 M36 -14 h14" stroke="#fff" stroke-width="2.6" fill="none"/><path d="M22 -4 q10 -6 10 -18" stroke="#8D5524" stroke-width="12" stroke-linecap="round" fill="none"/></g>`;
    const h = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB46B"/><stop offset=".6" stop-color="#FFD9A0"/><stop offset="1" stop-color="#FCE8C8"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#sk)"/><circle cx="${W - 110}" cy="${H * 0.42}" r="46" fill="#FFF1C9" opacity=".9"/>
      <rect x="40" y="120" width="${W - 80}" height="${H - 120}" fill="#E8C9A0"/><rect x="40" y="120" width="${W - 80}" height="16" fill="#C99A68"/>
      <rect x="${W / 2 - 150}" y="210" width="300" height="${H - 210}" rx="8" fill="#5A3621"/>
      ${lights(W, 140, 40, 15, "el")}
      <g transform="rotate(-3 ${W / 2} 70)"><rect x="${W / 2 - 230}" y="26" width="460" height="98" rx="14" fill="#CF450C" stroke="#7A2E12" stroke-width="6"/>
      <text x="${W / 2}" y="94" text-anchor="middle" font-family="Hand" font-weight="700" font-size="64" fill="#FFF6E5">Maquis Chez Awa</text></g>
      <path d="M60 ${H - 60} h${W - 120}" stroke="#B98A5C" stroke-width="4" opacity=".6"/><rect y="${H - 40}" width="${W}" height="40" fill="#C99A68"/>
      <g transform="translate(${W / 2} ${H - 30})">${person(0, 0, 2.6, { skin: "#8D5524", shirt: "#E8A33D", hat: "wrap", wrap: "#2F7A55", stand: true, extra })}</g></svg>`;
    const el = $(`<div>${h}</div>`);
    const aph = el.querySelector("#aph");
    return { el, upd(lt, t) {
      twinkle(el, "el", t);
      const p = spring((t - ph) / 0.5);
      aph.setAttribute("transform", `translate(${((1 - p) * -14).toFixed(1)} ${((1 - p) * 20).toFixed(1)}) scale(${(0.9 + 0.1 * p).toFixed(3)})`);
    } };
  };

  // une main pose le QR code plastifié « Table 5 » sur la table, à côté du pot de piment
  DRAW.qrtable = (o, sc) => {
    const W = o.w, H = o.h, at = R(o.placeAt, sc);
    let wax = "";
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) wax += `<circle cx="${40 + i * 120 + (j % 2) * 60}" cy="${H * 0.45 + 30 + j * 70}" r="22" fill="${(i + j) % 2 ? "#E8A33D" : "#2F7A55"}" opacity=".55"/><circle cx="${40 + i * 120 + (j % 2) * 60}" cy="${H * 0.45 + 30 + j * 70}" r="9" fill="#CF450C" opacity=".7"/>`;
    const h = `<div style="position:relative;width:100%;height:100%;overflow:hidden">
      <svg viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0"><defs><linearGradient id="qt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C2417"/><stop offset="1" stop-color="#6B432B"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#qt)"/>${lights(W, 20, 50, 12, "ql")}
      <path d="M0 ${H * 0.45} L${W} ${H * 0.45} L${W} ${H} L0 ${H} Z" fill="#F3E3C6"/>${wax}
      <g transform="translate(${W * 0.66} ${H * 0.52})"><ellipse cx="0" cy="96" rx="76" ry="16" fill="#000" opacity=".2"/><path d="M-60 0 h120 l-12 96 h-96 Z" fill="#C0392B"/><ellipse cx="0" cy="0" rx="60" ry="14" fill="#8E2A1F"/>
        <path d="M-20 -6 C-26 -40 -8 -60 10 -70" stroke="#E51E50" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M8 -6 C10 -40 26 -54 40 -58" stroke="#F5A21E" stroke-width="14" stroke-linecap="round" fill="none"/></g></svg>
      <div class="qrc" style="position:absolute;left:${W * 0.18}px;top:${H * 0.30}px;width:250px;background:#fff;border-radius:22px;padding:18px 18px 12px;text-align:center;box-shadow:0 22px 36px rgba(0,0,0,.35);transform-origin:50% 100%">
        <div style="display:flex;justify-content:center">${qrSvg().replace('width="184" height="184"', 'width="196" height="196"')}</div>
        <div style="font-weight:800;font-size:34px;margin-top:6px">Table 5</div><div style="font-weight:700;font-size:19px;color:#CF450C">Scanne pour commander</div></div>
      <div class="qhand" style="position:absolute;left:${W * 0.18 + 70}px;top:${H * 0.30 - 300}px;width:110px;height:340px;border-radius:55px;background:#6B4226"></div></div>`;
    const el = $(h);
    const qrc = el.querySelector(".qrc"), hand = el.querySelector(".qhand");
    sfx("drop", at + 0.4, 0.6);
    return { el, upd(lt, t) {
      twinkle(el, "ql", t);
      const p = spring((t - at) / 0.6), q = cl((t - at) / 0.15);
      qrc.style.opacity = q; qrc.style.transform = `translateY(${((1 - p) * -300).toFixed(1)}px) rotate(${((1 - p) * -8).toFixed(1)}deg)`;
      const up = eio((t - at - 0.75) / 0.6);
      hand.style.opacity = q; hand.style.transform = `translateY(${((1 - p) * -300 - up * 420).toFixed(1)}px)`;
    } };
  };

  // Awa à l'arrière d'un taxi, qui regarde ses ventes
  DRAW.taxi = (o, sc) => {
    const W = o.w, H = o.h;
    const h = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="tx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD0E8"/><stop offset="1" stop-color="#E4F1EA"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#tx)"/><g id="city" fill="#C9D6CF">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 90}" y="${120 - (i % 3) * 30}" width="70" height="${200}" rx="4"/>`).join("")}</g>
      <rect y="${H - 70}" width="${W}" height="70" fill="#5A5A5A"/><g id="lane">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${i * 120}" y="${H - 40}" width="60" height="8" fill="#fff"/>`).join("")}</g>
      <g transform="translate(${W / 2 - 170} ${H - 210})"><path d="M0 120 l26 -70 a16 16 0 0 1 15 -10 h218 a16 16 0 0 1 15 10 l50 70 v44 H0 Z" fill="#F5C518"/>
        <path d="M56 104 l16 -50 h100 v50 Z M186 104 v-50 h70 l34 50 Z" fill="#BFDCEB"/>
        <g transform="translate(220 104)">${person(0, 0, 0.95, { skin: "#8D5524", shirt: "#E8A33D", hat: "wrap", wrap: "#2F7A55",
          extra: `<rect x="-36" y="-30" width="22" height="34" rx="4" fill="#1A1410"/><rect x="-33" y="-27" width="16" height="26" rx="2" fill="#D4A84A"/>` })}</g>
        <rect x="150" y="26" width="60" height="18" rx="5" fill="#1A1410"/><circle cx="70" cy="166" r="26" fill="#1A1410"/><circle cx="260" cy="166" r="26" fill="#1A1410"/><circle cx="70" cy="166" r="10" fill="#999"/><circle cx="260" cy="166" r="10" fill="#999"/></g></svg>`;
    const el = $(`<div>${h}</div>`);
    const city = el.querySelector("#city"), lane = el.querySelector("#lane");
    return { el, upd(lt) {
      city.setAttribute("transform", `translate(${(-(lt * 40) % 90).toFixed(1)} 0)`);
      lane.setAttribute("transform", `translate(${(-(lt * 260) % 120).toFixed(1)} 0)`);
    } };
  };

  // une vraie photo de plat (style2/img), recadrée, avec une étiquette
  DRAW.img = (o) => {
    const el = $(`<div style="position:relative;width:100%;height:100%;background:#fff"><img src="${IMG}${o.img}.png" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(${o.zoom || 1.15})">
      ${o.label ? `<div style="position:absolute;left:18px;bottom:18px;background:rgba(26,20,16,.82);color:#fff;font-weight:800;font-size:${o.labelSize || 34}px;padding:8px 18px;border-radius:16px">${esc(o.label)}</div>` : ""}</div>`);
    const im = el.querySelector("img");
    return { el, upd(lt) { im.style.transform = `scale(${((o.zoom || 1.15) + lt * 0.015).toFixed(4)})`; } };
  };

  // ================================================================ COMPOSANTS
  // une tuile ronde avec une icône (ex. synchronisation entre deux téléphones)
  COMP.icon = (o, sc, layer) => {
    const el = $(`<div class="it" style="${pos(o)}"><div class="tile" style="width:${o.w || 130}px;height:${o.w || 130}px;border-radius:${Math.round((o.w || 130) / 3.4)}px">${ic(o.icon)}</div></div>`);
    el.querySelector("svg").style.width = el.querySelector("svg").style.height = `${Math.round((o.w || 130) * 0.6)}px`;
    const at = R(o.at, sc);
    sfx("pop", at, 0.4);
    return add(el, layer, { at, kind: "pop", upd(lt) { if (o.spin) el.querySelector("svg").style.transform = `rotate(${(eo(lt / 0.8) * 360).toFixed(1)}deg)`; } });
  };
  // gros numéro d'étape (épisode « en 60 secondes »)
  COMP.num = (o, sc, layer) => {
    const el = $(`<div class="it num" style="${pos(o)}">${esc(o.text)}</div>`);
    const at = R(o.at, sc);
    sfx("impact", at, 0.5);
    return add(el, layer, { at, kind: "slam", dur: 0.35 });
  };

  // liste sur fond encre : chaque ligne arrive, puis se fait barrer en orange
  COMP.strikes = (o, sc, layer) => {
    const fs = o.size || 56, rh = o.rowH || 140;
    const el = $(`<div class="it sl" style="${pos(o)}">${o.rows.map((r, i) => `<div class="r" data-i="${i}" style="top:${(o.padY || 50) + i * rh}px;flex-direction:column;align-items:flex-start;gap:4px">
      <span style="font-size:${fs}px">${esc(r.text)}</span><span class="a" style="font-size:${Math.round(fs * 0.66)}px;letter-spacing:-.4px">→ ${esc(r.then)}</span><i class="k"></i></div>`).join("")}</div>`);
    const rows = o.rows.map((r, i) => {
      const n = el.querySelector(`.r[data-i="${i}"]`);
      const a = R(r.at, sc), s = R(r.strike, sc);
      sfx("impact", a, 0.55); sfx("swoosh", s, 0.5);
      return { n, a, s, k: n.querySelector(".k"), main: n.querySelector("span") };
    });
    return add(el, layer, { at: R(o.at, sc), kind: "up", upd(lt, t) {
      rows.forEach((r) => {
        const p = spring((t - r.a) / 0.4);
        r.n.style.opacity = cl((t - r.a) / 0.12); r.n.style.transform = `translateX(${((1 - p) * -60).toFixed(1)}px)`;
        const w = eo((t - r.s) / 0.3);
        r.k.style.width = `${((r.main.offsetWidth + 24) * w).toFixed(1)}px`;
        r.k.style.top = `${(r.main.offsetHeight / 2).toFixed(0)}px`;
        r.main.style.opacity = (1 - 0.45 * w).toFixed(3);
      });
    } });
  };

  // ---------------------------------------------------------------- téléphone du restaurateur (espace restaurateur, noir et or)
  // screen "carte" (liste des plats : modifier un prix, ajouter un plat, rendre un plat indisponible),
  // "signup" (inscription puis carte) ou "order" (fiche de commande : bouton « Encaissé »)
  COMP.admin = (o, sc, layer) => {
    const W = o.w, H = o.h, SW = W - 28, SH = H - 28;
    const el = $(`<div class="it aph" style="${pos(o)}"><div class="scr">
      <div class="top"><div class="m">${ic("cloche")}</div><div><b>BonApp</b> <span>· Espace restaurateur</span></div></div>
      <div class="pg"><span class="pgt">${esc(o.page || "Ma carte")}</span>${o.badge ? `<small>${esc(o.badge)}</small>` : ""}</div>
      <div class="rows"></div><div class="finger"></div></div><div class="island"></div></div>`);
    const scr = el.querySelector(".scr"), rowsEl = el.querySelector(".rows"), fing = el.querySelector(".finger"), pgt = el.querySelector(".pgt");
    const taps = [], ups = [];
    const RH = o.rowH || 104;

    // --- liste des plats
    const rows = (o.rows || []).map((r, i) => {
      const n = $(`<div class="row"><img src="${IMG}${r.img}.png"><div><div class="n">${esc(r.n)}${r.badge ? `<span class="bd">${esc(r.badge)}</span>` : ""}</div><div class="p"><span class="pv">${esc(r.p)}</span><span class="bd off" style="display:none">${esc(r.offLabel || "Épuisé")}</span></div></div><div class="tg"><i></i></div></div>`);
      rowsEl.appendChild(n);
      const at = r.at === undefined ? -1e9 : R(r.at, sc);
      if (at > 0) sfx("pop", at, 0.4);
      return { n, at, i, p: n.querySelector(".pv"), tg: n.querySelector(".tg"), knob: n.querySelector(".tg i"), off: n.querySelector(".bd.off"), base: r.p };
    });
    // un plat ajouté en haut de la liste
    if (o.add) {
      const r = o.add, n = $(`<div class="row" style="box-shadow:inset 0 0 0 3px var(--gold)"><img src="${IMG}${r.img}.png"><div><div class="n">${esc(r.n)}${r.badge ? `<span class="bd">${esc(r.badge)}</span>` : ""}</div><div class="p">${esc(r.p)}</div></div><div class="tg"><i></i></div></div>`);
      rowsEl.appendChild(n);
      const at = R(r.at, sc);
      sfx("success", at + 0.1, 0.6);
      if (r.tap) taps.push({ x: SW - 60, y: 136, t: R(r.tap, sc) }); // bouton « + Ajouter » en haut
      o._add = { n, at };
    }
    if (o.addBtn) { const b = $(`<div style="position:absolute;right:22px;top:128px;background:var(--gold);color:#141414;font-weight:800;font-size:18px;padding:8px 14px;border-radius:12px">+ Ajouter</div>`); scr.appendChild(b); el.querySelector(".pg").style.right = "150px"; }
    ups.push((t) => {
      const addP = o._add ? eo((t - o._add.at) / 0.4) : 0;
      if (o._add) { const p = spring((t - o._add.at) / 0.5); o._add.n.style.top = "0px"; o._add.n.style.opacity = cl((t - o._add.at) / 0.15); o._add.n.style.transform = `scale(${(0.85 + 0.15 * p).toFixed(3)})`; }
      rows.forEach((r) => {
        const p = r.at < 0 ? 1 : spring((t - r.at) / 0.45);
        r.n.style.top = `${(r.i * RH + addP * RH).toFixed(1)}px`;
        r.n.style.opacity = r.at < 0 ? 1 : cl((t - r.at) / 0.15);
        r.n.style.transform = `translateY(${((1 - p) * 40).toFixed(1)}px)`;
      });
    });
    // modifier un prix : toucher le plat -> fiche -> taper le nouveau prix -> Enregistrer
    if (o.edit) {
      const e = o.edit, r = rows[e.row];
      const tap = R(e.tap, sc), ty = R(e.typeAt, sc), save = R(e.save, sc);
      const sh = $(`<div class="sheet"><div class="gr"></div><div class="t">${esc(o.rows[e.row].n)}</div><label>Prix (FCFA)</label><div class="inp"><span class="v"></span><span class="cu"></span><span class="u">FCFA</span></div><div class="btn">Enregistrer</div></div>`);
      const toast = $(`<div class="toast">${ic("check")}<span>${esc(e.toast || "Prix enregistré")}</span></div>`);
      scr.appendChild(sh); scr.appendChild(toast);
      const v = sh.querySelector(".v"), inp = sh.querySelector(".inp"), cu = sh.querySelector(".cu"), btn = sh.querySelector(".btn");
      taps.push({ x: SW / 2, y: 184 + e.row * RH + 46, t: tap }, { x: SW * 0.72, y: SH - 430 + 132, t: ty - 0.15 }, { x: SW / 2, y: SH - 430 + 252, t: save });
      sfx("click", tap, 1); sfx("click", save, 1); sfx("success", save + 0.2, 0.7);
      const from = e.from.replace(/\s*F$/, ""), to = e.to.replace(/\s*F$/, "");
      for (let k = 0; k < 6; k++) sfx("type", ty + k * 0.07, 0.5);
      ups.push((t) => {
        const open = eo((t - tap - 0.12) / 0.35), close = eo((t - save - 0.2) / 0.3);
        sh.style.transform = `translateY(${((1 - open + close) * 110).toFixed(1)}%)`;
        sh.style.visibility = t < tap || close >= 1 ? "hidden" : "visible";
        v.textContent = typed(from, to, ty, t);
        inp.className = "inp" + (t > ty - 0.15 ? " on" : "");
        cu.style.opacity = t > ty - 0.15 && Math.floor(t * 3) % 2 === 0 ? 1 : 0;
        btn.style.transform = Math.abs(t - save) < 0.12 ? "scale(.95)" : "none";
        const done = t >= save + 0.2;
        r.p.textContent = done ? e.to : r.base;
        r.n.style.boxShadow = done && t < save + 1.6 ? `inset 0 0 0 3px var(--gold)` : "none";
        const ts = cl((t - save - 0.25) / 0.2) * (1 - cl((t - save - 1.9) / 0.25));
        toast.style.opacity = ts; toast.style.visibility = ts > 0 ? "visible" : "hidden";
        toast.style.transform = `translateY(${((1 - eo((t - save - 0.25) / 0.3)) * -30).toFixed(1)}px)`;
      });
    }
    // rendre un plat indisponible : l'interrupteur passe à « off »
    if (o.toggle) {
      const g = o.toggle, r = rows[g.row], at = R(g.at, sc);
      taps.push({ x: SW - 42, y: 184 + (g.row + (o.add ? 1 : 0)) * RH + 46, t: at, dyn: true });
      sfx("click", at, 1);
      ups.push((t) => {
        const p = eo((t - at) / 0.25);
        r.knob.style.left = `${(28 - 24 * p).toFixed(1)}px`;
        r.tg.style.background = p > 0.5 ? "#4a4a4a" : "var(--gold)";
        r.n.style.opacity = (1 - 0.45 * p).toFixed(3);
        r.off.style.display = p > 0.5 ? "inline-block" : "none";
      });
    }
    // inscription : les champs se remplissent, on touche « Créer mon espace », puis la carte s'affiche
    if (o.signup) {
      const s = o.signup, done = R(s.tap, sc);
      const lay = $(`<div style="position:absolute;inset:0;background:#141414;z-index:4"><div class="top"><div class="m">${ic("cloche")}</div><div><b>BonApp</b> <span>· Inscription</span></div></div>
        <div class="pg"><span>Crée ton restaurant</span></div></div>`);
      const flds = s.fields.map((f, i) => {
        const d = $(`<div class="fld" style="top:${196 + i * 104}px"><label>${esc(f.label)}</label><div class="inp"><span class="v"></span><span class="cu"></span></div></div>`);
        lay.appendChild(d);
        const at = R(f.at, sc);
        for (let k = 0; k < Math.min(8, f.value.length); k++) sfx("type", at + k * 0.05, 0.4);
        return { d, at, value: f.value, v: d.querySelector(".v"), inp: d.querySelector(".inp"), cu: d.querySelector(".cu") };
      });
      const btn = $(`<div class="btn" style="position:absolute;left:22px;right:22px;top:${196 + s.fields.length * 104 + 24}px;margin:0">${esc(s.button || "Créer mon espace")}</div>`);
      lay.appendChild(btn); scr.appendChild(lay);
      taps.push({ x: SW / 2, y: 196 + s.fields.length * 104 + 24 + 33, t: done });
      sfx("click", done, 1); sfx("success", done + 0.2, 0.6);
      ups.push((t) => {
        flds.forEach((f, i) => {
          const n = Math.max(0, Math.floor((t - f.at) / 0.045));
          f.v.textContent = f.value.slice(0, n);
          const active = t >= f.at && (i + 1 >= flds.length ? t < done : t < flds[i + 1].at);
          f.inp.className = "inp" + (active ? " on" : "");
          f.cu.style.opacity = active && Math.floor(t * 3) % 2 === 0 ? 1 : 0;
        });
        btn.style.transform = Math.abs(t - done) < 0.12 ? "scale(.95)" : "none";
        const out = eo((t - done - 0.2) / 0.35);
        lay.style.transform = `translateX(${(-out * 100).toFixed(1)}%)`;
        lay.style.visibility = out >= 1 ? "hidden" : "visible";
      });
    }
    // fiche de commande : statut « En attente » -> le serveur touche « Encaissé » -> « Payé »
    if (o.order) {
      const d = o.order, pay = R(d.payAt, sc);
      const card = $(`<div class="ocard"><div class="id">${esc(d.id)}</div><div class="wh">${esc(d.where)}</div>
        ${d.items.map((x) => `<div class="li"><span>${esc(x[0])}</span><span>${esc(x[1])}</span></div>`).join("")}
        <div class="tot"><span>Total</span><span>${esc(d.total)}</span></div>
        <div class="pay"><span>Paiement</span><span class="ps">En attente</span></div>
        <div class="btn">Encaissé</div></div>`);
      scr.appendChild(card);
      const ps = card.querySelector(".ps"), btn = card.querySelector(".btn");
      taps.push({ x: SW / 2, y: 190 + 20 + 34 + d.items.length * 36 + 60 + 50 + 22 + 33, t: pay });
      sfx("click", pay, 1); sfx("cash", pay + 0.15, 0.6);
      ups.push((t) => {
        const ok = t >= pay + 0.1;
        ps.textContent = ok ? "✓ Payé" : "En attente"; ps.className = "ps" + (ok ? " ok" : "");
        ps.style.transform = ok && t < pay + 0.6 ? `scale(${(0.8 + 0.2 * spring((t - pay - 0.1) / 0.4)).toFixed(3)})` : "none";
        btn.textContent = ok ? "✓ Encaissé" : "Encaissé"; btn.className = "btn" + (ok ? " done" : "");
        btn.style.transform = Math.abs(t - pay) < 0.12 ? "scale(.95)" : "none";
      });
    }
    if (o.pageAt) { const [a, txt] = o.pageAt; const ta = R(a, sc); ups.push((t) => { pgt.textContent = t >= ta ? txt : (o.page || "Ma carte"); }); }
    const fp = fingerAt(taps, SW, SH);
    return add(el, layer, { at: R(o.at, sc), kind: o.kind || "up", dur: 0.6, upd(lt, t) { ups.forEach((u) => u(t)); moveFinger(fing, fp(t)); } });
  };

  // ---------------------------------------------------------------- tableau de bord (espace restaurateur)
  COMP.dash = (o, sc, layer) => {
    const W = o.w, n = (o.kpis || []).length, inner = W - 28 - 52, gap = 18, kw = n ? (inner - gap * (n - 1)) / n : 0;
    const el = $(`<div class="it dash" style="${pos(o)}"><div class="scr"><div class="top"><div class="m">${ic("cloche")}</div><div><b>BonApp</b> <span>· Espace restaurateur</span></div><div class="demo">${esc(o.demo || "Exemple de démo")}</div></div>
      <div class="h">${esc(o.title || "Tableau de bord")}<small>${esc(o.tag || "Aujourd'hui")}</small></div></div></div>`);
    const scr = el.querySelector(".scr");
    const ks = (o.kpis || []).map((k, i) => {
      const d = $(`<div class="kp ${k.gold ? "gold" : ""}" style="left:${26 + i * (kw + gap)}px;width:${kw}px${o.kpiTop ? `;top:${o.kpiTop}px` : ""}"><div class="l">${esc(k.label)}</div><div class="v"><span class="n">0</span><small>${esc(k.unit || "")}</small></div></div>`);
      scr.appendChild(d);
      const a = R(k.at, sc), b = k.to ? wordEnd(k.to, sc) : a + 1.2;
      for (let x = a; x < b; x += 0.12) sfx("tick", x, 0.35);
      return { d, a, b, v: k.value, num: d.querySelector(".n") };
    });
    const bars = [];
    if (o.bars) {
      const top = o.bars.top || 330;
      const bh = $(`<div class="bh" style="top:${top}px">${esc(o.bars.title || "Plats les plus vendus")}</div>`); scr.appendChild(bh);
      const max = Math.max(...o.bars.rows.map((r) => r.v));
      o.bars.rows.forEach((r, i) => {
        const d = $(`<div class="br" style="top:${top + 50 + i * 76}px"><div class="rk">${i + 1}</div><div class="nm">${esc(r.n)}</div><div class="tr"><i></i></div><div class="ct">${r.v}</div></div>`);
        scr.appendChild(d);
        const a = R(r.at, sc);
        sfx("pop", a, 0.35);
        bars.push({ d, a, f: r.v / max, i: d.querySelector(".tr i"), ct: d.querySelector(".ct"), v: r.v });
      });
      bars.bh = bh; bars.at = R(o.bars.at || o.bars.rows[0].at, sc);
    }
    return add(el, layer, { at: R(o.at, sc), kind: "up", dur: 0.6, upd(lt, t) {
      ks.forEach((k) => {
        const p = eio((t - k.a) / (k.b - k.a));
        k.num.textContent = money(k.v * p);
        k.num.parentNode.style.filter = p > 0 && p < 1 ? "blur(1px)" : "none";
        k.d.style.opacity = (0.35 + 0.65 * cl((t - k.a + 0.2) / 0.2)).toFixed(3);
      });
      if (bars.length) {
        bars.bh.style.opacity = cl((t - bars.at + 0.2) / 0.2);
        bars.forEach((b) => { const p = eo((t - b.a) / 0.6);
          b.d.style.opacity = cl((t - b.a + 0.1) / 0.15); b.i.style.width = `${(b.f * p * 100).toFixed(1)}%`; b.ct.textContent = Math.round(b.v * p); });
      }
    } });
  };

  // ---------------------------------------------------------------- téléphone client : carte (mise à jour en direct), commande complète, suivi
  const dishRow = (d, id) => `<div class="itm" ${id ? `id="${id}"` : ""}><img src="${IMG}${d.img}.png"><div><div class="n">${esc(d.n)}</div><div class="p">${esc(d.p)}</div></div><div class="add">+ Ajouter</div></div>`;
  function menuHtml(o) {
    return `<div class="menu"><div class="hd"><span class="tb">${esc(o.table || "Table 5")}</span><div class="bv">Bienvenue chez</div><div class="nm">${esc(o.resto || "Maquis Chez Awa")}</div><img src="${IMG}${o.hero || "plat"}.png"></div>
      <div class="tabs"><span class="on">Plats</span><span>Grillades</span><span>Boissons</span></div>
      ${o.dishes.map((d, i) => dishRow(d, "d" + i)).join("")}`;
  }
  COMP.cmenu = (o, sc, layer) => {
    const el = $(`<div class="it cph${o.w < 470 ? " nar" : ""}" style="${pos(o)}"><div class="scr">${menuHtml(o)}</div></div><div class="island"></div></div>`);
    let U = null;
    if (o.update) {
      const u = o.update, row = el.querySelector("#d" + u.row);
      const toast = $(`<div class="upd">${ic("refresh")}<span>${esc(u.toast || "Carte mise à jour")}</span></div>`);
      el.querySelector(".scr").appendChild(toast);
      U = { at: R(u.at, sc), row, p: row.querySelector(".p"), toast, from: o.dishes[u.row].p, to: u.to };
      sfx("pop", U.at, 0.6);
    }
    return add(el, layer, { at: R(o.at, sc), kind: o.kind || "up", dur: 0.6, upd(lt, t) {
      if (!U) return;
      const on = t >= U.at;
      U.p.innerHTML = on ? `<span class="old">${esc(U.from)}</span>${esc(U.to)}` : esc(U.from);
      const q = t - U.at;
      U.row.style.boxShadow = q > 0 && q < 1.6 ? `0 0 0 ${(5 * Math.sin(Math.PI * cl(q / 1.6))).toFixed(1)}px rgba(31,77,58,.55), 0 6px 14px rgba(40,30,20,.07)` : "";
      const ts = cl(q / 0.2) * (1 - cl((q - 1.8) / 0.25));
      U.toast.style.opacity = ts; U.toast.style.visibility = ts > 0 ? "visible" : "hidden";
      U.toast.style.transform = `translateY(${((1 - eo(q / 0.3)) * -30).toFixed(1)}px)`;
    } });
  };

  // commande complète : scan -> carte -> ajouter -> panier -> sur place / à emporter / livraison -> valider
  COMP.order = (o, sc, layer) => {
    const W = o.w, H = o.h, SW = W - 28, SH = H - 28;
    const el = $(`<div class="it cph${o.w < 470 ? " nar" : ""}" style="${pos(o)}"><div class="scr">
      <div class="cam"><div class="tbl"></div><div class="qrst">${qrSvg()}<div class="qrl">${esc(o.table || "Table 5")}</div><div class="qrb">Scanne pour commander</div></div>
        <div class="fr"><i style="left:0;top:0;border-right:0;border-bottom:0;border-radius:16px 0 0 0"></i><i style="right:0;top:0;border-left:0;border-bottom:0;border-radius:0 16px 0 0"></i><i style="left:0;bottom:0;border-right:0;border-top:0;border-radius:0 0 0 16px"></i><i style="right:0;bottom:0;border-left:0;border-top:0;border-radius:0 0 16px 0"></i></div>
        <div class="laser"></div><div class="ok">✓ QR code détecté</div></div>
      ${menuHtml(o)}<div class="bar"><span>Panier · 1 plat</span><span>${esc(o.dishes[0].p)}</span></div></div>
      <div class="msheet"><div class="gr"></div><div class="t">Ton panier</div><div class="ci"><span>${esc(o.dishes[0].n)} ×1</span><span>${esc(o.dishes[0].p)}</span></div>
        <div style="font-weight:800;font-size:20px;margin-top:20px">Comment veux-tu ta commande ?</div>
        ${o.modes.map((m, i) => `<div class="opt" data-i="${i}"><i></i>${esc(m.text)}</div>`).join("")}
        <div class="vbtn">Valider ma commande</div></div>
      <div class="sent">${ic("check")}<b>Commande envoyée<br>en cuisine</b></div><div class="finger"></div></div><div class="island"></div></div>`);
    const cam = el.querySelector(".cam"), laser = el.querySelector(".laser"), ok = el.querySelector(".ok"), fr = el.querySelector(".fr");
    const menu = el.querySelector(".menu"), add0 = el.querySelector("#d0 .add"), bar = el.querySelector(".bar"), sheet = el.querySelector(".msheet");
    const opts = [...el.querySelectorAll(".opt")], sent = el.querySelector(".sent"), fing = el.querySelector(".finger"), vbtn = el.querySelector(".vbtn");
    const scan = R(o.scanAt, sc), okAt = scan + 0.8, mAt = R(o.menuAt, sc), tap = R(o.tapAt, sc), cart = R(o.cartAt, sc), val = R(o.validAt, sc);
    const mts = o.modes.map((m) => R(m.at, sc)), pick = o.pick || 0, pickAt = R(o.pickAt, sc);
    sfx("pop", okAt, 0.5); sfx("swoosh", mAt - 0.05, 0.6); sfx("click", tap, 1); sfx("click", cart, 1); sfx("click", pickAt, 0.9); sfx("click", val, 1); sfx("success", val + 0.18, 0.7);
    mts.forEach((x) => sfx("tick", x, 0.6));
    const optY = (i) => SH - 520 + 26 + 34 + 34 + 50 + i * 74 + 31;
    const fp = fingerAt([{ x: SW - 70, y: 300 + 18 + 47 + 12, t: tap }, { x: SW / 2, y: SH - 55, t: cart }, { x: SW / 2, y: optY(pick), t: pickAt }, { x: SW / 2, y: SH - 57, t: val }], SW, SH);
    return add(el, layer, { at: R(o.at, sc), kind: "up", dur: 0.6, upd(lt, t) {
      const lp = cl((t - scan) / 0.8);
      laser.style.top = `${(196 + lp * 255).toFixed(1)}px`; laser.style.opacity = lp > 0 && lp < 1 ? 1 : 0;
      ok.style.opacity = cl((t - okAt) / 0.15); ok.style.transform = `translateX(-50%) scale(${(0.8 + 0.2 * spring((t - okAt) / 0.4)).toFixed(3)})`;
      fr.querySelectorAll("i").forEach((i) => (i.style.borderColor = t > okAt ? "#4CFF9A" : "#fff"));
      const mp = eo((t - mAt) / 0.45);
      menu.style.transform = `translateY(${((1 - mp) * 105).toFixed(2)}%)`; menu.style.visibility = t < mAt ? "hidden" : "visible";
      cam.style.visibility = mp >= 1 ? "hidden" : "visible";
      const added = t >= tap;
      add0.textContent = added ? "✓ Ajouté" : "+ Ajouter"; add0.className = "add" + (added ? " done" : "");
      const bp = spring((t - tap - 0.1) / 0.45);
      bar.style.transform = `translateY(${((1 - bp) * 140).toFixed(1)}px)`;
      const so = eo((t - cart - 0.1) / 0.35);
      sheet.style.transform = `translateY(${((1 - so) * 105).toFixed(1)}%)`; sheet.style.visibility = t < cart ? "hidden" : "visible";
      opts.forEach((op, i) => {
        const hi = t >= mts[i] && t < mts[i] + 0.7 && t < pickAt;
        op.className = "opt" + (t >= pickAt && i === pick ? " on" : hi ? " hi" : "");
        op.style.transform = hi ? `scale(${(1 + 0.03 * Math.sin(Math.PI * cl((t - mts[i]) / 0.4))).toFixed(3)})` : "none";
      });
      vbtn.style.filter = Math.abs(t - val) < 0.12 ? "brightness(1.25)" : "none";
      moveFinger(fing, fp(t));
      const sp = cl((t - val - 0.15) / 0.25);
      sent.style.opacity = sp; sent.style.visibility = sp > 0 ? "visible" : "hidden";
      sent.querySelector("svg").style.transform = `scale(${spring((t - val - 0.15) / 0.5).toFixed(3)})`;
    } });
  };

  // page de suivi du client : Reçue -> En préparation -> Prête (en direct)
  COMP.track = (o, sc, layer) => {
    const el = $(`<div class="it cph${o.w < 470 ? " nar" : ""}" style="${pos(o)}"><div class="scr"><div class="trk"><div class="hd"><div class="a">Suivi de ta commande</div><div class="b">${esc(o.id || "CMD-0042")} · ${esc(o.where || "Table 5")}</div><span class="lv">● En direct</span></div>
      <div class="bar2" style="top:${o.stepTop || 270}px;height:${(o.steps.length - 1) * (o.stepH || 110)}px"><i></i></div>
      ${o.steps.map((s, i) => `<div class="stp" style="top:${(o.stepTop || 270) - 40 + i * (o.stepH || 110)}px"><div class="d">✓</div><div class="x">${esc(s.text)}<small>${esc(s.sub || "")}</small></div></div>`).join("")}</div></div><div class="island"></div></div>`);
    const st = [...el.querySelectorAll(".stp")].map((n, i) => ({ d: n.querySelector(".d"), x: n.querySelector(".x"), at: R(o.steps[i].at, sc) }));
    const fill = el.querySelector(".bar2 i"), lv = el.querySelector(".lv");
    st.forEach((s) => { if (s.at > 0) sfx("pop", s.at, 0.45); });
    return add(el, layer, { at: R(o.at, sc), kind: o.kind || "pop", dur: 0.5, upd(lt, t) {
      let k = -1;
      st.forEach((s, i) => { const on = t >= s.at; if (on) k = i;
        s.d.className = "d" + (on ? " on" : ""); s.x.className = "x" + (on ? " on" : "");
        s.d.style.transform = on && t < s.at + 0.5 ? `scale(${(0.7 + 0.3 * spring((t - s.at) / 0.4)).toFixed(3)})` : "none"; });
      let f = 0;
      for (let i = 1; i < st.length; i++) f += eo((t - st[i].at) / 0.4);
      fill.style.height = `${((f / (st.length - 1)) * 100).toFixed(1)}%`;
      lv.style.opacity = (0.6 + 0.4 * Math.abs(Math.sin(t * 3))).toFixed(2);
    } });
  };
});
