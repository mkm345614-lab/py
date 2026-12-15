// واجهة الميزات الإضافية: مركز 🎁 بتبويبات (اليوم، ألعاب، حظ، تصويت، متصدرين، إنجازات) + لوحات الغرفة.
(() => {
  const css = document.createElement('style');
  css.textContent = '#xBtn{position:fixed;bottom:84px;inset-inline-start:16px;z-index:50;width:48px;height:48px;border-radius:50%;padding:0;font-size:22px;background:#7f56d9;border:0;cursor:pointer;box-shadow:0 4px 14px #0008;animation:xPulse 2.6s infinite}'
    + '@keyframes xPulse{50%{box-shadow:0 0 0 10px #7f56d933}}'
    + '#xBox{background:#182230;color:#f2f4f7;border:1px solid #344054;border-radius:18px;width:min(440px,94vw);max-height:86vh;padding:14px;text-align:right}'
    + '#xTabs{display:flex;gap:4px;overflow-x:auto;margin:8px 0}#xTabs button{flex:none;padding:7px 10px;font-size:13px;margin:0;background:#283446}#xTabs button.on{background:#7f56d9}'
    + '#xBody{overflow-y:auto;max-height:56vh}#xBox h4{margin:12px 0 6px}#xBox .row2{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #344054}'
    + '#xBox button{margin:4px 0;margin-inline-end:6px}#xMsg{min-height:1.4em;color:#fdb022;margin:6px 0}#xBox input{width:100%;margin:4px 0}'
    + '.reels{display:flex;justify-content:center;gap:8px;font-size:42px;margin:8px 0}.reels span{background:#0c111d;border-radius:12px;padding:4px 10px;animation:reel .5s ease}@keyframes reel{from{transform:translateY(-22px);opacity:0}}'
    + '.bar2{height:8px;background:#0006;border-radius:9px;overflow:hidden;margin:4px 0}.bar2 i{display:block;height:100%;background:linear-gradient(90deg,#7f56d9,#f0abfc);transition:width .4s}'
    + '.poll{border:1px solid #7f56d9;background:#2a1f5555!important}.poll .opt{position:relative;display:block;width:100%;text-align:right;margin:4px 0;background:#283446;overflow:hidden}.poll .opt i{position:absolute;inset:0 auto 0 0;background:#7f56d966;transition:width .4s}.poll .opt span{position:relative}'
    + '.ach{opacity:.4}.ach.ok{opacity:1}body.light #xBox{background:#fff;color:#101828;border-color:#d0d5dd}';
  document.head.append(css);

  const btn = el('button', '🎁', document.body);
  btn.id = 'xBtn'; btn.title = 'مكافآت وألعاب'; btn.hidden = true;
  const box = el('dialog', '', document.body);
  box.id = 'xBox';
  el('h3', '🎁 المركز', box);
  const tabsEl = el('div', '', box); tabsEl.id = 'xTabs';
  const msg = el('p', '', box); msg.id = 'xMsg';
  const bodyEl = el('div', '', box); bodyEl.id = 'xBody';
  el('button', 'إغلاق', box, 'alt').onclick = () => box.close();

  const TABS = [['today', '🎁 اليوم'], ['games', '🎮 ألعاب'], ['luck', '🎟️ حظ'], ['poll', '🗳️ تصويت'], ['top', '🏆 المتصدرين'], ['ach', '🏅 إنجازات']];
  let tab = 'today', D = null;
  const say = t => { msg.textContent = t; };
  const call = (path, body, ok) => api(path, body || {}).then(r => { ok?.(r); return r; }).catch(e => say(e.message));
  const mini = (t, parent, fn, cls = 'alt') => { const b = el('button', t, parent, cls); b.onclick = fn; return b; };
  const input = (ph, parent, type = 'text') => { const i = el('input', '', parent); i.placeholder = ph; i.type = type; i.autocomplete = 'off'; return i; };

  async function load() { try { D = await api('/api/extras'); } catch (e) { say(e.message); } draw(); }
  function draw() {
    tabsEl.replaceChildren();
    TABS.forEach(([id, t]) => { const b = el('button', t, tabsEl, id === tab ? 'on' : ''); b.onclick = () => { tab = id; say(''); draw(); }; });
    bodyEl.replaceChildren();
    if (!D) return;
    const B = bodyEl;
    if (tab === 'today') {
      const d = D.daily;
      const b = mini(d.ready ? '🎁 استلم مكافأتك اليومية (+' + d.reward + ')' : '⏳ المكافأة بعد ' + d.wait + ' ساعة', B, () => call('/api/daily', {}, r => { say('+' + r.reward + ' 🪙 (سلسلة ' + r.streak + ' أيام)'); load(); }), '');
      b.disabled = !d.ready;
      if (d.streak) el('div', '🔥 سلسلتك: ' + d.streak + ' أيام', B);
      el('h4', '📋 مهمات اليوم', B);
      D.quests.forEach(q => {
        const r = el('div', '', B, 'row2'); el('span', q.t + ' (' + q.now + '/' + q.goal + ')', r);
        const g = mini(q.done ? '✅' : '+' + q.reward + ' 🪙', r, () => call('/api/quest-claim', { id: q.id }, () => load()), '');
        g.disabled = q.done || q.now < q.goal;
      });
      el('h4', '📜 آخر الحركات (رصيدك ' + D.coins + ' 🪙)', B);
      if (!D.clog.length) el('small', 'ما في حركات لسا', B);
      D.clog.forEach(c => { const r = el('div', '', B, 'row2'); el('span', c.why, r); el('b', (c.n > 0 ? '+' : '') + c.n, r); });
    }
    if (tab === 'games') {
      el('h4', '🎲 العب بالغرفة' + (room ? '' : ' (ادخل غرفة أول)'), B);
      for (const [k, t] of [['dice', '🎲 نرد'], ['flip', '🪙 عملة'], ['pick', '🎯 اختار واحد'], ['ice', '🧊 سؤال']]) mini(t, B, () => call('/api/roll', { kind: k }, () => box.close())).disabled = !room;
      const q = input('اسأل الكرة السحرية 🎱', B);
      mini('🎱 اسأل', B, () => call('/api/roll', { kind: 'ball', q: q.value }, () => box.close())).disabled = !room;
      el('h4', '🎰 السلوت (رصيدك ' + D.coins + ')', B);
      const reels = el('div', '🍒🍋🔔', B, 'reels'), bet = input('الرهان 5-100', B, 'number'); bet.value = 10;
      mini('🎰 لف', B, () => call('/api/slot', { bet: bet.value }, r => {
        reels.replaceChildren(); r.reels.forEach(s => el('span', s, reels));
        say(r.mult > 1 ? '🎉 ربحت ' + r.win + ' 🪙 (x' + r.mult + ')' : r.mult === 1 ? 'تعادل، رجعتلك رهانك' : 'خسرت، جرّب كمان');
        D.coins = r.coins; load();
      }), '');
    }
    if (tab === 'luck') {
      const L = D.lottery;
      el('h4', '🎟️ يانصيب كل نص ساعة', B);
      el('div', 'الجائزة الحالية: ' + L.pool + ' 🪙 | تذاكرك: ' + L.mine + ' | السحب بعد ' + L.left + ' دقيقة', B);
      el('small', 'التذكرة ' + L.price + ' 🪙، لازم لاعبين اتنين على الأقل وإلا بترجع قطعك. الفائز بياخد 90%.', B);
      el('div', '', B);
      for (const n of [1, 5, 10]) mini('🎟️ ×' + n, B, () => call('/api/lottery', { n }, () => { say('انشريت ' + n + ' تذكرة'); load(); }));
      el('h4', '🎁 أهدي قطع لصديق', B);
      const nm = input('اسم الشخص بالضبط', B), am = input('الكمية 10-500 (عمولة 10%)', B, 'number');
      mini('إرسال الهدية', B, () => call('/api/gift', { name: nm.value, amount: am.value }, () => { say('انبعتت الهدية 🎁'); load(); }), '');
    }
    if (tab === 'poll') {
      el('h4', '🗳️ سوّي تصويت بالغرفة' + (room ? '' : ' (ادخل غرفة أول)'), B);
      const q = input('السؤال', B), o = [1, 2, 3, 4].map(i => input('خيار ' + i + (i > 2 ? ' (اختياري)' : ''), B));
      mini('ابدأ التصويت (5 دقايق)', B, () => call('/api/poll', { q: q.value, opts: o.map(x => x.value) }, () => box.close()), '').disabled = !room;
    }
    if (tab === 'top') {
      el('h4', '🏆 أغنى 10 لاعبين', B);
      D.board.forEach((u, i) => { const r = el('div', '', B, 'row2'); fxEl('span', (i + 1) + '. ' + u.name, r, u.fx); el('b', '🪙 ' + u.coins, r); });
    }
    if (tab === 'ach') {
      const n = D.ach.filter(a => a.ok).length;
      el('h4', '🏅 إنجازاتك (' + n + '/' + D.ach.length + ')', B);
      const bar = el('div', '', B, 'bar2'); el('i', '', bar).style.width = (n / D.ach.length * 100) + '%';
      D.ach.forEach(a => el('div', (a.ok ? '✅ ' : '🔒 ') + a.t, B, 'row2 ach' + (a.ok ? ' ok' : '')));
    }
  }
  btn.onclick = () => { say(''); box.showModal(); load(); };
  setInterval(() => { btn.hidden = !me || !$('banned').hidden; }, 1000);

  // ===== بطاقة التصويت داخل الشات =====
  function drawPoll(p) {
    const log = $('log');
    let card = document.getElementById('poll-' + p.id);
    if (!card) { card = el('p', '', log, 'poll'); card.id = 'poll-' + p.id; }
    card.replaceChildren();
    el('b', '🗳️ ' + p.by + ' بيسأل: ' + p.q, card);
    const mins = Math.max(0, Math.ceil((p.end - Date.now()) / 60000));
    p.opts.forEach((o, i) => {
      const pct = p.total ? Math.round(o.n / p.total * 100) : 0;
      const b = el('button', '', card, 'opt alt');
      el('i', '', b).style.width = pct + '%';
      el('span', (p.mine === i ? '✅ ' : '') + o.t + ' — ' + o.n + ' (' + pct + '%)', b);
      b.disabled = p.closed;
      b.onclick = () => api('/api/vote', { id: p.id, i }).catch(e => alert(e.message));
    });
    el('small', p.closed ? 'انتهى التصويت' : 'بينتهي بعد ' + mins + ' د', card);
    log.scrollTop = log.scrollHeight;
  }
  window.plugins ||= {};
  const chain = (type, fn) => { const old = window.plugins[type]; window.plugins[type] = m => { old?.(m); fn(m); }; };
  chain('poll', m => drawPoll(m.poll));
  chain('room', () => api('/api/poll').then(r => r.poll && drawPoll(r.poll)).catch(() => {}));
})();

// ===== أزرار الغرفة: الشات والأغاني والدعم الفني بكبسة =====
(() => {
  const panels = { chat: $('panelChat'), songs: $('panelSongs') }, dot = $('chatDot');
  let unread = 0;
  const closeAll = () => { Object.values(panels).forEach(p => p.classList.remove('open')); $('sup').hidden = true; };
  const open = name => {
    const was = panels[name].classList.contains('open');
    closeAll();
    if (was) return;
    panels[name].classList.add('open');
    if (name === 'chat') { unread = 0; dot.hidden = true; $('log').scrollTop = $('log').scrollHeight; $('msg').focus(); }
  };
  $('chatToggle').onclick = () => open('chat');
  $('songToggle').onclick = () => open('songs');
  $('supToggle').onclick = () => { const was = !$('sup').hidden; closeAll(); if (!was) $('supBtn').click(); };
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = closeAll; });
  $('supClose').onclick = closeAll;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  window.onChatLive = () => { if (panels.chat.classList.contains('open')) return; dot.hidden = false; dot.textContent = ++unread; };
  new MutationObserver(() => { if ($('room').hidden) { closeAll(); unread = 0; dot.hidden = true; } }).observe($('room'), { attributes: true, attributeFilter: ['hidden'] });
})();
