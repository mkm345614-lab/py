// سوالف: حسابات + غرف + شات + صوت + لوحة مشرف. بدون أي مكتبات: node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const scrypt = require('util').promisify(crypto.scrypt);

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
const DB_FILE = path.join(__dirname, 'data.json');
const TOTP_SECRET = (process.env.ADMIN_TOTP_SECRET || '').toUpperCase().replace(/[^A-Z2-7]/g, ''); // اختياري: رمز من تطبيق Authenticator
const REG_PER_HOUR = +process.env.REG_PER_HOUR || 8;
let secLog = []; // سجل الأمان
const { UPSTASH_REDIS_REST_URL: RURL, UPSTASH_REDIS_REST_TOKEN: RTOKEN, TURN_URL, TURN_USER, TURN_PASS, YOUTUBE_API_KEY } = process.env;

// ---------- التخزين ----------
const users = new Map(), rooms = new Map(), tickets = new Map(), tokens = new Map();
const blockedDevices = new Map(), blockedIps = new Map(); // ممنوعين من حساب جديد
let news = [], words = [];
const FEATURES = ['register', 'rooms', 'music', 'images', 'screen', 'calls', 'chat', 'voice', 'quiz', 'lockdown', 'freezeImages', 'strictAuth'];
let social = null; // الأصدقاء والرسائل الخاصة والحظر، بملف social.js (اختيارية)
let bonus = null; // عشر ميزات إضافية: حالة، تفاعلات، تثبيت، بطء، ثيم الغرفة، ألعاب... بملف bonus.js (اختيارية)
let mega = null; // ٣٠ ميزة ميغا: ألعاب مبارزات، صانع GIF، رسم جماعي، مزاد، سبورة... بملف mega.js (اختيارية)
let empire = null; // 🏰 الإمبراطورية: عشائر ومهام وإنجازات وألعاب وبنك وكبسولات (empire.js، اختيارية)
const extra = { reports: [], audit: [], empire: { clans: {}, duels: {}, hangman: {}, musicQ: {} } }; // بلاغات + سجل مشرف + بيانات الإمبراطورية
let quiz = null; // ميزة تحدي السرعة، بملف challenge.js (اختيارية)
let off = {}; // الخاصيات اللي المشرف مطفيها
const OFF_MSG = 'هالخاصية مطفية مؤقتاً من المشرف';

