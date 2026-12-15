// واجهة الميزات الإضافية (مكافأة يومية، المتصدرين، نرد وعملة). ملف مستقل بيتحمّل من index.html بسطر واحد.
(() => {
  const css = document.createElement('style');
  css.textContent = '#xBtn{position:fixed;bottom:84px;inset-inline-start:16px;z-index:50;width:48px;height:48px;border-radius:50%;padding:0;font-size:22px;background:#7f56d9;border:0;cursor:pointer;box-shadow:0 4px 14px #0008}'
    + '#xBox{background:#182230;color:#f2f4f7;border:1px solid #344054;border-radius:16px;width:min(420px,92vw)}'
    + '#xBox h4{margin:14px 0 6px}#xBox .row{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid #344054}'
    + '#xBox button{margin:4px 0;margin-inline-end:6px}#xMsg{min-height:1.4em;color:#fdb022}';
  document.head.append(css);

  const btn = el('button', '🎁', document.body);
  btn.id = 'xBtn';
  btn.title = 'مكافآت وألعاب';
  btn.hidden = true;
  const box = el('dialog', '', document.body);
  box.id = 'xBox';
  el('h3', '🎁 مكافآت وألعاب', box);
  const daily = el('button', '...', box);
  const msg = el('p', '', box);
  msg.id = 'xMsg';
  el('h4', '🎲 العب بالغرفة', box);
  const dice = el('button', '🎲 نرد', box, 'alt'), flip = el('button', '🪙 عملة', box, 'alt');
  el('h4', '🏆 أغنى 10 لاعبين', box);
  const board = el('div', '', box);
  el('button', 'إغلاق', box, 'alt').onclick = () => box.close();

  async function refresh() {
    try {
      const d = await api('/api/extras');
      daily.textContent = d.daily.ready ? '🎁 استلم مكافأتك اليومية (+' + d.daily.reward + ')' : '⏳ المكافأة بعد ' + d.daily.wait + ' ساعة';
      daily.disabled = !d.daily.ready;
      if (d.daily.streak) msg.textContent = '🔥 سلسلة ' + d.daily.streak + ' أيام';
      board.replaceChildren();
      d.board.forEach((u, i) => {
        const row = el('div', '', board, 'row');
        fxEl('span', (i + 1) + '. ' + u.name, row, u.fx);
        el('b', '🪙 ' + u.coins, row);
      });
    } catch (e) { msg.textContent = e.message; }
  }
  const fail = e => { msg.textContent = e.message; };
  daily.onclick = () => api('/api/daily', {}).then(r => { msg.textContent = '+' + r.reward + ' 🪙 (سلسلة ' + r.streak + ' أيام)'; refresh(); }).catch(fail);
  dice.onclick = () => api('/api/roll', { kind: 'dice' }).then(() => box.close()).catch(fail);
  flip.onclick = () => api('/api/roll', { kind: 'flip' }).then(() => box.close()).catch(fail);
  btn.onclick = () => { dice.disabled = flip.disabled = !room; msg.textContent = ''; refresh(); box.showModal(); };
  setInterval(() => { btn.hidden = !me || !$('banned').hidden; }, 1000);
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
