// 🏰 إمبراطورية سوالف: عشائر، مهام يومية، إنجازات، حيوان أليف، بنك، هدايا، كبسولات،
// مبارزات حجر ورقة مقص، خمّني الرقم، لعبة الحروف، سلم الأسئلة، تفاعلات، رفع اليد،
// وقائمة أغاني. ملف مستقل من جهة السيرفر؛ احذفه وبيضل باقي التطبيق شغال،
// بس بتوقف هالميزات. بياناته بتتنحفظ مع بيانات سوالف (extra.empire + حقل emp عند كل مستخدم).
let BRAIN = [];
try { BRAIN = require('./brain-bank.js'); } catch {}
let WORDS = null;
try { WORDS = require('./words-bank.js'); } catch {}

const ACH = [
  { id: 'firstmsg', icon: '💬', name: 'أول كلمة', desc: 'ابعت أول رسالة بالشات', stat: 'msgs', target: 1, reward: 50 },
  { id: 'chatty100', icon: '🗨️', name: 'ثرثار', desc: 'ابعت 100 رسالة', stat: 'msgs', target: 100, reward: 500, title: 'الثرثار' },
  { id: 'chatty1000', icon: '📢', name: 'أسطورة الشات', desc: 'ابعت 1000 رسالة', stat: 'msgs', target: 1000, reward: 3000, title: 'أسطورة الشات' },
  { id: 'present60', icon: '⏰', name: 'ساعة حضور', desc: 'اجمع ساعة حضور متصل', stat: 'presenceMin', target: 60, reward: 100 },
  { id: 'present1440', icon: '🌙', name: 'حاضر دائم', desc: 'اجمع 24 ساعة حضور', stat: 'presenceMin', target: 1440, reward: 1000, title: 'حاضر دائم', bg: 'sunset' },
  { id: 'present43200', icon: '🏛️', name: 'برج الحضور', desc: 'اجمع 30 يوم حضور', stat: 'presenceMin', target: 43200, reward: 8000, title: 'برج الحضور', bg: 'galaxy' },
  { id: 'rich1000', icon: '🪙', name: 'أول ألف', desc: 'اجمع رصيد 1,000 قطعة', stat: 'coins', target: 1000, reward: 200 },
  { id: 'rich50000', icon: '💰', name: 'الباشا', desc: 'اجمع رصيد 50,000 قطعة', stat: 'coins', target: 50000, reward: 5000, title: 'الباشا', bg: 'gold' },
  { id: 'rich250000', icon: '👑', name: 'ملك العملات', desc: 'اجمع رصيد 250,000 قطعة', stat: 'coins', target: 250000, reward: 20000, title: 'ملك العملات', bg: 'royal' },
  { id: 'boost1', icon: '🚀', name: 'بوستر', desc: 'اشترِ أول بوست', stat: 'boosts', target: 1, reward: 1000, title: 'البوستر' },
  { id: 'boost5', icon: '🛰️', name: 'صاروخ سوالف', desc: 'اشترِ 5 بوستات', stat: 'boosts', target: 5, reward: 10000, title: 'صاروخ سوالف' },
  { id: 'collector5', icon: '🎨', name: 'جامع ألوان', desc: 'امتلك 5 تأثيرات', stat: 'ownedFx', target: 5, reward: 300 },
  { id: 'collector20', icon: '🖼️', name: 'الجامع الكبير', desc: 'امتلك 20 تأثير', stat: 'ownedFx', target: 20, reward: 2000, title: 'الجامع' },
  { id: 'collector40', icon: '🌈', name: 'قوس قزح حي', desc: 'امتلك 40 تأثير', stat: 'ownedFx', target: 40, reward: 6000, title: 'قوس قزح', bg: 'candy' },
  { id: 'xp1000', icon: '⭐', name: 'نجم صاعد', desc: 'اجمع 1,000 خبرة', stat: 'xp', target: 1000, reward: 500 },
  { id: 'level10', icon: '🎓', name: 'الخبير', desc: 'وصل مستوى 10', stat: 'lv', target: 10, reward: 1000, title: 'الخبير' },
  { id: 'level25', icon: '🏆', name: 'الأسطورة', desc: 'وصل مستوى 25', stat: 'lv', target: 25, reward: 5000, title: 'الأسطورة', bg: 'galaxy' },
  { id: 'generous1', icon: '🎁', name: 'أول هدية', desc: 'اهدي واحد عملات', stat: 'giftsSent', target: 1, reward: 100 },
  { id: 'generous10', icon: '🎀', name: 'الكريم', desc: 'اهدي 10 مرات', stat: 'giftsSent', target: 10, reward: 1000, title: 'الكريم' },
  { id: 'received5', icon: '💌', name: 'محبوب', desc: 'استلم 5 هدايا', stat: 'giftsReceived', target: 5, reward: 500, title: 'المحبوب' },
  { id: 'guess1', icon: '🔢', name: 'خمّان', desc: 'اكسب لعبة تخمين الرقم', stat: 'guessWins', target: 1, reward: 300 },
  { id: 'guess10', icon: '🎯', name: 'قناص الأرقام', desc: 'اكسب تخمين الرقم 10 مرات', stat: 'guessWins', target: 10, reward: 2000, title: 'قناص الأرقام' },
  { id: 'duelist1', icon: '✂️', name: 'المبارز', desc: 'اكسب مبارزة حجر ورقة مقص', stat: 'duelsWon', target: 1, reward: 500, title: 'المبارز' },
  { id: 'duelist10', icon: '⚔️', name: 'سيد المبارزات', desc: 'اكسب 10 مبارزات', stat: 'duelsWon', target: 10, reward: 3000, title: 'سيد المبارزات' },
  { id: 'hangman1', icon: '🔤', name: 'فكّاك الحروف', desc: 'اكسب لعبة الحروف', stat: 'hangmanWins', target: 1, reward: 300 },
  { id: 'hangman10', icon: '📚', name: 'موسوعة الحروف', desc: 'اكسب لعبة الحروف 10 مرات', stat: 'hangmanWins', target: 10, reward: 2000, title: 'موسوعة الحروف' },
  { id: 'capsule1', icon: '💊', name: 'أول كبسولة', desc: 'افتح كبسولة تأثيرات', stat: 'capsules', target: 1, reward: 100 },
  { id: 'capsule25', icon: '🎰', name: 'صياد الكبسولات', desc: 'افتح 25 كبسولة', stat: 'capsules', target: 25, reward: 1500, title: 'صياد الكبسولات' },
  { id: 'capsule100', icon: '🌟', name: 'ملك الحظ', desc: 'افتح 100 كبسولة', stat: 'capsules', target: 100, reward: 6000, title: 'ملك الحظ' },
  { id: 'craft1', icon: '🔨', name: 'الحرفي', desc: 'اصنع تأثير من الشظايا', stat: 'crafts', target: 1, reward: 500, title: 'الحرفي' },
  { id: 'banker1', icon: '🏦', name: 'المودع', desc: 'خزّن 1,000 قطعة بالبنك', stat: 'bank', target: 1000, reward: 200 },
  { id: 'banker2', icon: '💼', name: 'المصرفي', desc: 'خزّن 50,000 قطعة بالبنك', stat: 'bank', target: 50000, reward: 2000, title: 'المصرفي', bg: 'ocean' },
  { id: 'petpal', icon: '🐾', name: 'الرفيق', desc: 'العب مع حيوانك 20 مرة', stat: 'petActions', target: 20, reward: 500, title: 'الرفيق' },
  { id: 'reactor', icon: '😍', name: 'المفاعل', desc: 'ابعت 25 تفاعل حي', stat: 'reactions', target: 25, reward: 300 },
  { id: 'quester', icon: '📋', name: 'المنجز', desc: 'خلّص 5 مهام يومية', stat: 'questsDone', target: 5, reward: 300 },
  { id: 'questmaster', icon: '✅', name: 'سيد المهام', desc: 'خلّص 30 مهمة يومية', stat: 'questsDone', target: 30, reward: 2500, title: 'سيد المهام' },
  { id: 'clandonor', icon: '🏰', name: 'داعم العشيرة', desc: 'تبرع للعشيرة 1,000 قطعة', stat: 'clanDonated', target: 1000, reward: 500, title: 'داعم العشيرة' },
  { id: 'friend10', icon: '👥', name: 'اجتماعي', desc: 'صاحب 10 أصدقاء', stat: 'friends', target: 10, reward: 500 },
  { id: 'brain5', icon: '🧠', name: 'عقل سلم', desc: 'وصل مستوى 5 بسلم الأسئلة مرة', stat: 'brainBest', target: 5, reward: 800, title: 'عقل سلم' },
  { id: 'brain12', icon: '🎓', name: 'دكتور سوالف', desc: 'وصل مستوى 12 بسلم الأسئلة', stat: 'brainBest', target: 12, reward: 5000, title: 'دكتور سوالف', bg: 'forest' },
];

