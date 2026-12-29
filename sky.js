// 全站背景：3D 高斯泼溅（每个点是一枚有朝向、有长短轴的三维高斯椭球，投影成屏幕椭圆后由远到近混合）
// 场景由程序生成：云海、月亮、浮岛花树、水面、花丛、紫藤与飘落的花瓣
(() => {
  const cv = document.getElementById('sky'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return document.body.classList.add('nosky');
  const small = Math.min(innerWidth, innerHeight) < 560, Q = small ? .6 : 1, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const F = .466, HZ = -.36, SEA = -1.3;                       // 半视角正切、地平线位置、水面高度
  let sd = 20261230; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a), gs = () => (rnd() + rnd() + rnd() - 1.5) / 1.5, pick = a => a[Math.floor(rnd() * a.length)];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), cl = x => Math.min(1, Math.max(0, x));
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  // 把椭球的某个轴（0 = 长轴 x，2 = 薄轴 z）转到方向 d
  const aim = (d, ax) => { const u = ax === 0 ? [1, 0, 0] : [0, 0, 1]; const w = 1 + u[0] * d[0] + u[1] * d[1] + u[2] * d[2]; if (w < 1e-4) return [0, 1, 0, 0]; return norm([u[1] * d[2] - u[2] * d[1], u[2] * d[0] - u[0] * d[2], u[0] * d[1] - u[1] * d[0], w]); };
  const P = [];
  // x 由“画面锚点 + 局部偏移”组成，横竖屏都能铺满
  const add = (ax, p, s, q, c, a, kind = 0) => P.push([p[0], p[1], p[2], ax * F * -p[2], s[0], s[1], s[2], q[0], q[1], q[2], q[3], c[0], c[1], c[2], a, kind, rnd()]);
  const Y = (n, d) => (n - HZ) * F * d, ID = [0, 0, 0, 1], SUN = norm([.35, -.12, .75]);

  // 云
  const CL = [hex('#6a45b4'), hex('#b57ad2'), hex('#f59cc4'), hex('#ffd0c0'), hex('#fff0de')];
  const ramp = (a, t) => { t = cl(t) * (a.length - 1); const i = Math.min(a.length - 2, Math.floor(t)); return mix(a[i], a[i + 1], t - i); };
  function cloud(ax, ny, d, w, h, n, tint = 0) {
    const U = F * d, puffs = []; const m = Math.round(9 + w * 10);
    for (let i = 0; i < m; i++) { const x = gs() * w, k = 1 - Math.min(1, Math.abs(x / w)) ** 1.6, y = rnd() ** 1.3 * h * k; puffs.push([x, y, gs() * w * .4, (.34 + .5 * rnd()) * h * (.45 + .6 * k) * (1 - y / h * .35)]); }
    const sun = [.28 - ax, -.15];
    for (let i = 0; i < n * Q; i++) {
      const f = pick(puffs), v = norm([gs(), gs() * .8 + .22, gs() * .7 + .55]), e = rnd() < .24 ? rr(1.02, 1.34) : rr(.72, 1.02), r = f[3] * e;
      const x = f[0] + v[0] * r, y = Math.max(-h * .1 * rnd(), f[1] + v[1] * r * .86), z = f[2] + v[2] * r;
      const L = .36 + .62 * (v[0] * sun[0] * .9 + v[1] * .56 + v[2] * .1) + .34 * (y / h - .35) + gs() * .10 + tint - .1 * Math.abs(ax - .28);
      const s = f[3] * U * rr(.09, .24) * (e > 1.02 ? .6 : 1), c = mix(ramp(CL, L), [.72, .50, .86], cl((d - 40) / 90));
      const q = aim(v, 2), a = e > 1.02 ? rr(.06, .22) : rr(.22, .55);
      const pz = -d + z * U * .5; add(ax, [x * U, Y(ny, d) + y * U, pz], [s * rr(.9, 1.5), s, s * .4], q, c, a);
      if (ny < .22 && i % 3 === 0) add(ax, [x * U, 2 * SEA - Y(ny, d) - y * U * .8, pz], [s * 2.6, s * .55, s * .3], ID, mix(c, hex('#6a3f9e'), .42), a * .42, 2.5);
    }
  }
  for (let i = 0; i < 15; i++) cloud(-1.35 + i * .193 + rr(-.05, .05), HZ + rr(-.01, .03), rr(62, 80), rr(.2, .36), rr(.13, .3), 760, .08);
  [[-1.1, -.06, 46, .5, .42], [-.45, -.16, 50, .34, .22], [.5, -.12, 48, .4, .28], [1.12, 0, 44, .52, .46], [-1.2, .36, 40, .42, .3], [1.25, .5, 38, .44, .3], [-.35, .5, 56, .3, .13], [.62, .36, 52, .3, .14], [-.9, .86, 44, .46, .22], [.15, .94, 58, .42, .13]].forEach(a => cloud(...a, 2300));
  // 高空薄云丝
  for (let i = 0; i < 420 * Q; i++) { const d = rr(70, 95), t = rnd(); add(rr(-1.3, 1.3), [0, Y(rr(.2, 1.05), d), -d], [rr(4, 11), rr(.25, .8), .3], aim(norm([1, rr(-.02, .16), 0]), 0), ramp(CL, .35 + t * .5), rr(.03, .11)); }
  // 星
  for (let i = 0; i < 360; i++) { const d = 99, s = rnd() ** 4 * .16 + .045; add(rr(-1.1, 1.1), [0, Y(rr(.12, 1.08), d), -d], [s, s, s], ID, mix([1, .95, .85], [1, .75, .9], rnd()), rr(.5, 1), 2); }

  // 月亮
  { const d = 88, R = .135 * F * d, ax = .6, cy = Y(.63, d);
    for (let i = 0; i < 1500 * Q; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = Math.cos(a) * r, y = Math.sin(a) * r, m = Math.sin(x * 5 + 1) * Math.cos(y * 6 - 1) + Math.sin(x * 9 + y * 7) * .6, s = R * rr(.05, .1); add(ax, [x * R * .95, cy + y * R * .95, -d + .5], [s, s, .05], ID, mix(mix([1, .97, .88], [.98, .80, .80], cl(m * .55)), [1, .86, .74], cl(-x * .4 - y * .3)), .6); } }

  // 浮岛：岩底、草顶、花树、瀑布
  function isle(ax, ny, d, R) {
    const u = R * F * d, y0 = Y(ny, d), put = (p, s, q, c, a, k) => add(ax, [p[0] * u, y0 + p[1] * u, -d + p[2] * u], s.map(v => v * u), q, c, a, k);
    for (let i = 0; i < 2300 * Q; i++) { const a = rnd() * 6.283, t = rnd() ** .7, r = (1 - t) ** .75 * (1 + .16 * Math.sin(a * 5) + .1 * Math.sin(a * 11 + t * 9)), v = norm([Math.cos(a), -.35, Math.sin(a)]); put([v[0] * r, -t * 1.15 - .02, v[2] * r * .6], [.1, .055, .03].map(x => x * rr(.6, 1.3)), aim(v, 2), mix(ramp([hex('#4b2a86'), hex('#8a56b4'), hex('#e59ac0'), hex('#ffc9ad')], .34 + v[0] * (ax > .28 ? -.34 : .34) + gs() * .22 - t * .15), [.7, .5, .85], .16), .8); }
    for (let i = 0; i < 1700 * Q; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 1.06; put([Math.cos(a) * r, .02 + rnd() * .07 * (1.2 - r), Math.sin(a) * r * .6], [.055, .03, .03], aim(norm([gs(), 1.2, gs()]), 0), pick(['#7fc4a8', '#a6d8a8', '#5a9f9a', '#d8e8a4', '#f7a8c8', '#ffd6e4']) && hex(pick(['#6fb8a0', '#9fd2a6', '#569a98', '#cfe3a0', '#f59ec2'])), .75, 1.05); }
    const tree = (tx, tz, H) => {
      for (let i = 0; i < 150; i++) { const t = rnd(); put([tx + Math.sin(t * 3) * .06 * H + gs() * .03 * (1.4 - t), t * H * .75, tz], [.07, .022, .022], aim(norm([gs() * .25, 1, 0]), 0), mix(hex('#5a2f62'), hex('#c07a86'), rnd() * .7), .85); }
      const bl = [...Array(8)].map(() => [tx + gs() * .5 * H, H * rr(.62, 1.12), tz + gs() * .2, H * rr(.2, .36)]);
      for (let i = 0; i < 2600 * Q; i++) { const b = pick(bl), v = norm([gs(), gs() + .1, gs()]), r = b[3] * rr(.55, 1.1), s = rr(.018, .042); put([b[0] + v[0] * r, b[1] + v[1] * r * .78, b[2] + v[2] * r], [s * 1.3, s, s * .5], aim(v, 2), ramp([hex('#a4458f'), hex('#e36aa6'), hex('#ff9cc4'), hex('#ffd3dc'), hex('#fff4ec')], .46 + v[1] * .3 + v[0] * (ax > .28 ? -.18 : .18) + gs() * .22), rr(.6, .95), 1.03); }
    };
    tree(-.12, 0, 1.25); tree(.52, .12, .66);
    const wx = ax < 0 ? .56 : -.62; for (let i = 0; i < 520 * Q; i++) { const t = rnd() ** 1.2; put([wx + gs() * (.05 + t * .09), -t * 2.1, .42], [.13, .012 + t * .02, .01], aim([0, -1, 0], 0), mix([1, .96, .98], [.80, .74, 1], rnd()), (1 - t) * .5, 4); }
  }
  isle(-.74, .44, 24, .19); isle(1, .16, 34, .13); isle(.24, .5, 58, .05);

  // 水面波光与睡莲
  for (let i = 0; i < 3600 * Q; i++) { const d = 3.8 * Math.pow(17, rnd()), near = rnd() < .5, ax = near ? .28 + gs() * .34 : rr(-1.2, 1.2), w = d * rr(.012, .05); add(ax, [0, SEA + .004, -d], [w, .0018 * d, .004 * d], ID, near ? mix([1, .93, .82], [1, .74, .72], rnd()) : mix([1, .70, .86], [.62, .52, .95], rnd()), rr(.12, .6), 2); }
  for (let i = 0; i < 46; i++) { const d = rr(5.6, 15), ax = rr(-1.1, 1.1), r = rr(.1, .2), c = hex(pick(['#4c8f94', '#5fa79a', '#7a6fc0'])); for (let j = 0; j < 9; j++) { const a = j * .7; add(ax, [Math.cos(a) * r * .5, SEA + .01, -d + Math.sin(a) * r * .5], [r * .42, .012, r * .36], ID, mix(c, [1, .8, .85], rnd() * .25), .75); } if (rnd() < .6) for (let j = 0; j < 12; j++) { const a = j * .524, k = j % 2 ? .75 : .4; add(ax, [Math.cos(a) * r * .28, SEA + .06 + k * .03, -d + Math.sin(a) * r * .28 + .02], [r * .3, r * .1, r * .08], aim(norm([Math.cos(a) * k, .8, Math.sin(a) * k]), 0), mix([1, .62, .80], [1, .95, .93], rnd()), .85); } }

  // 近处花丛：两侧高、中间低
  const FC = [['#e0488f', '#ff9cc6', '#ffd9e6'], ['#a04fd0', '#cf96f2', '#f0d8ff'], ['#f27aa0', '#ffb9b0', '#fff0dc'], ['#7a62e0', '#a9a2ff', '#e6e2ff'], ['#ffd0e0', '#fff2f2', '#ffffff']];
  for (let i = 0; i < 400 * Q; i++) {
    const d = rr(3.1, 6.2), e = rr(-1.16, 1.16), ax = Math.sign(e) * Math.abs(e) ** .72, H = (.04 + .62 * Math.abs(ax) ** 4) * rr(.35, 1.25) * d / 4, base = Math.max(SEA, Y(-1.12, d)) - .05, y = base + H, lx = gs() * .12, col = pick(FC).map(hex), r = rr(.06, .15) * d / 4;
    for (let j = 0; j < 7; j++) { const t = j / 7; add(ax, [lx * t, base + H * t, -d], [H * .09 + .01, .006, .006], aim(norm([lx, H, 0]), 0), mix(hex('#4a5f92'), hex('#86bfa6'), t), .75, 1 + t * .05); }
    for (let j = 0; j < 4; j++) { const t = rnd() * .8, s = rnd() < .5 ? -1 : 1; add(ax, [lx * t + s * r * .7, base + H * t, -d + .02], [r * .75, r * .2, r * .05], aim(norm([s, rr(.2, .9), 0]), 0), ramp([hex('#2b5f74'), hex('#4f9a92'), hex('#a5d6a8')], rnd()), .72, 1 + t * .05); }
    const n = rnd() < .5 ? 5 : 6, face = [gs() * .4, gs() * .3];
    for (let k = 0; k < 2; k++) for (let j = 0; j < n; j++) { const a = j * 6.283 / n + k * .6 + face[0], rad = r * (k ? .42 : .72), dx = Math.cos(a), dy = Math.sin(a) * (.8 + face[1] * .4); for (let m = 0; m < 2; m++) add(ax, [lx + dx * rad * (.75 + m * .35), y + dy * rad * (.75 + m * .35), -d + .03 + k * .02], [r * (.4 - m * .1), r * (.24 - m * .02), r * .05], aim(norm([dx, dy, .15]), 0), mix(col[k + m > 1 ? 2 : k + m], col[2], rnd() * .3), .82, 1.05); }
    add(ax, [lx, y, -d + .07], [r * .16, r * .16, r * .1], ID, [1, .86, .5], .95, 1.05);
  }
  for (let i = 0; i < 2300 * Q; i++) { const d = rr(3.1, 6), e = rr(-1.2, 1.2), ax = Math.sign(e) * Math.abs(e) ** .7, H = (.03 + .46 * Math.abs(ax) ** 4) * d / 4, base = Math.max(SEA, Y(-1.12, d)) - .04, t = rnd(), leaf = rnd() < .62, s = d * rr(.006, .016); add(ax, [gs() * .2, base + H * t, -d], leaf ? [s * 2.8, s * .42, s * .3] : [s, s, s], leaf ? aim(norm([gs() * .8, 1, 0]), 0) : ID, leaf ? ramp([hex('#4a3a86'), hex('#5a7fa6'), hex('#a4cfb4')], t * .8 + rnd() * .2) : hex(pick(['#ff9cc6', '#ffd9e6', '#cf96f2', '#fff0dc', '#a9a2ff'])), leaf ? .5 : .85, 1 + t * .05); }
  // 顶角垂下的紫藤
  for (let i = 0; i < 46 * Q; i++) { const sgn = i % 2 ? 1 : -1, k = rnd(), ax = sgn * (1.06 - k * .46), d = rr(3.6, 5.2), L = (.62 - k * .42) * rr(.55, 1.1), top = Y(1.08, d), c = pick([['#6f4fd0', '#b79af6', '#efe2ff'], ['#c04a9c', '#f29bd0', '#ffe3ef']]).map(hex), n = Math.round(46 * L) + 10; for (let j = 0; j < n; j++) { const t = j / n, w = .05 * (1 - t * .8), s = rr(.012, .024) * (1.15 - t * .5); for (let m = 0; m < 2; m++) add(ax, [gs() * w, top - t * L * 1.5 * d / 4, -d + gs() * w], [s * 1.5, s, s * .6], aim(norm([gs(), -.6, gs()]), 0), ramp(c, .2 + t * .4 + rnd() * .4), .82, 1.02 + t * .06); } }
  // 飘落花瓣、光斑
  for (let i = 0; i < 190 * Q; i++) { const d = rr(3, 11), s = rr(.018, .036); add(rr(-1.1, 1.1), [0, 0, -d], [s * 1.6, s, s * .3], norm([gs(), gs(), gs(), gs() + .2]), mix(hex('#ff86b8'), hex('#ffe9ec'), rnd()), .9, 3); }
  for (let i = 0; i < 54; i++) { const d = rr(2.6, 4.5), s = rr(.03, .13); add(rr(-1.1, 1.1), [0, Y(rr(-.95, .95), d), -d], [s, s, s], ID, pick([[1, .85, .62], [1, .7, .86], [.82, .72, 1]]), rr(.06, .17), 2); }

  P.sort((a, b) => a[2] - b[2]);                                // 由远到近；镜头只有小幅视差，排一次就够
  const N = P.length, data = new Float32Array(N * 17); P.forEach((p, i) => data.set(p, i * 17)); P.length = 0;

  const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 c;layout(location=1) in vec4 p;layout(location=2) in vec3 s;layout(location=3) in vec4 q;layout(location=4) in vec4 col;layout(location=5) in vec2 k;
uniform vec2 R;uniform float T,G,X;uniform vec3 C;uniform vec2 A;out vec2 v;out vec4 o;
mat3 rot(vec4 q){vec3 a=q.xyz+q.xyz,x=q.xyz*a,w=q.w*a;float xy=q.x*a.y,xz=q.x*a.z,yz=q.y*a.z;return mat3(1.-x.y-x.z,xy+w.z,xz-w.y,xy-w.z,1.-x.x-x.z,yz+w.x,xz+w.y,yz-w.x,1.-x.x-x.y);}
void main(){float as=R.x/R.y,sd=k.y,kd=k.x;vec3 w=vec3(p.x+p.w*as,p.yz),sc=s;vec4 qq=q;float al=col.a,d=-p.z;
 if(kd<.5)w.x+=sin(T*.045+d)*d*.012;
 else if(kd<1.5){float a=(kd-1.)*(.5+.5*sd);w.x+=sin(T*.9+w.x*1.7+d*2.)*a*d*.35;w.y+=sin(T*1.3+sd*6.)*a*d*.06;}
 else if(kd<2.4)al*=.35+.65*pow(.5+.5*sin(T*(.7+sd*1.6)+sd*90.),2.);
 else if(kd<2.8)w.x+=sin(T*.6+w.y*1.4)*d*.01;
 else if(kd<3.5){float l=fract(sd*7.3+T*(.018+sd*.022));w.y=mix(d*.68,-d*.36,l);w.x+=sin(T*.5+sd*40.)*d*.07+l*d*.12;float a=T*(.5+sd)+sd*20.;qq=normalize(vec4(sin(a),cos(a*.8),sin(a*.6),cos(a)));al*=smoothstep(0.,.06,l)*smoothstep(1.,.9,l);}
 else al*=.55+.45*sin(T*3.+w.y*3./max(s.x,.02)*.06+sd*6.);
 vec3 e=w-C;float cy=cos(A.x),sy=sin(A.x),cx=cos(A.y),sx=sin(A.y);mat3 V=mat3(cy,sx*sy,-cx*sy,0.,cx,sx,sy,-sx*cy,cx*cy);e=V*e;
 float z=-e.z;if(z<.5||al<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
 float f=1./${F};mat3 Q=rot(qq);
 // 开场两步，点始终待在原位：先从左到右用细点勾出轮廓，再让颜色从地平线中心一圈圈铺开
 if(G<1.){vec2 q0=vec2(e.x*f/z,e.y*f/z);float rad=length(q0*vec2(1.,1.12))/length(vec2(as,1.5)),W=max(0.,(G-.36)/.64);W=W*W*(1.6-.6*W);
  float g=smoothstep(0.,.17,W*1.3-rad-sd*.035),sw=smoothstep(0.,.10,G/.30*1.15-(q0.x/as*.5+.5)-sd*.03);
  float rim=pow(1.-abs(Q[2].z),1.8),dt=(kd>2.9&&kd<3.6)||s.x<.004?0.:(kd<.6?.03+1.5*rim:kd<2.4&&kd>1.6?.16:.08+.34*rim);dt=min(dt,.85)*step(sd,kd<.6?.8:.5);
  sc*=mix(.03,1.+1.1*(1.-g),smoothstep(0.,.5,g));al=mix(dt*sw,al,g);}
 mat3 M=V*Q;M[0]*=sc.x;M[1]*=sc.y;M[2]*=sc.z;
 vec3 j0=vec3(f/z,0.,f*e.x/(z*z)),j1=vec3(0.,f/z,f*e.y/(z*z));vec3 a0=j0*M,a1=j1*M;
 float mn=(G<1.?mix(1.75,1.1,smoothstep(.4,.95,G)):1.1)/R.y;float a=dot(a0,a0)+mn*mn,b=dot(a0,a1),c2=dot(a1,a1)+mn*mn,m=.5*(a+c2),r=length(vec2(.5*(a-c2),b)),l1=m+r,l2=max(m-r,mn*mn*.5);
 vec2 dir=abs(b)<1e-9?(a>=c2?vec2(1.,0.):vec2(0.,1.)):normalize(vec2(b,l1-a));
 vec2 mj=min(sqrt(l1),1.6)*dir,mi=min(sqrt(l2),1.6)*vec2(dir.y,-dir.x);
 vec2 n=vec2(e.x*f/z,e.y*f/z+(${HZ}))+(c.x*mj+c.y*mi)*2.6;v=c*2.6;
 al*=smoothstep(.5,1.6,z);o=vec4(G<1.?mix(mix(col.rgb,vec3(.80,.70,1.),.35),col.rgb,smoothstep(.36,.6,G)):col.rgb,al);gl_Position=vec4(n.x/as,n.y,0.,1.);}`;
  const FS = `#version 300 es
precision mediump float;in vec2 v;in vec4 o;out vec4 f;void main(){float a=o.a*(exp(-.5*dot(v,v))-.034)*1.035;if(a<.003)discard;f=vec4(o.rgb*a,a);}`;
  const BV = `#version 300 es
in vec2 c;void main(){gl_Position=vec4(c*2.,0.,1.);}`.replace('c*2.', 'c');
  const BF = `#version 300 es
precision highp float;uniform vec2 R;uniform float G,O;out vec4 f;void main(){vec2 n=gl_FragCoord.xy/R*2.-1.;float y=n.y-(${HZ})+O,x=n.x;vec3 c;float a=abs(y);
 c=mix(vec3(1.,.80,.70),vec3(.98,.62,.78),smoothstep(0.,.30,a));c=mix(c,vec3(.68,.44,.86),smoothstep(.22,.72,a));c=mix(c,vec3(.31,.21,.62),smoothstep(.62,1.45,a));
 float s=exp(-length(vec2((x-.28)*.8,y*1.5))*2.6);c+=vec3(.34,.20,.10)*s;
 float ml=length(vec2((x-.6)*R.x/R.y,n.y-.63));c+=vec3(.50,.32,.30)*exp(-ml*3.4);
 if(y<0.)c=mix(c,vec3(.44,.27,.66),.25+a*.55);c=mix(c,vec3(1.,.86,.80),exp(-a*34.)*.5);
 float W=max(0.,(G-.36)/.64);W=W*W*(1.6-.6*W);float as=R.x/R.y,rd=length(vec2(x*as,y*1.12))/length(vec2(as,1.5)),g=G>=1.?1.:smoothstep(-.02,.24,W*1.3-rd);
 float d=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);f=vec4(mix(vec3(.022,.014,.045),c,g)+(d-.5)/160.,1.);}`;
  const prog = (a, b) => { const p = gl.createProgram();[[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, 'c'); gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
  const ps = prog(VS, FS), pb = prog(BV, BF); if (!ps || !pb) return document.body.classList.add('nosky');
  const U = n => gl.getUniformLocation(ps, n), us = Object.fromEntries(['R', 'T', 'G', 'X', 'C', 'A'].map(n => [n, U(n)])), ub = Object.fromEntries(['R', 'G', 'O'].map(n => [n, gl.getUniformLocation(pb, n)]));
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  [[4, 0], [3, 4], [4, 7], [4, 11], [2, 15]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, 68, o * 4); gl.vertexAttribDivisor(i + 1, 1); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let res = small ? .9 : .85, last = 0, t0 = 0, dirty = 1, slow = 0, cnt = 0, gx = 0, gy = 0, tx = 0, ty = 0, dive = 0;
  const size = () => { const k = res * Math.min(devicePixelRatio || 1, 1.25) * Math.min(1, 1500 / Math.max(innerWidth, innerHeight)); cv.width = Math.max(2, innerWidth * k); cv.height = Math.max(2, innerHeight * k); gl.viewport(0, 0, cv.width, cv.height); dirty = 1; };
  addEventListener('resize', size); size();
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; });
  function draw(now, G) {
    const t = now / 1000 + 30, sway = still ? 0 : 1; gx += (tx - gx) * .05; gy += (ty - gy) * .05; const e = dive * dive;
    const C = [gx * .32 + Math.sin(t * .13) * .16 * sway, -gy * .1 + Math.sin(t * .17) * .05 * sway, (1 - G) * .7 - e * 2.6], A = [-gx * .02, gy * .012];
    gl.useProgram(pb); gl.uniform2f(ub.R, cv.width, cv.height); gl.uniform1f(ub.G, G); gl.uniform1f(ub.O, 0); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND); gl.useProgram(ps); gl.uniform2f(us.R, cv.width, cv.height); gl.uniform1f(us.T, t); gl.uniform1f(us.G, G); gl.uniform1f(us.X, dive); gl.uniform3f(us.C, ...C); gl.uniform2f(us.A, ...A); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
  }
  const DUR = 4000, line = document.getElementById('line'), words = '先在心里，想好一个问题';
  const say = G => { const n = Math.floor(Math.max(0, G - .03) / .25 * words.length); line.textContent = words.slice(0, n); line.className = G > .5 || G <= 0 ? 'off' : ''; };
  const f = now => {
    requestAnimationFrame(f); if (window.Gate) t0 = now; const home = document.body.dataset.v === 'home', G = still ? 1 : Math.min(1, (now - t0) / DUR), gap = G < 1 || dive ? 0 : home ? 30 : 140;
    if (document.hidden || (still && !dirty) || (now - last < gap && !dirty)) return;
    const dt = now - last; last = now; dirty = 0; if (home) say(G); draw(now, G);
    if (home && dt < 400) { slow += dt > 46 ? 1 : 0; if (++cnt === 36) { if (slow > 16 && res > .4) { res *= .78; size(); } slow = cnt = 0; } }   // 掉帧就自动降低清晰度
  };
  window.Sky = { N, replay() { t0 = performance.now(); }, skip() { t0 = -1e9; }, dive(k) { dive = k; }, test(G, t = 9000) { t0 = 1e12; last = 1e12; draw(t, G); } };
  t0 = /tarot|liuyao/.test(location.hash) ? -1e9 : performance.now(); requestAnimationFrame(f); document.body.classList.add('sky-on');
})();