async function redis(cmd) {
  const r = await fetch(RURL, { method: 'POST', headers: { Authorization: 'Bearer ' + RTOKEN }, body: JSON.stringify(cmd), signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error('database ' + r.status);
  return (await r.json()).result;
}

const TOKEN_TTL = 30 * 86400000;
const tokenKey = v => typeof v === 'string' ? v : (v && (!v.at || Date.now() - v.at < TOKEN_TTL) ? v.key : null);

async function load() {
  let raw = null;
  if (RURL) raw = await redis(['GET', 'swalif']); // لو فشل نوقف، عشان ما نمسح البيانات
  else if (fs.existsSync(DB_FILE)) raw = fs.readFileSync(DB_FILE, 'utf8');
  const db = JSON.parse(raw || '{}');
  for (const [map, obj] of [[users, db.users], [tickets, db.tickets]])
    Object.entries(obj || {}).forEach(([k, v]) => map.set(k, v));
  Object.entries(db.tokens || {}).forEach(([t, v]) => {
    const k = tokenKey(v);
    if (k && users.has(k)) tokens.set(t, typeof v === 'string' ? { key: k, at: Date.now() } : v);
  });
  news = db.news || [];
  words = db.words || [];
  off = db.off || {};
  secLog = db.secLog || [];
  Object.assign(extra, db.extra || {});
  extra.reports = extra.reports || [];
  extra.audit = extra.audit || [];
  extra.empire = { clans: {}, duels: {}, hangman: {}, musicQ: {}, ...(extra.empire || {}) };
  for (const [map, obj] of [[blockedDevices, db.blockedDevices], [blockedIps, db.blockedIps]])
    Object.entries(obj || {}).forEach(([k, v]) => map.set(k, v));
  // غرف النسخة القديمة (بالأكواد) بتنتقل بنفس الاسم
  Object.entries(db.rooms || {}).forEach(([k, v]) => rooms.set(k, { ...v, password: v.password || '' }));
  users.forEach(sanitizeUser);
}

let saveTimer = null, saving = Promise.resolve(true), lastSaved = '';
let backup = null; // الحفظ التلقائي، بملف backup.js
function flush() { // بترجّع true إذا البيانات محفوظة
  clearTimeout(saveTimer);
  saveTimer = null;
  const data = JSON.stringify({
    users: Object.fromEntries(users), rooms: Object.fromEntries([...rooms].filter(([, r]) => !r.private)),
    tickets: Object.fromEntries(tickets), tokens: Object.fromEntries(tokens), news, words, off, secLog, extra,
    blockedDevices: Object.fromEntries(blockedDevices), blockedIps: Object.fromEntries(blockedIps),
  });
  saving = saving
    .then(async () => {
      if (data === lastSaved) return true;
      if (RURL) await redis(['SET', 'swalif', data]);
      else {
        await fs.promises.writeFile(DB_FILE + '.tmp', data);
        await fs.promises.rename(DB_FILE + '.tmp', DB_FILE);
      }
      lastSaved = data;
      return true;
    })
    .catch(e => { console.error('فشل الحفظ:', e.message); return false; });
  return saving;
}
const persist = () => { saveTimer ||= setTimeout(flush, 500); };
const shutdown = () => Promise.all([flush(), backup?.save()]).finally(() => process.exit(0));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// ---------- فلتر الألفاظ ----------
const BAD = ['شرموط', 'شرموطه', 'شراميط', 'عرص', 'معرص', 'منيك', 'منيوك', 'متناك', 'انيكك', 'نيك', 'قحبه', 'قحاب', 'كس', 'كسمك', 'كسختك', 'زب', 'طيز', 'لوطي', 'ديوث', 'عاهره', 'fuck', 'fucker', 'bitch', 'whore', 'pussy', 'dick', 'sharmota', 'زنا', 'زانيه', 'فاحشه', 'لوطيه', 'خول'];
const norm = s => String(s).normalize('NFKC').toLowerCase()
  .replace(/[\u061C\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E\uFEFF]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[0134578]/g, c => ({ '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b' }[c])) // leetspeak مثل b1tch
  .replace(/(.)\1{2,}/gu, '$1');
function isBad(text) {
  const list = [...BAD, ...words].map(norm).filter(Boolean);
  const nn = norm(text);
  // الكلمة الطويلة ممسوكة حتى لو مفككة بحروف مباعدة أو فواصل: "ش ر م و ط" و "f.u.c.k"
  const joined = nn.replace(/[^\p{L}\p{N}]/gu, '');
  if (list.some(w => w.length >= 5 && joined.includes(w))) return true;
  return nn.split(/[^\p{L}\p{N}]+/u).filter(Boolean).some(t => {
    const bare = t.replace(/^(و)?(يا|ال)?/, '');
    // الكلمات الطويلة بتنمسك حتى لو ملزوقة بغيرها، والقصيرة بس إذا لحالها
    return list.some(w => t === w || bare === w || (w.length >= 5 && t.includes(w)));
  });
}

// ---------- أدوات ----------
const clean = (v, max) => String(v ?? '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, max);
const keyOf = name => clean(name, 20).normalize('NFKC').toLowerCase();
const NAME_RE = /^[\p{L}\p{N}_ ]{3,20}$/u;
// للحسابات الجديدة: اسم عربي وكلمة سر قوية
const ARABIC_RE = /^(?=.*[\u0621-\u064A])[\u0621-\u0652\u0660-\u06690-9_ ]{3,20}$/;
const STRONG_MSG = 'كلمة السر لازم 10 خانات أو أكثر، فيها حرف ورقم ورمز مثل @ # !';
const COMMON_PW = new Set(['password', '123456', '12345678', '123456789', 'qwerty', 'abc123', 'password1', '111111', '123123', 'admin', 'admin123', 'letmein', 'welcome', 'monkey', 'dragon', 'football', 'iloveyou', 'sunshine', 'master', 'shadow', 'superman', 'trustno1', 'swalif', 'sawalif', 'test1234', 'passw0rd', 'p@ssw0rd', '123qwe', 'qazwsx', 'zxcvbnm', '1q2w3e4r', 'qwe123', '123qweasdzxc', '000000', '112233', '123321', '654321', '7777777', '88888888', '999999', '11111111', '1234567', '1234567890', 'qwerty123', 'admin@123', 'root', 'toor', 'guest', 'user', 'user1234', 'love', 'god', 'sex', 'secret', 'hello', 'summer', 'winter', 'spring', 'morning', 'night', 'computer', 'internet', 'samsung', 'iphone', 'android', 'google', 'facebook', 'instagram', 'youtube', 'tiktok', 'discord', 'pubg', 'freefire', 'minecraft', 'fortnite', 'ahmed123', 'mohamed', 'mohammed', 'ali12345', 'omar1234', 'sara1234', 'khaled12', 'youssef1', 'hassan123', '222222', '333333', '444444', '555555', '666666', '121212', '1234qwer', 'abcd1234', 'aaaaaa', 'jjjjjj', 'kkkkkk']);
const strong = p => p.length >= 10 && p.length <= 50 && /\p{L}/u.test(p) && /\p{N}/u.test(p) && /[^\p{L}\p{N}\s]/u.test(p) && !COMMON_PW.has(String(p).toLowerCase()) && !COMMON_PW.has(String(p).toLowerCase().replace(/\d+$/, ''));
function jpegInfo(dataUrl) { // تحقق حقيقي من بنية JPEG: بداية ونهاية وأبعاد — يوقف ملفات متنكرة
  try {
    const b = Buffer.from(String(dataUrl).slice(23), 'base64');
    if (b.length < 12 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
    if (!(b[b.length - 2] === 0xff && b[b.length - 1] === 0xd9)) return null;
    let i = 2;
    while (i < b.length - 1) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      if (marker === 0xd9) break;
      if (marker >= 0xc0 && marker <= 0xc3) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5), bytes: b.length };
      if (i + 3 >= b.length) break;
      const len = b.readUInt16BE(i + 2);
      if (len < 2) break;
      i += 2 + len;
    }
    return { w: 0, h: 0, bytes: b.length };
  } catch { return null; }
}
const sha = v => crypto.createHash('sha256').update(String(v)).digest('hex');
const same = (a, b) => {
  const ba = Buffer.from(sha(a)), bb = Buffer.from(sha(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

// يمنع انتحال الأسماء: "محـمد" و "محمّد" نفس "محمد"
const skeleton = v => norm(v).replace(/[\s_]/g, '');
const RESERVED = ['المشرف', 'مشرف', 'الدعم', 'الدعم الفني', 'الاداره', 'ادمن', 'الادمن', 'سوالف'].map(skeleton);
const nameTaken = (name, self) => RESERVED.includes(skeleton(name)) || [...users].some(([k, u]) => k !== self && skeleton(u.name) === skeleton(name));
const cleanRoom = v => clean(String(v ?? '').replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, ''), 30);

async function setPassword(user, password) {
  user.salt = crypto.randomBytes(16).toString('hex');
  user.hash = (await scrypt(password, user.salt, 32)).toString('hex'); // مشفّرة، ما حدا بيقرأها
}
async function checkPassword(user, password) {
  if (!user?.salt || !user?.hash) return false;
  const derived = await scrypt(password, user.salt, 32);
  const stored = Buffer.from(user.hash, 'hex');
  return derived.length === stored.length && crypto.timingSafeEqual(derived, stored);
}

// ما منصدّق رؤوس الـ IP إلا إذا جاي من وسيط (Render أو Codespaces)، عشان ما حدا يزوّر عنوانه
const PRIVATE_IP = /^(::1|::ffff:127\.|127\.|10\.|::ffff:10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|f[cd])/i;
const ipOf = req => {
  const socket = String(req.socket.remoteAddress || '');
  const cf = req.headers['cf-connecting-ip'];
  if (cf && process.env.RENDER) return String(cf).trim();
  if (!process.env.RENDER && !PRIVATE_IP.test(socket)) return socket;
  const xff = String(req.headers['x-forwarded-for'] || '').split(',').map(x => x.trim()).filter(Boolean);
  return xff[xff.length - 1] || socket;
};
const hits = new Map(); // key -> أوقات المحاولات
const recent = (key, ms) => (hits.get(key) || []).filter(t => Date.now() - t < ms);
const isBlocked = (key, max, ms = 60000) => recent(key, ms).length >= max;
function hit(key, ms = 60000) {
  if (hits.size > 20000) { // منشيل الأقدم، بس عدّادات المشرف ما بتنمسح
    let n = 5000;
    for (const k of hits.keys()) { if (!k.startsWith('admin')) { hits.delete(k); if (!--n) break; } }
  }
  const list = recent(key, ms);
  list.push(Date.now());
  hits.set(key, list);
  return list.length;
}
const limited = (key, max, ms) => hit(key, ms) > max;
setInterval(() => hits.forEach((v, k) => { if (!v.some(t => Date.now() - t < 3600000)) hits.delete(k); }), 600000);

function logSec(type, ip, info = '') {
  secLog = [{ at: Date.now(), type, ip, info: String(info).slice(0, 120) }, ...secLog].slice(0, 200);
  persist();
}

// ---------- دخول المشرف: جلسة مؤقتة بدل ما كلمة السر تنبعت مع كل طلب ----------
const adminSessions = new Map(); // sha(token) -> {at, seen, ip}
const ADMIN_IDLE = 30 * 60000, ADMIN_MAX = 12 * 3600000;
let lastTotpStep = 0;
function totpStep(code) { // TOTP (RFC 6238)
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...TOTP_SECRET].map(c => abc.indexOf(c).toString(2).padStart(5, '0')).join('');
  const secret = Buffer.from((bits.match(/.{8}/g) || []).map(b => parseInt(b, 2)));
  const now = Math.floor(Date.now() / 30000);
  for (const step of [now - 1, now, now + 1]) {
    const msg = Buffer.alloc(8);
    msg.writeBigUInt64BE(BigInt(step));
    const h = crypto.createHmac('sha1', secret).update(msg).digest();
    const n = (h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1000000;
    if (step > lastTotpStep && same(code, String(n).padStart(6, '0'))) return step;
  }
  return 0;
}
function adminSession(req) {
  const id = sha(req.headers['x-admin-session'] || ''), v = adminSessions.get(id);
  if (!v) return null;
  if (process.env.ADMIN_IP_BIND === '1' && v.ip && ipOf(req) !== v.ip) { adminSessions.delete(id); return null; }
  if (Date.now() - v.seen > ADMIN_IDLE || Date.now() - v.at > ADMIN_MAX) { adminSessions.delete(id); return null; }
  v.seen = Date.now();
  return id;
}

// ---------- الصفحات: سياسة CSP بتسمح بس لسكربتنا إحنا ----------
const pageCache = new Map();
function page(file) {
  if (!pageCache.has(file)) {
    const html = fs.readFileSync(path.join(__dirname, file), 'utf8').replace(/\r\n?/g, '\n');
    const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => "'sha256-" + crypto.createHash('sha256').update(m[1]).digest('base64') + "'");
    pageCache.set(file, { html, script: hashes.join(' ') });
  }
  return pageCache.get(file);
}
const csp = script => "default-src 'self'; script-src " + script + "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://i.ytimg.com; media-src 'self' blob:; connect-src 'self'; frame-src https://www.youtube.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
const fail = (res, error, status = 400) => send(res, status, { error });

function readBody(req, max = 64000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let bytes = 0;
    req.on('error', reject);
    req.on('data', c => {
      bytes += c.length;
      if (bytes > max) { reject(new Error('big')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = JSON.parse(raw || '{}');
        resolve(parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {});
      } catch (e) { reject(e); }
    });
  });
}

// ---------- المتصلين ----------
const online = new Map(); // key -> {res, room, timer}
const history = new Map(); // room -> آخر الرسائل

const push = (key, msg) => {
  const res = online.get(key)?.res;
  if (!res || res.writableEnded) return;
  try { res.write(`data: ${JSON.stringify(msg)}\n\n`); } catch {}
};
const inRoom = room => [...online].filter(([, c]) => c.room === room).map(([k]) => k);
const active = v => v === true || (typeof v === 'number' && v > Date.now()); // true = دائم، رقم = لحد هالوقت
const untilOf = minutes => {
  const m = Number(minutes);
  return Number.isFinite(m) && m > 0 ? Date.now() + Math.min(m, 525600) * 60000 : true;
};
const muteValue = (k, room, kind) => {
  const u = users.get(k);
  if (!u) return 0;
  const rm = rooms.get(room)?.muted;
  const roomMute = rm && Object.hasOwn(rm, k) ? rm[k]?.[kind] : undefined;
  const values = [u[kind === 'chat' ? 'muteChat' : 'muteVoice'], roomMute].filter(active);
  return values.includes(true) ? true : Math.max(0, ...values);
};
const isMuted = (k, room, kind) => !!muteValue(k, room, kind);
const person = k => {
  const u = users.get(k), conn = online.get(k), room = conn?.room;
  if (!u) return { id: k, name: 'مستخدم', av: 0, admin: false, fx: '', owner: false, voiceMuted: false, chatMuted: false, mood: '', status: '', dnd: false, boosts: 0, pfx: '', online: false, micOn: false, micKnown: false, deafOn: false };
  return { id: k, name: u.name, av: u.av || 0, admin: !!u.admin, fx: u.fx || '', owner: rooms.get(room)?.owner === k,
    voiceMuted: isMuted(k, room, 'voice'), chatMuted: isMuted(k, room, 'chat'), voiceOff: !!off.voice && !u.admin,
    mood: u.status?.e || '', status: u.status?.t || '', dnd: !!u.dnd, boosts: u.boosts || 0, pfx: u.pfx || u.fx || '',
    online: !!conn?.res && u.showOnline !== false, lastSeen: u.lastSeenAt || 0, micOn: !!conn?.micOn, micKnown: !!conn?.micKnown, deafOn: !!conn?.deafOn,
    hand: !!conn?.hand, title: u.emp?.title || '', pbg: u.emp?.pbg || '', clan: extra.empire?.clans?.[u.emp?.clanId || '']?.tag || '' };
};
const music = new Map(); // room -> الأغنية الشغالة
const musicOf = room => { const m = music.get(room); return m ? { ...m, elapsed: Math.floor((Date.now() - m.startedAt) / 1000) } : null; };
const sendMusic = room => inRoom(room).forEach(k => push(k, { type: 'music', music: musicOf(room) }));
const musicApi = { get: room => music.get(room), set: (room, s) => music.set(room, s), del: room => music.delete(room), send: sendMusic, of: musicOf };
const flags = k => {
  const room = online.get(k)?.room, chat = muteValue(k, room, 'chat'), voice = muteValue(k, room, 'voice');
  return { type: 'flags', chatMuted: !!chat, voiceMuted: !!voice, chatUntil: chat > 1 ? chat : 0, voiceUntil: voice > 1 ? voice : 0 };
};
function unblock(k) {
  for (const map of [blockedDevices, blockedIps]) map.forEach((v, id) => v === k && map.delete(id));
}
function sweep() { // بيشيل الباند والميوت لما تخلص مدتهم
  users.forEach((u, k) => {
    let changed = false;
    if (u.ban?.until && u.ban.until <= Date.now()) { delete u.ban; unblock(k); persist(); }
    for (const f of ['muteChat', 'muteVoice']) if (u[f] && !active(u[f])) { delete u[f]; changed = true; }
    rooms.forEach(r => {
      for (const kind of ['chat', 'voice']) {
        const v = r.muted?.[k]?.[kind];
        if (v && !active(v)) { delete r.muted[k][kind]; changed = true; }
      }
    });
    if (changed) { refresh(k); persist(); }
  });
  rooms.forEach(r => {
    if (r.kicked) for (const [k, t] of Object.entries(r.kicked)) if (Date.now() - t >= 300000) delete r.kicked[k];
  });
  tokens.forEach((v, t) => { const k = tokenKey(v); if (!k || !users.has(k)) tokens.delete(t); });
  adminSessions.forEach((v, s) => { if (Date.now() - v.seen > ADMIN_IDLE || Date.now() - v.at > ADMIN_MAX) adminSessions.delete(s); });
}
setInterval(sweep, 3000);
function refresh(k) { // يوصّل التغيير لكل اللي بالغرفة
  const room = online.get(k)?.room;
  if (!room) return;
  push(k, flags(k));
  push(k, { type: 'me', ...person(k) });
  inRoom(room).filter(o => o !== k).forEach(o => push(o, { type: 'member', ...person(k) }));
}
function block(k) {
  const u = users.get(k);
  if (u.device) blockedDevices.set(u.device, k);
  if (u.ip) blockedIps.set(u.ip, k);
}
function ban(k, reason, message = '', minutes = 0) {
  const until = untilOf(minutes);
  users.get(k).ban = { reason, message, until: until === true ? 0 : until };
  block(k);
  disconnect(k, { type: 'banned', ban: users.get(k).ban });
  persist();
}
function punish(res, k, where) { // باند تلقائي، والأدمن بس بينرفض كلامه
  if (users.get(k)?.admin) return fail(res, 'الكلام غير لائق');
  ban(k, 'ألفاظ غير لائقة (' + where + ')', 'انحظرت تلقائياً. إذا في غلط ابعت للدعم الفني');
  return fail(res, 'انحظرت بسبب ألفاظ غير لائقة', 403);
}
const sendNews = () => online.forEach((_, k) => push(k, { type: 'news', list: news }));

// ---------- المتجر والعملات ----------
const SHOP = {
  glow: { name: 'توهّج سماوي', price: 50 },
  rainbow: { name: 'طيف النيون', price: 150 },
  fire: { name: 'لهب الجحيم', price: 200 },
  ice: { name: 'صقيع الكريستال', price: 250 },
  gold: { name: 'ذهب ملكي', price: 300 },
  snow: { name: 'ثلج متساقط', price: 320 },
  bubbles: { name: 'فقاعات حالمة', price: 350 },
  hearts: { name: 'قلوب متوهجة', price: 380 },
  neon: { name: 'سايبر بانك', price: 400 },
  matrix: { name: 'مطر الماتريكس', price: 450 },
  lightning: { name: 'عاصفة البرق', price: 480 },
  candy: { name: 'كونفيتي الحلوى', price: 520 },
  royal: { name: 'تاج الأرجوان', price: 550 },
  sakura: { name: 'بتلات الساكورا', price: 600 },
  moon: { name: 'قمر ونجوم', price: 650 },
  galaxy: { name: 'سديم المجرة', price: 700 },
  aurora: { name: 'شفق قطبي', price: 750 },
  ocean: { name: 'أمواج المحيط', price: 780 },
  shadow: { name: 'عاصفة الظلام', price: 850 },
  lava: { name: 'حمم بركانية', price: 950 },
  dragon: { name: 'التنين الأسطوري', price: 1000 },
  diamond: { name: 'ألماس قوس قزح', price: 1150 },
  nebula: { name: 'سديم ملون', price: 1250 },
  phoenix: { name: 'أجنحة العنقاء', price: 1300 },
  blackhole: { name: 'ثقب أسود', price: 1600 },
  storm: { name: 'عاصفة المطر', price: 430 },
  autumn: { name: 'أوراق الخريف', price: 470 },
  jelly: { name: 'قناديل البحر', price: 560 },
  comet: { name: 'مذنّبات سماوية', price: 690 },
  vortex: { name: 'دوامة النجوم', price: 820 },
  prism: { name: 'منشور الضوء', price: 890 },
  butterflies: { name: 'فراشات ملونة', price: 990 },
  constellation: { name: 'كوكبة النجوم', price: 1080 },
  fireworks: { name: 'ألعاب نارية', price: 1180 },
  tornado: { name: 'إعصار دوّار', price: 1280 },
  koi: { name: 'بركة الكوي', price: 1420 },
  sunrise: { name: 'شروق الشمس', price: 1550 },
  // تأثيرات حصرية ما تنباع بالمتجر: حضور تراكمي (أسبوع لثلاث سنين) أو منحة مشرف، وتأثيرات الإدارة للمشرفين بس
  pres7: { name: 'شرارة الحضور', price: 0, exclusive: 'presence' },
  pres30: { name: 'سهر الشهر', price: 0, exclusive: 'presence' },
  pres90: { name: 'صديق الموسم', price: 0, exclusive: 'presence' },
  pres180: { name: 'رفيق النصف سنة', price: 0, exclusive: 'presence' },
  pres270: { name: 'نجم تسعة أشهر', price: 0, exclusive: 'presence' },
  pres365: { name: 'أسطورة السنة', price: 0, exclusive: 'presence' },
  pres548: { name: 'حارس السنة ونص', price: 0, exclusive: 'presence' },
  pres730: { name: 'ملك السنتين', price: 0, exclusive: 'presence' },
  pres913: { name: 'الحضور الخالد', price: 0, exclusive: 'presence' },
  pres1095: { name: 'الأسطورة الحية', price: 0, exclusive: 'presence' },
  staffcrown: { name: 'تاج الإدارة', price: 0, exclusive: 'staff' },
  staffshield: { name: 'درع المشرفين', price: 0, exclusive: 'staff' },
  staffsword: { name: 'سيف الحماية', price: 0, exclusive: 'staff' },
  staffeye: { name: 'عين الرقابة', price: 0, exclusive: 'staff' },
  staffseal: { name: 'ختم الأساطير', price: 0, exclusive: 'staff' },
  surreal: { name: 'الرأس السريالي', price: 0, exclusive: 'admin' },
};
// تنظيف بيانات قديمة/معطوبة عند التحميل: قطع سالبة أو NaN، تأثيرات مش بالمتجر، قوائم مش مصفوفات
function sanitizeUser(u) {
  for (const f of ['coins', 'xp', 'msgs', 'presence', 'boosts']) u[f] = Number.isFinite(u[f]) && u[f] > 0 ? Math.floor(u[f]) : 0;
  u.owned = [...new Set((Array.isArray(u.owned) ? u.owned : []).filter(id => typeof id === 'string' && Object.hasOwn(SHOP, id)))];
  if (!u.owned.includes(u.fx)) u.fx = '';
  if (!u.owned.includes(u.pfx)) u.pfx = '';
  u.showOnline = u.showOnline !== false;
  if (!Number.isFinite(u.lastSeenAt) || u.lastSeenAt < 0) u.lastSeenAt = 0;
  for (const f of ['friends', 'requests', 'blocked']) u[f] = Array.isArray(u[f]) ? u[f].filter(x => typeof x === 'string') : [];
  u.clog = (Array.isArray(u.clog) ? u.clog : []).filter(c => c && Number.isFinite(c.n)).slice(0, 15);
  if (!u.dms || typeof u.dms !== 'object' || Array.isArray(u.dms)) u.dms = {};
  if (!u.unread || typeof u.unread !== 'object' || Array.isArray(u.unread)) u.unread = {};
  if (!u.privacy || typeof u.privacy !== 'object' || Array.isArray(u.privacy)) u.privacy = {};
  if (u.status && (typeof u.status !== 'object' || Array.isArray(u.status))) delete u.status;
  u.secLog = (Array.isArray(u.secLog) ? u.secLog : []).filter(c => c && Number.isFinite(c.at)).slice(-30);
  if (!u.emp || typeof u.emp !== 'object' || Array.isArray(u.emp)) u.emp = {};
  u.emp.stats ||= {}; u.emp.claims ||= {}; u.emp.achClaimed ||= {}; u.emp.notices = Array.isArray(u.emp.notices) ? u.emp.notices.slice(-30) : [];
  for (const f of ['bank', 'shards', 'coinsGifted']) u.emp[f] = Number.isFinite(u.emp[f]) && u.emp[f] > 0 ? Math.floor(u.emp[f]) : 0;
  u.emp.titles = Array.isArray(u.emp.titles) ? u.emp.titles.filter(x => typeof x === 'string') : [];
  u.emp.bgs = Array.isArray(u.emp.bgs) ? u.emp.bgs.filter(x => typeof x === 'string') : [];
}
const wallet = u => ({ type: 'wallet', coins: u.coins || 0, owned: u.owned || [], fx: u.fx || '', pfx: u.pfx || '', shop: SHOP, boosts: u.boosts || 0, presence: u.presence || 0, showOnline: u.showOnline !== false, bank: u.emp?.bank || 0, shards: u.emp?.shards || 0 });
// التأثيرات الحصرية: حضور تراكمي من أسبوع لثلاث سنين، وتأثيرات الإدارة للمشرفين بس
const STAFF_FX = ['staffcrown', 'staffshield', 'staffsword', 'staffeye', 'staffseal'];
const PRESENCE = [['pres7', 7], ['pres30', 30], ['pres90', 90], ['pres180', 180], ['pres270', 270], ['pres365', 365], ['pres548', 548], ['pres730', 730], ['pres913', 913], ['pres1095', 1095]];
// 🎉 أحداث المشرف: حدث واحد شغال، يبدّله أو يوقفه الأدمن من اللوحة أو بأمر /event بالشات
const EVENT_DEFS = [
  { id: 'coinrain', name: '🌧️ مطر العملات', desc: 'العملات ×10 لمدة الحدث', mins: 60, coinsMult: 10 },
  { id: 'goldenhour', name: '⭐ الساعة الذهبية', desc: 'عملات ×5 وخبرة كل دقيقة', mins: 60, coinsMult: 5, xpMin: 2 },
  { id: 'xpfountain', name: '🎓 نبع الخبرة', desc: 'خبرة سلبية كل دقيقة للي متصل', mins: 60, xpMin: 5 },
  { id: 'presenceparty', name: '⏳ سباق الحضور', desc: 'وقت الحضور يمشي ×5 (للأسبوع والسنين أسرع)', mins: 60, presenceMult: 5 },
  { id: 'giftrain', name: '🎁 مطر الهدايا', desc: 'هدية عملات إضافية كل دقيقة', mins: 30, giftMin: 25 },
  { id: 'luckyhour', name: '🍀 الساعة المحظوظة', desc: 'فرصة جائزة كبيرة كل دقيقة', mins: 60, lucky: true },
  { id: 'shop60', name: '🛒 مزاد المتجر الكبير', desc: 'خصم 60% على تأثيرات المتجر', mins: 60, discount: 0.4 },
  { id: 'fastchat', name: '💨 شات سريع', desc: 'إلغاء الوضع البطيء بكل الغرف', mins: 60, slowOff: true },
  { id: 'musicparty', name: '🎶 حفل الأغاني', desc: 'الأغاني تتكرر تلقائياً وبدون حد طلبات', mins: 60, musicLoop: true, noMusicLimit: true },
  { id: 'boostday', name: '🚀 يوم البوست', desc: 'سعر البوست نص الثمن (50 ألف)', mins: 120, boostHalf: true },
];
let activeEvent = null; // {id, endsAt, by}
const eventDef = id => EVENT_DEFS.find(e => e.id === id);
const pubEvent = () => {
  if (!activeEvent) return null;
  const d = eventDef(activeEvent.id);
  return d ? { ...d, endsAt: activeEvent.endsAt, by: activeEvent.by } : null;
};
const evFlag = (f, fb) => { const e = pubEvent(); return e && e.endsAt > Date.now() ? (e[f] ?? fb) : fb; };
function broadcastEvent(text) {
  const msg = { type: 'event', event: pubEvent(), defs: EVENT_DEFS };
  online.forEach((_, k) => push(k, msg));
  if (text) online.forEach((_, k) => push(k, { type: 'alert', text }));
}
function startEvent(id, mins, by) {
  const d = eventDef(id);
  if (!d) return 'الحدث مش موجود';
  const m = Math.max(1, Math.min(1440, Math.trunc(+mins) || d.mins));
  activeEvent = { id, endsAt: Date.now() + m * 60000, by: by || '' };
  broadcastEvent('🎉 بدأ حدث «' + d.name + '» لمدة ' + m + ' دقيقة: ' + d.desc);
  return '';
}
function stopEvent() {
  if (!activeEvent) return;
  activeEvent = null;
  broadcastEvent('🏁 خلص الحدث، رجعت الأمور لطبيعتها');
}
// 🤖 بوت سوالف AI + بوت الدعم + أوامر / بالشات
const supportBot = new Map(); // key -> {step, cat}
function botSay(room, text) {
  const msg = { type: 'chat', id: 'bot', name: '🤖 سوالف AI', av: 0, fx: '', text: String(text).slice(0, 1500), at: Date.now(), bot: true };
  history.set(room, [...(history.get(room) || []), msg].slice(-50));
  inRoom(room).forEach(k => push(k, msg));
}
function aiAnswer(raw) {
  const q = String(raw || '').trim().slice(0, 200), t = q.toLowerCase();
  if (!q) return 'اسألني أي شي وأنا أجاوبك 🤖';
  if (/^(سلام|هلا|مرحبا|هاي|صباح|مساء)/.test(t)) return 'هلا فيك! 👋 أنا بوت سوالف الذكي. اسألني عن التطبيق (العملات، التأثيرات، الأغاني، الشاشة، الأصدقاء) أو أي سؤال عام.';
  if (/شكرا|مشكور/.test(t)) return 'العفو! 😊 لو احتجت شي أنا موجود — جرّب /ai واسألني أي شي.';
  // حساب سريع: 12 × 8، 100/4، جمع ٥ و ٣...
  const ar = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const expr = (ar(q).match(/[0-9][0-9\s\.\+\-\*\/\(\)×÷%]*/)?.[0] || '').trim();
  if (expr && /[+\-×÷*/]/.test(expr) && expr.replace(/[0-9\s\.\+\-\*\/\(\)×÷%]/g, '').length === 0) {
    try { const v = Function('return (' + expr.replace(/×/g, '*').replace(/÷/g, '/') + ')')(); if (Number.isFinite(v)) return 'الناتج = ' + (Math.round(v * 100) / 100); } catch {}
  }
  if (/كم الساعة|الوقت|الساعة كم/.test(t)) return 'الوقت عندي هلا: ' + new Date().toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });
  if (/اليوم|التاريخ|ايش اليوم|ما هو اليوم/.test(t)) return 'اليوم: ' + new Date().toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (/نكتة|اضحك|مزحة/.test(t)) return ['ليش الكمبيوتر بارد؟ لأنه عنده ويندوز 😄', 'مرة واحد راح للدكتور قاله: يا دكتور كل ما أشرب قهوة بتوجعني عيني. قاله الدكتور: طلّع الملعقة من الكاسة 😂', 'ليش الطالب وقع من الطيارة؟ ما كان مربوط بحزام الأمان... لا بسيطة، الطيارة واقفة 😜'][Math.floor(Math.random() * 3)];
  if (/عملات|قطع|فلوس|اكسب|اربح/.test(t)) return '🪙 العملات: كل دقيقة وانت متصل تاخذ قطعة (وأكثر أيام الأحداث)، الحضور بالغرف والشات يرفع خبرتك، والتأثيرات الحصرية تنفتح مع طول الحضور. البوست الكبير بـ 100 ألف قطعة من الإعدادات 🚀';
  if (/تأثير|ايفيكت|متجر|اشتري/.test(t)) return '✨ المتجر بالإعدادات: اشتري التأثيرات بالعملات وفعّلها على اسمك. تأثيرات الحضور (أسبوع لثلاث سنين) حصرية ما تنباع، وتأثيرات الإدارة للمشرفين بس. البروفايل العام له تأثير مستقل تختاره من الإعدادات 🖼️';
  if (/بوست|boost/.test(t)) return '🚀 البوست شارة مستوى جنب اسمك: سعره 100 ألف قطعة (وممكن يصير 50 ألف بأحداث البوست)، وكل بوست يرفع مستواك ويعطيك خبرة.';
  if (/حضور|اسبوع|سنة|سنين/.test(t)) return '⏳ الحضور التراكمي محسوب بالدقائق وانت متصل: أسبوع، شهر، 90 يوم... لحد 3 سنين (1095 يوم)، وكل مستوى يفتح تأثير حصري. تقدر تشوف تقدّمك من الإعدادات والبروفايل.';
  if (/شاشة|شير|مشاركة/.test(t) && /جودة|واضح|720|1080/.test(t)) return '📺 جودة الشاشة من الإعدادات: 720 أو 1080، وفريمات 30 أو 60. وإنت عم تشارك بتشوف شاشتك بنفسك كمان، وغيرك بيشوفها بحجمه الكبير.';
  if (/مايك|صوت مسكر|سماعة|مسكر/.test(t)) return '🎙️ زر المايك (M) يشغّل/يطفّي صوتك، وزر السماعة (V) يسكّر/يفتح الصوت عندك. جنب اسمك بالغرفة بيظهر 🔇 إذا المايك مطفّي و🔈 إذا الصوت مسكّر عندك.';
  if (/اغنية|أغنية|يوتيوب|music|تكرار/.test(t)) return '🎶 شغّل أي أغنية من يوتيوب بالغرفة، وفعّل زر التكرار 🔁 عشان تعيد نفسها. بأحداث مثل «حفل الأغاني» التكرار يشتغل تلقائياً وبدون حد.';
  if (/صديق|اصدقاء|أصدقاء|اكلم|أكلم/.test(t)) return '👥 الأصدقاء من زر الناس باللوحي (فوق) أو من البروفايل: ابحث بالاسم، ابعت طلب، وبعدها تقدر تفتح شات خاص ومكالمات. الحالة (متصل/غير متصل) تقدر تخفيها من الإعدادات.';
  if (/بروفايل|حسابك|حسابك العام/.test(t)) return '👤 البروفايل العام: أي واحد مسجل يقدر يفتحه من اسمك، وفيه تأثيراتك وبوستك وأيام حضورك وحالتك. تأثير البروفايل يختلف عن تأثير الاسم وتختاره من الإعدادات.';
  if (/دعم|بلاغ|مشكلة|شكوى/.test(t)) return '🛠️ الدعم الفني: افتح الإعدادات ← الدعم الفني 🎧، اختر نوع البلاغ (مستخدم/تقنية/حساب/اقتراح) واكتب التفاصيل، وبعدها انتظر رد المشرف. وتقدر تسألني أنا فوراً بالخيار الخامس.';
  if (/حدث|احداث|مضاعف/.test(t)) return '🎉 أحداث المشرف: مثل مطر العملات ×10، الساعة الذهبية للخبرة، خصم المتجر 60%، شات سريع بدون بطء، وحفل أغاني. شريط الحدث يظهر لك فوق الشات، والمشرف يبداها بزر أو بأمر /event.';
  if (/امر|اوامر|\/help|كيف اكتب/.test(t)) return '⌨️ أوامر الشات: اكتب «/» وبتطلع لك القائمة. الكل يقدر يستخدم /ai و /help، والمشرف عنده أوامر إضافية للأحداث والإعلانات والإشراف.';
  if (/اختصار|كيبورد|لوحة/.test(t)) return '⌨️ الاختصارات: M للمايك، V للسماعة، C للشات، Ctrl+M أو Ctrl+Shift+M للمايك، وCtrl+Shift+S لمشاركة الشاشة.';
  if (/كلمة سر|باسوورد|نسيت/.test(t)) return '🔐 كلمة السر ما بقدر أسترجعها لك ولا أغيّرها من هون. تأكد من الاسم وكلمة السر، ولو نسيتها كلياً تواصل مع المشرف من الدعم (من حساب تاني مؤقتاً لو تقدر).';
  if (/عاصمة (\S+)/.test(t)) { const ctry = t.match(/عاصمة\s+(\S+)/)[1].replace(/؟$/, ''); const cap = { الاردن: 'عمّان', الأردن: 'عمّان', فلسطين: 'القدس', مصر: 'القاهرة', السعودية: 'الرياض', العراق: 'بغداد', سوريا: 'دمشق', لبنان: 'بيروت', الامارات: 'أبوظبي', قطر: 'الدوحة', الكويت: 'مدينة الكويت', اليمن: 'صنعاء', السودان: 'الخرطوم', ليبيا: 'طرابلس', المغرب: 'الرباط', الجزائر: 'الجزائر', تونس: 'تونس', عمان: 'مسقط', البحرين: 'المنامة', تركيا: 'أنقرة', امريكا: 'واشنطن', بريطانيا: 'لندن', فرنسا: 'باريس', المانيا: 'برلين', اليابان: 'طوكيو', الصين: 'بكين', الهند: 'نيودلهي' }[ctry]; if (cap) return 'عاصمة ' + ctry + ' هي ' + cap + ' 🏛️'; }
  if (/جاذبية/.test(t)) return '🌍 الجاذبية هي قوة الشد بين الأجسام بسبب كتلتها؛ على الأرض هي اللي تخليك ثابت وتنزل الأشياء لتحت.';
  if (/شمس|نجم/.test(t)) return '☀️ الشمس نجم في مركز نظامنا الشمسي، وكتلتها 99.86% من النظام كله، وهي مصدر الضوء والحرارة للأرض.';
  if (/ماء|مي/.test(t)) return '💧 الماء مركب من هيدروجين وأكسجين (H₂O)، ويغطي حوالي 71% من سطح الأرض، وهو أساس الحياة.';
  if (/ضجر|زهق|ملل/.test(t)) return 'جرّب: افتح غرفة جديدة باسم فكرة حلوة، شغّل أغنية، وادعُ أصدقاءك. أو اسألني نكتة 😄';
  if (/مهام|مهمة يومية/.test(t)) return '📋 المهام اليومية: 16 مهمة، كل يوم تطلع لك 5 عشوائية بزر 🏰 الإمبراطورية، وبكل مهمة مكافأة قطع. كمّل المهمة وسلّمها قبل آخر اليوم.';
  if (/إنجاز|انجاز|ألقاب|لقب/.test(t)) return '🏆 الإنجازات: 40 إنجازاً (أول هدية، المبارز، ملك الحظ...) بتلاقيهم بتبويب «إنجازات» بالإمبراطورية 🏰، ومكافآتهم ألقاب وخلفيات بروفايل تظهر 🏅 جنب اسمك.';
  if (/عشيرة|عشائر|كلان/.test(t)) return '🏰 العشائر: أنشئ عشيرة بـ 5,000 قطعة من تبويب «العشيرة» بالإمبراطورية، ادعُ غيرك ينضم، تبرعوا بنقاط، ورقّي الأعضاء لكبار. وسم العشيرة [XYZ] بيبين جنب اسمك بالغرفة وبروفايلك.';
  if (/حيوان|أليف|تبنّي|تبني/.test(t)) return '🐾 الحيوان الأليف: تبنّى واحد من 8 أنواع من تبويب «حيواني» بالإمبراطورية، وأكّله والعب معه وخلّيه ينام، وكل ما كبر مستوى رفع خبرتك.';
  if (/بنك|فائدة|وديعة|اودع|أودع/.test(t)) return '🏦 البنك: أودع من تبويب «البنك والسوق» وكل يوم يجيك 1% زيادة (لحد 30 يوم). اسحب متى ما بدك، والفائدة تنزل لما يتجمع يوم كامل.';
  if (/كبسولة|شظية|شظايا/.test(t)) return '💊 الكبسولات: افتح كبسولة (برونزية/فضية/ملكية) من السوق، ممكن يطلع لك تأثير عشوائي أو شظايا. 30 شظية تصنع أي تأثير من المتجر — بس الحصريات ما بتجي من الكبسولات أبداً.';
  if (/خمّن|خمن|تخمين/.test(t)) return '🎲 خمّن الرقم: لعبة برهان 1-100، عندك 6 محاولات، وكل ما علا رهانك كبرت جائزتك. هي موجودة بتبويب «ألعاب» بالإمبراطورية 🏰.';
  if (/حجر ورقة مقص|مبارزة|تحدي.*رهان/.test(t)) return '⚔️ المبارزات: من أي غرفة تحدّى عضو بحجر ورقة مقص وبرهان قطعة. الطرفين يختاروا سراً، والفايز بياخذ الحصتين. وإذا ما رد الخصم خلال 5 دقايق بتترجع حصتك.';
  if (/لعبة الحروف|لعبة حروف|خمّني الكلمة|شنق/.test(t)) return '🔤 لعبة الحروف بالغرفة: الكل يخمّن كلمة مخفية حرف حرف (26 تصنيفاً و718 كلمة). صاحب الغرفة أو أي عضو يقدر يبدأها، واللي يحل الكلمة ياخذ قطعة.';
  if (/سلم الأسئلة|سلم الاسئلة|أسئلة.*مكافأة|اسئلة.*مكافأة/.test(t)) return '🧠 سلم الأسئلة: كل إجابة صح تكبّر رصيدك (40، 100، 200...)، وإجابة غلط تصفّر كل شي. انسحب بـ«سحب الأرباح» قبل ما تخاطر بالزيادة.';
  if (/سلسلة|ستريك|دخول يومي/.test(t)) return '🔥 سلسلة الدخول: ادخل كل يوم واقبض مكافأة متصاعدة من تبويب «البنك والسوق» (تبدأ 100 قطعة وتكبر مع الأيام المتتالية). يوم ينقطع تنعاد من الأول.';
  if (/إهداء|اهداء|أهدي|اهدي/.test(t)) return '🎁 الإهداء: من تبويب البنك والسوق ابعت قطع لأي مستخدم، بتوصل بعمولة 5% بس. وبتفتح لك إنجازات مثل «أول هدية» و«الكريم».';
  if (/خلفيات بروفايل|خلفية بروفايل|خلفية/.test(t)) return '🖼️ خلفيات البروفايل: 12 خلفية (غروب، محيط، مجرة...) بتنفتح من الإنجازات والمكافآت، وتركّبها على بروفايلك العام من الإمبراطورية — وبتظهر جنب تأثير بروفايلك.';
  if (/رفع يد|ارفع يدي|تفاعل/.test(t)) return '✋ بالغرفة: ارفع يدك ✋ من أزرار الغرفة وبيبين جنب اسمك، وابعت تفاعلات حية (❤️🔥👏) تطير قدام الكل. مفيدة تطلب دورك بالغناء أو الكلام.';
  if (/قائمة.*أغاني|قائمة الاغاني|دور.*أغنية|queue/.test(t)) return '🎵 قائمة الأغاني: ضيف أغاني للقائمة من مشغّل الغرفة، وصاحب الغرفة أو المشرف يبدّل لـ«التالي» ويفضّي القائمة. أغنيتك بتجي بدورها.';
  if (/متصدرين|متصدر|الأوائل|لوحة الشرف/.test(t)) return '👑 المتصدرون (أغنى/أطول حضور/أعلى مستوى) موجودين بالإمبراطورية 🏰. نافس وانزل باسمك بالقائمة!';
  if (/غرفة|غرف/.test(t)) return '🚪 الغرف: من اللوبي تشوف كل الغرف المفتوحة (المقفلة 🔒 بدها كلمة سر)، وتقدر تنشئ غرفة بكلمة سر اختيارية. كل غرفة تسع 8 أشخاص، وصاحبها بيقدر يطرد ويموّت. جوا الغرفة عندك شات وصوت وشاشة وألعاب جماعية.';
  const names = { محمد: 'نبي الإسلام ﷺ، ومعناه المُحمَّد الممدوح', احمد: 'معناه الأكثر حمداً وثنائاً على الله', عمر: 'معناه الحياة والعمارة والعُمر الطويل', علي: 'معناه الرفعة والعلوّ', يوسف: 'معناه الحُزن الذي يُنسى... وهو اسم نبي كريم', مريم: 'معناه الخادمة المخلصة، وهو اسم سيدتنا مريم عليها السلام', فاطمة: 'معناها التي تفطم نفسها عن الدنيا', خالد: 'معناه الخالد الأبدي', حسن: 'معناه الجمال والحُسن', سارة: 'معناه الأميرة والسيدة' };
  const nm = Object.keys(names).find(n => t.includes('معنى') && t.includes(n));
  if (nm) return 'الاسم «' + nm + '»: ' + names[nm] + '.';
  const tr = { hello: 'مرحبا', hi: 'أهلاً', 'thank you': 'شكراً', thanks: 'شكراً', love: 'حب', school: 'مدرسة', cat: 'قطة', dog: 'كلب', water: 'ماء', book: 'كتاب', friend: 'صديق' };
  const en = t.replace(/what is|what does|mean|translate|ترجمة|معنى/g, '').trim();
  if (tr[en]) return '«' + en + '» بالإنجليزي معناها بالعربي: ' + tr[en] + '.';
  const fb = [
    'سؤال حلو! 🤖 أنا بوت سوالف المحلي: أجاوب فوراً عن التطبيق (العملات، التأثيرات، الأحداث، الأغاني، الشاشة، الأصدقاء، البروفايل، الدعم، العشائر، البنك) وعن حسابات ومعلومات عامة. جرّب تعيد صياغته بكلمات أوضح، أو اسألني: «كيف أكسب عملات؟» / «احسب ٢٥ × ٤» / «عاصمة مصر».',
    'ممم، هالسؤال برا اللي أعرفه محلياً 🤔 بس أقدر أساعدك بأي شي عن سوالف: العملات والتأثيرات والبروفايل، المهام والإنجازات والعشائر 🏰، البنك والكبسولات، الألعاب (حروف، مبارزات، سلم أسئلة)، الأغاني والشاشة والأصدقاء. اسألني عن واحد منهم!',
    'ما وصلت لجواب دقيق لهالسؤال بعد 😅 جرّب تقسّمه أو تعيد صياغته، أو اكتب /help لتشوف أوامري. وأقدر أحسب لك وأعطيك معلومات عامة — بس اسأل!',
    'ههه، هذا السؤال صعب عليّ بدون إنترنت 🤖 أجوبتي المحلية فورية وبتخص سوالف والأسئلة العامة البسيطة. جرّب: «كيف أكسب عملات؟» / «وين ألاقي العشائر؟» / «كيف أفعّل تأثير بروفايلي؟»'
  ];
  return fb[[...t].reduce((n, c) => n + c.charCodeAt(0), 0) % fb.length];
}
function runSlash(key, text, res) {
  const u = users.get(key), room = online.get(key)?.room;
  if (!u || !room) return false;
  const parts = text.slice(1).trim().split(/\s+/).filter(Boolean), cmd = (parts[0] || '').toLowerCase(), rest = parts.slice(1);
  const pub = ['ai', 'help', 'online'];
  const adminOnly = ['event', 'events', 'event-stop', 'announce', 'kick', 'mutechat', 'unmutechat', 'mutemic', 'unmutemic', 'ban', 'unban', 'coins', 'givefx', 'stopmusic', 'loop'];
  if (!pub.includes(cmd) && !adminOnly.includes(cmd)) { fail(res, 'أمر غير معروف، اكتب /help', 404); return true; }
  if (adminOnly.includes(cmd) && !u.admin) { fail(res, 'هالأمر للمشرفين بس 🛡️', 403); return true; }
  const byName = name => { const n = String(name || '').trim().replace(/^@/, ''); return [...users].find(([, x]) => x.name === n)?.[0] || null; };
  const done = txt => { botSay(room, txt); send(res, 200, {}); return true; };
  if (cmd === 'ai') return done(rest.length ? aiAnswer(rest.join(' ')) : 'اكتب سؤالك بعد الأمر، مثال: /ai كيف أكسب عملات؟');
  if (cmd === 'help') return done('⌨️ أوامر سوالف:\n• /ai <سؤالك> — اسأل الذكاء الاصطناعي 🤖\n• /online — مين متصل هلا\n• /help — هالقائمة' + (u.admin ? '\n🛡️ للمشرفين: /event <id> [دقائق] • /events • /event-stop • /announce <نص> • /kick @الاسم • /mutechat @الاسم [دقائق] • /mutemic @الاسم [دقائق] • /unmutechat|unmutemic @الاسم • /ban @الاسم | دقائق | سبب • /unban @الاسم • /coins @الاسم <المبلغ> • /givefx <effectId> @الاسم • /stopmusic • /loop on|off' : ''));
  if (cmd === 'online') { const n = [...online.values()].filter(x => x.res && !x.res.writableEnded).length; return done('👥 المتصلين هلا: ' + n + ' (بغرفهم وباللوبي)'); }
  if (cmd === 'events') return done('🎉 الأحداث المتاحة:\n' + EVENT_DEFS.map(e => '/event ' + e.id + ' — ' + e.name + ': ' + e.desc).join('\n') + (activeEvent ? '\n▶️ الشغال هلا: ' + (eventDef(activeEvent.id)?.name || activeEvent.id) + ' لحد ' + new Date(activeEvent.endsAt).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }) : '\nما في حدث شغال هلا'));
  if (cmd === 'event') { const id = (rest[0] || '').toLowerCase(), mins = +rest[1] || 0; const err = startEvent(id, mins, u.name); return err ? done('❌ ' + err + '. اكتب /events لتشوف الأحداث') : done('🎉 بدأنا حدث «' + eventDef(id).name + '»! ' + eventDef(id).desc); }
  if (cmd === 'event-stop') { stopEvent(); return done('🏁 وقّفنا الحدث الحالي'); }
  if (cmd === 'announce') { const tx = rest.join(' '); if (!tx) { fail(res, 'اكتب نص الإعلان بعد الأمر', 400); return true; } online.forEach((_, k) => push(k, { type: 'alert', text: '📣 ' + tx })); return done('📣 تم إرسال الإعلان لكل المتصلين'); }
  if (cmd === 'stopmusic') { music.delete(room); sendMusic(room); return done('⏹️ وقّفنا الأغنية'); }
  if (cmd === 'loop') { const s = music.get(room); if (!s) return done('ما في أغنية شغالة'); s.loop = rest[0] !== 'off'; inRoom(room).forEach(k => push(k, { type: 'music', music: s })); return done('🔁 التكرار صار: ' + (s.loop ? 'شغال' : 'مطفّي')); }
  // أوامر تستهدف مستخدم بالاسم
  let mins = 5, targetName = rest.join(' ');
  const lastNum = rest.length > 1 && /^\d+$/.test(rest[rest.length - 1]);
  if (cmd === 'coins') { const amt = Math.trunc(+rest[rest.length - 1]); targetName = rest.slice(0, -1).join(' '); const tk = byName(targetName); if (!tk || !Number.isFinite(amt) || !amt) { fail(res, 'الصيغة: /coins @الاسم <المبلغ>', 400); return true; } const tu = users.get(tk); tu.coins = Math.max(0, (tu.coins || 0) + amt); persist(); push(tk, wallet(tu)); return done('🪙 عطينا ' + tu.name + ' ' + amt + ' قطعة (رصيده هلا ' + tu.coins + ')'); }
  if (cmd === 'givefx') { const fx = (rest[0] || '').toLowerCase(); const tk = byName(rest.slice(1).join(' ')); if (!tk || !Object.hasOwn(SHOP, fx)) { fail(res, 'الصيغة: /givefx <effectId> @الاسم', 400); return true; } grantFx(tk, fx, '🎁 المشرف عطاك تأثير «' + SHOP[fx].name + '» من أمر /givefx'); return done('🎁 عطينا ' + users.get(tk).name + ' تأثير ' + SHOP[fx].name); }
  if (['ban'].includes(cmd)) { const seg = text.slice(1).split('|').map(s => s.trim()); const namePart = (seg[0] || '').replace(/^\S+\s*/, ''); const tk = byName(namePart); if (!tk) { fail(res, 'الصيغة: /ban @الاسم | الدقائق (0=دائم) | السبب', 400); return true; } if (tk === key) { fail(res, 'ما تقدر تبند حالك', 400); return true; } ban(tk, (seg[2] || 'أمر مشرف').slice(0, 100), 'بندك المشرف: ' + (seg[2] || ''), Math.max(0, Math.trunc(+seg[1]) || 0)); return done('🚫 تم بند ' + namePart + ' (' + (seg[1] || '0') + ' دقيقة)'); }
  if (lastNum && ['mutechat', 'mutemic'].includes(cmd)) { mins = Math.trunc(+rest[rest.length - 1]); targetName = rest.slice(0, -1).join(' '); }
  const tk = byName(targetName);
  if (!tk) { fail(res, 'ما لقيت مستخدم بهالاسم. الصيغة: /' + cmd + ' @الاسم', 404); return true; }
  if (tk === key && cmd !== 'coins') return done('ما بنقدر نطبّق هالأمر على حالك 😅');
  const tu = users.get(tk);
  if (cmd === 'kick') { const r = rooms.get(room); if (r) r.kicked = { ...r.kicked, [tk]: Date.now() }; leaveRoom(tk); push(tk, { type: 'lobby', note: u.name + ' طردك من الغرفة' }); persist(); return done('🦶 انطرد ' + tu.name + ' من الغرفة'); }
  if (cmd === 'mutechat' || cmd === 'mutemic') { tu[cmd === 'mutechat' ? 'muteChat' : 'muteVoice'] = untilOf(Math.max(1, mins)); persist(); refresh(tk); return done('🤐 سكتنا ' + tu.name + ' لـ ' + mins + ' دقيقة'); }
  if (cmd === 'unmutechat' || cmd === 'unmutemic') { tu[cmd === 'unmutechat' ? 'muteChat' : 'muteVoice'] = false; persist(); refresh(tk); return done('🔊 رجّعنا صوت ' + tu.name); }
  if (cmd === 'unban') { delete tu.ban; persist(); return done('✅ فكينا البند عن ' + tu.name); }
  return false;
}
function grantFx(k, id, note) {
  const u = users.get(k);
  if (!u || !Object.hasOwn(SHOP, id)) return false;
  u.owned ||= [];
  if (!u.owned.includes(id)) u.owned.push(id);
  persist();
  push(k, wallet(u));
  if (note) push(k, { type: 'note', text: note });
  return true;
}
function deleteAccount(k) {
  if (!users.has(k)) return;
  disconnect(k, { type: 'logout', note: 'انحذف حسابك بسبب اسم غير لائق' });
  revoke(k);
  users.delete(k);
  persist();
}
// كل دقيقة قطعة ذهبية لكل واحد متصل (حساب واحد = قطعة وحدة حتى لو فاتح كذا تبويب)
setInterval(() => {
  if (activeEvent && activeEvent.endsAt <= Date.now()) stopEvent();
  const ev = pubEvent();
  let any = false;
  online.forEach((c, k) => {
    const u = users.get(k);
    if (!c.res || !u || u.ban) return;
    u.coins = (u.coins || 0) + (ev?.coinsMult || 1) + (ev?.giftMin || 0);
    if (ev?.xpMin) u.xp = (u.xp || 0) + ev.xpMin;
    u.presence = (u.presence || 0) + 60 * (ev?.presenceMult || 1); // وقت الحضور التراكمي (بالثواني) — باب التأثيرات الحصرية
    if (ev?.lucky && Math.random() < 0.18) { u.coins = (u.coins || 0) + 50; setTimeout(() => push(k, { type: 'note', text: '🍀 حظك الحلو! ربحت 50 قطعة من الساعة المحظوظة' }), 0); }
    any = true;
    for (const [fid, days] of PRESENCE) {
      if (u.presence >= days * 86400 && !(u.owned || []).includes(fid)) {
        grantFx(k, fid, '👑 من طول حضورك (' + days + ' يوم) انفتحلك تأثير حصري: «' + SHOP[fid].name + '»');
        break;
      }
    }
    push(k, wallet(u));
  });
  if (any) persist();
}, +process.env.COIN_MS || 60000);

