// 👥 الميزات الاجتماعية: أصدقاء، رسائل خاصة، بروفايل وشارات، حظر، بلاغات، خصوصية، وإعدادات إضافية.
// الملف كله لحاله. إذا ما عجبك احذفه، وباقي التطبيق بيضل شغال.
const crypto = require('crypto');

const TITLES = [[20, 'أسطورة'], [10, 'محترف'], [5, 'نشيط'], [1, 'جديد']];
const titleOf = lv => TITLES.find(([n]) => lv >= n)[1];
const MODES = ['all', 'friends', 'none'];

// ---------- جزء المتصفح ----------
function client() {
  const css = document.createElement('style');
  css.textContent = `
    body.hasnav main { padding-bottom: 96px; }
    #nav { position: fixed; bottom: 0; left: 0; right: 0; z-index: 7; display: flex; justify-content: center; gap: 6px; padding: 8px 10px calc(8px + env(safe-area-inset-bottom)); background: rgba(12, 17, 29, .94); backdrop-filter: blur(10px); border-top: 1px solid #344054; }
    #nav button { flex: 1; max-width: 130px; background: none; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 4px; position: relative; font-size: 20px; border-radius: 14px; }
    #nav button small { font-size: 11px; color: #cbd5e1; }
    #nav button.on { background: #7f56d944; }
    .dot { position: absolute; top: 0; inset-inline-end: 16px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 9px; background: #ef4444; color: #fff; font-size: 11px; display: grid; place-items: center; }
    body.light #nav { background: rgba(255, 255, 255, .95); border-color: #d0d5dd; }
    body.light #nav button small { color: #344054; }
    .fav { width: 42px; height: 42px; border-radius: 50%; background: #53389e; display: grid; place-items: center; overflow: hidden; flex: none; color: #fff; font-weight: 700; }
    .fav img { width: 100%; height: 100%; object-fit: cover; }
    .frow { display: flex; align-items: center; gap: 10px; padding: 10px; margin: 8px 0; border-radius: 14px; background: #283446; flex-wrap: wrap; }
    .frow .who { flex: 1 1 130px; min-width: 0; overflow-wrap: anywhere; }
    .frow .who small { display: block; color: #98a2b3; }
    .frow button { padding: 8px 10px; position: relative; }
    body.light .frow { background: #eaecf0; }
    #social-dm, #profile, #social-modal { width: min(430px, 94vw); text-align: right; }
    #social-modal .modal-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 12px; }
    #social-modal input { width: 100%; margin-top: 8px; }
    #dmLog { height: 42vh; }
    #profile .big { width: 96px; height: 96px; margin: 6px auto 10px; font-size: 40px; }
    #profile .big img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
    #profile .pf-banner { height: 86px; border-radius: 16px; margin-bottom: 8px; background: linear-gradient(120deg,#312e81,#7c3aed,#ec4899); background-size: 180% 180%; animation: shine 5s ease infinite; }
    #profile .pf-fxgrid { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 8px; }
    #profile .pf-fxgrid .chip { cursor: default; }
    #profile .pf-fxgrid .chip.selfx { cursor: pointer; border-style: dashed; }
    #profile .pf-stats { font-weight: 700; margin: 4px 0; }
    #profile .center { text-align: center; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 8px 0; }
    .chips span { background: #7f56d933; border: 1px solid #7f56d9; border-radius: 999px; padding: 3px 10px; font-size: 13px; }
    .xpbar { height: 8px; background: #0006; border-radius: 9px; overflow: hidden; margin: 6px 0; }
    .xpbar i { display: block; height: 100%; background: linear-gradient(90deg, #7f56d9, #f0abfc); }
    .pbtns { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-top: 10px; }
    #settings .block { margin: 6px 0; display: flex; gap: 6px; align-items: center; justify-content: space-between; }
    #settings .meter { height: 10px; background: #0006; border-radius: 9px; overflow: hidden; margin: 6px 0; }
    #settings .meter i { display: block; height: 100%; width: 0; background: #32d583; transition: width .08s; }
    #settings button.danger { background: #d92d20; width: 100%; margin-top: 6px; }`;
  document.head.append(css);

  window.plugins ||= {};
  const on = (type, fn) => { const old = window.plugins[type]; window.plugins[type] = m => { old?.(m); fn(m); }; };
  let S = { friends: [], requests: [], blocked: [], privacy: { calls: 'all', dm: 'all' }, bio: '', lv: 1, xp: 0, xpNext: 25, title: '', pfx: '', showOnline: true, boosts: 0, presence: 0, coins: 0, ownedFx: [] };
  let view = '', tab = 'rooms', dmPeer = null;

  // ----- أدوات صغيرة -----
  const ava = (u, parent) => {
    const w = el('div', '', parent, 'fav');
    if (u.av) el('img', '', w).src = avatarUrl(u.id, u.av);
    else w.textContent = (u.name || '؟')[0];
    return w;
  };
  const call = async (path, body) => { try { return await api('/api/social/' + path, body || {}); } catch (e) { toast(e.message); } };
  const callCore = async (path, body) => { try { return await api(path, body || {}); } catch (e) { toast(e.message); } };
  const mini = (label, parent, fn, cls = 'alt') => { const b = el('button', label, parent, cls); b.type = 'button'; b.onclick = fn; return b; };

  // ----- نافذة تأكيد / إدخال مخصصة بدل confirm و prompt -----
  const modalBox = document.createElement('dialog');
  modalBox.id = 'social-modal';
  document.body.append(modalBox);
  modalBox.onclick = e => { if (e.target === modalBox) modalBox.close(); };

  function askModal({ title, message, inputPlaceholder = '', inputType = 'text', maxLength = 200, confirmText = 'تأكيد', danger = false }) {
    return new Promise(resolve => {
      modalBox.replaceChildren();
      if (title) el('h3', title, modalBox);
      if (message) el('p', message, modalBox);
      let inp = null;
      if (inputPlaceholder) {
        inp = el('input', '', modalBox);
        inp.type = inputType;
        inp.placeholder = inputPlaceholder;
        inp.maxLength = maxLength;
      }
      const actions = el('div', '', modalBox, 'modal-actions');
      const finish = val => { modalBox.onclose = null; if (modalBox.open) modalBox.close(); resolve(val); };
      mini('إلغاء', actions, () => finish(null));
      const okBtn = mini(confirmText, actions, () => finish(inp ? inp.value : true), danger ? 'danger' : '');
      if (danger) okBtn.style.width = 'auto';
      modalBox.onclose = () => resolve(null);
      if (inp) {
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); finish(inp.value); } };
      }
      modalBox.showModal();
      if (inp) inp.focus();
    });
  }

  // ----- شريط التنقل -----
  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.hidden = true;
  const navBtns = {};
  for (const [id, icon, label] of [['rooms', '🏠', 'الغرف'], ['friends', '👥', 'الأصدقاء'], ['shop', '🛒', 'المتجر'], ['set', '⚙️', 'الإعدادات']]) {
    const b = el('button', icon, nav);
    b.type = 'button';
    el('small', label, b);
    b.onclick = () => {
      if (id === 'shop') return $('shopBtn').click();
      if (id === 'set') return $('gear').click();
      tab = id;
      sync();
    };
    navBtns[id] = b;
  }
  document.body.append(nav);
  const fr = document.createElement('section');
  fr.id = 'friends';
  fr.className = 'card';
  fr.hidden = true;
  $('lobby').after(fr);

  function sync() {
    const lobby = view === 'lobby';
    nav.hidden = !lobby;
    document.body.classList.toggle('hasnav', lobby);
    $('lobby').hidden = !(lobby && tab === 'rooms');
    fr.hidden = !(lobby && tab === 'friends');
    for (const id of ['rooms', 'friends']) navBtns[id].classList.toggle('on', tab === id);
    navBtns.friends.querySelector('.dot')?.remove();
    const n = S.requests.length + S.friends.reduce((s, f) => s + f.unread, 0);
    if (n) el('span', n > 99 ? '99+' : String(n), navBtns.friends, 'dot');
    if (!fr.hidden) renderFriends();
  }
  window.onView = v => { view = v; if (v !== 'lobby') tab = 'rooms'; sync(); };

  // ----- قائمة الأصدقاء -----
  function renderFriends() {
    fr.querySelectorAll('.fx-badge').forEach(dropFx);
    fr.replaceChildren();
    el('h3', '👥 الأصدقاء', fr);
    const add = el('form', '', fr, 'row');
    const inp = el('input', '', add);
    inp.placeholder = 'اكتب اسم صديقك بالضبط...';
    inp.maxLength = 20;
    el('button', '➕ أضف', add, 'fit');
    add.onsubmit = async e => {
      e.preventDefault();
      if (!inp.value.trim()) return;
      if (await call('friend-add', { name: inp.value.trim() })) { inp.value = ''; toast('✅ تم'); }
    };
    if (S.requests.length) {
      el('h4', '📩 طلبات صداقة', fr);
      for (const r of S.requests) {
        const row = el('div', '', fr, 'frow');
        ava(r, row);
        el('div', r.name, row, 'who');
        mini('✅ قبول', row, async () => { if (await call('friend-accept', { id: r.id })) toast('✅ صرتوا أصدقاء'); }, '');
        mini('✖', row, async () => { if (await call('friend-decline', { id: r.id })) toast('تم رفض الطلب'); });
      }
    }
    el('h4', '🟢 أصدقائي (' + S.friends.length + ')', fr);
    if (!S.friends.length) el('p', 'لسا ما عندك أصدقاء. اضغط على اسم أي حدا بالغرفة وأضفه 👆', fr);
    const list = [...S.friends].sort((a, b) => b.online - a.online || a.name.localeCompare(b.name, 'ar'));
    list.forEach((f, i) => {
      const row = el('div', '', fr, 'frow');
      ava(f, row);
      const who = el('div', '', row, 'who');
      if (f.fx && i < 10) fxEl('span', f.name, who, f.fx); else el('span', f.name, who);
      el('small', (f.online ? (f.room ? '🟢 بغرفة ' + f.room : '🟢 متصل') : '⚪ مش متصل' + (f.lastSeen ? ' • آخر ظهور ' + new Date(f.lastSeen).toLocaleDateString('ar') : '')) + ' • مستوى ' + f.lv + (f.pfx && i < 6 ? ' • 🖼️' : '') + (f.mood ? ' ' + f.mood : '') + (f.dnd ? ' 🌙' : '') + (f.status ? ' • ' + f.status : ''), who);
      const dm = mini('💬', row, () => openDm(f.id, f.name), '');
      if (f.unread) el('span', String(f.unread), dm, 'dot');
      if (f.online && !off.calls) mini('📞', row, () => { unlockAudio(); act('/api/call', { target: f.id }); });
      if (f.room) mini('➡️', row, async () => {
        const password = f.locked ? await askModal({
          title: '🔒 غرفة مقفلة',
          message: 'أدخل كلمة سر الغرفة للانضمام:',
          inputPlaceholder: 'كلمة سر الغرفة...',
          inputType: 'password',
          confirmText: 'دخول'
        }) : '';
        if (password === null) return;
        unlockAudio();
        act('/api/join', { room: f.room, password });
      });
      mini('👤', row, () => openProfile(f.id));
    });
  }

  // ----- الرسائل الخاصة -----
  const dmBox = document.createElement('dialog');
  dmBox.id = 'social-dm';
  const dmHead = el('div', '', dmBox, 'row');
  const dmTitle = el('h3', '', dmHead);
  mini('✖', dmHead, () => dmBox.close()).classList.add('fit');
  const dmLog = el('div', '', dmBox, 'log');
  dmLog.id = 'dmLog';
  const dmErr = el('p', '', dmBox);
  dmErr.style.color = '#fda29b';
  el('small', '⚠️ ملاحظة خصوصية: المشرف بيقدر يشوف هالمحادثة للإشراف على إساءة الاستخدام', dmBox);
  const dmForm = el('form', '', dmBox, 'row');
  const dmInput = el('input', '', dmForm);
  dmInput.maxLength = 500;
  dmInput.placeholder = 'اكتب رسالة...';
  dmInput.autocomplete = 'off';
  el('button', 'إرسال', dmForm, 'fit');
  document.body.append(dmBox);
  const addDm = m => {
    const p = el('p', '', dmLog, m.f ? 'me' : '');
    el('span', m.t, p);
    el('small', new Date(m.at).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }), p, 'ts');
    dmLog.scrollTop = dmLog.scrollHeight;
  };
  async function openDm(id, name) {
    dmPeer = id;
    dmTitle.textContent = '💬 ' + name;
    dmErr.textContent = '';
    dmLog.replaceChildren();
    if (!dmBox.open) dmBox.showModal();
    const r = await call('dm-history', { id });
    if (r && dmPeer === id) r.messages.forEach(addDm);
  }
  dmForm.onsubmit = async e => {
    e.preventDefault();
    const text = dmInput.value.trim();
    if (!text || !dmPeer) return;
    dmInput.value = '';
    dmErr.textContent = '';
    try { await api('/api/social/dm', { id: dmPeer, text }); } catch (err) { dmErr.textContent = err.message; }
  };
  on('dm', m => {
    const peer = m.from === me?.id ? m.to : m.from;
    if (dmBox.open && dmPeer === peer) {
      addDm({ f: m.from === me.id ? 1 : 0, t: m.text, at: m.at });
      if (m.from !== me.id) api('/api/social/dm-read', { id: peer }).catch(() => {});
    } else if (m.from !== me?.id && prefs.notifyDm !== false) {
      toast('💬 ' + m.name + ': ' + m.text.slice(0, 60));
      chime(760, 0.12);
    }
  });

  // ----- البروفايل -----
  const pBox = document.createElement('dialog');
  pBox.id = 'profile';
  document.body.append(pBox);
  pBox.onclick = e => { if (e.target === pBox) pBox.close(); };
  async function openProfile(id) {
    const p = await call('profile', { id });
    if (!p) return;
    pBox.querySelectorAll('.fx-badge').forEach(dropFx);
    pBox.replaceChildren();
    const pfx = p.pfx || p.fx || '';
    el('div', '', pBox, 'pf-banner' + (p.pbg ? ' pbg-' + p.pbg : '') + (pfx ? ' fx-' + pfx : ''));
    const c = el('div', '', pBox, 'center');
    const wrap = el('div', '', c, avFxClass(pfx));
    const big = el('div', '', wrap, 'avatar big');
    if (p.av) el('img', '', big).src = avatarUrl(p.id, p.av); else big.textContent = (p.name || '؟')[0];
    const h = el('h3', '', c);
    fxEl('span', p.name, h, pfx);
    el('div', '⭐ مستوى ' + p.lv + ' — ' + p.title, c);
    const bar = el('div', '', c, 'xpbar');
    el('i', '', bar).style.width = Math.min(100, Math.round(100 * (p.xp - p.xpBase) / Math.max(1, p.xpNext - p.xpBase))) + '%';
    el('small', p.xp + ' / ' + p.xpNext + ' XP', c);
    el('p', p.bio || (p.self ? 'ما كتبت نبذة. بتقدر تكتبها من الإعدادات.' : 'ما كتب نبذة'), c);
    if (p.badges.length) { const chips = el('div', '', c, 'chips'); p.badges.forEach(b => el('span', b, chips)); }
    el('div', '🚀 بوست ×' + (p.boosts || 0) + ' • ⏳ حضور ' + (p.presenceDays || 0) + ' يوم • 🪙 ' + (p.coins || 0).toLocaleString('en') + (p.clanTag ? ' • 🏰 [' + p.clanTag + '] ' + p.clanName : ''), c, 'pf-stats');
    if (p.effects?.length) {
      el('h4', '✨ تأثيرات ' + p.name, c);
      const grid = el('div', '', c, 'pf-fxgrid');
      p.effects.forEach(e => {
        const chip = el('span', '', grid, 'chip' + (p.self ? ' selfx' : ''));
        fxEl('span', e.name, chip, e.id);
        if (p.self) { chip.title = 'فعّل كتأثير بروفايلك'; chip.onclick = async () => { if (await callCore('/api/profile-fx', { item: e.id })) { toast('🖼️ صار «' + e.name + '» تأثير بروفايلك'); openProfile(id); } }; }
      });
      if (p.self) el('small', 'اضغط أي تأثير من تأثيراتك عشان تخليه تأثير بروفايلك 🖼️', c);
    }
    el('small', (p.online ? '🟢 متصل' : '⚪ مش متصل' + (p.lastSeen ? ' • آخر ظهور ' + new Date(p.lastSeen).toLocaleString('ar') : '')) + (p.since ? ' • منضم من ' + new Date(p.since).toLocaleDateString('ar') : ''), c);
    const btns = el('div', '', c, 'pbtns');
    if (!p.self) {
      if (p.friend) mini('💔 إلغاء الصداقة', btns, async () => { await call('friend-remove', { id }); toast('تم إلغاء الصداقة'); pBox.close(); });
      else if (p.incoming) mini('✅ اقبل الطلب', btns, async () => { if (await call('friend-accept', { id })) { toast('✅ صرتوا أصدقاء'); openProfile(id); } }, '');
      else if (p.pending) el('small', '⏳ انبعت طلب صداقة', btns);
      else mini('👥 أضفه', btns, async () => { if (await call('friend-add', { id })) { toast('✅ انبعت الطلب'); openProfile(id); } }, '');
      mini('💬 رسالة', btns, () => { pBox.close(); openDm(id, p.name); });
      if (p.online && !off.calls) mini('📞 اتصل', btns, () => { pBox.close(); unlockAudio(); act('/api/call', { target: id }); });
      mini(p.blocked ? '🔓 فك الحظر' : '🚫 حظر', btns, async () => {
        if (!p.blocked) {
          const ok = await askModal({
            title: '🚫 تأكيد الحظر',
            message: 'تحظر ' + p.name + '؟ ما بتشوف رسائله وما بيقدر يراسلك أو يتصل فيك.',
            confirmText: 'حظر',
            danger: true
          });
          if (!ok) return;
        }
        await call(p.blocked ? 'unblock' : 'block', { id });
        toast(p.blocked ? 'تم فك الحظر' : 'تم الحظر');
        pBox.close();
      });
      mini('🚩 بلّغ', btns, () => { pBox.close(); window.socialReport(id, p.name, ''); });
    }
    mini('إغلاق', btns, () => pBox.close());
    if (!pBox.open) pBox.showModal();
  }
  window.openProfile = openProfile;
  window.socialReport = async (id, name, context) => {
    const reason = await askModal({
      title: '🚩 بلاغ عن ' + name,
      message: 'ليش بدك تبلّغ عنه؟ اكتب السبب بوضوح:',
      inputPlaceholder: 'سبب البلاغ...',
      maxLength: 200,
      confirmText: 'إرسال البلاغ',
      danger: true
    });
    if (!reason?.trim()) return;
    if (await call('report', { id, reason: reason.trim(), context })) toast('✅ انبعت البلاغ للمشرف');
  };

  // ----- إعدادات إضافية -----
  const set = $('settings');
  const sec = title => el('h4', title, set);
  const field = (label, parent = set) => el('label', label, parent);
  sec('🧾 البروفايل');
  const bio = el('input', '', set);
  bio.maxLength = 80;
  bio.placeholder = 'نبذة قصيرة عنك (80 حرف)';
  mini('حفظ النبذة', set, async () => { if (await call('bio', { text: bio.value })) toast('✅ انحفظت'); }, '');
  // 👁️ الحالة وتأثير البروفايل موجودان بقسم المظهر بالإعدادات الأساسية (index.html)
  sec('🔒 الخصوصية');
  const selects = {};
  for (const [key, label] of [['calls', 'مين بيقدر يتصل فيك'], ['dm', 'مين بيقدر يراسلك']]) {
    field(label);
    const s = selects[key] = el('select', '', set);
    for (const [v, t] of [['all', 'الكل'], ['friends', 'أصدقائي بس'], ['none', 'لا أحد']]) el('option', t, s).value = v;
    s.onchange = () => call('privacy', { [key]: s.value });
  }
  sec('🚫 المحظورين');
  const blockedBox = el('div', '', set);
  sec('🔔 الإشعارات');
  for (const [key, label] of [['notifyDm', 'تنبيه لما توصلني رسالة خاصة'], ['notifyMention', 'تنبيه لما حدا يذكرني @']]) {
    const l = el('label', '', set), cb = el('input', '', l);
    cb.type = 'checkbox';
    cb.checked = prefs[key] !== false;
    l.append(label);
    cb.onchange = () => setPref(key, cb.checked);
  }
  sec('🔤 حجم الخط');
  const font = el('select', '', set);
  for (const [v, t] of [[1, 'عادي'], [1.12, 'كبير'], [1.25, 'كبير جداً'], [0.92, 'صغير']]) el('option', t, font).value = v;
  const applyFont = () => {
    const scale = Number(prefs.font) || 1;
    document.documentElement.style.fontSize = Math.round(16 * scale) + 'px';
    font.value = String(scale);
  };
  font.onchange = () => { setPref('font', +font.value); applyFont(); };
  applyFont();
  sec('🎤 اختبار المايك');
  const meterBox = el('div', '', set, 'meter'), meterFill = el('i', '', meterBox);
  mini('جرّب مايكي 5 ثواني', set, async () => {
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: prefs.mic ? { ideal: prefs.mic } : undefined } });
      const ctx = new AudioContext(), an = ctx.createAnalyser(), data = new Uint8Array(512);
      ctx.createMediaStreamSource(media).connect(an);
      const t = setInterval(() => {
        an.getByteTimeDomainData(data);
        meterFill.style.width = Math.min(100, Math.sqrt(data.reduce((s, v) => s + (v - 128) ** 2, 0) / 512) * 6) + '%';
      }, 80);
      setTimeout(() => { clearInterval(t); media.getTracks().forEach(x => x.stop()); ctx.close(); meterFill.style.width = '0'; }, 5000);
    } catch { toast('ما قدرت أفتح المايك. اسمح للمتصفح باستخدامه'); }
  });
  sec('⚠️ الحساب');
  mini('🗑️ احذف حسابي نهائياً', set, async () => {
    const password = await askModal({
      title: '⚠️ حذف الحساب نهائياً',
      message: 'اكتب كلمة سرك لتأكيد حذف الحساب. رح تنمسح عملاتك ومشترياتك وأصدقائك وما في رجعة!',
      inputPlaceholder: 'كلمة السر...',
      inputType: 'password',
      confirmText: 'احذف حسابي نهائياً',
      danger: true
    });
    if (!password) return;
    if (await call('delete-account', { password })) signOut('انحذف حسابك');
  }, 'danger');

  function updateSettings() {
    bio.value = S.bio;
    selects.calls.value = S.privacy.calls;
    selects.dm.value = S.privacy.dm;
    blockedBox.replaceChildren();
    if (!S.blocked.length) el('small', 'ما حظرت حدا', blockedBox);
    S.blocked.forEach(b => {
      const r = el('div', '', blockedBox, 'block');
      el('span', b.name, r);
      mini('فك', r, async () => { if (await call('unblock', { id: b.id })) toast('تم فك الحظر'); });
    });
  }

  // ----- أحداث السيرفر -----
  on('social', m => {
    const before = window.blockedIds || new Set();
    S = m;
    window.blockedIds = new Set(S.blocked.map(b => b.id));
    for (const id of window.blockedIds) silenced.add(id);
    for (const id of before) if (!window.blockedIds.has(id) && !info.get(id)?.voiceMuted && !info.get(id)?.voiceOff) silenced.delete(id);
    applyMuted();
    updateSettings();
    sync();
  });
  on('note', m => toast(m.text));
  on('levelup', m => { toast('🎉 مبروك! وصلت مستوى ' + m.lv); chime(990, 0.3); });
}

