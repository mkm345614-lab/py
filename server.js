// سوالف: حسابات + غرف + شات + صوت + لوحة مشرف. بدون أي مكتبات: node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const scrypt = require('util').promisify(crypto.scrypt);

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
const DB_FILE = path.join(__dirname, 'data.json');
const { UPSTASH_REDIS_REST_URL: RURL, UPSTASH_REDIS_REST_TOKEN: RTOKEN, TURN_URL, TURN_USER, TURN_PASS, YOUTUBE_API_KEY } = process.env;

// ---------- التخزين ----------
const users = new Map(), rooms = new Map(), tickets = new Map(), tokens = new Map();
const blockedDevices = new Map(), blockedIps = new Map(); // ممنوعين من حساب جديد
let news = [], words = [];
const FEATURES = ['register', 'rooms', 'music', 'images', 'screen', 'calls', 'chat', 'voice'];
let off = {}; // الخاصيات اللي المشرف مطفيها
const OFF_MSG = 'هالخاصية مطفية مؤقتاً من المشرف';

async function redis(cmd) {
  const r = await fetch(RURL, { method: 'POST', headers: { Authorization: 'Bearer ' + RTOKEN }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error('database ' + r.status);
  return (await r.json()).result;
}

async function load() {
  let raw = null;
  if (RURL) raw = await redis(['GET', 'swalif']); // لو فشل نوقف، عشان ما نمسح البيانات
  else if (fs.existsSync(DB_FILE)) raw = fs.readFileSync(DB_FILE, 'utf8');
  const db = JSON.parse(raw || '{}');
  for (const [map, obj] of [[users, db.users], [tickets, db.tickets], [tokens, db.tokens]])
    Object.entries(obj || {}).forEach(([k, v]) => map.set(k, v));
  news = db.news || [];
  words = db.words || [];
  off = db.off || {};
  for (const [map, obj] of [[blockedDevices, db.blockedDevices], [blockedIps, db.blockedIps]])
    Object.entries(obj || {}).forEach(([k, v]) => map.set(k, v));
  // غرف النسخة القديمة (بالأكواد) بتنتقل بنفس الاسم
  Object.entries(db.rooms || {}).forEach(([k, v]) => rooms.set(k, { ...v, password: v.password || '' }));
}

let saveTimer = null, saving = Promise.resolve();
function flush() {
  clearTimeout(saveTimer);
  saveTimer = null;
  const data = JSON.stringify({
    users: Object.fromEntries(users), rooms: Object.fromEntries([...rooms].filter(([, r]) => !r.private)),
    tickets: Object.fromEntries(tickets), tokens: Object.fromEntries(tokens), news, words, off,
    blockedDevices: Object.fromEntries(blockedDevices), blockedIps: Object.fromEntries(blockedIps),
  });
  saving = saving
    .then(() => RURL ? redis(['SET', 'swalif', data]) : fs.promises.writeFile(DB_FILE, data))
    .catch(e => console.error('فشل الحفظ:', e.message));
  return saving;
}
const persist = () => { saveTimer ||= setTimeout(flush, 500); };
process.on('SIGTERM', () => flush().then(() => process.exit(0)));

// ---------- فلتر الألفاظ ----------
const BAD = ['شرموط', 'شرموطه', 'شراميط', 'عرص', 'معرص', 'منيك', 'منيوك', 'متناك', 'انيكك', 'نيك', 'قحبه', 'قحاب', 'كس', 'كسمك', 'كسختك', 'زب', 'طيز', 'لوطي', 'ديوث', 'عاهره', 'fuck', 'fucker', 'bitch', 'whore', 'pussy', 'dick', 'sharmota'];
const norm = s => String(s).normalize('NFKC').toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u0640\u200B-\u200F]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/(.)\1{2,}/gu, '$1');
function isBad(text) {
  const list = [...BAD, ...words].map(norm);
  return norm(text).split(/[^\p{L}\p{N}]+/u).some(t => {
    const bare = t.replace(/^(و)?(يا|ال)?/, '');
    // الكلمات الطويلة بتنمسك حتى لو ملزوقة بغيرها، والقصيرة بس إذا لحالها
    return list.some(w => t === w || bare === w || (w.length >= 5 && t.includes(w)));
  });
}