function renameUser(from, name, note) {
  const to = keyOf(name), u = users.get(from);
  if (!ARABIC_RE.test(name)) return 'الاسم لازم يكون بالعربي';
  if (isBad(name)) return 'الاسم غير لائق';
  if ((to !== from && users.has(to)) || nameTaken(name, from)) return 'الاسم محجوز';
  disconnect(from, note && { type: 'logout', note });
  revoke(from);
  u.name = name;
  if (to === from) return;
  users.delete(from);
  users.set(to, u);
  if (tickets.has(from)) { tickets.set(to, tickets.get(from)); tickets.delete(from); }
  for (const map of [blockedDevices, blockedIps]) map.forEach((v, k) => v === from && map.set(k, to));
  rooms.forEach(r => {
    if (r.owner === from) r.owner = to;
    if (r.muted && Object.hasOwn(r.muted, from)) { r.muted[to] = r.muted[from]; delete r.muted[from]; }
    if (r.kicked && Object.hasOwn(r.kicked, from)) { r.kicked[to] = r.kicked[from]; delete r.kicked[from]; }
    if (Array.isArray(r.private)) r.private = r.private.map(x => x === from ? to : x);
  });
  // البيانات الاجتماعية بترتبط بمفتاح الحساب: الأصدقاء، الطلبات، الحظر، الرسائل الخاصة والبلاغات لازم تترحل كمان
  users.forEach((w, wk) => {
    for (const f of ['friends', 'requests', 'blocked'])
      if (Array.isArray(w[f])) w[f] = [...new Set(w[f].map(x => x === from ? to : x))].filter(x => x !== wk);
    if (w.dms && Object.hasOwn(w.dms, from)) {
      const convo = w.dms[from];
      delete w.dms[from];
      w.dms[to] = [...(w.dms[to] || []), ...(Array.isArray(convo) ? convo : [])].sort((x, y) => (x.at || 0) - (y.at || 0)).slice(-60);
    }
    if (w.unread && Object.hasOwn(w.unread, from)) { w.unread[to] = (w.unread[to] || 0) + (w.unread[from] || 0); delete w.unread[from]; }
  });
  extra.reports.forEach(r => { if (r.from === from) r.from = to; if (r.target === from) r.target = to; });
}
function renameRoom(from, to) {
  if (!rooms.has(from)) return 'الغرفة غير موجودة';
  if (to.length < 2 || isBad(to)) return 'اسم غير صالح';
  if (rooms.has(to)) return 'في غرفة بنفس الاسم';
  const inside = inRoom(from);
  for (const map of [rooms, history, music]) if (map.has(from)) { map.set(to, map.get(from)); map.delete(from); }
  inside.forEach(k => { online.get(k).room = to; push(k, { type: 'roomName', room: to }); });
  sendRooms();
}

