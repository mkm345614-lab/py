// ✨ ميزات البونص العشر: حالة وتواجد، عدم إزعاج، تفاعلات على الرسائل، تثبيت رسالة، وضع بطيء،
// ترحيب الغرفة، ثيم الغرفة، لغز اليوم، لعبة خمن الرقم، وصندوق الحظ الساعي. + مؤقت تركيز بالواجهة.
// الملف كله لحاله مثل social.js و challenge.js: احذفه وأعد التشغيل وباقي التطبيق بيضل شغال.
const crypto = require('crypto');

const MOODS = ['🙂', '😎', '😴', '🥱', '🎮', '🎵', '🎧', '📚', '💼', '🏃', '💪', '🌙'];
const REACTS = ['❤️', '😂', '🔥', '👍', '😮', '😢'];
const SLOW = [0, 5, 15, 30];
const THEMES = ['violet', 'ocean', 'sunset', 'forest', 'mono'];
const BOX_MS = 3600000;
const RIDDLES = [
  { q: 'شيء له أسنان وما بيعض؟', a: 'المشط', h: 'موجود بالحمام أغلب الوقت' },
  { q: 'ما الذي يصعد ولا ينزل أبداً؟', a: 'العمر', h: 'كل يوم بيزيد' },
  { q: 'له عين واحدة وما بيشوف؟', a: 'الإبرة', h: 'بتخيط الهدوم' },
  { q: 'ما هو الشيء الذي أمامك دائماً ولا تراه؟', a: 'المستقبل', h: 'لسا ما إجا' },
  { q: 'يمشي بلا رجلين ويدخل الأذن؟', a: 'الصوت', h: 'بتسمعه هلأ' },
  { q: 'شيء كل ما أخذت منه يكبر؟', a: 'الحفرة', h: 'بتحفر بالأرض' },
  { q: 'له رقبة وما إله رأس؟', a: 'القميص', h: 'بتلبسه' },
  { q: 'ما الذي يكون أمامك ولا تستطيع لمسه؟', a: 'الماضي', h: 'راح وانتهى... أو يمكن العكس' },
  { q: 'أنا ابن الماء، إذا تركوني بالماء بموت، مين أنا؟', a: 'الثلج', h: 'أبيض وبارد' },
  { q: 'شيء بيمشي وبيوقف بلا رجلين؟', a: 'الساعة', h: 'بتعرف الوقت منها' },
  { q: 'ما هو الباب الذي لا يُفتح؟', a: 'الباب المفتوح', h: 'فكّر بالعكس' },
  { q: 'له أربع رجلين وما بيمشي؟', a: 'الكرسي', h: 'بتقعد عليه' },
];
const normAns = s => String(s || '').normalize('NFKC').toLowerCase()
  .replace(/[\u061C\u064B-\u065F\u0670\u0640\u200B-\u200F\uFEFF]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^\p{L}\p{N}]/gu, '');
const dayStr = () => new Date().toISOString().slice(0, 10);
const riddleOfDay = () => {
  const d = dayStr();
  let h = 7;
  for (const c of d) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return RIDDLES[h % RIDDLES.length];
};

