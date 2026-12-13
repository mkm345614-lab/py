// تطبيق سوالف: شات + صوت. ما يحتاج أي مكتبات. التشغيل: node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
const DB_FILE = path.join(__dirname, 'data.json');

// ---------- التخزين ----------
let db = { rooms: {}, tickets: {} };
try { db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
const save = () => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
const rooms = new Map(Object.entries(db.rooms));
const tickets = new Map(Object.entries(db.tickets));
const persist = () => {
  db = { rooms: Object.fromEntries(rooms), tickets: Object.fromEntries(tickets) };
  save();
};

const sessions = new Map(); // token -> {id, name, code, res, timer}

// ---------- أدوات ----------
const CODE_RE = /^[\p{L}\p{N}]{10}$/u; // عشر خانات بالضبط
const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const same = (a, b) => {
  const h = s => crypto.createHash('sha256').update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};

const hits = new Map(); // حماية من تخمين كلمات السر
function limited(req, bucket, max) {
  const key = bucket + req.socket.remoteAddress;
  const now = Date.now();
  const list = (hits.get(key) || []).filter(t => now - t < 60000);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
const fail = (res, msg, status = 400) => send(res, status, { error: msg });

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

const push = (s, msg) => s.res && s.res.write(`data: ${JSON.stringify(msg)}\n\n`);
const members = code => [...sessions.values()].filter(s => s.code === code);
const broadcast = (code, msg, except) =>
  members(code).forEach(s => s.id !== except && push(s, msg));

function drop(token) {
  const s = sessions.get(token);
  if (!s) return;
  clearTimeout(s.timer);
  sessions.delete(token);
  s.res?.end();
  broadcast(s.code, { type: 'left', id: s.id, name: s.name });
}

function enter(res, name, code) {
  if (members(code).some(s => s.name === name)) return fail(res, 'الاسم مستخدم بالغرفة، اختار غيره');
  if (members(code).length >= 8) return fail(res, 'الغرفة ممتلئة (8 أشخاص)');
  const token = crypto.randomUUID();
  const s = { id: crypto.randomUUID(), name, code, res: null };
  s.timer = setTimeout(() => drop(token), 15000);
  sessions.set(token, s);
  send(res, 200, { token, id: s.id, name, code });
}

// ---------- المسارات ----------
const pages = { '/': 'index.html', '/admin': 'admin.html' };

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    const route = req.method + ' ' + url.pathname;

    if (req.method === 'GET' && pages[url.pathname]) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(fs.readFileSync(path.join(__dirname, pages[url.pathname])));
    }

    if (route === 'GET /api/events') {
      const token = url.searchParams.get('token');
      const s = sessions.get(token);
      if (!s) return fail(res, 'انتهت الجلسة', 401);
      clearTimeout(s.timer);
      s.res?.end();
      s.res = res;
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
      push(s, { type: 'members', list: members(s.code).filter(m => m.id !== s.id).map(m => ({ id: m.id, name: m.name })) });
      broadcast(s.code, { type: 'joined', id: s.id, name: s.name }, s.id);
      req.on('close', () => {
        if (s.res !== res) return;
        s.res = null;
        s.timer = setTimeout(() => drop(token), 8000);
      });
      return;
    }

    const isAdminRoute = url.pathname.startsWith('/api/admin/');
    if (isAdminRoute) {
      if (limited(req, 'admin', 40)) return fail(res, 'محاولات كثيرة، استنى دقيقة', 429);
      if (!same(req.headers['x-admin-key'] || '', encodeURIComponent(ADMIN_PASSWORD)))
        return fail(res, 'كلمة سر المشرف غلط', 401);
    }

    if (route === 'GET /api/admin/data') {
      return send(res, 200, {
        rooms: [...rooms].map(([code, r]) => ({ code, password: r.password, online: members(code).map(m => m.name) })),
        tickets: [...tickets].map(([id, t]) => ({ id, ...t })),
      });
    }

    if (route === 'GET /api/support') {
      const t = tickets.get(url.searchParams.get('ticket'));
      return send(res, 200, { messages: t ? t.messages : [] });
    }

    if (req.method !== 'POST') return fail(res, 'غير موجود', 404);
    const body = await readBody(req);

    if (route === 'POST /api/create' || route === 'POST /api/join') {
      if (limited(req, 'join', 15)) return fail(res, 'محاولات كثيرة، استنى دقيقة', 429);
      const name = clean(body.name, 20);
      const code = clean(body.code, 50);
      const password = String(body.password ?? '');
      if (name.length < 2) return fail(res, 'اكتب اسمك (حرفين على الأقل)');
      if (!CODE_RE.test(code)) return fail(res, 'الكود لازم يكون 10 أحرف أو أرقام بالضبط');
      if (password.length < 4 || password.length > 50) return fail(res, 'كلمة السر من 4 إلى 50 خانة');
      if (url.pathname === '/api/create') {
        if (rooms.has(code)) return fail(res, 'الكود مستخدم، اختار غيره');
        rooms.set(code, { password, createdAt: Date.now() });
        persist();
      } else {
        const room = rooms.get(code);
        if (!room || !same(room.password, password)) return fail(res, 'الكود أو كلمة السر غلط', 401);
      }
      return enter(res, name, code);
    }

    if (route === 'POST /api/support') {
      if (limited(req, 'support', 15)) return fail(res, 'رسائل كثيرة، استنى دقيقة', 429);
      const text = clean(body.text, 500);
      if (!text) return fail(res, 'اكتب رسالتك');
      let id = body.ticket;
      if (!tickets.has(id)) {
        id = crypto.randomUUID();
        tickets.set(id, { name: clean(body.name, 20) || 'زائر', messages: [] });
      }
      tickets.get(id).messages.push({ from: 'user', text });
      persist();
      return send(res, 200, { ticket: id });
    }

    if (route === 'POST /api/admin/reply') {
      const t = tickets.get(body.ticket);
      const text = clean(body.text, 500);
      if (!t || !text) return fail(res, 'رد غير صالح');
      t.messages.push({ from: 'admin', text });
      persist();
      return send(res, 200, {});
    }

    if (route === 'POST /api/admin/delete-room') {
      rooms.delete(body.code);
      persist();
      for (const [token, s] of sessions) if (s.code === body.code) { push(s, { type: 'closed' }); drop(token); }
      return send(res, 200, {});
    }

    // من هنا لازم يكون داخل غرفة
    const s = sessions.get(body.token);
    if (!s) return fail(res, 'انتهت الجلسة', 401);

    if (route === 'POST /api/chat') {
      const text = clean(body.text, 1000);
      if (text) broadcast(s.code, { type: 'chat', name: s.name, id: s.id, text });
      return send(res, 200, {});
    }
    if (route === 'POST /api/signal') {
      const target = members(s.code).find(m => m.id === body.to);
      if (target) push(target, { type: 'signal', from: s.id, data: body.data });
      return send(res, 200, {});
    }
    if (route === 'POST /api/leave') {
      drop(body.token);
      return send(res, 200, {});
    }
    fail(res, 'غير موجود', 404);
  } catch {
    if (!res.headersSent) fail(res, 'طلب غير صالح');
  }
}).listen(PORT, () => {
  console.log(`التطبيق: http://localhost:${PORT}`);
  console.log(`لوحة المشرف: http://localhost:${PORT}/admin`);
  if (!process.env.ADMIN_PASSWORD) console.log(`كلمة سر المشرف (مؤقتة): ${ADMIN_PASSWORD}`);
});

setInterval(() => sessions.forEach(s => s.res?.write(': ping\n\n')), 25000);