async function findSong(q) {
  const link = q.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/);
  if (link) {
    const info = await fetch('https://www.youtube.com/oembed?format=json&url=https://youtu.be/' + link[1], { signal: AbortSignal.timeout(8000) }).then(r => r.json()).catch(() => ({}));
    return { id: link[1], title: info.title || 'رابط يوتيوب' };
  }
  if (!YOUTUBE_API_KEY) return { error: 'البحث بالاسم مش مفعّل، الصق رابط يوتيوب' };
  const url = 'https://www.googleapis.com/youtube/v3/search?' + new URLSearchParams({ part: 'snippet', type: 'video', videoEmbeddable: 'true', maxResults: '1', q, key: YOUTUBE_API_KEY });
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!r?.ok) return { error: 'البحث مش شغال هلأ، الصق رابط يوتيوب' };
  const item = (await r.json()).items?.[0];
  if (!item) return { error: 'ما لقيت الأغنية' };
  const marks = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' };
  return { id: item.id.videoId, title: item.snippet.title.replace(/&(amp|quot|#39|lt|gt);/g, m => marks[m]) };
}
const roomList = () => [...rooms].filter(([, r]) => !r.private).map(([name, r]) => {
  const mem = inRoom(name);
  return { name, locked: !!r.password, count: mem.length, full: mem.length >= 8, owner: users.get(r.owner)?.name || '', at: r.at || 0, members: mem.map(k => users.get(k)?.name).filter(Boolean).slice(0, 8) };
});
const tickets1 = new Map(); // تذاكر اتصال لمرة وحدة
const rings = new Map(); // المتصل عليه -> {from, timer}
const sendOnline = () => { const msg = { type: 'online', list: [...online.keys()].map(person) }; online.forEach((_, k) => push(k, msg)); };
function endRing(to, note) {
  const ring = rings.get(to);
  if (!ring) return;
  clearTimeout(ring.timer);
  rings.delete(to);
  push(to, { type: 'ringEnd', note: '' });
  push(ring.from, { type: 'ringEnd', note });
}
const sendRooms = () => { const msg = { type: 'rooms', list: roomList() }; online.forEach((_, k) => push(k, msg)); };

function leaveRoom(key) {
  const c = online.get(key);
  if (!c?.room) return;
  const room = c.room;
  c.room = null;
  inRoom(room).forEach(k => push(k, { type: 'left', ...person(key) }));
  if (!inRoom(room).length) music.delete(room);
  if (rooms.get(room)?.private) { // المكالمة الخاصة بتخلص لما واحد يطلع
    inRoom(room).forEach(k => { online.get(k).room = null; push(k, { type: 'lobby', note: 'انتهت المكالمة' }); });
    rooms.delete(room);
    history.delete(room);
    music.delete(room);
  }
  sendRooms();
}
function disconnect(key, msg) {
  const c = online.get(key);
  if (!c) return;
  const du = users.get(key);
  if (du) { du.lastSeenAt = Date.now(); du.micOn = false; }
  if (msg) push(key, msg);
  leaveRoom(key);
  clearTimeout(c.timer);
  endRing(key, 'ما رد');
  rings.forEach((ring, to) => ring.from === key && endRing(to, ''));
  online.delete(key);
  c.res?.end();
  sendOnline();
}
const revoke = key => tokens.forEach((v, t) => tokenKey(v) === key && tokens.delete(t));

function login(res, key, welcome, meta = {}) {
  const userTokens = [...tokens].filter(([, v]) => tokenKey(v) === key).sort((a, b) => (a[1]?.at || 0) - (b[1]?.at || 0));
  while (userTokens.length >= 8) tokens.delete(userTokens.shift()[0]);
  const token = crypto.randomBytes(24).toString('base64url');
  const ua = String(meta.ua || '').slice(0, 140);
  tokens.set(sha(token), { key, at: Date.now(), ip: String(meta.ip || '').slice(0, 60), ua });
  const lu = users.get(key);
  if (lu) { lu.secLog = [...(lu.secLog || []), { at: Date.now(), type: 'دخول ناجح', ip: String(meta.ip || '').slice(0, 60), ua }].slice(-30); }
  persist();
  const { name, ban, av, admin } = users.get(key);
  send(res, 200, { token, id: key, name, av: av || 0, ban: ban || null, welcome, admin: !!admin });
}

// ---------- المسارات ----------
const pages = { '/': 'index.html', '/admin': 'admin.html' };

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.length > 100 || String(req.url).length > 500) return fail(res, 'غير موجود', 404);
  const route = req.method + ' ' + url.pathname;
  const ip = ipOf(req);

  // رؤوس الحماية: تمنع تضمين الموقع بإطار، وتحقن السكربتات الغريبة، وتخمين نوع الملف
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'microphone=(self), display-capture=(self), camera=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', csp("'none'"));
  if (req.headers['x-forwarded-proto'] === 'https') res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  if (url.pathname.startsWith('/api/') && limited('ip' + ip, 1500)) return fail(res, 'طلبات كثيرة، استنى دقيقة', 429);

  if (req.method === 'POST' && req.headers.origin && req.headers.host) {
    try {
      if (new URL(req.headers.origin).host !== req.headers.host) return fail(res, 'طلب غير مصرّح به', 403);
    } catch { return fail(res, 'طلب غير مصرّح به', 403); }
  }
  if (req.method === 'POST' && req.headers['sec-fetch-site'] === 'cross-site') return fail(res, 'طلب غير مصرّح به', 403);
  // حماية من برامج سحب الكود: أي أداة تنزيل أو مسح بتاخد رسالة وخلص
  const ua = String(req.headers['user-agent'] || '');
  if (!url.pathname.startsWith('/api/') && /curl|wget|python-requests|python-urllib|scrapy|httpclient|okhttp|libwww-perl|masscan|nmap/i.test(ua)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('ما تقدر يا ضعيف 😎🚫');
  }

  if (route === 'GET /api/avatar') {
    const data = users.get(String(url.searchParams.get('id') || '').slice(0, 40))?.avatar;
    if (!data || !data.includes(',')) return fail(res, 'ما في صورة', 404);
    res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
    return res.end(Buffer.from(data.split(',')[1], 'base64'));
  }

  if (route === 'GET /extras.js') { // واجهة الميزات الإضافية وأزرار الغرفة
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(fs.readFileSync(path.join(__dirname, 'extras-client.js')));
  }

  if (route === 'GET /extras-fx.js') { // تأثيرات كانفس إضافية للمتجر (ملف extras-fx.js مستقل)
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(fs.readFileSync(path.join(__dirname, 'extras-fx.js')));
  }

  if (route === 'GET /bonus.js') {
    if (!bonus) return fail(res, 'غير موجود', 404);
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(bonus.script);
  }

  if (route === 'GET /empire-client.js' || route === 'GET /fortress-client.js') { // واجهة الإمبراطورية والأمان (ملفات مستقلة)
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(fs.readFileSync(path.join(__dirname, route === 'GET /fortress-client.js' ? 'fortress-client.js' : 'empire-client.js')));
  }
  if (route === 'GET /mega-gif.js' || route === 'GET /mega-client.js') { // واجهة الميغا وصانع الـ GIF (ملفات مستقلة)
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(fs.readFileSync(path.join(__dirname, route === 'GET /mega-gif.js' ? 'mega-gif.js' : 'mega-client.js')));
  }

  if (route === 'GET /social.js') {
    if (!social) return fail(res, 'غير موجود', 404);
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(social.script);
  }

  if (route === 'GET /challenge.js') {
    if (!quiz) return fail(res, 'غير موجود', 404);
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(quiz.script);
  }

  if (req.method === 'GET' && Object.hasOwn(pages, url.pathname)) {
    const { html, script } = page(pages[url.pathname]);
    res.setHeader('Content-Security-Policy', csp("'self' " + script));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(html);
  }

  if (route === 'GET /api/events') {
    const id = sha(url.searchParams.get('ticket')), t = tickets1.get(id);
    tickets1.delete(id); // التذكرة لمرة وحدة
    const key = t && t.exp > Date.now() && tokens.has(t.token) ? tokenKey(tokens.get(t.token)) : null;
    if (!key || !users.has(key) || users.get(key).ban) return fail(res, 'سجّل دخول من جديد', 401);
    let c = online.get(key);
    if (!c) online.set(key, c = { room: null });
    clearTimeout(c.timer);
    if (c.res) { push(key, { type: 'replaced' }); c.res.end(); }
    c.res = res;
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
    push(key, { type: 'rooms', list: roomList() });
    push(key, { type: 'news', list: news });
    push(key, { type: 'features', off, event: pubEvent(), defs: EVENT_DEFS });
    push(key, wallet(users.get(key)));
    if (c.room) enterRoom(key, c.room); else push(key, { type: 'lobby' });
    social?.connect(key);
    sendOnline();
    req.on('close', () => {
      if (c.res !== res) return;
      c.res = null;
      c.timer = setTimeout(() => disconnect(key), 8000);
    });
    return;
  }

  // ----- المشرف -----
  if (url.pathname.startsWith('/api/admin/')) {
    if (route === 'GET /api/admin/info') return send(res, 200, { totp: !!TOTP_SECRET });
    if (route === 'POST /api/admin/login') {
      // 5 محاولات غلط كل ربع ساعة. وإذا في هجوم من عناوين كثيرة، كل عنوان غلط مرة بتسكّر عليه
      if (isBlocked('admin' + ip, 5, 900000) || (isBlocked('admin-all', 100, 3600000) && isBlocked('admin' + ip, 1, 900000))) return fail(res, 'محاولات كثيرة، استنى ربع ساعة', 429);
      const body = await readBody(req, 4000);
      const okPass = same(String(body.password ?? ''), ADMIN_PASSWORD);
      const step = TOTP_SECRET ? totpStep(String(body.code ?? '').replace(/\s/g, '')) : 1;
      if (!okPass || !step) {
        hit('admin' + ip, 900000);
        hit('admin-all', 3600000);
        logSec('❌ محاولة دخول مشرف فاشلة', ip, req.headers['user-agent']);
        await new Promise(r => setTimeout(r, 800));
        return fail(res, TOTP_SECRET ? 'كلمة السر أو الرمز غلط' : 'كلمة سر المشرف غلط', 401);
      }
      if (TOTP_SECRET) lastTotpStep = step;
      const session = crypto.randomBytes(32).toString('base64url');
      adminSessions.set(sha(session), { at: Date.now(), seen: Date.now(), ip });
      logSec('✅ دخول مشرف', ip, req.headers['user-agent']);
      return send(res, 200, { session });
    }
    const sid = adminSession(req);
    if (!sid) return fail(res, 'انتهت الجلسة، ادخل من جديد', 401);
    if (route === 'GET /api/admin/data') {
      return send(res, 200, {
        permanent: !!RURL, hasQuiz: !!quiz, backup: backup?.status || null, off, news, secLog, totp: !!TOTP_SECRET, weak: ADMIN_PASSWORD.length < 12, sessions: adminSessions.size, words: words.map(w => ({ id: w, name: w })),
        rooms: [...rooms].filter(([, r]) => !r.private).map(([name, r]) => ({ name, song: music.get(name)?.title || null, password: r.password, owner: users.get(r.owner)?.name || null, online: inRoom(name).map(k => users.get(k)?.name || k), recent: (history.get(name) || []).slice(-15).map(m => ({ name: m.name, text: m.image ? '[صورة]' : m.text, at: m.at })) })),
        users: [...users].map(([id, u]) => ({ id, name: u.name, ban: u.ban || null, muteChat: active(u.muteChat), muteVoice: active(u.muteVoice), admin: !!u.admin, coins: u.coins || 0, fx: u.fx || '', hasAvatar: !!u.avatar, online: online.has(id), room: online.get(id)?.room || null, dmPeers: Object.keys(u.dms || {}).length, dmMsgs: Object.values(u.dms || {}).reduce((n, l) => n + (Array.isArray(l) ? l.length : 0), 0) })),
        reports: extra.reports, audit: extra.audit || [], risk: [...hits].filter(([k]) => !k.startsWith('admin')).map(([k, v]) => ({ k, n: v.length })).sort((a, b) => b.n - a.n).slice(0, 15),
        event: pubEvent(), events: EVENT_DEFS, shop: SHOP,
        tickets: [...tickets].map(([id, messages]) => ({ id, name: users.get(id)?.name || id, messages })),
      });
    }
    if (route === 'GET /api/admin/dms') { // المحادثات الخاصة كلها للإشراف، مع بحث بالاسم أو النص
      const q = norm(url.searchParams.get('q') || '').slice(0, 80);
      const only = String(url.searchParams.get('u') || '').slice(0, 40);
      const convos = [], seen = new Set();
      for (const [a, u] of users) {
        if (!u.dms || typeof u.dms !== 'object') continue;
        for (const b of Object.keys(u.dms)) {
          const pair = [a, b].sort(), pk = pair.join('|');
          if (seen.has(pk)) continue;
          seen.add(pk);
          if (only && pair[0] !== only && pair[1] !== only) continue;
          const list = Array.isArray(u.dms[b]) ? u.dms[b] : [];
          const messages = list.map(m => ({ from: m.f ? a : b, to: m.f ? b : a, t: m.t, at: m.at }));
          const aName = users.get(pair[0])?.name || pair[0], bName = users.get(pair[1])?.name || pair[1];
          if (q && !norm(aName + ' ' + bName + ' ' + messages.map(m => m.t).join(' ')).includes(q)) continue;
          convos.push({ a: pair[0], b: pair[1], aName, bName, messages, lastAt: messages.length ? messages[messages.length - 1].at : 0 });
        }
      }
      convos.sort((x, y) => y.lastAt - x.lastAt);
      return send(res, 200, { convos: convos.slice(0, 100) });
    }
    if (req.method !== 'POST') return fail(res, 'غير موجود', 404);
    const body = await readBody(req, 8000);
    const user = users.get(body.id || body.a);
    if (route === 'POST /api/admin/logout') { adminSessions.delete(sid); return send(res, 200, {}); }
    if (route === 'POST /api/admin/logout-all') { adminSessions.clear(); logSec('🚪 طلّع كل جلسات المشرف', ip); return send(res, 200, {}); }
    if (route !== 'POST /api/admin/reply') { logSec('🛡️ ' + url.pathname.slice(11), ip, user?.name || body.name || body.word || ''); extra.audit = [{ at: Date.now(), action: url.pathname.slice(11), ip, info: String(user?.name || body.name || body.word || '').slice(0, 80) }, ...(extra.audit || [])].slice(0, 200); }
    if (route === 'POST /api/admin/announce') {
      const text = clean(body.text, 300);
      if (!text) return fail(res, 'اكتب الرسالة');
      online.forEach((_, k) => push(k, { type: 'alert', text }));
    } else if (route === 'POST /api/admin/ban') {
      const reason = clean(body.reason, 200), message = clean(body.message, 500);
      if (!user) return fail(res, 'المستخدم غير موجود');
      if (!reason) return fail(res, 'اكتب سبب البند');
      ban(body.id, reason, message, body.minutes);
    } else if (route === 'POST /api/admin/unban' && user) {
      delete user.ban;
      unblock(body.id);
    } else if (route === 'POST /api/admin/reset' && user) {
      const password = String(body.password ?? '');
      if (!strong(password)) return fail(res, STRONG_MSG);
      await setPassword(user, password);
      revoke(body.id);
      disconnect(body.id, { type: 'logout' });
    } else if (route === 'POST /api/admin/coins' && user) {
      const n = Math.trunc(+body.amount);
      if (!Number.isFinite(n) || !n || Math.abs(n) > 1e6) return fail(res, 'رقم غير صالح');
      user.coins = Math.max(0, (user.coins || 0) + n);
      push(body.id, wallet(user));
    } else if (route === 'POST /api/admin/event') {
      const err = startEvent(clean(body.id, 30), Math.trunc(+body.mins) || 0, 'المشرف');
      if (err) return fail(res, err);
    } else if (route === 'POST /api/admin/event-stop') {
      stopEvent();
    } else if (route === 'POST /api/admin/grant-fx' && user) {
      const fx = clean(body.fx, 30);
      if (!Object.hasOwn(SHOP, fx)) return fail(res, 'التأثير مش موجود');
      if (!grantFx(body.id, fx, '🎁 المشرف أعطاك تأثير حصري: «' + SHOP[fx].name + '»')) return fail(res, 'المستخدم غير موجود');
      refresh(body.id);
    } else if (route === 'POST /api/admin/kick' && user) {
      if (!online.get(body.id)?.room) return fail(res, 'مش موجود بغرفة');
      leaveRoom(body.id);
      push(body.id, { type: 'lobby', note: 'المشرف طلّعك من الغرفة' });
    } else if (route === 'POST /api/admin/mute' && user) {
      user[body.kind === 'voice' ? 'muteVoice' : 'muteChat'] = body.on ? untilOf(body.minutes) : false;
      refresh(body.id);
    } else if (route === 'POST /api/admin/rename-user' && user) {
      const name = clean(body.name, 20);
      const error = renameUser(body.id, name, 'المشرف غيّر اسمك إلى "' + name + '"، ادخل فيه بنفس كلمة السر');
      if (error) return fail(res, error);
    } else if (route === 'POST /api/admin/rename-room') {
      const error = renameRoom(body.name, cleanRoom(body.to));
      if (error) return fail(res, error);
    } else if (route === 'POST /api/admin/role' && user) {
      user.admin = !!body.on;
      refresh(body.id);
    } else if (route === 'POST /api/admin/remove-avatar' && user) {
      delete user.avatar;
      user.av = 0;
      refresh(body.id);
    } else if (route === 'POST /api/admin/feature' && FEATURES.includes(body.name)) {
      off[body.name] = !!body.off;
      if (body.name === 'music' && body.off) [...music.keys()].forEach(room => { music.delete(room); sendMusic(room); });
      if (body.name === 'calls' && body.off) [...rings.keys()].forEach(to => endRing(to, OFF_MSG));
      online.forEach((_, k) => { push(k, { type: 'features', off }); refresh(k); });
    } else if (route === 'POST /api/admin/news') {
      const text = clean(body.text, 500);
      const kind = ['update', 'down', 'message'].includes(body.kind) ? body.kind : 'message';
      if (!text) return fail(res, 'اكتب الخبر');
      news = [{ id: crypto.randomUUID(), kind, text, at: Date.now() }, ...news].slice(0, 30);
      sendNews();
      online.forEach((_, k) => push(k, { type: 'alert', text }));
    } else if (route === 'POST /api/admin/report-delete') {
      extra.reports = extra.reports.filter(r => r.id !== body.id);
      persist();
    } else if (route === 'POST /api/admin/news-delete') {
      news = news.filter(n => n.id !== body.id);
      sendNews();
    } else if (route === 'POST /api/admin/word') {
      const word = clean(body.word, 30);
      if (body.remove) words = words.filter(w => w !== word);
      else if (norm(word).replace(/[^\p{L}\p{N}]/gu, '').length < 2) return fail(res, 'اكتب كلمة صحيحة (حرفين على الأقل)');
      else if (!words.includes(word)) words.push(word);
    } else if (route === 'POST /api/admin/stop-music') {
      music.delete(body.name);
      sendMusic(body.name);
    } else if (route === 'POST /api/admin/delete-room') {
      inRoom(body.name).forEach(k => { online.get(k).room = null; push(k, { type: 'lobby', note: 'المشرف حذف الغرفة' }); });
      rooms.delete(body.name);
      history.delete(body.name);
      music.delete(body.name);
      sendRooms();
    } else if (route === 'POST /api/admin/dm-delete') { // حذف رسالة خاصة (من نسختي الطرفين) أو المحادثة كلها إذا ما انبعت at
      const a = String(body.a || '').slice(0, 40), b = String(body.b || '').slice(0, 40);
      if (!a || !b || a === b) return fail(res, 'محادثة غير صالحة');
      const dropOne = (owner, peer) => {
        const u = users.get(owner); if (!u?.dms?.[peer]) return;
        if (body.at == null) { delete u.dms[peer]; return; }
        const list = u.dms[peer], i = list.findIndex(m => m.at === body.at && (body.t == null || m.t === body.t));
        if (i >= 0) list.splice(i, 1);
        if (!list.length) delete u.dms[peer];
      };
      dropOne(a, b); dropOne(b, a);
      for (const [owner, peer] of [[a, b], [b, a]]) { // تنقيص تقريبي لعداد غير المقروء عند المستلم
        const u = users.get(owner);
        if (u?.unread?.[peer] > 0 && body.at != null) u.unread[peer]--;
      }
      persist();
    } else if (route === 'POST /api/admin/reply') {
      const text = clean(body.text, 500);
      if (!tickets.has(body.id) || !text) return fail(res, 'رد غير صالح');
      tickets.get(body.id).push({ from: 'admin', text });
    } else return fail(res, 'غير موجود', 404);
    persist();
    return send(res, 200, {});
  }

  // ----- الحسابات -----
  if (route === 'POST /api/register' || route === 'POST /api/login') {
    if (limited('auth' + ip, 15)) return fail(res, 'محاولات كثيرة، استنى دقيقة', 429);
    const body = await readBody(req, 4000);
    const name = clean(body.name, 20), key = keyOf(name), password = String(body.password ?? '');
    const device = clean(body.device, 64);
    if (!NAME_RE.test(name)) return fail(res, 'الاسم من 3 إلى 20 حرف أو رقم');
    if (password.length < 6 || password.length > 50) return fail(res, 'كلمة السر من 6 إلى 50 خانة');
    if (url.pathname === '/api/register') {
      if (off.register) return fail(res, '🔒 عمل الحسابات مسكّر مؤقتاً', 403);
      if (off.lockdown) return fail(res, '🔒 التسجيل مسكّر بوضع الإغلاق الأمني، جرّب بعدين', 403);
      if (off.strictAuth && password.length < 14) return fail(res, '🛡️ وضع الأمان الصارم: كلمة السر لازم تكون 14 خانة أو أكثر', 403);
      if (!ARABIC_RE.test(name)) return fail(res, 'الاسم لازم يكون بالعربي');
      if (!strong(password)) return fail(res, STRONG_MSG);
      if (blockedDevices.has(device) || blockedIps.has(ip)) return fail(res, '🚫 ممنوع تعمل حساب جديد لأنك مبند', 403);
      if (isBad(name)) {
        if (users.has(key)) deleteAccount(key); // اسم فيه ألفاظ غير لائقة = حذف الحساب
        return fail(res, 'الاسم غير لائق — انحذف الحساب');
      }
      if (users.has(key) || nameTaken(name)) return fail(res, 'الاسم محجوز، اختار غيره');
      if (users.size >= 5000) return fail(res, 'وصلنا الحد الأقصى للحسابات', 403);
      if (isBlocked('reg' + ip, REG_PER_HOUR, 3600000)) return fail(res, 'عملت حسابات كثيرة، استنى ساعة', 429);
      const user = { name, device, ip, createdAt: Date.now() };
      await setPassword(user, password);
      if (users.has(key) || nameTaken(name)) return fail(res, 'الاسم محجوز، اختار غيره');
      hit('reg' + ip, 3600000);
      users.set(key, user);
      return login(res, key, news.filter(n => n.kind === 'update').slice(0, 5), { ip, ua: req.headers['user-agent'] });
    } else {
      const user = users.get(key);
      // تخمين كلمة السر: 5 غلطات من نفس العنوان، أو 30 على نفس الحساب (صاحبه من عنوانه المعتاد ما بيتأثر)
      if (isBlocked('lf' + ip + key, 5, 300000) || (isBlocked('lk' + key, 30, 3600000) && user?.ip !== ip)) return fail(res, 'محاولات كثيرة، استنى شوي', 429);
      const ok = await checkPassword(user || { salt: '00', hash: '00' }, password); // نفس الوقت حتى لو الاسم مش موجود
      if (!user || !ok) {
        hit('lf' + ip + key, 300000);
        if (user) { user.secLog = [...(user.secLog || []), { at: Date.now(), type: 'محاولة دخول فاشلة', ip: ip.slice(0, 60), ua: String(req.headers['user-agent'] || '').slice(0, 140) }].slice(-30); persist(); }
        if (hit('lk' + key, 3600000) === 10) logSec('⚠️ تخمين كلمة سر حساب', ip, user?.name || name);
        return fail(res, 'الاسم أو كلمة السر غلط', 401);
      }
      if (isBad(user.name)) {
        deleteAccount(key);
        return fail(res, 'الاسم غير لائق — انحذف الحساب', 403);
      }
      Object.assign(user, { device: device || user.device, ip });
      if (user.ban) block(key);
    }
    return login(res, key, undefined, { ip, ua: req.headers['user-agent'] });
  }

  // ----- من هنا لازم تسجيل دخول -----
  const token = String(req.headers.authorization || '');
  const key = tokenKey(tokens.get(sha(token)));
  if (!key || !users.has(key)) return fail(res, 'سجّل دخول من جديد', 401);
  const user = users.get(key);

  if (route === 'GET /api/me') return send(res, 200, { id: key, name: user.name, av: user.av || 0, ban: user.ban || null, admin: !!user.admin });
  const mySessions = () => [...tokens].filter(([, v]) => tokenKey(v) === key).map(([t, v]) => ({ id: sha(t), at: v.at || 0, ip: v.ip || '', ua: v.ua || '', current: t === sha(token) })).sort((a, b) => a.at - b.at);
  if (route === 'GET /api/security/me') {
    const failed1h = (user.secLog || []).filter(s => s.type === 'محاولة دخول فاشلة' && Date.now() - s.at < 3600000).length;
    return send(res, 200, { sessions: mySessions(), log: (user.secLog || []).slice().reverse(), risk: failed1h >= 5 ? 'عالي' : failed1h >= 2 ? 'متوسط' : 'منخفض' });
  }
  if (route === 'GET /api/support') return send(res, 200, { messages: tickets.get(key) || [] });
  if (user.ban && (route === 'GET /api/extras' || route === 'GET /api/poll' || route === 'GET /api/bonus/me' || route === 'GET /api/mega/me' || route === 'GET /api/mega/top' || route === 'GET /api/mega/search')) return fail(res, 'حسابك مبند', 403);
  if (req.method === 'GET' && bonus && await bonus.get(route, key, user, res)) return;
  if (req.method === 'GET' && mega && await mega.get(route, key, user, res, url)) return;
  if (req.method === 'GET' && await extras(route, key, user, {}, res)) return;
  if (req.method !== 'POST') return fail(res, 'غير موجود', 404);
  const body = await readBody(req, route === 'POST /api/chat' || route === 'POST /api/avatar' || route === 'POST /api/mega/share-image' ? 450000 : 64000);

  if (route === 'POST /api/support') { // متاح للمبند كمان عشان يعترض — 🤖 بوت دعم بخيارات
    if (limited('support' + key, 12)) return fail(res, 'رسائل كثيرة، استنى دقيقة', 429);
    const text = clean(body.text, 500);
    if (!text) return fail(res, 'اكتب رسالتك');
    const MENU = 'أهلاً فيك! 👋 أنا بوت الدعم. اختر رقم أو اكتب الكلمة:\n1️⃣ بلاغ عن مستخدم\n2️⃣ مشكلة تقنية\n3️⃣ حساب وعملات\n4️⃣ اقتراح أو تحسين\n5️⃣ اسأل الذكاء الاصطناعي (أي سؤال)\n\n💡 أو اكتب مشكلتك بكلماتك دغري وأنا بصنّفها وبوصلها للمشرف.';
    const CATS = { '1': 'بلاغ عن مستخدم', 'بلاغ': 'بلاغ عن مستخدم', 'مستخدم': 'بلاغ عن مستخدم', '2': 'مشكلة تقنية', 'تقنية': 'مشكلة تقنية', '3': 'حساب وعملات', 'حساب': 'حساب وعملات', 'عملات': 'حساب وعملات', '4': 'اقتراح', 'اقتراح': 'اقتراح', '5': 'ذكاء اصطناعي', 'ذكاء': 'ذكاء اصطناعي' };
    const pick = Object.keys(CATS).find(k => text === k || text.startsWith(k + ' '));
    const pickRest = pick ? text.slice(pick.length).trim() : '';
    const classify = tx => {
      if (/بلاغ|أبلغ|ابلغ|سبّ|شتم|إهانة|اهانة|تحرش|يزعجني|مضايقني|مستخدم سيئ/.test(tx)) return 'بلاغ عن مستخدم';
      if (/اقتراح|أقترح|اقترح|اتمنى|أتمنى|ضيفوا|أضيفوا|فكرة حلوة|لو تضيف/.test(tx)) return 'اقتراح';
      if (/عملات|رصيد|حساب|كلمة سر|نسيت|ما اقدر ادخل|ما أقدر أدخل|تسجيل|هدية|كبسولة|عشيرة|بنك|شظية/.test(tx)) return 'حساب وعملات';
      if (/مايك|صوت|شاشة|أغنية|اغنية|يوتيوب|بطيء|يعلّق|يعلق|ما يشتغل|ما يفتح|لا يعمل|خطأ|اتصال|ينقطع/.test(tx)) return 'مشكلة تقنية';
      return null;
    };
    const fileReport = (cat, tx) => {
      const ref = Math.floor(1000 + Math.random() * 9000);
      extra.reports.unshift({ id: ref, key, user: user.name, cat, text: tx, at: Date.now() });
      extra.reports = extra.reports.slice(0, 200);
      logSec('🎫 بلاغ جديد #' + ref, ip, cat + ' — ' + user.name);
      supportBot.delete(key);
      return '✅ تم استلام بلاغك (' + cat + ') برقم #' + ref + '.\nوصلته للمشرف، وانتظر لحد ما يرد عليك بنفسه هون. 🛡️ تقدر تفتح بلاغ ثاني بأي وقت.';
    };
    const isCancel = text === '0' || /إلغاء|الغاء|رجوع|قائمة رئيسية/.test(text);
    const GREET = /^(سلام|هلا|مرحبا|هاي|صباح|مساء)/.test(text);
    const fromMenu = isFirst => {
      if (pick && CATS[pick] !== 'ذكاء اصطناعي') {
        if (pickRest.length >= 3) return fileReport(CATS[pick], /^[1-5]$/.test(pick) ? pickRest : text);
        supportBot.set(key, { step: 'desc', cat: CATS[pick] });
        return 'تمام، اخترت: ' + CATS[pick] + '. اكتب تفاصيل المشكلة هلا 👇 (أو اكتب 0 للرجوع للقائمة)';
      }
      if (pick) {
        supportBot.set(key, { step: 'general' });
        return pickRest ? aiAnswer(pickRest) + '\n\nاسألني سؤال ثاني، أو اكتب 0 للقائمة الرئيسية.' : '🤖 تفضل اسألني أي شي، بجاوبك فوراً!';
      }
      const cat = classify(text);
      if (cat && !GREET) return fileReport(cat, text);
      if (GREET) { supportBot.set(key, { step: 'menu' }); return 'هلا فيك! 👋\n' + MENU; }
      supportBot.set(key, { step: 'menu' });
      return isFirst ? MENU : '🤔 ما فهمت عليك بالضبط، بس ولا يهمك! اختر رقم: 1️⃣ بلاغ، 2️⃣ تقنية، 3️⃣ حساب وعملات، 4️⃣ اقتراح، 5️⃣ ذكاء اصطناعي — أو اكتب مشكلتك بكلماتك وأنا بصنّفها وأرسلها للمشرف دغري.';
    };
    let st = supportBot.get(key), reply = '';
    if (!st) reply = fromMenu(true);
    else if (st.step === 'menu') reply = isCancel ? MENU : fromMenu(false);
    else if (st.step === 'general') {
      if (isCancel) { st.step = 'menu'; reply = MENU; }
      else reply = aiAnswer(text) + '\n\nاسألني سؤال ثاني، أو اكتب 0 للقائمة الرئيسية.';
    } else { // desc: وصّل البلاغ وانتظر المشرف (و0 يلغي ويرجع للقائمة)
      if (isCancel) { st.step = 'menu'; reply = 'تمام، لغينا هالبلاغ ورجعنا للقائمة 👇\n' + MENU; }
      else reply = fileReport(st.cat, text);
    }
    tickets.set(key, [...(tickets.get(key) || []), { from: 'user', text }, { from: 'bot', text: reply }].slice(-100));
    persist();
    return send(res, 200, {});
  }
  if (route === 'POST /api/security/revoke') { // 🛡️ إنهاء جلسة معينة من جهاز ثاني
    if (limited('secrev' + key, 20)) return fail(res, 'على مهلك شوي', 429);
    const target = String(body.id || '');
    let hitRev = false;
    tokens.forEach((v, t) => { if (tokenKey(v) === key && sha(t) === target) { tokens.delete(t); hitRev = true; } });
    if (!hitRev) return fail(res, 'الجلسة مش موجودة أو مو إلك', 404);
    user.secLog = [...(user.secLog || []), { at: Date.now(), type: 'إنهاء جلسة', ip: ip.slice(0, 60), ua: String(req.headers['user-agent'] || '').slice(0, 140) }].slice(-30);
    persist();
    return send(res, 200, { sessions: mySessions() });
  }
  if (route === 'POST /api/security/revoke-others') { // 🛡️ سجّل خروج كل الأجهزة الثانية وخلي هالجلسة بس
    const cur = sha(token);
    tokens.forEach((v, t) => { if (tokenKey(v) === key && t !== cur) tokens.delete(t); });
    user.secLog = [...(user.secLog || []), { at: Date.now(), type: 'إنهاء كل الجلسات الثانية', ip: ip.slice(0, 60), ua: String(req.headers['user-agent'] || '').slice(0, 140) }].slice(-30);
    persist();
    return send(res, 200, { sessions: mySessions() });
  }
  if (route === 'POST /api/logout') {
    tokens.delete(sha(token));
    disconnect(key);
    persist();
    return send(res, 200, {});
  }
  if (user.ban) return fail(res, 'حسابك مبند', 403);

  if (route === 'POST /api/ticket') { // عشان مفتاح الدخول ما يبين بالرابط ولا بسجلات السيرفرات
    if (limited('ticket' + key, 40)) return fail(res, 'استنى دقيقة', 429);
    tickets1.forEach((v, k) => v.exp < Date.now() && tickets1.delete(k));
    const ticket = crypto.randomBytes(24).toString('base64url');
    tickets1.set(sha(ticket), { token: sha(token), exp: Date.now() + 30000 });
    return send(res, 200, { ticket });
  }
  if (await extras(route, key, user, body, res)) return; // الميزات الإضافية (extras.js)
  if (bonus && url.pathname.startsWith('/api/bonus/')) return bonus.route(res, route, key, body, user);
  if (mega && url.pathname.startsWith('/api/mega/')) return mega.route(res, route, key, body, user);
  if (empire && url.pathname.startsWith('/api/empire/')) return empire.route(res, route, key, body, user);
  if (route === 'POST /api/change-password') {
    if (limited('pw' + key, 5)) return fail(res, 'استنى دقيقة', 429);
    const cur = String(body.current ?? ''), next = String(body.next ?? '');
    if (!(await checkPassword(user, cur))) return fail(res, 'كلمة السر الحالية غلط', 401);
    if (!strong(next)) return fail(res, STRONG_MSG);
    await setPassword(user, next);
    revoke(key);
    user.secLog = [...(user.secLog || []), { at: Date.now(), type: 'تغيير كلمة السر', ip: ip.slice(0, 60), ua: String(req.headers['user-agent'] || '').slice(0, 140) }].slice(-30);
    return login(res, key, undefined, { ip, ua: req.headers['user-agent'] });
  }
  if (route === 'POST /api/rename') {
    if (limited('rename' + key, 5)) return fail(res, 'استنى دقيقة', 429);
    if (Date.now() - (user.renamedAt || 0) < 600000) return fail(res, 'بتقدر تغير اسمك مرة كل 10 دقايق');
    const name = clean(body.name, 20);
    if (isBad(name)) {
      deleteAccount(key);
      return fail(res, 'الاسم غير لائق — انحذف الحساب', 403);
    }
    const error = renameUser(key, name);
    if (error) return fail(res, error);
    user.renamedAt = Date.now();
    return login(res, keyOf(name), undefined, { ip, ua: req.headers['user-agent'] });
  }
  if (route === 'POST /api/avatar') {
    if (limited('avatar' + key, 5)) return fail(res, 'على مهلك شوي', 429);
    if (off.freezeImages || off.images) return fail(res, 'رفع الصور مجمّد مؤقتاً من المشرف 🧊', 403);
    if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,40000}$/.test(body.image)) return fail(res, 'صورة غير صالحة');
    const avi = jpegInfo(body.image);
    if (!avi || !avi.w || avi.w > 4096 || avi.h > 4096) return fail(res, 'الصورة تالفة أو كبيرة زيادة');
    user.avatar = body.image;
    user.av = Date.now();
    persist();
    refresh(key);
    return send(res, 200, { av: user.av });
  }

  if (route === 'POST /api/buy' || route === 'POST /api/equip') {
    if (limited('shop' + key, 20)) return fail(res, 'على مهلك شوي', 429);
    const id = clean(body.item, 20), owned = (user.owned ||= []);
    if (route === 'POST /api/equip') {
      if (id && !owned.includes(id)) return fail(res, 'ما عندك هالتأثير');
      if ((STAFF_FX.includes(id) || SHOP[id]?.exclusive === 'staff' || SHOP[id]?.exclusive === 'admin') && !user.admin) return fail(res, 'هالتأثير للإدارة والمشرفين بس 🛡️');
      user.fx = id;
    } else {
      const item = Object.hasOwn(SHOP, id) && SHOP[id];
      if (!item) return fail(res, 'غير موجود');
      if (item.exclusive) return fail(res, 'هالتأثير حصري وما ينباع بالمتجر 🔒');
      if (owned.includes(id)) return fail(res, 'اشتريته من قبل');
      const price = Math.max(1, Math.round(item.price * evFlag('discount', 1)));
      if ((user.coins || 0) < price) return fail(res, 'ما معك قطع كفاية');
      user.coins -= price;
      owned.push(id);
      user.fx = id;
    }
    persist();
    push(key, wallet(user));
    refresh(key);
    sendOnline();
    return send(res, 200, {});
  }
  if (route === 'POST /api/boost') { // 🚀 البوست: شارة جنب الاسم بـ 100 ألف قطعة، ومستواه بيزيد مع كل بوست
    if (limited('boost' + key, 5)) return fail(res, 'على مهلك شوي', 429);
    const COST = evFlag('boostHalf', false) ? 50000 : 100000;
    if ((user.coins || 0) < COST) return fail(res, 'البوست بـ ' + COST.toLocaleString('en') + ' قطعة 🪙 — ما معك كفاية');
    user.coins -= COST;
    user.boosts = (user.boosts || 0) + 1;
    user.xp = (user.xp || 0) + 50;
    persist();
    push(key, wallet(user));
    push(key, { type: 'note', text: '🚀 صرت بوستر! مستوى البوست تبعك: ' + user.boosts });
    refresh(key);
    sendOnline();
    return send(res, 200, { boosts: user.boosts });
  }
  if (route === 'POST /api/visibility') { // 👁️ إظهار/إخفاء حالة الاتصال (متصل/غير متصل)
    user.showOnline = body.show !== false;
    persist();
    push(key, wallet(user));
    sendOnline();
    return send(res, 200, { showOnline: user.showOnline });
  }
  if (route === 'POST /api/profile-fx') { // 🖼️ تأثير البروفايل العام (مثل ديسكورد)
    const id = clean(body.item, 20);
    if (id) {
      if (!(user.owned || []).includes(id)) return fail(res, 'ما عندك هالتأثير');
      if ((STAFF_FX.includes(id) || SHOP[id]?.exclusive === 'staff' || SHOP[id]?.exclusive === 'admin') && !user.admin) return fail(res, 'هالتأثير للإدارة بس 🛡️');
    }
    user.pfx = id;
    persist();
    push(key, wallet(user));
    refresh(key);
    sendOnline();
    return send(res, 200, { pfx: user.pfx });
  }

  const c = online.get(key);
  if (!c) return fail(res, 'الاتصال مقطوع، حدّث الصفحة', 409);

  if (route === 'POST /api/call-state') { // 🎙️/🔊 حالة المايك والسماعة تظهر للي بالغرفة
    if (typeof body.mic === 'boolean') { c.micOn = body.mic; c.micKnown = true; }
    if (typeof body.deaf === 'boolean') c.deafOn = body.deaf;
    refresh(key);
    return send(res, 200, {});
  }
  if (route === 'POST /api/music-loop') { // 🔁 تكرار الأغنية الحالية
    const song = c.room && music.get(c.room);
    if (!song) return fail(res, 'ما في أغنية شغالة');
    const r = rooms.get(c.room);
    if (!user.admin && r?.owner !== key && song.by !== key) return fail(res, 'بس صاحب الغرفة أو اللي شغّل الأغنية أو المشرف');
    song.loop = body.on !== false;
    inRoom(c.room).forEach(k => push(k, { type: 'music', music: song }));
    return send(res, 200, { loop: song.loop });
  }

  if (route === 'POST /api/create' || route === 'POST /api/join') {
    if (off.lockdown && !user.admin) return fail(res, '🔒 وضع الإغلاق الأمني شغال — ما حدا يدخل غرف هلأ إلا المشرف', 403);
    if (limited('room' + key, 15)) return fail(res, 'محاولات كثيرة، استنى دقيقة', 429);
    const room = cleanRoom(body.room), password = String(body.password ?? '').slice(0, 50);
    if (url.pathname === '/api/create') {
      if (off.rooms) return fail(res, OFF_MSG, 403);
      if (room.length < 2 || room.startsWith('📞')) return fail(res, 'اكتب اسم غرفة صحيح');
      if (isBad(room)) return punish(res, key, 'اسم غرفة');
      if (rooms.has(room)) return fail(res, 'في غرفة بنفس الاسم');
      if (rooms.size >= 100) return fail(res, 'وصلنا الحد الأقصى للغرف');
      rooms.set(room, { password: password.slice(0, 50), owner: key, at: Date.now() });
      persist();
    } else {
      const r = rooms.get(room);
      if (!r || (r.private && !r.private.includes(key))) return fail(res, 'الغرفة غير موجودة');
      if (c.room === room) return send(res, 200, {});
      if (!user.admin && r.kicked && Object.hasOwn(r.kicked, key) && Date.now() - r.kicked[key] < 300000) return fail(res, 'انطردت من هالغرفة، استنى 5 دقايق', 403);
      if (r.password && !user.admin) { // حد لتخمين كلمة سر الغرفة
        if (isBlocked('rp' + ip + room, 6, 300000) || (isBlocked('rp*' + room, 40, 300000) && r.owner !== key)) return fail(res, 'محاولات كثيرة على هالغرفة، استنى 5 دقايق', 429);
        if (!same(r.password, password)) {
          hit('rp' + ip + room, 300000);
          hit('rp*' + room, 300000);
          return fail(res, 'كلمة سر الغرفة غلط', 401);
        }
      }
      if (!inRoom(room).includes(key) && inRoom(room).length >= 8) return fail(res, 'الغرفة ممتلئة (8 أشخاص)');
    }
    leaveRoom(key);
    enterRoom(key, room);
    return send(res, 200, {});
  }
  if (route === 'POST /api/leave') {
    leaveRoom(key);
    push(key, { type: 'lobby' });
    return send(res, 200, {});
  }
  if (route === 'POST /api/chat') {
    const text = clean(body.text, 1000), image = String(body.image || '');
    if (!c.room || (!text && !image)) return send(res, 200, {});
    if (isMuted(key, c.room, 'chat')) return fail(res, 'إنت ممنوع من الكتابة', 403);
    if (text.startsWith('/') && runSlash(key, text, res)) return undefined;
    const sRoom = rooms.get(c.room);
    if (sRoom?.slow && !evFlag('slowOff', false) && sRoom.owner !== key && !user.admin && c.lastChat && Date.now() - c.lastChat < sRoom.slow * 1000)
      return fail(res, '⏳ الوضع البطيء شغال: استنى ' + Math.ceil((sRoom.slow * 1000 - (Date.now() - c.lastChat)) / 1000) + ' ثانية', 429);
    if (off.chat && !user.admin) return fail(res, OFF_MSG, 403);
    if (off.lockdown && !user.admin) return fail(res, '🔒 وضع الإغلاق الأمني شغال مؤقتاً', 403);
    if (image && (off.images || off.freezeImages)) return fail(res, 'رفع الصور مجمّد مؤقتاً 🧊', 403);
    if (image && !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,400000}$/.test(image)) return fail(res, 'صورة غير صالحة');
    if (image) { const ji = jpegInfo(image); if (!ji || !ji.w || ji.w > 4096 || ji.h > 4096) return fail(res, 'الصورة تالفة أو كبيرة زيادة'); }
    if (limited('chat' + key, 60) || (image && limited('image' + key, 6))) return fail(res, 'على مهلك شوي', 429);
    if (isBad(text)) return punish(res, key, 'الشات');
    const msg = { type: 'chat', id: key, name: user.name, av: user.av || 0, fx: user.fx || '', mood: user.status?.e || '', boosts: user.boosts || 0, text, image: image || undefined, at: Date.now() };
    c.lastChat = Date.now();
    if (text) { user.msgs = (user.msgs || 0) + 1; user.xp = (user.xp || 0) + 2; } // مستوى الشخص بيزيد مع النشاط
    const past = [...(history.get(c.room) || []), msg].slice(-50);
    let images = 0;
    for (let i = past.length - 1; i >= 0; i--) if (past[i].image && ++images > 8) past.splice(i, 1);
    history.set(c.room, past);
    inRoom(c.room).forEach(k => push(k, msg));
    return send(res, 200, {});
  }
  if (route === 'POST /api/music' || route === 'POST /api/music-stop') {
    const room = c.room;
    if (!room) return fail(res, 'ادخل غرفة أول');
    if (isMuted(key, room, 'chat')) return fail(res, 'إنت ممنوع', 403);
    if (url.pathname === '/api/music-stop') music.delete(room);
    else {
      if (off.music) return fail(res, OFF_MSG, 403);
      if (!evFlag('noMusicLimit', false) && limited('music' + key, 6)) return fail(res, 'على مهلك شوي', 429);
      const q = clean(body.q, 200);
      if (!q) return fail(res, 'اكتب اسم الأغنية');
      const isPureYtUrl = /^https?:\/\/(www\.)?(youtube\.com|youtu\.be|music\.youtube\.com)\/\S+$/i.test(q);
      if (!isPureYtUrl && isBad(q)) return punish(res, key, 'طلب أغنية');
      const song = await findSong(q);
      if (song.error) return fail(res, song.error);
      if (c.room !== room) return send(res, 200, {});
      music.set(room, { ...song, by: key, byName: user.name, loop: !!evFlag('musicLoop', false), startedAt: Date.now() });
    }
    sendMusic(room);
    return send(res, 200, {});
  }
  if (route === 'POST /api/call') {
    const to = typeof body.target === 'string' ? body.target : '';
    if (off.calls) return fail(res, OFF_MSG, 403);
    if (limited('call' + key, 6)) return fail(res, 'على مهلك شوي', 429);
    const targetConn = online.get(to);
    if (to === key || !targetConn?.res || targetConn.res.writableEnded) return fail(res, 'مش متصل هلأ');
    if (users.get(to)?.dnd) return fail(res, 'عنده وضع عدم الإزعاج 🌙', 403);
    if (social && !social.canCall(key, to)) return fail(res, 'ما بتقدر تتصل فيه', 403); // حظر أو خصوصية
    if (rings.has(key) || rings.has(to) || [...rings.values()].some(r => r.from === key || r.from === to)) return fail(res, 'في مكالمة عم ترن');
    rings.set(to, { from: key, timer: setTimeout(() => endRing(to, 'ما رد'), 30000) });
    push(to, { type: 'ring', who: person(key) });
    push(key, { type: 'calling', who: person(to) });
    return send(res, 200, {});
  }
  if (route === 'POST /api/cancel-call') {
    rings.forEach((ring, to) => ring.from === key && endRing(to, ''));
    return send(res, 200, {});
  }
  if (route === 'POST /api/answer') {
    const ring = rings.get(key);
    if (!ring) return fail(res, 'المكالمة خلصت');
    const from = ring.from;
    endRing(key, body.accept ? '' : 'رفض المكالمة');
    const fromConn = online.get(from);
    if (body.accept && !off.calls && fromConn?.res && !fromConn.res.writableEnded) {
      const room = '📞 ' + crypto.randomBytes(5).toString('hex');
      leaveRoom(from);
      leaveRoom(key);
      rooms.set(room, { password: '', private: [from, key] });
      enterRoom(from, room);
      enterRoom(key, room);
    }
    return send(res, 200, {});
  }
  if (route === 'POST /api/mod') { // صاحب الغرفة أو الأدمن
    const room = c.room, r = rooms.get(room), target = typeof body.target === 'string' ? body.target : '';
    if (!r || (r.owner !== key && !user.admin)) return fail(res, 'ما عندك صلاحية', 403);
    if (target === key || online.get(target)?.room !== room || !users.has(target)) return fail(res, 'مش موجود بالغرفة');
    if (users.get(target).admin) return fail(res, 'هاد أدمن، ما بتقدر عليه', 403);
    if (body.action === 'kick') {
      r.kicked = { ...r.kicked, [target]: Date.now() };
      leaveRoom(target);
      push(target, { type: 'lobby', note: user.name + ' طردك من الغرفة' });
    } else if (body.action === 'chat' || body.action === 'voice') {
      r.muted = { ...r.muted, [target]: { ...r.muted?.[target], [body.action]: body.on ? untilOf(body.minutes) : false } };
      refresh(target);
    } else return fail(res, 'إجراء غير صالح');
    persist();
    return send(res, 200, {});
  }
  if (route === 'POST /api/signal') {
    if (limited('sig' + key, 240)) return fail(res, 'على مهلك شوي', 429);
    const to = typeof body.to === 'string' ? body.to : '';
    if (c.room && to && to !== key && online.get(to)?.room === c.room && body.data && typeof body.data === 'object' && !Array.isArray(body.data) && (body.data.description || body.data.candidate) && JSON.stringify(body.data).length <= 30000) {
      push(to, { type: 'signal', from: key, data: body.data });
    }
    return send(res, 200, {});
  }
  if (quiz && url.pathname.startsWith('/api/quiz/')) return quiz.route(res, route, key, body);
  if (social && url.pathname.startsWith('/api/social/')) return social.route(res, route, key, body, user);
  fail(res, 'غير موجود', 404);
}