// ---------- أدوات ----------
const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const keyOf = name => clean(name, 20).normalize('NFKC').toLowerCase();
const NAME_RE = /^[\p{L}\p{N}_ ]{3,20}$/u;
// للحسابات الجديدة: اسم عربي وكلمة سر قوية
const ARABIC_RE = /^(?=.*[\u0621-\u064A])[\u0621-\u0652\u0660-\u06690-9_ ]{3,20}$/;
const STRONG_MSG = 'كلمة السر لازم 10 خانات أو أكثر، فيها حرف ورقم ورمز مثل @ # !';
const strong = p => p.length >= 10 && p.length <= 50 && /\p{L}/u.test(p) && /\p{N}/u.test(p) && /[^\p{L}\p{N}\s]/u.test(p);
const sha = v => crypto.createHash('sha256').update(String(v)).digest('hex');
const same = (a, b) => crypto.timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));

async function setPassword(user, password) {
  user.salt = crypto.randomBytes(16).toString('hex');
  user.hash = (await scrypt(password, user.salt, 32)).toString('hex'); // مشفّرة، ما حدا بيقرأها
}
const checkPassword = async (user, password) =>
  crypto.timingSafeEqual((await scrypt(password, user.salt, 32)), Buffer.from(user.hash, 'hex'));

const ipOf = req => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0].trim();
const hits = new Map();
function limited(key, max) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter(t => now - t < 60000);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}
setInterval(() => hits.clear(), 3600000);

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
const fail = (res, error, status = 400) => send(res, status, { error });

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', c => {
      raw += c;
      if (raw.length > 600000) { reject(new Error('big')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}') || {}); } catch (e) { reject(e); }
    });
  });
}

// ---------- المتصلين ----------
const online = new Map(); // key -> {res, room, timer}
const history = new Map(); // room -> آخر الرسائل

const push = (key, msg) => online.get(key)?.res?.write(`data: ${JSON.stringify(msg)}\n\n`);
const inRoom = room => [...online].filter(([, c]) => c.room === room).map(([k]) => k);
const active = v => v === true || v > Date.now(); // true = دائم، رقم = لحد هالوقت
const untilOf = minutes => +minutes > 0 ? Date.now() + Math.min(+minutes, 525600) * 60000 : true;
const muteValue = (k, room, kind) => {
  const values = [users.get(k)[kind === 'chat' ? 'muteChat' : 'muteVoice'], rooms.get(room)?.muted?.[k]?.[kind]].filter(active);
  return values.includes(true) ? true : Math.max(0, ...values);
};
const isMuted = (k, room, kind) => !!muteValue(k, room, kind);
const person = k => {
  const u = users.get(k), room = online.get(k)?.room;
  return { id: k, name: u.name, av: u.av || 0, admin: !!u.admin, fx: u.fx || '', owner: rooms.get(room)?.owner === k,
    voiceMuted: isMuted(k, room, 'voice'), chatMuted: isMuted(k, room, 'chat') };
};
const music = new Map(); // room -> الأغنية الشغالة
const musicOf = room => { const m = music.get(room); return m ? { ...m, elapsed: Math.floor((Date.now() - m.startedAt) / 1000) } : null; };
const sendMusic = room => inRoom(room).forEach(k => push(k, { type: 'music', music: musicOf(room) }));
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
  if (users.get(k).admin) return fail(res, 'الكلام غير لائق');
  ban(k, 'ألفاظ غير لائقة (' + where + ')', 'انحظرت تلقائياً. إذا في غلط ابعت للدعم الفني');
  return fail(res, 'انحظرت بسبب ألفاظ غير لائقة', 403);
}
const sendNews = () => online.forEach((_, k) => push(k, { type: 'news', list: news }));

