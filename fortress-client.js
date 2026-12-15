// 🛡️ مركز أمان سوالف بالواجهة: الجلسات المفتوحة، إنهاء أجهزة ثانية، وسجل الدخول.
// ملف مستقل: احذفه وبيختفي قسم الأمان من الإعدادات (حماية السيرفر نفسها بالسيرفر).
(() => {
  const set = document.getElementById('settings');
  if (!set) return;
  const sec = document.createElement('section');
  set.append(sec);
  const hLocal = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; sec.append(e); return e; };
  hLocal('h4', '🛡️ الأمان والجلسات');
  const riskEl = hLocal('p', 'عم نحمّل تقييم الأمان... 🛡️');
  const sessBox = document.createElement('div'); sec.append(sessBox);
  const btnRow = document.createElement('div'); btnRow.className = 'row'; sec.append(btnRow);
  const mkBtn = (label, fn, cls = 'alt') => { const b = document.createElement('button'); b.textContent = label; b.type = 'button'; if (cls) b.className = cls; b.onclick = fn; btnRow.append(b); return b; };
  const logBox = document.createElement('div'); sec.append(logBox);
  const fmt = at => new Date(at).toLocaleString('ar', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const uaShort = ua => {
    const s = String(ua || '');
    if (/Android/i.test(s)) return '📱 أندرويد';
    if (/iPhone|iPad/i.test(s)) return '📱 آيفون/آيباد';
    if (/Windows/i.test(s)) return '💻 ويندوز';
    if (/Macintosh/i.test(s)) return '💻 ماك';
    if (/Linux/i.test(s)) return '💻 لينكس';
    return s ? '🌐 متصفح' : 'جلسة قديمة';
  };
  async function loadSec() {
    try {
      const r = await api('/api/security/me');
      riskEl.textContent = 'مستوى الخطر بحسابك آخر ساعة: ' + (r.risk === 'عالي' ? '🔴 عالي — غيّر كلمة السر وإنهي الجلسات الثانية' : r.risk === 'متوسط' ? '🟡 متوسط — راقب الجلسات' : '🟢 منخفض');
      sessBox.replaceChildren();
      const title = document.createElement('b');
      title.textContent = '📱 أجهزتك المسجلة دخول (' + r.sessions.length + ')';
      sessBox.append(title);
      if (!r.sessions.length) sessBox.append(document.createTextNode('ما في جلسات'));
      for (const s of r.sessions) {
        const row = document.createElement('div');
        row.className = 'card';
        row.style.margin = '6px 0';
        const main = document.createElement('div');
        main.textContent = uaShort(s.ua) + (s.current ? ' — هالجلسة 📍' : '') + ' • دخل بـ ' + fmt(s.at);
        row.append(main);
        const small = document.createElement('small');
        small.textContent = (s.ip ? 'IP: ' + s.ip + ' • ' : '') + (s.ua || '');
        row.append(small);
        if (!s.current) {
          const b = document.createElement('button');
          b.textContent = '🚪 إنهاء هالجلسة';
          b.className = 'danger';
          b.onclick = async () => {
            try { await api('/api/security/revoke', { id: s.id }); toast('🛡️ انهت الجلسة'); loadSec(); }
            catch (e) { toast(e.message); }
          };
          row.append(b);
        }
        sessBox.append(row);
      }
      logBox.replaceChildren();
      const lt = document.createElement('b'); lt.textContent = '🕘 آخر نشاط أمني بحسابك'; logBox.append(lt);
      if (!r.log.length) logBox.append(document.createTextNode('ما في سجل بعد'));
      for (const e of r.log.slice(0, 12)) {
        const line = document.createElement('div');
        line.style.margin = '4px 0';
        line.textContent = fmt(e.at) + ' — ' + e.type + (e.ip ? ' (' + e.ip + ')' : '');
        logBox.append(line);
      }
    } catch (e) { riskEl.textContent = 'ما قدرنا نحمل الأمان: ' + e.message; }
  }
  mkBtn('🔄 تحديث الأمان', loadSec);
  mkBtn('🚪 إنهاء كل الأجهزة الثانية', async () => {
    if (!confirm('تسجّل خروج كل الأجهزة الثانية وتبقي هالجلسة بس؟')) return;
    try { await api('/api/security/revoke-others', {}); toast('🛡️ صارت هالجلسة الوحيدة'); loadSec(); }
    catch (e) { toast(e.message); }
  }, 'danger');
  const gear = document.getElementById('gear');
  gear?.addEventListener('click', () => setTimeout(() => { if (!set.hidden) loadSec(); }, 150));
})();
