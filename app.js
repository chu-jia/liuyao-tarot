{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rnd = n => { const a = new Uint32Array(1), m = 2 ** 32 - 2 ** 32 % n; do crypto.getRandomValues(a); while (a[0] >= m); return a[0] % n; };
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const p2 = n => String(n).padStart(2, 0);
const fmt = d => `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${p2(d.getHours())}:${p2(d.getMinutes())}`;
const T0 = () => ({ step: 'set', q: '', sp: 'greer3', rev: true, suit: 'w', sig: '', free: 1, g: 0, deck: [], picks: [], drawn: [], up: [], shuffles: 0, time: 0, face: 'dreamy', back: 'dreamy' });
const L0 = () => ({ mode: 'coin', q: '', kind: '0', v: [], coins: [1, 0, 1], time: 0, when: '' });
let S = { t: T0(), l: L0() };
const save = () => { try { localStorage.setItem('lyt3', JSON.stringify(S)); } catch {} };

const artUrl = (k, d = S.t.face) => d === 'orig' ? `cards/${k}.webp` : `deck/${d}/${k}.webp`, warm = k => new Image().src = artUrl(k);
const artCss = (k, d = S.t.face) => { return `background:url(${artUrl(k, d)}) center/100% 100%`; };
const setBack = () => document.body.style.setProperty('--back', `url(${new URL(`deck/back-${S.t.back}.webp`, location.href.split('#')[0]).href})`);

/* ---------- 塔罗 ---------- */
const spread = () => {
  const s = SPREADS.find(x => x.id === S.t.sp); if (s.id !== 'free') return s;
  const n = S.t.free; return { ...s, n, cols: Math.min(n, 5), pos: Array.from({ length: n }, (_, i) => [`自由牌`, '没有固定牌位，结合问题自由解读', n > 5 && i > 4 ? i - 5 : i % 5, Math.floor(i / 5)]) };
};
const groups = s => s.groups || [{ pool: 'all', n: s.n }];
const revOn = s => S.t.rev && s.rev !== false;
const SUITS = [['w', '事业与行动（权杖）'], ['c', '感情（圣杯）'], ['s', '纠纷与竞争（宝剑）'], ['p', '金钱（星币）']];
function mkdeck() {
  const s = spread(), g = groups(s)[S.t.g];
  S.t.deck = Object.keys(CARDS).filter(k => (g.pool === 'all' || k[0] === (g.pool === 'suit' ? S.t.suit : g.pool)) && !(s.sig && k === S.t.sig)).map(k => ({ k, r: 0 }));
  S.t.picks = []; S.t.shuffles = 0; mix();
}
function mix() { shuf(S.t.deck); if (revOn(spread())) S.t.deck.forEach(c => c.r = rnd(2)); }
const poolName = g => g.pool === 'all' ? '78 张全牌' : g.pool === 'm' ? '22 张大牌' : MIN[S.t.suit][0] + ' 14 张';

function tarot() {
  const t = S.t, s = spread(), v = $('#tv'); setBack();
  if (t.step === 'set') {
    v.innerHTML = `<div class="wrap"><div class="pan">
<div class="f"><label for="tq">你想问什么</label><input id="tq" maxlength="200" placeholder="例如：接下来三个月，我该不该换工作？" value="${esc(t.q)}"></div>
<h3>选一副牌</h3><div class="dk" id="dk">${DECKS.map(([k, n, w]) => `<button data-a="face" data-v="${k}" aria-pressed="${k === t.face}" title="${w}"><span class="art" style="${artCss('thumb', k)}"></span>${n}</button>`).join('')}</div>
<h3>选牌背</h3><div class="dk" id="bk">${BACKS.map(([k, n]) => `<button data-a="back" data-v="${k}" aria-pressed="${k === t.back}"><span class="art" style="background:url(deck/back-${k}.webp) center/100% 100%"></span>${n}</button>`).join('')}</div>
<h3>选一个牌阵</h3>
<div class="sp">${SPREADS.map(x => `<button data-a="sp" data-v="${x.id}" aria-pressed="${x.id === t.sp}"><i>${x.n || '?'}</i><b>${x.name}</b><small>${x.why}</small><small>出处：${x.src}</small></button>`).join('')}</div>
<div id="opt"></div>
<button class="btn" data-a="t-shuffle" style="margin-top:18px">开始洗牌</button>
<p class="cr">牌面来源：梦幻塔罗、银狐塔罗、薄荷花园由站长提供。韦特牌为 1909 年版公有领域扫描图。夜雨东方改自 “Soimoi Tarot” by Mike Koz（<a href="https://koz.tv/">koz.tv</a>，<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>），原画由作者用图像模型生成，本站加了边框并裁切。</p></div></div>`;
    opts();
  } else if (t.step === 'shuffle') {
    const g = groups(s)[t.g];
    v.innerHTML = `<div class="wrap"><h2>洗牌</h2><p>心里默念问题，点牌堆洗牌，觉得可以了就铺开。本轮用 ${poolName(g)}，抽 ${g.n} 张。</p>
<button class="pile" data-a="mix" aria-label="洗牌">${'<span class="back"></span>'.repeat(18)}</button>
<div class="row mid"><span id="cnt" aria-live="polite"></span></div>
<div class="row mid" style="margin-top:12px"><button class="btn ghost" data-a="mix">洗牌</button><button class="btn ghost" data-a="cut">切牌</button><button class="btn" data-a="lay">铺开</button></div></div>`;
    stack(); cnt(); if (!t.shuffles) setTimeout(() => S.t.step === 'shuffle' && !S.t.shuffles && act.mix(), 350);
  } else if (t.step === 'pick') fan();
  else reading();
}
function opts() {
  const t = S.t, s = spread();
  $('#opt').innerHTML = (s.note ? `<p class="note">${s.note}</p>` : '') + `<div class="opts">` +
    (s.id === 'free' ? `<div class="f"><label class="lab" for="free">抽几张</label><select id="free">${Array.from({ length: 10 }, (_, i) => `<option ${t.free === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></div>` : '') +
    (s.suit ? `<div class="f"><label class="lab" for="suit">问的是哪类事</label><select id="suit">${SUITS.map(([k, n]) => `<option value="${k}" ${t.suit === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>` : '') +
    (s.sig ? `<div class="f"><label class="lab" for="sig">指示牌（代表问卜者，可不设）</label><select id="sig"><option value="">不设指示牌</option>${[[12, '40 岁以上男性'], [14, '40 岁以下男性'], [13, '40 岁以上女性'], [11, '40 岁以下女性']].map(([n, w]) => `<optgroup label="${w}">${['w', 'c', 's', 'p'].map(u => `<option value="${u + n}" ${t.sig === u + n ? 'selected' : ''}>${CARDS[u + n].zh}</option>`).join('')}</optgroup>`).join('')}</select></div>` : '') +
    (s.rev === false ? '' : `<label class="chk"><input type="checkbox" id="rev" ${t.rev ? 'checked' : ''}>使用逆位</label>`) + `</div>`;
}
const cnt = () => { const e = $('#cnt'); if (e) e.textContent = S.t.shuffles ? `已洗 ${S.t.shuffles} 次` : '正在洗牌'; };
const stack = () => $$('.pile .back').forEach((e, i) => e.style.transform = `translate(${i * .7}px,${-i * .9}px)`);
function fan(quiet) {
  const t = S.t, s = spread(), g = groups(s)[t.g], n = t.deck.length, W = Math.min($('#tarot').clientWidth - 2 * Math.max(16, innerWidth * .04), 1060);
  const rows = Math.ceil(n / (W < 480 ? 13 : W < 820 ? 20 : 26)), per = Math.ceil(n / rows), cw = W < 480 ? 66 : W < 820 ? 92 : 112, ch = cw * 1.72, arc = W < 480 ? 12 : 26, gap = ch * (rows > 3 ? .5 : .64);
  $('#tv').innerHTML = `<div class="wrap" style="padding-bottom:34px"><h2>抽 ${g.n} 张牌</h2><p>凭直觉点牌，再点一次可以放回。</p>
<div style="padding-top:26px;height:${((rows - 1) * gap + ch + arc + 34).toFixed()}px">${Array.from({ length: rows }, (_, r) => {
    const a = t.deck.slice(r * per, (r + 1) * per), m = (a.length - 1) / 2, st = Math.min((W - cw - 14) / (per - 1), cw * .8);
    return `<div class="fanrow" style="height:${gap}px">${a.map((_, i) => { const k = m ? (i - m) / m : 0, id = r * per + i, dx = (i - m) * st; return `<button data-a="pick" data-v="${id}" aria-label="第 ${id + 1} 张牌" style="width:${cw}px;height:${ch}px;left:calc(50% + ${(dx - cw / 2).toFixed(1)}px);transform:translateY(${(k * k * arc).toFixed(1)}px) rotate(${(k * (W < 480 ? 4 : 5)).toFixed(2)}deg);transform-origin:50% 50%;--dx:${(-dx).toFixed()}px;${quiet ? 'animation:none' : `animation-delay:${(r * .16 + i * .018).toFixed(2)}s`}"><span class="back"></span></button>`; }).join('')}</div>`;
  }).join('')}</div></div><div class="tray"><ol id="tr"></ol><button class="btn" id="ok" data-a="ok"></button></div>`;
  marks();
}
function marks() {
  const t = S.t, s = spread(), g = groups(s)[t.g], off = t.drawn.length;
  $$('.fanrow button').forEach(b => { const i = t.picks.indexOf(+b.dataset.v); b.classList.toggle('on', i >= 0); b.setAttribute('aria-pressed', i >= 0); b.firstChild.innerHTML = i >= 0 ? `<em>${i + 1}</em>` : ''; });
  $('#tr').innerHTML = s.pos.slice(off, off + g.n).map((p, i) => `<li class="${i < t.picks.length ? 'on' : ''}">${i + 1} ${p[0]}</li>`).join('');
  const left = g.n - t.picks.length; $('#ok').disabled = left > 0; $('#ok').textContent = left ? `还差 ${left} 张` : groups(s)[t.g + 1] ? '继续抽大牌' : '翻牌';
}
const label = c => CARDS[c.k].zh + (revOn(spread()) ? (c.r ? ' 逆位' : ' 正位') : '');
function reading() {
  const t = S.t, s = spread(), all = t.up.length >= s.n, hasUp = i => t.up.includes(i);
  const cap = i => `<b>${i + 1} ${s.pos[i][0]}</b>${hasUp(i) ? label(t.drawn[i]) : ''}`;
  const crossed = i => s.cross === i, face = i => {
    const c = t.drawn[i];
    return `<button class="flip ${hasUp(i) ? 'up' : ''}" data-a="flip" data-v="${i}" aria-label="${esc(s.pos[i][0])}，${hasUp(i) ? label(c) : '点击翻开'}"><span><span class="back"></span><span class="art ${c.r ? 'rv' : ''}" style="${artCss(c.k)}"></span></span></button>`;
  };
  const sig = s.sig && t.sig ? `<div class="slot" style="grid-column:1/span 2;grid-row:1/span 2"><div class="art" role="img" aria-label="${CARDS[t.sig].zh}" style="${artCss(t.sig)}"></div><div class="cap"><b>指示牌</b>${CARDS[t.sig].zh}</div></div>` : '';
  $('#tv').innerHTML = `<div class="wrap"><div class="shot"><h3>${esc(t.q || '未写明问题')}</h3><p class="sub">${s.name}，${fmt(new Date(t.time))}</p>
<div class="lay" style="grid-template-columns:repeat(${s.cols * 2},minmax(0,1fr));grid-auto-rows:${s.pos.some(p => p[3] % 1) ? '1fr' : 'auto'};max-width:${s.cols * (s.cols < 4 ? 170 : 160)}px">${sig}${s.pos.map((p, i) => `<div class="slot ${crossed(i) ? 'x' : ''}" style="grid-column:${p[2] * 2 + 1}/span 2;grid-row:${p[3] * 2 + 1}/span 2">${face(i)}${crossed(i) ? '' : `<div class="cap">${cap(i)}${crossed(i + 1) ? cap(i + 1) : ''}</div>`}</div>`).join('')}</div></div>
${all ? tdone(s) : `<div class="row mid" style="margin-top:10px"><p>点牌翻开</p><button class="btn" data-a="flipall">全部翻开</button></div>`}</div>`;
}
const calcNote = '（由前四张编号相加得出）';
function tdone(s) {
  return `<ul class="list pan">${s.pos.map((p, i) => { const c = S.t.drawn[i], d = CARDS[c.k]; return `<li><div><b>${i + 1} ${p[0]}</b><small>${p[1]}</small></div><div><b>${label(c)}</b><small>${c.r ? d.rv : d.up}</small></div></li>`; }).join('')}</ul>${prBox(tprompt(), '重新抽一次', 't-reset')}`;
}
function tprompt() {
  const t = S.t, s = spread(), free = s.id === 'free';
  return `你是一位熟悉韦特塔罗体系的资深塔罗师。请根据下面的抽牌结果为我解读。

【问题】${t.q || '没有写明具体问题，请做整体解读'}
【抽牌时间】${fmt(new Date(t.time))}
【牌阵】${s.name}，共 ${s.n} 张
【牌阵出处】${s.src}${s.suit ? `\n【小牌花色】按问题类别选用${MIN[t.suit][0]}` : ''}${s.sig && t.sig ? `\n【指示牌】${CARDS[t.sig].zh}（代表问卜者，不参与抽牌）` : ''}
【牌组】${t.face === 'night' ? 'Soimoi Tarot（东方风格牌面，结构与韦特牌一致）' : '韦特-史密斯塔罗'}，${revOn(s) ? '使用正逆位' : '不使用逆位，全部按正位解读'}

【抽到的牌】
${s.pos.map((p, i) => { const c = t.drawn[i], d = CARDS[c.k]; return `${i + 1}. ${p[0]}（${p[1]}）：${label(c)}（${d.en}）${s.id === 'wirth5' && i === 4 ? calcNote : ''}\n   韦特牌义参考：${c.r ? d.rv : d.up}`; }).join('\n')}

【解读要求】
1. 先用两三句话直接回答我的问题。
2. ${free ? '这次没有固定牌位，请说明你如何安排这些牌的关系。' : `按「${s.name}」的牌位逐张解读，每张都要结合牌位含义、牌面图像和我的问题。${s.id === 'wirth5' ? '先读第 5 张「综合」，再读其余四张。' : ''}`}
3. 说明牌与牌之间的呼应或矛盾，包括大牌的比例、重复出现的花色或数字。
4. 给出具体可行的建议，以及需要留意的信号。
5. 只使用上面列出的牌，不要增加或更改。不确定的地方请直说，不要恐吓我，也不要把结果说成必然。涉及健康、法律、投资时提醒我咨询专业人士。
请用中文回答。`;
}
const prBox = (txt, again, a) => `<div class="pr pan"><h2>交给 AI 解读</h2><p>复制下面的提示词，粘贴给任意一个 AI。也可以把上面的结果截图发过去。</p><div class="row"><button class="btn" data-a="copy">复制提示词</button><button class="btn ghost" data-a="${a}">${again}</button><span id="ct" role="status"></span></div><textarea id="pt" readonly aria-label="提示词">${esc(txt)}</textarea></div>`;

/* ---------- 六爻 ---------- */
const KINDS = [['综合，不限定', '由你根据问题判断'], ['求财、生意', '妻财爻'], ['工作、升迁、考公', '官鬼爻'], ['考试、学业、合同文书', '父母爻为主，兼看官鬼'], ['感情（男方问）', '妻财爻'], ['感情（女方问）', '官鬼爻'], ['自己的健康或运势', '世爻'], ['父母长辈', '父母爻'], ['子女晚辈', '子孙爻'], ['兄弟姐妹、朋友', '兄弟爻'], ['寻找失物', '一般财物看妻财，证件文书看父母'], ['出行', '自己出行看世爻']];
const YN = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'], VN = { 6: '老阴 ×', 7: '少阳', 8: '少阴', 9: '老阳 ○' };
const coin = (b, i = 0) => `<svg viewBox="0 0 120 120" role="img" aria-label="${b ? '背面' : '字面'}"><defs><linearGradient id="cg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#e2ac50"/><stop offset=".6" stop-color="#fbe3a0"/><stop offset="1" stop-color="#a9702a"/></linearGradient><linearGradient id="ci${i}" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f3cd7e"/><stop offset="1" stop-color="#b97f33"/></linearGradient></defs><path fill-rule="evenodd" d="M60 3a57 57 0 1 0 0 114A57 57 0 1 0 60 3ZM47 47H73V73H47Z" fill="url(#cg${i})"/><path fill-rule="evenodd" d="M60 13a47 47 0 1 0 0 94A47 47 0 1 0 60 13ZM42 42H78V78H42Z" fill="url(#ci${i})"/>${b ? '<path d="M44 25a20 20 0 0 0 32 0" fill="none" stroke="#fff0c0" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="93" r="4" fill="#fff0c0"/>' : `<g fill="#5b330a" font-family="KaiTi,STKaiti,'Songti SC','Noto Serif SC',serif" font-weight="700" font-size="22" text-anchor="middle"><text x="60" y="37">开</text><text x="60" y="100">元</text><text x="92" y="68">通</text><text x="28" y="68">宝</text></g>`}</svg>`;
const ln = (y, no) => `<span class="ln ${no ? 'no' : ''}">${y ? '<i></i>' : '<i></i><i></i>'}</span>`;
function liuyao() {
  const l = S.l, v = $('#lv');
  if (l.v.length === 6 && l.time) return sheet();
  v.innerHTML = `<div class="wrap"><h2>摇一卦</h2><div class="pan">
<div class="opts" style="margin-top:0"><div class="f"><label for="lq">你想问什么</label><input id="lq" maxlength="200" placeholder="一卦只问一件事，越具体越好" value="${esc(l.q)}"></div>
<div class="f"><label class="lab" for="lk">问的是哪类事</label><select id="lk">${KINDS.map((k, i) => `<option value="${i}" ${l.kind == i ? 'selected' : ''}>${k[0]}</option>`).join('')}</select></div></div>
<div class="seg"><button data-a="mode" data-v="coin" aria-pressed="${l.mode === 'coin'}">在这里摇</button><button data-a="mode" data-v="man" aria-pressed="${l.mode === 'man'}">我有真铜钱</button></div>
<div id="cz"></div></div></div>`;
  if (l.mode === 'coin') {
    $('#cz').innerHTML = `<div class="cast"><div><div class="coins" id="co">${l.coins.map((b, i) => coin(b, i)).join('')}</div><p class="say" id="say" aria-live="polite"></p><button class="shake" id="sh">按住摇，松手掷</button></div><div class="yao" id="ya"></div></div>`;
    yao(); say();
    const b = $('#sh'); b.addEventListener('pointerdown', e => { e.preventDefault(); b.focus(); begin(); }); b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); begin(); } });
    b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); end(); } });
    b.addEventListener('click', e => { if (e.detail === 0 && !shakeT) { begin(); end(); } });
  } else {
    $('#cz').innerHTML = `<p class="note" style="margin:0 0 18px">三枚铜钱掷六次，从下往上记录。有字的一面叫“字”，另一面叫“背”。</p><div class="cast" style="align-items:end"><div class="yao man">${[5, 4, 3, 2, 1, 0].map(i => `<div><label for="m${i}">${YN[i]}</label><span class="f"><select id="m${i}" data-i="${i}" class="mv"><option value="0">请选择</option>${[[7, '一背两字：少阳'], [8, '两背一字：少阴'], [9, '三背：老阳，动'], [6, '三字：老阴，动']].map(([n, w]) => `<option value="${n}" ${l.v[i] === n ? 'selected' : ''}>${w}</option>`).join('')}</select></span></div>`).join('')}</div>
<div class="f"><label class="lab" for="wh">起卦时间（留空则用现在）</label><input type="datetime-local" id="wh" value="${esc(l.when)}"><button class="btn" data-a="man" style="margin-top:14px">排盘</button><span id="me" role="status"></span></div></div>`;
  }
}
const say = t => $('#say').textContent = t || (S.l.v.length ? '' : '心里想着问题，摇六次成一卦。') || `已得 ${S.l.v.length} 爻`;
const yao = () => $('#ya').innerHTML = [5, 4, 3, 2, 1, 0].map(i => { const x = S.l.v[i]; return `<div><span>${YN[i]}</span>${ln(x ? x % 2 : 1, !x)}<span>${x ? VN[x] : ''}</span></div>`; }).join('');
let shakeT = 0, busy = 0;
const snd = (k, a) => window.Sound?.play(k, a);
function begin() { if (shakeT || busy || S.l.v.length >= 6) return; shakeT = Date.now(); snd('shake'); $('#co').className = 'coins shaking'; say('摇动中，松手掷出'); $('#sh').textContent = '松手'; }
function end() {
  if (!shakeT) return; const w = Math.max(0, 650 - (Date.now() - shakeT)); shakeT = 0; busy = 1;
  setTimeout(() => {
    busy = 0; const l = S.l; if (!$('#co') || l.v.length >= 6) return;
    l.coins = [rnd(2), rnd(2), rnd(2)]; const b = l.coins[0] + l.coins[1] + l.coins[2], x = 6 + b; l.v.push(x); snd('drop', l.v.length);
    $('#co').className = 'coins drop'; $('#co').innerHTML = l.coins.map((b, i) => coin(b, i)).join(''); yao();
    say(`${YN[l.v.length - 1]}：${b} 背 ${3 - b} 字，${VN[x]}`); $('#sh').textContent = l.v.length < 6 ? '按住摇，松手掷' : '成卦';
    if (l.v.length === 6) { snd('gong'); l.time = Date.now(); busy = 1; setTimeout(() => { busy = 0; if (S.l.time) { liuyao(); scrollTo(0, 0); } }, 1300); }
    save();
  }, w);
}
addEventListener('pointerup', end); addEventListener('pointercancel', end);