// ---------- جزء السيرفر ----------
module.exports = ctx => {
  const { users, online, rooms, tickets, push, send, fail, persist, limited, keyOf, clean, isBad, punish, checkPassword, disconnect, revoke, extra, levelOf, unblock, shop = {} } = ctx;
  const arr = (u, f) => (u[f] ||= []);
  const isFriend = (a, b) => !!users.get(a)?.friends?.includes(b);
  const hasBlocked = (a, b) => !!users.get(a)?.blocked?.includes(b); // a حاظر b
  const next = lv => 25 * lv * lv;

  function canCall(callerKey, targetKey) {
    const target = users.get(targetKey);
    if (!target || callerKey === targetKey) return false;
    if (hasBlocked(targetKey, callerKey) || hasBlocked(callerKey, targetKey)) return false;
    const mode = target.privacy?.calls || 'all';
    if (mode === 'none') return false;
    if (mode === 'friends' && !isFriend(targetKey, callerKey)) return false;
    return true;
  }

  function state(k) {
    const u = users.get(k), lv = levelOf(u.xp);
    const some = f => f.filter(id => users.has(id));
    return {
      type: 'social',
      friends: some(u.friends || []).map(id => {
        const f = users.get(id), c = online.get(id), r = c?.room && rooms.get(c.room);
        return { id, name: f.name, av: f.av || 0, fx: f.fx || '', pfx: f.pfx || f.fx || '', lv: levelOf(f.xp), mood: f.status?.e || '', status: f.status?.t || '', dnd: !!f.dnd, online: !!c?.res && f.showOnline !== false, lastSeen: f.lastSeenAt || 0, room: r && !r.private ? c.room : null, locked: !!r?.password, unread: u.unread?.[id] || 0 };
      }),
      requests: some(u.requests || []).map(id => ({ id, name: users.get(id).name, av: users.get(id).av || 0 })),
      blocked: some(u.blocked || []).map(id => ({ id, name: users.get(id).name })),
      privacy: { calls: u.privacy?.calls || 'all', dm: u.privacy?.dm || 'all' },
      bio: u.bio || '', lv, xp: u.xp || 0, xpNext: next(lv), title: titleOf(lv),
      pfx: u.pfx || '', showOnline: u.showOnline !== false, boosts: u.boosts || 0, presence: u.presence || 0, coins: u.coins || 0,
      ownedFx: (u.owned || []).map(id => ({ id, name: shop[id]?.name || id })),
    };
  }
  const pushState = k => { if (online.get(k)?.res) push(k, state(k)); };

  // الحالة بتتحدث لحالها (متصل/طلع/دخل غرفة) بدون ما نرهق السيرفر
  const last = new Map();
  setInterval(() => {
    for (const k of online.keys()) {
      if (!users.has(k)) continue;
      const s = state(k), j = JSON.stringify(s);
      if (last.get(k) !== j) { last.set(k, j); push(k, s); }
    }
    for (const k of last.keys()) if (!online.has(k)) last.delete(k);
  }, 6000);

  function badges(id, u) {
    const out = [], lv = levelOf(u.xp);
    if (u.admin) out.push('🛡️ مشرف');
    if ([...rooms.values()].some(r => r.owner === id)) out.push('👑 صاحب غرفة');
    if (u.createdAt && Date.now() - u.createdAt > 30 * 86400000) out.push('🕰️ عضو قديم');
    if ((u.msgs || 0) >= 500) out.push('💬 ثرثار');
    if ((u.coins || 0) >= 1000 || (u.owned || []).length >= 3) out.push('🪙 غني');
    if ((u.quizWins || 0) >= 1) out.push('🏆 بطل التحدي');
    if (lv >= 10) out.push('⭐ خبير');
    return out;
  }
  function purge(id) { // يشيل أي أثر للحساب عند الناس
    users.forEach(u => {
      for (const f of ['friends', 'requests', 'blocked']) if (u[f]) u[f] = u[f].filter(x => x !== id);
      if (u.dms) delete u.dms[id];
      if (u.unread) delete u.unread[id];
    });
    rooms.forEach(r => { if (r.owner === id) r.owner = ''; });
    extra.reports = (extra.reports || []).filter(r => r.from !== id && r.target !== id);
  }
  const link = (a, b) => {
    for (const [x, y] of [[a, b], [b, a]]) {
      const f = arr(users.get(x), 'friends');
      if (!f.includes(y) && f.length < 200) f.push(y);
      users.get(x).requests = (users.get(x).requests || []).filter(r => r !== y);
    }
  };

  return {
    script: '(' + client.toString() + ')();\n',
    connect: pushState,
    canCall,
    route(res, route, key, body, user) {
      const id = typeof body.id === 'string' ? body.id.trim() : '';
      const t = users.get(id);
      const need = () => !t || id === key;
      const done = () => { persist(); pushState(key); pushState(id); return send(res, 200, {}); };

      if (route === 'POST /api/social/profile') {
        if (!t) return fail(res, 'المستخدم غير موجود', 404);
        const lv = levelOf(t.xp);
        return send(res, 200, {
          id, name: t.name, av: t.av || 0, fx: t.fx || '', pfx: t.pfx || t.fx || '', pbg: t.emp?.pbg || '', clanTag: extra.empire?.clans?.[t.emp?.clanId || '']?.tag || '', clanName: extra.empire?.clans?.[t.emp?.clanId || '']?.name || '', bio: t.bio || '', mood: t.status?.e || '', status: t.status?.t || '', dnd: !!t.dnd, lv, xp: t.xp || 0, xpBase: lv === 1 ? 0 : next(lv - 1), xpNext: next(lv), title: t.emp?.title || titleOf(lv),
          boosts: t.boosts || 0, presenceDays: Math.floor((t.presence || 0) / 86400), coins: t.coins || 0,
          effects: (t.owned || []).map(fxid => ({ id: fxid, name: shop[fxid]?.name || fxid })),
          badges: badges(id, t), online: !!online.get(id)?.res && t.showOnline !== false, lastSeen: t.lastSeenAt || 0, since: t.createdAt || 0, self: id === key,
          friend: isFriend(key, id), pending: !!t.requests?.includes(key), incoming: !!user.requests?.includes(id), blocked: hasBlocked(key, id),
        });
      }
      if (route === 'POST /api/social/friend-add') {
        const rawName = typeof body.name === 'string' ? body.name.trim() : '';
        const to = id || (rawName ? keyOf(rawName) : ''), target = users.get(to);
        if (!target || to === key) return fail(res, 'ما لقيت هالشخص، اكتب الاسم بالضبط');
        if (limited('fr' + key, 10)) return fail(res, 'على مهلك شوي', 429);
        if (isFriend(key, to)) return fail(res, 'هو صديقك من قبل');
        if (hasBlocked(to, key)) return fail(res, 'ما بتقدر تضيف هالشخص');
        if (hasBlocked(key, to)) return fail(res, 'إنت حاظره، فك الحظر أول');
        if (user.requests?.includes(to)) link(key, to);
        else {
          const r = arr(target, 'requests');
          if (r.includes(key)) return fail(res, 'طلبك انبعت من قبل');
          if (r.length >= 50) return fail(res, 'عنده طلبات كثيرة هلأ');
          r.push(key);
          push(to, { type: 'note', text: '👥 ' + user.name + ' بعتلك طلب صداقة' });
        }
        persist(); pushState(key); pushState(to);
        return send(res, 200, {});
      }
      if (route === 'POST /api/social/friend-accept') {
        if (need() || !user.requests?.includes(id)) return fail(res, 'الطلب مش موجود');
        link(key, id);
        push(id, { type: 'note', text: '✅ ' + user.name + ' قبل طلب صداقتك' });
        return done();
      }
      if (route === 'POST /api/social/friend-decline') {
        user.requests = (user.requests || []).filter(x => x !== id);
        return done();
      }
      if (route === 'POST /api/social/friend-remove') {
        for (const [a, b] of [[key, id], [id, key]]) if (users.get(a)) users.get(a).friends = (users.get(a).friends || []).filter(x => x !== b);
        return done();
      }
      if (route === 'POST /api/social/block') {
        if (need()) return fail(res, 'غير صالح');
        if (arr(user, 'blocked').length >= 100) return fail(res, 'قائمة الحظر ممتلئة');
        if (!user.blocked.includes(id)) user.blocked.push(id);
        user.friends = (user.friends || []).filter(x => x !== id);
        user.requests = (user.requests || []).filter(x => x !== id);
        t.friends = (t.friends || []).filter(x => x !== key);
        t.requests = (t.requests || []).filter(x => x !== key);
        return done();
      }
      if (route === 'POST /api/social/unblock') {
        user.blocked = (user.blocked || []).filter(x => x !== id);
        return done();
      }
      if (route === 'POST /api/social/privacy') {
        const p = (user.privacy ||= {});
        for (const k of ['calls', 'dm']) if (MODES.includes(body[k])) p[k] = body[k];
        return done();
      }
      if (route === 'POST /api/social/visibility') {
        user.showOnline = body.show !== false;
        return done();
      }
      if (route === 'POST /api/social/profile-fx') {
        const fxid = clean(body.item, 20);
        if (fxid) {
          if (!(user.owned || []).includes(fxid)) return fail(res, 'ما عندك هالتأثير');
          if ((shop[fxid]?.exclusive === 'staff' || shop[fxid]?.exclusive === 'admin') && !user.admin) return fail(res, 'هالتأثير للإدارة بس 🛡️');
        }
        user.pfx = fxid;
        return done();
      }
      if (route === 'POST /api/social/bio') {
        const text = clean(body.text, 80);
        if (isBad(text)) return punish(res, key, 'النبذة');
        user.bio = text;
        return done();
      }
      if (route === 'POST /api/social/dm-history') {
        if (!t) return fail(res, 'المستخدم غير موجود', 404);
        if (user.unread) user.unread[id] = 0;
        pushState(key);
        return send(res, 200, { messages: user.dms?.[id] || [] });
      }
      if (route === 'POST /api/social/dm-read') {
        if (user.unread) user.unread[id] = 0;
        pushState(key);
        return send(res, 200, {});
      }
      if (route === 'POST /api/social/dm') {
        const text = clean(body.text, 500);
        if (need() || !text) return fail(res, 'رسالة غير صالحة');
        if (limited('dm' + key, 30)) return fail(res, 'على مهلك شوي', 429);
        if (isBad(text)) return punish(res, key, 'رسالة خاصة');
        if (hasBlocked(id, key)) return fail(res, 'ما بتقدر تراسل هالشخص', 403);
        if (hasBlocked(key, id)) return fail(res, 'إنت حاظره، فك الحظر أول');
        const mode = t.privacy?.dm || 'all';
        if (mode === 'none' || (mode === 'friends' && !isFriend(id, key))) return fail(res, 'هالشخص ما بيستقبل رسائل منك', 403);
        const at = Date.now();
        const put = (u, peer, f) => {
          const d = (u.dms ||= {});
          if (!d[peer] && Object.keys(d).length >= 100) delete d[Object.keys(d)[0]];
          const list = (d[peer] ||= []);
          list.push({ f, t: text, at });
          if (list.length > 60) list.splice(0, list.length - 60);
        };
        put(user, id, 1);
        put(t, key, 0);
        (t.unread ||= {})[key] = (t.unread[key] || 0) + 1;
        const msg = { type: 'dm', from: key, to: id, name: user.name, text, at };
        push(id, msg);
        push(key, msg);
        return done();
      }
      if (route === 'POST /api/social/report') {
        if (need()) return fail(res, 'غير صالح');
        if (limited('rep' + key, 5)) return fail(res, 'على مهلك شوي', 429);
        const reason = clean(body.reason, 200);
        if (!reason) return fail(res, 'اكتب السبب');
        if (extra.reports.some(r => r.from === key && r.target === id && Date.now() - r.at < 600000)) return fail(res, 'بلّغت عنه من شوي');
        extra.reports.unshift({ id: crypto.randomUUID(), from: key, fromName: user.name, target: id, targetName: t.name, reason, context: clean(body.context, 300), at: Date.now() });
        extra.reports.length = Math.min(extra.reports.length, 200);
        persist();
        return send(res, 200, {});
      }
      if (route === 'POST /api/social/delete-account') {
        if (limited('del' + key, 3)) return fail(res, 'استنى دقيقة', 429);
        return checkPassword(user, String(body.password ?? '')).then(ok => {
          if (!ok) return fail(res, 'كلمة السر غلط', 401);
          disconnect(key, { type: 'logout', note: 'انحذف حسابك' });
          revoke(key);
          unblock?.(key);
          users.delete(key);
          tickets.delete(key);
          purge(key);
          persist();
          return send(res, 200, {});
        });
      }
      return fail(res, 'غير موجود', 404);
    },
  };
};
