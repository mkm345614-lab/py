// 💾 الحفظ التلقائي: كل 15 ثانية بيحفظ الحسابات والغرف والعملات والمشتريات والشات والصور،
// وبعد الرستارت بيرجّعهم. كلمات سر الحسابات بتنحفظ مشفّرة، وبتضل شغالة.
// مهم: على Render المجاني ملفات السيرفر بتنمسح مع الرستارت، فلازم Upstash عشان الحفظ يضل.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const EVERY = +process.env.BACKUP_MS || 15000;
const FILE = path.join(__dirname, 'data-chat.json');
const PER_ROOM = 30, IMAGE_BUDGET = 2_000_000; // عشان حجم الحفظ ما يكبر كثير

module.exports = ({ history, rooms, redis, remote, flush }) => {
  let lastHash = '', ready = false, busy = null;
  const status = { remote, at: 0, error: '' };

  function snapshot() {
    let budget = IMAGE_BUDGET;
    const out = {};
    for (const [room, list] of history) {
      if (!rooms.has(room) || rooms.get(room).private) continue; // المكالمات الخاصة ما بتنحفظ
      out[room] = list.slice(-PER_ROOM).reverse().map(m => { // الأحدث أول: بياخد ميزانية الصور
        if (!m.image) return m;
        if (m.image.length <= budget) { budget -= m.image.length; return m; }
        const { image, ...rest } = m;
        return { ...rest, text: (m.text + ' [صورة قديمة]').trim() };
      }).reverse();
    }
    return JSON.stringify(out);
  }

  async function run() {
    if (!ready) return; // ما منحفظ قبل ما نرجّع القديم، عشان ما نمسحه
    try {
      if (!await flush()) throw new Error('ما انحفظت البيانات');
      const data = snapshot();
      const hash = crypto.createHash('sha1').update(data).digest('hex');
      if (hash !== lastHash) { // ما منبعت إشي إذا ما تغير إشي
        if (remote) await redis(['SET', 'swalif:chat', data]);
        else {
          await fs.promises.writeFile(FILE + '.tmp', data);
          await fs.promises.rename(FILE + '.tmp', FILE); // عشان الملف ما يخرب لو انطفى بالنص
        }
        lastHash = hash;
      }
      Object.assign(status, { at: Date.now(), error: '' });
    } catch (e) {
      status.error = e.message;
      console.error('فشل الحفظ التلقائي:', e.message);
    }
  }
  const save = () => busy ||= run().finally(() => { busy = null; });

  async function restore() {
    try {
      const raw = remote ? await redis(['GET', 'swalif:chat']) : fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : null;
      for (const [room, list] of Object.entries(JSON.parse(raw || '{}'))) {
        if (rooms.has(room) && Array.isArray(list)) history.set(room, list);
      }
      ready = true;
      setInterval(save, EVERY);
    } catch (e) { // لو ما قدرنا نقرأ القديم ما منكتب فوقه
      status.error = 'ما قدرت أرجّع الشات: ' + e.message;
      console.error(status.error);
    }
  }

  return { save, restore, status };
};
