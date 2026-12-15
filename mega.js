// 🚀 ميزات الميغا الثلاثون: عجلة حظ، خدش، مبارزات نرد وورقة، مسابقات، سلسلة كلمات،
// ارسم وخمن، رد فعل، مزاد تأثيرات، قصص، بروفايل، حفظ رسائل، اسألني، اقتراحات، عدّاد... (الـ GIF والرسم بالواجهة)
// الملف كله لحاله مثل bonus.js: احذفه وأعد التشغيل وباقي التطبيق بيضل شغال.
const crypto = require('crypto');
const rint = n => crypto.randomInt(n);
const pick = a => a[rint(a.length)];
const rid = () => crypto.randomBytes(4).toString('hex');
const normAns = s => String(s || '').normalize('NFKC').toLowerCase()
  .replace(/[\u061C\u064B-\u065F\u0670\u0640\u200B-\u200F\uFEFF]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^\p{L}\p{N}]/gu, '');
const normWord = s => normAns(s).replace(/[^\u0600-\u06FF]/g, '');

const SPIN_PRIZES = [0, 5, 10, 15, 25, 50, 100, 500];
const SPIN_W = [300, 250, 180, 120, 80, 40, 25, 5];
const COLORS = ['#f472b6', '#60a5fa', '#4ade80', '#facc15', '#c084fc', '#fb923c', '#fff', '#94a3b8'];
const RPS = ['rock', 'paper', 'scissors'];
const RPS_BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
const RPS_AR = { rock: '✊ حجر', paper: '✋ ورقة', scissors: '✌️ مقص' };
const DG_WORDS = ['سيارة', 'مدرسة', 'قطة', 'موز', 'جبل', 'بحر', 'شمس', 'قلم', 'كتاب', 'باب', 'نار', 'ثلج', 'وردة', 'طائرة', 'ساعة', 'هاتف', 'شجرة', 'سمكة', 'قلب', 'مفتاح', 'جسر', 'برج', 'نهر', 'خيمة'];
const QUIZ = [
  { q: 'ما هي عاصمة اليابان؟', opts: ['كيوتو', 'طوكيو', 'أوساكا', 'ناغويا'], a: 1 },
  { q: 'كم عدد ألوان قوس قزح؟', opts: ['5', '6', '7', '8'], a: 2 },
  { q: 'ما أسرع حيوان بري؟', opts: ['الأسد', 'الحصان', 'الفهد', 'الظبي'], a: 2 },
  { q: 'من رسم لوحة الموناليزا؟', opts: ['بيكاسو', 'دا فينشي', 'فان جوخ', 'رامبرانت'], a: 1 },
  { q: 'ما العنصر الأكثر وفرة بالكون؟', opts: ['الأكسجين', 'الهيدروجين', 'الكربون', 'الهيليوم'], a: 1 },
  { q: 'كم يوم في السنة الكبيسة؟', opts: ['364', '365', '366', '367'], a: 2 },
  { q: 'ما أكبر محيط بالعالم؟', opts: ['الأطلسي', 'الهندي', 'الهادئ', 'المتجمد'], a: 2 },
  { q: 'أي دولة اخترعت البيتزا؟', opts: ['فرنسا', 'إيطاليا', 'اليونان', 'إسبانيا'], a: 1 },
  { q: 'كم عدد قلوب الأخطبوط؟', opts: ['1', '2', '3', '4'], a: 2 },
  { q: 'ما لغة البرازيل الرسمية؟', opts: ['الإسبانية', 'البرتغالية', 'الإنجليزية', 'الفرنسية'], a: 1 },
  { q: 'من هو أول إنسان صعد القمر؟', opts: ['يوري غاغارين', 'نيل أرمسترونغ', 'باز أولدرين', 'جون غلين'], a: 1 },
  { q: 'ما أقرب كوكب للشمس؟', opts: ['الزهرة', 'المريخ', 'عطارد', 'الأرض'], a: 2 },
];
const PROVERBS = [
  { q: 'اللي بيعرف الحق وما بيحكي عنه...', opts: ['شريك الشيطان', 'بطل زمانه', 'أذكى الناس', 'ما إله قيمة'], a: 0 },
  { q: 'خير الكلام ما قلّ و...', opts: ['كبُر', 'دلّ', 'طال', 'عِظم'], a: 1 },
  { q: 'الصبر مفتاح...', opts: ['الجنان', 'الفرج', 'النجاح', 'كل خير'], a: 1 },
  { q: 'من حفر حفرة لأخيه...', opts: ['نام فيها', 'وقع فيها', 'كبرت عليه', 'ما استفاد'], a: 1 },
  { q: 'العلم في الصغر كالنقش على...', opts: ['الماء', 'الرمل', 'الحجر', 'الزجاج'], a: 2 },
  { q: 'درهم وقاية خير من قنطار...', opts: ['ذهب', 'مال', 'علاج', 'حكمة'], a: 2 },
  { q: 'الاتحاد...', opts: ['نصر', 'قوة', 'سر', 'نجاح'], a: 1 },
  { q: 'من جدّ وجد، ومن زرع...', opts: ['نام', 'حصد', 'تعب', 'تندم'], a: 1 },
  { q: 'الصديق وقت...', opts: ['الفرح', 'اللعب', 'الشدة', 'السفر'], a: 2 },
  { q: 'العين بصيرة واليد...', opts: ['قصيرة', 'سريعة', 'كريمة', 'بطيئة'], a: 0 },
];
const BADGES = [
  ['gif1', '🎬 صانع GIF', (u, m) => (m.acts.gif || 0) >= 1],
  ['meme1', '🖼️ صانع ميمات', (u, m) => (m.acts.meme || 0) >= 1],
  ['sticker1', '🏷️ صانع ملصقات', (u, m) => (m.acts.sticker || 0) >= 1],
  ['share10', '📣 مشارك نشيط ×10', (u, m) => (m.acts.share || 0) >= 10],
  ['duel3', '⚔️ مبارز لا يُقهر ×3', (u, m) => (m.acts.duelWin || 0) >= 3],
  ['quiz3', '🧠 عبقري المسابقات ×3', (u, m) => (m.acts.quizWin || 0) >= 3],
  ['chain10', '🔤 سيد السلسلة ×10', (u, m) => (m.acts.chain || 0) >= 10],
  ['draw2', '🎨 فنّان الرسم ×2', (u, m) => (m.acts.drawWin || 0) >= 2],
  ['react3', '⚡ رد فعل صاروخي ×3', (u, m) => (m.acts.react || 0) >= 3],
  ['auc1', '🔨 فاز بمزاد', (u, m) => (m.acts.aucWin || 0) >= 1],
  ['seller1', '🏪 باع بمزاد', (u, m) => (m.acts.aucSell || 0) >= 1],
  ['rich', '💎 ثري الميغا (1000 🪙)', u => (u.coins || 0) >= 1000],
  ['lvl5', '⭐ مستوى 5', (u, m, lv) => lv(u.xp) >= 5],
  ['social', '👥 اجتماعي (5 أصدقاء)', u => (u.friends || []).length >= 5],
];

