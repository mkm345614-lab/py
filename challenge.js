// ⚡ تحدي السرعة: مسابقة أسئلة مباشرة داخل الغرفة، والفايزين بياخدوا قطع ذهبية.
// الميزة كلها بهالملف. إذا ما عجبتك: احذف الملف وأعد التشغيل، والتطبيق بيضل شغال عادي.
const crypto = require('crypto');

// كل سطر: السؤال | الجواب الصح | ثلاث أجوبة غلط. بتقدر تزيد أسئلة بنفس الشكل
const QUESTIONS = `
ما هي عاصمة اليابان؟|طوكيو|كيوتو|أوساكا|سيول
ما هي عاصمة أستراليا؟|كانبرا|سيدني|ملبورن|بيرث
ما هي عاصمة كندا؟|أوتاوا|تورنتو|مونتريال|فانكوفر
ما هي عاصمة تركيا؟|أنقرة|إسطنبول|إزمير|بورصة
ما هي عاصمة المغرب؟|الرباط|الدار البيضاء|مراكش|فاس
ما هي عاصمة البرازيل؟|برازيليا|ريو دي جانيرو|ساو باولو|سلفادور
ما هي عاصمة الأردن؟|عمّان|إربد|الزرقاء|العقبة
أي مدينة فيها المسجد الأقصى؟|القدس|الخليل|نابلس|غزة
أي مدينة فلسطينية مشهورة بالكنافة النابلسية؟|نابلس|جنين|طولكرم|رام الله
أي مدينة فلسطينية مشهورة بصناعة الزجاج؟|الخليل|أريحا|قلقيلية|بيت لحم
ما هو أخفض مكان على سطح اليابسة؟|شاطئ البحر الميت|وادي الموت|منخفض القطارة|بحيرة طبريا
ما هو أكبر محيط في العالم؟|الهادئ|الأطلسي|الهندي|المتجمد الشمالي
ما هي أكبر قارة في العالم؟|آسيا|أفريقيا|أوروبا|أمريكا الشمالية
ما هي أصغر دولة في العالم؟|الفاتيكان|موناكو|سان مارينو|مالطا
ما هو أعلى جبل فوق سطح البحر؟|إفرست|كليمنجارو|كي 2|الألب
ما هي أكبر صحراء حارة في العالم؟|الصحراء الكبرى|الربع الخالي|كالاهاري|جوبي
في أي دولة توجد أهرامات الجيزة؟|مصر|السودان|المكسيك|العراق
في أي دولة توجد مدينة البتراء؟|الأردن|سوريا|لبنان|اليمن
في أي دولة يوجد برج إيفل؟|فرنسا|إيطاليا|إسبانيا|بلجيكا
أي دولة شكلها على الخريطة مثل الجزمة؟|إيطاليا|اليونان|البرتغال|تشيلي
ما هي عملة اليابان؟|الين|اليوان|الوون|الروبية
ما هي عملة بريطانيا؟|الجنيه الإسترليني|اليورو|الدولار|الفرنك
كم عدد الكواكب في المجموعة الشمسية؟|8|7|9|10
ما هو أقرب كوكب للشمس؟|عطارد|الزهرة|المريخ|الأرض
ما هو أكبر كوكب في المجموعة الشمسية؟|المشتري|زحل|أورانوس|نبتون
أي كوكب يسمى الكوكب الأحمر؟|المريخ|الزهرة|المشتري|عطارد
ما هو الرمز الكيميائي للماء؟|H2O|CO2|O2|NaCl
ما هو الرمز الكيميائي للذهب؟|Au|Ag|Go|Fe
أي غاز تمتصه النباتات من الهواء؟|ثاني أكسيد الكربون|الأكسجين|الهيدروجين|الهيليوم
كم عدد عظام جسم الإنسان البالغ تقريباً؟|206|150|300|106
ما هو أكبر عضو في جسم الإنسان؟|الجلد|الكبد|الدماغ|الرئة
ما هو أسرع حيوان بري؟|الفهد|الأسد|الحصان|الغزال
ما هو أكبر حيوان على الأرض؟|الحوت الأزرق|الفيل|الزرافة|القرش
ما هو الحيوان الملقب بسفينة الصحراء؟|الجمل|الحصان|الحمار|المها
كم قلباً للأخطبوط؟|3|1|2|4
ما هو الطائر الذي لا يطير؟|النعامة|النسر|الحمام|الصقر
كم لاعباً في فريق كرة القدم داخل الملعب؟|11|10|9|12
كم لاعباً في فريق كرة السلة داخل الملعب؟|5|6|7|4
كل كم سنة يقام كأس العالم لكرة القدم؟|4|2|3|5
أي منتخب فاز بكأس العالم 2022؟|الأرجنتين|فرنسا|البرازيل|المغرب
أي دولة استضافت كأس العالم 2022؟|قطر|روسيا|السعودية|الإمارات
ما هو أول منتخب عربي يوصل نصف نهائي كأس العالم؟|المغرب|مصر|الجزائر|تونس
كم عدد سور القرآن الكريم؟|114|110|120|99
ما هي أطول سورة في القرآن؟|البقرة|آل عمران|النساء|الأعراف
كم عدد حروف اللغة العربية؟|28|26|30|32
ما جمع كلمة «كتاب»؟|كُتب|كتابات|كاتبون|مكاتب
ما ضد كلمة «شجاع»؟|جبان|كريم|قوي|بخيل
من هو شاعر «على هذه الأرض ما يستحق الحياة»؟|محمود درويش|نزار قباني|أحمد شوقي|المتنبي
من رسم لوحة الموناليزا؟|ليوناردو دافنشي|بيكاسو|فان جوخ|مايكل أنجلو
من هو مخترع المصباح الكهربائي المشهور؟|توماس إديسون|نيوتن|أينشتاين|غراهام بيل
من هو مخترع الهاتف المشهور؟|غراهام بيل|إديسون|تسلا|ماركوني
كم يوماً في السنة الكبيسة؟|366|365|364|367
كم ثانية في الساعة؟|3600|600|6000|360
ما ناتج 12 × 12؟|144|124|134|154
ما ناتج 7 × 8؟|56|54|64|48
ما هو الجذر التربيعي للعدد 81؟|9|8|7|11
ما ناتج 25% من 200؟|50|25|40|75
كم ضلعاً للمسدس؟|6|5|7|8
ما هو لون ورق النبات بسبب الكلوروفيل؟|أخضر|أصفر|أحمر|أزرق
كم عدد ألوان قوس قزح المعروفة؟|7|5|6|8
على أي درجة مئوية يغلي الماء عند سطح البحر؟|100|90|110|80
`.trim().split('\n').map(l => l.split('|'));

