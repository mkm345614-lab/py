// 🏰 واجهة إمبراطورية سوالف: مهام، إنجازات، عشيرة، حيوان، بنك، كبسولات، ألعاب وقائمة أغاني.
// ملف مستقل: احذفه وبتختفي الإمبراطورية من الواجهة وباقي التطبيق بيضل شغال.
(() => {
  const css = document.createElement('style');
  css.textContent = `
    #empireBox { width: min(680px, 96vw); max-height: 88vh; text-align: right; }
    #empireBox .empTabs { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
    #empireBox .empTabs button { flex: 1 1 auto; }
    #empireBox .empTabs button.on { background: #7f56d9; }
    #empireBody { overflow-y: auto; max-height: 62vh; padding-inline-end: 4px; }
    .empCard { background: #283446; border: 1px solid #344054; border-radius: 14px; padding: 10px 12px; margin: 8px 0; }
    body.light .empCard { background: #eaecf0; }
    .empGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 8px; }
    .empGrid .empCard { margin: 0; }
    .empBar { height: 8px; border-radius: 99px; background: #0007; overflow: hidden; margin: 6px 0; }
    .empBar i { display: block; height: 100%; background: linear-gradient(90deg,#7f56d9,#f0abfc); }
    .empRow { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin: 6px 0; }
    .empRow input { flex: 1 1 120px; min-width: 0; }
    .empBig { font-size: 54px; text-align: center; }
    .empPetGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 8px; }
    .empPetGrid button.sel { outline: 3px solid #a78bfa; }
    .empOpts { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
    .empOpts button { font-size: 30px; padding: 6px 12px; border-radius: 14px; }
    #empReacts { position: fixed; inset: auto 0 0 0; height: 45vh; pointer-events: none; z-index: 8; overflow: hidden; }
    #empReacts span { position: absolute; bottom: -10px; font-size: 34px; animation: empFloat 3.2s ease-out forwards; text-shadow: 0 2px 8px #0008; }
    @keyframes empFloat { 0% { transform: translateY(0) scale(.7); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(-38vh) scale(1.25) rotate(14deg); opacity: 0; } }
    .pbg-midnight { background: linear-gradient(120deg,#0f172a,#312e81,#1e1b4b) !important; }
    .pbg-sunset { background: linear-gradient(120deg,#7c2d12,#ec4899,#f59e0b) !important; }
    .pbg-ocean { background: linear-gradient(120deg,#082f49,#0891b2,#2dd4bf) !important; }
    .pbg-forest { background: linear-gradient(120deg,#052e16,#166534,#84cc16) !important; }
    .pbg-royal { background: linear-gradient(120deg,#581c87,#9333ea,#d946ef) !important; }
    .pbg-candy { background: linear-gradient(120deg,#f9a8d4,#fde68a,#a5b4fc) !important; }
    .pbg-gold { background: linear-gradient(120deg,#451a03,#b45309,#fbbf24) !important; }
    .pbg-galaxy { background: radial-gradient(circle at 30% 30%,#312e81,#0f172a 70%) !important; }
    .pbg-sakura { background: linear-gradient(120deg,#831843,#f472b6,#fecdd3) !important; }
    .pbg-fire { background: linear-gradient(120deg,#450a0a,#dc2626,#f97316) !important; }
    .pbg-ice { background: linear-gradient(120deg,#082f49,#38bdf8,#e0f2fe) !important; }
    .pbg-mono { background: linear-gradient(120deg,#000,#525252,#a3a3a3) !important; background-size: 180% 180%; }
    .empHang { font-size: 26px; letter-spacing: 6px; text-align: center; font-weight: 800; margin: 8px 0; overflow-wrap: anywhere; }
    .empQ { background: #1e293b; border-radius: 12px; padding: 10px; margin: 8px 0; font-weight: 700; }
    body.light .empCard .empQ { background: #fff; }
    .empOpt { display: block; width: 100%; text-align: right; margin: 6px 0; }
  `;
  document.head.append(css);

  const box = document.createElement('dialog');
  box.id = 'empireBox';
  document.body.append(box);
  const head = document.createElement('div');
  head.className = 'row';
  el('h3', '🏰 إمبراطورية سوالف', head);
  const closeBtn = el('button', '✖', head, 'alt fit'); closeBtn.type = 'button';
  closeBtn.onclick = () => box.close();
  box.append(head);
  const tabsEl = el('div', '', box, 'empTabs');
  const bodyEl = el('div', '', box);
  bodyEl.id = 'empireBody';
  box.append(bodyEl);
  const TABS = [['quests', '📋 مهام'], ['ach', '🏆 إنجازات'], ['clan', '🏰 عشيرة'], ['pet', '🐾 حيوان'], ['games', '🎮 ألعاب'], ['market', '🛒 بنك وسوق']];
  let tab = 'quests', S = null, selPet = 'cat';
  const tabBtns = {};
  for (const [id, label] of TABS) {
    const b = el('button', label, tabsEl, 'alt'); b.type = 'button';
    b.onclick = () => { tab = id; render(); };
    tabBtns[id] = b;
  }
  const reactsBox = el('div', '', document.body); reactsBox.id = 'empReacts';

  const btn = (label, parent, fn, cls = 'alt') => { const b = el('button', label, parent, cls); b.type = 'button'; b.onclick = fn; return b; };
  const card = parent => el('div', '', parent, 'empCard');
  const bar = (parent, pct) => { const w = el('div', '', parent, 'empBar'); el('i', '', w).style.width = Math.min(100, Math.max(0, pct)) + '%'; };
  async function callEmp(path, body = {}) {
    try {
      const r = await api('/api/empire/' + path, body);
      if (r.state) S = r.state;
      render();
      return r;
    } catch (e) { toast(e.message); }
  }
  async function load() {
    try { const r = await api('/api/empire/state', {}); S = r.state; render(); } catch (e) { toast(e.message); }
  }
  function pbar(parent, label, val, max = 100) {
    el('div', label + ': ' + Math.round(val) + '/' + max, parent);
    bar(parent, 100 * val / max);
  }

  function renderQuests() {
    const c = card(bodyEl);
    el('b', '🔥 سلسلة الدخول: يوم ' + S.streak.count, c);
    el('div', 'كل يوم تدخل تزيد السلسلة والمكافأة. بكرا أحلى!', c);
    btn(S.streak.claimedToday ? '✅ أخذت اليوم' : '🎁 خذ مكافأة اليوم', c, async () => { const r = await callEmp('streak-claim'); if (r?.got) toast('🔥 +' + r.got + ' قطعة!'); }).disabled = S.streak.claimedToday;
    el('h4', '📋 مهام اليوم', bodyEl);
    for (const q of S.quests) {
      const qc = card(bodyEl);
      el('b', q.icon + ' ' + q.name + ' — ' + q.reward + ' 🪙', qc);
      el('div', q.desc, qc);
      bar(qc, 100 * q.progress / q.target);
      el('small', q.progress + '/' + q.target, qc);
      const b = btn(q.claimed ? '✅ تم' : q.done ? '🎁 استلم' : 'لسا...', qc, async () => { const r = await callEmp('quest-claim', { id: q.id }); if (r?.got) toast('📋 +' + r.got + ' قطعة'); });
      b.disabled = !q.done || q.claimed;
    }
    const lc = card(bodyEl);
    el('b', '🏅 المتصدرين', lc);
    el('div', '🪙 أغنى: ' + S.leaders.coins.map(p => p.name).join('، '), lc);
    el('div', '⏳ أطول حضور: ' + S.leaders.presence.map(p => p.name).join('، '), lc);
    el('div', '⭐ أعلى مستوى: ' + S.leaders.xp.map(p => p.name).join('، '), lc);
  }

  function renderAch() {
    el('p', '🏅 ألقابك: ' + (S.titlesOwned.length ? S.titlesOwned.join(' • ') : 'لسا ما عندك ألقاب — خلّص إنجازات وافتحها'), bodyEl);
    const grid = el('div', '', bodyEl, 'empGrid');
    for (const a of S.ach) {
      const c = card(grid);
      el('b', a.icon + ' ' + a.name, c);
      el('div', a.desc, c);
      bar(c, 100 * a.progress / a.target);
      el('small', a.progress + '/' + a.target + ' • جائزة ' + a.reward + ' 🪙' + (a.title ? ' • لقب: ' + a.title : '') + (a.bg ? ' • خلفية بروفايل 🎨' : ''), c);
      const b = btn(a.claimed ? '✅ تم الاستلام' : a.done ? '🎁 استلم الجائزة' : 'لسا...', c, async () => { const r = await callEmp('ach-claim', { id: a.id }); if (r?.got) toast(a.icon + ' +' + r.got + ' قطعة'); });
      b.disabled = !a.done || a.claimed;
    }
    el('h4', '🏅 ألقابك (اضغط عشان تلبس لقبك)', bodyEl);
    const tc = card(bodyEl);
    btn('بدون لقب', tc, () => callEmp('title-equip', { title: '' }), S.title ? 'alt' : '');
    for (const t of S.titlesOwned) btn('🏅 ' + t, tc, () => callEmp('title-equip', { title: t }), S.title === t ? '' : 'alt');
    el('h4', '🎨 خلفيات بروفايلك', bodyEl);
    const bc = card(bodyEl);
    btn('بدون خلفية', bc, () => callEmp('pbg-equip', { bg: '' }), S.pbg ? 'alt' : '');
    for (const b of S.bgs) {
      if (!S.bgsOwned.includes(b.id)) continue;
      btn('🎨 ' + b.name, bc, () => callEmp('pbg-equip', { bg: b.id }), S.pbg === b.id ? '' : 'alt');
    }
  }

  function renderClan() {
    if (!S.clan) {
      const c = card(bodyEl);
      el('b', '🏰 سوّي عشيرتك (5,000 قطعة)', c);
      const nameIn = el('input', '', c); nameIn.placeholder = 'اسم العشيرة'; nameIn.maxLength = 24;
      const tagIn = el('input', '', c); tagIn.placeholder = 'الوسم (2-5 أحرف، مثال: SWA)'; tagIn.maxLength = 5;
      btn('🚀 إنشاء العشيرة', c, async () => { await callEmp('clan-create', { name: nameIn.value.trim(), tag: tagIn.value.trim() }); toast('🏰 صارت عندك عشيرة!'); });
      el('h4', 'عشائر موجودة', bodyEl);
      if (!S.clans.length) el('p', 'لسا ما في عشائر... كون أول واحد!', bodyEl);
      for (const cl of S.clans) {
        const cc = card(bodyEl);
        el('b', '🏰 [' + cl.tag + '] ' + cl.name, cc);
        el('div', (cl.desc || 'بدون وصف') + ' • أعضاء: ' + cl.members + ' • نقاط: ' + cl.points + ' • صاحبها: ' + cl.ownerName, cc);
        btn('انضم', cc, async () => { await callEmp('clan-join', { id: cl.id }); toast('🏰 انضميت لعشيرة [' + cl.tag + ']'); });
      }
      return;
    }
    const cl = S.clan;
    const c = card(bodyEl);
    el('h4', '🏰 [' + cl.tag + '] ' + cl.name, c);
    el('div', cl.desc || 'بدون وصف', c);
    el('div', 'نقاط العشيرة: ' + (cl.points || 0) + ' • دورك: ' + cl.myRole, c);
    const canLead = cl.myRole === 'owner' || cl.myRole === 'elder';
    if (canLead) {
      const din = el('input', '', c); din.placeholder = 'وصف العشيرة...'; din.maxLength = 120; din.value = cl.desc || '';
      btn('💾 حفظ الوصف', c, () => callEmp('clan-desc', { text: din.value }));
    }
    const row = el('div', '', c, 'empRow');
    const amt = el('input', '', row); amt.type = 'number'; amt.placeholder = 'مبلغ التبرع'; amt.min = 10;
    btn('🎁 تبرع (نقاط ×1 لكل 10)', row, () => callEmp('clan-donate', { amount: +amt.value || 0 }));
    btn('🚪 اطلع من العشيرة', c, async () => { if (confirm('تطلع من العشيرة؟')) await callEmp('clan-leave'); }, 'danger');
    el('h4', 'الأعضاء (' + cl.members.length + ')', bodyEl);
    for (const m of cl.members) {
      const mc = card(bodyEl);
      el('b', (m.role === 'owner' ? '👑 ' : m.role === 'elder' ? '⭐ ' : '') + m.name, mc);
      el('small', 'مستوى ' + m.lv + ' • ' + m.role, mc);
      if (canLead && m.id !== me?.id && m.role !== 'owner') {
        btn('🦶 طرد', mc, () => callEmp('clan-kick', { target: m.id }));
        if (cl.myRole === 'owner') btn(m.role === 'elder' ? '⬇️ نزّل من الكبار' : '⭐ رقّي لكبير', mc, () => callEmp('clan-promote', { target: m.id }));
      }
    }
  }

  function renderPet() {
    if (!S.pet) {
      el('p', '🐾 اختر حيوانك الأليف وسمّيه — بعيش معك وبجوع وبنام وبلعب!', bodyEl);
      const grid = el('div', '', bodyEl, 'empPetGrid');
      for (const p of S.pets) {
        btn(p.icon + ' ' + p.name, grid, () => { selPet = p.id; render(); }, p.id === selPet ? '' : 'alt');
      }
      const c = card(bodyEl);
      const sp = S.pets.find(x => x.id === selPet);
      el('div', 'اخترت: ' + (sp ? sp.icon + ' ' + sp.name + ' — ' + sp.desc : ''), c);
      const nameIn = el('input', '', c); nameIn.placeholder = 'اسم حيوانك'; nameIn.maxLength = 16;
      btn('🐾 تبنّى!', c, async () => { await callEmp('pet-adopt', { species: selPet, name: nameIn.value.trim() }); toast('🐾 مبروك حيوانك الجديد!'); });
      return;
    }
    const p = S.pet, info = p.speciesInfo;
    const c = card(bodyEl);
    el('div', (info?.icon || '🐾') + ' ' + p.name + ' — مستوى ' + p.lv + ' ' + p.mood, c, 'empBig').style.fontSize = '26px';
    el('div', info?.desc || '', c);
    pbar(c, '🍽️ الشبع', p.hunger);
    pbar(c, '😄 المزاج', p.happy);
    pbar(c, '⚡ الطاقة', p.energy);
    pbar(c, '⭐ الخبرة', p.xp, p.lv * 20);
    const row = el('div', '', c, 'empRow');
    btn('🍞 أطعمه (20)', row, () => callEmp('pet-action', { act: 'feed' }));
    btn('🍰 أطعمه فاخر (100)', row, () => callEmp('pet-action', { act: 'feed', premium: true }));
    btn('🎾 العب معه', row, () => callEmp('pet-action', { act: 'play' }));
    btn('😴 خلّيه ينام', row, () => callEmp('pet-action', { act: 'sleep' }));
    const rn = el('input', '', c); rn.placeholder = 'اسم جديد'; rn.maxLength = 16; rn.value = p.name;
    btn('✏️ غيّر اسمه', c, () => callEmp('pet-action', { act: 'rename', name: rn.value.trim() }));
  }

  function renderGames() {
    // تخمين الرقم
    let c = card(bodyEl);
    el('b', '🔢 خمّني الرقم (1-100)', c);
    if (S.guess) {
      el('div', 'المحاولات الباقية: ' + S.guess.attempts + ' • الرهان: ' + S.guess.wager, c);
      const row = el('div', '', c, 'empRow');
      const nIn = el('input', '', row); nIn.type = 'number'; nIn.placeholder = 'رقمك؟'; nIn.min = 1; nIn.max = 100;
      btn('خمّن', row, async () => {
        const r = await callEmp('guess-num', { n: +nIn.value || 0 });
        if (r?.result === 'win') toast('🎯 فزت! +' + r.win + ' قطعة');
        else if (r?.result === 'lose') toast('💸 خسرت... كان ' + r.secret);
        else if (r) toast(r.result === 'bigger' ? '⬆️ أكبر من هيك' : '⬇️ أصغر من هيك');
      });
    } else {
      const row = el('div', '', c, 'empRow');
      const wIn = el('input', '', row); wIn.type = 'number'; wIn.placeholder = 'الرهان (50-1000)'; wIn.min = 50;
      btn('🎲 ابدأ', row, () => callEmp('guess-start', { wager: +wIn.value || 0 }));
    }
    // سلم الأسئلة
    c = card(bodyEl);
    el('b', '🧠 سلم الأسئلة', c);
    el('div', 'المستوى ' + S.brain.lvl + ' • أرباحك المعلقة: ' + S.brain.bank + ' 🪙 • أفضل مستوى: ' + S.brain.best, c);
    if (S.brain.q) {
      const q = el('div', '❓ ' + S.brain.q.q, c, 'empQ');
      S.brain.q.opts.forEach((o, i) => btn(o, c, async () => {
        const r = await callEmp('brain-answer', { i });
        if (r?.result === 'right') toast('✅ صح! المستوى ' + r.lvl);
        else if (r?.result === 'wrong') toast('❌ غلط! خسرت أرباح معلقة ' + r.lost);
      }, 'empOpt'));
    } else btn('🚀 ابدأ السلم', c, () => callEmp('brain-start'));
    if (S.brain.bank) btn('💰 اسحب الأرباح (' + S.brain.bank + ')', c, async () => { const r = await callEmp('brain-cashout'); if (r?.got) toast('🧠 +' + r.got + ' قطعة'); });
    // مبارزات
    el('h4', '⚔️ مبارزات حجر ورقة مقص (بنفس الغرفة)', bodyEl);
    c = card(bodyEl);
    const row2 = el('div', '', c, 'empRow');
    const foe = el('input', '', row2); foe.placeholder = 'اسم الهدف (نفس الغرفة)';
    const w2 = el('input', '', row2); w2.type = 'number'; w2.placeholder = 'الرهان'; w2.min = 50;
    btn('⚔️ تحدّاه', row2, () => callEmp('rps-challenge', { name: foe.value.trim(), wager: +w2.value || 0 }));
    const moveBtns = (d, parent) => {
      for (const [mv, label] of [['rock', '🪨 حجر'], ['paper', '📄 ورقة'], ['scissors', '✂️ مقص']])
        btn(label, parent, () => callEmp('rps-move', { id: d.id, move: mv }));
    };
    if (!S.duels.length) el('p', 'ما في مبارزات شغالة إلك.', bodyEl);
    for (const d of S.duels) {
      const dc = card(bodyEl);
      el('b', '⚔️ ضد ' + (d.iAm === 'a' ? d.bName : d.aName) + ' — ' + d.wager + ' 🪙 (' + d.state + ')', dc);
      if (d.state === 'open' && d.iAm === 'b') {
        btn('✅ اقبل', dc, () => callEmp('rps-accept', { id: d.id }));
        btn('❌ ارفض', dc, () => callEmp('rps-decline', { id: d.id }));
      }
      if (d.state === 'open' && d.iAm === 'a') btn('إلغاء التحدي', dc, () => callEmp('rps-cancel', { id: d.id }));
      if (d.state === 'accepted') {
        el('div', d.moved ? 'اخترت حركتك... مستني الخصم' : 'اختر حركتك:', dc);
        if (!d.moved) moveBtns(d, dc);
      }
    }
    // لعبة الحروف
    el('h4', '🔤 لعبة الحروف (بالغرفة)', bodyEl);
    c = card(bodyEl);
    if (S.hangman) {
      const h = S.hangman;
      el('div', 'التصنيف: ' + h.cat + ' • أخطاء: ' + h.mistakes + '/' + h.max + ' • بداها ' + h.byName, c);
      el('div', h.masked, c, 'empHang');
      el('small', 'الحروف المجربة: ' + (h.guessed.join(' ') || '—'), c);
      const row3 = el('div', '', c, 'empRow');
      const ch = el('input', '', row3); ch.maxLength = 1; ch.placeholder = 'حرف؟';
      btn('خمّن', row3, async () => { const r = await callEmp('hang-guess', { ch: ch.value.trim() }); if (r?.result === 'win') toast('🔤 فكيتها! +100'); else if (r?.result === 'lose') toast('💀 الكلمة كانت: ' + r.word); });
    } else {
      el('div', room ? 'اختر تصنيف وابدأ اللعبة لكل الغرفة:' : 'ادخل غرفة أول عشان تلعب مع الكل.', c);
      const row4 = el('div', '', c, 'empRow');
      for (const cat of S.hangCats) btn(cat, row4, () => callEmp('hang-start', { cat }));
    }
    // تفاعلات ورفع يد
    c = card(bodyEl);
    el('b', '😍 تفاعلات حية + رفع اليد', c);
    const orow = el('div', '', c, 'empOpts');
    for (const em of S.reacts) btn(em, orow, () => callEmp('react', { emoji: em }));
    btn('✋ ارفع/نزّل يدك', c, () => callEmp('hand', { on: !(mine?.hand) }));
    // قائمة أغاني
    el('h4', '🎵 قائمة الأغاني', bodyEl);
    c = card(bodyEl);
    const q1 = el('input', '', c); q1.placeholder = 'رابط يوتيوب أو معرف الفيديو';
    const q2 = el('input', '', c); q2.placeholder = 'اسم الأغنية (اختياري)';
    btn('➕ ضيف للقائمة', c, () => callEmp('music-add', { id: q1.value.trim(), title: q2.value.trim() }));
    if (S.musicQ.length) {
      el('div', 'بالقائمة: ' + S.musicQ.map((s, i) => (i + 1) + '. ' + s.title).join(' • '), c);
      btn('⏭️ شغّل اللي بعده', c, () => callEmp('music-next'));
      btn('🧹 فضّي القائمة', c, () => callEmp('music-clear'));
    }
  }

  function renderMarket() {
    let c = card(bodyEl);
    el('b', '🏦 البنك', c);
    el('div', 'رصيد البنك: ' + S.bank + ' 🪙 (فائدة 1% باليوم)', c);
    const row = el('div', '', c, 'empRow');
    const amt = el('input', '', row); amt.type = 'number'; amt.placeholder = 'المبلغ'; amt.min = 1;
    btn('⬆️ اودع', row, () => callEmp('bank-deposit', { amount: +amt.value || 0 }));
    btn('⬇️ اسحب', row, () => callEmp('bank-withdraw', { amount: +amt.value || 0 }));
    btn('💹 خذ الفوائد', c, async () => { const r = await callEmp('bank-interest'); if (r?.got) toast('💹 +' + r.got + ' فائدة'); });
    c = card(bodyEl);
    el('b', '🎁 اهدي عملات (عمولة 5%)', c);
    const row2 = el('div', '', c, 'empRow');
    const nm = el('input', '', row2); nm.placeholder = 'اسم المستلم بالضبط';
    const am2 = el('input', '', row2); am2.type = 'number'; am2.placeholder = 'المبلغ'; am2.min = 10; am2.max = 5000;
    btn('🎁 اهدي', row2, async () => { const r = await callEmp('gift-coins', { name: nm.value.trim(), amount: +am2.value || 0 }); if (r?.sent) toast('🎁 وصل ' + r.sent + ' قطعة'); });
    el('h4', '💊 كبسولات التأثيرات', bodyEl);
    const grid = el('div', '', bodyEl, 'empGrid');
    for (const [tid, t] of Object.entries(S.capsules)) {
      const cc = card(grid);
      el('b', t.icon + ' ' + t.name, cc);
      el('div', 'السعر: ' + t.cost + ' 🪙 • تأثير عشوائي أو ' + t.shards + ' شظية', cc);
      btn('🎁 افتحها', cc, async () => {
        const r = await callEmp('capsule-open', { tier: tid });
        if (r?.drop) toast(r.drop.isNew ? '✨ حصلت على تأثير: ' + r.drop.name : '🔹 حصلت على ' + r.drop.name);
      });
    }
    c = card(bodyEl);
    el('b', '🔨 صانع التأثيرات — شظايا: ' + S.shards + ' (الصنع بـ ' + S.craftCost + ')', c);
    const sel = el('select', '', c);
    el('option', 'اختر تأثير تصنعه...', sel).value = '';
    for (const f of S.craftables) { const o = el('option', f.name + ' (' + f.price + ' 🪙)', sel); o.value = f.id; }
    btn('🔨 اصنع التأثير', c, () => callEmp('craft', { fx: sel.value }));
  }

  function render() {
    for (const [id, b] of Object.entries(tabBtns)) b.classList.toggle('on', id === tab);
    bodyEl.replaceChildren();
    if (!S) { el('p', 'عم نحمّل الإمبراطورية...', bodyEl); return; }
    document.querySelectorAll('#empireBox .fx-badge').forEach(n => window.dropFx?.(n));
    if (tab === 'quests') renderQuests();
    else if (tab === 'ach') renderAch();
    else if (tab === 'clan') renderClan();
    else if (tab === 'pet') renderPet();
    else if (tab === 'games') renderGames();
    else renderMarket();
  }

  // زر الإمبراطورية بالهيدر
  const gear = $('gear');
  const empBtn = el('button', '', gear.parentElement, 'alt');
  empBtn.id = 'empireBtn'; empBtn.title = 'إمبراطورية سوالف 🏰'; empBtn.textContent = '🏰';
  gear.parentElement.insertBefore(empBtn, gear);
  empBtn.onclick = async () => {
    await load();
    if (!box.open) box.showModal();
    if (S?.notices?.length) { S.notices.forEach(n => toast(n.text)); api('/api/empire/notices-read', {}).then(r => { if (r.state) S = r.state; }).catch(() => {}); }
  };

  window.plugins ||= {};
  const on = (type, fn) => { const old = window.plugins[type]; window.plugins[type] = m => { old?.(m); fn(m); }; };
  on('empire-react', m => {
    const s = el('span', m.emoji, reactsBox);
    s.style.left = (5 + Math.random() * 85) + '%';
    setTimeout(() => s.remove(), 3400);
  });
  on('empire-hangman', () => { if (box.open) load(); });
  on('empire-duel', () => { if (box.open) { tab = 'games'; load(); } else toast('⚔️ عندك تحديث بمبارزاتك — افتح الإمبراطورية 🏰'); });
  on('empire-notice', m => { if (!box.open) toast(m.text); });
})();