function sheet() {
  const l = S.l, d = new Date(l.time), c = LY.chart(l.v, d), p = c.p;
  const nm = x => `${x.qin}${x.gz[1]}${x.wx}`;
  $('#lv').innerHTML = `<div class="wrap"><div class="sheet"><h3>${esc(l.q || '未写明问题')}</h3>
<div class="gz"><span>${fmt(d)}</span><span><b>${p.year}</b> 年</span><span><b>${p.month}</b> 月</span><span><b>${p.day}</b> 日</span><span><b>${p.hour}</b> 时</span><span>旬空 <b>${p.kong}</b></span></div>
<table><colgroup><col style="width:16%"><col style="width:${c.moved ? 45 : 84}%">${c.moved ? '<col>' : ''}</colgroup><thead><tr><th>六神</th><th>${c.ben}<small>${c.gong}（${c.gwx}）${c.kind}${c.benSp ? '，' + c.benSp : ''}</small></th>${c.moved ? `<th>变 ${c.bian}<small>${c.bianSp || '变卦'}</small></th>` : ''}</tr></thead><tbody>
${[...c.lines].reverse().map(x => `<tr><td>${x.shen}</td><td><div class="yl"><span class="t">${nm(x)}</span>${ln(x.yang)}<strong>${x.sy || ''}${x.mark}</strong></div>${x.tags.length ? `<small>${x.tags.join(' ')}</small>` : ''}${x.fu ? `<small class="fu">伏 ${nm(x.fu)}${x.fu.kong ? ' 旬空' : ''}</small>` : ''}</td>${c.moved ? `<td class="${x.dong ? '' : 'dim'}"><div class="yl"><span class="t">${nm(x.bian)}</span>${ln(x.bian.yang)}<strong></strong></div>${x.bian.tags.length ? `<small>${x.bian.tags.join(' ')}</small>` : ''}</td>` : ''}</tr>`).join('')}</tbody></table>
<p style="font-size:14px;margin-top:10px">○ 老阳动，× 老阴动。${c.moved ? '' : '六爻安静，没有变卦。'}夜里 23 点起算次日，月份按节气划分。</p></div>${prBox(lprompt(c, d), '重新摇一卦', 'l-reset')}</div>`;
}
function lprompt(c, d) {
  const l = S.l, p = c.p, k = KINDS[+l.kind] || KINDS[0], nm = x => `${x.qin}${x.gz}${x.wx}`;
  const mv = c.lines.map((x, i) => x.dong ? YN[i] : '').filter(Boolean);
  return `你是一位精通六爻纳甲法的易学研究者。请依照《增删卜易》的断法，参考《卜筮正宗》，为我断这一卦。

【所问之事】${l.q || '没有写明具体问题，请先看整体趋势'}
【事项类别】${k[0]}
【用神参考】${k[1]}
【起卦方式】三枚铜钱摇六次（一背为少阳，两背为少阴，三背为老阳，三字为老阴）
【起卦时间】${fmt(d)}
【干支】${p.year}年 ${p.month}月 ${p.day}日 ${p.hour}时，月建${p.month[1]}，日辰${p.day[1]}，旬空${p.kong}

【本卦】${c.ben}，${c.gong}（属${c.gwx}），${c.kind}卦${c.benSp ? '，' + c.benSp : ''}
【变卦】${c.moved ? c.bian + (c.bianSp ? '，' + c.bianSp : '') : '无，六爻安静'}
【动爻】${mv.join('、') || '无'}

【排盘】（从上爻到初爻）
${[...c.lines].map((x, i) => [x, i]).reverse().map(([x, i]) => `${YN[i]}｜${x.shen}｜${nm(x)}｜${x.yang ? '阳爻' : '阴爻'}${x.sy ? '｜' + x.sy : ''}${x.tags.length ? '｜' + x.tags.join('、') : ''}${x.dong ? `｜动，化${nm(x.bian)}${x.bian.tags.length ? '（' + x.bian.tags.join('、') + '）' : ''}` : ''}${x.fu ? `｜下伏${nm(x.fu)}${x.fu.kong ? '（旬空）' : ''}` : ''}`).join('\n')}
变爻的六亲按本卦所属的宫来定。

【断卦要求】
1. 先用两三句话给出直接结论。
2. 确定用神并说明理由。用神两现或不上卦时，说明如何取舍，是否取伏神。
3. 分析用神旺衰：月建、日辰的生克冲合，旬空、月破，以及原神、忌神、仇神的状态。日冲的静爻请判断是暗动还是日破。
4. 分析动爻与变爻：回头生克、进神退神、化空化破，以及世应关系。
5. 推断应期，写明依据的干支和对应的大致公历时间。
6. 最后给出实际建议。
请严格使用上面的排盘，不要自行重排或更改。如发现排盘有误，请明确指出。证据不足的地方请直说，不要恐吓我，也不要把结果说成必然。涉及健康、法律、投资时提醒我咨询专业人士。
请用中文回答。`;
}