// ---------- المتجر والعملات ----------
const SHOP = {
  glow: { name: '✨ توهّج', price: 50 },
  rainbow: { name: '🌈 قوس قزح', price: 150 },
  gold: { name: '👑 ذهبي', price: 300 },
  dragon: { name: '🐉 تنين بلف حوالين الاسم', price: 1000 },
};
const wallet = u => ({ type: 'wallet', coins: u.coins || 0, owned: u.owned || [], fx: u.fx || '', shop: SHOP });
// كل دقيقة قطعة ذهبية لكل واحد متصل (حساب واحد = قطعة وحدة حتى لو فاتح كذا تبويب)
setInterval(() => {
  let any = false;
  online.forEach((c, k) => {
    const u = users.get(k);
    if (!c.res || !u || u.ban) return;
    u.coins = (u.coins || 0) + 1;
    any = true;
    push(k, wallet(u));
  });
  if (any) persist();
}, +process.env.COIN_MS || 60000);

function renameUser(from, name, note) {
  const to = keyOf(name), u = users.get(from);
  if (!ARABIC_RE.test(name)) return 'الاسم لازم يكون بالعربي';
  if (isBad(name)) return 'الاسم غير لائق';
  if (to !== from && users.has(to)) return 'الاسم محجوز';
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
  });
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
    const info = await fetch('https://www.youtube.com/oembed?format=json&url=https://youtu.be/' + link[1]).then(r => r.json()).catch(() => ({}));
    return { id: link[1], title: info.title || 'رابط يوتيوب' };
  }
  if (!YOUTUBE_API_KEY) return { error: 'البحث بالاسم مش مفعّل، الصق رابط يوتيوب' };
  const url = 'https://www.googleapis.com/youtube/v3/search?' + new URLSearchParams({ part: 'snippet', type: 'video', videoEmbeddable: 'true', maxResults: '1', q, key: YOUTUBE_API_KEY });
  const r = await fetch(url);
  if (!r.ok) return { error: 'البحث مش شغال هلأ، الصق رابط يوتيوب' };
  const item = (await r.json()).items?.[0];
  if (!item) return { error: 'ما لقيت الأغنية' };
  const marks = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' };
  return { id: item.id.videoId, title: item.snippet.title.replace(/&(amp|quot|#39|lt|gt);/g, m => marks[m]) };
}
const roomList = () => [...rooms].filter(([, r]) => !r.private).map(([name, r]) => ({ name, locked: !!r.password, count: inRoom(name).length }));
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
  if (msg) push(key, msg);
  leaveRoom(key);
  clearTimeout(c.timer);
  endRing(key, 'ما رد');
  rings.forEach((ring, to) => ring.from === key && endRing(to, ''));
  online.delete(key);
  c.res?.end();
  sendOnline();
}
const revoke = key => tokens.forEach((k, t) => k === key && tokens.delete(t));

function login(res, key, welcome) {
  const token = crypto.randomBytes(24).toString('base64url');
  tokens.set(sha(token), key);
  persist();
  const { name, ban } = users.get(key);
  send(res, 200, { token, id: key, name, ban: ban || null, welcome });
}

// ---------- المسارات ----------
const pages = { '/': 'index.html', '/admin': 'admin.html' };

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const route = req.method + ' ' + url.pathname;
  const ip = ipOf(req);

  // رؤوس الحماية: تمنع تضمين الموقع بإطار، وتحقن السكربتات الغريبة، وتخمين نوع الملف
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'microphone=(self), display-capture=(self), camera=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://i.ytimg.com; media-src 'self' blob:; connect-src 'self'; frame-src https://www.youtube.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
  if (req.headers['x-forwarded-proto'] === 'https') res.setHeader('Strict-Transport-Security', 'max-age=31536000');

  if (route === 'GET /api/avatar') {
    const data = users.get(url.searchParams.get('id'))?.avatar;
    if (!data) return fail(res, 'ما في صورة', 404);
    res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'max-age=86400', 'X-Content-Type-Options': 'nosniff' });
    return res.end(Buffer.from(data.split(',')[1], 'base64'));
  }

  if (req.method === 'GET' && pages[url.pathname]) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(fs.readFileSync(path.join(__dirname, pages[url.pathname])));
  }

  if (route === 'GET /api/events') {
    const key = tokens.get(sha(url.searchParams.get('token')));
    if (!key || users.get(key).ban) return fail(res, 'سجّل دخول من جديد', 401);
    let c = online.get(key);
    if (!c) online.set(key, c = { room: null });
    clearTimeout(c.timer);
    if (c.res) { push(key, { type: 'replaced' }); c.res.end(); }
    c.res = res;
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
    push(key, { type: 'rooms', list: roomList() });
    push(key, { type: 'news', list: news });
    push(key, { type: 'features', off });
    push(key, wallet(users.get(key)));
    if (c.room) enterRoom(key, c.room); else push(key, { type: 'lobby' });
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
    if (!same(req.headers['x-admin-key'] || '', encodeURIComponent(ADMIN_PASSWORD))) {
      if (limited('admin' + ip, 10) || limited('admin-all', 60)) return fail(res, 'محاولات كثيرة، استنى دقيقة', 429);
      return fail(res, 'كلمة سر المشرف غلط', 401);
    }
    if (route === 'GET /api/admin/data') {
      return send(res, 200, {
        permanent: !!RURL, off, news, words: words.map(w => ({ id: w, name: w })),
        rooms: [...rooms].filter(([, r]) => !r.private).map(([name, r]) => ({ name, song: music.get(name)?.title || null, password: r.password, owner: users.get(r.owner)?.name || null, online: inRoom(name).map(k => users.get(k).name) })),
        users: [...users].map(([id, u]) => ({ id, name: u.name, ban: u.ban || null, muteChat: active(u.muteChat), muteVoice: active(u.muteVoice), admin: !!u.admin, coins: u.coins || 0, hasAvatar: !!u.avatar, online: online.has(id), room: online.get(id)?.room || null })),
        tickets: [...tickets].map(([id, messages]) => ({ id, name: users.get(id)?.name || id, messages })),
      });
    }
    if (req.method !== 'POST') return fail(res, 'غير موجود', 404);
    const body = await readBody(req);
    const user = users.get(body.id);
    if (route === 'POST /api/admin/ban') {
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
      const error = renameRoom(body.name, clean(body.to, 30));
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
      online.forEach((_, k) => push(k, { type: 'features', off }));
    } else if (route === 'POST /api/admin/news') {
      const text = clean(body.text, 500);
      const kind = ['update', 'down', 'message'].includes(body.kind) ? body.kind : 'message';
      if (!text) return fail(res, 'اكتب الخبر');
      news = [{ id: crypto.randomUUID(), kind, text, at: Date.now() }, ...news].slice(0, 30);
      sendNews();
      online.forEach((_, k) => push(k, { type: 'alert', text }));
    } else if (route === 'POST /api/admin/broadcast') {
      const text = clean(body.text, 500);
      if (!text) return fail(res, 'اكتب الرسالة');
      online.forEach((_, k) => push(k, { type: 'alert', text, all: true }));
    } else if (route === 'POST /api/admin/news-delete') {
      news = news.filter(n => n.id !== body.id);
      sendNews();
    } else if (route === 'POST /api/admin/word') {
      const word = clean(body.word, 30);
      if (body.remove) words = words.filter(w => w !== word);
      else if (word.length < 2) return fail(res, 'اكتب كلمة');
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
    const body = await readBody(req);
    const name = clean(body.name, 20), key = keyOf(name), password = String(body.password ?? '');
    const device = clean(body.device, 64);
    if (!NAME_RE.test(name)) return fail(res, 'الاسم من 3 إلى 20 حرف أو رقم');
    if (password.length < 6 || password.length > 50) return fail(res, 'كلمة السر من 6 إلى 50 خانة');
    if (url.pathname === '/api/register') {
      if (off.register) return fail(res, '🔒 عمل الحسابات مسكّر مؤقتاً', 403);
      if (!ARABIC_RE.test(name)) return fail(res, 'الاسم لازم يكون بالعربي');
      if (!strong(password)) return fail(res, STRONG_MSG);
      if (blockedDevices.has(device) || blockedIps.has(ip)) return fail(res, '🚫 ممنوع تعمل حساب جديد لأنك مبند', 403);
      if (isBad(name)) return fail(res, 'الاسم غير لائق');
      if (users.has(key)) return fail(res, 'الاسم محجوز، اختار غيره');
      const user = { name, device, ip };
      await setPassword(user, password);
      if (users.has(key)) return fail(res, 'الاسم محجوز، اختار غيره');
      users.set(key, user);
      return login(res, key, news.filter(n => n.kind === 'update').slice(0, 5));
    } else {
      if (limited('user' + key, 8)) return fail(res, 'محاولات كثيرة، استنى دقيقة', 429);
      const user = users.get(key);
      if (!user || !(await checkPassword(user, password))) return fail(res, 'الاسم أو كلمة السر غلط', 401);
      Object.assign(user, { device: device || user.device, ip });
      if (user.ban) block(key);
    }
    return login(res, key);
  }

  // ----- من هنا لازم تسجيل دخول -----
  const token = String(req.headers.authorization || '');
  const key = tokens.get(sha(token));
  if (!key) return fail(res, 'سجّل دخول من جديد', 401);
  const user = users.get(key);

  if (route === 'GET /api/me') return send(res, 200, { id: key, name: user.name, ban: user.ban || null });
  if (route === 'GET /api/support') return send(res, 200, { messages: tickets.get(key) || [] });
  if (req.method !== 'POST') return fail(res, 'غير موجود', 404);
  const body = await readBody(req);

  if (route === 'POST /api/support') { // متاح للمبند كمان عشان يعترض
    if (limited('support' + key, 10)) return fail(res, 'رسائل كثيرة، استنى دقيقة', 429);
    const text = clean(body.text, 500);
    if (!text) return fail(res, 'اكتب رسالتك');
    tickets.set(key, [...(tickets.get(key) || []), { from: 'user', text }].slice(-100));
    persist();
    return send(res, 200, {});
  }
  if (route === 'POST /api/logout') {
    tokens.delete(sha(token));
    disconnect(key);
    persist();
    return send(res, 200, {});
  }
  if (user.ban) return fail(res, 'حسابك مبند', 403);

  if (route === 'POST /api/rename') {
    if (limited('rename' + key, 5)) return fail(res, 'استنى دقيقة', 429);
    if (Date.now() - (user.renamedAt || 0) < 600000) return fail(res, 'بتقدر تغير اسمك مرة كل 10 دقايق');
    const name = clean(body.name, 20);
    const error = renameUser(key, name);
    if (error) return fail(res, error);
    user.renamedAt = Date.now();
    return login(res, keyOf(name));
  }
  if (route === 'POST /api/avatar') {
    if (limited('avatar' + key, 5)) return fail(res, 'على مهلك شوي', 429);
    if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,40000}$/.test(body.image)) return fail(res, 'صورة غير صالحة');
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
      user.fx = id;
    } else {
      const item = Object.hasOwn(SHOP, id) && SHOP[id];
      if (!item) return fail(res, 'غير موجود');
      if (owned.includes(id)) return fail(res, 'اشتريته من قبل');
      if ((user.coins || 0) < item.price) return fail(res, 'ما معك قطع كفاية');
      user.coins -= item.price;
      owned.push(id);
      user.fx = id;
    }
    persist();
    push(key, wallet(user));
    refresh(key);
    sendOnline();
    return send(res, 200, {});
  }

  const c = online.get(key);
  if (!c) return fail(res, 'الاتصال مقطوع، حدّث الصفحة', 409);

  if (route === 'POST /api/create' || route === 'POST /api/join') {
    if (limited('room' + key, 15)) return fail(res, 'محاولات كثيرة، استنى دقيقة', 429);
    const room = clean(body.room, 30), password = String(body.password ?? '');
    if (url.pathname === '/api/create') {
      if (off.rooms) return fail(res, OFF_MSG, 403);
      if (room.length < 2) return fail(res, 'اكتب اسم الغرفة');
      if (isBad(room)) return punish(res, key, 'اسم غرفة');
      if (rooms.has(room)) return fail(res, 'في غرفة بنفس الاسم');
      if (rooms.size >= 100) return fail(res, 'وصلنا الحد الأقصى للغرف');
      rooms.set(room, { password: password.slice(0, 50), owner: key });
      persist();
    } else {
      const r = rooms.get(room);
      if (!r || (r.private && !r.private.includes(key))) return fail(res, 'الغرفة غير موجودة');
      if (!user.admin && Date.now() - (r.kicked?.[key] || 0) < 300000) return fail(res, 'انطردت من هالغرفة، استنى 5 دقايق', 403);
      if (r.password && !same(r.password, password)) return fail(res, 'كلمة سر الغرفة غلط', 401);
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
    const text = clean(body.text, 1000), image = String(body.image || ''), sticker = String(body.sticker || '');
    if (!c.room || (!text && !image && !sticker)) return send(res, 200, {});
    if (isMuted(key, c.room, 'chat')) return fail(res, 'إنت ممنوع من الكتابة', 403);
    if (off.chat && !user.admin) return fail(res, OFF_MSG, 403);
    if ((image || sticker) && off.images) return fail(res, OFF_MSG, 403);
    if (sticker && !/^data:image\/(png|webp);base64,[A-Za-z0-9+/=]{100,60000}$/.test(sticker)) return fail(res, 'ستيكر غير صالح');
    if (image && !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,400000}$/.test(image)) return fail(res, 'صورة غير صالحة');
    if (limited('chat' + key, 60) || (image && limited('image' + key, 6)) || (sticker && limited('sticker' + key, 12))) return fail(res, 'على مهلك شوي', 429);
    // أوامر الأدمن بالشات: ban اسم / kick اسم (ما بتنبعت للناس)
    const cmd = user.admin && !image && !sticker && text.match(/^(ban|kick)\s+(.+)$/i);
    if (cmd) {
      const target = keyOf(cmd[2]), t = users.get(target), say = msg => push(key, { type: 'alert', text: msg });
      if (!t) say('ما لقيت حدا بهالاسم: ' + cmd[2]);
      else if (target === key || t.admin) say('ما بتقدر على هالحساب (أدمن أو إنت)');
      else if (cmd[1].toLowerCase() === 'ban') { ban(target, 'باند من الأدمن ' + user.name); say('🚫 تم باند ' + t.name); }
      else {
        const room = online.get(target)?.room;
        if (!room) say(t.name + ' مش موجود بغرفة');
        else {
          rooms.get(room).kicked = { ...rooms.get(room).kicked, [target]: Date.now() };
          leaveRoom(target);
          push(target, { type: 'lobby', note: user.name + ' طردك من الغرفة' });
          say('👢 تم طرد ' + t.name);
          persist();
        }
      }
      return send(res, 200, {});
    }
    if (isBad(text)) return punish(res, key, 'الشات');
    const msg = { type: 'chat', id: key, name: user.name, av: user.av || 0, fx: user.fx || '', text, image: image || undefined, sticker: sticker || undefined };
    const past = [...(history.get(c.room) || []), msg].slice(-50);
    let images = 0;
    for (let i = past.length - 1; i >= 0; i--) if ((past[i].image || past[i].sticker) && ++images > 8) past.splice(i, 1);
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
      if (limited('music' + key, 6)) return fail(res, 'على مهلك شوي', 429);
      const q = clean(body.q, 200);
      if (!q) return fail(res, 'اكتب اسم الأغنية');
      if (!q.includes('http') && isBad(q)) return punish(res, key, 'طلب أغنية');
      const song = await findSong(q);
      if (song.error) return fail(res, song.error);
      if (c.room !== room) return send(res, 200, {});
      music.set(room, { ...song, by: user.name, startedAt: Date.now() });
    }
    sendMusic(room);
    return send(res, 200, {});
  }
  if (route === 'POST /api/call') {
    const to = body.target;
    if (off.calls) return fail(res, OFF_MSG, 403);
    if (limited('call' + key, 6)) return fail(res, 'على مهلك شوي', 429);
    if (to === key || !online.has(to)) return fail(res, 'مش متصل هلأ');
    if (rings.has(to) || [...rings.values()].some(r => r.from === key)) return fail(res, 'في مكالمة عم ترن');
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
    if (body.accept && online.has(from)) {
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
    const room = c.room, r = rooms.get(room), target = body.target;
    if (!r || (r.owner !== key && !user.admin)) return fail(res, 'ما عندك صلاحية', 403);
    if (target === key || online.get(target)?.room !== room) return fail(res, 'مش موجود بالغرفة');
    if (users.get(target).admin) return fail(res, 'هاد أدمن، ما بتقدر عليه', 403);
    if (body.action === 'kick') {
      r.kicked = { ...r.kicked, [target]: Date.now() };
      leaveRoom(target);
      push(target, { type: 'lobby', note: user.name + ' طردك من الغرفة' });
    } else if (body.action === 'chat' || body.action === 'voice') {
      r.muted = { ...r.muted, [target]: { ...r.muted?.[target], [body.action]: body.on ? untilOf(body.minutes) : false } };
      refresh(target);
    }
    persist();
    return send(res, 200, {});
  }
  if (route === 'POST /api/signal') {
    if (c.room && online.get(body.to)?.room === c.room) push(body.to, { type: 'signal', from: key, data: body.data });
    return send(res, 200, {});
  }
  fail(res, 'غير موجود', 404);
}

