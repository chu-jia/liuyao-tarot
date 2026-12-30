// 全站背景：真正的 3D 高斯泼溅。十几万颗椭球按镜头实时排序、带景深；开场先是一片旋转的星系，再聚成花岛，开书时书后绽开星河。
// 最上面盖一层会起涟漪的水面，把花、光和标题一起折射（带色散）
(() => {
  const cv = document.getElementById('sky'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return document.body.classList.add('nosky');
  const small = Math.min(innerWidth, innerHeight) < 560, Q = small ? .62 : 1, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const F = .466, D = 10, U = F * D;                            // 半视角正切、花岛距离；岛内 1 个单位 = 半个屏幕高
  let sd = 20261230; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a), gs = () => (rnd() + rnd() + rnd() - 1.5) / 1.5, pick = a => a[Math.floor(rnd() * a.length)];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const ramp = (a, t) => { t = cl(t) * (a.length - 1); const i = Math.min(a.length - 2, Math.floor(t)); return mix(a[i], a[i + 1], t - i); };
  // 长轴朝 x、薄轴朝 z 的朝向
  const basis = (X, Z) => { Z = norm(Z); X = norm(X.map((v, i) => v - Z[i] * dot(X, Z))); const Y = cross(Z, X), m = [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]], t = m[0] + m[4] + m[8]; let s;
    if (t > 0) { s = .5 / Math.sqrt(t + 1); return [(m[7] - m[5]) * s, (m[2] - m[6]) * s, (m[3] - m[1]) * s, .25 / s]; }
    if (m[0] > m[4] && m[0] > m[8]) { s = 2 * Math.sqrt(1 + m[0] - m[4] - m[8]); return [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
    if (m[4] > m[8]) { s = 2 * Math.sqrt(1 + m[4] - m[0] - m[8]); return [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
    s = 2 * Math.sqrt(1 + m[8] - m[0] - m[4]); return [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; };
  const any = n => Math.abs(n[1]) < .9 ? cross(n, [0, 1, 0]) : cross(n, [1, 0, 0]), ID = [0, 0, 0, 1];
  const h3 = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
  const noise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = t => t * t * (3 - 2 * t), a = s(x - i), b = s(y - j), c = s(z - k), L = (p, q, t) => p + (q - p) * t; return L(L(L(h3(i, j, k), h3(i + 1, j, k), a), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c); };
  const P = [], add = (p, s, q, c, a = .95, kind = 0) => P.push([p[0], p[1], p[2], 0, s[0], s[1], s[2], q[0], q[1], q[2], q[3], c[0], c[1], c[2], a, kind, rnd()]);

  // 光：左上方一束暖光，右侧和底部沉进暗处
  const SUN = norm([-.62, .66, .5]), WARM = [1.06, .89, .70];
  const lit = (c, n, ao = 1, p = [0, 0, 0]) => { const d = Math.max(0, dot(n, SUN)), r = Math.max(0, dot(n, [.75, .05, .3])), k = ao * (1 - .38 * cl((p[0] + .1) * .85)) * (1 - .55 * cl(-p[1] * 1.5)); return c.map((v, i) => v * (.15 + 1.1 * d * WARM[i] + .2 * r * [.8, .78, 1][i]) * k * (1 - .28 * cl(-p[0] - .3))); };

  // 岛的轮廓
  const edge = a => 1 + .10 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 7 + 2) + .04 * Math.sin(a * 13), RZ = .5;
  const top = (x, z) => .03 + .15 * Math.abs(x) ** 2.2 - .05 * z + (noise(x * 3 + 9, 0, z * 3) - .5) * .14;
  const deep = x => .26 + .5 * Math.max(0, 1 - Math.abs(x - .12) ** 1.25 * 1.15) + (noise(x * 4.5, 3, 1) - .5) * .3;
  const under = (a, t) => { const e = edge(a), x0 = Math.cos(a) * e, k = Math.max(0, 1 - t) ** .62, x = x0 * (.16 + .84 * k) + .1 * (1 - k), z = Math.sin(a) * e * RZ * (.12 + .88 * k), y = -t * deep(x) + (1 - t) * top(x0, z); const n = noise(x * 6, y * 7, z * 6) - .5, m = noise(x * 15, y * 12, z * 15) - .5, g = 1 + n * .34 + m * .13; return [x * g, y, z * g]; };

  // 岩石
  const ROCK = ['#1f140f', '#4a3223', '#86603f', '#c0956a', '#ecc896'].map(hex);
  for (let i = 0; i < 42000 * Q; i++) {
    const a = rnd() < .7 ? rnd() * Math.PI * 1.3 - Math.PI * .15 : rnd() * 6.283, t = rnd() ** .85, p = under(a, t), u = under(a + .035, t), v = under(a, Math.min(1, t + .03)); let n = norm(cross(u.map((x, j) => x - p[j]), v.map((x, j) => x - p[j]))); if (dot(n, [Math.cos(a), -.25, Math.sin(a)]) < 0) n = n.map(x => -x);
    const c = noise(p[0] * 9, p[1] * 22, p[2] * 9), crack = cl((noise(p[0] * 20 + 4, p[1] * 9, p[2] * 20) - .22) * 3.2, .3, 1), s = rr(.0028, .0068);
    n = norm(n.map(x => x + gs() * .4)); add(p, [s * 1.25, s * .95, s * .3], basis(any(n), n), lit(ramp(ROCK, .24 + c * .95 + gs() * .5), n, crack * 1.7 * rr(.6, 1.15), p), .97);
  }
  for (let i = 0; i < 6000 * Q; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * .98, x = Math.cos(a) * r * edge(a), z = Math.sin(a) * r * RZ * edge(a), n = norm([gs() * .5, 1, gs() * .5]), s = rr(.007, .015), p = [x, top(x, z), z]; add(p, [s * 1.6, s, s * .4], basis(any(n), n), lit(ramp(ROCK, rr(.15, .7)), n, .8, p)); }

  // 苔藓：一团团向外长的细绒
  const MOSS = ['#17180a', '#3b3f12', '#6d7020', '#a39c36', '#dcc873'].map(hex);
  const moss = (c, R, n, flat = .8, pal = MOSS) => { for (let i = 0; i < n * Q; i++) { const v = norm([gs(), gs() + .15, gs() + .25]), q = R * rr(.72, 1.05) * (1 + (noise(c[0] * 9 + v[0] * 4, v[1] * 4, v[2] * 4) - .5) * .5), p = [c[0] + v[0] * q, c[1] + v[1] * q * flat, c[2] + v[2] * q], d = norm(v.map(x => x + gs() * 1.1)), s = rr(.0022, .0045), k = Math.max(0, dot(v, SUN)); add(p, [s * 2.6, s * .62, s * .62], basis(d, any(d)), lit(ramp(pal, .22 + k * .55 + gs() * .22), norm(v.map((x, j) => x + SUN[j] * .35)), .75 + .25 * v[1], p), .92, 1.004); } };
  for (let i = 0; i < 62; i++) { const a = rnd() * 6.283, r = Math.sqrt(rr(.12, 1)), x = Math.cos(a) * r * .98, z = Math.sin(a) * r * RZ, R = rr(.05, .115); moss([x, top(x, z) + R * .15, z], R, 420, .7); }
  for (let i = 0; i < 34; i++) { const a = rr(.05, 3.1), t = rnd() ** 1.8 * .62, p = under(a, t), R = rr(.035, .085); moss([p[0], p[1], p[2] + .005], R, 300, 1.1); }

  // 花
  const petal = (o, d, n, L, w, cols, sway, ao = 1) => { const q = basis(d, n); const e = cross(n, d), tn = gs() * .1; for (const [t, g, a, b] of [[.22, 0, .15, .34], [.5, -.42, .16, .34], [.5, .42, .16, .34], [.76, -.62, .1, .27], [.78, 0, .12, .36], [.76, .62, .1, .27], [.95, -.3, .045, .26], [.95, .3, .045, .26]]) { const p = o.map((v, i) => v + d[i] * L * t + e[i] * w * g + n[i] * L * (.16 * t * t + .10 * g * g)), m = norm(n.map((x, i) => x + SUN[i] * .25 - e[i] * g * .5)); add(p, [L * a, w * b, L * .02], q, lit(ramp(cols, .02 + t * t * .86 + tn), m, ao * (.42 + .58 * t), p), .95, sway); } };
  const frameOf = f => { f = norm(f); const a = norm(any(f)); return [a, cross(f, a), f]; };
  const PEACH = ['#8a3a3a', '#d9796b', '#eb9c88', '#f7c4b0', '#ffe2d2'].map(hex), ROSE = ['#5d1a2b', '#a63e52', '#d3727c', '#eda6a4', '#fbd3c8'].map(hex), WINE = ['#2c0710', '#6b1424', '#a32a38', '#cf5454', '#ee9684'].map(hex), IVORY = ['#b98a62', '#e9cba4', '#f9e8cf', '#fffaf0'].map(hex);
  const peony = (c, face, R, cols, sway = 1.004) => { const [a, b, f] = frameOf(face); [[11, .08, 1], [11, .36, .95], [10, .64, .84], [9, .9, .7], [8, 1.12, .55], [6, 1.3, .42], [4, 1.46, .3]].forEach(([n, up, k], l) => { for (let j = 0; j < n; j++) { const g = j * 6.283 / n + l * .7 + gs() * .16, u = up + gs() * .12, r = a.map((v, i) => v * Math.cos(g) + b[i] * Math.sin(g)), d = norm(r.map((v, i) => v * Math.cos(u) + f[i] * Math.sin(u))), m = norm(r.map((v, i) => -v * Math.sin(u) + f[i] * Math.cos(u))); petal(c.map((v, i) => v + f[i] * R * .07 * l), d, m, R * k * rr(.9, 1.1), R * .27 * (.6 + k * .4), cols, sway, .98 - .05 * l); } }); };
  const pompon = (c, R, cols, n = 230) => { for (let i = 0; i < n * Q; i++) { const v = norm([gs(), gs() + .2, gs() + .3]), s = R * rr(.05, .11), p = c.map((x, j) => x + v[j] * R * rr(.8, 1.06)); add(p, [s, s * .85, s * .55], basis(any(v), v), lit(ramp(cols, .3 + .45 * Math.max(0, dot(v, SUN)) + gs() * .2), v, .8 + .2 * v[1], p), .95, 1.003); } };
  const stem = (p, q, sway, w = .0026) => { const m = [(p[0] + q[0]) / 2 + (q[0] - p[0]) * .35, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], B = t => p.map((v, i) => v * (1 - t) ** 2 + 2 * m[i] * t * (1 - t) + q[i] * t * t); for (let j = 0; j < 22; j++) { const t = j / 21, a = B(t), b = B(t + .02), d = norm(b.map((v, i) => v - a[i])); add(a, [.017, w, w], basis(d, any(d)), lit(mix(hex('#5c6420'), hex('#b3ad4e'), t), norm([-.5, .4, .8]), 1, a), .95, 1 + sway * t); } };
  const cosmos = (c, face, R, cols, sway) => { const [a, b, f] = frameOf(face), n = 9; for (let j = 0; j < n; j++) { const g = j * 6.283 / n, u = .2 + gs() * .1, r = a.map((v, i) => v * Math.cos(g) + b[i] * Math.sin(g)); petal(c, norm(r.map((v, i) => v * Math.cos(u) + f[i] * Math.sin(u))), norm(r.map((v, i) => -v * Math.sin(u) + f[i] * Math.cos(u))), R, R * .24, cols, sway); } for (let i = 0; i < 40; i++) { const v = norm([gs(), gs(), gs()]), q = R * .17; add(c.map((x, k) => x + f[k] * R * .16 + v[k] * q), [R * .035, R * .035, R * .035], ID, lit(ramp(['#7a4a10', '#d79a2c', '#ffdf86'].map(hex), rnd()), norm(v.map((x, k) => x + f[k])), 1, c), 1, sway); } };
  const seat = (x, z, h = 0) => [x, top(x, z) + h, z];
  // 两侧花多而高，中间留给书
  [[-.98, .12, .15, PEACH], [-.8, .3, .13, ROSE], [-.62, .4, .1, PEACH], [-.7, .02, .16, ROSE], [-.42, .46, .085, ROSE], [.96, .1, .14, ROSE], [.8, .32, .13, PEACH], [.6, .42, .1, ROSE], [.72, -.02, .17, PEACH], [.4, .47, .08, PEACH], [-.2, .5, .07, PEACH], [.14, .5, .065, ROSE], [1.04, .28, .1, WINE], [-.52, -.12, .13, PEACH], [.5, -.14, .14, ROSE]].forEach(([x, z, R, c]) => peony(seat(x, z, R * .55), [x * .45 - .15, .55 + gs() * .2, .9], R, c));
  for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, x = s * rr(.3, 1.04), z = rr(-.1, .47), R = rr(.032, .066); pompon(seat(x, z, R * .7), R, pick([WINE, WINE, ROSE, PEACH])); }
  for (let i = 0; i < 9; i++) { const a = rr(.35, 2.8), p = under(a, rr(.18, .6)); i % 3 ? pompon([p[0], p[1], p[2] + .02], rr(.03, .05), pick([WINE, ROSE])) : peony([p[0], p[1], p[2] + .03], [p[0] * .4, .1, 1], rr(.06, .085), ROSE); }
  [[-.9, .1, .62, .1, IVORY], [-.66, -.1, .8, .085, PEACH], [-1.06, .06, .42, .08, IVORY], [.88, .02, .7, .1, IVORY], [.64, -.1, .86, .08, IVORY], [1.05, .1, .46, .085, PEACH], [-.44, -.2, .62, .07, IVORY], [.42, -.2, .66, .07, PEACH]].forEach(([x, z, h, R, c]) => { const p = seat(x, z), q = [x * 1.12 + gs() * .06, p[1] + h, z + .06]; stem(p, q, .035); cosmos(q, [x * .3 - .3, .3 + gs() * .2, 1], R, c, 1.035); });
  for (let i = 0; i < 26 * Q; i++) { const s = i % 2 ? 1 : -1, x = s * rr(.25, 1.05), p = seat(x, rr(-.3, .12)), h = rr(.14, .34), q = [x + gs() * .1, p[1] + h, p[2] + gs() * .05]; stem(p, q, .02, .0018); pompon(q, rr(.014, .024), pick([PEACH, IVORY, WINE]), 60); }

  // 水晶
  const crystal = (b, d, L, w) => { const [a, c, f] = frameOf(d); for (let k = 0; k < 6; k++) { const g = k * 1.0472, n0 = a.map((v, i) => v * Math.cos(g) + c[i] * Math.sin(g)), e = cross(f, n0); if (n0[2] < -.35) continue; const br = .35 + .9 * Math.max(0, dot(n0, SUN)) + .3 * rnd();
    for (let i = 0; i < 230 * Q; i++) { const t = rnd() ** .8 * 1.28, tip = Math.max(0, t - 1) / .28, W = w * (1 - tip), u = gs() * .56 * W, p = b.map((v, j) => v + f[j] * L * t * .8 + n0[j] * W * .87 + e[j] * u), n = tip ? norm(n0.map((v, j) => v + f[j] * .8)) : n0, s = w * rr(.12, .24), vein = noise(t * 9 + k * 3, u / w * 3, k), col = mix(mix(hex('#2e1c14'), hex('#d9b48a'), cl(br * .55 + vein * .7 - .32)), hex('#6f9fd8'), cl((vein - .62) * 2.4) * .7); add(p, [s * 1.9, s * .7, s * .14], basis(f, n), col.map(v => v * (.8 - .3 * cl(p[0]))), .42); } 
    for (let i = 0; i < 18; i++) { const t = i / 17, p = b.map((v, j) => v + f[j] * L * t * .8 + n0[j] * w * .93 + e[j] * w * .52); add(p, [L * .035, w * .022, w * .02], basis(f, n0), [1, .93, .78].map(v => v * (.3 + .5 * cl(br))), .6); } } };
  [[-.36, .4, [-.3, 1, .1], .2, .035], [-.29, .43, [.05, 1, .12], .28, .045], [-.22, .46, [.35, 1, .1], .16, .03], [.3, .42, [.25, 1, .1], .22, .04], [.37, .45, [.6, 1, .15], .14, .028], [-.86, .22, [-.5, 1, .1], .2, .035]].forEach(([x, z, d, L, w]) => crystal(seat(x, z, -.02), d, L, w));

  // 光束里的浮尘、慢慢落下的花瓣（贴着画面分布，不跟着岛走）
  for (let i = 0; i < 150; i++) { const d = rr(4, 12), s = rnd() ** 3 * .02 + .006; add([rr(-1.05, 1.05), rr(-.9, 1), -d], [s, s, s], ID, pick([[1, .82, .58], [1, .9, .74]]), rr(.25, .8), 2); }
  for (let i = 0; i < 26; i++) { const d = rr(4, 10), s = rr(.014, .028); add([rr(-1.1, 1.1), 0, -d], [s * 1.5, s, s * .2], norm([gs(), gs(), gs(), gs() + .2]), lit(ramp(PEACH, rr(.35, .8)), [-.5, .6, .6]), .9, 3); }

  const GC = ['#fff4dc', '#ffd9a0', '#f7a98c', '#e07f94', '#8f86d8', '#6fc3cf'].map(hex);
  for (let i = 0; i < 15000 * Q; i++) { const r = rnd() ** .72, arm = i % 3, a = arm * 2.0944 + 4.6 * Math.log(r + .12) + gs() * (.5 + .25 / (r + .2)) * (rnd() < .25 ? 2.4 : .55), big = rnd() < .05; add([r, a, gs() * .05 * (1.1 - r)], big ? [.05, .035, .02].map(v => v * rr(.7, 1.8)) : [1.15, 1, .8].map(v => v * rr(.0014, .004)), norm([gs(), gs(), gs(), 1]), ramp(GC, cl(r * 1.02 + gs() * .22)), big ? rr(.02, .045) : rr(.3, .9), 4); }

  P.sort(() => rnd() - .5);
  const N = P.length, TW = 1024, TH = Math.ceil(N * 4 / TW), data = new Float32Array(TW * TH * 4), px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N), pk = new Uint8Array(N);
  P.forEach((p, i) => { data.set([p[0], p[1], p[2], p[15], p[4], p[5], p[6], p[16], p[7], p[8], p[9], p[10], p[11], p[12], p[13], p[14]], i * 16); px[i] = p[0]; py[i] = p[1]; pz[i] = p[2]; pk[i] = p[15]; }); P.length = 0;
  // 按当前镜头角度由远到近排序（计数排序，十几万颗约几毫秒）
  const order = new Uint32Array(N), key = new Uint16Array(N), bins = new Uint32Array(4097); let sy = 99, sp = 0;
  const sort = (yaw, pitch, S) => { const cy = Math.cos(yaw), sn = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), a = -cx * sn, c = cx * cy; bins.fill(0);
    for (let i = 0; i < N; i++) { const z = pk[i] === 4 ? -2.2 : pk[i] >= 2 ? (pz[i] + D) / U / S : a * px[i] + sx * py[i] + c * pz[i], k = z < -2.4 ? 0 : z > 2.4 ? 4095 : ((z + 2.4) * 853) | 0; key[i] = k; bins[k + 1]++; }
    for (let k = 0; k < 4096; k++) bins[k + 1] += bins[k]; for (let i = 0; i < N; i++) order[bins[key[i]]++] = i; sy = yaw; sp = pitch; };

  const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 c;layout(location=1) in uint id;uniform highp sampler2D DT;
uniform vec2 R;uniform float T,G;uniform vec4 B,C;uniform vec2 A,Z;out vec2 v;out vec4 o;out float gw;
mat3 rot(vec4 q){vec3 a=q.xyz+q.xyz,x=q.xyz*a,w=q.w*a;float xy=q.x*a.y,xz=q.x*a.z,yz=q.y*a.z;return mat3(1.-x.y-x.z,xy+w.z,xz-w.y,xy-w.z,1.-x.x-x.z,yz+w.x,xz+w.y,yz-w.x,1.-x.x-x.y);}
float h1(float n){return fract(sin(n)*43758.5453);}
vec3 disc(float r,float a,float h,float R0){vec3 g=vec3(cos(a)*r,sin(a)*r,h);float t=1.12,c=cos(t),s=sin(t);g=vec3(g.x,g.y*c-g.z*s,g.y*s+g.z*c);float u=-.36;return vec3(g.x*cos(u)-g.y*sin(u),g.x*sin(u)+g.y*cos(u),g.z)*R0;}
void main(){int I=int(id)*4,X=I%1024,Yy=I/1024;vec4 t0=texelFetch(DT,ivec2(X,Yy),0),t1=texelFetch(DT,ivec2(X+1,Yy),0),q=texelFetch(DT,ivec2(X+2,Yy),0),col=texelFetch(DT,ivec2(X+3,Yy),0);vec3 p=t0.xyz,s=t1.xyz;
 float as=R.x/R.y,sd=t1.w,kd=t0.w;vec3 e,sc=s;vec4 qq=q;float al=col.a;mat3 V=mat3(1.);gw=0.;vec3 cl=col.rgb;float bk=1.;
 if(kd<1.9){vec3 w=p.xyz;if(kd>.5){float a=kd-1.;w.x+=sin(T*.8+p.x*3.+p.z*4.)*a;w.y+=sin(T*1.1+p.x*5.)*a*.25;}
  float cy=cos(A.x),sy=sin(A.x),cx=cos(A.y),sx=sin(A.y);V=mat3(cy,sx*sy,-cx*sy,0.,cx,sx,sy,-sx*cy,cx*cy);e=V*w*B.z*${U}+vec3(B.xy*${U},-${D}.+B.w);sc*=B.z*${U};}
 else if(kd>3.5){float r=p.x,w=C.x;if(w<.003){gl_Position=vec4(2.,2.,2.,1.);return;}float a=p.y+T*.10/(r+.30)-(1.-w)*5.*(1.-r*.5);e=disc(r*(.10+.90*w)*(1.+C.z*.35*sin(r*9.-C.z*4.)),a,p.z+C.z*.10*(sd-.5),C.w*${U})+vec3(0.,C.y*${U},-${D}.-1.2);sc*=C.w*${U}*(1.+C.z*.5);cl=mix(cl,vec3(1.,.93,.78),C.z*.6);al*=smoothstep(0.,.25,w)*(.34+.12*C.z)*clamp(as*.6,.4,1.)*(.55+.45*sin(T*(.8+sd*2.)+sd*80.));gw=1.;}
 else{float d=-p.z;e=vec3(p.x*as*${F}*d,p.y*${F}*d,p.z);
  if(kd<2.5){e.x+=sin(T*.11+sd*40.)*d*.05;e.y+=sin(T*.09+sd*70.)*d*.05;al*=.15+.85*pow(.5+.5*sin(T*(.4+sd)+sd*90.),2.);al*=smoothstep(1.5,-.6,p.x-p.y*.8);}
  else{float l=fract(sd*7.3+T*(.012+sd*.014));e.y=mix(d*.55,-d*.55,l);e.x+=sin(T*.4+sd*40.)*d*.05;float a=T*(.4+sd*.7)+sd*20.;qq=normalize(vec4(sin(a),cos(a*.8),sin(a*.6),cos(a)));}}
 float z=-e.z;if(z<.5||al<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
 float f=1./${F};mat3 Q=rot(qq);
 // 开场：每一颗点先在一片旋转的星系里，再各自沿弧线飞回花岛上的位置
 if(G<1.&&kd<1.9){float ix=float(id)*.0137,h=h1(ix+1.3),r=.05+1.1*pow(h1(ix*1.7+4.1),.66),a=floor(h*3.)*2.0944+4.2*log(r+.12)+(h1(ix*2.3+7.)+h1(ix*3.1+2.)-1.)*(.55+.22/(r+.2))+T*.32/(r+.35)-G*2.6;
  float lag=(p.x+1.)*.10+sd*.16,m=clamp((G-.38-lag)/.34,0.,1.);m=m*m*(3.-2.*m);vec3 w0=disc(r,a,(h1(ix*4.7)-.5)*.10*(1.2-r),max(min(1.5,as*1.05),.78)*${U})+vec3(0.,.02*${U},-${D}.);
  float sw=sin(m*3.1416);e=mix(w0,e,m)+vec3(cos(sd*40.+m*4.)*.32,sin(sd*70.+m*3.)*.30+.12,sin(sd*30.)*.4)*sw*${U}*.55;z=-e.z;
  float g=smoothstep(.55,1.,m),tw=.45+.55*sin(T*(1.+sd*3.)+sd*90.);sc=mix(vec3(.0017+.0060*pow(h1(ix*5.9),14.))*${U}*(1.+sw*.8),sc,g);
  vec3 gc=mix(mix(vec3(1.,.94,.82),vec3(1.,.72,.48),smoothstep(.1,.45,r)),mix(vec3(.88,.46,.52),vec3(.46,.56,.86),smoothstep(.7,1.1,r)),smoothstep(.4,.8,r));cl=mix(gc*1.1,cl,g);al=mix(step(h1(ix*6.7),.6)*(.16+.6*pow(h1(ix*5.9),14.))*clamp(as*.55,.27,1.)*tw*(1.-.35*m)*smoothstep(0.,.16,G+.02-r*.05),al,g);gw=1.-g;}
 else if(G<1.)al*=smoothstep(.3,.8,G);
 if(z<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
 mat3 M=V*Q;M[0]*=sc.x;M[1]*=sc.y;M[2]*=sc.z;
 float coc=min(Z.y*abs(z-Z.x)/z,.05);
 vec3 j0=vec3(f/z,0.,f*e.x/(z*z)),j1=vec3(0.,f/z,f*e.y/(z*z));vec3 a0=j0*M,a1=j1*M;
 float mn=.9/R.y,s0=(dot(a0,a0)+mn*mn)*(dot(a1,a1)+mn*mn);mn=sqrt(mn*mn+coc*coc);float a=dot(a0,a0)+mn*mn,b=dot(a0,a1),c2=dot(a1,a1)+mn*mn;al*=pow(clamp(sqrt(s0/(a*c2)),.02,1.),gw>.5?1.:.45);float m=.5*(a+c2),r=length(vec2(.5*(a-c2),b)),l1=m+r,l2=max(m-r,mn*mn*.5);
 vec2 dir=abs(b)<1e-9?(a>=c2?vec2(1.,0.):vec2(0.,1.)):normalize(vec2(b,l1-a));
 vec2 n=e.xy*f/z+(c.x*sqrt(l1)*dir+c.y*sqrt(l2)*vec2(dir.y,-dir.x))*2.6;v=c*2.6;
 o=vec4(cl,al);gl_Position=vec4(n.x/as,n.y,0.,1.);}`;
  const FS = `#version 300 es
precision mediump float;in vec2 v;in vec4 o;in float gw;out vec4 f;void main(){float a=min(1.,o.a*(exp(-.5*dot(v,v))-.034)*2.1);if(a<.004)discard;f=vec4(o.rgb*a,a*(1.-.85*gw));}`;
  const QV = `#version 300 es
in vec2 c;void main(){gl_Position=vec4(c,0.,1.);}`;
  const BF = `#version 300 es
precision highp float;uniform vec2 R;uniform float G,T;out vec4 f;void main(){vec2 n=gl_FragCoord.xy/R*2.-1.;float as=R.x/R.y;vec2 p=vec2(n.x*as,n.y),l=p-vec2(-as*.92,1.02);
 float d=length(l*vec2(.8,1.)),an=atan(l.y,l.x),ray=1.;
 vec3 c=vec3(.034,.021,.020);c+=vec3(.60,.385,.265)*exp(-d*1.35)*ray;c+=vec3(.22,.17,.13)*exp(-d*3.2);c+=vec3(.09,.035,.04)*exp(-length(p-vec2(as*.5,-.2))*1.6);
 float g=smoothstep(.34,1.,G),nb=smoothstep(0.,.2,G)*(1.-smoothstep(.45,.85,G));vec2 k=vec2(p.x*.94+p.y*.34,(p.y*.94-p.x*.34)*2.1);f=vec4(mix(vec3(.018,.012,.014),c,g*g*(3.-2.*g))+nb*(vec3(.34,.19,.11)*exp(-length(k)*3.4)+vec3(.10,.045,.06)*exp(-length(k)*1.5)),1.);}`;
  // 水面：若干滴雨的波纹叠加成法线，用它去折射花岛和标题
  const K = small ? 9 : 13;
  const WF = `#version 300 es
precision highp float;uniform vec2 R;uniform sampler2D S,H;uniform vec4 P[${K}];uniform vec4 B;uniform float T,G,E,O;out vec4 f;
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec2 uv=gl_FragCoord.xy/R,n=uv*2.-1.;float as=R.x/R.y;vec2 p=vec2(n.x*as,n.y),w=vec2(0.);float cr=0.;
 for(int i=0;i<${K};i++){vec4 q=P[i];if(q.w<=0.)continue;vec2 d=p-q.xy;float l=length(d)+1e-4,r=q.z*.30,x=l-r;if(abs(x)>.34)continue;
  float en=exp(-x*x*95.)*q.w*exp(-q.z*.85)*smoothstep(0.,.12,q.z),ph=x*74.;w+=d/l*cos(ph)*en;cr+=sin(ph)*en;}
 w+=O*.10*vec2(sin(p.y*7.+T*.5)+sin(p.x*4.-T*.33),cos(p.x*6.+T*.42)+sin(p.y*5.+T*.27));
 vec2 u=uv+w*vec2(.030/as,.030);vec2 ca=w*vec2(.0065/as,.0065);vec3 c=vec3(texture(S,u+ca).r,texture(S,u).g,texture(S,u-ca).b);
 vec3 bl=textureLod(S,u,3.).rgb*.45+textureLod(S,u+.006,4.5).rgb*.35+textureLod(S,u-.006,6.).rgb*.35;c+=min(max(bl-.17,0.),1.2)*.5;
 c=mix(c,vec3(.72)+.28*(1.-exp(-(c-.72)*1.9)),step(.72,c));
 // 标题：没定下来之前像隔着晃动的水，定下来后清楚
 if(E>0.){vec2 t=p+w*.022;float k=1.-E;t+=k*k*.16*vec2(sin(t.y*26.+T*2.1)+.6*sin(t.y*61.-T*1.7+t.x*9.),.8*cos(t.x*22.+T*1.6)+.5*sin(t.x*47.+T*2.3));
  vec2 h=vec2((t.x-B.x)/B.z*.5+.5,(t.y-B.y)/B.w*.5+.5);if(h.x>0.&&h.x<1.&&h.y>0.&&h.y<1.){float a=texture(H,h).r,sh=textureLod(H,h,3.2).r;vec3 ink=mix(vec3(1.,.84,.60),vec3(1.,.98,.93),smoothstep(-.3,.9,.5+(h.y-.5)*.9+(.35-h.x)*.8));
   ink+=vec3(.5,.4,.28)*exp(-pow((h.x-fract(T*.07)*2.4+.7)*7.,2.));float s=smoothstep(0.,.5,E);c=mix(c,c*.28,min(1.,sh*1.5)*s*.8);c=mix(c,ink,a*s);}}
 // 波峰的反光：暖光从左上来
 float hi=max(0.,dot(w,normalize(vec2(-1.,1.)))),near=.25+.75*exp(-length(p-vec2(-as,1.))*.8);c+=vec3(1.,.80,.58)*(pow(hi,1.6)*.55*near+pow(hi,5.)*1.1);c*=1.-.30*max(0.,-cr);
 float vg=smoothstep(1.75,.35,length(n*vec2(.86,1.)));c*=mix(.62,1.,vg);f=vec4(c+(hs(gl_FragCoord.xy+fract(T)*61.)-.5)/62.*(.5+c.r),1.);}`;
  const prog = (a, b) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, 'c'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const ps = prog(VS, FS), pb = prog(QV, BF), pw = prog(QV, WF); if (!ps || !pb || !pw) return document.body.classList.add('nosky');
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const ob = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ob); gl.bufferData(gl.ARRAY_BUFFER, order, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_INT, 0, 0); gl.vertexAttribDivisor(1, 1);
  const tD = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tD); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TW, TH, 0, gl.RGBA, gl.FLOAT, data);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const mkT = min => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const tS = mkT(gl.LINEAR_MIPMAP_LINEAR), tH = mkT(gl.LINEAR_MIPMAP_LINEAR), fb = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.generateMipmap(gl.TEXTURE_2D);

  const HDR = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'), IF = HDR ? gl.RGBA16F : gl.RGBA, IT = HDR ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
  let res = small ? 1 : .9, sw = 2, sh = 2, lastS = -1e9, last = 0, t0 = 0, dirty = 1, slow = 0, cnt = 0, gx = 0, gy = 0, tx = 0, ty = 0, dive = 0, box = null, tAt = 0, tOn = false, bt = -9, nextDrop = 0, testing = null;
  const drops = [], view = () => document.body.dataset.v === 'home';
  const size = () => { const W = innerWidth, H = innerHeight, k = Math.min(devicePixelRatio || 1, 2) * Math.min(1, 1900 / (Math.max(W, H) * Math.min(devicePixelRatio || 1, 2))), s = res * Math.min(devicePixelRatio || 1, 1.4) * Math.min(1, 1500 / Math.max(W, H));
    cv.width = Math.max(2, W * k); cv.height = Math.max(2, H * k); sw = Math.max(2, Math.round(W * s)); sh = Math.max(2, Math.round(H * s));
    gl.bindTexture(gl.TEXTURE_2D, tS); gl.texImage2D(gl.TEXTURE_2D, 0, IF, sw, sh, 0, gl.RGBA, IT, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tS, 0); lastS = -1e9; dirty = 1; };
  addEventListener('resize', size); size();
  const drop = (x, y, a = 1) => { if (still) return; drops.push({ x, y, a, t: performance.now() }); if (drops.length > K) drops.shift(); };
  const toP = e => [(e.clientX / innerWidth * 2 - 1) * innerWidth / innerHeight, 1 - e.clientY / innerHeight * 2];
  let lx = 0, ly = 0, lt = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (view() && Math.hypot(e.clientX - lx, e.clientY - ly) > 70 && e.timeStamp - lt > 130) { lx = e.clientX; ly = e.clientY; lt = e.timeStamp; drop(...toP(e), .42); } });
  addEventListener('pointerdown', e => { if (view()) drop(...toP(e), 1.15); });
  const scene = (t, G) => {
    const as = innerWidth / innerHeight, port = as < 1, e = dive * dive, S = port ? Math.min(.66, as * 1.04) : Math.min(1.12, as * .74), inn = 1 - (1 - G) ** 3;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, sw, sh); gl.disable(gl.BLEND); gl.useProgram(pb.p); gl.uniform2f(pb.u.R, sw, sh); gl.uniform1f(pb.u.G, G); gl.uniform1f(pb.u.T, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const io = x => (x = cl(x), x * x * x * (x * (6 * x - 15) + 10)), fly = io((G - .36) / .64), yaw = gx * .42 + (still ? 0 : Math.sin(t * .16) * .1) - (1 - fly) * 1.15, pit = .2 + gy * .1 + (1 - fly) * .16, dol = e * 3 + (1 - fly) * 3.4;
    if (Math.abs(yaw - sy) > .02 || Math.abs(pit - sp) > .03) { sort(yaw, pit, S); gl.bindBuffer(gl.ARRAY_BUFFER, ob); gl.bufferSubData(gl.ARRAY_BUFFER, 0, order); }
    const o1 = still ? 1 : cl((bt - 1.5) / 1.9), ow = 1 - (1 - o1) ** 3, ob1 = still ? 0 : Math.exp(-(((bt - 2.15) / .75) ** 2));
    gl.enable(gl.BLEND); gl.useProgram(ps.p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tD); gl.uniform1i(ps.u.DT, 1); gl.activeTexture(gl.TEXTURE0); gl.uniform2f(ps.u.R, sw, sh); gl.uniform1f(ps.u.T, t); gl.uniform1f(ps.u.G, G);
    gl.uniform4f(ps.u.B, 0, (port ? -.38 : -.27) + (still ? 0 : Math.sin(t * .5) * .012), S, dol); gl.uniform2f(ps.u.A, yaw, pit);
    gl.uniform4f(ps.u.C, ow, port ? .10 : .06, ob1, port ? as * 1.12 : Math.min(1.3, as * .78)); gl.uniform2f(ps.u.Z, D - dol - (1 - fly) * 1.2, .012 + .10 * (1 - fly) * fly * 2 + e * .1);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N); gl.bindTexture(gl.TEXTURE_2D, tS); gl.generateMipmap(gl.TEXTURE_2D);
  };
  const water = (now, t, G) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(pw.p); const u = pw.u, a = new Float32Array(K * 4); drops.forEach((d, i) => { const g = (now - d.t) / 1000; a.set([d.x, d.y, g, g < 5 ? d.a : 0], i * 4); });
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tS); gl.uniform1i(u.S, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tH); gl.uniform1i(u.H, 1); gl.activeTexture(gl.TEXTURE0);
    const x = still ? 1 : cl((now - tAt) / 2600), E = tOn && box && view() ? 1 - (1 - x) ** 2.4 : 0;
    gl.uniform2f(u.R, cv.width, cv.height); gl.uniform4fv(u.P, a); gl.uniform1f(u.T, t); gl.uniform1f(u.G, G); gl.uniform1f(u.E, E); gl.uniform1f(u.O, still ? 0 : .5); if (box) gl.uniform4f(u.B, ...box); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const DUR = 6600, line = document.getElementById('line'), words = '先在心里，想好一个问题';
  const say = G => { line.textContent = words; line.className = G > .36 || G <= .05 ? 'off' : ''; };
  const rain = (now, home) => { if (still || now < nextDrop) return; const as = innerWidth / innerHeight; nextDrop = now + (window.Gate ? 1100 : home ? 520 : 1500) * (.6 + Math.random() * .9); let x, y, n = 0; do { x = (Math.random() * 2 - 1) * as; y = Math.random() * 2 - 1; } while (home && !window.Gate && Math.abs(x) < as * .55 && Math.abs(y) < .45 && n++ < 6); drop(x, y, .3 + Math.random() * .6); };
  const f = now => {
    requestAnimationFrame(f); if (testing) return; if (window.Gate) t0 = now; const home = view(), G = still ? 1 : Math.min(1, (now - t0) / DUR), gap = home ? 0 : 40;
    if (document.hidden || (still && !dirty) || (now - last < gap && !dirty)) return;
    const dt = now - last, t = now / 1000 + 30; last = now; dirty = 0; if (home) say(window.Gate ? 0 : G); rain(now, home);
    gx += (tx - gx) * .04; gy += (ty - gy) * .04;
    if (now - lastS >= (G < 1 || dive ? 15 : home ? 30 : 220)) { lastS = now; scene(t, G); } water(now, t, G);
    if (home && dt < 400) { slow += dt > 42 ? 1 : 0; if (++cnt === 36) { if (slow > 16 && res > .42) { res *= .78; size(); } slow = cnt = 0; } }   // 掉帧就自动降低清晰度
  };
  window.Sky = { N, drop, open(t) { bt = t; }, replay() { t0 = performance.now(); }, skip() { t0 = -1e9; }, dive(k) { dive = k; },
    title(c, b) { box = b; gl.bindTexture(gl.TEXTURE_2D, tH); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); dirty = 1; },
    titleOn(v) { if (v && !tOn) tAt = performance.now(); tOn = v; dirty = 1; },
    // 逐帧检查用：指定开场进度、标题进度和雨滴
    test(G, t = 40, ds = [], E = 1) { testing = 1; const n = performance.now(); drops.length = 0; ds.forEach(d => drops.push({ x: d[0], y: d[1], a: d[3], t: n - d[2] * 1000 })); tOn = E > 0; tAt = n - E * 2600; scene(t, G); water(n, t, G); }, live() { testing = null; } };
  t0 = /tarot|liuyao/.test(location.hash) ? -1e9 : performance.now(); requestAnimationFrame(f); document.body.classList.add('sky-on');
})();
