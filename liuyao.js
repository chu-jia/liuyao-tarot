// 六爻排盘：京房纳甲、八宫世应、六亲、六神、旬空、月破、伏神、进退神
const LY = (() => {
  const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
  const WX = { 子: '水', 亥: '水', 寅: '木', 卯: '木', 巳: '火', 午: '火', 申: '金', 酉: '金', 辰: '土', 戌: '土', 丑: '土', 未: '土' };
  const SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' }, KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
  // 由下至上，1 为阳；[名, 五行, 内卦干支, 外卦干支]
  const TRI = {
    111: ['乾', '金', '甲子甲寅甲辰', '壬午壬申壬戌'], 110: ['兑', '金', '丁巳丁卯丁丑', '丁亥丁酉丁未'],
    101: ['离', '火', '己卯己丑己亥', '己酉己未己巳'], 100: ['震', '木', '庚子庚寅庚辰', '庚午庚申庚戌'],
    '011': ['巽', '木', '辛丑辛亥辛酉', '辛未辛巳辛卯'], '010': ['坎', '水', '戊寅戊辰戊午', '戊申戊戌戊子'],
    '001': ['艮', '土', '丙辰丙午丙申', '丙戌丙子丙寅'], '000': ['坤', '土', '乙未乙巳乙卯', '癸丑癸亥癸酉']
  };
  const ORD = ['111', '110', '101', '100', '011', '010', '001', '000'];
  const NAMES = `乾为天 天泽履 天火同人 天雷无妄 天风姤 天水讼 天山遁 天地否
泽天夬 兑为泽 泽火革 泽雷随 泽风大过 泽水困 泽山咸 泽地萃
火天大有 火泽睽 离为火 火雷噬嗑 火风鼎 火水未济 火山旅 火地晋
雷天大壮 雷泽归妹 雷火丰 震为雷 雷风恒 雷水解 雷山小过 雷地豫
风天小畜 风泽中孚 风火家人 风雷益 巽为风 风水涣 风山渐 风地观
水天需 水泽节 水火既济 水雷屯 水风井 坎为水 水山蹇 水地比
山天大畜 山泽损 山火贲 山雷颐 山风蛊 山水蒙 艮为山 山地剥
地天泰 地泽临 地火明夷 地雷复 地风升 地水师 地山谦 坤为地`.split('\n').map(r => r.split(' '));
  // 八宫：本宫、一世至五世、游魂、归魂
  const GONG = {};
  for (const t of ORD) {
    const a = [...t, ...t].map(Number), put = (s, n) => GONG[a.join('')] = { tri: t, shi: s, kind: n };
    put(6, '八纯');
    for (let i = 0; i < 5; i++) { a[i] ^= 1; put(i + 1, '一二三四五'[i] + '世'); }
    a[3] ^= 1; put(4, '游魂');
    a[0] ^= 1; a[1] ^= 1; a[2] ^= 1; put(3, '归魂');
  }
  const qin = (gong, wx) => gong === wx ? '兄弟' : SHENG[gong] === wx ? '子孙' : SHENG[wx] === gong ? '父母' : KE[gong] === wx ? '妻财' : '官鬼';
  const chong = (a, b) => Math.abs(ZHI.indexOf(a) - ZHI.indexOf(b)) === 6;
  const he = (a, b) => ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'].some(p => p === a + b || p === b + a);
  const najia = bits => {
    const cut = s => s.match(/../g);
    return [...cut(TRI[bits.slice(0, 3)][2]), ...cut(TRI[bits.slice(3)][3])];
  };
  const nameOf = b => NAMES[ORD.indexOf(b.slice(3))][ORD.indexOf(b.slice(0, 3))];
  const special = b => {
    const z = najia(b).map(x => x[1]);
    return [0, 1, 2].every(i => chong(z[i], z[i + 3])) ? '六冲' : [0, 1, 2].every(i => he(z[i], z[i + 3])) ? '六合' : '';
  };

  // 太阳视黄经（低精度公式，误差约 0.01 度，折合一刻钟左右）
  function sunLon(date) {
    const T = (date.getTime() / 864e5 + 2440587.5 + 70 / 86400 - 2451545) / 36525, r = Math.PI / 180;
    const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * r;
    const C = (1.914602 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
    const om = (125.04 - 1934.136 * T) * r;
    const L = 280.46646 + 36000.76983 * T + 0.0003032 * T * T + C - 0.00569 - 0.00478 * Math.sin(om);
    return ((L % 360) + 360) % 360;
  }
  function pillars(d) {
    const idx = Math.floor(((sunLon(d) - 315 + 360) % 360) / 30);        // 0 = 寅月
    let y = d.getFullYear(); if (d.getMonth() < 2 && idx >= 10) y--;
    const ys = ((y - 4) % 10 + 10) % 10, yb = ((y - 4) % 12 + 12) % 12;
    const ms = (ys % 5 * 2 + 2 + idx) % 10, mb = (idx + 2) % 12;
    let jd = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 2440588;
    if (d.getHours() >= 23) jd++;                                          // 夜里 23 点换日
    const dg = (jd + 49) % 60, hb = Math.floor((d.getHours() + 1) / 2) % 12, hs = (dg % 5 * 2 + hb) % 10;
    const head = dg - dg % 10;
    return {
      year: GAN[ys] + ZHI[yb], month: GAN[ms] + ZHI[mb], day: GAN[dg % 10] + ZHI[dg % 12], hour: GAN[hs] + ZHI[hb],
      kong: ZHI[(head + 10) % 12] + ZHI[(head + 11) % 12]
    };
  }
  const JIN = { 亥: '子', 寅: '卯', 巳: '午', 申: '酉', 丑: '辰', 辰: '未', 未: '戌', 戌: '丑' };

  // v：初爻到上爻，7 少阳 8 少阴 9 老阳 6 老阴
  function chart(v, date) {
    const p = pillars(date), yue = p.month[1], ri = p.day[1];
    const ben = v.map(x => x % 2).join(''), moved = v.some(x => x === 6 || x === 9);
    const bian = v.map(x => x === 9 ? 0 : x === 6 ? 1 : x % 2).join('');
    const g = GONG[ben], gwx = TRI[g.tri][1], nj = najia(ben), nb = najia(bian), np = najia(g.tri + g.tri);
    const start = { 甲: 0, 乙: 0, 丙: 1, 丁: 1, 戊: 2, 己: 3, 庚: 4, 辛: 4, 壬: 5, 癸: 5 }[p.day[0]];
    const SHEN = ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'];
    const have = new Set(nj.map(x => qin(gwx, WX[x[1]])));
    const lines = v.map((x, i) => {
      const z = nj[i][1], w = WX[z], dong = x === 6 || x === 9, tags = [];
      if (p.kong.includes(z)) tags.push('旬空');
      if (chong(z, yue)) tags.push('月破');
      if (chong(z, ri)) tags.push('日冲');
      if (z === yue) tags.push('临月'); if (z === ri) tags.push('临日');
      const L = { yang: x % 2, dong, mark: x === 9 ? '○' : x === 6 ? '×' : '', shen: SHEN[(start + i) % 6], qin: qin(gwx, w), gz: nj[i], wx: w, tags };
      if (i + 1 === g.shi) L.sy = '世'; if ((g.shi + 2) % 6 + 1 === i + 1) L.sy = '应';
      const fq = qin(gwx, WX[np[i][1]]);
      if (!have.has(fq)) L.fu = { qin: fq, gz: np[i], wx: WX[np[i][1]], kong: p.kong.includes(np[i][1]) };
      const bz = nb[i][1], bw = WX[bz];
      L.bian = { yang: +bian[i], qin: qin(gwx, bw), gz: nb[i], wx: bw, tags: [] };
      if (dong) {
        const t = L.bian.tags;
        if (JIN[z] === bz) t.push('化进'); else if (JIN[bz] === z) t.push('化退');
        else if (z === bz) t.push('伏吟');
        if (SHENG[bw] === w) t.push('回头生'); if (KE[bw] === w) t.push('回头克');
        if (chong(z, bz)) t.push('化冲'); if (he(z, bz)) t.push('化合');
        if (p.kong.includes(bz)) t.push('化空'); if (chong(bz, yue)) t.push('化破');
      }
      return L;
    });
    return { p, lines, moved, gong: TRI[g.tri][0] + '宫', gwx, kind: g.kind, ben: nameOf(ben), benSp: special(ben), bian: moved ? nameOf(bian) : '', bianSp: moved ? special(bian) : '', bits: ben, bianBits: bian };
  }
  return { chart, pillars, sunLon };
})();
if (typeof module !== 'undefined') module.exports = LY;