/* ---------- 动作 ---------- */
let mixing = 0;
const act = {
  sp(v) { snd('tap'); S.t.sp = v; $$('.sp button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); opts(); },
  face(v) { snd('tap'); S.t.face = v; $$('#dk button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  back(v) { snd('tap'); S.t.back = v; setBack(); $$('#bk button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  't-shuffle'() { Object.assign(S.t, { step: 'shuffle', g: 0, drawn: [], up: [] }); mkdeck(); go(); },
  mix() {
    if (S.t.step !== 'shuffle') return; mix(); snd('shuffle'); S.t.shuffles++; cnt(); clearInterval(mixing); let n = 0; const W = Math.min(innerWidth, 900) / 2 - 80;
    const f = () => { if (n++ > 3) { clearInterval(mixing); return stack(); } $$('.pile .back').forEach(e => { e.style.transform = `translate(${(Math.random() * 2 - 1) * W}px,${(Math.random() * 2 - 1) * 90}px) rotate(${Math.random() * 360 - 180}deg)`; e.style.zIndex = Math.floor(Math.random() * 18); }); };
    f(); mixing = setInterval(f, 330);
  },
  cut() {
    snd('cut');
    clearInterval(mixing); const d = S.t.deck, k = 1 + rnd(d.length - 1); S.t.deck = [...d.slice(k), ...d.slice(0, k)]; $('#cnt').textContent = `已从第 ${k} 张处切牌`;
    $$('.pile .back').forEach((e, i) => e.style.transform = `translate(${i < 9 ? -90 : 90}px,${-(i % 9)}px)`); setTimeout(stack, 480);
  },
  lay() { snd('lay'); clearInterval(mixing); S.t.step = 'pick'; S.t.picks = []; go(); },
  pick(v) { const a = S.t.picks, i = a.indexOf(+v), g = groups(spread())[S.t.g]; if (i >= 0) { a.splice(i, 1); snd('unpick'); } else if (a.length < g.n) { a.push(+v); warm(S.t.deck[+v].k); snd('pick', a.length - 1); } else return; marks(); },
  ok() {
    const t = S.t, s = spread(); t.drawn.push(...t.picks.map(i => t.deck[i]));
    if (groups(s)[t.g + 1]) { t.g++; mkdeck(); t.step = 'shuffle'; return go(); }
    if (s.id === 'wirth5') { let n = t.drawn.reduce((a, c) => a + CARDS[c.k].num, 0); while (n > 22) n = [...String(n)].reduce((a, x) => a + +x, 0); t.drawn.push({ k: 'm' + p2(n % 22), r: 0 }); }
    t.drawn.forEach(c => warm(c.k)); if (s.sig && t.sig) warm(t.sig);
    t.step = 'read'; t.time = Date.now(); t.up = []; t.deck = []; go();
  },
  flip(v) {
    const t = S.t, i = +v; if (t.up.includes(i)) return; t.up.push(i); snd('flip', t.up.length - 1); const b = $(`.flip[data-v="${i}"]`); b.classList.add('up', 'now');
    setTimeout(() => { const y = scrollY; reading(); scrollTo(0, y); }, 900);
  },
  flipall() { snd('flipall', spread().n); $$('.flip').forEach(b => b.classList.add('up')); S.t.up = spread().pos.map((_, i) => i); setTimeout(reading, 850); },
  't-reset'() { const { q, sp, rev, suit, sig, free, face, back } = S.t; S.t = { ...T0(), q, sp, rev, suit, sig, free, face, back }; go(); },
  mode(v) { S.l.mode = v; S.l.v = []; S.l.time = 0; liuyao(); },
  man() {
    const l = S.l, m = $$('.mv').map(e => [+e.dataset.i, +e.value]); if (m.some(x => !x[1])) return $('#me').textContent = '还有爻没选，请补齐六爻。';
    m.forEach(([i, x]) => l.v[i] = x); const d = l.when ? new Date(l.when) : new Date(); l.time = isNaN(d) ? Date.now() : d.getTime(); go();
  },
  'l-reset'() { const { q, kind, mode } = S.l; S.l = { ...L0(), q, kind, mode }; busy = 0; go(); },
  async copy() {
    const e = $('.pr textarea'); let ok = false; try { await navigator.clipboard.writeText(e.value); ok = true; } catch { e.focus(); e.select(); try { ok = document.execCommand('copy'); } catch {} }
    if (ok) snd('ding'); $('#ct').textContent = ok ? '已复制，去粘贴给 AI 吧' : '没能自动复制，请长按文本框全选复制';
  }
};
function go() { save(); route(); scrollTo(0, 0); }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && act[b.dataset.a]) { act[b.dataset.a](b.dataset.v); save(); } });
document.addEventListener('input', e => {
  const x = e.target, t = S.t, l = S.l;
  if (x.id === 'tq') t.q = x.value; if (x.id === 'lq') l.q = x.value; if (x.id === 'lk') l.kind = x.value; if (x.id === 'wh') l.when = x.value;
  if (x.id === 'rev') t.rev = x.checked; if (x.id === 'suit') t.suit = x.value; if (x.id === 'sig') t.sig = x.value; if (x.id === 'free') t.free = +x.value;
  if (x.classList.contains('mv')) l.v[x.dataset.i] = +x.value;
  save();
});
function route() {
  if (window.Lock && !Lock.ok && /^#(tarot|liuyao)$/.test(location.hash)) { const to = location.hash.slice(1); history.replaceState(null, '', location.pathname + location.search); Lock.ask(to); }
  const h = ['tarot', 'liuyao'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  ['home', 'tarot', 'liuyao'].forEach(i => $('#' + i).hidden = i !== h); document.body.dataset.v = h;
  if (h === 'tarot') tarot(); if (h === 'liuyao') liuyao();
  if (h === 'home') { if (seen) $('#home').classList.add('open'); window.Book?.show(seen); } else { seen = true; window.Book?.hide(); }
}
let seen = false;
window.enter = to => {
  if (window.Lock && !Lock.ok) return Lock.ask(to);
  const go2 = () => { $('#veil').className = 'on'; setTimeout(() => { location.hash = to; setTimeout(() => $('#veil').className = '', 80); }, window.Book ? 60 : 380); };
  window.Book && document.body.classList.contains('b3d') ? window.Book.dive(to === 'tarot' ? -1 : 1, go2) : go2();
};
$$('.pick a').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); window.enter(a.hash.slice(1)); }));
$('#skip').addEventListener('click', () => { $('#home').classList.add('open'); window.Sky?.skip(); window.Book?.show(true); });
$('#again').addEventListener('click', () => window.Book?.replay());
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; if (!$('#tarot').hidden && S.t.step === 'pick') fan(1); } });
const start = d => {
  let o = d && d.S; if (!o) try { o = JSON.parse(localStorage.getItem('lyt3')); } catch {}
  if (o && o.t && o.l) S = { t: { ...T0(), ...o.t }, l: { ...L0(), ...o.l } };
  if (!SPREADS.some(x => x.id === S.t.sp)) S.t = T0();
  if (!DECKS.some(x => x[0] === S.t.face)) S.t.face = 'dreamy'; if (!BACKS.some(x => x[0] === S.t.back)) S.t.back = 'dreamy';
  try { route(); } catch { S = { t: T0(), l: L0() }; route(); }
};
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S }));
hot?.ready ? hot.ready(start) : start(hot?.data);
}