const QUESTS = [
  { id: 'q_msgs10', icon: '💬', name: 'رغي الصباح', desc: 'ابعت 10 رسائل بالغرف', stat: 'msgs', target: 10, reward: 60 },
  { id: 'q_msgs35', icon: '🗨️', name: 'حديث طويل', desc: 'ابعت 35 رسالة', stat: 'msgs', target: 35, reward: 150 },
  { id: 'q_pres15', icon: '⏰', name: 'ربع ساعة', desc: 'ابقَ متصل 15 دقيقة', stat: 'presenceMin', target: 15, reward: 80 },
  { id: 'q_pres45', icon: '🕰️', name: 'جليس الغرفة', desc: 'ابقَ متصل 45 دقيقة', stat: 'presenceMin', target: 45, reward: 200 },
  { id: 'q_games2', icon: '🎮', name: 'لاعب', desc: 'العب 2 من الألعاب', stat: 'gamesPlayed', target: 2, reward: 150 },
  { id: 'q_win1', icon: '🏅', name: 'فوز اليوم', desc: 'اكسب أي لعبة مرة وحدة', stat: 'gamesWon', target: 1, reward: 200 },
  { id: 'q_pet5', icon: '🐾', name: 'دلّع حيوانك', desc: 'العب أو أطعم حيوانك 5 مرات', stat: 'petActions', target: 5, reward: 90 },
  { id: 'q_react10', icon: '😍', name: 'تفاعل حي', desc: 'ابعت 10 تفاعلات بالغرفة', stat: 'reactions', target: 10, reward: 70 },
  { id: 'q_gift1', icon: '🎁', name: 'سخي اليوم', desc: 'اهدي واحد عملات', stat: 'giftsSent', target: 1, reward: 120 },
  { id: 'q_capsule1', icon: '💊', name: 'مفاجأة', desc: 'افتح كبسولة وحدة', stat: 'capsules', target: 1, reward: 100 },
  { id: 'q_guess1', icon: '🔢', name: 'خمّن واربح', desc: 'العب تخمين الرقم مرة', stat: 'guessPlayed', target: 1, reward: 90 },
  { id: 'q_hang1', icon: '🔤', name: 'حرف بحرف', desc: 'خمّن حرف بلعبة الحروف', stat: 'hangGuesses', target: 1, reward: 80 },
  { id: 'q_brain3', icon: '🧠', name: 'سلم الذكاء', desc: 'اربح 3 أسئلة بسلم الأسئلة', stat: 'brainRight', target: 3, reward: 180 },
  { id: 'q_clan100', icon: '🏰', name: 'ابنِ العشيرة', desc: 'تبرع للعشيرة بـ 100 قطعة', stat: 'clanDonated', target: 100, reward: 110 },
  { id: 'q_duel1', icon: '⚔️', name: 'تحدي صديق', desc: 'العب مبارزة وحدة', stat: 'duelsPlayed', target: 1, reward: 160 },
  { id: 'q_bank1', icon: '🏦', name: 'وفّر اليوم', desc: 'اودع بالبنك مرة وحدة', stat: 'bankActions', target: 1, reward: 90 },
];

