// 兑换码：这里只放加密后的指纹，看不到原码。要停用某个码，删掉对应那一行即可
(() => {
  const SALT = '20cc3b539c525bec', LIST = [
    '5a338eae892a674012d0e9e8f41e0d65',
    '15905a8abe79254945706d40705b366f',
    '49ed9159de2df8553c765be6d2539a7b',
    'c18206319582ebd88969cf047312fcb3',
    'b0377a9658d3c8efa7a0e13a5fe46092',
    'd3b2098bdaac0061a3142829b605064f',
    'e31d04254aeec33aa934bc0db2aa97e8',
    'c6e79cd980e94d6d09f7382c3ee4468e',
    'd60208a9b2ad42b431c4f695b7ec9700',
    'b977982710d266abc566f9a0b7e0bbbd',
    '82ee2ac3e74a11afff527631f8c4662a',
    'b9a7092fe491de58212b5b67f7f345ef',
    '3c232483975acabacf90af407908dac5',
    '15bf4f77a16045071387cac92bcdeb73',
    '8e0a137b3258046d26af562cbfb3b57a',
    'aa55695ebdd109dc14a067a9fb99e676',
    'aa1bf152432929535d163932e6152157',
    'a27510f78891e1f9a201ae46004d4658',
    '772b0251c3b4f0e5664b8a51eb8845f8',
    '9071fc579a69b1b07f3aa493ea7509ae',
    'fbfeaa3fe3c9754f9b0330ecfce21a9c',
    '7a18b81937fbd2a4124b5008ff4f3eca',
    '428edd391045d4a935dfffeb6661fffe',
    '452201371d3970c6157f11ac4360977c',
    'b2dc608888047b4c6f49cf2e0cda4d6b',
    '5104538c9cf0c19962d5f6a69f9fda02',
    'c704c7c8ea76088f1d20970ea31e8ff3',
    'bc96cad0ed0d0cc35cbd39892f6efcdc',
    'b0db75580034d438f2d9a06824ba7ed6',
    '07fb7be5351511cafe30a73d301de01e',
    'df6ab346b365a35c61abdb460ae0dbf8',
    '3162d1f09522ffd0b68455313a49d30a',
    'ab355e7e11100e2fdde1a84abfc69641',
    '19906462b2d8a97dab786ba4d9b50242',
    '2ce2acb89172fed7d0f3e792c19ad1d6',
    '163a2d66c8e8818207d7739455403ea7',
    '2bf5f27cf0f509c61b7b23921c649a96',
    '8d75c252bf86e0a8cefbad9102e13d95',
    'c4b7978d6207a5783c5d4cb5423ff2c9',
    '209e214399b132ffa6bd0246c1f9e37a',
    'f23461ebc951502050dc6b8f1d11adb4',
    '62a072f3d7c47c04917b67fb1a0d77dc',
    'f8dd85884b1c6879f574709f666dbec8',
    'bd45d9f9a394d671d86bc076f351385d',
    '0689f30d28a466f3f1de82a0b739bd4a',
    'aae74a9d2f107396623c7d96f7ab08f2',
    '94996106d150aef4072296beb5f81c6c',
    '67b3730cdc8ad1b80797c2879c6e0a49',
    '68570e408eed405a574f096ca57c9711',
    '40b3895e09a7ebc921026dd208cd9c86',
  ], KEY = 'lycode', $ = i => document.getElementById(i), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  let ok = false, to = '', busy = false, back;
  try { ok = LIST.includes(localStorage.getItem(KEY)); } catch {}
  if (!ok && /tarot|liuyao/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);   // 没解锁时，直接打开内页链接也先回到书
  const clean = s => s.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const print = async s => { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(s), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode(SALT), iterations: 200000 }, k, 128)); };
  const box = () => $('lock'), msg = t => { $('lkm').textContent = t; $('lki').setAttribute('aria-invalid', !!t); };
  const others = v => ['home', 'snd', 'gate'].forEach(i => { if ($(i)) $(i).inert = v; });
  const close = () => { box().hidden = true; others(false); back?.focus?.(); };
  window.Lock = {
    get ok() { return ok; },
    ask(where) { to = where; back = document.activeElement; box().hidden = false; others(true); msg(''); $('lki').focus(); }
  };
  addEventListener('DOMContentLoaded', () => {
    $('lkx').addEventListener('click', close);
    box().addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    $('lki').addEventListener('input', () => msg(''));
    $('lkf').addEventListener('submit', async e => {
      e.preventDefault(); if (busy) return; const s = clean($('lki').value);
      if (!s) return msg('请先输入兑换码。'); if (s.length !== 12) return msg('兑换码是 12 位字母和数字，请检查有没有漏掉。');
      if (!window.crypto?.subtle) return msg('这个浏览器无法验证，请换系统自带的浏览器打开。');
      busy = true; $('lkb').textContent = '正在验证'; let h = ''; try { h = await print(s); } catch {} busy = false; $('lkb').textContent = '开始体验';
      if (!h) return msg('验证没有完成，请再试一次。'); if (!LIST.includes(h)) { $('lki').select(); return msg('没有找到这个兑换码，请检查后再试。'); }
      ok = true; try { localStorage.setItem(KEY, h); } catch {} window.Sound?.play('ding'); close(); window.enter(to);
    });
  });
})();