function enterRoom(key, room) {
  online.get(key).room = room;
  const ice = [{ urls: 'stun:stun.l.google.com:19302' }];
  if (TURN_URL) ice.push({ urls: TURN_URL, username: TURN_USER, credential: TURN_PASS });
  const others = inRoom(room).filter(k => k !== key);
  push(key, { type: 'room', room, private: !!rooms.get(room)?.private, ice, me: person(key), members: others.map(person), history: history.get(room) || [] });
  push(key, flags(key));
  push(key, { type: 'music', music: musicOf(room) });
  others.forEach(k => push(k, { type: 'joined', ...person(key) }));
  sendRooms();
}

load().then(() => {
  http.createServer((req, res) => handle(req, res).catch(e => {
    console.error(e.message);
    if (!res.headersSent) fail(res, 'طلب غير صالح');
  })).listen(PORT, () => {
    console.log(`التطبيق: http://localhost:${PORT} | المشرف: /admin`);
    if (!process.env.ADMIN_PASSWORD) console.log(`كلمة سر المشرف (مؤقتة): ${ADMIN_PASSWORD}`);
  });
  setInterval(() => online.forEach(c => c.res?.write(': ping\n\n')), 25000);
}).catch(e => { console.error('ما قدرت أقرأ قاعدة البيانات:', e.message); process.exit(1); });