const ROUNDS = 7, ASK_MS = +process.env.QUIZ_MS || 15000, SHOW_MS = +process.env.QUIZ_SHOW_MS || 4000;
const PRIZES = [15, 8, 4], DAILY_CAP = 60, COOLDOWN = 60000;

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// ---------- جزء المتصفح ----------
function client() {
  const css = document.createElement('style');
  css.textContent = `
    #quiz { border: 1px solid #7f56d9; border-radius: 16px; padding: 12px; margin: 10px 0; background: radial-gradient(circle at top, #2e1d5e, #12101f 75%); color: #fff; text-align: center; }
    #quiz .start { width: 100%; background: linear-gradient(135deg, #f59e0b, #d946ef); font-weight: 800; }
    #quiz .q { font-size: 20px; font-weight: 800; margin: 10px 0; line-height: 1.7; }
    #quiz .opts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    #quiz .opts button { padding: 14px 8px; background: #3b3566; font-size: 16px; }
    #quiz .opts button.mine { background: #7f56d9; outline: 2px solid #fff; }
    #quiz .opts button.right { background: #15803d; opacity: 1; }
    #quiz .opts button.wrong { background: #b91c1c; opacity: 1; }
    #quiz .bar { height: 8px; border-radius: 9px; background: #0006; overflow: hidden; margin: 8px 0; }
    #quiz .bar i { display: block; height: 100%; background: linear-gradient(90deg, #ef4444, #facc15, #22c55e); transform-origin: right; animation: quizTime linear forwards; }
    @keyframes quizTime { from { transform: scaleX(1); } to { transform: scaleX(0); } }
    #quiz .row2 { display: flex; justify-content: space-between; padding: 4px 8px; border-radius: 8px; background: #ffffff10; margin-top: 4px; }
    #quiz small { color: #c4b5fd; }`;
  document.head.append(css);

  const box = document.createElement('div');
  box.id = 'quiz';
  $('log').before(box);
  let picked = -1, buttons = [];

  function idle(note) {
    box.replaceChildren();
    if (note) el('p', note, box);
    const b = el('button', '⚡ ابدأ تحدي السرعة', box, 'start');
    b.onclick = () => act('/api/quiz/start', {});
    el('small', 'أسئلة سريعة للكل، واللي بيجاوب أسرع بياخد نقاط أكثر. الفايزين بياخدوا قطع ذهبية 🪙', box);
    box.hidden = !!off.quiz;
  }
  function board(list) {
    list.forEach((p, i) => {
      const row = el('div', '', box, 'row2');
      el('span', (['🥇', '🥈', '🥉'][i] || i + 1) + ' ' + p.name, row);
      el('b', p.score + (p.coins ? ' | +' + p.coins + ' 🪙' : ''), row);
    });
  }
  window.plugins ||= {};
  const on = (type, fn) => { const old = window.plugins[type]; window.plugins[type] = m => { old?.(m); fn(m); }; };
  on('room', () => idle());
  on('features', () => { if (off.quiz) idle(); box.hidden = !!off.quiz; });
  on('quiz', m => {
    box.hidden = false;
    if (m.phase === 'ask') {
      picked = m.picked ?? -1;
      box.replaceChildren();
      el('small', 'سؤال ' + m.n + ' من ' + m.of, box);
      el('div', m.q, box, 'q');
      const fill = el('i', '', el('div', '', box, 'bar'));
      fill.style.animationDuration = m.ms + 'ms';
      const grid = el('div', '', box, 'opts');
      buttons = m.options.map((text, i) => {
        const b = el('button', text, grid);
        b.onclick = async () => {
          if (picked >= 0) return;
          picked = i;
          b.className = 'mine';
          buttons.forEach(x => { x.disabled = true; });
          await act('/api/quiz/answer', { n: m.n, choice: i });
        };
        return b;
      });
      if (picked >= 0) buttons.forEach((b, i) => { b.disabled = true; if (i === picked) b.className = 'mine'; });
      chime(600, 0.12);
    } else if (m.phase === 'reveal') {
      box.querySelector('.bar')?.remove();
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (i === m.right) b.className = 'right';
        else if (i === picked) b.className = 'wrong';
      });
      if (picked === m.right) chime(880, 0.2);
      box.querySelectorAll('.row2').forEach(x => x.remove());
      board(m.board);
    } else {
      idle();
      el('h3', m.board.length ? '🏁 انتهى التحدي' : '🏁 ما حدا جاوب', box);
      board(m.board);
      if (m.note) el('small', m.note, box);
    }
  });
  if (room) idle();
}

