// ميزات إضافية بملف مستقل (بيتحمّل بسطر واحد من server.js، وبتنشال بحذف الملف):
// 1 مكافأة يومية بسلسلة  2 متصدرين  3 نرد وعملة  4 كرة سحرية  5 اختيار عشوائي  6 سؤال كسر الجليد
// 7 سلوت  8 مهمات يومية  9 هدايا قطع  10 يانصيب كل نص ساعة  11 تصويت بالغرفة  12 إنجازات  13 سجل القطع
const crypto = require('crypto');
const HOUR = 3600000, COOLDOWN = 20 * HOUR, STREAK_WINDOW = 48 * HOUR, LOT_MS = 30 * 60000, LOT_PRICE = 20;
const rint = n => crypto.randomInt(n);
const pick = a => a[rint(a.length)];
const day = () => new Date().toISOString().slice(0, 10);

const BALL = ['أكيد 👌', 'طبعاً', 'يمكن', 'جرّب وشوف', 'ما بنصحك', 'بعيد', 'اسأل مرة تانية', 'الجواب بقلبك', 'مستحيل', 'إي والله', 'مو الحين', 'كل الدلائل تقول نعم'];
const ICE = ['شو آخر أغنية علقت براسك؟', 'لو بتسافر بكرا لوين؟', 'شو أكلتك المفضلة اللي ما بتملّ منها؟', 'شو أغرب موقف صار معك بالسنة؟', 'قهوة ولا شاي؟', 'لو معك مليون هلأ شو بتعمل؟', 'شو أحلى فيلم شفته مؤخراً؟', 'ليلي ولا صباحي؟', 'شو مهارة بتتمنى تتعلمها؟', 'مين أكتر شخص بيضحّكك؟', 'لو ترجع بالزمن لأي سنة؟', 'شو أول شي بتعمله لما تصحى؟', 'بحر ولا جبل؟', 'شو لعبتك المفضلة؟', 'شو أكتر شي بيزعجك بالناس؟', 'لو بتختار قوة خارقة شو بتكون؟', 'شو أحلى هدية انعطيتها؟', 'شو أكلة بتطبخها أحسن من غيرك؟', 'شو مسلسلك المفضل؟', 'لو بتعيش بأي بلد وين؟'];
const SYM = ['🍒', '🍋', '🔔', '⭐', '💎', '7️⃣'], W = [30, 25, 20, 12, 8, 5], PAY = [5, 8, 12, 20, 40, 100]; // العائد حوالي 91%
const spin = () => { let r = rint(100); for (let i = 0; i < W.length; i++) { if (r < W[i]) return i; r -= W[i]; } return 0; };
const QUESTS = [
  { id: 'msgs', t: '💬 اكتب 10 رسائل بالغرف', goal: 10, reward: 30 },
  { id: 'fun', t: '🎲 جرّب 3 ألعاب (نرد، عملة، كرة سحرية…)', goal: 3, reward: 20 },
  { id: 'slot', t: '🎰 العب السلوت مرة', goal: 1, reward: 15 },
];
const ACH = [
  ['first', '🌱 أول رسالة', u => (u.msgs || 0) >= 1], ['chat100', '💬 ثرثار (100 رسالة)', u => (u.msgs || 0) >= 100],
  ['chat1000', '🗣️ أسطورة الكلام (1000)', u => (u.msgs || 0) >= 1000], ['rich', '🪙 ألف قطعة', u => (u.coins || 0) >= 1000],
  ['shop3', '🛍️ 3 تأثيرات', u => (u.owned || []).length >= 3], ['shop10', '👑 ملك المتجر (10 تأثيرات)', u => (u.owned || []).length >= 10],
  ['streak7', '🔥 أسبوع متواصل', u => (u.streak || 0) >= 7], ['friends5', '👥 5 أصدقاء', u => (u.friends || []).length >= 5],
  ['jackpot', '🎰 جاكبوت السلوت', u => !!u.jackpot], ['quiz', '🏆 بطل التحدي', u => (u.quizWins || 0) >= 1],
];