function enterRoom(key, room) {
  online.get(key).room = room;
  const ice = [{ urls: 'stun:stun.l.google.com:19302' }];
  if (TURN_URL) ice.push({ urls: TURN_URL, username: TURN_USER, credential: TURN_PASS });
  const others = inRoom(room).filter(k => k !== key);
  const rInfo = rooms.get(room);
  push(key, { type: 'room', room, private: !!rInfo?.private, theme: rInfo?.theme || '', ice, me: person(key), members: others.map(person), history: history.get(room) || [] });
  if (rInfo?.welcome) push(key, { type: 'note', text: '👋 ' + rInfo.welcome });
  push(key, flags(key));
  push(key, { type: 'music', music: musicOf(room) });
  quiz?.enter(key, room);
  others.forEach(k => push(k, { type: 'joined', ...person(key) }));
  sendRooms();
}

try {
  quiz = require('./challenge.js')({ users, online, push, inRoom, limited, send, fail, persist, wallet, isOff: () => !!off.quiz });
} catch (e) { if (e.code !== 'MODULE_NOT_FOUND') console.error('challenge.js:', e.message); }

const levelOf = xp => { let lv = 1; while ((xp || 0) >= 25 * lv * lv) lv++; return lv; };
try {
  social = require('./social.js')({ users, online, rooms, tickets, push, send, fail, persist, limited, keyOf, clean, isBad, punish, checkPassword, disconnect, revoke, extra, levelOf, unblock, shop: SHOP });
} catch (e) { if (e.code !== 'MODULE_NOT_FOUND') console.error('social.js:', e.message); }

