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
  // غرف النسخة القديمة (بالأكواد) بتنتقل بنفس الاسم
  Object.entries(db.rooms || {}).forEach(([k, v]) => rooms.set(k, { password: v.password || '' }));
}

let saveTimer = null, saving = Promise.resolve();
function flush() {
  clearTimeout(saveTimer);
  saveTimer = null;
  const data = JSON.stringify({
    users: Object.fromEntries(users), rooms: Object.fromEntries(rooms),
    tickets: Object.fromEntries(tickets), tokens: Object.fromEntries(tokens),
  });
  saving = saving
    .then(() => RURL ? redis(['SET', 'swalif', data]) : fs.promises.writeFile(DB_FILE, data))
    .catch(e => console.error('فشل الحفظ:', e.message));
  return saving;
}
const persist = () => { saveTimer ||= setTimeout(flush, 500); };
process.on('SIGTERM', () => flush().then(() => process.exit(0)));

// ---------- أدوات ----------
const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const keyOf = name => clean(name, 20).normalize('NFKC').toLowerCase();
const NAME_RE = /^[\p{L}\p{N}_ ]{3,20}$/u;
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
      if (raw.length > 100000) { reject(new Error('big')); req.destroy(); }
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
const person = k => ({ id: k, name: users.get(k).name, voiceMuted: !!users.get(k).muteVoice });
const music = new Map(); // room -> الأغنية الشغالة
const musicOf = room => { const m = music.get(room); return m ? { ...m, elapsed: Math.floor((Date.now() - m.startedAt) / 1000) } : null; };
const sendMusic = room => inRoom(room).forEach(k => push(k, { type: 'music', music: musicOf(room) }));
const flags = k => ({ type: 'flags', chatMuted: !!users.get(k).muteChat, voiceMuted: !!users.get(k).muteVoice });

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
const roomList = () => [...rooms].map(([name, r]) => ({ name, locked: !!r.password, count: inRoom(name).length }));
const sendRooms = () => { const msg = { type: 'rooms', list: roomList() }; online.forEach((_, k) => push(k, msg)); };

function leaveRoom(key) {
  const c = online.get(key);
  if (!c?.room) return;
  const room = c.room;
  c.room = null;
  inRoom(room).forEach(k => push(k, { type: 'left', ...person(key) }));
  if (!inRoom(room).length) music.delete(room);
  sendRooms();
}
function disconnect(key, msg) {
  const c = online.get(key);
  if (!c) return;
  if (msg) push(key, msg);
  leaveRoom(key);
  clearTimeout(c.timer);
  online.delete(key);
  c.res?.end();
}
const revoke = key => tokens.forEach((k, t) => k === key && tokens.delete(t));

function login(res, key) {
  const token = crypto.randomBytes(24).toString('base64url');
  tokens.set(sha(token), key);
  persist();
  const { name, ban } = users.get(key);
  send(res, 200, { token, id: key, name, ban: ban || null });
}