// ---------- جزء المتصفح ----------
function client() {
  const SLOW_KEYS = [0, 5, 15, 30];
  const THEME_KEYS = ['violet', 'ocean', 'sunset', 'forest', 'mono'];
  const css = document.createElement('style');
  css.textContent = `
    #bonusBox { width: min(460px, 95vw); max-height: 88vh; text-align: right; }
    #bonusBox .bsec { border-top: 1px solid #344054; padding: 10px 0; }
    #bonusBox h4 { margin: 4px 0 8px; }
    #bonusBox input, #bonusBox select { width: 100%; margin: 4px 0; }
    #bonusMsg { color: #fdb022; min-height: 1.3em; margin: 4px 0; }
    #bonusBox button.sel { background: #7f56d9; }
    .moods button { font-size: 20px; padding: 6px 9px; }
    .reacts { display: inline-flex; gap: 2px; margin-inline-start: 8px; vertical-align: middle; }
    .rchip { background: none; padding: 1px 4px; font-size: 14px; opacity: .55; }
    .log p:hover .rchip { opacity: 1; }
    .rcounts { font-size: 12px; color: #f0abfc; margin-inline-start: 4px; }
    #pinBar { border: 1px solid #f59e0b; background: #f59e0b1e; border-radius: 10px; padding: 6px 10px; margin: 6px 0; font-size: 13px; display: flex; gap: 8px; align-items: center; }
    #pinBar span { flex: 1; overflow-wrap: anywhere; }
    #slowBadge { background: #7f56d9; color: #fff; border-radius: 999px; padding: 2px 10px; font-size: 12px; }
    #room[data-theme='ocean'] { border-color: #22d3ee; box-shadow: 0 0 26px #22d3ee33, inset 0 0 60px #0e749022; }
    #room[data-theme='sunset'] { border-color: #fb923c; box-shadow: 0 0 26px #fb923c33, inset 0 0 60px #9a341222; }
    #room[data-theme='forest'] { border-color: #4ade80; box-shadow: 0 0 26px #4ade8033, inset 0 0 60px #16653422; }
    #room[data-theme='mono'] { border-color: #e5e7eb; box-shadow: 0 0 26px #ffffff22, inset 0 0 60px #ffffff11; }
    #room[data-theme='violet'] { border-color: #a78bfa; box-shadow: 0 0 26px #a78bfa33; }
    .brow { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .brow button { margin: 2px 0; }`;
  document.head.append(css);

  const say = t => { const m = $('bonusMsg'); if (m) m.textContent = t; };
  const call = async (path, body) => { try { return await api('/api/bonus/' + path, body || {}); } catch (e) { say(e.message); toast(e.message); return null; } };
  const mini = (label, parent, fn, cls = 'alt') => { const b = el('button', label, parent, cls); b.type = 'button'; if (fn) b.onclick = fn; return b; };

  // ----- زر بالشريط وبالإعدادات -----
  const barBtn = el('button', '✨ ميزات', $('bar'), 'alt');
  barBtn.id = 'bonusBtn';
  el('h4', '✨ ميزات البونص', $('settings'));
  mini('افتح ميزات البونص', $('settings'), () => openBox());

  // ----- شريط الرسالة المثبتة وشارة البطء -----
  const pinBar = el('div', '', $('panelChat')); pinBar.id = 'pinBar'; pinBar.hidden = true;
  $('panelChat').querySelector('.log').before(pinBar);
  const slowBadge = el('span', '', $('panelChat').querySelector('.panelHead'), ''); slowBadge.id = 'slowBadge'; slowBadge.hidden = true;

  let boss = false, curMood = '', ME = null, boxNextAt = 0, pomoEnd = +(localStorage.getItem('bonusPomo') || 0);
  const applyTheme = t => { $('room').dataset.theme = t || ''; };
  const applySlow = s => { slowBadge.hidden = !s; slowBadge.textContent = s ? '🐢 بطيء ' + s + ' ث' : ''; };

  // ----- صندوق الحوار -----
  const box = el('dialog', '', document.body); box.id = 'bonusBox';
  const head = el('div', '', box, 'row');
  el('h3', '✨ ميزات البونص', head);
  mini('✖', head, () => box.close()).classList.add('fit');
  const msgEl = el('p', '', box); msgEl.id = 'bonusMsg';

  // حالتي
  const s1 = el('div', '', box, 'bsec');
  el('h4', '🙂 حالتي وتواجدي (بتظهر عند الكل)', s1);
  const moodRow = el('div', '', s1, 'moods');
  const moodBtns = {};
  for (const m of ['', ...MOODS]) {
    const b = mini(m || '🚫', moodRow, () => { curMood = m; renderMood(); });
    moodBtns[m] = b;
  }
  function renderMood() { for (const [m, b] of Object.entries(moodBtns)) b.classList.toggle('sel', m === curMood); }
  const statusInp = el('input', '', s1); statusInp.maxLength = 30; statusInp.placeholder = 'نبذة قصيرة... (مثال: بلعب 🎮)';
  const dndBtn = mini('🌙 وضع عدم الإزعاج: مطفي', s1, async () => { if (await call('dnd', { on: !(ME?.dnd) })) loadMe(); });
  mini('💾 احفظ حالتي', s1, async () => { if (await call('status', { mood: curMood, text: statusInp.value })) { say('✅ انحفظت حالتك'); loadMe(); } }, '');

  // إحصائياتي + صندوق الحظ + لغز اليوم
  const s2 = el('div', '', box, 'bsec');
  el('h4', '📊 إحصائياتي', s2);
  const statsEl = el('div', '', s2);
  const boxBtn = mini('🎁 افتح صندوق الحظ', s2, async () => {
    const r = await call('box', {});
    if (r) { say('🎁 ربحت ' + r.amount + ' قطعة 🪙'); loadMe(); }
  }, '');
  const boxLine = el('small', '', s2);
  el('h4', '🧩 لغز اليوم', s2);
  const riddleEl = el('div', '', s2);
  const riddleInp = el('input', '', s2); riddleInp.placeholder = 'جوابك...'; riddleInp.maxLength = 40; riddleInp.autocomplete = 'off';
  const riddleBtn = mini('💡 جواب', s2, async () => {
    const r = await call('riddle', { answer: riddleInp.value });
    if (r) { say('🎉 صح! +' + r.reward + ' 🪙'); riddleInp.value = ''; loadMe(); }
  }, '');
  const hintBtn = mini('🪙 تلميح بـ 10 قطع', s2, async () => {
    const r = await call('riddle', { hint: true });
    if (r?.hint) { say('💡 تلميح: ' + r.hint); loadMe(); }
  });

  // خمن الرقم
  const s3 = el('div', '', box, 'bsec');
  el('h4', '🔢 خمن الرقم (بالغرفة)', s3);
  const guessLine = el('div', 'ادخل غرفة وابدأ لعبة، أو خمن رقم اللعبة الجارية', s3);
  const startBtn = mini('🎲 ابدأ لعبة (1-100)', s3, async () => { await call('guess-start', {}); loadMe(); });
  const guessInp = el('input', '', s3); guessInp.placeholder = 'رقمك من 1 لـ 100...'; guessInp.type = 'number'; guessInp.maxLength = 3;
  mini('🔢 خمّن', s3, async () => { if (await call('guess', { n: guessInp.value })) guessInp.value = ''; loadMe(); }, '');

  // مؤقت التركيز
  const s4 = el('div', '', box, 'bsec');
  el('h4', '⏱️ مؤقت تركيز', s4);
  const pomoLine = el('div', 'ما في مؤقت شغال', s4);
  const prow = el('div', '', s4, 'brow');
  for (const mins of [10, 25, 45]) mini(mins + ' د', prow, () => { pomoEnd = Date.now() + mins * 60000; localStorage.setItem('bonusPomo', String(pomoEnd)); });
  mini('✖ إلغاء', prow, () => { pomoEnd = 0; localStorage.removeItem('bonusPomo'); pomoLine.textContent = 'ما في مؤقت شغال'; });

  // تحكم الغرفة (لصاحبها / الأدمن)
  const s5 = el('div', '', box, 'bsec'); s5.id = 'bonusRoomCtl';
  el('h4', '🎛️ تحكم الغرفة (لصاحبها أو الأدمن)', s5);
  el('small', '🐢 الوضع البطيء بين الرسائل:', s5);
  const slowRow = el('div', '', s5, 'brow');
  for (const s of SLOW_KEYS) mini(s ? s + ' ث' : 'مطفي', slowRow, async () => { if (await call('slow', { secs: s })) loadMe(); });
  const welInp = el('input', '', s5); welInp.maxLength = 200; welInp.placeholder = '👋 رسالة ترحيب الغرفة...';
  mini('💾 احفظ الترحيب', s5, async () => { if (await call('welcome', { text: welInp.value })) { say('✅ انحفظ الترحيب'); loadMe(); } });
  el('small', '🎨 ثيم الغرفة:', s5);
  const themeRow = el('div', '', s5, 'brow');
  for (const t of THEME_KEYS) mini(t, themeRow, async () => { if (await call('theme', { theme: t })) loadMe(); });

  function renderMe() {
    if (!ME) return;
    boxBtn.disabled = Date.now() < boxNextAt;
    const st = ME.stats;
    statsEl.textContent = '🪙 ' + st.coins + ' قطعة • ⭐ مستوى ' + st.lv + ' • 💬 ' + st.msgs + ' رسالة • 🛒 ' + st.owned + ' تأثير • 👥 ' + st.friends + ' صديق • 🏆 ' + st.quizWins + ' فوز بالتحدي • 🎮 ' + st.games + ' لعبة بونص • 🔥 سلسلة ' + st.streak + ' يوم';
    dndBtn.textContent = ME.dnd ? '🌙 وضع عدم الإزعاج: شغال' : '🌙 وضع عدم الإزعاج: مطفي';
    riddleEl.textContent = ME.riddle.done ? '✅ حلّيت لغز اليوم، راجعنا بكرا' : '❓ ' + ME.riddle.q;
    riddleBtn.disabled = hintBtn.disabled = riddleInp.disabled = !!ME.riddle.done;
    if (ME.riddle.hinted) say('💡 تلميح اليوم: ' + ME.riddle.hint);
    s5.hidden = !ME.room?.boss;
    if (!s5.hidden) { welInp.value = ME.room.welcome || ''; applySlow(ME.room.slow || 0); applyTheme(ME.room.theme); }
    renderGuess();
  }
  function renderGuess() {
    const g = ME?.guess;
    if (!g?.active) guessLine.textContent = room ? 'ما في لعبة جارية بالغرفة، ابدأ وحدة وخلي الباقي يخمن' : 'ادخل غرفة أول';
    else guessLine.textContent = '🎲 لعبة جارية من ' + g.by + ' • المحاولات: ' + g.tries + (g.last ? ' • آخر تخمين: ' + g.last.n + ' (' + g.last.hint + ')' : '');
    startBtn.disabled = !room || !!g?.active;
  }
  async function loadMe() {
    try { ME = await api('/api/bonus/me'); } catch { return; }
    boxNextAt = Date.now() + (ME.boxInSec || 0) * 1000;
    curMood = ME.status?.e || '';
    if (document.activeElement !== statusInp) statusInp.value = ME.status?.t || '';
    boss = !!ME.room?.boss;
    renderMood(); renderMe();
    applyReactions(ME.reactions || {});
    if (ME.pin) drawPin(ME.pin); else drawPin(null);
    if (ME.room) { applySlow(ME.room.slow || 0); applyTheme(ME.room.theme); }
  }
  function openBox() { say(''); if (!box.open) box.showModal(); loadMe(); }
  barBtn.onclick = openBox;

  // ----- التفاعلات والتثبيت على الرسائل -----
  function enrich(p, m) {
    if (!p || !m?.at || !m.id || p.dataset.bonus) return;
    p.dataset.bonus = '1'; p.dataset.rkey = m.at + '|' + m.id;
    const row = el('span', '', p, 'reacts');
    for (const e of REACTS) {
      const b = el('button', e, row, 'rchip alt'); b.type = 'button';
      b.onclick = async ev => { ev.stopPropagation(); const r = await call('react', { at: m.at, who: m.id, emoji: e }); if (r) applyReactions({ [m.at + '|' + m.id]: r.counts }); };
    }
    if (boss) {
      const pin = el('button', '📌', row, 'rchip alt'); pin.type = 'button'; pin.title = 'تثبيت الرسالة';
      pin.onclick = async ev => { ev.stopPropagation(); await call('pin', { at: m.at, who: m.id }); loadMe(); };
    }
    el('span', '', row, 'rcounts').dataset.for = m.at + '|' + m.id;
  }
  function applyReactions(map) {
    for (const [k, counts] of Object.entries(map || {})) {
      const txt = Object.entries(counts).filter(([, n]) => n > 0).map(([e, n]) => e + n).join(' ');
      document.querySelectorAll('.rcounts').forEach(s => { if (s.dataset.for === k) s.textContent = txt; });
    }
  }
  function drawPin(pin) {
    pinBar.replaceChildren();
    if (!pin) { pinBar.hidden = true; return; }
    pinBar.hidden = false;
    el('span', '📌 ' + pin.name + ': ' + (pin.image ? '[صورة]' : pin.text), pinBar);
    if (boss) mini('✖', pinBar, async () => { await call('pin', { at: pin.at, who: pin.who }); loadMe(); });
  }

  window.plugins ||= {};
  const on = (type, fn) => { const old = window.plugins[type]; window.plugins[type] = m => { old?.(m); fn(m); }; };
  on('chat', m => enrich($('log').lastElementChild, m));
  on('room', m => {
    const ps = [...$('log').children];
    (m.history || []).forEach((msg, i) => enrich(ps[i], msg));
    applyTheme(m.theme); drawPin(null); loadMe();
  });
  on('me', m => { boss = !!(m.owner || m.admin); });
  on('react', m => applyReactions({ [m.key]: m.counts }));
  on('pin', m => drawPin(m.pin));
  on('slowmode', m => applySlow(m.secs));
  on('roomTheme', m => applyTheme(m.theme));
  on('guess', m => {
    if (m.state === 'finished') { toast('🔢 ' + m.text); if (ME) { ME.guess = { active: false }; renderGuess(); } }
    else if (ME) { ME.guess = { active: true, by: m.by, tries: m.tries, last: m.last }; renderGuess(); }
  });

  // ----- عدادات حية: صندوق الحظ ومؤقت التركيز -----
  setInterval(() => {
    if (ME) {
      const left = Math.max(0, Math.ceil((boxNextAt - Date.now()) / 1000));
      boxLine.textContent = left > 0 ? '🎁 الصندوق الجاي بعد ' + Math.ceil(left / 60) + ' دقيقة' : '🎁 صندوقك جاهز هلأ!';
      boxBtn.disabled = left > 0;
    }
    if (pomoEnd) {
      const left = pomoEnd - Date.now();
      if (left <= 0) {
        pomoEnd = 0; localStorage.removeItem('bonusPomo');
        pomoLine.textContent = 'ما في مؤقت شغال';
        toast('⏱️ خلص وقت التركيز!'); chime(880, 0.3);
      } else {
        const s = Math.ceil(left / 1000);
        pomoLine.textContent = '⏱️ ضايل ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' (بيضل شغال لو سكرت الصفحة)';
      }
    }
  }, 1000);
}

