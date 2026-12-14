// ميزات إضافية بملف مستقل: مكافأة يومية + لوحة المتصدرين + نرد وعملة داخل الغرفة.
// بيتحمّل بسطر واحد من server.js. لو بدك تشيلها: امسح السطر وهالملف، والباقي بيشتغل عادي.
const crypto = require('crypto');
const HOUR = 3600000, COOLDOWN = 20 * HOUR, STREAK_WINDOW = 48 * HOUR;

module.exports = ({ users, online, rooms, history, push, inRoom, persist, wallet, send, fail, limited, isMuted }) => {
  const nextStreak = u => (Date.now() - (u.dailyAt || 0) < STREAK_WINDOW ? Math.min((u.streak || 0) + 1, 7) : 1);
  const reward = u => 20 + nextStreak(u) * 5; // 25 باليوم الأول وحتى 55 باليوم السابع

  // بيرجع true إذا الطلب إلو (وخلص الرد)
  return async function handle(route, key, user, body, res) {
    if (route === 'GET /api/extras') {
      const wait = COOLDOWN - (Date.now() - (user.dailyAt || 0));
      const board = [...users.values()].filter(u => !u.ban).sort((a, b) => (b.coins || 0) - (a.coins || 0)).slice(0, 10)
        .map(u => ({ name: u.name, coins: u.coins || 0, fx: u.fx || '' }));
      send(res, 200, { daily: { ready: wait <= 0, wait: Math.max(0, Math.ceil(wait / HOUR)), reward: reward(user), streak: user.streak || 0 }, board });
      return true;
    }
    if (route === 'POST /api/daily') {
      if (limited('daily' + key, 6)) return fail(res, 'على مهلك شوي', 429), true;
      const wait = COOLDOWN - (Date.now() - (user.dailyAt || 0));
      if (wait > 0) return fail(res, 'رجع بعد ' + Math.ceil(wait / HOUR) + ' ساعة'), true;
      const streak = nextStreak(user), amount = 20 + streak * 5;
      user.streak = streak;
      user.dailyAt = Date.now();
      user.coins = (user.coins || 0) + amount;
      persist();
      push(key, wallet(user));
      send(res, 200, { reward: amount, streak });
      return true;
    }
    if (route === 'POST /api/roll') {
      if (limited('roll' + key, 10)) return fail(res, 'على مهلك شوي', 429), true;
      const room = online.get(key)?.room;
      if (!room) return fail(res, 'ادخل غرفة أول'), true;
      if (isMuted(key, room, 'chat')) return fail(res, 'إنت ممنوع من الكتابة', 403), true;
      const text = body.kind === 'flip'
        ? '🪙 ' + user.name + ' رمى عملة: ' + (crypto.randomInt(2) ? 'صورة' : 'كتابة')
        : '🎲 ' + user.name + ' رمى النرد: ' + (crypto.randomInt(6) + 1);
      const msg = { type: 'chat', id: key, name: user.name, av: user.av || 0, fx: user.fx || '', text, at: Date.now() };
      history.set(room, [...(history.get(room) || []), msg].slice(-50));
      inRoom(room).forEach(k => push(k, msg));
      send(res, 200, {});
      return true;
    }
    return false;
  };
};