try {
  bonus = require('./bonus.js')({ users, online, rooms, history, push, inRoom, persist, wallet, send, fail, limited, clean, isBad, punish, isMuted, person, sendOnline, levelOf });
} catch (e) { if (e.code !== 'MODULE_NOT_FOUND') console.error('bonus.js:', e.message); }

try {
  mega = require('./mega.js')({ users, online, rooms, history, push, inRoom, persist, wallet, send, fail, limited, clean, isBad, punish, isMuted, person, sendOnline, levelOf });
} catch (e) { if (e.code !== 'MODULE_NOT_FOUND') console.error('mega.js:', e.message); }

try {
  empire = require('./empire.js')({ users, online, rooms, history, push, inRoom, persist, wallet, send, fail, limited, clean, isBad, punish, isMuted, person, sendOnline, levelOf, keyOf, extra, shop: SHOP, grantFx, musicApi });
} catch (e) { if (e.code !== 'MODULE_NOT_FOUND') console.error('empire.js:', e.message); }

let extras = async () => false; // ميزات إضافية: مكافأة يومية + المتصدرين + نرد (ملف extras.js، اختياري)
try {
  extras = require('./extras.js')({ users, online, rooms, history, push, inRoom, persist, wallet, send, fail, limited, isMuted, isBad, punish, clean, keyOf, person });
} catch (e) { if (e.code !== 'MODULE_NOT_FOUND') console.error('extras.js:', e.message); }