const PETS = [
  { id: 'cat', icon: '🐱', name: 'قطة سوالف', desc: 'حنونة وتحب النوم بالشات' },
  { id: 'dog', icon: '🐶', name: 'كلب وفي', desc: 'ينبح لما يدخل حدا جديد' },
  { id: 'fox', icon: '🦊', name: 'ثعلب ذكي', desc: 'يسرق العملات من الجيب ويرجعها' },
  { id: 'panda', icon: '🐼', name: 'باندا كسولة', desc: 'تاكل الخيزران وتنام' },
  { id: 'owl', icon: '🦉', name: 'بومة حكيمة', desc: 'تذكّرك بالمهام اليومية' },
  { id: 'dragon', icon: '🐲', name: 'تنين صغير', desc: 'ينفث فقاعات لما يفرح' },
  { id: 'bunny', icon: '🐰', name: 'أرنب سريع', desc: 'يقفز لما تكسب عملات' },
  { id: 'penguin', icon: '🐧', name: 'بطريق بارد', desc: 'أعصابه ثلج حتى بالخسارة' },
];

const BGS = [
  { id: 'midnight', name: 'منتصف الليل' },
  { id: 'sunset', name: 'الغروب' },
  { id: 'ocean', name: 'المحيط' },
  { id: 'forest', name: 'الغابة' },
  { id: 'royal', name: 'ملكي' },
  { id: 'candy', name: 'حلويات' },
  { id: 'gold', name: 'ذهب' },
  { id: 'galaxy', name: 'مجرة' },
  { id: 'sakura', name: 'ساكورا' },
  { id: 'fire', name: 'لهب' },
  { id: 'ice', name: 'ثلج' },
  { id: 'mono', name: 'أسود وأبيض' },
];

const CAPSULES = {
  bronze: { name: 'كبسولة برونزية', icon: '🟤', cost: 250, maxPrice: 300, shards: 3 },
  silver: { name: 'كبسولة فضية', icon: '⚪', cost: 1000, maxPrice: 1000, shards: 8 },
  royal: { name: 'كبسولة ملكية', icon: '👑', cost: 5000, maxPrice: 99999, shards: 18 },
};
const CRAFT_COST = 30;
const REACTS = ['❤️', '😂', '😮', '😢', '🔥', '👏', '😍', '🤯', '💯', '🎉', '🥲', '😎'];
const FALLBACK_WORDS = {
  'حيوانات': ['أسد', 'نمر', 'فيل', 'زرافة', 'بطريق', 'ثعلب', 'أرنب', 'سلحفاة'],
  'أكلات': ['منسف', 'مسخن', 'كبسة', 'فلافل', 'حمص', 'شاورما', 'كنافة', 'سلطة'],
  'مدن': ['عمان', 'القدس', 'القاهرة', 'بغداد', 'دمشق', 'بيروت', 'الرياض', 'دبي'],
  'أشياء': ['كتاب', 'مفتاح', 'ساعة', 'هاتف', 'كرسي', 'طاولة', 'مروحة', 'نظارة'],
};