// ---------- المسارات ----------
const pages = { '/': 'index.html', '/admin': 'admin.html' };

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const route = req.method + ' ' + url.pathname;
  const ip = ipOf(req);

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
    if (c.room) enterRoom(key, c.room); else push(key, { type: 'lobby' });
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
        permanent: !!RURL,
        rooms: [...rooms].map(([name, r]) => ({ name, song: music.get(name)?.title || null, password: r.password, online: inRoom(name).map(k => users.get(k).name) })),
        users: [...users].map(([id, u]) => ({ id, name: u.name, ban: u.ban || null, muteChat: !!u.muteChat, muteVoice: !!u.muteVoice, online: online.has(id), room: online.get(id)?.room || null })),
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
      user.ban = { reason, message };
      disconnect(body.id, { type: 'banned', ban: user.ban });
    } else if (route === 'POST /api/admin/unban' && user) {
      delete user.ban;
    } else if (route === 'POST /api/admin/reset' && user) {
      const password = String(body.password ?? '');
      if (password.length < 6 || password.length > 50) return fail(res, 'كلمة السر من 6 إلى 50 خانة');
      await setPassword(user, password);
      revoke(body.id);
      disconnect(body.id, { type: 'logout' });
    } else if (route === 'POST /api/admin/kick' && user) {
      if (!online.get(body.id)?.room) return fail(res, 'مش موجود بغرفة');
      leaveRoom(body.id);
      push(body.id, { type: 'lobby', note: 'المشرف طلّعك من الغرفة' });
    } else if (route === 'POST /api/admin/mute' && user) {
      user[body.kind === 'voice' ? 'muteVoice' : 'muteChat'] = !!body.on;
      push(body.id, flags(body.id));
      const room = online.get(body.id)?.room;
      if (room) inRoom(room).forEach(k => push(k, { type: 'voiceMuted', id: body.id, muted: !!user.muteVoice }));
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
    if (!NAME_RE.test(name)) return fail(res, 'الاسم من 3 إلى 20 حرف أو رقم');
    if (password.length < 6 || password.length > 50) return fail(res, 'كلمة السر من 6 إلى 50 خانة');
    if (url.pathname === '/api/register') {
      if (users.has(key)) return fail(res, 'الاسم محجوز، اختار غيره');
      const user = { name };
      await setPassword(user, password);
      if (users.has(key)) return fail(res, 'الاسم محجوز، اختار غيره');
      users.set(key, user);
    } else {
      if (limited('user' + key, 8)) return fail(res, 'محاولات كثيرة، استنى دقيقة', 429);
      const user = users.get(key);
      if (!user || !(await checkPassword(user, password))) return fail(res, 'الاسم أو كلمة السر غلط', 401);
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

  const c = online.get(key);
  if (!c) return fail(res, 'الاتصال مقطوع، حدّث الصفحة', 409);

  if (route === 'POST /api/create' || route === 'POST /api/join') {
    if (limited('room' + key, 15)) return fail(res, 'محاولات كثيرة، استنى دقيقة', 429);
    const room = clean(body.room, 30), password = String(body.password ?? '');
    if (url.pathname === '/api/create') {
      if (room.length < 2) return fail(res, 'اكتب اسم الغرفة');
      if (rooms.has(room)) return fail(res, 'في غرفة بنفس الاسم');
      if (rooms.size >= 100) return fail(res, 'وصلنا الحد الأقصى للغرف');
      rooms.set(room, { password: password.slice(0, 50) });
      persist();
    } else {
      const r = rooms.get(room);
      if (!r) return fail(res, 'الغرفة غير موجودة');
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
    const text = clean(body.text, 1000);
    if (!c.room || !text) return send(res, 200, {});
    if (user.muteChat) return fail(res, 'المشرف مانعك من الكتابة', 403);
    if (limited('chat' + key, 60)) return fail(res, 'على مهلك شوي', 429);
    const msg = { type: 'chat', ...person(key), text };
    history.set(c.room, [...(history.get(c.room) || []), msg].slice(-50));
    inRoom(c.room).forEach(k => push(k, msg));
    return send(res, 200, {});
  }
  if (route === 'POST /api/music' || route === 'POST /api/music-stop') {
    const room = c.room;
    if (!room) return fail(res, 'ادخل غرفة أول');
    if (user.muteChat) return fail(res, 'المشرف مانعك', 403);
    if (url.pathname === '/api/music-stop') music.delete(room);
    else {
      if (limited('music' + key, 6)) return fail(res, 'على مهلك شوي', 429);
      const q = clean(body.q, 200);
      if (!q) return fail(res, 'اكتب اسم الأغنية');
      const song = await findSong(q);
      if (song.error) return fail(res, song.error);
      if (c.room !== room) return send(res, 200, {});
      music.set(room, { ...song, by: user.name, startedAt: Date.now() });
    }
    sendMusic(room);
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
  push(key, { type: 'room', room, ice, members: others.map(person), history: history.get(room) || [] });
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