try {
  backup = require('./backup.js')({ history, rooms, redis, remote: !!RURL, flush });
} catch (e) { if (e.code !== 'MODULE_NOT_FOUND') console.error('backup.js:', e.message); }

load().then(async () => {
  await backup?.restore();
  const server = http.createServer((req, res) => handle(req, res).catch(e => {
    console.error(e.message);
    if (!res.headersSent) fail(res, 'طلب غير صالح');
  }));
  server.headersTimeout = 15000; // ضد الطلبات البطيئة اللي بتعلّق السيرفر
  server.requestTimeout = 30000;
  server.maxHeadersCount = 60;
  server.listen(PORT, () => {
    console.log(`التطبيق: http://localhost:${PORT} | المشرف: /admin`);
    if (process.env.ADMIN_PASSWORD && ADMIN_PASSWORD.length < 12) console.log('تنبيه: كلمة سر المشرف قصيرة، خليها 12 خانة أو أكثر');
    if (!process.env.ADMIN_PASSWORD) console.log(`كلمة سر المشرف (مؤقتة): ${ADMIN_PASSWORD}`);
  });
  setInterval(() => online.forEach(c => c.res?.write(': ping\n\n')), 25000);
}).catch(e => { console.error('ما قدرت أقرأ قاعدة البيانات:', e.message); process.exit(1); });
