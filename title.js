// 标题：金沙聚成的毛笔字。翻书后从书里飞出来，鼠标或手指碰到会散开，点一下整片炸开再聚拢
(() => {
  const home = document.getElementById('home'), cv = document.getElementById('ttl'), x = cv.getContext('2d'), TXT = [...'六爻与塔罗'], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let P = [], shade, gold, mk, W = 0, H = 0, fs = 0, bx = [], top = 0, dpr = 1, t0 = 0, on = false, mx = -999, my = -999, hot = 0, boom = 0;
  const PAL = ['#dba24a', '#efc169', '#fbdc93', '#ffedbc', '#fffaea', '#ffb7d3', '#ff8fbe'];
  function build() {
    W = home.clientWidth; if (!W) return; dpr = Math.min(devicePixelRatio || 1, 2); const nar = W < 620;
    fs = Math.min(W * .86 / 5.5, Math.max(50, Math.min(88, home.clientHeight * .098))); top = nar ? 58 : Math.max(8, home.clientHeight * .018); H = Math.ceil(top + fs * 1.5 + 60);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
    const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const c = o.getContext('2d', { willReadFrequently: true }); c.scale(dpr, dpr); c.font = `${fs}px MSZ,"KaiTi","STKaiti","Songti SC",serif`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = '#fff';
    const st = fs * 1.09, x0 = W / 2 - st * 2; bx = TXT.map((ch, i) => { c.fillText(ch, x0 + st * i, top + fs * .62); return x0 + st * i; });
    const d = c.getImageData(0, 0, o.width, o.height).data, step = nar ? 1.3 : 1.45; P = [];
    for (let y = 0; y < H; y += step) for (let i = 0; i < W; i += step) { const px = i + Math.random() * .6, py = y + Math.random() * .6; if (d[(Math.floor(py * dpr) * o.width + Math.floor(px * dpr)) * 4 + 3] > 120) { const k = Math.max(0, Math.min(4, Math.round((px - x0) / st))); P.push({ hx: px, hy: py, x: 0, y: 0, vx: 0, vy: 0, k, s: Math.random(), on: 0, c: 0 }); } }
    shade = document.createElement('canvas'); shade.width = o.width; shade.height = o.height; const g = shade.getContext('2d'); g.shadowColor = '#2a0f4c'; g.shadowBlur = 13 * dpr; g.shadowOffsetX = 0; for (let i = 0; i < 3; i++) g.drawImage(o, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#34145c'; g.fillRect(0, 0, o.width, o.height);
    gold = document.createElement('canvas'); gold.width = o.width; gold.height = o.height; const e = gold.getContext('2d'); e.drawImage(o, 0, 0); e.globalCompositeOperation = 'source-in'; const lg = e.createLinearGradient(0, top * dpr, W * .12 * dpr, (top + fs * 1.2) * dpr); [[0, '#ffe9b4'], [.45, '#f0bf66'], [.7, '#ffe3a0'], [1, '#d99a44']].forEach(a => lg.addColorStop(...a)); e.fillStyle = lg; e.fillRect(0, 0, o.width, o.height); mk = document.createElement('canvas'); mk.width = o.width; mk.height = o.height;
    if (on) P.forEach(p => { p.x = p.hx; p.y = p.hy; p.on = 1; });
  }
  const free = p => { const a = Math.random() * 6.283; p.x = W / 2 + Math.cos(a) * W * .06; p.y = H + 60 + Math.random() * 120; p.vx = (Math.random() - .5) * 9; p.vy = -4 - Math.random() * 7; p.on = 0; };
  function burst(cx, cy, pow) { boom = 1; window.Sound?.play('burst'); P.forEach(p => { const dx = p.x - cx, dy = p.y - cy, r = Math.hypot(dx, dy) + 14, f = pow * (.45 + Math.random()) * 90 / (r + 50); p.vx += dx / r * f * 1.5 + (Math.random() - .5) * 3; p.vy += dy / r * f - Math.random() * 2.4; }); }
  function frame(now) {
    requestAnimationFrame(frame); const open = home.classList.contains('open') && !document.body.classList.contains('flat');
    if (home.hidden || document.hidden || !P.length) return;
    if (open && !on) { on = true; t0 = now; P.forEach(still ? p => { p.x = p.hx; p.y = p.hy; p.on = 1; } : free); } if (!open) { if (on) { on = false; x.clearRect(0, 0, cv.width, cv.height); } return; }
    const T = (now - t0) / 1000, f = now / 1000; boom *= .975; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    const set = still ? 1 : Math.min(1, Math.max(0, (T - .7) / 1.4)); x.globalAlpha = .62 * set * (1 - Math.min(.8, boom)); x.drawImage(shade, 0, 0, W, H); x.globalAlpha = 1;
    // 字底：碰到的地方挖空，露出散开的金沙
    { const m = mk.getContext('2d'), a = Math.max(0, (set - .55) / .45) * Math.max(0, 1 - boom * 3); if (a > .01) { m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'copy'; m.drawImage(gold, 0, 0); m.setTransform(dpr, 0, 0, dpr, 0, 0); if (my < H + 40) { m.globalCompositeOperation = 'destination-out'; const g = m.createRadialGradient(mx, my, fs * .25, mx, my, fs * .95); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); m.fillStyle = g; m.fillRect(0, 0, W, H); } x.globalAlpha = a * .95; bx.forEach((v, i) => { const st = fs * 1.09, X = (v - st / 2) * dpr, yy = still ? 0 : Math.sin(f * 1.5 + i * .9) * 2.2 - (hot && Math.abs(v - mx) < st / 2 ? 5 : 0); x.drawImage(mk, X, 0, st * dpr, mk.height, v - st / 2, yy, st, H); }); x.globalAlpha = 1; } }
    const sweep = ((f * .34) % 1.7 - .3) * W, B = PAL.map(() => []), R = fs * .62, hk = hot ? bx.reduce((b, v, i) => Math.abs(v - mx) < Math.abs(bx[b] - mx) ? i : b, 0) : -1;
    for (const p of P) {
      const w = still ? 9 : T - p.k * .13 - p.s * .55; if (w < 0) continue; p.on = 1;
      const ty = p.hy + (still ? 0 : Math.sin(f * 1.5 + p.k * .9) * 2.2) - (hk === p.k ? 5 : 0), tx = p.hx, soft = Math.min(1, .25 + w * .8), k = .06 * soft * (1 - boom * .82);
      p.vx += (tx - p.x) * k; p.vy += (ty - p.y) * k;
      if (w < 1.1) { p.vx += Math.sin(p.y * .03 + p.s * 6) * .55; }
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy; if (d2 < R * R) { const d = Math.sqrt(d2) + .1, q = (1 - d / R) * 2.5; p.vx += dx / d * q - dy / d * q * .55; p.vy += dy / d * q + dx / d * q * .55; }
      const m = boom > .1 ? .93 : .84; p.vx *= m; p.vy *= m; p.x += p.vx; p.y += p.vy;
      const v = Math.abs(p.vx) + Math.abs(p.vy), sh = 1 - Math.min(1, Math.abs(p.hx + p.hy * .6 - sweep) / 34);
      let c = Math.round((Math.sin(p.hx * .045 + p.hy * .03) * .5 + .5) * 2.1 + p.s * .9 + sh * 2 + .55 * (1 - (p.hy - top) / fs)); if (v > 3) c = p.s < .45 ? 5 : p.s < .6 ? 6 : 4; B[Math.min(6, c > 4 && v <= 3 ? 4 : c)].push(p);
    }
    B.forEach((a, i) => { x.fillStyle = PAL[i]; for (const p of a) { const z = 1.75 + (p.s > .965 ? .9 : 0); x.fillRect(p.x, p.y, z, z); } });
    if (T > 2 && !still) for (let i = 0; i < 4; i++) { const u = f * .55 + i * .27, p = P[Math.floor(Math.abs(Math.sin(Math.floor(u) * 91.7 + i * 17.3)) * (P.length - 1))], a = Math.sin((u % 1) * Math.PI), r = a * fs * .19; x.globalAlpha = a; x.fillStyle = '#fffdf0'; x.beginPath(); for (let j = 0; j < 8; j++) { const g = j * Math.PI / 4, q = j % 2 ? r * .13 : r; x.lineTo(p.x + Math.cos(g) * q, p.y + Math.sin(g) * q); } x.fill(); x.globalAlpha = 1; }
  }
  const over = e => e.clientY > top - 6 && e.clientY < top + fs * 1.3 && Math.abs(e.clientX - W / 2) < fs * 2.9 && !e.target.closest('button,a');
  addEventListener('pointermove', e => { if (home.hidden) return; mx = e.clientX; my = e.clientY; hot = on && over(e); home.style.cursor = hot ? 'pointer' : ''; });
  addEventListener('pointerdown', e => { if (home.hidden) return; mx = e.clientX; my = e.clientY; if (on && !still && over(e)) burst(mx, my, 15); });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') setTimeout(() => { mx = my = -999; hot = 0; }, 350); });
  document.documentElement.addEventListener('pointerleave', () => { mx = my = -999; hot = 0; });
  addEventListener('resize', () => home.hidden || build()); new MutationObserver(() => { if (!home.hidden && cv.width !== Math.round(home.clientWidth * dpr)) build(); }).observe(home, { attributes: true, attributeFilter: ['hidden'] });
  Promise.race([document.fonts.load('80px MSZ', '六爻与塔罗'), new Promise(r => setTimeout(r, 4000))]).catch(() => { }).then(() => { build(); requestAnimationFrame(frame); });
  document.fonts.addEventListener?.('loadingdone', () => home.hidden || build());
})();
