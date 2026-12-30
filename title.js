// 标题：写在水面下的字。画好后交给 sky.js，由水波折射；碰一下会荡开
(() => {
  const home = document.getElementById('home'), c = document.createElement('canvas'), x = c.getContext('2d'), TXT = [...'六爻与塔罗']; let r = null, on = false;
  function build() {
    const W = home.clientWidth, H = home.clientHeight; if (!W || !window.Sky) return; const nar = W < 620, fs = Math.min(W * .82 / 5.9, Math.max(46, Math.min(90, H * .098))), gap = fs * 1.2, cy = (nar ? 66 : Math.max(16, H * .028)) + fs * .62;
    const bw = gap * 5 + fs, bh = fs * 2.2, d = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(bw * d); c.height = Math.round(bh * d); x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, bw, bh); x.fillStyle = '#fff'; x.font = `${fs}px MSZ,"Songti SC","Noto Serif SC","STSong",serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    TXT.forEach((t, i) => x.fillText(t, bw / 2 + (i - 2) * gap, bh / 2)); window.Sky.title(c, [0, 1 - cy / H * 2, bw / H, bh / H]); r = { x: W / 2, y: cy, w: gap * 2.6, h: fs * .8 };
  }
  const sync = () => { const v = home.classList.contains('open') && !home.hidden && !document.body.classList.contains('flat'); if (v !== on) { on = v; window.Sky?.titleOn(v); } };
  new MutationObserver(() => { build(); sync(); }).observe(home, { attributes: true, attributeFilter: ['hidden', 'class'] });
  const hit = e => on && r && Math.abs(e.clientX - r.x) < r.w && Math.abs(e.clientY - r.y) < r.h && !e.target.closest('button,a');
  addEventListener('pointerdown', e => { if (!hit(e)) return; const p = (a, b) => [(a / innerWidth * 2 - 1) * innerWidth / innerHeight, 1 - b / innerHeight * 2]; window.Sound?.play('burst'); [[-90, 8, 160], [80, -10, 300]].forEach(([dx, dy, t]) => setTimeout(() => window.Sky?.drop(...p(e.clientX + dx, e.clientY + dy), .9), t)); });
  addEventListener('resize', build);
  Promise.race([document.fonts.load('80px MSZ', '六爻与塔罗'), new Promise(r => setTimeout(r, 4000))]).catch(() => { }).then(() => { build(); sync(); }); document.fonts.addEventListener?.('loadingdone', build);
})();