// ---------- جزء السيرفر ----------
module.exports = ({ users, online, rooms, history, push, inRoom, persist, wallet, send, fail, limited, clean, isBad, punish, isMuted, person, sendOnline, levelOf }) => {
  const reactions = new Map(); // "at|who" -> Map emoji -> Set(userKey)
  const pins = new Map(); // room -> {key, who, name, text, image, at}
  const guesses = new Map(); // room -> {n, by, tries, players:Set, timer, last}
  const rKey = (at, who) => at + '|' + who;
  const countsOf = k => {
    const out = {};
    reactions.get(k)?.forEach((set, e) => { if (set.size) out[e] = set.size; });
    return out;
  };
  const roomReactions = room => {
    const out = {};
    for (const m of history.get(room) || []) { const c = countsOf(rKey(m.at, m.id)); if (Object.keys(c).length) out[rKey(m.at, m.id)] = c; }
    return out;
  };
  const bossOf = (room, key, user) => rooms.get(room)?.owner === key || !!user?.admin;
  const tellRoom = (room, msg) => inRoom(room).forEach(k => push(k, msg));
  const credit = (u, n) => { u.coins = Math.max(0, (u.coins || 0) + n); };

  function mePayload(key, user) {
    const room = online.get(key)?.room, r = room ? rooms.get(room) : null;
    const riddle = riddleOfDay();
    const rd = user.riddle?.d === dayStr() ? user.riddle : null;
    const g = guesses.get(room);
    return {
      status: user.status || { e: '', t: '' }, dnd: !!user.dnd,
      boxInSec: Math.max(0, Math.ceil((BOX_MS - (Date.now() - (user.boxAt || 0))) / 1000)),
      riddle: { q: riddle.q, hint: riddle.h, done: !!rd?.done, hinted: !!rd?.hinted },
      guess: g ? { active: true, by: users.get(g.by)?.name || '', tries: g.tries, last: g.last || null } : { active: false },
      pin: room ? (pins.get(room) || null) : null,
      reactions: room ? roomReactions(room) : {},
      room: room ? { boss: bossOf(room, key, user), slow: r?.slow || 0, theme: r?.theme || '', welcome: r?.welcome || '' } : null,
      stats: { lv: levelOf(user.xp), xp: user.xp || 0, msgs: user.msgs || 0, coins: user.coins || 0, owned: (user.owned || []).length, friends: (user.friends || []).length, quizWins: user.quizWins || 0, streak: user.streak || 0, games: user.games || 0 },
    };
  }

  function refreshPerson(key) {
    const room = online.get(key)?.room;
    push(key, { type: 'me', ...person(key) });
    if (room) inRoom(room).filter(o => o !== key).forEach(o => push(o, { type: 'member', ...person(key) }));
    sendOnline();
  }

  return {
    script: '(' + client.toString() + ')();\n',

    async get(route, key, user, res) {
      if (route !== 'GET /api/bonus/me') return false;
      if (limited('bonusme' + key, 30)) { fail(res, 'على مهلك شوي', 429); return true; }
      send(res, 200, mePayload(key, user));
      return true;
    },

    route(res, route, key, body, user) {
      const room = online.get(key)?.room;
      const needRoom = () => { if (!room) { fail(res, 'ادخل غرفة أول'); return false; } return true; };
      const notMuted = () => { if (isMuted(key, room, 'chat')) { fail(res, 'إنت ممنوع من الكتابة', 403); return false; } return true; };
      const needBoss = () => { if (!needRoom() || !bossOf(room, key, user)) { if (room) fail(res, 'هادا لصاحب الغرفة أو الأدمن بس', 403); return false; } return true; };

      if (route === 'POST /api/bonus/status') {
        if (limited('bst' + key, 10)) return fail(res, 'على مهلك شوي', 429);
        const mood = MOODS.includes(body.mood) ? body.mood : '';
        const text = clean(body.text, 30);
        if (text && isBad(text)) return punish(res, key, 'الحالة');
        if (!mood && !text) delete user.status; else user.status = { e: mood, t: text };
        persist(); refreshPerson(key);
        return send(res, 200, {});
      }
      if (route === 'POST /api/bonus/dnd') {
        user.dnd = !!body.on;
        persist(); refreshPerson(key);
        return send(res, 200, {});
      }
      if (route === 'POST /api/bonus/box') {
        if (limited('bbox' + key, 5)) return fail(res, 'على مهلك شوي', 429);
        const left = BOX_MS - (Date.now() - (user.boxAt || 0));
        if (left > 0) return fail(res, 'الصندوق بعده مقفّل، ضايل ' + Math.ceil(left / 60000) + ' دقيقة');
        const amount = crypto.randomInt(5, 26);
        user.boxAt = Date.now(); user.games = (user.games || 0) + 1;
        credit(user, amount); persist(); push(key, wallet(user));
        return send(res, 200, { amount });
      }
      if (route === 'POST /api/bonus/riddle') {
        if (limited('brid' + key, 12)) return fail(res, 'على مهلك شوي', 429);
        const today = dayStr(), riddle = riddleOfDay();
        if (user.riddle?.d !== today) user.riddle = { d: today, done: false, hinted: false, tries: 0 };
        const rd = user.riddle;
        if (rd.done) return fail(res, 'حلّيته اليوم، راجعنا بكرا 🧩');
        if (body.hint) {
          if (!rd.hinted) {
            if ((user.coins || 0) < 10) return fail(res, 'ما معك 10 قطع للتلميح');
            credit(user, -10); rd.hinted = true; persist(); push(key, wallet(user));
          }
          return send(res, 200, { hint: riddle.h });
        }
        const ans = normAns(body.answer);
        if (!ans) return fail(res, 'اكتب جوابك');
        if (isBad(String(body.answer))) return punish(res, key, 'لغز اليوم');
        rd.tries++;
        if (rd.tries > 30) return fail(res, 'خلصت محاولاتك اليوم، راجعنا بكرا');
        if (ans !== normAns(riddle.a)) return fail(res, '❌ غلط، جرّب كمان (' + rd.tries + '/30)');
        rd.done = true;
        credit(user, 30); user.games = (user.games || 0) + 1;
        persist(); push(key, wallet(user));
        return send(res, 200, { reward: 30 });
      }
      if (route === 'POST /api/bonus/react') {
        if (!needRoom() || !notMuted()) return;
        if (limited('bre' + key, 30)) return fail(res, 'على مهلك شوي', 429);
        const emoji = REACTS.includes(body.emoji) ? body.emoji : '';
        const at = Math.floor(+body.at), who = String(body.who || '').slice(0, 40);
        if (!emoji || !at || !who) return fail(res, 'تفاعل غير صالح');
        const msg = (history.get(room) || []).find(m => m.at === at && m.id === who);
        if (!msg) return fail(res, 'الرسالة مش موجودة');
        const k = rKey(at, who);
        if (!reactions.has(k)) reactions.set(k, new Map());
        const byEmoji = reactions.get(k);
        if (!byEmoji.has(emoji)) byEmoji.set(emoji, new Set());
        const set = byEmoji.get(emoji);
        set.has(key) ? set.delete(key) : set.add(key);
        const counts = countsOf(k);
        tellRoom(room, { type: 'react', key: k, counts });
        return send(res, 200, { counts });
      }
      if (route === 'POST /api/bonus/pin') {
        if (!needBoss()) return;
        const at = Math.floor(+body.at), who = String(body.who || '').slice(0, 40);
        const k = rKey(at, who);
        if (pins.get(room)?.key === k) pins.delete(room);
        else {
          const msg = (history.get(room) || []).find(m => m.at === at && m.id === who);
          if (!msg) return fail(res, 'الرسالة مش موجودة');
          pins.set(room, { key: k, who, name: msg.name, text: msg.text || '', image: !!msg.image, at });
        }
        tellRoom(room, { type: 'pin', pin: pins.get(room) || null });
        return send(res, 200, {});
      }
      if (route === 'POST /api/bonus/slow') {
        if (!needBoss()) return;
        const secs = Math.floor(+body.secs);
        if (!SLOW.includes(secs)) return fail(res, 'اختر 0 أو 5 أو 15 أو 30 ثانية');
        const r = rooms.get(room);
        if (secs) r.slow = secs; else delete r.slow;
        persist();
        tellRoom(room, { type: 'slowmode', secs });
        return send(res, 200, {});
      }
      if (route === 'POST /api/bonus/welcome') {
        if (!needBoss()) return;
        const text = clean(body.text, 200);
        if (text && isBad(text)) return fail(res, 'الترحيب فيه كلام غير لائق');
        const r = rooms.get(room);
        if (text) r.welcome = text; else delete r.welcome;
        persist();
        return send(res, 200, {});
      }
      if (route === 'POST /api/bonus/theme') {
        if (!needBoss()) return;
        const theme = THEMES.includes(body.theme) ? body.theme : 'violet';
        rooms.get(room).theme = theme;
        persist();
        tellRoom(room, { type: 'roomTheme', theme });
        return send(res, 200, {});
      }
      if (route === 'POST /api/bonus/guess-start') {
        if (!needRoom() || !notMuted()) return;
        if (limited('bgs' + key, 6)) return fail(res, 'على مهلك شوي', 429);
        if (guesses.has(room)) return fail(res, 'في لعبة جارية هلأ');
        const g = { by: key, n: crypto.randomInt(1, 101), tries: 0, players: new Set(), last: null, timer: null };
        g.timer = setTimeout(() => {
          if (guesses.get(room) !== g) return;
          guesses.delete(room);
          tellRoom(room, { type: 'guess', state: 'finished', text: 'انتهى الوقت! الرقم كان ' + g.n });
        }, 180000);
        guesses.set(room, g);
        tellRoom(room, { type: 'guess', state: 'playing', by: user.name, tries: 0, last: null });
        user.games = (user.games || 0) + 1; persist();
        return send(res, 200, {});
      }
      if (route === 'POST /api/bonus/guess') {
        if (!needRoom() || !notMuted()) return;
        if (limited('bgu' + key, 20)) return fail(res, 'على مهلك شوي', 429);
        const g = guesses.get(room);
        if (!g) return fail(res, 'ما في لعبة جارية');
        if (g.by === key) return fail(res, 'إنت اللي بدأت اللعبة، خلي غيرك يخمن 😄');
        const n = Math.floor(+body.n);
        if (!(n >= 1 && n <= 100)) return fail(res, 'الرقم من 1 لـ 100');
        g.tries++; g.players.add(key);
        const diff = Math.abs(n - g.n);
        const hint = n === g.n ? '🎯 صح!' : (n < g.n ? '⬆️ أعلى' : '⬇️ أوطى') + (diff <= 5 ? ' 🔥 قريب كثير!' : diff <= 15 ? ' 🌡️ قريب' : diff <= 30 ? ' 😐 بعيد شوي' : ' ❄️ بعيد');
        g.last = { n, hint, by: user.name };
        if (n === g.n) {
          clearTimeout(g.timer);
          guesses.delete(room);
          credit(user, 25); user.games = (user.games || 0) + 1;
          g.players.forEach(pk => { const pu = users.get(pk); if (pu && pk !== key) pu.games = (pu.games || 0) + 1; });
          persist(); push(key, wallet(user));
          tellRoom(room, { type: 'guess', state: 'finished', text: '🔢 ' + user.name + ' خمّن الرقم ' + g.n + ' من ' + g.tries + ' محاولة وربح 25 قطعة 🪙' });
        } else {
          tellRoom(room, { type: 'guess', state: 'playing', by: users.get(g.by)?.name || '', tries: g.tries, last: g.last });
        }
        return send(res, 200, { hint, tries: g.tries });
      }
      return fail(res, 'غير موجود', 404);
    },
  };
};