// ---------- جزء السيرفر ----------
module.exports = ({ users, online, push, inRoom, limited, send, fail, persist, wallet, isOff }) => {
  const games = new Map(), rest = new Map(); // room -> اللعبة / وقت آخر لعبة
  const tell = (room, msg) => inRoom(room).forEach(k => push(k, { type: 'quiz', ...msg }));
  const ranking = g => [...g.scores].sort((a, b) => b[1] - a[1]).map(([k, score]) => ({ k, name: users.get(k)?.name || k, score }));
  const publicBoard = list => list.slice(0, 5).map(({ name, score, coins }) => ({ name, score, coins }));
  const question = (g, key) => ({ phase: 'ask', n: g.i + 1, of: g.list.length, q: g.q, options: g.options, ms: Math.max(0, g.endsAt - Date.now()), picked: g.answers.get(key)?.choice });
  function stop(room) {
    clearTimeout(games.get(room)?.timer);
    games.delete(room);
  }
  function ask(room) {
    const g = games.get(room);
    if (!g) return;
    if (!inRoom(room).length || isOff()) { stop(room); return tell(room, { phase: 'end', board: [] }); }
    if (g.i >= g.list.length) return finish(room);
    const [q, right, ...wrong] = g.list[g.i];
    g.q = q;
    g.options = shuffle([right, ...wrong]);
    g.right = g.options.indexOf(right); // الجواب الصح ما بينبعت للمتصفح قبل ما يخلص الوقت
    g.answers = new Map();
    g.open = true;
    g.endsAt = Date.now() + ASK_MS;
    inRoom(room).forEach(k => push(k, { type: 'quiz', ...question(g, k) }));
    g.timer = setTimeout(() => reveal(room), ASK_MS);
  }
  function reveal(room) {
    const g = games.get(room);
    if (!g?.open) return;
    g.open = false;
    clearTimeout(g.timer);
    for (const [k, a] of g.answers) {
      const bonus = a.choice === g.right ? 100 + Math.max(0, Math.round(100 * (g.endsAt - a.at) / ASK_MS)) : 0;
      g.scores.set(k, (g.scores.get(k) || 0) + bonus);
    }
    tell(room, { phase: 'reveal', right: g.right, board: publicBoard(ranking(g)) });
    g.i++;
    g.timer = setTimeout(() => ask(room), SHOW_MS);
  }
  function finish(room) {
    const g = games.get(room);
    const list = ranking(g).filter(p => p.score > 0);
    let note = '';
    if (g.scores.size < 2) note = 'القطع الذهبية بتنوزّع بس لما يلعب اثنين أو أكثر';
    else {
      const day = new Date().toISOString().slice(0, 10);
      list.slice(0, PRIZES.length).forEach((p, i) => {
        const u = users.get(p.k);
        if (!u || u.ban) return;
        if (u.quizDay?.day !== day) u.quizDay = { day, coins: 0 };
        p.coins = Math.min(PRIZES[i], DAILY_CAP - u.quizDay.coins); // حد يومي ضد الغش
        u.quizDay.coins += p.coins;
        u.coins = (u.coins || 0) + p.coins;
        push(p.k, wallet(u));
      });
      persist();
    }
    stop(room);
    rest.set(room, Date.now());
    tell(room, { phase: 'end', board: publicBoard(list), note });
  }

  return {
    script: '(' + client.toString() + ')();\n',
    enter(key, room) { // اللي بيدخل بنص اللعبة بيشوف السؤال
      const g = games.get(room);
      if (g?.open) push(key, { type: 'quiz', ...question(g, key) });
    },
    route(res, route, key, body) {
      const room = online.get(key)?.room;
      if (!room) return fail(res, 'ادخل غرفة أول');
      if (isOff()) return fail(res, 'هالخاصية مطفية مؤقتاً من المشرف', 403);
      if (limited('quiz' + key, 30)) return fail(res, 'على مهلك شوي', 429);
      const g = games.get(room);
      if (route === 'POST /api/quiz/start') {
        if (g) return fail(res, 'في تحدي شغال هلأ');
        const wait = COOLDOWN - (Date.now() - (rest.get(room) || 0));
        if (wait > 0) return fail(res, 'استنى ' + Math.ceil(wait / 1000) + ' ثانية قبل التحدي الجاي');
        games.set(room, { i: 0, list: shuffle([...QUESTIONS]).slice(0, ROUNDS), scores: new Map() });
        ask(room);
      } else if (route === 'POST /api/quiz/answer') {
        const choice = body.choice;
        if (!g?.open || body.n !== g.i + 1 || ![0, 1, 2, 3].includes(choice)) return fail(res, 'خلص الوقت');
        if (g.answers.has(key)) return fail(res, 'جاوبت من قبل');
        g.answers.set(key, { choice, at: Date.now() });
        if (!g.scores.has(key)) g.scores.set(key, 0);
        if (inRoom(room).every(k => g.answers.has(k))) reveal(room); // الكل جاوب
      } else return fail(res, 'غير موجود', 404);
      send(res, 200, {});
    },
  };
};
