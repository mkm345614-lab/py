// 8 تأثيرات جديدة للمتجر، كلها بنفس محرك الكانفس. ملف مستقل: احذفه وبتضل التأثيرات القديمة شغالة.
(() => {
  const IDS = ['matrix', 'bubbles', 'hearts', 'moon', 'aurora', 'lava', 'diamond', 'blackhole'];
  const css = document.createElement('style');
  const ring = (id, grad, speed, glow) => `.av-wrap.av-${id}::before{opacity:1;background:conic-gradient(${grad});animation:avSpin ${speed}s linear infinite;box-shadow:0 0 14px ${glow}}`;
  const txt = (id, bg, border, glow, name) => `.fx-${id}{background:${bg};border:1px solid ${border};box-shadow:0 0 15px ${glow}}.fx-${id} .fx-name{${name}}`;
  const gradText = (g, extra = '') => `background:${g};background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 2.6s linear infinite;${extra}`;
  css.textContent = [
    txt('matrix', 'linear-gradient(135deg,rgba(0,12,4,.95),rgba(5,46,22,.7))', 'rgba(34,197,94,.7)', 'rgba(34,197,94,.4)', 'color:#86efac;text-shadow:0 0 8px #22c55e,0 0 2px #fff;font-family:ui-monospace,monospace;animation:xFlick 3s infinite'),
    txt('bubbles', 'linear-gradient(135deg,rgba(14,116,144,.3),rgba(190,24,93,.2))', 'rgba(186,230,253,.7)', 'rgba(125,211,252,.35)', gradText('linear-gradient(110deg,#67e8f9,#f9a8d4,#a5b4fc,#67e8f9)')),
    txt('hearts', 'linear-gradient(135deg,rgba(76,5,25,.85),rgba(157,23,77,.45))', 'rgba(251,113,133,.7)', 'rgba(244,63,94,.35)', 'color:#fecdd3;text-shadow:0 0 8px #f43f5e;animation:xBeat 1.4s ease-in-out infinite'),
    txt('moon', 'linear-gradient(135deg,rgba(15,23,42,.95),rgba(30,41,89,.7))', 'rgba(254,240,138,.6)', 'rgba(254,240,138,.25)', 'color:#fef9c3;text-shadow:0 0 10px #fde68a,0 0 22px #6366f1'),
    txt('aurora', 'linear-gradient(135deg,rgba(2,24,43,.9),rgba(6,78,59,.55))', 'rgba(52,211,153,.7)', 'rgba(52,211,153,.35)', gradText('linear-gradient(110deg,#34d399,#22d3ee,#a78bfa,#34d399)', 'filter:drop-shadow(0 0 6px #22d3ee);')),
    txt('lava', 'linear-gradient(135deg,rgba(28,5,2,.95),rgba(127,29,29,.6))', 'rgba(251,146,60,.75)', 'rgba(239,68,68,.4)', gradText('linear-gradient(110deg,#fde047,#fb923c,#ef4444,#fde047)', 'filter:drop-shadow(0 0 6px #ea580c);')),
    txt('diamond', 'linear-gradient(135deg,rgba(15,40,70,.8),rgba(100,116,139,.35))', 'rgba(224,242,254,.85)', 'rgba(186,230,253,.45)', gradText('linear-gradient(110deg,#e0f2fe,#fff,#fbcfe8,#bae6fd,#fef9c3,#e0f2fe)', 'filter:drop-shadow(0 0 5px #fff);')),
    txt('blackhole', 'radial-gradient(ellipse at center,#000 30%,rgba(46,16,101,.9))', 'rgba(168,85,247,.7)', 'rgba(168,85,247,.45)', 'color:#fff;text-shadow:0 0 6px #000,0 0 14px #a855f7,0 0 26px #fb923c'),
    ring('matrix', '#052e16,#22c55e,#bbf7d0,#16a34a,#052e16', 1.8, '#22c55e99'), ring('bubbles', '#67e8f9,#f9a8d4,#a5b4fc,#67e8f9', 3.2, '#a5b4fc88'),
    ring('hearts', '#fecdd3,#f43f5e,#9f1239,#fb7185,#fecdd3', 2.4, '#f43f5eaa'), ring('moon', '#1e1b4b,#fef9c3,#6366f1,#fde68a,#1e1b4b', 4, '#fde68a88'),
    ring('aurora', '#34d399,#22d3ee,#a78bfa,#34d399', 3, '#22d3ee99'), ring('lava', '#fde047,#f97316,#b91c1c,#431407,#f97316,#fde047', 1.5, '#f97316bb'),
    ring('diamond', '#fff,#bae6fd,#f9a8d4,#fde68a,#a7f3d0,#fff', 2, '#e0f2feaa'), ring('blackhole', '#000,#a855f7,#fb923c,#000', 1.2, '#a855f7bb'),
    '@keyframes xFlick{0%,92%,100%{opacity:1}94%{opacity:.55}96%{opacity:1}98%{opacity:.7}}@keyframes xBeat{50%{transform:scale(1.05)}}',
  ].join('\n');
  document.head.append(css);

  const pal = a => a[Math.floor(Math.random() * a.length)];
  const heart = (c, x, y, s, rot, fill) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(0, s * 0.35);
    c.bezierCurveTo(-s * 1.1, -s * 0.3, -s * 0.5, -s, 0, -s * 0.4); c.bezierCurveTo(s * 0.5, -s, s * 1.1, -s * 0.3, 0, s * 0.35);
    c.fillStyle = fill; c.fill(); c.restore();
  };

  DRAW.matrix = (rec, v) => {
    const { b, t, dt, k, bw, bh, x0, y0 } = v, GL = 'ｱｲｳｴｵｶｷｸｹｺ01ABCDEF', sx = 7 * k, cols = Math.max(2, Math.floor(bw / sx));
    rec.m ||= Array.from({ length: cols }, () => ({ y: rnd(-bh, bh), v: rnd(0.5, 1.4) }));
    halo(b, v.cx, v.cy, '34,197,94', 0.12);
    b.font = Math.round(7 * k) + 'px monospace'; b.textAlign = 'center';
    rec.m.forEach((c, i) => {
      c.y += c.v * k * dt * 0.8;
      if (c.y > bh + 30 * k) { c.y = rnd(-20, 0) * k; c.v = rnd(0.5, 1.4); }
      for (let j = 0; j < 6; j++) {
        const y = y0 + c.y - j * 7 * k;
        if (y < y0 - 8 || y > y0 + bh + 8) continue;
        b.fillStyle = j === 0 ? 'rgba(220,255,230,.95)' : `rgba(34,197,94,${0.65 - j * 0.1})`;
        b.fillText(GL[(i * 7 + j * 3 + Math.floor(t / 140 + i)) % GL.length], x0 + sx * (i + 0.5), y);
      }
    });
  };

  DRAW.bubbles = (rec, v) => {
    const { b, f, t, dt, k, cx, cy, bw, bh, x0, y0 } = v;
    halo(b, cx, cy, '125,211,252', 0.14);
    const list = spawn(rec, 'p', 0.1, 9, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 + bh + 4 * k, vy: -rnd(0.3, 0.7) * k, life: 1, decay: rnd(0.008, 0.014), size: rnd(3, 6.5) * k, seed: rnd(0, TAU) }));
    step(list, dt, p => {
      p.x += Math.sin(t * 0.004 + p.seed) * 0.3 * k * dt;
      const pop = p.life < 0.12, r = p.size * (pop ? 1 + (0.12 - p.life) * 5 : 1);
      f.save(); f.globalAlpha = (pop ? p.life / 0.12 : Math.min(1, (1 - p.life) * 6)) * 0.9;
      const g = f.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
      g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(0.75, 'rgba(125,211,252,.12)'); g.addColorStop(1, 'rgba(244,114,182,.55)');
      f.fillStyle = g; f.beginPath(); f.arc(p.x, p.y, r, 0, TAU); f.fill();
      f.strokeStyle = 'rgba(224,242,254,.8)'; f.lineWidth = 0.7; f.stroke();
      f.fillStyle = '#fff'; f.beginPath(); f.arc(p.x - r * 0.35, p.y - r * 0.35, Math.max(0.5, r * 0.18), 0, TAU); f.fill();
      f.restore();
    });
  };

  DRAW.hearts = (rec, v) => {
    const { b, f, t, dt, k, cx, cy, bw, bh, x0, y0 } = v;
    halo(b, cx, cy, '244,63,94', 0.12 + 0.05 * Math.sin(t * 0.006));
    const list = spawn(rec, 'p', 0.12, 10, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 + bh + 2 * k, vy: -rnd(0.35, 0.8) * k, life: 1, decay: rnd(0.01, 0.017), size: rnd(3, 6) * k, seed: rnd(0, TAU) }));
    step(list, dt, p => {
      p.x += Math.sin(t * 0.004 + p.seed) * 0.35 * k * dt;
      f.save(); f.globalAlpha = Math.min(1, p.life * 3, (1 - p.life) * 6);
      heart(f, p.x, p.y, p.size * (1 + 0.18 * Math.sin(t * 0.012 + p.seed)), Math.sin(t * 0.003 + p.seed) * 0.35, p.seed > 3 ? '#fb7185' : '#e11d48');
      f.restore();
    });
    const sp = spawn(rec, 'e', 0.15, 8, dt, () => ({ x: rnd(x0, x0 + bw), y: rnd(y0, y0 + bh), life: 1, decay: 0.04, size: rnd(2, 3.6) * k }));
    step(sp, dt, p => glint(f, p.x, p.y, p.size, '253,164,175', Math.sin(p.life * Math.PI)));
  };

  DRAW.moon = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0 } = v, mx = x0 + bw * 0.9, my = y0 + bh * 0.28, r = Math.min(bh * 0.4, 10 * k) + 2;
    dot(b, mx, my, r * 3.2, '254,240,138', 0.45 + 0.1 * Math.sin(t * 0.003));
    b.save(); b.beginPath(); b.arc(mx, my, r, 0, TAU); b.clip();
    b.beginPath(); b.arc(mx, my, r, 0, TAU); b.arc(mx + r * 0.45, my - r * 0.1, r * 0.85, 0, TAU); b.fillStyle = '#fef9c3'; b.fill('evenodd'); b.restore();
    rec.st ||= Array.from({ length: 9 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), ph: rnd(0, TAU), s: rnd(1, 2.4) }));
    rec.st.forEach(s => glint(f, x0 + s.x * bw, y0 + s.y * bh, s.s * k, '254,249,195', 0.3 + 0.7 * Math.max(0, Math.sin(t * 0.003 + s.ph))));
    step(spawn(rec, 'c', 0.02, 3, dt, () => ({ x: x0 - 10, y: y0 + bh * rnd(0.5, 1), vx: rnd(0.15, 0.3) * k, life: 1, decay: 0.004, size: rnd(8, 14) * k })), dt, p => dot(b, p.x, p.y, p.size, '148,163,184', Math.sin(p.life * Math.PI) * 0.18, false));
    step(spawn(rec, 'q', 0.004, 1, dt, () => ({ x: x0 + bw * rnd(0.5, 1), y: y0 - 4, vx: -2.4 * k, vy: 1.1 * k, life: 1, decay: 0.03 })), dt, p => {
      f.strokeStyle = `rgba(255,255,255,${p.life})`; f.lineWidth = 1.3; f.beginPath(); f.moveTo(p.x, p.y); f.lineTo(p.x - p.vx * 6, p.y - p.vy * 6); f.stroke();
    });
  };

  DRAW.aurora = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0 } = v, N = 14;
    b.save(); b.globalCompositeOperation = 'lighter';
    [['52,211,153', 0], ['34,211,238', 2.1], ['167,139,250', 4.2]].forEach(([rgb, ph], i) => {
      const top = [];
      for (let n = 0; n <= N; n++) { const x = x0 - 6 + (bw + 12) * n / N; top.push([x, y0 + bh * 0.1 + Math.sin(x * 0.045 + t * (0.0033 + i * 0.0012) + ph) * bh * 0.22 + i * bh * 0.08]); }
      b.beginPath(); b.moveTo(top[0][0], top[0][1]); top.forEach(([x, y]) => b.lineTo(x, y));
      for (let n = N; n >= 0; n--) b.lineTo(top[n][0], top[n][1] + bh * (0.55 + 0.15 * Math.sin(t * 0.002 + n + ph)));
      b.closePath();
      const g = b.createLinearGradient(0, y0, 0, y0 + bh * 1.3);
      g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.35, `rgba(${rgb},.5)`); g.addColorStop(1, `rgba(${rgb},0)`);
      b.fillStyle = g; b.fill();
    });
    b.restore();
    step(spawn(rec, 's', 0.12, 8, dt, () => ({ x: rnd(x0, x0 + bw), y: rnd(y0, y0 + bh), life: 1, decay: rnd(0.02, 0.04), size: rnd(2, 4) * k })), dt, p => glint(f, p.x, p.y, p.size, '224,242,254', Math.sin(p.life * Math.PI)));
  };

  DRAW.lava = (rec, v) => {
    const { b, f, t, dt, k, cx, cy, bw, bh, x0, y0 } = v;
    halo(b, cx, cy, '239,68,10', 0.3 + 0.1 * Math.sin(t * 0.004));
    step(spawn(rec, 'p', 0.16, 12, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 + bh + 4 * k, vy: -rnd(0.2, 0.55) * k, life: 1, decay: rnd(0.012, 0.02), size: rnd(3, 6) * k, seed: rnd(0, TAU) })), dt, p => {
      const s = p.size * (0.8 + 0.2 * Math.sin(t * 0.01 + p.seed)), a = Math.sin(p.life * Math.PI);
      dot(b, p.x, p.y, s * 1.8, '251,146,60', a * 0.7); dot(b, p.x, p.y, s * 0.9, '254,240,138', a);
    });
    f.save(); f.strokeStyle = `rgba(251,146,60,${0.55 + 0.35 * Math.sin(t * 0.006)})`; f.lineWidth = 1.4 * k; f.shadowColor = '#f97316'; f.shadowBlur = 8; f.beginPath();
    for (let x = x0; x <= x0 + bw; x += 6 * k) { const y = y0 + bh - 1 + Math.sin(x * 0.7 + rec.phase) * 1.8 * k; x === x0 ? f.moveTo(x, y) : f.lineTo(x, y); }
    f.stroke(); f.restore();
    step(spawn(rec, 'e', 0.35, 20, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 + bh, vx: rnd(-0.4, 0.4) * k, vy: -rnd(0.8, 1.7) * k, life: 1, decay: rnd(0.03, 0.05), size: rnd(0.8, 1.8) * k })), dt, p => { p.vy += 0.03 * dt; dot(f, p.x, p.y, p.size * 1.6, '253,186,116', p.life); });
  };

  const DP = ['255,182,193', '186,230,253', '253,224,71', '167,243,208', '216,180,254', '255,255,255'];
  DRAW.diamond = (rec, v) => {
    const { b, f, t, dt, k, cx, cy, bw, bh, x0, y0 } = v, sx = x0 - 20 + (bw + 40) * ((t * 0.0004 + rec.phase) % 1);
    halo(b, cx, cy, '186,230,253', 0.2);
    f.save(); f.globalCompositeOperation = 'lighter';
    const g = f.createLinearGradient(sx - 18, y0, sx + 18, y0 + bh);
    ['rgba(255,0,128,0)', 'rgba(255,0,128,.28)', 'rgba(255,220,0,.3)', 'rgba(0,255,170,.3)', 'rgba(0,160,255,.28)', 'rgba(160,0,255,0)'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
    f.fillStyle = g; f.fillRect(sx - 18, y0 - 4, 36, bh + 8); f.restore();
    step(spawn(rec, 'p', 0.4, 14, dt, () => ({ x: rnd(x0, x0 + bw), y: rnd(y0, y0 + bh), life: 1, decay: rnd(0.03, 0.06), size: rnd(2, 5) * k, c: pal(DP) })), dt, p => glint(f, p.x, p.y, p.size, p.c, Math.sin(p.life * Math.PI)));
  };

  DRAW.blackhole = (rec, v) => {
    const { b, f, t, dt, k, cx, cy, bw } = v, R = bw * 0.55;
    const rg = b.createRadialGradient(cx, cy, 0, cx, cy, bw * 0.45);
    rg.addColorStop(0, 'rgba(0,0,0,.85)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = rg; b.fillRect(0, 0, cx * 2, cy * 2);
    b.save(); b.translate(cx, cy); b.scale(1, 0.32); b.globalCompositeOperation = 'lighter';
    [[bw * 0.5, .22, '168,85,247'], [bw * 0.4, .35, '251,146,60'], [bw * 0.3, .5, '254,240,138']].forEach(([r, a, rgb], i) => {
      b.strokeStyle = `rgba(${rgb},${a + 0.1 * Math.sin(t * 0.004 + i)})`; b.lineWidth = 3 * k; b.beginPath(); b.ellipse(0, 0, r, r * 0.9, 0, 0, TAU); b.stroke();
    });
    b.restore();
    step(spawn(rec, 'p', 0.5, 36, dt, () => ({ a: rnd(0, TAU), r: rnd(0.35, 0.55) * bw, life: 1, decay: 0.004, c: pal(['254,240,138', '251,146,60', '216,180,254']) })), dt, p => {
      const near = 1 - p.r / R;
      p.a += (0.03 + 0.12 * near) * dt; p.r -= (0.25 + near) * dt * 0.6 * k;
      if (p.r < 3 * k) { p.life = 0; return; }
      dot(Math.sin(p.a) > 0 ? f : b, cx + Math.cos(p.a) * p.r, cy + Math.sin(p.a) * p.r * 0.34, (1.2 + near * 1.4) * k, p.c, 0.35 + near * 0.65);
    });
  };

  FX.push(...IDS);
})();