module.exports = ({ users, online, rooms, history, push, inRoom, persist, wallet, send, fail, limited, clean, isBad, punish, isMuted, person, sendOnline, levelOf }) => {
  const duels = new Map(), quizzes = new Map(), chains = new Map(), dgs = new Map(), auctions = new Map(), sugRooms = new Map(), countdowns = new Map(), reactPend = new Map();
  const lastQuiz = new Map(), lastDG = new Map();
  const M = u => {
    if (!u.mega || typeof u.mega !== 'object') u.mega = {};
    const m = u.mega;
    m.acts ||= {}; m.badges ||= []; m.saved ||= []; m.ama ||= []; m.amaAsked ||= [];
    if (!m.claimedLv) m.claimedLv = 1;
    return m;
  };
  const credit = (u, n) => { u.coins = Math.max(0, (u.coins || 0) + n); };
  const coinsPush = (k, u) => { persist(); if (online.has(k)) push(k, wallet(u)); };
  const roomOf = key => online.get(key)?.room;
  const tellRoom = (room, msg) => inRoom(room).forEach(k => push(k, msg));
  const bossOf = (room, key, user) => rooms.get(room)?.owner === key || !!user?.admin;
  const say = (room, key, user, text) => {
    const msg = { type: 'chat', id: key, name: user.name, av: user.av || 0, fx: user.fx || '', mood: user.status?.e || '', text, at: Date.now() };
    history.set(room, [...(history.get(room) || []), msg].slice(-50));
    tellRoom(room, msg);
  };
  const shuffle = arr => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = rint(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  function checkBadges(key, u, announce) {
    const m = M(u), fresh = [];
    for (const [id, t, test] of BADGES) if (!m.badges.includes(id) && test(u, m, levelOf)) { m.badges.push(id); fresh.push(t); }
    if (fresh.length && announce && online.has(key)) push(key, { type: 'note', text: '🏅 وسام جديد: ' + fresh.join('، ') });
    return fresh;
  }
  const act = (key, u, k) => { const m = M(u); m.acts[k] = (m.acts[k] || 0) + 1; checkBadges(key, u, true); };

  // ---------- نشر الحالة ----------
  const pubQuiz = q => q && ({ type: q.type, q: q.q, opts: q.opts, endsAt: q.endsAt, by: q.byName });
  const pubChain = c => c && ({ letter: c.letter, lastWord: c.lastWord, by: c.byName, turns: c.turns, endsAt: c.endsAt, scores: Object.fromEntries(c.scores) });
  const pubAuction = a => a && ({ id: a.id, fx: a.fx, price: a.price, bid: a.bid, bidderName: a.bidderName, sellerName: a.sellerName, endsAt: a.endsAt });
  const pubSug = (room, key) => {
    const m = sugRooms.get(room);
    if (!m) return [];
    return [...m.values()].sort((a, b) => (b.up.size - b.down.size) - (a.up.size - a.down.size)).slice(0, 15)
      .map(s => ({ id: s.id, name: s.name, text: s.text, score: s.up.size - s.down.size, mine: s.up.has(key) ? 1 : s.down.has(key) ? -1 : 0 }));
  };
  function roomTopTalker(room) {
    const counts = new Map();
    for (const m of history.get(room) || []) if (m.name) counts.set(m.name, (counts.get(m.name) || 0) + 1);
    let best = null;
    counts.forEach((n, name) => { if (!best || n > best.n) best = { name, n }; });
    return best;
  }
  function mePayload(key, user) {
    const m = M(user), room = roomOf(key);
    const lv = levelOf(user.xp || 0), cur = 25 * (lv - 1) * (lv - 1), nxt = 25 * lv * lv;
    const now = Date.now();
    const members = room ? inRoom(room).map(k => ({ key: k, name: users.get(k)?.name || '' })) : [];
    const stories = [], profiles = {};
    if (room) for (const k of inRoom(room)) {
      const u = users.get(k); if (!u) continue;
      const mm = u.mega || {};
      if (mm.story && mm.story.exp > now) stories.push({ key: k, name: u.name, text: mm.story.t, color: mm.story.c });
      if (mm.profile) profiles[k] = { ...mm.profile, name: u.name };
    }
    const cd = (room, map) => Math.max(0, Math.ceil(((map.get(room) || 0) - now) / 1000));
    return {
      me: key, coins: user.coins || 0, xp: user.xp || 0, lv,
      xpProg: nxt > cur ? Math.min(100, Math.round(((user.xp || 0) - cur) / (nxt - cur) * 100)) : 100,
      xpNext: nxt, canClaimLv: lv > m.claimedLv, claimReward: lv * 15,
      spinInSec: Math.max(0, Math.ceil((20 - (now - (m.spinAt || 0)) / 1000))), scratchInSec: Math.max(0, Math.ceil((45 - (now - (m.scratchAt || 0)) / 1000))), reactInSec: Math.max(0, Math.ceil((25 - (now - (m.reactAt || 0)) / 1000))),
      acts: m.acts, badges: BADGES.map(([id, t, test]) => ({ id, t, ok: m.badges.includes(id) || !!test(user, m, levelOf) })),
      owned: user.owned || [], fx: user.fx || '',
      profile: m.profile || null, story: m.story && m.story.exp > now ? m.story : null, stories, profiles,
      saved: m.saved, amaMine: m.ama, amaAsked: m.amaAsked,
      reactPending: reactPend.has(key),
      duelsForMe: [...duels.values()].filter(d => d.to === key).map(d => ({ id: d.id, kind: d.kind, fromName: d.fromName, amount: d.amount })),
      room: room ? {
        boss: bossOf(room, key, user), members,
        quiz: pubQuiz(quizzes.get(room)), chain: pubChain(chains.get(room)),
        dg: dgs.get(room) ? { drawer: dgs.get(room).drawerName, endsAt: dgs.get(room).endsAt } : null,
        auction: pubAuction([...auctions.values()].find(a => a.room === room)),
        countdown: countdowns.get(room) ? { name: countdowns.get(room).name, endsAt: countdowns.get(room).endsAt, by: countdowns.get(room).byName } : null,
        suggest: pubSug(room, key),
        stats: { hist: (history.get(room) || []).length, top: roomTopTalker(room) },
      } : null,
      quizCdInSec: room ? cd(room, lastQuiz) : 0, dgCdInSec: room ? cd(room, lastDG) : 0,
    };
  }

  // ---------- المبارزات ----------
  function refundDuel(d, why) {
    const u = users.get(d.from);
    if (u) { credit(u, d.amount); coinsPush(d.from, u); }
    if (why && online.has(d.to)) push(d.to, { type: 'megaDuelEnd', text: '⚔️ انتهى التحدي: ' + why });
  }
  function endDuel(d) { clearTimeout(d.timer); duels.delete(d.id); }

  // ---------- المزاد ----------
  function endAuction(a) {
    auctions.delete(a.id); clearTimeout(a.timer);
    const room = a.room;
    if (a.bidder) {
      const w = users.get(a.bidder), s = users.get(a.seller);
      if (w) { w.owned = [...new Set([...(w.owned || []), a.fx])]; act(a.bidder, w, 'aucWin'); coinsPush(a.bidder, w); }
      if (s) { credit(s, Math.floor(a.bid * 0.95)); act(a.seller, s, 'aucSell'); coinsPush(a.seller, s); }
      const text = '🔨 بيعة! «' + a.fx + '» راحت لـ ' + a.bidderName + ' بـ ' + a.bid + ' 🪙';
      tellRoom(room, { type: 'megaAuctionEnd', text });
      if (s) say(room, a.seller, s, text);
    } else {
      const s = users.get(a.seller);
      if (s) { s.owned = [...new Set([...(s.owned || []), a.fx])]; coinsPush(a.seller, s); }
      const text = '🔨 خلص المزاد بدون مزايدات، رجع «' + a.fx + '» لصاحبه';
      tellRoom(room, { type: 'megaAuctionEnd', text });
      if (s) say(room, a.seller, s, text);
    }
    persist();
  }

  return {
    async get(route, key, user, res, url) {
      if (route === 'GET /api/mega/me') {
        if (limited('mmeme' + key, 30)) { fail(res, 'على مهلك شوي', 429); return true; }
        checkBadges(key, user, false); persist();
        send(res, 200, mePayload(key, user));
        return true;
      }
      if (route === 'GET /api/mega/top') {
        const k = ['coins', 'xp', 'msgs', 'games', 'quizWins'].includes(url?.searchParams.get('k')) ? url.searchParams.get('k') : 'coins';
        const board = [...users.entries()].filter(([, u]) => !u.ban)
          .sort((a, b) => (b[1][k] || 0) - (a[1][k] || 0)).slice(0, 15)
          .map(([kk, u]) => ({ key: kk, name: u.name, val: u[k] || 0, fx: u.fx || '' }));
        send(res, 200, { k, board });
        return true;
      }
      if (route === 'GET /api/mega/search') {
        const room = roomOf(key);
        const q = clean(url?.searchParams.get('q') || '', 30);
        if (!room || !q) { send(res, 200, { results: [] }); return true; }
        const results = (history.get(room) || []).filter(m => m.text && m.text.includes(q))
          .slice(-25).map(m => ({ name: m.name, text: m.text.slice(0, 200), at: m.at }));
        send(res, 200, { results });
        return true;
      }
      return false;
    },

    route(res, route, key, body, user) {
      const room = roomOf(key);
      const needRoom = () => { if (!room) { fail(res, 'ادخل غرفة أول'); return false; } return true; };
      const notMuted = () => { if (isMuted(key, room, 'chat')) { fail(res, 'إنت ممنوع من الكتابة', 403); return false; } return true; };
      const needBoss = () => { if (!needRoom() || !bossOf(room, key, user)) { if (room) fail(res, 'هادا لصاحب الغرفة أو الأدمن بس', 403); return false; } return true; };
      const m = M(user);

      if (route === 'POST /api/mega/spin') {
        if (limited('mspin' + key, 20)) return fail(res, 'على مهلك شوي', 429);
        const now = Date.now();
        if (now - (m.spinAt || 0) < 20000) return fail(res, 'العجلة بتلف بعد ' + Math.ceil((20000 - (now - m.spinAt)) / 1000) + ' ثانية 🎡');
        if ((user.coins || 0) < 10) return fail(res, 'بدك 10 قطع على الأقل');
        let r = rint(1000), idx = 0;
        for (let i = 0; i < SPIN_W.length; i++) { if (r < SPIN_W[i]) { idx = i; break; } r -= SPIN_W[i]; }
        const prize = SPIN_PRIZES[idx];
        credit(user, prize - 10); m.spinAt = now; act(key, user, 'spin');
        coinsPush(key, user);
        return send(res, 200, { idx, prize, coins: user.coins || 0 });
      }
      if (route === 'POST /api/mega/scratch') {
        if (limited('mscr' + key, 20)) return fail(res, 'على مهلك شوي', 429);
        const now = Date.now();
        if (now - (m.scratchAt || 0) < 45000) return fail(res, 'بطاقة جديدة بعد ' + Math.ceil((45000 - (now - m.scratchAt)) / 1000) + ' ثانية 🎫');
        if ((user.coins || 0) < 15) return fail(res, 'بدك 15 قطعة للبطاقة');
        const r = rint(1000);
        const out = r < 600 ? { symbol: '🍋', prize: 0 } : r < 820 ? { symbol: '⭐', prize: 30 } : r < 930 ? { symbol: '💎', prize: 60 } : r < 985 ? { symbol: '🔥', prize: 150 } : { symbol: '👑', prize: 500 };
        credit(user, out.prize - 15); m.scratchAt = now; act(key, user, 'scratch');
        coinsPush(key, user);
        return send(res, 200, { ...out, coins: user.coins || 0 });
      }
      if (route === 'POST /api/mega/react-start') {
        if (limited('mrea' + key, 20)) return fail(res, 'على مهلك شوي', 429);
        const now = Date.now();
        if (now - (m.reactAt || 0) < 25000) return fail(res, 'استرنى شوي ' + Math.ceil((25000 - (now - m.reactAt)) / 1000) + ' ث');
        const old = reactPend.get(key); if (old) clearTimeout(old.timer);
        m.reactAt = now;
        const delay = 1500 + rint(3000);
        const pend = { goAt: now + delay, timer: null };
        pend.timer = setTimeout(() => { reactPend.delete(key); if (online.has(key)) push(key, { type: 'megaReactGo' }); }, delay);
        reactPend.set(key, pend);
        persist();
        return send(res, 200, { wait: delay });
      }
      if (route === 'POST /api/mega/react-hit') {
        if (limited('mreh' + key, 20)) return fail(res, 'على مهلك شوي', 429);
        const pend = reactPend.get(key);
        if (!pend) return fail(res, 'انتهت الجولة، ابدأ من جديد ⚡');
        reactPend.delete(key); clearTimeout(pend.timer);
        const ms = Date.now() - pend.goAt;
        if (ms < 100 || ms > 6000) return fail(res, 'توقيت مشبوه 😄');
        const reward = ms <= 220 ? 40 : ms <= 300 ? 25 : ms <= 400 ? 15 : ms <= 600 ? 8 : ms <= 1000 ? 4 : 2;
        credit(user, reward); act(key, user, 'react');
        coinsPush(key, user);
        return send(res, 200, { ms, reward });
      }
      if (route === 'POST /api/mega/duel-send') {
        if (!needRoom() || !notMuted()) return;
        if (limited('mdue' + key, 10)) return fail(res, 'على مهلك شوي', 429);
        const to = String(body.to || '').slice(0, 40);
        const kind = body.kind === 'rps' ? 'rps' : 'dice';
        const amount = Math.floor(+body.amount);
        if (!to || to === key || !inRoom(room).includes(to)) return fail(res, 'اختار منافس من الغرفة');
        if (!(amount >= 5 && amount <= 500)) return fail(res, 'الرهان من 5 لـ 500 قطعة');
        if (kind === 'rps' && !RPS.includes(body.move)) return fail(res, 'اختار حجر أو ورقة أو مقص');
        if ((user.coins || 0) < amount) return fail(res, 'ما معك قطع كفاية للرهان');
        for (const d of [...duels.values()]) if (d.from === key && d.room === room) { endDuel(d); refundDuel(d, null); }
        credit(user, -amount); coinsPush(key, user);
        const id = rid();
        const d = { id, kind, from: key, to, fromName: user.name, amount, moveFrom: body.move || null, room, timer: null };
        d.timer = setTimeout(() => { if (duels.get(id) === d) { duels.delete(id); refundDuel(d, 'انتهى وقت التحدي'); } }, 60000);
        duels.set(id, d);
        push(to, { type: 'megaDuel', duel: { id, kind, fromName: user.name, amount } });
        return send(res, 200, { id });
      }
      if (route === 'POST /api/mega/duel-respond') {
        if (!needRoom() || !notMuted()) return;
        const d = duels.get(String(body.id || ''));
        if (!d || d.to !== key || d.room !== room) return fail(res, 'التحدي مش موجود أو انتهى');
        if (!body.accept) {
          endDuel(d); refundDuel(d, null);
          if (online.has(d.from)) push(d.from, { type: 'megaDuelEnd', text: '⚔️ ' + user.name + ' رفض التحدي، رجع رهانك' });
          return send(res, 200, {});
        }
        const foe = users.get(d.to);
        if (!foe || (foe.coins || 0) < d.amount) return fail(res, 'ما معك قطع كفاية لقبول التحدي');
        if (d.kind === 'rps' && !RPS.includes(body.move)) return fail(res, 'اختار حركتك');
        credit(foe, -d.amount);
        const fromU = users.get(d.from);
        let text, winnerKey = null;
        if (d.kind === 'dice') {
          const a = rint(6) + 1, b = rint(6) + 1;
          if (a === b) text = '🎲 تعادل! أنت: ' + a + ' وهو: ' + b + ' — رجع الرهان للطرفين';
          else { winnerKey = a > b ? d.from : d.to; text = '🎲 ' + d.fromName + ' رمى ' + a + ' ضد ' + b + ' — الفايز: ' + (winnerKey === d.from ? d.fromName : foe.name); }
        } else {
          const a = d.moveFrom, b = body.move;
          if (a === b) text = '✊ تعادل! ' + RPS_AR[a] + ' ضد ' + RPS_AR[b] + ' — رجع الرهان للطرفين';
          else { winnerKey = RPS_BEATS[a] === b ? d.from : d.to; text = '✊ ' + d.fromName + ': ' + RPS_AR[a] + ' ضد ' + RPS_AR[b] + ' — الفايز: ' + (winnerKey === d.from ? d.fromName : foe.name); }
        }
        endDuel(d);
        if (winnerKey) {
          const w = users.get(winnerKey);
          const prize = Math.floor(d.amount * 2 * 0.95);
          credit(w, prize); act(winnerKey, w, 'duelWin');
          w.games = (w.games || 0) + 1; if (fromU && d.from !== winnerKey) fromU.games = (fromU.games || 0) + 1;
          if (foe && d.to !== winnerKey) foe.games = (foe.games || 0) + 1;
          coinsPush(winnerKey, w);
          if (fromU && d.from !== winnerKey) coinsPush(d.from, fromU);
          if (foe && d.to !== winnerKey) coinsPush(d.to, foe);
          say(room, winnerKey, w, text + ' وربح ' + prize + ' 🪙');
        } else {
          if (fromU) { credit(fromU, d.amount); coinsPush(d.from, fromU); }
          credit(foe, d.amount); coinsPush(d.to, foe);
          say(room, key, user, text);
        }
        tellRoom(room, { type: 'megaDuelEnd', text });
        persist();
        return send(res, 200, { text });
      }
      if (route === 'POST /api/mega/duel-cancel') {
        const d = duels.get(String(body.id || ''));
        if (!d || d.from !== key) return fail(res, 'التحدي مش موجود');
        endDuel(d); refundDuel(d, 'انسحب صاحب التحدي');
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/quiz-start') {
        if (!needRoom() || !notMuted()) return;
        if (limited('mqst' + key, 6)) return fail(res, 'على مهلك شوي', 429);
        if (quizzes.has(room)) return fail(res, 'في مسابقة جارية هلأ');
        const cdLeft = (lastQuiz.get(room) || 0) - Date.now();
        if (cdLeft > 0) return fail(res, 'مسابقة جديدة بعد ' + Math.ceil(cdLeft / 1000) + ' ثانية');
        const type = body.type === 'proverb' ? 'proverb' : 'quiz';
        const item = pick(type === 'proverb' ? PROVERBS : QUIZ);
        const order = shuffle(item.opts.map((_, i) => i));
        const q = {
          type, q: item.q, opts: order.map(i => item.opts[i]), ansIdx: order.indexOf(item.a),
          by: key, byName: user.name, endsAt: Date.now() + 20000, timer: null,
        };
        q.timer = setTimeout(() => {
          if (quizzes.get(room) !== q) return;
          quizzes.delete(room); lastQuiz.set(room, Date.now() + 30000);
          tellRoom(room, { type: 'megaQuizEnd', ok: false, ansIdx: q.ansIdx });
          const starter = users.get(q.by);
          if (starter) say(room, q.by, starter, '⏰ خلص وقت المسابقة! الجواب الصح: «' + q.opts[q.ansIdx] + '»');
        }, 20000);
        quizzes.set(room, q);
        tellRoom(room, { type: 'megaQuiz', quiz: pubQuiz(q) });
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/quiz-answer') {
        if (!needRoom()) return;
        const q = quizzes.get(room);
        if (!q) return fail(res, 'ما في مسابقة جارية');
        if (q.by === key) return fail(res, 'إنت اللي بدأت المسابقة 😄');
        const i = Math.floor(+body.i);
        if (!(i >= 0 && i < q.opts.length)) return fail(res, 'اختيار غلط');
        if (i !== q.ansIdx) return send(res, 200, { ok: false });
        clearTimeout(q.timer); quizzes.delete(room); lastQuiz.set(room, Date.now() + 30000);
        credit(user, 25); act(key, user, 'quizWin'); user.games = (user.games || 0) + 1;
        coinsPush(key, user);
        tellRoom(room, { type: 'megaQuizEnd', ok: true, winner: user.name, ansIdx: q.ansIdx });
        say(room, key, user, '🧠 ' + user.name + ' جاوب صح وربح 25 🪙');
        return send(res, 200, { ok: true, reward: 25 });
      }
      if (route === 'POST /api/mega/chain-start') {
        if (!needRoom() || !notMuted()) return;
        if (limited('mchn' + key, 10)) return fail(res, 'على مهلك شوي', 429);
        if (chains.has(room)) return fail(res, 'في سلسلة جارية هلأ');
        const raw = clean(body.word, 30), w = normWord(raw);
        if (w.length < 3 || isBad(raw)) return fail(res, 'اكتب كلمة عربية من 3 حروف على الأقل');
        const c = {
          by: key, byName: user.name, letter: w[w.length - 1], lastWord: raw,
          used: new Set([w]), scores: new Map([[key, 1]]), turns: 1,
          endsAt: Date.now() + 180000, timer: null,
        };
        const arm = () => {
          clearTimeout(c.timer);
          c.endsAt = Date.now() + 180000;
          c.timer = setTimeout(() => {
            if (chains.get(room) !== c) return;
            chains.delete(room);
            let bestK = null, bestN = 0;
            c.scores.forEach((n, k) => { if (n > bestN) { bestN = n; bestK = k; } });
            let text = '🔤 انتهت السلسلة بعد ' + c.turns + ' كلمة';
            if (bestK && c.turns >= 5) {
              const bu = users.get(bestK);
              if (bu) { credit(bu, 20); coinsPush(bestK, bu); text += ' — الملك: ' + bu.name + ' (' + bestN + ') وربح 20 🪙'; }
            }
            tellRoom(room, { type: 'megaChainEnd', text });
            const starter = users.get(c.by);
            if (starter) say(room, c.by, starter, text);
          }, 180000);
        };
        arm();
        chains.set(room, c);
        credit(user, 5); coinsPush(key, user);
        tellRoom(room, { type: 'megaChain', chain: pubChain(c) });
        say(room, key, user, '🔤 بدأ سلسلة كلمات بـ «' + raw + '» — الكلمة الجاي لازم تبلّش بحرف «' + c.letter + '» (+5 🪙)');
        return send(res, 200, { letter: c.letter });
      }
      if (route === 'POST /api/mega/chain-word') {
        if (!needRoom() || !notMuted()) return;
        if (limited('mchw' + key, 30)) return fail(res, 'على مهلك شوي', 429);
        const c = chains.get(room);
        if (!c) return fail(res, 'ما في سلسلة جارية، ابدأ وحدة');
        const raw = clean(body.word, 30), w = normWord(raw);
        if (w.length < 3) return fail(res, 'كلمة من 3 حروف على الأقل');
        if (isBad(raw)) return fail(res, 'كلمة غير لائقة');
        if (w[0] !== c.letter) return fail(res, 'لازم تبلّش بحرف «' + c.letter + '»');
        if (c.used.has(w)) return fail(res, 'انقالت قبل، جرّب غيرها');
        c.used.add(w); c.turns++;
        c.scores.set(key, (c.scores.get(key) || 0) + 1);
        const bonusCoins = c.turns % 5 === 0 ? 20 : 5;
        credit(user, bonusCoins); act(key, user, 'chain'); coinsPush(key, user);
        const oldTimer = c.timer;
        c.letter = w[w.length - 1]; c.lastWord = raw;
        c.endsAt = Date.now() + 180000;
        clearTimeout(oldTimer);
        c.timer = setTimeout(() => {
          /* ينظفها مؤقت البداية نفسه عند انتهاء الجولة الأصلية */
        }, 0);
        // إعادة تسليح المؤقت بنمط البداية
        clearTimeout(c.timer);
        c.timer = setTimeout(() => {
          if (chains.get(room) !== c) return;
          chains.delete(room);
          let bestK = null, bestN = 0;
          c.scores.forEach((n, k) => { if (n > bestN) { bestN = n; bestK = k; } });
          let text = '🔤 انتهت السلسلة بعد ' + c.turns + ' كلمة';
          if (bestK && c.turns >= 5) {
            const bu = users.get(bestK);
            if (bu) { credit(bu, 20); coinsPush(bestK, bu); text += ' — الملك: ' + bu.name + ' (' + bestN + ') وربح 20 🪙'; }
          }
          tellRoom(room, { type: 'megaChainEnd', text });
          const starter = users.get(c.by);
          if (starter) say(room, c.by, starter, text);
        }, 180000);
        tellRoom(room, { type: 'megaChain', chain: pubChain(c) });
        return send(res, 200, { ok: true, letter: c.letter, reward: bonusCoins, turns: c.turns });
      }
      if (route === 'POST /api/mega/dg-start') {
        if (!needRoom() || !notMuted()) return;
        if (limited('mdgs' + key, 6)) return fail(res, 'على مهلك شوي', 429);
        if (dgs.has(room)) return fail(res, 'في جولة رسم جارية');
        const cdLeft = (lastDG.get(room) || 0) - Date.now();
        if (cdLeft > 0) return fail(res, 'جولة جديدة بعد ' + Math.ceil(cdLeft / 1000) + ' ثانية');
        const g = { drawer: key, drawerName: user.name, word: pick(DG_WORDS), tries: 0, endsAt: Date.now() + 120000, timer: null };
        g.timer = setTimeout(() => {
          if (dgs.get(room) !== g) return;
          dgs.delete(room); lastDG.set(room, Date.now() + 45000);
          tellRoom(room, { type: 'megaDGEnd', ok: false, word: g.word });
          const du = users.get(g.drawer);
          if (du) say(room, g.drawer, du, '🎨 انتهى الوقت! الكلمة كانت «' + g.word + '»');
        }, 120000);
        dgs.set(room, g);
        push(key, { type: 'megaDGWord', word: g.word });
        tellRoom(room, { type: 'megaDG', dg: { drawer: g.drawerName, endsAt: g.endsAt } });
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/dg-guess') {
        if (!needRoom() || !notMuted()) return;
        if (limited('mdgg' + key, 30)) return fail(res, 'على مهلك شوي', 429);
        const g = dgs.get(room);
        if (!g) return fail(res, 'ما في جولة رسم جارية');
        if (g.drawer === key) return fail(res, 'إنت الرسام 😄 خليهم يخمنوا');
        if (normAns(body.word) !== normAns(g.word)) { g.tries++; return send(res, 200, { ok: false, tries: g.tries }); }
        clearTimeout(g.timer); dgs.delete(room); lastDG.set(room, Date.now() + 45000);
        credit(user, 35); act(key, user, 'drawWin');
        const du = users.get(g.drawer);
        if (du) { credit(du, 10); coinsPush(g.drawer, du); }
        coinsPush(key, user);
        tellRoom(room, { type: 'megaDGEnd', ok: true, winner: user.name, word: g.word });
        say(room, key, user, '🕵️ ' + user.name + ' خمّن الكلمة «' + g.word + '» من الرسم وربح 35 🪙');
        return send(res, 200, { ok: true, reward: 35 });
      }
      if (route === 'POST /api/mega/dg-end') {
        if (!needRoom()) return;
        const g = dgs.get(room);
        if (!g || g.drawer !== key) return fail(res, 'الرسام بس يقدر ينهي الجولة');
        clearTimeout(g.timer); dgs.delete(room); lastDG.set(room, Date.now() + 45000);
        tellRoom(room, { type: 'megaDGEnd', ok: false, word: g.word });
        say(room, key, user, '🎨 أنهى الرسام الجولة، الكلمة كانت «' + g.word + '»');
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/draw') {
        if (!needRoom()) return;
        if (limited('mdrw' + key, 120)) return;
        const pts = (Array.isArray(body.pts) ? body.pts : []).slice(0, 40)
          .map(p => ({ x: Math.min(1, Math.max(0, +p?.x || 0)), y: Math.min(1, Math.max(0, +p?.y || 0)) }));
        if (!pts.length) return send(res, 200, {});
        const color = /^#[0-9a-f]{6}$/i.test(String(body.color || '')) ? body.color : '#ffffff';
        const wdt = Math.min(14, Math.max(1, Math.floor(+body.w) || 4));
        tellRoom(room, { type: 'megaDraw', by: user.name, byKey: key, color, w: wdt, pts });
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/draw-clear') {
        if (!needRoom()) return;
        const g = dgs.get(room);
        if (!bossOf(room, key, user) && g?.drawer !== key) return fail(res, 'صاحب الغرفة أو الرسام بس يمسح السبورة');
        tellRoom(room, { type: 'megaDrawClear', by: user.name });
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/share-image') {
        if (!needRoom() || !notMuted()) return;
        if (limited('mimg' + key, 6)) return fail(res, 'على مهلك شوي', 429);
        const data = String(body.data || '');
        if (!/^data:image\/(png|jpeg|gif);base64,[A-Za-z0-9+/=]{100,400000}$/.test(data)) return fail(res, 'صورة غير صالحة');
        const caption = clean(body.caption, 80);
        if (caption && isBad(caption)) return fail(res, 'تعليق غير لائق');
        const msg = { type: 'chat', id: key, name: user.name, av: user.av || 0, fx: user.fx || '', mood: user.status?.e || '', text: caption, image: data, at: Date.now() };
        const past = [...(history.get(room) || []), msg].slice(-50);
        let images = 0;
        for (let i = past.length - 1; i >= 0; i--) if (past[i].image && ++images > 8) past.splice(i, 1);
        history.set(room, past);
        tellRoom(room, msg);
        act(key, user, 'share');
        if (['gif', 'meme', 'sticker'].includes(body.kind)) act(key, user, body.kind);
        persist();
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/quest-act') {
        if (limited('mqac' + key, 30)) return fail(res, 'على مهلك شوي', 429);
        if (['gif', 'meme', 'sticker'].includes(body.k)) { act(key, user, body.k); persist(); }
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/auction-start') {
        if (!needRoom() || !notMuted()) return;
        if (limited('mauc' + key, 6)) return fail(res, 'على مهلك شوي', 429);
        const fx = String(body.fx || '');
        const price = Math.floor(+body.price);
        if (!fx || !(user.owned || []).includes(fx)) return fail(res, 'التأثير مش عندك');
        if (user.fx === fx) return fail(res, 'شيل التأثير من الستوديو أول بعدين بيعه');
        if (!(price >= 10 && price <= 5000)) return fail(res, 'السعر من 10 لـ 5000 قطعة');
        if ([...auctions.values()].some(a => a.room === room)) return fail(res, 'في مزاد جاري بالغرفة');
        user.owned = user.owned.filter(x => x !== fx);
        const a = { id: rid(), fx, price, bid: 0, bidder: null, bidderName: '', seller: key, sellerName: user.name, room, endsAt: Date.now() + 90000, timer: null };
        a.timer = setTimeout(() => endAuction(a), 90000);
        auctions.set(a.id, a);
        persist(); push(key, wallet(user));
        tellRoom(room, { type: 'megaAuction', auction: pubAuction(a) });
        say(room, key, user, '🔨 مزاد جديد! «' + fx + '» بسعر بداية ' + price + ' 🪙 — زايد من قسم المزاد');
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/auction-bid') {
        if (!needRoom() || !notMuted()) return;
        if (limited('maub' + key, 30)) return fail(res, 'على مهلك شوي', 429);
        const a = auctions.get(String(body.id || ''));
        if (!a || a.room !== room) return fail(res, 'المزاد انتهى');
        if (a.seller === key) return fail(res, 'ما بتزايد على نفسك 😄');
        const amount = Math.floor(+body.amount);
        const minBid = a.bid ? a.bid + 1 : a.price;
        if (!(amount >= minBid)) return fail(res, 'المزايدة من ' + minBid + ' 🪙');
        if ((user.coins || 0) < amount) return fail(res, 'ما معك قطع كفاية');
        if (a.bidder) { const pu = users.get(a.bidder); if (pu) { credit(pu, a.bid); coinsPush(a.bidder, pu); } }
        credit(user, -amount);
        a.bid = amount; a.bidder = key; a.bidderName = user.name;
        if (a.endsAt - Date.now() < 20000) {
          clearTimeout(a.timer);
          a.endsAt = Date.now() + 25000;
          a.timer = setTimeout(() => endAuction(a), 25000);
        }
        coinsPush(key, user);
        tellRoom(room, { type: 'megaAuction', auction: pubAuction(a) });
        return send(res, 200, { bid: amount });
      }
      if (route === 'POST /api/mega/auction-cancel') {
        if (!needRoom()) return;
        const a = auctions.get(String(body.id || ''));
        if (!a || a.seller !== key) return fail(res, 'المزاد مش إلك');
        if (a.bidder) return fail(res, 'في مزايدات، ما بيتلغى');
        clearTimeout(a.timer); auctions.delete(a.id);
        user.owned = [...new Set([...(user.owned || []), a.fx])];
        coinsPush(key, user);
        tellRoom(room, { type: 'megaAuctionEnd', text: '🔨 ألغى البائع المزاد ورجع «' + a.fx + '» إله' });
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/story') {
        if (limited('msto' + key, 10)) return fail(res, 'على مهلك شوي', 429);
        const text = clean(body.text, 60);
        if (!text) return fail(res, 'اكتب قصتك');
        if (isBad(text)) return fail(res, 'كلام غير لائق');
        const color = COLORS.includes(body.color) ? body.color : COLORS[0];
        m.story = { t: text, c: color, exp: Date.now() + 86400000 };
        persist();
        if (room) tellRoom(room, { type: 'megaStories' });
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/profile') {
        if (limited('mpro' + key, 10)) return fail(res, 'على مهلك شوي', 429);
        const title = clean(body.title, 20), bio = clean(body.bio, 90);
        if ((title && isBad(title)) || (bio && isBad(bio))) return fail(res, 'في كلام غير لائق');
        const color = COLORS.includes(body.color) ? body.color : COLORS[0];
        if (!title && !bio) delete m.profile; else m.profile = { title, color, bio };
        persist();
        if (room) tellRoom(room, { type: 'megaProfile', key, profile: m.profile || null, name: user.name });
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/bookmark-add') {
        if (!needRoom()) return;
        if (limited('mbmk' + key, 20)) return fail(res, 'على مهلك شوي', 429);
        const at = Math.floor(+body.at), who = String(body.who || '').slice(0, 40);
        const msg = (history.get(room) || []).find(x => x.at === at && x.id === who);
        if (!msg) return fail(res, 'الرسالة مش موجودة');
        if (!m.saved.some(s => s.at === at && s.who === who)) {
          m.saved.push({ at, who, name: msg.name, text: msg.text || '', image: !!msg.image });
          if (m.saved.length > 50) m.saved.splice(0, m.saved.length - 50);
        }
        persist();
        return send(res, 200, { saved: m.saved });
      }
      if (route === 'POST /api/mega/bookmark-del') {
        const i = Math.floor(+body.i);
        if (i >= 0 && i < m.saved.length) m.saved.splice(i, 1);
        persist();
        return send(res, 200, { saved: m.saved });
      }
      if (route === 'POST /api/mega/ama-ask') {
        if (limited('mama' + key, 15)) return fail(res, 'على مهلك شوي', 429);
        const to = String(body.to || '').slice(0, 40);
        const text = clean(body.text, 200);
        if (!text) return fail(res, 'اكتب سؤالك');
        if (isBad(text)) return fail(res, 'سؤال غير لائق');
        const target = users.get(to);
        if (!target || target.ban) return fail(res, 'المستخدم مش موجود');
        if (to === key) return fail(res, 'اسأل نفسك بالمراية 😄');
        const id = rid();
        const tm = M(target);
        tm.ama.push({ id, from: key, fromName: user.name, q: text, a: '', at: Date.now() });
        if (tm.ama.length > 40) tm.ama.splice(0, tm.ama.length - 40);
        m.amaAsked.push({ id, to, toName: target.name, q: text, a: '', at: Date.now() });
        if (m.amaAsked.length > 40) m.amaAsked.splice(0, m.amaAsked.length - 40);
        persist();
        if (online.has(to)) push(to, { type: 'megaAMA' });
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/ama-answer') {
        if (limited('maan' + key, 15)) return fail(res, 'على مهلك شوي', 429);
        const id = String(body.id || '');
        const text = clean(body.text, 300);
        if (!text) return fail(res, 'اكتب جوابك');
        if (isBad(text)) return fail(res, 'جواب غير لائق');
        const item = m.ama.find(q => q.id === id);
        if (!item) return fail(res, 'السؤال مش موجود');
        item.a = text;
        const asker = users.get(item.from);
        if (asker) {
          const am = M(asker);
          const mine = am.amaAsked.find(q => q.id === id);
          if (mine) mine.a = text;
          if (online.has(item.from)) push(item.from, { type: 'megaAMA' });
        }
        persist();
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/suggest') {
        if (!needRoom() || !notMuted()) return;
        if (limited('msug' + key, 10)) return fail(res, 'على مهلك شوي', 429);
        const text = clean(body.text, 140);
        if (!text) return fail(res, 'اكتب اقتراحك');
        if (isBad(text)) return fail(res, 'اقتراح غير لائق');
        if (!sugRooms.has(room)) sugRooms.set(room, new Map());
        const sm = sugRooms.get(room);
        const id = rid();
        sm.set(id, { id, by: key, name: user.name, text, at: Date.now(), up: new Set(), down: new Set() });
        if (sm.size > 30) sm.delete(sm.keys().next().value);
        tellRoom(room, { type: 'megaSuggest' });
        return send(res, 200, { list: pubSug(room, key) });
      }
      if (route === 'POST /api/mega/suggest-vote') {
        if (!needRoom()) return;
        const sm = sugRooms.get(room);
        const s = sm?.get(String(body.id || ''));
        if (!s) return fail(res, 'الاقتراح انتهى');
        const up = body.dir === 1 || body.dir === '1';
        if (up) { s.down.delete(key); s.up.has(key) ? s.up.delete(key) : s.up.add(key); }
        else { s.up.delete(key); s.down.has(key) ? s.down.delete(key) : s.down.add(key); }
        return send(res, 200, { list: pubSug(room, key) });
      }
      if (route === 'POST /api/mega/countdown') {
        if (!needBoss()) return;
        const mins = Math.floor(+body.mins);
        if (!(mins >= 1 && mins <= 180)) return fail(res, 'من 1 لـ 180 دقيقة');
        const name = clean(body.name, 40) || 'حدث 🎉';
        if (isBad(name)) return fail(res, 'اسم غير لائق');
        const old = countdowns.get(room);
        if (old) clearTimeout(old.timer);
        const c = { name, by: key, byName: user.name, endsAt: Date.now() + mins * 60000, timer: null };
        c.timer = setTimeout(() => {
          countdowns.delete(room);
          tellRoom(room, { type: 'megaCountEnd', name: c.name });
          const bu = users.get(c.by);
          if (bu) say(room, c.by, bu, '⏲️ وصل وقت: ' + c.name + ' 🎉');
        }, mins * 60000);
        countdowns.set(room, c);
        tellRoom(room, { type: 'megaCount', countdown: { name, endsAt: c.endsAt, by: user.name } });
        say(room, key, user, '⏲️ عدّ تنازلي بدأ: «' + name + '» بعد ' + mins + ' دقيقة');
        return send(res, 200, {});
      }
      if (route === 'POST /api/mega/level-claim') {
        const lv = levelOf(user.xp || 0);
        if (lv <= m.claimedLv) return fail(res, 'لسا ما ترقّيت لمستوى جديد');
        const reward = lv * 15;
        m.claimedLv = lv;
        credit(user, reward); act(key, user, 'levelup');
        coinsPush(key, user);
        return send(res, 200, { reward, lv });
      }
      return fail(res, 'غير موجود', 404);
    },
  };
};