module.exports = ctx => {
  const { users, online, rooms, history, push, inRoom, persist, wallet, send, fail, limited, clean, isBad, punish, isMuted, person, sendOnline, levelOf, keyOf, extra, shop = {}, grantFx } = ctx;
  const musicApi = ctx.musicApi || null;

  const E = () => {
    extra.empire ||= {};
    extra.empire.clans ||= {}; extra.empire.duels ||= {}; extra.empire.hangman ||= {}; extra.empire.musicQ ||= {};
    return extra.empire;
  };
  const empOf = u => {
    u.emp ||= {}; u.emp.stats ||= {}; u.emp.claims ||= {}; u.emp.achClaimed ||= {};
    u.emp.titles ||= []; u.emp.bgs ||= []; u.emp.notices ||= [];
    for (const f of ['bank', 'shards']) if (!Number.isFinite(u.emp[f]) || u.emp[f] < 0) u.emp[f] = 0;
    return u.emp;
  };
  const bump = (u, stat, n = 1) => { const e = empOf(u); e.stats[stat] = (e.stats[stat] || 0) + n; };
  const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const derived = (u) => {
    const e = empOf(u);
    return {
      msgs: u.msgs || 0, presenceMin: Math.floor((u.presence || 0) / 60), coins: u.coins || 0,
      boosts: u.boosts || 0, ownedFx: (u.owned || []).length, xp: u.xp || 0, lv: levelOf(u.xp),
      friends: (u.friends || []).length, bank: e.bank || 0, streak: e.streak?.count || 0,
      brainBest: e.brainBest || 0, ageDays: u.createdAt ? Math.floor((Date.now() - u.createdAt) / 86400000) : 0,
      ...e.stats,
    };
  };
  function notice(k, text) {
    const u = users.get(k); if (!u) return;
    const e = empOf(u);
    e.notices = [...e.notices, { at: Date.now(), text }].slice(-30);
    push(k, { type: 'empire-notice', text });
  }
  function addCoins(k, n, note) {
    const u = users.get(k); if (!u || !n) return;
    u.coins = (u.coins || 0) + n;
    push(k, wallet(u));
    if (note) push(k, { type: 'note', text: note });
  }
  function dailyQuests(k, u) {
    const e = empOf(u), today = dayKey(), st = derived(u);
    if (!e.questBase || e.questBase.day !== today) e.questBase = { day: today, base: { ...st } };
    let seed = 0; const s = today + k;
    for (const ch of s) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const idx = QUESTS.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { seed = (seed * 1664525 + 1013904223) >>> 0; const j = seed % (i + 1);[idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx.slice(0, 5).map(i => {
      const q = QUESTS[i];
      const prog = Math.max(0, (st[q.stat] || 0) - (e.questBase.base[q.stat] || 0));
      return { ...q, progress: Math.min(prog, q.target), done: prog >= q.target, claimed: e.claims['quest:' + today + ':' + q.id] === true };
    });
  }
  function petTick(pet) {
    if (!pet) return;
    const mins = Math.max(0, (Date.now() - (pet.lastTick || Date.now())) / 60000);
    pet.hunger = Math.max(0, Math.min(100, (pet.hunger ?? 60) - mins * 0.25));
    pet.happy = Math.max(0, Math.min(100, (pet.happy ?? 60) - mins * 0.08));
    pet.energy = Math.min(100, (pet.energy ?? 80) + mins * 0.15);
    pet.lastTick = Date.now();
  }
  const petMood = pet => !pet ? '' : pet.hunger < 20 ? 'جوعان 😿' : pet.happy > 80 ? 'مبسوط 😻' : pet.energy < 25 ? 'نعسان 😴' : 'مرتاح 🐾';
  const clanOf = u => E().clans[empOf(u).clanId || ''] || null;
  function refundDuel(d) {
    if (d.state === 'open') addCoins(d.a, d.wager);
    if (d.state === 'accepted') { addCoins(d.a, d.wager); addCoins(d.b, d.wager); }
    d.state = 'closed';
  }
  function sweepDuels() {
    const now = Date.now();
    for (const d of Object.values(E().duels))
      if ((d.state === 'open' || d.state === 'accepted') && now - d.createdAt > 300000) {
        refundDuel(d);
        notice(d.a, '⌛ انتهت المبارزة ورجعتلك حصتك');
        if (d.b) notice(d.b, '⌛ انتهت المبارزة ورجعتلك حصتك');
      }
  }
  const normWord = s => String(s).replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
  const masked = h => normWord(h.word).split('').map(ch => ch === ' ' ? ' ' : h.guessed.includes(ch) ? ch : '＿').join(' ');
  function hangPublic(room) {
    const h = E().hangman[room];
    if (!h) return null;
    return { cat: h.cat, masked: masked(h), guessed: h.guessed, mistakes: h.mistakes, max: h.max, byName: h.byName, solved: h.solved || false };
  }
  function brainQuestion() {
    if (!BRAIN.length) return null;
    return { ...BRAIN[Math.floor(Math.random() * BRAIN.length)] };
  }
  function statePayload(k, u) {
    const e = empOf(u), st = derived(u);
    sweepDuels();
    if (e.pet) petTick(e.pet);
    const ach = ACH.map(a => ({ ...a, progress: Math.min(st[a.stat] || 0, a.target), done: (st[a.stat] || 0) >= a.target, claimed: !!e.achClaimed[a.id] }));
    const clan = clanOf(u);
    const clanMembers = clan ? Object.entries(clan.members).map(([mk, role]) => ({ id: mk, name: users.get(mk)?.name || '?', role, lv: levelOf(users.get(mk)?.xp) })).sort((a, b) => (a.role === 'owner' ? -1 : 0) - (b.role === 'owner' ? -1 : 0)) : [];
    const clans = Object.values(E().clans).map(c => ({ id: c.id, name: c.name, tag: c.tag, desc: c.desc || '', points: c.points || 0, members: Object.keys(c.members).length, ownerName: users.get(c.owner)?.name || '?' })).sort((a, b) => b.points - a.points).slice(0, 50);
    const top = (fn, n = 5) => [...users].map(([id, x]) => ({ id, name: x.name, v: fn(x) })).sort((a, b) => b.v - a.v).slice(0, n);
    const brain = e.brain || { lvl: 0, bank: 0, active: false };
    const roomNow = online.get(k)?.room || null;
    return {
      type: 'empire-state', stats: st, quests: dailyQuests(k, u), ach,
      pet: e.pet ? { ...e.pet, mood: petMood(e.pet), speciesInfo: PETS.find(p => p.id === e.pet.species) || null } : null, pets: PETS,
      clan: clan ? { ...clan, members: clanMembers, myRole: clan.members[k] } : null, clans,
      bank: e.bank || 0, bankLast: e.bankLast || 0, shards: e.shards || 0,
      streak: { count: e.streak?.count || 0, claimedToday: e.streak?.last === dayKey() },
      titlesOwned: e.titles, title: e.title || '', bgsOwned: e.bgs, pbg: e.pbg || '', bgs: BGS,
      capsules: CAPSULES, craftCost: CRAFT_COST,
      craftables: Object.entries(shop).filter(([, s]) => !s.exclusive).map(([id, s]) => ({ id, name: s.name, price: s.price })),
      guess: e.guess ? { attempts: e.guess.attempts, wager: e.guess.wager } : null,
      brain: { lvl: brain.lvl || 0, bank: brain.bank || 0, active: !!brain.active, best: e.brainBest || 0, q: brain.active && brain.q ? { q: brain.q.q, opts: brain.q.opts, cat: brain.q.cat } : null },
      duels: Object.values(E().duels).filter(d => (d.a === k || d.b === k) && d.state !== 'closed').map(d => ({ id: d.id, state: d.state, wager: d.wager, aName: users.get(d.a)?.name, bName: users.get(d.b)?.name, iAm: d.a === k ? 'a' : 'b', moved: d.a === k ? !!d.moveA : !!d.moveB })),
      hangman: roomNow ? hangPublic(roomNow) : null,
      hangCats: Object.keys(WORDS || FALLBACK_WORDS),
      musicQ: roomNow ? (E().musicQ[roomNow] || []).map(s => ({ id: s.id, title: s.title, byName: s.byName })) : [],
      notices: (e.notices || []).filter(n => n.at > (e.noticesReadAt || 0)).slice(-10),
      leaders: { coins: top(x => x.coins || 0), presence: top(x => x.presence || 0), xp: top(x => x.xp || 0) },
      reacts: REACTS,
    };
  }
  const ok = (res, k, u, extraOut = {}) => { persist(); return send(res, 200, { state: statePayload(k, u), ...extraOut }); };
  const spend = (u, n) => { if ((u.coins || 0) < n) return false; u.coins -= n; return true; };

  function route(res, routeStr, k, body, u) {
    const e = empOf(u);
    const act = routeStr.replace('POST /api/empire/', '');
    if (limited('emp' + k, 150)) return fail(res, 'على مهلك شوي', 429);
    const room = online.get(k)?.room;

    if (act === 'state') return ok(res, k, u);
    if (act === 'notices-read') { e.noticesReadAt = Date.now(); return ok(res, k, u); }

    if (act === 'quest-claim') {
      const q = dailyQuests(k, u).find(x => x.id === body.id);
      if (!q) return fail(res, 'المهمة مش من مهام اليوم');
      if (!q.done) return fail(res, 'لسا ما خلّصتها (' + q.progress + '/' + q.target + ')');
      if (q.claimed) return fail(res, 'استلمتها من قبل اليوم');
      e.claims['quest:' + dayKey() + ':' + q.id] = true;
      bump(u, 'questsDone');
      addCoins(k, q.reward, '📋 مهمة «' + q.name + '» +' + q.reward + ' قطعة');
      return ok(res, k, u, { got: q.reward });
    }
    if (act === 'ach-claim') {
      const a = ACH.find(x => x.id === body.id);
      if (!a) return fail(res, 'الإنجاز مش موجود');
      if (e.achClaimed[a.id]) return fail(res, 'استلمته من قبل');
      if ((derived(u)[a.stat] || 0) < a.target) return fail(res, 'لسا ما حققته');
      e.achClaimed[a.id] = true;
      if (a.title && !e.titles.includes(a.title)) e.titles.push(a.title);
      if (a.bg && !e.bgs.includes(a.bg)) e.bgs.push(a.bg);
      addCoins(k, a.reward, a.icon + ' إنجاز «' + a.name + '» +' + a.reward + ' قطعة');
      return ok(res, k, u, { got: a.reward });
    }
    if (act === 'title-equip') {
      const t = clean(body.title, 30);
      if (t && !e.titles.includes(t)) return fail(res, 'ما عندك هاللقب');
      e.title = t; persist();
      return ok(res, k, u);
    }
    if (act === 'pbg-equip') {
      const bg = clean(body.bg, 20);
      if (bg && !e.bgs.includes(bg)) return fail(res, 'ما عندك هالخلفية');
      e.pbg = bg; persist();
      return ok(res, k, u);
    }
    if (act === 'streak-claim') {
      const today = dayKey();
      if (e.streak?.last === today) return fail(res, 'أخذت مكافأة اليوم، تعال بكرا 🔥');
      const y = new Date(); y.setDate(y.getDate() - 1);
      const count = e.streak?.last === dayKey(y) ? (e.streak.count || 1) + 1 : 1;
      e.streak = { last: today, count };
      const reward = 100 + 25 * Math.min(count - 1, 14);
      addCoins(k, reward, '🔥 سلسلة دخول يوم ' + count + ' +' + reward + ' قطعة');
      return ok(res, k, u, { got: reward });
    }
    if (act === 'bank-deposit') {
      const n = Math.trunc(+body.amount);
      if (!Number.isFinite(n) || n < 10 || n > 100000) return fail(res, 'الحد الأدنى 10 والحد الأقصى 100,000');
      if (!spend(u, n)) return fail(res, 'ما معك قطع كفاية');
      e.bank = (e.bank || 0) + n; e.bankLast ||= Date.now();
      bump(u, 'bankActions');
      push(k, wallet(u));
      return ok(res, k, u);
    }
    if (act === 'bank-withdraw') {
      const n = Math.trunc(+body.amount);
      if (!Number.isFinite(n) || n < 1 || n > (e.bank || 0)) return fail(res, 'المبلغ غلط أو أكثر من رصيد البنك');
      e.bank -= n;
      addCoins(k, n);
      return ok(res, k, u);
    }
    if (act === 'bank-interest') {
      const days = Math.floor((Date.now() - (e.bankLast || Date.now())) / 86400000);
      if (days < 1 || !(e.bank > 0)) return fail(res, 'الفائدة تيجي بعد يوم كامل من الإيداع');
      const gain = Math.floor(e.bank * 0.01 * Math.min(days, 30));
      e.bankLast = Date.now() - 0;
      e.bank += gain;
      bump(u, 'bankActions');
      return ok(res, k, u, { got: gain });
    }
    if (act === 'gift-coins') {
      const tk = keyOf(clean(body.name, 20));
      const t = users.get(tk);
      const n = Math.trunc(+body.amount);
      if (!t || tk === k) return fail(res, 'اكتب اسم صح (ومش اسمك)');
      if (!Number.isFinite(n) || n < 10 || n > 5000) return fail(res, 'الهدية بين 10 و 5,000 قطعة');
      if (!spend(u, n)) return fail(res, 'ما معك قطع كفاية');
      const fee = Math.max(1, Math.ceil(n * 0.05));
      const got = n - fee;
      t.coins = (t.coins || 0) + got;
      bump(u, 'giftsSent'); bump(t, 'giftsReceived');
      push(tk, wallet(t));
      notice(tk, '🎁 ' + u.name + ' أهداك ' + got + ' قطعة');
      push(k, wallet(u));
      return ok(res, k, u, { sent: got, fee });
    }
    if (act === 'clan-create') {
      if (e.clanId) return fail(res, 'إنت بالفعل بعشيرة');
      const name = clean(body.name, 24), tag = clean(body.tag, 5).toUpperCase();
      if (name.length < 3 || !/^[\p{L}\p{N}]{2,5}$/u.test(tag)) return fail(res, 'اسم العشيرة 3+ أحرف، والوسم 2-5 أحرف أو أرقام');
      if (isBad(name)) return punish(res, k, 'اسم عشيرة');
      const clans = Object.values(E().clans);
      if (clans.some(c => c.name === name || c.tag === tag)) return fail(res, 'الاسم أو الوسم مستخدم من عشيرة ثانية');
      if (!spend(u, 5000)) return fail(res, 'إنشاء العشيرة بـ 5,000 قطعة');
      const id = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 999);
      E().clans[id] = { id, name, tag, desc: '', owner: k, members: { [k]: 'owner' }, points: 0, createdAt: Date.now() };
      e.clanId = id;
      push(k, wallet(u));
      return ok(res, k, u);
    }
    if (act === 'clan-join') {
      if (e.clanId) return fail(res, 'إنت بالفعل بعشيرة، اطلع منها أول');
      const c = E().clans[clean(body.id, 30)];
      if (!c) return fail(res, 'العشيرة مش موجودة');
      if (Object.keys(c.members).length >= 50) return fail(res, 'العشيرة مليانة (50)');
      c.members[k] = 'member'; e.clanId = c.id;
      notice(c.owner, '👥 ' + u.name + ' انضم لعشيرة [' + c.tag + ']');
      return ok(res, k, u);
    }
    if (act === 'clan-leave') {
      const c = clanOf(u);
      if (!c) return fail(res, 'ما عندك عشيرة');
      delete c.members[k]; delete e.clanId;
      if (c.owner === k) {
        const next = Object.keys(c.members)[0];
        if (next) { c.owner = next; c.members[next] = 'owner'; }
        else delete E().clans[c.id];
      }
      return ok(res, k, u);
    }
    if (act === 'clan-kick') {
      const c = clanOf(u);
      if (!c || !(c.owner === k || c.members[k] === 'elder')) return fail(res, 'بس صاحب العشيرة أو الكبار بيقدروا يطردوا');
      const tk = clean(body.target, 64);
      if (!c.members[tk] || tk === k || tk === c.owner) return fail(res, 'ما بقدر أطرده');
      delete c.members[tk];
      const tu = users.get(tk); if (tu) empOf(tu).clanId = '';
      notice(tk, '🦶 انطردت من عشيرة [' + c.tag + ']');
      return ok(res, k, u);
    }
    if (act === 'clan-promote') {
      const c = clanOf(u);
      if (!c || c.owner !== k) return fail(res, 'بس صاحب العشيرة بيقدر يرقّي');
      const tk = clean(body.target, 64);
      if (!c.members[tk] || tk === c.owner) return fail(res, 'عضو غير صالح');
      c.members[tk] = c.members[tk] === 'elder' ? 'member' : 'elder';
      return ok(res, k, u);
    }
    if (act === 'clan-desc') {
      const c = clanOf(u);
      if (!c || !(c.owner === k || c.members[k] === 'elder')) return fail(res, 'ما عندك صلاحية');
      const text = clean(body.text, 120);
      if (isBad(text)) return punish(res, k, 'وصف عشيرة');
      c.desc = text;
      return ok(res, k, u);
    }
    if (act === 'clan-donate') {
      const c = clanOf(u);
      const n = Math.trunc(+body.amount);
      if (!c) return fail(res, 'ما عندك عشيرة');
      if (!Number.isFinite(n) || n < 10 || n > 50000) return fail(res, 'التبرع بين 10 و 50,000');
      if (!spend(u, n)) return fail(res, 'ما معك قطع كفاية');
      c.points = (c.points || 0) + Math.floor(n / 10);
      bump(u, 'clanDonated', n);
      push(k, wallet(u));
      return ok(res, k, u);
    }
    if (act === 'pet-adopt') {
      if (e.pet) return fail(res, 'عندك حيوان أليف بالفعل');
      const sp = PETS.find(p => p.id === clean(body.species, 20));
      const name = clean(body.name, 16);
      if (!sp) return fail(res, 'اختر نوع حيوان');
      if (name.length < 2) return fail(res, 'سمّي حيوانك (حرفين على الأقل)');
      if (isBad(name)) return fail(res, 'الاسم غير لائق');
      e.pet = { species: sp.id, name, hunger: 65, happy: 65, energy: 85, xp: 0, lv: 1, bornAt: Date.now(), lastTick: Date.now() };
      bump(u, 'petActions');
      return ok(res, k, u);
    }
    if (act === 'pet-action') {
      const p = e.pet;
      if (!p) return fail(res, 'ما عندك حيوان أليف');
      petTick(p);
      const what = clean(body.act, 12);
      if (what === 'feed') {
        const premium = body.premium === true;
        const cost = premium ? 100 : 20;
        if (!spend(u, cost)) return fail(res, 'ما معك قطع كفاية للأكل');
        p.hunger = Math.min(100, p.hunger + (premium ? 70 : 35));
        p.xp += premium ? 3 : 1;
        push(k, wallet(u));
      } else if (what === 'play') {
        if (p.energy < 15) return fail(res, 'حيوانك تعبان، خلّيه ينام');
        p.energy = Math.max(0, p.energy - 20); p.happy = Math.min(100, p.happy + 25); p.xp += 2;
      } else if (what === 'sleep') {
        p.energy = 100; p.hunger = Math.max(0, p.hunger - 10);
      } else if (what === 'rename') {
        const name = clean(body.name, 16);
        if (name.length < 2 || isBad(name)) return fail(res, 'الاسم غير لائق أو قصير');
        p.name = name;
      } else if (what === 'release') {
        delete e.pet;
        return ok(res, k, u);
      } else return fail(res, 'فعل غير معروف');
      while (p.xp >= p.lv * 20) { p.xp -= p.lv * 20; p.lv++; addCoins(k, 100 * p.lv, '🐾 حيوانك ' + p.name + ' صار مستوى ' + p.lv + '! + ربحت هدية'); }
      bump(u, 'petActions');
      return ok(res, k, u);
    }
    if (act === 'capsule-open') {
      const tier = CAPSULES[clean(body.tier, 12)];
      if (!tier) return fail(res, 'اختر كبسولة صح');
      if (!spend(u, tier.cost)) return fail(res, 'ما معك قطع كفاية');
      const pool = Object.entries(shop).filter(([, s]) => !s.exclusive && s.price <= tier.maxPrice).map(([id]) => id);
      bump(u, 'capsules');
      push(k, wallet(u));
      let drop = null;
      if (pool.length && Math.random() < 0.8) {
        const id = pool[Math.floor(Math.random() * pool.length)];
        const isNew = !(u.owned || []).includes(id);
        if (isNew) grantFx(k, id, '');
        else { e.shards = (e.shards || 0) + tier.shards; }
        drop = { id, name: shop[id].name, isNew, shards: isNew ? 0 : tier.shards };
      } else {
        e.shards = (e.shards || 0) + tier.shards;
        drop = { id: '', name: 'شظايا ×' + tier.shards, isNew: false, shards: tier.shards };
      }
      return ok(res, k, u, { drop });
    }
    if (act === 'craft') {
      const id = clean(body.fx, 30);
      if (!shop[id] || shop[id].exclusive) return fail(res, 'ما بقدر أصنع هالتأثير');
      if ((e.shards || 0) < CRAFT_COST) return fail(res, 'بدك ' + CRAFT_COST + ' شظية');
      if ((u.owned || []).includes(id)) return fail(res, 'عندك هالتأثير من قبل');
      e.shards -= CRAFT_COST;
      grantFx(k, id, '🔨 صنعت تأثير «' + shop[id].name + '» بالشظايا');
      bump(u, 'crafts');
      return ok(res, k, u);
    }
    if (act === 'guess-start') {
      const wager = Math.trunc(+body.wager);
      if (e.guess) return fail(res, 'عندك لعبة شغالة، خلّصها أول');
      if (!Number.isFinite(wager) || wager < 50 || wager > 1000) return fail(res, 'الرهان بين 50 و 1,000');
      if (!spend(u, wager)) return fail(res, 'ما معك قطع كفاية');
      e.guess = { secret: 1 + Math.floor(Math.random() * 100), attempts: 6, wager };
      bump(u, 'guessPlayed');
      push(k, wallet(u));
      return ok(res, k, u);
    }
    if (act === 'guess-num') {
      const g = e.guess;
      if (!g) return fail(res, 'ما في لعبة شغالة');
      const n = Math.trunc(+body.n);
      if (!Number.isFinite(n) || n < 1 || n > 100) return fail(res, 'الرقم من 1 لـ 100');
      g.attempts--;
      bump(u, 'gamesPlayed');
      if (n === g.secret) {
        const mult = g.attempts >= 4 ? 3 : g.attempts >= 2 ? 2 : 1;
        const win = g.wager * mult;
        delete e.guess;
        bump(u, 'guessWins'); bump(u, 'gamesWon');
        addCoins(k, win, '🎯 صح! الرقم كان ' + n + ' وربحت ' + win + ' قطعة');
        return ok(res, k, u, { result: 'win', win });
      }
      if (g.attempts <= 0) {
        const secret = g.secret; delete e.guess;
        return ok(res, k, u, { result: 'lose', secret });
      }
      return ok(res, k, u, { result: n < g.secret ? 'bigger' : 'smaller', attempts: g.attempts });
    }
    if (act.startsWith('rps-')) {
      sweepDuels();
      const duels = E().duels;
      if (act === 'rps-challenge') {
        if (!room) return fail(res, 'ادخل غرفة أول');
        const tk = keyOf(clean(body.name, 20)), t = users.get(tk);
        const wager = Math.trunc(+body.wager);
        if (!t || tk === k || online.get(tk)?.room !== room) return fail(res, 'الهدف لازم يكون معك بنفس الغرفة');
        if (!Number.isFinite(wager) || wager < 50 || wager > 2000) return fail(res, 'الرهان بين 50 و 2,000');
        if (!spend(u, wager)) return fail(res, 'ما معك قطع كفاية');
        if ((t.coins || 0) < wager) return fail(res, 'الهدف ما معه قطع كفاية للرهان');
        const id = 'd' + Date.now().toString(36) + Math.floor(Math.random() * 9999);
        duels[id] = { id, a: k, b: tk, room, wager, state: 'open', moveA: '', moveB: '', createdAt: Date.now() };
        bump(u, 'duelsPlayed'); bump(t, 'duelsPlayed');
        push(k, wallet(u));
        notice(tk, '⚔️ ' + u.name + ' تحدّاك بحجر ورقة مقص على ' + wager + ' قطعة! اقبل من الإمبراطورية');
        push(tk, { type: 'empire-duel' });
        return ok(res, k, u);
      }
      const d = duels[clean(body.id, 40)];
      if (!d || d.state === 'closed') return fail(res, 'المبارزة مش موجودة أو خلصت');
      if (act === 'rps-decline') {
        if (d.b !== k || d.state !== 'open') return fail(res, 'ما تقدر');
        refundDuel(d); notice(d.a, '⚔️ ' + u.name + ' رفض التحدي ورجعتلك حصتك');
        return ok(res, k, u);
      }
      if (act === 'rps-cancel') {
        if (d.a !== k || d.state !== 'open') return fail(res, 'ما تقدر تلغيها');
        refundDuel(d);
        return ok(res, k, u);
      }
      if (act === 'rps-accept') {
        if (d.b !== k || d.state !== 'open') return fail(res, 'ما تقدر تقبلها');
        const t = users.get(k);
        if (!spend(t, d.wager)) return fail(res, 'ما معك قطع كفاية');
        d.state = 'accepted';
        push(k, wallet(t));
        notice(d.a, '⚔️ ' + u.name + ' قبل التحدي! اختاروا حركاتكم');
        return ok(res, k, u);
      }
      if (act === 'rps-move') {
        if (d.state !== 'accepted') return fail(res, 'المبارزة مش مقبولة بعد');
        const move = clean(body.move, 10);
        if (!['rock', 'paper', 'scissors'].includes(move)) return fail(res, 'حركة غلط');
        if (d.a === k) d.moveA = move; else if (d.b === k) d.moveB = move; else return fail(res, 'مش مبارزتك');
        bump(u, 'gamesPlayed');
        if (d.moveA && d.moveB) {
          const beat = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
          const names = { rock: '🪨 حجر', paper: '📄 ورقة', scissors: '✂️ مقص' };
          let result = 'tie', winner = null;
          if (beat[d.moveA] === d.moveB) { result = 'a'; winner = d.a; }
          else if (beat[d.moveB] === d.moveA) { result = 'b'; winner = d.b; }
          const pot = d.wager * 2, fee = Math.floor(pot * 0.05);
          d.state = 'closed'; d.result = result;
          if (winner) {
            addCoins(winner, pot - fee, '⚔️ فزت بالمبارزة! ' + names[winner === d.a ? d.moveA : d.moveB] + ' ضد ' + names[winner === d.a ? d.moveB : d.moveA] + ' +' + (pot - fee) + ' قطعة');
            bump(users.get(winner), 'duelsWon'); bump(users.get(winner), 'gamesWon');
            notice(winner === d.a ? d.b : d.a, '⚔️ خسرت المبارزة (' + names[d.a === winner ? d.moveB : d.moveA] + ')، الجولة الجاية إلك!');
          } else {
            addCoins(d.a, d.wager, '⚔️ تعادل! رجعتلك حصتك'); addCoins(d.b, d.wager, '⚔️ تعادل! رجعتلك حصتك');
          }
          push(d.a, { type: 'empire-duel' }); push(d.b, { type: 'empire-duel' });
          return ok(res, k, u, { result });
        }
        return ok(res, k, u);
      }
      return fail(res, 'فعل مبارزات غير معروف');
    }
    if (act === 'hang-start') {
      if (!room) return fail(res, 'ادخل غرفة أول');
      if (E().hangman[room]) return fail(res, 'في لعبة حروف شغالة بالغرفة');
      const cats = WORDS || FALLBACK_WORDS;
      const cat = cats[clean(body.cat, 20)] ? clean(body.cat, 20) : Object.keys(cats)[Math.floor(Math.random() * Object.keys(cats).length)];
      const list = cats[cat];
      const word = list[Math.floor(Math.random() * list.length)];
      E().hangman[room] = { word: normWord(word), cat, guessed: [], mistakes: 0, max: 7, by: k, byName: u.name, startedAt: Date.now() };
      inRoom(room).forEach(x => push(x, { type: 'empire-hangman' }));
      bump(u, 'gamesPlayed');
      return ok(res, k, u);
    }
    if (act === 'hang-guess') {
      if (!room) return fail(res, 'ادخل غرفة أول');
      const h = E().hangman[room];
      if (!h) return fail(res, 'ما في لعبة شغالة');
      const ch = normWord(clean(body.ch, 1));
      if (!/^[\u0621-\u064A]$/.test(ch)) return fail(res, 'حرف عربي واحد');
      if (h.guessed.includes(ch)) return fail(res, 'خمّنته من قبل');
      h.guessed.push(ch);
      bump(u, 'hangGuesses'); bump(u, 'gamesPlayed');
      const solvedNow = normWord(h.word).split('').every(c => c === ' ' || h.guessed.includes(c));
      if (!h.word.includes(ch)) h.mistakes++;
      if (solvedNow) {
        h.solved = true;
        const final = hangPublic(room);
        delete E().hangman[room];
        addCoins(k, 100, '🔤 فكيت كلمة «' + h.word + '» +' + '100 قطعة');
        bump(u, 'hangmanWins'); bump(u, 'gamesWon');
        inRoom(room).forEach(x => push(x, { type: 'empire-hangman', hangman: final }));
        return ok(res, k, u, { result: 'win' });
      }
      if (h.mistakes >= h.max) {
        const word = h.word;
        delete E().hangman[room];
        inRoom(room).forEach(x => push(x, { type: 'empire-hangman' }));
        return ok(res, k, u, { result: 'lose', word });
      }
      inRoom(room).forEach(x => push(x, { type: 'empire-hangman' }));
      return ok(res, k, u);
    }
    if (act === 'react') {
      if (!room) return fail(res, 'ادخل غرفة أول');
      const emoji = clean(body.emoji, 8);
      if (!REACTS.includes(emoji) && !/^\p{Extended_Pictographic}$/u.test(emoji)) return fail(res, 'تفاعل غير صالح');
      bump(u, 'reactions');
      inRoom(room).forEach(x => push(x, { type: 'empire-react', id: k, name: u.name, emoji }));
      persist();
      return ok(res, k, u);
    }
    if (act === 'hand') {
      const c = online.get(k);
      if (c) c.hand = body.on === true;
      if (c?.room) {
        inRoom(c.room).forEach(x => push(x, x === k ? { type: 'me', ...person(k) } : { type: 'member', ...person(k) }));
      }
      return ok(res, k, u);
    }
    if (act === 'music-add') {
      if (!room) return fail(res, 'ادخل غرفة أول');
      const raw = clean(body.id, 300);
      const m = raw.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/) || raw.match(/^([A-Za-z0-9_-]{11})$/);
      if (!m) return fail(res, 'حط رابط يوتيوب أو معرف الفيديو');
      const q = E().musicQ[room] ||= [];
      if (q.length >= 20) return fail(res, 'القائمة مليانة (20)');
      q.push({ id: m[1], title: clean(body.title, 80) || 'أغنية من القائمة', by: k, byName: u.name });
      return ok(res, k, u);
    }
    if (act === 'music-next') {
      if (!room || !musicApi) return fail(res, 'ادخل غرفة أول');
      const r = rooms.get(room);
      const q = E().musicQ[room] || [];
      if (!q.length) return fail(res, 'القائمة فاضية');
      const cur = musicApi.get(room);
      if (!u.admin && r?.owner !== k && cur?.by !== k && q[0].by !== k) return fail(res, 'بس صاحب الغرفة أو المشرف أو صاحب الدور');
      const s = q.shift();
      musicApi.set(room, { id: s.id, title: s.title, by: s.by, byName: s.byName, loop: false, startedAt: Date.now() });
      musicApi.send(room);
      return ok(res, k, u);
    }
    if (act === 'music-clear') {
      if (!room) return fail(res, 'ادخل غرفة أول');
      const r = rooms.get(room);
      if (!u.admin && r?.owner !== k) return fail(res, 'بس صاحب الغرفة أو المشرف');
      E().musicQ[room] = [];
      return ok(res, k, u);
    }
    if (act === 'brain-start') {
      const b = e.brain ||= { lvl: 0, bank: 0, active: false, q: null };
      if (b.active) return ok(res, k, u);
      const q = brainQuestion();
      if (!q) return fail(res, 'بنك الأسئلة غير متوفر');
      b.active = true; b.q = q;
      return ok(res, k, u);
    }
    if (act === 'brain-answer') {
      const b = e.brain ||= { lvl: 0, bank: 0, active: false, q: null };
      if (!b.active || !b.q) return fail(res, 'ما في سؤال شغال، ابدأ من جديد');
      const i = Math.trunc(+body.i);
      if (i === b.q.a) {
        b.lvl++; b.bank += 40 * b.lvl;
        e.brainBest = Math.max(e.brainBest || 0, b.lvl);
        bump(u, 'brainRight');
        const q = brainQuestion();
        b.q = q;
        return ok(res, k, u, { result: 'right', lvl: b.lvl, bank: b.bank });
      }
      const lost = b.bank || 0;
      b.bank = 0; b.lvl = 0; b.active = false; b.q = null;
      return ok(res, k, u, { result: 'wrong', lost });
    }
    if (act === 'brain-cashout') {
      const b = e.brain ||= { lvl: 0, bank: 0, active: false, q: null };
      const amount = b.bank || 0;
      if (!amount) return fail(res, 'ما عندك أرباح تتسحب');
      b.bank = 0; b.lvl = 0; b.active = false; b.q = null;
      addCoins(k, amount, '🧠 سحبت أرباح سلم الأسئلة +' + amount + ' قطعة');
      return ok(res, k, u, { got: amount });
    }
    return fail(res, 'غير موجود', 404);
  }
  return { route };
};
