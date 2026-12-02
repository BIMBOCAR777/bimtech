/* BonApp — vidéo motion design. Timeline GSAP pilotée par les timings de la voix off (timings.js). */
(function () {
  const T = window.TIMINGS;
  const LN = {}; T.lines.forEach(l => (LN[l.id] = l));
  const L = id => LN[id];
  const W = (id, p) => {
    const w = LN[id].words.find(w => w.w.toLowerCase().startsWith(p.toLowerCase()));
    if (!w) throw new Error('mot introuvable ' + id + ' ' + p);
    return w.t0;
  };
  const SC = {}; T.scenes.forEach(s => (SC[s.scene] = s));
  const DUR = T.duration;
  const CUES = [];
  const cue = (t, type, gain = 1) => CUES.push({ t: Math.max(0, +t.toFixed(3)), type, gain });
  const UPD = [];
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  let seed = 12345;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = (a, b) => a + rnd() * (b - a);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  function splitChars(el) {
    const txt = el.textContent; el.textContent = '';
    for (const c of txt) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c === ' ' ? ' ' : c; el.appendChild(s); }
    return Array.from(el.children);
  }
  function qrSVG(seedQ) {
    const n = 25; let r = seedQ;
    const rr = () => (r = (r * 48271) % 2147483647) / 2147483647;
    let s = `<svg viewBox="0 0 ${n} ${n}" width="100%" height="100%" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/>`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && rr() > 0.5) s += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="#1C0F08"/>`;
    }
    const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#1C0F08"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#1C0F08"/>`;
    return s + f(0, 0) + f(n - 7, 0) + f(0, n - 7) + '</svg>';
  }

  function build() {
    // ---------- mesures (avant toute transformation) ----------
    const stageR = $('#stage').getBoundingClientRect();
    const center = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 - stageR.left, y: r.top + r.height / 2 - stageR.top }; };
    const pAdd1 = center($('#add1')), pAdd2 = center($('#add2')), pBtn = center($('#cartBtn'));

    $('#qr1').innerHTML = qrSVG(777); $('#qr2').innerHTML = qrSVG(777);
    const debChars = splitChars($('#deborde'));
    const wm2 = [...splitChars($('#logo2 .w-bon')), ...splitChars($('#logo2 .w-app'))];
    const wm8 = [...splitChars($('#logo8 .w-bon')), ...splitChars($('#logo8 .w-app'))];

    gsap.set('.kicker,.mali-pill,.offpill,.synced', { xPercent: -50 });
    const tl = gsap.timeline({ paused: true });
    const cam = '#cam';

    function shake(target, t, dur = 0.35, amp = 14) {
      const n = Math.max(3, Math.round(dur / 0.04));
      const sub = gsap.timeline();
      for (let i = 0; i < n; i++) { const k = 1 - i / n; sub.to(target, { x: R(-amp, amp) * k, y: R(-amp, amp) * k, rotation: R(-0.7, 0.7) * k, duration: dur / n, ease: 'none' }); }
      sub.to(target, { x: 0, y: 0, rotation: 0, duration: 0.04, ease: 'none' });
      tl.add(sub, t);
    }
    const show = (n, t) => tl.set('#s' + n, { visibility: 'visible' }, t);
    const hide = (n, t) => tl.set('#s' + n, { visibility: 'hidden' }, t);
    function reveal(n, t, from, to, dur = 0.55, ease = 'power3.inOut') {
      show(n, t);
      tl.fromTo('#s' + n, { clipPath: from }, { clipPath: to, duration: dur, ease }, t);
      tl.set('#s' + n, { clipPath: 'none' }, t + dur + 0.01);
      hide(n - 1, t + dur + 0.02);
      cue(t - 0.06, 'whoosh', 0.9);
    }
    const kicker = (sel, t) => tl.fromTo(sel, { y: -70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.8)' }, t);

    // =================== SCÈNE 1 : le problème ===================
    show(1, 0);
    const tw = $('#tickets');
    const items = [['TABLE 4', '2× Riz gras', '1× Bissap'], ['TABLE 9', '1× Yassa', '2× Tô'], ['LIVRAISON', '3× Riz gras', '1× Dégué'], ['TABLE 2', '1× Attiéké', '1× Gingembre'], ['TABLE 6', '2× Yassa', '2× Bissap'], ['TABLE 1', '1× Tô gombo', '1× Eau'], ['LIVRAISON', '2× Poulet', '1× Riz'], ['TABLE 8', '4× Brochettes', '2× Bissap'], ['TABLE 5', '1× Riz gras', '1× Dégué'], ['TABLE 3', '2× Attiéké', '1× Bissap']];
    const pos = [[-50, 110], [880, 80], [400, 20], [-70, 640], [910, 600], [40, 1330], [860, 1290], [430, 1480], [-40, 1680], [840, 1700]];
    items.forEach((it, i) => {
      const d = document.createElement('div'); d.className = 'ticket';
      d.innerHTML = `<h4>${it[0]}</h4><p>${it[1]}</p><i></i><p>${it[2]}</p><i></i><i style="width:${(R(40, 85)) | 0}%"></i>`;
      tw.appendChild(d);
      const [x, y] = pos[i], r = R(-28, 28), t0 = 0.04 + i * 0.11;
      tl.fromTo(d, { x: x + R(-120, 120), y: -420 - R(0, 300), rotation: r + R(-120, 120) }, { x, y, rotation: r, duration: 0.75, ease: 'power3.out' }, t0);
      tl.to(d, { y: y + R(-18, 18), x: x + R(-14, 14), rotation: r + R(-6, 6), duration: 1.2, ease: 'sine.inOut' }, t0 + 0.75);
      tl.to(d, { y: 2300, x: x + R(-200, 200), rotation: r + R(-160, 160), duration: 1.1, ease: 'power2.in' }, 2.05 + i * 0.09);
    });
    cue(0.02, 'whoosh', 0.55); cue(0.5, 'whoosh', 0.45); cue(1.0, 'whoosh', 0.4);
    tl.fromTo('.s1-head .kick', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }, L('l1').start - 0.05);
    const tDeb = W('l1', 'débordé');
    tl.fromTo(debChars, { y: -300, opacity: 0, rotation: () => R(-35, 35) }, { y: 0, opacity: 1, rotation: 0, duration: 0.45, ease: 'back.out(2.2)', stagger: 0.035 }, tDeb - 0.15);
    cue(tDeb + 0.12, 'hit', 0.9); shake(cam, tDeb + 0.15, 0.3, 12);
    [['#pc1', 'l2', -1], ['#pc2', 'l3', 1], ['#pc3', 'l4', -1]].forEach(([sel, id, dir]) => {
      const t = L(id).start - 0.08;
      tl.fromTo(sel, { x: dir * 1150, opacity: 1, rotation: dir * 10 }, { x: 0, rotation: 0, duration: 0.42, ease: 'back.out(1.5)' }, t);
      tl.fromTo(sel + ' .pic', { scale: 0.4, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(3)' }, t + 0.18);
      cue(t - 0.3, 'swish', 0.4); cue(t + 0.28, 'thud', 0.4);
    });
    shake(cam, L('l3').start + 0.25, 0.35, 10);
    for (let k = 0; k < 6; k++) tl.fromTo('#s1 .alarm', { opacity: 0.85 }, { opacity: 0.15, duration: 0.42, ease: 'power2.out', immediateRender: false }, L('l3').start + 0.2 + k * 0.45);
    tl.to('#hMin', { rotation: 1080, svgOrigin: '12 12', duration: 1.4, ease: 'power1.in' }, L('l4').start);
    tl.to('#hHour', { rotation: 180, svgOrigin: '12 12', duration: 1.4, ease: 'power1.in' }, L('l4').start);
    tl.fromTo('#wait', { scale: 0, rotation: -30 }, { scale: 1, rotation: 6, duration: 0.4, ease: 'back.out(3)' }, W('l4', 'attendent'));
    cue(W('l4', 'attendent'), 'pop', 0.6);
    cue(L('l4').start + 0.1, 'clock', 0.18);
    shake(cam, L('l4').end - 0.2, 0.5, 9);
    // STOP
    const tStop = L('l5a').start;
    tl.set('#tickets,.s1-head,.pcard,#s1 .alarm', { filter: 'grayscale(1) brightness(.4)' }, tStop);
    tl.fromTo('#flash', { opacity: 0.9 }, { opacity: 0, duration: 0.28, ease: 'power2.out', immediateRender: false }, tStop);
    tl.fromTo('#stop', { scale: 2.8, rotation: -34, opacity: 0 }, { scale: 1, rotation: -8, opacity: 1, duration: 0.2, ease: 'power4.out' }, tStop - 0.04);
    tl.to('#stop', { scale: 1.08, duration: 0.7, ease: 'none' }, tStop + 0.2);
    tl.fromTo('#stopRing', { scale: 0.85, opacity: 1 }, { scale: 2, opacity: 0, duration: 0.55, ease: 'power2.out', immediateRender: false }, tStop + 0.06);
    shake(cam, tStop + 0.05, 0.32, 24);
    cue(tStop, 'impact', 1); cue(tStop, 'music_stop', 1);

    // =================== SCÈNE 2 : révélation ===================
    const tDrop = L('l5b').start;
    show(2, tDrop - 0.27);
    tl.fromTo('#s2', { clipPath: 'circle(0% at 50% 47%)' }, { clipPath: 'circle(76% at 50% 47%)', duration: 0.27, ease: 'power2.in' }, tDrop - 0.27);
    tl.set('#s2', { clipPath: 'none' }, tDrop + 0.01);
    hide(1, tDrop + 0.02);
    cue(tDrop - 0.62, 'riser', 0.75); cue(tDrop, 'drop_sub', 0.6); cue(tDrop, 'music_drop', 1);
    tl.fromTo('#flash', { opacity: 0.55 }, { opacity: 0, duration: 0.3, immediateRender: false }, tDrop);
    shake(cam, tDrop + 0.02, 0.3, 14);
    tl.fromTo('.rays', { opacity: 0, scale: 0.5, rotation: 0 }, { opacity: 1, scale: 1, rotation: 24, duration: 1.1, ease: 'power3.out' }, tDrop);
    tl.to('.rays', { rotation: 70, duration: SC[3].start - tDrop - 1.1 + 0.6, ease: 'none' }, tDrop + 1.1);
    tl.fromTo('#logo2 .appicon', { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2.4)' }, tDrop);
    const tBA = W('l5b', 'bonapp');
    tl.fromTo(wm2, { y: 190, opacity: 0, rotation: () => R(-12, 12) }, { y: 0, opacity: 1, rotation: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.045 }, tBA - 0.12);
    cue(tBA + 0.4, 'sparkle', 0.6);
    tl.to('#logo2 .appicon', { y: -14, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: 1 }, tDrop + 0.7);
    tl.fromTo('.tag2 .tl span', { yPercent: 115 }, { yPercent: 0, duration: 0.5, ease: 'power4.out', stagger: 0.16 }, L('l6').start - 0.05);
    const tMali = W('l6', 'pensée');
    tl.fromTo('#mali', { scale: 0.2, opacity: 0, rotation: -8 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.2)' }, tMali - 0.08);
    tl.fromTo('#mali .flag b', { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: 'back.out(2)', stagger: 0.07 }, tMali + 0.08);
    cue(tMali - 0.05, 'pop', 0.8);

    // =================== SCÈNE 3 : commande ===================
    const s3 = SC[3].start;
    reveal(3, s3, 'circle(0% at 50% 100%)', 'circle(135% at 50% 100%)');
    kicker('#s3 .kicker', s3 + 0.2);
    tl.fromTo('#tent', { y: 360, opacity: 0, rotation: -16 }, { y: 0, opacity: 1, rotation: -5, duration: 0.65, ease: 'back.out(1.4)' }, s3 + 0.15);
    tl.fromTo('#phone3', { y: 620, opacity: 0, rotation: 9 }, { y: 0, opacity: 1, rotation: 0, duration: 0.75, ease: 'power4.out' }, s3 + 0.25);
    tl.fromTo('#scan', { top: 345 }, { top: 625, duration: 0.36, ease: 'sine.inOut', yoyo: true, repeat: 1 }, L('l7').start + 0.25);
    const tScan = W('l7', 'code') + 0.05;
    tl.to('#cam3 .brk i', { borderColor: '#1FBF5B', duration: 0.05 }, tScan);
    tl.fromTo('#cam3 .brk', { scale: 1 }, { scale: 0.9, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, tScan);
    cue(tScan, 'beep', 0.8);
    const tMenu = tScan + 0.3;
    tl.to('#cam3', { opacity: 0, scale: 1.15, duration: 0.3, ease: 'power2.in' }, tMenu);
    tl.fromTo('#menu3', { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'power4.out' }, tMenu);
    tl.fromTo('#menu3 .mitem', { x: 90, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.6)', stagger: 0.06 }, tMenu + 0.12);
    tl.fromTo('#cart3', { yPercent: 160 }, { yPercent: 160, duration: 0.01 }, tMenu);
    cue(tMenu, 'swish', 0.5);
    // doigt
    const fStart = { x: pAdd1.x + 120, y: pAdd1.y + 360 };
    const tap1 = W('l8', 'commandent') + 0.15, tap2 = tap1 + 0.5, tap3 = tap2 + 0.48;
    tl.fromTo('#finger', { x: fStart.x, y: fStart.y, opacity: 0, scale: 1.2 }, { x: pAdd1.x, y: pAdd1.y, opacity: 1, scale: 1, duration: 0.3, ease: 'power3.out' }, tap1 - 0.3);
    const tap = (t, p, sel) => {
      tl.to('#finger', { scale: 0.78, duration: 0.07, yoyo: true, repeat: 1, ease: 'power2.out' }, t);
      tl.fromTo('#ripple', { x: p.x, y: p.y, scale: 0.6, opacity: 1 }, { scale: 2.2, opacity: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, t + 0.03);
      if (sel) tl.fromTo(sel, { scale: 1 }, { scale: 0.86, duration: 0.07, yoyo: true, repeat: 1 }, t);
      cue(t, 'tap', 0.9);
    };
    tap(tap1, pAdd1, '#add1');
    tl.fromTo('#add1 em', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(3)' }, tap1 + 0.06);
    tl.to('#cart3', { yPercent: 0, duration: 0.45, ease: 'back.out(1.4)' }, tap1 + 0.1);
    tl.to('#finger', { x: pAdd2.x, y: pAdd2.y, duration: 0.3, ease: 'power3.inOut' }, tap2 - 0.32);
    tap(tap2, pAdd2, '#add2');
    tl.fromTo('#add2 em', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(3)' }, tap2 + 0.06);
    tl.fromTo('#cartTxt', { scale: 1 }, { scale: 1.12, duration: 0.1, yoyo: true, repeat: 1 }, tap2 + 0.06);
    UPD.push(t => { $('#cartTxt').textContent = t >= tap2 + 0.06 ? '2 articles · 6 000 F' : '1 article · 2 500 F'; });
    tl.to('#finger', { x: pBtn.x, y: pBtn.y, duration: 0.3, ease: 'power3.inOut' }, tap3 - 0.32);
    tap(tap3, pBtn, '#cartBtn');
    const tSent = tap3 + 0.14;
    tl.to('#finger', { opacity: 0, scale: 1.3, duration: 0.25 }, tSent);
    tl.fromTo('#sent3', { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power3.out' }, tSent);
    tl.fromTo('#sent3 .okc', { scale: 0 }, { scale: 1, duration: 0.45, ease: 'back.out(2.6)' }, tSent + 0.05);
    tl.to('#okpath', { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' }, tSent + 0.18);
    cue(tSent + 0.05, 'success', 0.9);
    const tTab = W('l8', 'à'), tLiv = W('l8', 'livraison');
    tl.fromTo('#pTable', { x: -520, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.5)' }, tTab - 0.08);
    tl.fromTo('#pLivr', { x: -520, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.5)' }, tLiv - 0.08);
    cue(tTab - 0.05, 'pop', 0.7); cue(tLiv - 0.05, 'pop', 0.7);

    // =================== SCÈNE 4 : cuisine ===================
    const s4 = SC[4].start;
    reveal(4, s4, 'inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)', 0.5);
    kicker('#s4 .kicker', s4 + 0.2);
    tl.fromTo('#kds', { y: 160, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.65, ease: 'power4.out' }, s4 + 0.15);
    const slots = [26, 342, 658];
    gsap.set('#tkA', { x: slots[0] }); gsap.set('#tkB', { x: slots[1] }); gsap.set('#tkC', { x: slots[2] });
    tl.fromTo(['#tkA', '#tkB', '#tkC'], { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.4)', stagger: 0.07 }, s4 + 0.35);
    tl.fromTo('#tkN', { x: slots[0], y: -760 }, { x: slots[0], y: -760, duration: 0.01 }, s4);
    for (let k = 0; k < 6; k++) tl.fromTo('#liveDot', { opacity: 1, scale: 1 }, { opacity: 0.2, scale: 0.7, duration: 0.45, ease: 'sine.inOut', immediateRender: false }, s4 + 0.5 + k * 0.7);
    const tArr = W('l9', 'arrive') - 0.15;
    tl.to('#tkC', { x: 1020, duration: 0.45, ease: 'power3.in' }, tArr);
    tl.to('#tkB', { x: slots[2], duration: 0.5, ease: 'power3.inOut' }, tArr + 0.05);
    tl.to('#tkA', { x: slots[1], duration: 0.5, ease: 'power3.inOut' }, tArr + 0.1);
    tl.to('#tkN', { y: 0, duration: 0.55, ease: 'back.out(1.3)' }, tArr + 0.25);
    cue(tArr, 'swish', 0.6); cue(tArr + 0.5, 'notif', 0.9);
    UPD.push(t => { const s = Math.max(0, Math.floor((t - (tArr + 0.6)) * 1)); $('#tkTime').textContent = '00:' + String(s).padStart(2, '0'); });
    const tRT = W('l9', 'temps') - 0.12;
    tl.fromTo('#rt', { y: 90, opacity: 0, scale: 0.85 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.8)' }, tRT);
    cue(tRT, 'pop', 0.6);
    const tBell = W('l9', 'alerte');
    const bw = gsap.timeline();
    [24, -22, 18, -14, 10, -6, 0].forEach(a => bw.to('#bellSvg', { rotation: a, duration: 0.07, ease: 'sine.inOut' }));
    tl.add(bw, tBell);
    tl.fromTo('#bell', { scale: 1 }, { scale: 1.3, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, tBell);
    tl.fromTo('#ring1', { scale: 1, opacity: 0.9 }, { scale: 2.8, opacity: 0, duration: 0.75, ease: 'power2.out', immediateRender: false }, tBell);
    tl.fromTo('#ring2', { scale: 1, opacity: 0.9 }, { scale: 2.8, opacity: 0, duration: 0.75, ease: 'power2.out', immediateRender: false }, tBell + 0.22);
    tl.fromTo('#tkN', { boxShadow: '0 0 0 0px rgba(255,90,31,0)' }, { boxShadow: '0 0 0 14px rgba(255,90,31,.45)', duration: 0.18, yoyo: true, repeat: 3, ease: 'sine.inOut' }, tBell);
    cue(tBell, 'ding', 1);
    const tPap = L('l10').start - 0.12;
    tl.to('#rt', { y: -50, opacity: 0, duration: 0.25, ease: 'power2.in' }, tPap - 0.05);
    tl.fromTo('#paper', { y: -260, opacity: 0, rotation: -24 }, { y: 0, opacity: 1, rotation: -6, duration: 0.42, ease: 'back.out(1.6)' }, tPap);
    cue(tPap, 'paper', 0.7);
    const tX = W('l10', 'papiers') + 0.02;
    tl.fromTo('#xmark', { scale: 2.6, opacity: 0, rotation: -20 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.18, ease: 'power4.out' }, tX);
    cue(tX, 'hit', 0.9); shake(cam, tX + 0.03, 0.25, 12);
    tl.to('#paper', { scale: 0, rotation: 260, y: -120, duration: 0.38, ease: 'back.in(1.6)' }, W('l10', 'perdus') + 0.12);
    cue(W('l10', 'perdus') + 0.3, 'swish', 0.5);

    // =================== SCÈNE 5 : tableau de bord ===================
    const s5 = SC[5].start;
    reveal(5, s5, 'circle(0% at 100% 0%)', 'circle(145% at 100% 0%)');
    kicker('#s5 .kicker', s5 + 0.2);
    tl.fromTo('#dash', { y: 240, opacity: 0, rotation: 3 }, { y: 0, opacity: 1, rotation: 0, duration: 0.65, ease: 'power4.out' }, s5 + 0.12);
    const tile = (sel, t) => { tl.fromTo(sel, { scale: 0.82, opacity: 0, y: 40 }, { scale: 1, opacity: 1, y: 0, duration: 0.42, ease: 'back.out(1.7)' }, t); cue(t, 'pop', 0.65); };
    const tVen = W('l11', 'ventes') - 0.06, tMen = W('l11', 'menu') - 0.06, tTabl = W('l11', 'tables') - 0.06;
    tile('#tA', tVen); tile('#tB', tMen); tile('#tC', tTabl);
    tl.fromTo('#tA .bars i', { scaleY: 0 }, { scaleY: 1, duration: 0.45, ease: 'back.out(1.6)', stagger: 0.07 }, tVen + 0.15);
    const c0 = tVen + 0.1, c1 = c0 + 1.15;
    cue(c0, 'counter', 0.55);
    UPD.push(t => { const k = clamp((t - c0) / (c1 - c0)); const e = 1 - Math.pow(1 - k, 3); $('#num').textContent = fmt(Math.round((187500 * e) / 500) * 500) + ' F'; });
    const tTog = tMen + 0.75;
    tl.to('#tog3 i', { x: -36, duration: 0.22, ease: 'power3.inOut' }, tTog);
    tl.to('#tog3', { backgroundColor: '#D8C6B2', duration: 0.22 }, tTog);
    tl.fromTo('#epuise', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25 }, tTog + 0.08);
    cue(tTog, 'click', 0.8);
    const occ = [0, 1, 3, 4, 6, 8], tbls = $$('#tC .tbl');
    occ.forEach((i, k) => { const t = tTabl + 0.45 + k * 0.12; tl.fromTo(tbls[i], { backgroundColor: '#EFE2D2', color: '#9a7f6b', scale: 1 }, { backgroundColor: '#FF5A1F', color: '#ffffff', scale: 1, duration: 0.2 }, t); tl.fromTo(tbls[i], { scale: 0.8 }, { scale: 1, duration: 0.3, ease: 'back.out(3)', immediateRender: false }, t); cue(t, 'blip', 0.35); });
    UPD.push(t => { let n = 0; occ.forEach((_, k) => { if (t >= tTabl + 0.45 + k * 0.12) n++; }); $('#occ').textContent = n; });
    const tPil = W('l11', 'pilotez');
    tl.fromTo('#dash', { scale: 1 }, { scale: 1.025, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut', immediateRender: false }, W('l11', 'tableau'));

    // =================== SCÈNE 6 : hors ligne ===================
    const s6 = SC[6].start;
    reveal(6, s6, 'inset(0% 0% 0% 100%)', 'inset(0% 0% 0% 0%)', 0.5);
    kicker('#s6 .kicker', s6 + 0.2);
    tl.fromTo('#wifi', { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.8)' }, s6 + 0.15);
    tl.fromTo(['#a1', '#a2', '#a3'], { opacity: 0.15 }, { opacity: 1, duration: 0.2, stagger: 0.12 }, s6 + 0.4);
    const tCut = W('l12', 'coupe') - 0.04;
    tl.set('#arcs', { attr: { stroke: '#E8392B' } }, tCut);
    tl.set('#wdot', { attr: { fill: '#E8392B' } }, tCut);
    [[0, 0.15, 1], [0.06, 1, 0.2], [0.12, 0.15, 1], [0.18, 0.15, 0.15], [0.24, 0.6, 0.15], [0.3, 0.12, 0.12]].forEach(([dt, o3, o2]) => { tl.set('#a3', { opacity: o3 }, tCut + dt); tl.set('#a2', { opacity: o2 }, tCut + dt); });
    tl.to('#slash', { strokeDashoffset: 0, duration: 0.3, ease: 'power3.out' }, tCut + 0.08);
    ['drop-shadow(12px 0 0 rgba(255,0,80,.9)) drop-shadow(-12px 0 0 rgba(0,230,255,.9))', 'none', 'drop-shadow(-8px 4px 0 rgba(255,0,80,.9)) drop-shadow(8px -4px 0 rgba(0,230,255,.9))', 'none', 'drop-shadow(6px 0 0 rgba(255,0,80,.8)) drop-shadow(-6px 0 0 rgba(0,230,255,.8))', 'none'].forEach((f, i) => tl.set('#wifi', { filter: f }, tCut + i * 0.06));
    shake('#wifi', tCut, 0.4, 26);
    tl.fromTo('#offpill', { y: -40, opacity: 0, scale: 0.7 }, { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2.2)' }, tCut + 0.18);
    cue(tCut, 'glitch', 0.9); cue(tCut, 'music_filter_down', 1);
    const tCalm = L('l13').start - 0.06;
    tl.fromTo('#tint', { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power2.out' }, tCalm);
    tl.fromTo('#ocard', { y: 160, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'power4.out' }, tCalm + 0.05);
    cue(tCalm, 'music_filter_up', 1); cue(tCalm, 'swish', 0.5);
    ['#or1', '#or2', '#or3'].forEach((sel, k) => { const t = tCalm + 0.4 + k * 0.42; tl.fromTo(sel, { x: -80, opacity: 0 }, { x: 0, opacity: 1, duration: 0.38, ease: 'back.out(1.8)' }, t); cue(t, 'blip', 0.6); });
    const tSync = W('l13', 'fonctionner') + 0.05;
    tl.set('#arcs', { attr: { stroke: '#6FF0A0' } }, tSync);
    tl.set('#wdot', { attr: { fill: '#6FF0A0' } }, tSync);
    tl.to(['#a2', '#a3'], { opacity: 1, duration: 0.15, stagger: 0.08 }, tSync);
    tl.to('#slash', { strokeDashoffset: -1, duration: 0.25, ease: 'power2.in' }, tSync);
    tl.fromTo('#wifi', { scale: 1 }, { scale: 1.08, duration: 0.15, yoyo: true, repeat: 1, immediateRender: false }, tSync + 0.1);
    tl.to('#offpill', { opacity: 0, scale: 0.7, duration: 0.2 }, tSync);
    tl.fromTo('#synced', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2.4)' }, tSync + 0.08);
    UPD.push(t => { $('#ostat').textContent = t >= tSync + 0.1 ? 'Synchronisées ✓' : "Enregistrées sur l'appareil"; });
    cue(tSync + 0.05, 'success', 0.85);

    // =================== SCÈNE 7 : offre ===================
    const s7 = SC[7].start;
    reveal(7, s7, 'circle(0% at 50% 45%)', 'circle(80% at 50% 45%)', 0.45);
    tl.fromTo('#burst', { rotation: 0, scale: 0.7 }, { rotation: 45, scale: 1, duration: SC[7].end - s7 + 0.5, ease: 'power1.out' }, s7);
    tl.fromTo('#o1', { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: 'back.out(1.9)' }, L('l14').start - 0.06);
    cue(L('l14').start - 0.05, 'swish', 0.5);
    const tGr = W('l14', 'gratuitement') - 0.05;
    tl.fromTo('#o2 span', { scale: 0, rotation: -18 }, { scale: 1, rotation: -3, duration: 0.45, ease: 'back.out(2.4)' }, tGr);
    cue(tGr, 'hit', 0.75);
    const tMois = W('l14', 'un') - 0.06;
    tl.fromTo('#o3', { scale: 3.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: 'power4.in' }, tMois);
    cue(tMois + 0.2, 'impact', 1); shake(cam, tMois + 0.22, 0.4, 20);
    tl.fromTo('#stamp', { scale: 2.6, opacity: 0, rotation: 40 }, { scale: 1, opacity: 1, rotation: 14, duration: 0.2, ease: 'power4.out' }, tMois + 0.5);
    cue(tMois + 0.62, 'thud', 0.8);
    [['#c1', W('l15', 'installation')], ['#c2', W('l15', 'formation')]].forEach(([sel, t]) => {
      tl.fromTo(sel, { x: -1200, opacity: 1 }, { x: 0, duration: 0.45, ease: 'back.out(1.4)' }, t - 0.1);
      tl.fromTo(sel + ' i', { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(3)' }, t + 0.15);
      cue(t - 0.08, 'swish', 0.5); cue(t + 0.17, 'pop', 0.75);
    });

    // =================== SCÈNE 8 : outro ===================
    const s8 = SC[8].start;
    reveal(8, s8, 'circle(0% at 50% 40%)', 'circle(80% at 50% 40%)', 0.45);
    const tLogo = L('l16').start;
    tl.fromTo('#logo8 .appicon', { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2.4)' }, tLogo - 0.15);
    tl.fromTo(wm8, { y: 190, opacity: 0, rotation: () => R(-12, 12) }, { y: 0, opacity: 1, rotation: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.04 }, tLogo - 0.05);
    cue(tLogo - 0.02, 'drop', 0.8); cue(tLogo + 0.1, 'sparkle', 0.6);
    tl.fromTo('.t8 .tl>span', { yPercent: 115 }, { yPercent: 0, duration: 0.5, ease: 'power4.out', stagger: 0.18 }, W('l16', 'votre') - 0.1);
    const tPro = W('l16', 'pro') - 0.05;
    tl.fromTo('#pro', { scale: 0, rotation: -25 }, { scale: 1, rotation: -3, duration: 0.42, ease: 'back.out(2.8)' }, tPro);
    cue(tPro, 'hit', 0.9);
    const tWa = L('l17').start - 0.12;
    tl.fromTo('#wa', { y: 140, opacity: 0, scale: 0.8 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, tWa);
    cue(tWa, 'pop', 0.9);
    for (let k = 0; k < 4; k++) {
      tl.fromTo('#waRing', { scaleX: 1, scaleY: 1, opacity: 0.85 }, { scaleX: 1.12, scaleY: 1.5, opacity: 0, duration: 0.85, ease: 'power2.out', immediateRender: false }, tWa + 0.55 + k * 0.9);
      tl.fromTo('#wa', { scale: 1 }, { scale: 1.04, duration: 0.14, yoyo: true, repeat: 1, ease: 'sine.inOut', immediateRender: false }, tWa + 0.55 + k * 0.9);
    }
    const contact = (window.CONTACT || '').trim();
    if (contact) {
      $('#contact').textContent = contact; gsap.set('#sig', { top: 1390 });
      tl.fromTo('#contact', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }, tWa + 0.35);
    }
    tl.fromTo('#sig', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }, tWa + 0.5);
    cue(L('l17').end + 0.25, 'music_end', 1);

    // =================== sous-titres ===================
    const caps = $('#caps');
    T.lines.forEach((l, li) => {
      const d = document.createElement('div'); d.className = 'capline';
      const inner = document.createElement('div');
      l.words.forEach((w, wi) => { const s = document.createElement('span'); s.textContent = w.w.replace(/\u202f/g, '\u2009'); if (wi < l.words.length - 1) s.style.marginRight = '0.3em'; inner.appendChild(s); });
      d.appendChild(inner); caps.appendChild(d);
      const next = T.lines[li + 1];
      const tIn = l.start - 0.07;
      let tOut = l.end + 0.3; if (next) tOut = Math.min(tOut, next.start - 0.08);
      tl.fromTo(d, { opacity: 0, y: 26, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.16, ease: 'back.out(2)' }, tIn);
      tl.to(d, { opacity: 0, duration: 0.08, ease: 'none' }, tOut - 0.08);
      const spans = inner.querySelectorAll('span');
      l.words.forEach((w, wi) => {
        tl.to(spans[wi], { color: '#FFC42E', scale: 1.04, duration: 0.07, ease: 'power2.out' }, w.t0);
        tl.to(spans[wi], { color: '#FFF4E6', scale: 1, duration: 0.12 }, Math.max(w.t1, w.t0 + 0.1));
      });
    });

    tl.set({}, {}, DUR);
    window.tl = tl;
    window.seek = t => { tl.seek(t, false); UPD.forEach(f => f(t)); };
    window.DURATION = DUR;
    window.CUES = CUES.sort((a, b) => a.t - b.t);
    window.seek(0);
    window.READY = true;

    if (!/render/.test(location.search)) {
      // Aperçu : clic pour lire avec le son (fichier audio généré par build_audio.py)
      const a = new Audio('audio_mix.wav');
      const st = $('#stage'); const k = Math.min(innerWidth / 1080, innerHeight / 1920);
      st.style.transformOrigin = '0 0'; st.style.transform = `scale(${k})`;
      document.body.style.overflow = 'hidden';
      document.addEventListener('click', () => { a.currentTime = 0; a.play(); const loop = () => { window.seek(a.currentTime); if (!a.paused) requestAnimationFrame(loop); }; loop(); });
    }
  }
  document.fonts.ready.then(() => Promise.all(['800 40px Brico', '700 40px Brico', '700 40px Int', '800 40px Int', '600 40px Int', '40px "Noto Color Emoji"'].map(f => document.fonts.load(f, 'ÀéBon🍛'))).then(build));
})();
