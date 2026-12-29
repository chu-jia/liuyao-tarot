// 声音：背景音乐（原创循环曲，或用户自己的音乐）与音效。浏览器规定要先点一下页面才能出声
(() => {
  const LOOP = [0.125, 80.125], MAP = {"intro":[0.3,6.2],"magic":[6.8,5.4],"bell0":[12.5,1.9],"bell1":[14.7,1.9],"bell2":[16.9,1.9],"bell3":[19.1,1.9],"bell4":[21.3,1.9],"bell5":[23.5,1.9],"bell6":[25.7,1.9],"bell7":[27.9,1.9],"burst":[30.1,2.4],"dive":[32.8,2.0],"gong":[35.1,4.2],"ding":[39.6,1.5],"shuffle":[41.4,2.894],"fan1":[44.594,0.691],"fan2":[45.586,1.129],"shove":[47.015,0.65],"bookOpen":[47.965,0.128],"flip0":[48.392,0.403],"flip1":[49.096,0.347],"flip2":[49.743,0.192],"coins0":[50.235,0.692],"coins1":[51.227,0.292],"coin0":[51.819,0.298],"coin1":[52.417,0.702],"coin2":[53.418,0.661],"slide0":[54.379,0.105],"slide1":[54.785,0.546],"slide2":[55.631,0.439],"slide3":[56.37,0.547],"place0":[57.217,0.148],"place1":[57.665,0.229],"place2":[58.194,0.471]};
  let cfg = { m: .45, s: .7, off: false }; try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem('lysnd')) }; } catch {}
  const keep = () => { try { localStorage.setItem('lysnd', JSON.stringify(cfg)); } catch {} };
  const AC = window.AudioContext || window.webkitAudioContext, $ = i => document.getElementById(i);
  let ac, mg, sg, sfx, bgm, node, own, ownNode, ownUrl, started = false, rattle = 0, last = {};
  const raw = {}, get = k => raw[k] ||= fetch(`audio/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).catch(() => { raw[k] = null; });   // 音效先到，音乐等首屏好了再下载
  let want = false; const getBgm = () => { if (want || own || cfg.off || !ac) return; want = true; get('bgm').then(b => b && dec(b)).then(b => { bgm = b; if (!b) want = false; music(); }).catch(() => { want = false; }); };
  const idle = () => { if (!cfg.off) { get('sfx'); const w = () => window.Book || document.body.classList.contains('flat') ? !own && !cfg.off && get('bgm') : setTimeout(w, 300); w(); } };
  document.readyState === 'complete' ? idle() : addEventListener('load', idle);
  const dec = b => new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); p?.catch?.(() => { }); });
  const vol = () => { if (!ac) return; const t = ac.currentTime; mg.gain.setTargetAtTime(cfg.off ? 0 : cfg.m ** 1.6 * (own ? .42 : .8), t, .25); sg.gain.setTargetAtTime(cfg.off ? 0 : cfg.s ** 1.4, t, .05); };
  const stopBgm = () => { try { node?.stop(); } catch {} node = null; };
  function music() {
    if (!started || !ac) return; if (own) { stopBgm(); own.play().catch(() => { }); return vol(); }
    if (bgm && !node) { node = ac.createBufferSource(); node.buffer = bgm; node.loop = true; node.loopStart = LOOP[0]; node.loopEnd = LOOP[1]; const g = ac.createGain(); g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(1, ac.currentTime + 5); node.connect(g).connect(mg); node.start(0, LOOP[0]); } vol();
  }
  function unlock() {
    if (!AC) return Promise.resolve();
    if (ac) { if (ac.state !== 'running' && !document.hidden) ac.resume(); return ready; }
    ac = new AC(); mg = ac.createGain(); sg = ac.createGain(); mg.gain.value = 0; sg.gain.value = 0; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -8; lim.ratio.value = 6; mg.connect(lim); sg.connect(lim); lim.connect(ac.destination); ac.resume(); started = true; vol(); if (own) hookOwn();
    getBgm(); return ready = get('sfx').then(b => b && dec(b)).then(b => { sfx = b; }).catch(() => { });
  }
  let ready = Promise.resolve();
  function one(name, { v = 1, rate = 1, at = 0, pan = 0, len } = {}) {
    if (!sfx || cfg.off || !MAP[name] || document.hidden) return; const [o, d] = MAP[name], n = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + at, L = Math.min(d, len || d);
    n.buffer = sfx; n.playbackRate.value = rate; g.gain.value = v; let out = n.connect(g); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); out = out.connect(p); } out.connect(sg);
    if (len && len < d) { g.gain.setValueAtTime(v, t + L / rate - .25); g.gain.linearRampToValueAtTime(0, t + L / rate); }
    n.start(t, Math.max(0, o - .02), L + .06); return n;
  }
  const R = (a, b) => a + Math.random() * (b - a), I = n => Math.floor(Math.random() * n);
  let shuf;
  const FX = {
    intro: () => one('intro', { v: .85 }), open: () => { one('bookOpen', { v: .8, rate: .72 }); one('flip0', { v: .5, rate: .7, at: .08 }); one('magic', { v: .85, at: .05 }); },
    leaf: i => one('flip' + i % 3, { v: .55, rate: R(.82, 1.05), pan: R(-.3, .3) }), card: k => { one('place' + k % 3, { v: .5, pan: -.4 }); one('bell' + [2, 4, 6][k], { v: .3, pan: -.3 }); },
    coinpop: k => one('coin' + k % 3, { v: .42, rate: 1 + k * .06, pan: .4 }), title: () => one('burst', { v: .42, rate: .8 }), burst: () => one('burst', { v: .75, rate: R(.95, 1.1) }), dive: () => one('dive', { v: .8 }),
    shuffle: () => { try { shuf?.stop(); } catch {} shuf = one('shuffle', { v: .95, rate: 1.12, len: 1.75 }); },
    cut: () => { one('shove', { v: .8 }); one('place0', { v: .8, at: .46 }); },
    lay: () => { one('fan1', { v: .75, rate: .8, pan: -.4 }); one('fan2', { v: .75, at: .3, pan: .3 }); for (let i = 0; i < 16; i++) one('slide' + I(4), { v: R(.12, .26), at: .04 + i * .058, rate: R(1, 1.35), pan: -.8 + i * .1 }); one('burst', { v: .16, at: .75, rate: .9 }); },
    pick: n => { one('slide' + I(4), { v: .7, rate: R(.95, 1.1) }); one('bell' + Math.min(7, n), { v: .42, at: .04 }); }, unpick: () => one('place1', { v: .6, rate: .85 }),
    flip: n => { one('flip2', { v: .75, rate: .85 }); one('place2', { v: .35, at: .32 }); one('bell' + n % 8, { v: .5, at: .26 }); one('burst', { v: .14, at: .3, rate: 1.1 }); },
    flipall: n => { for (let i = 0; i < Math.min(n, 12); i++) { one('flip' + i % 3, { v: .5, at: i * .055, rate: R(.85, 1.1) }); one('bell' + i % 8, { v: .22, at: .25 + i * .06 }); } one('burst', { v: .3, at: .35 }); },
    tap: () => one('place0', { v: .32, rate: 1.25 }), ding: () => one('ding', { v: .6 }),
    shake: () => { FX.shakeEnd(); const f = () => { one(['coins1', 'coin0', 'coins0'][I(3)], { v: R(.4, .75), rate: R(.95, 1.35), pan: R(-.35, .35), len: .3 }); rattle = setTimeout(f, R(75, 135)); }; f(); }, shakeEnd: () => { clearTimeout(rattle); rattle = 0; },
    drop: n => { FX.shakeEnd();[0, .07, .15].forEach((at, i) => one(i === 1 ? 'coin1' : 'coin2', { v: .75 - i * .12, at, rate: 1 + i * .09 + R(-.03, .03), pan: (i - 1) * .4 }));[.27, .36, .43].forEach((at, i) => one('coins1', { v: .3 - i * .08, at, rate: 1.4 + i * .1 })); one('bell' + Math.min(7, n), { v: .4, at: .2 }); },
    gong: () => one('gong', { v: .8, at: .35 })
  };
  const play = (k, a) => { if (!ac || cfg.off) return; const n = performance.now(); if (n - (last[k + a] || -99) < 35) return; last[k + a] = n; FX[k]?.(a); };

  // 自己的音乐：只存在这台设备的浏览器里，不会上传
  const db = f => new Promise((ok, no) => { const q = indexedDB.open('lysnd', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onerror = no; q.onsuccess = () => { const x = q.result.transaction('f', 'readwrite'), r = f(x.objectStore('f')); x.oncomplete = () => ok(r?.result); x.onerror = no; }; });
  function hookOwn() { if (!ownNode && own) { ownNode = ac.createMediaElementSource(own); ownNode.connect(mg); } }
  function setOwn(file) { clearOwn(); ownUrl = URL.createObjectURL(file); own = new Audio(ownUrl); own.loop = true; own.onerror = () => { clearOwn(); $('sm').textContent = '这个文件放不出来，换一个 mp3、m4a 或 mp4 试试。'; music(); db(s => s.delete('m')).catch(() => { }); }; if (ac) { hookOwn(); music(); } $('sm').textContent = '正在用你的音乐：' + (file.name || '已保存的文件'); $('sr').hidden = false; }
  function clearOwn() { setTimeout(getBgm); if (own) { own.onerror = null; own.pause(); own = null; } ownNode?.disconnect(); ownNode = null; if (ownUrl) URL.revokeObjectURL(ownUrl); ownUrl = null; $('sr').hidden = true; $('sm').textContent = '正在放：本站原创曲'; }
  db(s => s.get('m')).then(f => f && setOwn(f)).catch(() => { });

  const ui = () => { $('snd').classList.toggle('off', cfg.off); $('snd').setAttribute('aria-label', cfg.off ? '声音已关，打开声音设置' : '声音设置'); $('so').checked = !cfg.off; $('sv').value = cfg.m * 100; $('se').value = cfg.s * 100; };
  $('snd').addEventListener('click', () => { const p = $('spn'); p.hidden = !p.hidden; $('snd').setAttribute('aria-expanded', !p.hidden); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#spn,#snd')) { $('spn').hidden = true; $('snd').setAttribute('aria-expanded', false); } });
  $('so').addEventListener('change', e => { cfg.off = !e.target.checked; if (cfg.off) own?.pause(); else { own?.play().catch(() => { }); getBgm(); } vol(); ui(); keep(); play('tap'); });
  $('sv').addEventListener('input', e => { cfg.m = e.target.value / 100; vol(); keep(); }); $('se').addEventListener('input', e => { cfg.s = e.target.value / 100; vol(); keep(); }); $('se').addEventListener('change', () => play('pick', 4));
  $('sf').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; unlock(); setOwn(f); db(s => s.put(f, 'm')).catch(() => { }); e.target.value = ''; });
  $('sr').addEventListener('click', () => { clearOwn(); db(s => s.delete('m')).catch(() => { }); music(); });
  ui();
  addEventListener('pointerup', () => { if (!window.Gate) unlock(); }, true); addEventListener('keydown', () => { if (!window.Gate) unlock(); }, true);
  document.addEventListener('visibilitychange', () => { if (!ac) return; FX.shakeEnd(); if (document.hidden) { own?.pause(); ac.suspend(); } else { ac.resume(); if (own && !cfg.off) own.play().catch(() => { }); } });

  // 开场前的“轻触翻开”：这一下点击同时让浏览器允许出声
  const gate = $('gate'), begin = go => { if (!window.Gate) return; window.Gate = false; gate.classList.add('go'); setTimeout(() => gate.hidden = true, 700); Promise.race([unlock(), new Promise(r => setTimeout(r, 500))]).then(() => { if (go) { window.Sky?.replay(); play('intro'); } }); };
  gate.hidden = !window.Gate; gate.addEventListener('click', () => begin(true)); $('skip').addEventListener('click', () => begin(false), true);
  addEventListener('hashchange', () => { if (/tarot|liuyao/.test(location.hash)) begin(false); });
  window.Sound = { play, begin, get state() { return { ac: ac?.state, sfx: !!sfx, bgm: !!node, own: !!own, off: cfg.off }; } };
})();
