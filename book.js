// 开场：立体魔法书。翻开后左页塔罗、右页六爻
import * as T from './book/three.module.min.js';
const cv = document.getElementById('book'), home = document.getElementById('home'), body = document.body;
const PW = 1.98, PH = 2.815, CW = 2.08, CH = 2.95, N = 9, SEG = 26, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => (x = clamp(x), x * x * (3 - 2 * x)), out = x => 1 - Math.pow(1 - clamp(x), 3), pop = x => { x = clamp(x); return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, OPEN = 5.5, END = 7;
const ren = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 60), G = new T.Group(), root = new T.Group();
scene.add(root); root.add(G);
const load = u => new Promise((r, j) => new T.TextureLoader().load(u, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; r(t); }, 0, j));

// 环境反光，让烫金真的会闪
{ const e = new T.Scene(), add = (c, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.background = new T.Color(.07, .045, .035); add([7, 5, 3.4], 7, 3, -5, 6, 5); add([1.1, .8, .65], 2, 9, 8, 1, 3); add([4, 2.7, 1.7], 2.4, 8, -8, 0, 2); add([.9, .6, .4], 9, 1.2, 0, -4, 7); add([.03, .02, .02], 9, 4, 0, 0, 9);
  const p = new T.PMREMGenerator(ren); scene.environment = p.fromScene(e, .03).texture; scene.environmentIntensity = .7; }
scene.add(new T.HemisphereLight(0xffe9d2, 0x3a2418, .7));
const sun = new T.DirectionalLight(0xffdcb4, 1.5); sun.position.set(-5, 4.5, 5); scene.add(sun);
const glow = new T.PointLight(0xffc58a, 0, 7, 1.6); glow.position.set(0, 0, .9); G.add(glow);

const ADD = { blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };   // 只加光、不加不透明度，叠在网页背景上才不会发黑
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,240,205,.8)'); g.addColorStop(1, 'rgba(255,200,150,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
const angle = u => .8 * Math.exp(-6 * u) - .055, Z0 = .1;
function bend(geo, e) {
  const p = geo.attributes.position, n = geo.attributes.normal, s = Math.sin(Math.PI * e); let x = 0, z = Z0;
  for (let i = 0; i <= SEG; i++) {
    const u = i / SEG, a0 = angle(u), a = a0 + (Math.PI - 2 * a0) * e - s * (u * u * 1.35 - Math.sin(u * 6.283) * .16) * (1 - e * .5);
    if (i) { x += Math.cos(a) * PW / SEG; z += Math.sin(a) * PW / SEG; }
    for (const k of [i, i + SEG + 1]) { p.setX(k, x); p.setZ(k, z); n.setXYZ(k, -Math.sin(a), 0, Math.cos(a)); }
  }
  p.needsUpdate = n.needsUpdate = true; geo.computeBoundingSphere();
}
const strip = () => { const g = new T.PlaneGeometry(PW, PH, SEG, 1); return g; };
const mirror = t => { const m = t.clone(); m.wrapS = T.RepeatWrapping; m.repeat.x = -1; m.offset.x = 1; m.needsUpdate = true; return m; };

Promise.all(['cover', 'cover-foil', 'page-l', 'page-r', 'page-m'].map(n => load(`book/${n}.webp`)).concat(load('book/pop.webp'), load('deck/back-dreamy.webp'))).then(([cov, foil, pl, pr, pm, trio, bk]) => {
  foil.colorSpace = T.NoColorSpace;
  const leather = new T.MeshStandardMaterial({ color: 0x24110b, roughness: .6, metalness: .1, envMapIntensity: .4 }), gold = new T.MeshStandardMaterial({ color: 0xd9b384, roughness: .32, metalness: 1 });
  const front = new T.MeshStandardMaterial({ map: cov, metalnessMap: foil, metalness: 1, roughness: .5, envMapIntensity: .55 }), lining = new T.MeshStandardMaterial({ color: 0x43261b, roughness: .8, envMapIntensity: .3 });
  const paper = (map, side) => new T.MeshStandardMaterial({ map, side, color: 0xf2e8d9, roughness: .85, metalness: 0, envMapIntensity: .22 });
  const box = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
  const D = .3, TH = .06;
  const rear = box(CW, CH, TH, [leather, leather, leather, leather, lining, front]); rear.position.set(CW / 2, 0, 0); G.add(rear);
  const hinge = new T.Group(), lid = box(CW, CH, TH, [leather, leather, leather, leather, front, lining]); hinge.position.z = (D + TH) / 2; lid.position.set(CW / 2, 0, (D + TH) / 2); hinge.add(lid); G.add(hinge);
  const spine = box(D + TH * 2, CH, .05, leather); G.add(spine);
  const leafTop = new T.MeshStandardMaterial({ color: 0xe4d2b8, roughness: .9, envMapIntensity: .2 }), bm = [gold, gold, gold, gold, leafTop, gold], bR = box(1, PH, 1, bm), bL = box(1, PH, 1, bm); G.add(bR, bL);
  const mk = (map, e, side) => { const g = strip(); bend(g, e); const m = new T.Mesh(g, paper(map, side)); G.add(m); return m; };
  const topR = mk(pm, 0, T.FrontSide), topL = mk(mirror(pm), 1, T.BackSide), pmB = mirror(pm), plB = mirror(pl);
  const leaves = [...Array(N).keys()].map(i => { const g = strip(), a = new T.Mesh(g, paper(pm, T.FrontSide)), b = new T.Mesh(g, paper(i === N - 1 ? plB : pmB, T.BackSide)); G.add(a, b); return { g, a, b, e: -1 }; });

  // 左页浮起三张牌，右页浮起三枚铜钱
  const cut = (t, i) => { const m = t.clone(); m.repeat.set(1 / 3, 1); m.offset.set(i / 3, 0); m.needsUpdate = true; return m; };
  const cards = [0, 1, 2].map(k => { const o = new T.Group(), g = new T.PlaneGeometry(.7, .7 * 1.72); const fm = o.add(new T.Mesh(g, new T.MeshStandardMaterial({ map: cut(trio, k), emissive: 0xffffff, emissiveMap: cut(trio, k), emissiveIntensity: .24, color: 0xece4e6, transparent: true, alphaTest: .4, roughness: .8, envMapIntensity: .2 }))); const b = new T.Mesh(g, new T.MeshStandardMaterial({ map: bk, transparent: true, alphaTest: .4, roughness: .5 })); b.rotation.y = Math.PI; o.add(b); o.children.forEach(x => x.renderOrder = 2); G.add(o); o.userData = { x: -1.05 + (k - 1) * .47, y: -.4 - Math.abs(k - 1) * .06, z: .62 + (k === 1 ? .3 : 0), r: -(k - 1) * .2, k }; return o; });
  const sh = new T.Shape(); sh.absarc(0, 0, .365, 0, Math.PI * 2); const ho = new T.Path(); ho.moveTo(-.092, -.092); ho.lineTo(-.092, .092); ho.lineTo(.092, .092); ho.lineTo(.092, -.092); ho.closePath(); sh.holes.push(ho);
  const cg = new T.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: true, bevelSize: .018, bevelThickness: .016, bevelSegments: 3, curveSegments: 48 }); cg.center();
  const coinM = gold.clone(); coinM.emissive.set(0x6b4420); coinM.emissiveIntensity = .7; coinM.metalness = .5; coinM.roughness = .38; coinM.color.set(0xc4955a); coinM.transparent = true;
  const ink = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.strokeStyle = '#7a4a12'; x.lineWidth = 5; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.stroke(); x.strokeRect(84, 84, 88, 88); x.fillStyle = '#6b3d0c'; x.font = '700 50px KaiTi,STKaiti,"Songti SC","Noto Serif SC","Noto Serif CJK SC",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; [['开', 128, 50], ['元', 128, 208], ['通', 206, 130], ['宝', 50, 130]].forEach(a => x.fillText(...a)); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  const coins = [[.62, -.14, .5], [1.42, -.14, .5], [1.02, -.82, .62]].map(([x, y, z], k) => { const o = new T.Group(); o.add(new T.Mesh(cg, coinM)); const f = new T.Mesh(new T.PlaneGeometry(.71, .71), new T.MeshBasicMaterial({ map: ink, transparent: true })); f.renderOrder = 3; f.position.z = .037; o.add(f); o.children[0].renderOrder = 3; G.add(o); o.userData = { x, y, z, k }; return o; });

  // 金粉与书缝里的光
  const M = innerWidth < 600 ? 110 : 190, pos = new Float32Array(M * 3), col = new Float32Array(M * 3), seed = [...Array(M)].map(() => [Math.random(), Math.random(), Math.random(), Math.random()]);
  seed.forEach((s, i) => { const c = new T.Color().setHSL(s[0] < .6 ? .1 : .06, .75, .68 + s[1] * .18); col.set([c.r, c.g, c.b], i * 3); });
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(col, 3));
  const dust = new T.Points(pg, new T.PointsMaterial({ map: dot, size: .06, vertexColors: true, transparent: true, depthWrite: false, ...ADD })); dust.frustumCulled = false; G.add(dust);
  const flare = new T.Sprite(new T.SpriteMaterial({ map: dot, color: 0xffcf9a, transparent: true, opacity: 0, depthWrite: false, depthTest: false, ...ADD })); flare.renderOrder = 1; flare.position.set(0, 0, .5); G.add(flare);
  const shade = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: dot, color: 0x050202, transparent: true, opacity: .6, depthWrite: false })); shade.position.set(0, -2.15, -.6); root.add(shade);

  // 梦幻特效：书后的星盘光环、书缝光束、彗尾、花瓣漩涡、金蝶
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const halo = [0, 1].map(n => tex(1024, 1024, g => { g.translate(512, 512); g.strokeStyle = g.fillStyle = '#e9c99a'; const C = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
    if (!n) { C(500, 5); C(484, 1.6); C(410, 2.4); for (let i = 0; i < 120; i++) { g.save(); g.rotate(i * Math.PI / 60); g.fillRect(-1.2, -484, 2.4, i % 10 ? 12 : 30); g.restore(); } for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6 + .26); g.translate(0, -447); g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, q = j % 2 ? 5 : i % 3 ? 17 : 27; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.restore(); } }
    else { C(396, 1.6); for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 6); g.lineWidth = 2.2; g.beginPath(); for (let j = 0; j < 4; j++) g.lineTo(Math.cos(j * Math.PI / 2) * 396, Math.sin(j * Math.PI / 2) * 396); g.closePath(); g.stroke(); g.restore(); } for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.beginPath(); g.arc(0, -396, i % 3 ? 6 : 12, 0, 7); g.fill(); g.restore(); } } })).map((m, n) => { const o = new T.Mesh(new T.PlaneGeometry(5.7, 5.7), new T.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, opacity: 0 })); o.position.set(0, .1, -.9); o.renderOrder = -2; root.add(o); return o; });
  const beamT = tex(64, 256, g => { const im = g.createImageData(64, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const u = y / 255, w = Math.exp(-(((x - 31.5) / (5 + 25 * (1 - u))) ** 2) * 2.4), a = w * Math.min(1, (1 - u) * 3) * u * 1.1, i = (y * 64 + x) * 4; im.data.set([255, 236, 190 + 40 * (1 - u), a * 255], i); } g.putImageData(im, 0, 0); });
  const beams = [...Array(9)].map((_, i) => { const g = new T.PlaneGeometry(1.3, 6); g.translate(0, 3, 0); const o = new T.Mesh(g, new T.MeshBasicMaterial({ map: beamT, transparent: true, depthWrite: false, depthTest: false, ...ADD, opacity: 0, color: [0xffd6a0, 0xf7b98c, 0xffe4c4][i % 3] })); o.position.set(0, -1.3, .35); o.renderOrder = 1; o.userData = { a: (i - 4) * .235, k: i }; G.add(o); return o; });
  const CT = 3, CL = 340, cp = new Float32Array(CT * CL * 3), cc = new Float32Array(CT * CL * 3), cgeo = new T.BufferGeometry(); cgeo.setAttribute('position', new T.BufferAttribute(cp, 3)); cgeo.setAttribute('color', new T.BufferAttribute(cc, 3));
  const comet = new T.Points(cgeo, new T.PointsMaterial({ map: dot, size: .07, vertexColors: true, transparent: true, depthWrite: false, ...ADD })); comet.frustumCulled = false; comet.renderOrder = 4; root.add(comet);
  const petal = tex(64, 64, g => { const a = g.createLinearGradient(0, 64, 0, 0); a.addColorStop(0, '#ffe9da'); a.addColorStop(1, '#c96f5e'); g.fillStyle = a; g.beginPath(); g.moveTo(32, 62); g.bezierCurveTo(2, 44, 6, 8, 25, 3); g.lineTo(32, 10); g.lineTo(39, 3); g.bezierCurveTo(58, 8, 62, 44, 32, 62); g.fill(); });
  const PN = innerWidth < 600 ? 30 : 52, petals = new T.InstancedMesh(new T.PlaneGeometry(.13, .13), new T.MeshBasicMaterial({ map: petal, transparent: true, side: T.DoubleSide, depthWrite: false }), PN), ps = [...Array(PN)].map(() => [Math.random(), Math.random(), Math.random(), Math.random()]), O3 = new T.Object3D(); petals.frustumCulled = false; petals.renderOrder = 4; root.add(petals);
  const wing = tex(256, 256, g => { const a = g.createRadialGradient(10, 150, 10, 60, 130, 240); a.addColorStop(0, '#f7e6c8'); a.addColorStop(.45, '#d9a66e'); a.addColorStop(.8, '#9a5236'); a.addColorStop(1, '#3a1c14'); g.fillStyle = a; g.strokeStyle = '#ecd0a4'; g.lineWidth = 4; const s = d => { const p = new Path2D(d); g.fill(p); g.stroke(p); }; s('M6 140C40 40 140 0 236 22C250 76 190 140 6 146Z'); s('M6 146C110 130 190 160 176 214C150 256 60 230 6 150Z'); g.lineWidth = 2.4; g.strokeStyle = '#f3dcb8aa'; ['M8 144C70 100 140 60 214 40', 'M8 145C80 124 150 110 212 82', 'M8 148C70 160 120 180 156 208'].forEach(d => g.stroke(new Path2D(d))); g.fillStyle = '#fffbe9'; [[196, 48, 9], [176, 82, 6], [148, 196, 7]].forEach(q => { g.beginPath(); g.arc(...q, 0, 7); g.fill(); }); });
  const flies = [...Array(innerWidth < 600 ? 2 : 3)].map((_, i) => { const o = new T.Group(), m = new T.MeshBasicMaterial({ map: wing, transparent: true, side: T.DoubleSide, depthWrite: false }), g = new T.PlaneGeometry(.22, .22); g.translate(.11, 0, 0); const a = new T.Mesh(g, m), b = new T.Group(), c = new T.Mesh(g, m); c.scale.x = -1; b.add(c); o.add(a, b); [a, c].forEach(q => q.renderOrder = 5); o.userData = { a, b, i, s: Math.random(), h: Math.random(), stay: i < 2 }; root.add(o); return o; });
  const fx = (f, L, port) => {
    const w = ease((t - 1.6) / 2.2), late = ease((t - 5.4) / 1.6);
    halo.forEach((o, n) => { o.material.opacity = w * (.34 - .22 * late); o.scale.setScalar((.25 + .75 * out((t - 1.6) / 2.4)) * (1 + Math.sin(f * .8 + n) * .012) * (port ? .86 : 1)); o.rotation.z = (n ? -1 : 1) * (f * .06 + (1 - w) * 2.6); });
    beams.forEach(o => { const u = o.userData; o.material.opacity = L * (.08 + .04 * Math.sin(f * 1.1 + u.k * 2.1)) * (1 - .72 * late); o.rotation.z = u.a * (.5 + .5 * w) + Math.sin(f * .5 + u.k) * .07; o.scale.set(1, (.35 + .65 * w) * (.86 + .14 * Math.sin(f * .9 + u.k * 1.3)), 1); });
    // 彗尾：先绕着合上的书收拢，再随开书盘旋散开
    const cv0 = ease((t + .5) / .8) * .8 * (1 - late); comet.material.opacity = cv0;
    for (let k = 0; k < CT; k++) for (let j = 0; j < CL; j++) { const q = f - j * .0042, a = q * (1.5 + k * .12) + k * Math.PI / 2, tq = t - j * .0042, grow = ease((tq - 1.4) / 2.4), R0 = 1.5 + 1.35 * grow + 1.6 * (1 - ease((tq + .4) / 1.6)), i = (k * CL + j) * 3, b = (1 - j / CL) ** 1.7 * (j ? .5 : 1); cp[i] = Math.cos(a) * R0; cp[i + 1] = Math.sin(a * (k % 2 ? 1 : -1) + k) * (1.35 + .3 * grow) + Math.sin(q + k) * .15; cp[i + 2] = Math.sin(a) * 1.15 + .35; const c = k % 2 ? [1, .7, .52] : [1, .86, .62]; cc[i] = c[0] * b; cc[i + 1] = c[1] * b; cc[i + 2] = c[2] * b; }
    cgeo.attributes.position.needsUpdate = cgeo.attributes.color.needsUpdate = true;
    ps.forEach((s, i) => { const life = (t - 1.9 - s[0] * 3.1) / (2.6 + s[1] * 1.6); if (life <= 0 || life >= 1) O3.scale.setScalar(0); else { const a = s[2] * 6.283 + life * 5.2, R = .15 + life ** .8 * (1.2 + 2.2 * s[3]); O3.position.set(Math.cos(a) * R * 1.12, -.35 + life * (2.1 + s[1]) - life * life * 1.5 + Math.sin(a) * R * .3, .4 + Math.sin(a) * R * .55 + life * .7); O3.rotation.set(f * 1.6 + s[0] * 9, f * 1.2 + s[1] * 9, f + s[2] * 9); O3.scale.setScalar(Math.sin(Math.min(1, life * 1.15) * Math.PI) ** .5 * (.7 + s[3] * .8) || 0); } O3.updateMatrix(); petals.setMatrixAt(i, O3.matrix); }); petals.instanceMatrix.needsUpdate = true;
    flies.forEach(o => { const u = o.userData, b = (t - 2.7 - u.i * .19), v = clamp(b / .6), esc = u.stay ? 0 : clamp((b - 1.2) / 2.6); o.visible = v > 0 && esc < 1; if (!o.visible) return;
      const g = out(b / 2.4), a = u.i * 2.4 + f * (.32 + u.s * .2) * (u.i % 2 ? 1 : -1), R = g * (u.stay ? 2.05 + u.s * .45 : 2 + esc * 4), px = Math.cos(a) * R * (port ? .88 : 1.12), py = -.1 + g * (Math.sin(a * 1.3 + u.i) * .9 + .55) + esc * 2 + Math.sin(f * 2.1 + u.i) * .08;
      const dx = px - (u.x ?? px), flap = Math.abs(Math.sin(f * (8 + u.s * 4) + u.i)) * 1.25 - .15; u.x = px; o.position.set(px, py, .75 + Math.sin(a) * .6); o.scale.setScalar(v * (1 - esc) * (.75 + u.h * .6)); o.rotation.set(-.5, 0, clamp(-dx * 26, -.8, .8) + Math.sin(f + u.i) * .15); u.a.rotation.y = -flap; u.b.rotation.y = flap; });
  };
  let t = -5, rate = 1, prev = 0, run = false, dive = null, hov = 0, hv = [0, 0], mx = 0, my = 0, sx = 0, sy = 0, vw = 0, vh = 0;
  const place = () => { vw = home.clientWidth || innerWidth; vh = home.clientHeight || innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.setSize(vw, vh, false); cam.aspect = vw / vh; cam.updateProjectionMatrix(); };
  const dist = (w, h) => { const k = 2 * Math.tan(cam.fov * Math.PI / 360); return Math.max(h / (k * .6), w / (k * cam.aspect * .93)) + .5; };
  function pose(now) { window.Sky?.open(t);
    const o = ease((t - 1.5) / 2.1), th = -Math.PI * o; hinge.rotation.y = th;
    const q = i => clamp((t - 2.6 - i * .21) / 1.35), turned = leaves.reduce((s, _, i) => s + ease(q(i)), 0) / N;
    const tl = D * .5 * turned, tr = D - tl, BX = .13;
    bR.scale.set(PW - BX - .02, 1, Math.max(.01, tr - .02)); bR.position.set(BX + (PW - BX) / 2, 0, TH / 2 + tr / 2);
    bL.visible = turned > .03; bL.scale.set(PW - BX - .02, 1, Math.max(.01, tl - .02)); bL.position.set(-BX - (PW - BX) / 2, 0, TH / 2 + tl / 2);
    spine.position.set(-.02 * (1 - o), 0, (D + TH) / 2 * (1 - o) - .01 * o); spine.rotation.y = -Math.PI / 2 * (1 - o); spine.visible = true;
    topR.position.z = .13 * (1 - turned); topL.position.z = 0; topR.visible = o > .02; if (o <= .3) topR.position.z = -.02 + .13 * o / .3;
    topR.material.map = q(N - 1) > 0 ? pr : pm; topL.visible = q(0) >= 1 && q(N - 1) < 1;
    leaves.forEach((l, i) => { const e = q(i), v = e > 0 && (e < 1 || i === N - 1); l.a.visible = l.b.visible = v; if (v && e !== l.e) { bend(l.g, ease(e)); l.e = e; } l.a.position.z = l.b.position.z = .13 * (1 - turned) * (1 - e) + .004; });
    const c = ease((t - 1.4) / 2.6); G.position.x = -CW / 2 * (1 - c);
    const wide = 2.5 + 1.75 * ease((t - 1.2) / 1.2), port = cam.aspect < 1;
    let d = dist(wide, 3.05), f = now / 1000;
    const inn = out(t / 1.3); root.scale.setScalar(.82 + .18 * inn); root.position.y = (port ? .1 : .16) + Math.sin(f * .9) * .035 - (1 - inn) * .7; cv.style.opacity = clamp(t / .7);
    sx += (mx - sx) * .06; sy += (my - sy) * .06;
    root.rotation.set(-.36 + .06 * (1 - c) + sy * .06, (1 - c) * -.34 + sx * .11 + Math.sin(f * .5) * .015, 0);
    shade.scale.set(5.2 * (.55 + .45 * c), .9, 1);
    shade.position.y = port ? -2.7 : -2.15; const L = ease((t - 1.7) / 1.6); glow.intensity = L * (1.4 + Math.sin(f * 2.1) * .2) * (1 - .45 * ease((t - 5.4) / 1)); flare.material.opacity = L * (.30 - .18 * ease((t - 5.3) / 1.4)); flare.scale.set(1.5 + 2.6 * L, 4.4, 1);
    fx(f, L, port);
    [1, 2].forEach(i => hv[i - 1] += ((hov === i ? 1 : 0) - hv[i - 1]) * .12);
    cards.forEach(m => { const u = m.userData, a = pop((t - 5.2 - u.k * .16) / .9), v = clamp((t - 5.2 - u.k * .16) / .5); m.visible = v > .01; const h = hv[0]; m.scale.setScalar(.3 + .7 * a); m.position.set(u.x * (1 + h * .02) + (u.k - 1) * h * .1, u.y + Math.sin(f * 1.1 + u.k * 1.7) * .03 - (1 - v) * .3, u.z * a + .12 + h * .16); m.rotation.set(.1, (1 - a) * Math.PI * 1.5 + Math.sin(f * .7 + u.k) * .1, u.r * (1 + h * .35)); });
    coins.forEach(m => { const u = m.userData, a = pop((t - 5.35 - u.k * .16) / .9), v = clamp((t - 5.35 - u.k * .16) / .5); m.visible = v > .01; const h = hv[1]; m.scale.setScalar(.3 + .7 * a); m.position.set(u.x, u.y + Math.sin(f * 1.2 + u.k * 2) * .045, u.z * a + .15 + h * .16); m.rotation.set(Math.sin(f * .8 + u.k) * .13, (1 - a) * 9 + Math.sin(f * .9 + u.k * 2) * (.2 + h * .3), Math.sin(f * .5 + u.k) * .2); });
    dust.material.opacity = Math.max(ease((t + .5) / .6) * (1 - ease((t - 1.1) / .5)), ease((t - 1.8) / 1.4));
    seed.forEach((s, i) => { const life = (f * (.07 + s[1] * .1) + s[0]) % 1, a = s[2] * 6.283 + life * 2.4, r = (.1 + 2.5 * life * s[3]) * (.4 + .6 * c); pos[i * 3] = Math.cos(a) * r * 1.15; pos[i * 3 + 1] = (s[1] - .5) * 2.4 + Math.sin(a) * r * .35 + life * .7; pos[i * 3 + 2] = .15 + life * 2.1 * (.4 + s[3]); if (life > .92) pos[i * 3 + 2] = -50; if (t < 1.6) { const g = ease((t + .4 - s[0] * .5) / 1.3), z = 1 - g, a2 = s[2] * 6.283 + z * 3, ex = CW / 2 + (s[1] - .5) * CW * 1.05, ey = (s[3] - .5) * CH * 1.05, side = i % 2 ? Math.sign(s[1] - .5) : 0; pos[i * 3] = (side ? CW / 2 + side * CW * .53 : ex) + Math.cos(a2) * z * 3.4; pos[i * 3 + 1] = (side ? ey : Math.sign(s[3] - .5) * CH * .53) + Math.sin(a2) * z * 2.6; pos[i * 3 + 2] = .45 + z; } }); pg.attributes.position.needsUpdate = true;
    let lx = 0;
    if (dive) { const k = clamp((now - dive.at) / 900), e = k * k * (3 - 2 * k); d *= 1 - .74 * e; lx = dive.side * 1.02 * e; window.Sky?.dive(e); if (k > .45) document.getElementById('veil').className = 'on'; if (k >= 1) { const cb = dive.cb; dive = null; run = false; window.Sky?.dive(0); cb(); } }
    cam.position.set(lx, 0, d); cam.lookAt(lx, 0, 0);
    if (t > OPEN && !home.classList.contains('open')) home.classList.add('open');
  }
  const CUES = [[1.5, 'open'], ...[...Array(N).keys()].map(i => [2.75 + i * .21, 'leaf', i]), ...[0, 1, 2].map(k => [5.3 + k * .16, 'card', k]), ...[0, 1, 2].map(k => [5.62 + k * .16, 'coinpop', k]), [5.9, 'title']];   // 时间点 -> 音效
  function loop(now) { if (!run) return; requestAnimationFrame(loop); const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; if (document.hidden) return; if (window.Gate) { cv.style.opacity = 0; return; } const t1 = t; t = Math.min(t + dt * rate, END + 1); if (rate === 1) CUES.forEach(([c, k, a]) => { if (t1 < c && t >= c) { window.Sound?.play(k, a); if (k === 'open') window.Sky?.drop(0, 0, 1.05); if (k === 'title') window.Sky?.drop(0, .7, 1.2); } }); pose(now); ren.render(scene, cam); }
  const at = e => { const r = cv.getBoundingClientRect(), v = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), y = new T.Raycaster(); y.setFromCamera(v, cam); const h = y.intersectObjects([rear, lid, topR, leaves[N - 1].b, ...cards, ...coins].filter(o => o.visible), true)[0]; return h ? (G.worldToLocal(h.point.clone()).x < 0 ? 1 : 2) : 0; };
  home.addEventListener('pointermove', e => { mx = e.clientX / vw * 2 - 1; my = e.clientY / vh * 2 - 1; if (e.pointerType === 'mouse' && t > OPEN && !dive) { hov = e.target === cv ? at(e) : hov; cv.style.cursor = hov ? 'pointer' : ''; } });
  document.querySelectorAll('.pick a').forEach((a, i) => { a.addEventListener('pointerenter', () => hov = i + 1); a.addEventListener('focus', () => hov = i + 1); a.addEventListener('pointerleave', () => hov = 0); });
  cv.addEventListener('click', e => { if (t < OPEN) { rate = 5; t = Math.max(t, 1.5); window.Sky?.skip(); return; } const s = at(e); if (s) window.enter(s === 1 ? 'tarot' : 'liuyao'); });
  addEventListener('resize', () => { if (run) place(); });
  window.Book = {
    show(opened) { t = opened || still ? END : Math.min(t, END); if (!opened && !still && t >= END) t = END; rate = 1; dive = null; hov = 0; place(); if (!run) { run = true; prev = performance.now(); requestAnimationFrame(loop); } },
    hide() { if (!dive) run = false; },
    seek(x) { t = x; rate = 0; },
    replay() { t = -5; rate = 1; window.Sky?.replay(); window.Sound?.play('intro'); home.classList.remove('open'); },
    dive(side, cb) { if (dive) return; if (still) return cb(); if (t < OPEN) t = END; window.Sound?.play('dive'); dive = { side, cb, at: performance.now() }; }
  };
  body.classList.add('b3d'); if (body.dataset.v === "home") window.Book.show(home.classList.contains("open"));
}).catch(fail);
function fail(e) { console.warn('3D 书没能加载，改用平面版', e); body.classList.add('flat'); home.classList.add('open'); }
