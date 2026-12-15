// 🎬 صانع GIF: قوالب أنيميشن جاهزة + مرمّز GIF89a نقي بالـ JS (بدون أي مكتبات).
// يشتغل بالصفحة (window.MegaGIF) وبـ Node للاختبار (module.exports).
(function () {
  const TAU = Math.PI * 2;
  const mulberry = seed => function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const heartPath = (c, x, y, s, rot) => {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath();
    c.moveTo(0, s * 0.35);
    c.bezierCurveTo(-s * 1.1, -s * 0.3, -s * 0.5, -s, 0, -s * 0.42);
    c.bezierCurveTo(s * 0.5, -s, s * 1.1, -s * 0.3, 0, s * 0.35);
    c.closePath(); c.fill(); c.restore();
  };
  const vgrad = (c, w, h, stops) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(s => g.addColorStop(s[0], s[1])); c.fillStyle = g; c.fillRect(0, 0, w, h); };

  // ---------- قوالب الأنيميشن: fn(ctx, w, h, tSec) حتمية بالنسبة للوقت ----------
  const TEMPLATES = {
    hearts(c, w, h, t) {
      vgrad(c, w, h, [[0, '#3b0a24'], [1, '#14051f']]);
      const R = mulberry(42);
      for (let i = 0; i < 26; i++) {
        const sx = R(), sp = 0.25 + R() * 0.5, sz = 0.035 + R() * 0.05, ph = R() * TAU, col = ['#fb7185', '#e11d48', '#f9a8d4', '#f43f5e'][i % 4];
        const y = ((sx * 3 + t * sp * 0.12) % 1.15 - 0.07) * h;
        const x = sx * w + Math.sin(t * 1.5 + ph) * w * 0.02;
        c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 2 + ph) * 0.5 + 0.25;
        c.fillStyle = col; heartPath(c, x, y, sz * h * (1 + 0.14 * Math.sin(t * 3 + ph)), Math.sin(t + ph) * 0.3);
      }
      c.globalAlpha = 1;
    },
    snow(c, w, h, t) {
      vgrad(c, w, h, [[0, '#0a1d3d'], [1, '#16345f']]);
      const R = mulberry(7);
      c.fillStyle = '#fff';
      for (let i = 0; i < 110; i++) {
        const sx = R(), sy = R(), sp = 0.05 + R() * 0.1, sz = 1 + R() * 2.4, ph = R() * TAU;
        const y = ((sy + t * sp) % 1.05) * h - h * 0.02;
        const x = sx * w + Math.sin(t * 1.2 + ph) * 8;
        c.globalAlpha = 0.45 + R() * 0.55;
        c.beginPath(); c.arc(x, y, sz, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    },
    fireworks(c, w, h, t) {
      vgrad(c, w, h, [[0, '#03030f'], [1, '#12041f']]);
      const cols = ['#f87171', '#fde047', '#60a5fa', '#4ade80', '#e879f9', '#fb923c'];
      c.fillStyle = '#fff';
      const R0 = mulberry(99);
      for (let i = 0; i < 60; i++) { c.globalAlpha = 0.3 + R0() * 0.7; c.beginPath(); c.arc(R0() * w, R0() * h * 0.6, R0() * 1.4, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
      for (let b = Math.floor(t / 0.95) - 1; b <= Math.floor(t / 0.95); b++) {
        if (b < 0) continue;
        const lt = t - b * 0.95; if (lt < 0 || lt > 0.95) continue;
        const R = mulberry(b * 977 + 13);
        const ox = w * (0.2 + R() * 0.6), oy = h * (0.2 + R() * 0.4), col = cols[b % cols.length];
        c.fillStyle = col;
        for (let i = 0; i < 22; i++) {
          const a = R() * TAU, sp = (0.25 + R() * 0.6) * w;
          const x = ox + Math.cos(a) * sp * lt, y = oy + Math.sin(a) * sp * lt + lt * lt * h * 0.35;
          c.globalAlpha = Math.max(0, 1 - lt / 0.95);
          c.beginPath(); c.arc(x, y, 1 + R() * 2, 0, TAU); c.fill();
        }
      }
      c.globalAlpha = 1;
    },
    matrix(c, w, h, t) {
      c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      const GL = 'ｱｲｳｴｵｶｷｸｹｺ01ABCDEF$#*+=';
      const sx = Math.max(10, w / 36), cols = Math.floor(w / sx);
      c.font = sx * 0.95 + 'px monospace'; c.textAlign = 'center';
      const R = mulberry(31);
      for (let i = 0; i < cols; i++) {
        const ph = R(), sp = 0.35 + R() * 0.5;
        const headY = (((ph + t * sp * 0.25) % 1.3) - 0.15) * h;
        for (let j = 0; j < 7; j++) {
          const y = headY - j * sx;
          if (y < -sx || y > h + sx) continue;
          c.fillStyle = j === 0 ? 'rgba(220,255,230,.95)' : `rgba(34,197,94,${0.7 - j * 0.09})`;
          c.fillText(GL[(i * 7 + j * 3 + Math.floor(t * 9 + i)) % GL.length], sx * (i + 0.5), y);
        }
      }
    },
    confetti(c, w, h, t) {
      vgrad(c, w, h, [[0, '#2e1065'], [1, '#831843']]);
      const cols = ['#f472b6', '#facc15', '#4ade80', '#60a5fa', '#c084fc', '#fb923c'];
      const R = mulberry(55);
      for (let i = 0; i < 46; i++) {
        const sx = R(), sy = R(), sp = 0.16 + R() * 0.3, rot = R() * TAU, vr = (R() - 0.5) * 6, ph = R() * TAU;
        const y = ((sy + t * sp) % 1.1 - 0.05) * h;
        const x = sx * w + Math.sin(t * 2 + ph) * 10;
        c.save(); c.translate(x, y); c.rotate(rot + t * vr); c.fillStyle = cols[i % cols.length];
        const s = w * 0.016 + (i % 3) * 2;
        c.fillRect(-s / 2, -s * 0.3, s, s * 0.6); c.restore();
      }
    },
    galaxy(c, w, h, t) {
      const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7);
      g.addColorStop(0, '#2e1065'); g.addColorStop(0.5, '#12042b'); g.addColorStop(1, '#02020a');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const R = mulberry(1234);
      for (let i = 0; i < 120; i++) {
        const x = R() * w, y = R() * h, ph = R() * TAU;
        c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.4 + ph));
        c.fillStyle = i % 7 === 0 ? '#fbcfe8' : '#fff';
        c.beginPath(); c.arc(x, y, 0.6 + (i % 3) * 0.5, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        const a = t * (0.5 + i * 0.22) + i * 2.1, rx = w * (0.16 + i * 0.09), ry = rx * 0.42;
        const x = w / 2 + Math.cos(a) * rx, y = h / 2 + Math.sin(a) * ry;
        c.fillStyle = ['#f9a8d4', '#7dd3fc', '#fde68a'][i];
        c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill();
      }
      const ph = (t % 3.2) / 0.5;
      if (ph < 1) {
        const x = w * (0.85 - ph * 0.55), y = h * (0.08 + ph * 0.5);
        const grd = c.createLinearGradient(x, y, x + w * 0.14, y - h * 0.1);
        grd.addColorStop(0, 'rgba(255,255,255,.95)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
        c.strokeStyle = grd; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * 0.14, y - h * 0.1); c.stroke();
      }
    },
    ocean(c, w, h, t) {
      vgrad(c, w, h, [[0, '#082f49'], [0.6, '#0e7490'], [1, '#155e75']]);
      const R = mulberry(2024);
      c.fillStyle = '#fef9c3';
      c.beginPath(); c.arc(w * 0.82, h * 0.2 + Math.sin(t * 0.8) * 3, w * 0.05, 0, TAU); c.fill();
      [['rgba(34,211,238,.35)', 0.62, 1], ['rgba(45,212,191,.4)', 0.72, 0.6], ['rgba(56,130,246,.45)', 0.84, 1.4]].forEach(([col, base, sp], li) => {
        c.fillStyle = col; c.beginPath(); c.moveTo(0, h);
        for (let x = 0; x <= w; x += 6) c.lineTo(x, h * base + Math.sin(x * 0.03 + t * 2 * sp + li * 2) * h * 0.045);
        c.lineTo(w, h); c.closePath(); c.fill();
      });
      c.strokeStyle = 'rgba(207,250,254,.8)'; c.lineWidth = 1.4;
      for (let i = 0; i < 16; i++) {
        const sx = R(), sy = R(), sp = 0.1 + R() * 0.16, ph = R() * TAU;
        const y = h - (((sy + t * sp) % 0.55)) * h;
        c.beginPath(); c.arc(sx * w + Math.sin(t * 2 + ph) * 4, y, 1.5 + (i % 3), 0, TAU); c.stroke();
      }
    },
    rainbow(c, w, h, t) {
      c.fillStyle = '#070712'; c.fillRect(0, 0, w, h);
      c.save(); c.translate(w / 2, h / 2);
      for (let i = 0; i < 42; i++) {
        const r = (i / 42) * w * 0.46, a0 = t * 1.3 + i * 0.12;
        c.strokeStyle = `hsla(${(t * 90 + i * 8.5) % 360},95%,62%,.85)`;
        c.lineWidth = Math.max(2, w * 0.012);
        c.beginPath(); c.arc(0, 0, r, a0, a0 + Math.PI * (1.1 + 0.5 * Math.sin(t + i))); c.stroke();
      }
      c.restore();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.02, 0, TAU); c.fill();
    },
    emojiPop(c, w, h, t) {
      const hue = (t * 40) % 360;
      vgrad(c, w, h, [[0, `hsl(${hue},70%,22%)`], [1, `hsl(${(hue + 60) % 360},70%,12%)`]]);
      const ems = ['🚀', '🔥', '💖', '⭐', '🎉', '🌈'];
      const e = ems[Math.floor(t * 1.4) % ems.length];
      const s = h * 0.52 * (1 + 0.16 * Math.sin(t * 6));
      c.font = s + 'px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.save(); c.translate(w / 2, h / 2 + Math.sin(t * 3) * h * 0.04); c.rotate(Math.sin(t * 2.2) * 0.14);
      c.fillText(e, 0, 0); c.restore();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.font = `bold ${Math.round(h * 0.07)}px sans-serif`;
      c.fillText('★ ★ ★', w / 2, h * 0.88);
    },
  };

  // ---------- لوحة ألوان تكيفية (Median Cut) ----------
  function buildPalette(frames, maxColors = 256) {
    const samples = [];
    let total = 0;
    for (const f of frames) total += f.data.length / 4;
    const stepN = Math.max(1, Math.floor(total / 12000) || 1);
    let idx = 0;
    for (const f of frames) {
      const d = f.data;
      for (let i = 0; i < d.length; i += 4) if ((idx++ % stepN) === 0) samples.push([d[i], d[i + 1], d[i + 2]]);
    }
    if (!samples.length) samples.push([0, 0, 0]);
    let boxes = [samples];
    while (boxes.length < maxColors) {
      let bi = -1, best = -1, bc = 0;
      boxes.forEach((box, i) => {
        if (box.length < 2) return;
        const mn = [255, 255, 255], mx = [0, 0, 0];
        for (const p of box) for (let ch = 0; ch < 3; ch++) { if (p[ch] < mn[ch]) mn[ch] = p[ch]; if (p[ch] > mx[ch]) mx[ch] = p[ch]; }
        const ranges = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
        const score = Math.max(...ranges) * box.length;
        if (score > best) { best = score; bi = i; bc = ranges.indexOf(Math.max(...ranges)); }
      });
      if (bi < 0) break;
      const box = boxes.splice(bi, 1)[0];
      box.sort((a, b) => a[bc] - b[bc]);
      const mid = box.length >> 1;
      boxes.push(box.slice(0, mid), box.slice(mid));
    }
    return boxes.map(box => {
      let r = 0, g = 0, b = 0;
      for (const p of box) { r += p[0]; g += p[1]; b += p[2]; }
      const n = Math.max(1, box.length);
      return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
    });
  }

  function mapIndices(frames, palette) {
    const cache = new Map();
    const nearest = (r, g, b) => {
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      let v = cache.get(key);
      if (v !== undefined) return v;
      let bi = 0, bd = Infinity;
      for (let i = 0; i < palette.length; i++) {
        const dr = r - palette[i][0], dg = g - palette[i][1], db = b - palette[i][2];
        const d = dr * dr + dg * dg + db * db;
        if (d < bd) { bd = d; bi = i; if (!d) break; }
      }
      cache.set(key, bi);
      return bi;
    };
    return frames.map(f => {
      const d = f.data, out = new Uint8Array(d.length / 4);
      for (let i = 0, j = 0; i < d.length; i += 4, j++) out[j] = nearest(d[i], d[i + 1], d[i + 2]);
      return out;
    });
  }

  // ---------- ترميز LZW الخاص بالـ GIF ----------
  function lzwEncode(indices, minCodeSize) {
    const out = [];
    let cur = 0, curBits = 0, codeSize, nextCode, dict;
    const clear = 1 << minCodeSize, eoi = clear + 1;
    const emit = code => {
      cur |= code << curBits; curBits += codeSize;
      while (curBits >= 8) { out.push(cur & 255); cur >>= 8; curBits -= 8; }
    };
    const reset = () => { dict = new Map(); nextCode = eoi + 1; codeSize = minCodeSize + 1; };
    reset();
    emit(clear);
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const px = indices[i], key = (prefix << 8) | px;
      const found = dict.get(key);
      if (found !== undefined) { prefix = found; continue; }
      emit(prefix);
      if (nextCode < 4096) {
        dict.set(key, nextCode++);
        if (nextCode - 1 >= (1 << codeSize) && codeSize < 12) codeSize++;
      } else {
        emit(clear);
        reset();
      }
      prefix = px;
    }
    emit(prefix);
    emit(eoi);
    if (curBits > 0) out.push(cur & 255);
    return Uint8Array.from(out);
  }

  function encodeGIF(frames, w, h, delayCs) {
    if (!frames.length) throw new Error('ما في فريمات');
    const palette = buildPalette(frames);
    while (palette.length < 256) palette.push([0, 0, 0]);
    const mapped = mapIndices(frames, palette);
    const chunks = [];
    const push = bytes => chunks.push(bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes));
    const push16 = n => push([n & 255, (n >> 8) & 255]);
    push([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]); // GIF89a
    push16(w); push16(h);
    push([0xF7, 0, 0]); // GCT موجود، 256 لون
    for (const [r, g, b] of palette) push([r, g, b]);
    push([0x21, 0xFF, 11]); // NETSCAPE2.0
    push(Array.from('NETSCAPE2.0', ch => ch.charCodeAt(0)));
    push([3, 1]); push16(0); push([0]);
    const delay = Math.max(2, delayCs | 0);
    for (const indices of mapped) {
      push([0x21, 0xF9, 4, 0x04]); push16(delay); push([0, 0]); // GCE: disposal=1، التأخير
      push([0x2C]); push16(0); push16(0); push16(w); push16(h); push([0]);
      push([8]); // min code size
      const comp = lzwEncode(indices, 8);
      for (let i = 0; i < comp.length; i += 255) {
        const slice = comp.subarray(i, Math.min(comp.length, i + 255));
        push([slice.length]); push(slice);
      }
      push([0]);
    }
    push([0x3B]);
    let len = 0; for (const c of chunks) len += c.length;
    const out = new Uint8Array(len);
    let off = 0;
    for (const c of chunks) { out.set(c, off); off += c.length; }
    return out;
  }

  const api = { TEMPLATES, encodeGIF, buildPalette, lzwEncode, mapIndices };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.MegaGIF = api;
})();