module.exports = ({ users, online, rooms, history, push, inRoom, persist, wallet, send, fail, limited, isMuted, isBad, punish, clean, keyOf, person }) => {
  const nextStreak = u => (Date.now() - (u.dailyAt || 0) < STREAK_WINDOW ? Math.min((u.streak || 0) + 1, 7) : 1);
  const credit = (u, n, why) => { // كل حركة قطع بتنسجّل
    u.coins = Math.max(0, (u.coins || 0) + n);
    (u.clog ||= []).unshift({ at: Date.now(), n, why });
    u.clog.length = Math.min(u.clog.length, 15);
  };
  const coinsPush = (key, u) => { persist(); push(key, wallet(u)); };
  const quests = u => {
    if (!u.q || u.q.day !== day()) u.q = { day: day(), m0: u.msgs || 0, fun: 0, slot: 0, done: [] };
    return QUESTS.map(q => ({ ...q, now: Math.min(q.goal, q.id === 'msgs' ? (u.msgs || 0) - u.q.m0 : u.q[q.id]), done: u.q.done.includes(q.id) }));
  };
  const say = (room, key, user, text) => {
    const msg = { type: 'chat', id: key, name: user.name, av: user.av || 0, fx: user.fx || '', mood: user.status?.e || '', text, at: Date.now() };
    history.set(room, [...(history.get(room) || []), msg].slice(-50));
    inRoom(room).forEach(k => push(k, msg));
  };

  // ---------- اليانصيب: كل نص ساعة، بدون حالة بالذاكرة (آمن مع إعادة التشغيل) ----------
  const slot = () => Math.floor(Date.now() / LOT_MS);
  setInterval(() => {
    const groups = new Map();
    for (const [k, u] of users) if (u.lot && u.lot.d < slot() && u.lot.n > 0) (groups.get(u.lot.d) || groups.set(u.lot.d, []).get(u.lot.d)).push([k, u]);
    for (const [, list] of groups) {
      const total = list.reduce((s, [, u]) => s + u.lot.n, 0);
      if (list.length < 2) { for (const [k, u] of list) { credit(u, u.lot.n * LOT_PRICE, 'استرجاع اليانصيب'); delete u.lot; push(k, wallet(u)); } continue; } // لازم لاعبين
      let r = rint(total), win = list[0];
      for (const e of list) { if (r < e[1].lot.n) { win = e; break; } r -= e[1].lot.n; }
      const prize = Math.floor(total * LOT_PRICE * 0.9);
      credit(win[1], prize, 'ربحت اليانصيب');
      for (const [, u] of list) delete u.lot;
      online.forEach((_, k) => push(k, { type: 'note', text: '🎟️ ' + win[1].name + ' ربح اليانصيب: ' + prize + ' 🪙' }));
      push(win[0], wallet(win[1]));
    }
    if (groups.size) persist();
  }, 20000);

  // ---------- التصويت بالغرف ----------
  const polls = new Map();
  const pubPoll = (p, k) => ({ id: p.id, q: p.q, by: p.by, end: p.end, closed: Date.now() > p.end, total: p.votes.size, opts: p.opts.map(t => ({ t, n: [...p.votes.values()].filter(v => p.opts[v] === t).length })), mine: p.votes.has(k) ? p.votes.get(k) : -1 });
  const sharePoll = (room, p) => inRoom(room).forEach(k => push(k, { type: 'poll', poll: pubPoll(p, k) }));

  return async function handle(route, key, user, body, res) {
    const roomOf = () => online.get(key)?.room;
    if (route === 'GET /api/extras') {
      const wait = COOLDOWN - (Date.now() - (user.dailyAt || 0));
      const board = [...users.values()].filter(u => !u.ban).sort((a, b) => (b.coins || 0) - (a.coins || 0)).slice(0, 10).map(u => ({ name: u.name, coins: u.coins || 0, fx: u.fx || '' }));
      const pool = [...users.values()].reduce((s, u) => s + (u.lot && u.lot.d === slot() ? u.lot.n : 0), 0);
      send(res, 200, {
        daily: { ready: wait <= 0, wait: Math.max(0, Math.ceil(wait / HOUR)), reward: 20 + nextStreak(user) * 5, streak: user.streak || 0 },
        board, quests: quests(user), clog: user.clog || [], coins: user.coins || 0,
        ach: ACH.map(([id, t, f]) => ({ id, t, ok: !!f(user) })),
        lottery: { price: LOT_PRICE, pool: pool * LOT_PRICE, mine: user.lot && user.lot.d === slot() ? user.lot.n : 0, left: Math.ceil(((slot() + 1) * LOT_MS - Date.now()) / 60000) },
      });
      return true;
    }
    if (route === 'GET /api/poll') {
      const p = polls.get(roomOf());
      send(res, 200, { poll: p && Date.now() - p.end < 600000 ? pubPoll(p, key) : null });
      return true;
    }
    if (!route.startsWith('POST ')) return false;
    const R = (fn) => { fn(); return true; };

    if (route === 'POST /api/daily') return R(() => {
      if (limited('daily' + key, 6)) return fail(res, 'على مهلك شوي', 429);
      const wait = COOLDOWN - (Date.now() - (user.dailyAt || 0));
      if (wait > 0) return fail(res, 'رجع بعد ' + Math.ceil(wait / HOUR) + ' ساعة');
      const streak = nextStreak(user), amount = 20 + streak * 5;
      user.streak = streak; user.dailyAt = Date.now();
      credit(user, amount, 'مكافأة يومية'); coinsPush(key, user);
      send(res, 200, { reward: amount, streak });
    });
    if (route === 'POST /api/roll') return R(() => { // نرد، عملة، كرة سحرية، اختيار، سؤال
      if (limited('roll' + key, 12)) return fail(res, 'على مهلك شوي', 429);
      const room = roomOf();
      if (!room) return fail(res, 'ادخل غرفة أول');
      if (isMuted(key, room, 'chat')) return fail(res, 'إنت ممنوع من الكتابة', 403);
      const n = user.name, k = body.kind;
      let text;
      if (k === 'flip') text = '🪙 ' + n + ' رمى عملة: ' + (rint(2) ? 'صورة' : 'كتابة');
      else if (k === 'ball') { const q = clean(body.q, 80); if (isBad(q)) return punish(res, key, 'الكرة السحرية'); text = '🎱 ' + n + (q ? ' سأل: «' + q + '» ' : ' ') + '← ' + pick(BALL); }
      else if (k === 'pick') { const who = inRoom(room).map(x => users.get(x)?.name).filter(Boolean); text = '🎯 ' + n + ' اختار عشوائياً: ' + pick(who); }
      else if (k === 'ice') text = '🧊 سؤال: ' + pick(ICE);
      else text = '🎲 ' + n + ' رمى النرد: ' + (rint(6) + 1);
      quests(user); user.q.fun++;
      say(room, key, user, text); persist();
      send(res, 200, {});
    });
    if (route === 'POST /api/slot') return R(() => {
      if (limited('slot' + key, 15)) return fail(res, 'على مهلك شوي', 429);
      const bet = Math.floor(+body.bet);
      if (!(bet >= 5 && bet <= 100)) return fail(res, 'الرهان من 5 لـ 100');
      if ((user.coins || 0) < bet) return fail(res, 'ما معك قطع كفاية');
      const r = [spin(), spin(), spin()];
      let mult = 0;
      if (r[0] === r[1] && r[1] === r[2]) mult = PAY[r[0]];
      else if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) mult = 1;
      if (mult === PAY[5] && r[0] === 5) user.jackpot = true;
      credit(user, bet * mult - bet, mult ? 'سلوت x' + mult : 'خسارة سلوت');
      quests(user); user.q.slot++;
      coinsPush(key, user);
      send(res, 200, { reels: r.map(i => SYM[i]), mult, win: bet * mult, coins: user.coins });
    });
    if (route === 'POST /api/quest-claim') return R(() => {
      const q = quests(user).find(x => x.id === body.id);
      if (!q || q.done || q.now < q.goal) return fail(res, 'المهمة مش جاهزة');
      user.q.done.push(q.id);
      credit(user, q.reward, 'مهمة: ' + q.id); coinsPush(key, user);
      send(res, 200, { reward: q.reward });
    });
    if (route === 'POST /api/gift') return R(() => {
      if (limited('gift' + key, 5)) return fail(res, 'على مهلك شوي', 429);
      const to = keyOf(clean(body.name, 20)), t = users.get(to), amount = Math.floor(+body.amount);
      if (!t || to === key) return fail(res, 'ما لقيت هالشخص، اكتب الاسم بالضبط');
      if (!(amount >= 10 && amount <= 500)) return fail(res, 'الهدية من 10 لـ 500');
      if (user.createdAt && Date.now() - user.createdAt < 86400000) return fail(res, 'الهدايا بتفتح بعد 24 ساعة من إنشاء الحساب');
      if (t.blocked?.includes(key) || user.blocked?.includes(to) || t.ban) return fail(res, 'ما بتقدر تهديه');
      if (user.giftDay?.d !== day()) user.giftDay = { d: day(), n: 0 };
      if (user.giftDay.n + amount > 1000) return fail(res, 'الحد اليومي للهدايا 1000');
      const fee = Math.ceil(amount * 0.1);
      if ((user.coins || 0) < amount + fee) return fail(res, 'ما معك قطع كفاية (عمولة 10%)');
      user.giftDay.n += amount;
      credit(user, -(amount + fee), 'هدية لـ ' + t.name); credit(t, amount, 'هدية من ' + user.name);
      persist(); push(key, wallet(user)); push(to, wallet(t));
      push(to, { type: 'note', text: '🎁 ' + user.name + ' أهداك ' + amount + ' 🪙' });
      send(res, 200, {});
    });
    if (route === 'POST /api/lottery') return R(() => {
      if (limited('lot' + key, 10)) return fail(res, 'على مهلك شوي', 429);
      const n = Math.floor(+body.n);
      if (!(n >= 1 && n <= 10)) return fail(res, 'من 1 لـ 10 تذاكر');
      if (user.lot && user.lot.d === slot() && user.lot.n + n > 20) return fail(res, 'الحد 20 تذكرة بالسحب');
      if ((user.coins || 0) < n * LOT_PRICE) return fail(res, 'ما معك قطع كفاية');
      credit(user, -n * LOT_PRICE, 'تذاكر يانصيب');
      user.lot = { d: slot(), n: (user.lot && user.lot.d === slot() ? user.lot.n : 0) + n };
      coinsPush(key, user);
      send(res, 200, {});
    });
    if (route === 'POST /api/poll') return R(() => {
      const room = roomOf();
      if (!room) return fail(res, 'ادخل غرفة أول');
      if (isMuted(key, room, 'chat')) return fail(res, 'إنت ممنوع', 403);
      if (limited('poll' + key, 3)) return fail(res, 'على مهلك شوي', 429);
      const old = polls.get(room);
      if (old && Date.now() < old.end) return fail(res, 'في تصويت شغال، استنى يخلص');
      const q = clean(body.q, 100), opts = (Array.isArray(body.opts) ? body.opts : []).map(o => clean(o, 40)).filter(Boolean).slice(0, 4);
      if (!q || opts.length < 2) return fail(res, 'اكتب سؤال وخيارين على الأقل');
      if (isBad(q + ' ' + opts.join(' '))) return punish(res, key, 'التصويت');
      const p = { id: crypto.randomUUID(), q, opts, by: user.name, end: Date.now() + 5 * 60000, votes: new Map() };
      polls.set(room, p); sharePoll(room, p);
      send(res, 200, {});
    });
    if (route === 'POST /api/vote') return R(() => {
      const room = roomOf(), p = polls.get(room), i = Math.floor(+body.i);
      if (!p || p.id !== body.id || Date.now() > p.end) return fail(res, 'التصويت خلص');
      if (!(i >= 0 && i < p.opts.length)) return fail(res, 'خيار غلط');
      if (limited('vote' + key, 20)) return fail(res, 'على مهلك شوي', 429);
      p.votes.set(key, i); sharePoll(room, p);
      send(res, 200, {});
    });
    return false;
  };
};
