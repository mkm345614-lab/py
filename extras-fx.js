// 8 تأثيرات جديدة للمتجر، كلها بنفس محرك الكانفس. ملف مستقل: احذفه وبتضل التأثيرات القديمة شغالة.
(() => {
  const IDS = ['matrix', 'bubbles', 'hearts', 'moon', 'aurora', 'lava', 'diamond', 'blackhole', 'snow', 'candy', 'ocean', 'nebula', 'storm', 'autumn', 'jelly', 'comet', 'vortex', 'prism', 'butterflies', 'constellation', 'fireworks', 'tornado', 'koi', 'sunrise'];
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
    txt('snow', 'linear-gradient(135deg,rgba(12,34,64,.92),rgba(56,89,139,.55))', 'rgba(224,242,254,.8)', 'rgba(186,230,253,.4)', gradText('linear-gradient(110deg,#e0f2fe,#fff,#bae6fd,#e0f2fe)', 'filter:drop-shadow(0 0 6px #bae6fd);')),
    txt('candy', 'linear-gradient(135deg,rgba(88,28,135,.85),rgba(190,24,93,.45))', 'rgba(249,168,212,.75)', 'rgba(244,114,182,.4)', gradText('linear-gradient(110deg,#f9a8d4,#fde047,#6ee7b7,#93c5fd,#f9a8d4)')),
    txt('ocean', 'linear-gradient(160deg,rgba(8,47,73,.95),rgba(13,84,104,.6))', 'rgba(34,211,238,.7)', 'rgba(34,211,238,.4)', gradText('linear-gradient(110deg,#67e8f9,#a5f3fc,#34d399,#67e8f9)', 'filter:drop-shadow(0 0 6px #22d3ee);')),
    txt('nebula', 'radial-gradient(ellipse at center,rgba(30,10,60,.96),rgba(80,20,80,.6))', 'rgba(192,132,252,.75)', 'rgba(192,132,252,.45)', gradText('linear-gradient(110deg,#c084fc,#f472b6,#38bdf8,#a78bfa,#c084fc)', 'filter:drop-shadow(0 0 7px #c084fc);')),
    ring('snow', '#e0f2fe,#7dd3fc,#ffffff,#38bdf8,#e0f2fe', 4.5, '#bae6fd99'), ring('candy', '#f9a8d4,#fde047,#6ee7b7,#93c5fd,#f9a8d4', 2.8, '#f9a8d4aa'),
    ring('ocean', '#0e7490,#22d3ee,#67e8f9,#2dd4bf,#0e7490', 3.4, '#22d3ee99'), ring('nebula', '#581c87,#c084fc,#f472b6,#38bdf8,#581c87', 5, '#c084fcaa'),
    ring('matrix', '#052e16,#22c55e,#bbf7d0,#16a34a,#052e16', 1.8, '#22c55e99'), ring('bubbles', '#67e8f9,#f9a8d4,#a5b4fc,#67e8f9', 3.2, '#a5b4fc88'),
    ring('hearts', '#fecdd3,#f43f5e,#9f1239,#fb7185,#fecdd3', 2.4, '#f43f5eaa'), ring('moon', '#1e1b4b,#fef9c3,#6366f1,#fde68a,#1e1b4b', 4, '#fde68a88'),
    ring('aurora', '#34d399,#22d3ee,#a78bfa,#34d399', 3, '#22d3ee99'), ring('lava', '#fde047,#f97316,#b91c1c,#431407,#f97316,#fde047', 1.5, '#f97316bb'),
    ring('diamond', '#fff,#bae6fd,#f9a8d4,#fde68a,#a7f3d0,#fff', 2, '#e0f2feaa'), ring('blackhole', '#000,#a855f7,#fb923c,#000', 1.2, '#a855f7bb'),
    txt('storm', 'linear-gradient(135deg,rgba(15,23,42,.95),rgba(51,65,85,.6))', 'rgba(148,163,184,.8)', 'rgba(148,163,184,.4)', gradText('linear-gradient(110deg,#e2e8f0,#93c5fd,#cbd5e1,#e2e8f0)')),
    txt('autumn', 'linear-gradient(135deg,rgba(67,20,2,.92),rgba(146,64,14,.5))', 'rgba(251,146,60,.75)', 'rgba(234,88,12,.4)', gradText('linear-gradient(110deg,#fde68a,#fb923c,#dc2626,#fde68a)')),
    txt('jelly', 'linear-gradient(160deg,rgba(30,10,50,.95),rgba(80,20,80,.5))', 'rgba(232,121,249,.75)', 'rgba(232,121,249,.4)', 'color:#f5d0fe;text-shadow:0 0 8px #e879f9,0 0 2px #fff'),
    txt('comet', 'linear-gradient(135deg,rgba(2,6,23,.96),rgba(30,41,59,.55))', 'rgba(165,243,252,.8)', 'rgba(125,211,252,.45)', gradText('linear-gradient(110deg,#fff,#a5f3fc,#38bdf8,#fff)', 'filter:drop-shadow(0 0 6px #7dd3fc);')),
    txt('vortex', 'radial-gradient(ellipse at center,#1e1b4b,#000 78%)', 'rgba(192,132,252,.75)', 'rgba(168,85,247,.45)', 'color:#e9d5ff;text-shadow:0 0 8px #a855f7,0 0 2px #fff'),
    txt('prism', 'linear-gradient(120deg,rgba(0,0,0,.85),rgba(40,10,60,.6))', 'rgba(255,255,255,.5)', 'rgba(255,255,255,.25)', gradText('linear-gradient(110deg,#f87171,#fbbf24,#4ade80,#60a5fa,#c084fc,#f87171)')),
    txt('butterflies', 'linear-gradient(135deg,rgba(20,60,30,.9),rgba(90,40,110,.45))', 'rgba(134,239,172,.7)', 'rgba(74,222,128,.35)', gradText('linear-gradient(110deg,#f9a8d4,#fde68a,#86efac,#93c5fd,#f9a8d4)')),
    txt('constellation', 'linear-gradient(160deg,rgba(2,6,23,.97),rgba(30,27,75,.6))', 'rgba(253,224,71,.75)', 'rgba(250,204,21,.4)', 'color:#fef9c3;text-shadow:0 0 8px #facc15,0 0 2px #fff'),
    txt('fireworks', 'linear-gradient(160deg,rgba(2,2,10,.97),rgba(60,10,30,.55))', 'rgba(248,113,113,.75)', 'rgba(244,63,94,.4)', gradText('linear-gradient(110deg,#fda4af,#fde68a,#93c5fd,#86efac,#fda4af)')),
    txt('tornado', 'linear-gradient(160deg,rgba(30,41,59,.95),rgba(71,85,105,.5))', 'rgba(203,213,225,.8)', 'rgba(148,163,184,.4)', gradText('linear-gradient(110deg,#f1f5f9,#94a3b8,#e2e8f0,#f1f5f9)')),
    txt('koi', 'linear-gradient(150deg,rgba(4,47,46,.95),rgba(13,84,104,.55))', 'rgba(251,146,60,.75)', 'rgba(45,212,191,.35)', gradText('linear-gradient(110deg,#fdba74,#fff,#5eead4,#fdba74)')),
    txt('sunrise', 'linear-gradient(160deg,rgba(76,29,149,.55),rgba(234,88,12,.55))', 'rgba(253,186,116,.85)', 'rgba(251,146,60,.45)', gradText('linear-gradient(110deg,#fde68a,#fb923c,#f472b6,#fde68a)', 'filter:drop-shadow(0 0 6px #fb923c);')),
    ring('storm', '#334155,#94a3b8,#e2e8f0,#64748b,#334155', 3.6, '#94a3b899'), ring('autumn', '#7c2d12,#f97316,#facc15,#dc2626,#7c2d12', 3.2, '#fb923c99'),
    ring('jelly', '#701a75,#e879f9,#f0abfc,#22d3ee,#701a75', 3.8, '#e879f999'), ring('comet', '#0f172a,#e0f2fe,#38bdf8,#ffffff,#0f172a', 2.6, '#7dd3fc99'),
    ring('vortex', '#2e1065,#a855f7,#f472b6,#fde68a,#2e1065', 2.2, '#a855f7aa'), ring('prism', '#f87171,#fbbf24,#4ade80,#60a5fa,#c084fc,#f87171', 2.4, '#ffffff66'),
    ring('butterflies', '#166534,#f472b6,#facc15,#60a5fa,#166534', 3.4, '#86efac88'), ring('constellation', '#020617,#fde68a,#fff,#facc15,#020617', 4.2, '#facc1599'),
    ring('fireworks', '#000,#f43f5e,#fde68a,#38bdf8,#4ade80,#000', 2, '#f43f5e99'), ring('tornado', '#334155,#cbd5e1,#64748b,#f1f5f9,#334155', 1.6, '#cbd5e199'),
    ring('koi', '#134e4a,#2dd4bf,#fb923c,#f8fafc,#134e4a', 3, '#2dd4bf88'), ring('sunrise', '#f472b6,#fb923c,#fde68a,#f97316,#f472b6', 3.6, '#fb923c99'),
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

  DRAW.snow = (rec, v) => {
    const { b, f, t, dt, k, cx, cy, bw, bh, x0, y0 } = v;
    halo(b, cx, cy, '186,230,253', 0.16);
    const list = spawn(rec, 'p', 0.14, 12, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 - 4 * k, vy: rnd(0.25, 0.6) * k, life: 1, decay: rnd(0.006, 0.011), size: rnd(1.2, 3.2) * k, seed: rnd(0, TAU) }));
    step(list, dt, p => {
      p.x += Math.sin(t * 0.003 + p.seed) * 0.35 * k * dt;
      f.save(); f.globalAlpha = Math.min(1, p.life * 2.5, (1 - p.life) * 5) * 0.95;
      f.fillStyle = '#ffffff'; f.beginPath(); f.arc(p.x, p.y, p.size, 0, TAU); f.fill();
      if (p.size > 2.4 * k) { f.strokeStyle = 'rgba(224,242,254,.85)'; f.lineWidth = 0.7; f.beginPath(); for (let a = 0; a < 6; a++) { const th = a * Math.PI / 3 + p.seed; f.moveTo(p.x, p.y); f.lineTo(p.x + Math.cos(th) * p.size * 2.1, p.y + Math.sin(th) * p.size * 2.1); } f.stroke(); }
      f.restore();
    });
  };

  DRAW.candy = (rec, v) => {
    const { b, f, t, dt, k, cx, cy, bw, bh, x0, y0 } = v;
    halo(b, cx, cy, '244,114,182', 0.12);
    const COLORS = ['#f472b6', '#facc15', '#4ade80', '#60a5fa', '#c084fc', '#fb923c'];
    const list = spawn(rec, 'p', 0.1, 10, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 - 6 * k, vy: rnd(0.4, 0.9) * k, life: 1, decay: rnd(0.008, 0.013), size: rnd(2.5, 5) * k, seed: rnd(0, TAU), rot: rnd(0, TAU), vr: rnd(-0.06, 0.06), c: pal(COLORS) }));
    step(list, dt, p => {
      p.x += Math.sin(t * 0.004 + p.seed) * 0.4 * k * dt; p.rot += p.vr * dt;
      f.save(); f.globalAlpha = Math.min(1, p.life * 3, (1 - p.life) * 5);
      f.translate(p.x, p.y); f.rotate(p.rot); f.fillStyle = p.c;
      f.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6); f.restore();
    });
    step(spawn(rec, 'e', 0.18, 8, dt, () => ({ x: rnd(x0, x0 + bw), y: rnd(y0, y0 + bh), life: 1, decay: 0.035, size: rnd(2, 4) * k, c: pal(COLORS) })), dt, p => glint(f, p.x, p.y, p.size, p.c === '#f472b6' ? '244,114,182' : p.c === '#facc15' ? '250,204,21' : '192,132,252', Math.sin(p.life * Math.PI)));
  };

  DRAW.ocean = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0 } = v;
    b.save();
    [['34,211,238', 0.32, 1, 0], ['45,212,191', 0.4, 0.7, 2.2], ['56,130,246', 0.45, 1.5, 4.1]].forEach(([rgb, a, sp, ph]) => {
      b.beginPath(); b.moveTo(x0 - 4, y0 + bh + 4);
      for (let x = x0 - 4; x <= x0 + bw + 4; x += 6) b.lineTo(x, y0 + bh * 0.72 + Math.sin(x * 0.045 / k + t * 0.0025 * sp + ph) * bh * 0.14);
      b.lineTo(x0 + bw + 4, y0 + bh + 4); b.closePath();
      b.fillStyle = `rgba(${rgb},${a})`; b.fill();
    });
    b.restore();
    step(spawn(rec, 'p', 0.08, 7, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 + bh + 2 * k, vy: -rnd(0.3, 0.6) * k, life: 1, decay: rnd(0.01, 0.016), size: rnd(2.5, 5) * k, seed: rnd(0, TAU) })), dt, p => {
      p.x += Math.sin(t * 0.005 + p.seed) * 0.3 * k * dt;
      f.save(); f.globalAlpha = Math.min(1, p.life * 3, (1 - p.life) * 6) * 0.85;
      f.strokeStyle = '#a5f3fc'; f.lineWidth = 0.8; f.beginPath(); f.arc(p.x, p.y, p.size, 0, TAU); f.stroke();
      f.fillStyle = '#fff'; f.beginPath(); f.arc(p.x - p.size * 0.3, p.y - p.size * 0.3, Math.max(0.5, p.size * 0.2), 0, TAU); f.fill(); f.restore();
    });
    step(spawn(rec, 'e', 0.06, 5, dt, () => ({ x: rnd(x0, x0 + bw), y: rnd(y0, y0 + bh * 0.5), life: 1, decay: 0.025, size: rnd(2, 4) * k })), dt, p => glint(f, p.x, p.y, p.size, '165,243,252', Math.sin(p.life * Math.PI)));
  };

  DRAW.nebula = (rec, v) => {
    const { b, f, t, dt, k, cx, cy, bw, bh, x0, y0 } = v;
    const puffs = spawn(rec, 'p', 0.06, 6, dt, () => ({ x: rnd(x0 + bw * 0.2, x0 + bw * 0.8), y: rnd(y0 + bh * 0.25, y0 + bh * 0.75), vx: rnd(-0.08, 0.08) * k, vy: rnd(-0.05, 0.05) * k, life: 1, decay: rnd(0.005, 0.009), size: rnd(5, 9) * k, c: pal(['168,85,247', '244,114,182', '56,189,248', '192,132,252']) }));
    step(puffs, dt, p => { p.size += 0.14 * k * dt; dot(b, p.x, p.y, p.size, p.c, Math.sin(p.life * Math.PI) * 0.16); });
    step(spawn(rec, 's', 0.16, 9, dt, () => ({ x: rnd(x0, x0 + bw), y: rnd(y0, y0 + bh), life: 1, decay: rnd(0.02, 0.04), size: rnd(2, 4.5) * k, c: pal(['255,255,255', '240,171,252', '125,211,252']) })), dt, p => glint(f, p.x, p.y, p.size, p.c === '#fff' ? '255,255,255' : '192,132,252', Math.sin(p.life * Math.PI) * 0.9));
    halo(b, cx, cy, '192,132,252', 0.1 + 0.04 * Math.sin(t * 0.002));
  };

  DRAW.storm = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    halo(b, cx, cy, '100,116,139', 0.18 + 0.05 * Math.sin(t * 0.004));
    const flash = ((t * 0.0011 + (rec.phase || 0)) % 1) < 0.045;
    if (flash) { b.save(); b.globalAlpha = 0.32; b.fillStyle = '#e2e8f0'; b.fillRect(x0 - 4, y0 - 4, bw + 8, bh + 8); b.restore(); }
    const drops = spawn(rec, 'p', 0.55, 26, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 - 6 * k, vy: rnd(2.2, 3.4) * k, vx: -0.35 * k, life: 1, decay: rnd(0.02, 0.03), size: rnd(2.5, 4.5) * k }));
    step(drops, dt, p => { f.strokeStyle = 'rgba(186,230,253,.75)'; f.lineWidth = Math.max(0.6, 0.5 * k); f.beginPath(); f.moveTo(p.x, p.y); f.lineTo(p.x - p.vx * 2.2, p.y - p.size * 1.6); f.stroke(); });
    if (flash) {
      f.save(); f.strokeStyle = 'rgba(254,240,138,.95)'; f.lineWidth = 1.3 * k; f.shadowColor = '#fde047'; f.shadowBlur = 6;
      let x = cx + rnd(-bw * 0.2, bw * 0.2), y = y0; f.beginPath(); f.moveTo(x, y);
      for (let i = 0; i < 5; i++) { x += rnd(-5, 5) * k; y += bh / 5; f.lineTo(x, y); } f.stroke(); f.restore();
    }
    step(spawn(rec, 'e', 0.08, 5, dt, () => ({ x: rnd(x0, x0 + bw), y: rnd(y0, y0 + bh), life: 1, decay: 0.03, size: rnd(1.5, 3) * k })), dt, p => glint(f, p.x, p.y, p.size, '191,219,254', Math.sin(p.life * Math.PI) * 0.7));
  };

  DRAW.autumn = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    halo(b, cx, cy, '251,146,60', 0.12);
    const cols = ['#fb923c', '#f97316', '#facc15', '#dc2626', '#f59e0b'];
    const list = spawn(rec, 'p', 0.1, 10, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 - 5 * k, vy: rnd(0.25, 0.55) * k, life: 1, decay: rnd(0.006, 0.011), size: rnd(2.6, 4.6) * k, seed: rnd(0, TAU), rot: rnd(0, TAU), vr: rnd(-0.05, 0.05), c: pal(cols) }));
    step(list, dt, p => {
      p.x += Math.sin(t * 0.003 + p.seed) * 0.45 * k * dt; p.rot += p.vr * dt;
      f.save(); f.globalAlpha = Math.min(1, p.life * 3, (1 - p.life) * 5) * 0.95;
      f.translate(p.x, p.y); f.rotate(p.rot + Math.sin(t * 0.004 + p.seed) * 0.4); f.fillStyle = p.c;
      f.beginPath(); f.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, TAU); f.fill();
      f.strokeStyle = 'rgba(69,26,3,.6)'; f.lineWidth = Math.max(0.5, 0.4 * k); f.beginPath(); f.moveTo(-p.size * 0.8, 0); f.lineTo(p.size * 0.8, 0); f.stroke(); f.restore();
    });
  };

  DRAW.fireworks = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    halo(b, cx, cy, '244,114,182', 0.08);
    const cols = ['248,113,113', '251,204,21', '96,165,250', '52,211,153', '216,180,254', '251,146,60'];
    rec.fwt = (rec.fwt || 0) - dt;
    if (rec.fwt <= 0) {
      rec.fwt = rnd(50, 110);
      const bx = rnd(x0 + bw * 0.25, x0 + bw * 0.75), by = rnd(y0 + bh * 0.25, y0 + bh * 0.55), c = pal(cols);
      rec.fw ||= [];
      for (let i = 0; i < 14; i++) { const a = rnd(0, TAU), sp = rnd(0.5, 1.5) * k; rec.fw.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, decay: rnd(0.012, 0.02), c }); }
      dot(f, bx, by, 3 * k, c, 0.9);
    }
    step(rec.fw || [], dt, p => { p.vy += 0.02 * dt * k; dot(f, p.x, p.y, (1.4 + 1.2 * p.life) * k, p.c, p.life * 0.9); });
  };

  DRAW.comet = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    halo(b, cx, cy, '224,242,254', 0.12);
    const list = spawn(rec, 'c', 0.02, 3, dt, () => ({ x: x0 + bw * rnd(0.7, 1.15), y: y0 + bh * rnd(-0.05, 0.4), vx: -rnd(1.6, 2.4) * k, vy: rnd(0.7, 1.1) * k, life: 1, decay: 0.016, size: rnd(2, 3.2) * k }));
    step(list, dt, p => {
      const a = Math.sin(p.life * Math.PI);
      f.save(); f.globalAlpha = a;
      const g = f.createLinearGradient(p.x, p.y, p.x - p.vx * 14, p.y - p.vy * 14);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.3, 'rgba(165,243,252,.55)'); g.addColorStop(1, 'rgba(165,243,252,0)');
      f.fillStyle = g; f.beginPath(); f.moveTo(p.x, p.y); f.lineTo(p.x - p.vx * 14, p.y - p.vy * 14 - 2.2 * k); f.lineTo(p.x - p.vx * 14, p.y - p.vy * 14 + 2.2 * k); f.closePath(); f.fill(); f.restore();
      dot(f, p.x, p.y, p.size * 1.8, '224,242,254', a);
    });
  };

  DRAW.vortex = (rec, v) => {
    const { b, f, t, dt, k, bw, cx, cy } = v, R = bw * 0.55;
    halo(b, cx, cy, '168,85,247', 0.16 + 0.05 * Math.sin(t * 0.005));
    rec.p ||= Array.from({ length: 26 }, () => ({ a: rnd(0, TAU), r: rnd(0.25, 1) * R, sp: rnd(0.02, 0.045), c: pal(['216,180,254', '244,114,182', '254,240,138', '255,255,255']) }));
    rec.p.forEach(p => {
      p.a += p.sp * dt * (30 / Math.max(6, p.r));
      p.r -= 0.22 * dt * k * (0.4 + (R / Math.max(8, p.r)) * 0.12);
      if (p.r < 3 * k) { p.r = R * rnd(0.8, 1); p.a = rnd(0, TAU); }
      dot(Math.sin(p.a) > 0 ? f : b, cx + Math.cos(p.a) * p.r, cy + Math.sin(p.a) * p.r * 0.42, (1.1 + (1 - p.r / R) * 1.6) * k, p.c, 0.85);
    });
  };

  DRAW.jelly = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    halo(b, cx, cy, '244,114,182', 0.12);
    const cols = ['#f472b6', '#e879f9', '#60a5fa', '#2dd4bf'];
    const list = spawn(rec, 'p', 0.07, 5, dt, () => ({ x: rnd(x0 + bw * 0.15, x0 + bw * 0.85), y: y0 + bh + 6 * k, vy: -rnd(0.18, 0.34) * k, life: 1, decay: rnd(0.003, 0.005), size: rnd(3, 5.2) * k, seed: rnd(0, TAU), c: pal(cols) }));
    step(list, dt, p => {
      const x = p.x + Math.sin(t * 0.002 + p.seed) * 2 * k, y = p.y + Math.sin(t * 0.004 + p.seed) * 1.2 * k, s = p.size * (1 + 0.12 * Math.sin(t * 0.006 + p.seed));
      f.save(); f.globalAlpha = Math.min(1, p.life * 3, (1 - p.life) * 4) * 0.9;
      f.strokeStyle = p.c; f.lineWidth = Math.max(0.7, 0.8 * k);
      for (let i = -1; i <= 1; i++) { f.beginPath(); f.moveTo(x + i * s * 0.55, y + s * 0.3); f.quadraticCurveTo(x + i * s * 0.55 + Math.sin(t * 0.006 + p.seed + i) * s * 0.4, y + s * 0.9, x + i * s * 0.55 + Math.sin(t * 0.005 + p.seed + i * 2) * s * 0.5, y + s * 1.5); f.stroke(); }
      const g = f.createRadialGradient(x - s * 0.3, y - s * 0.3, s * 0.1, x, y, s * 1.2);
      g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(0.4, p.c + '55'); g.addColorStop(1, 'rgba(0,0,0,0)');
      f.fillStyle = g; f.beginPath(); f.arc(x, y, s, Math.PI, 0); f.closePath(); f.fill(); f.restore();
    });
  };

  DRAW.prism = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    halo(b, cx, cy, '255,255,255', 0.1 + 0.04 * Math.sin(t * 0.005));
    f.save(); f.globalCompositeOperation = 'lighter';
    const cols = ['248,113,113', '251,146,60', '253,224,71', '74,222,128', '96,165,250', '192,132,252'];
    for (let i = 0; i < 6; i++) {
      const a = t * 0.0012 + i * Math.PI / 3, L = bw * 0.62;
      const g = f.createLinearGradient(cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L * 0.6);
      g.addColorStop(0, `rgba(${cols[i]},0)`); g.addColorStop(0.5, `rgba(${cols[i]},.28)`); g.addColorStop(1, `rgba(${cols[i]},0)`);
      f.fillStyle = g; f.beginPath(); f.moveTo(cx, cy); f.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L * 0.6 - 2.2 * k); f.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L * 0.6 + 2.2 * k); f.closePath(); f.fill();
    }
    f.restore();
    step(spawn(rec, 's', 0.16, 8, dt, () => ({ x: rnd(x0, x0 + bw), y: rnd(y0, y0 + bh), life: 1, decay: rnd(0.02, 0.04), size: rnd(2, 4) * k })), dt, p => glint(f, p.x, p.y, p.size, '255,255,255', Math.sin(p.life * Math.PI) * 0.9));
  };

  DRAW.butterflies = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    halo(b, cx, cy, '134,239,172', 0.1);
    rec.bf ||= Array.from({ length: 3 }, () => ({ ph: rnd(0, TAU), sp: rnd(0.7, 1.2), c: pal(['#f472b6', '#facc15', '#60a5fa', '#c084fc']) }));
    rec.bf.forEach(u => {
      const tt = t * 0.001 * u.sp + u.ph;
      const x = x0 + bw * 0.5 + Math.sin(tt * 1.3) * bw * 0.36, y = y0 + bh * 0.5 + Math.sin(tt * 2.1 + 1) * bh * 0.3;
      const flap = Math.abs(Math.sin(t * 0.02 + u.ph)), s = (3.4 + flap * 1.6) * k;
      f.save(); f.translate(x, y); f.fillStyle = u.c; f.globalAlpha = 0.92;
      f.beginPath(); f.ellipse(-s * 0.8, 0, s * 0.95, s * 0.55, -0.5 - flap * 0.5, 0, TAU); f.fill();
      f.beginPath(); f.ellipse(s * 0.8, 0, s * 0.95, s * 0.55, 0.5 + flap * 0.5, 0, TAU); f.fill();
      f.fillStyle = '#1f2937'; f.fillRect(-0.5 * k, -s * 0.55, 1 * k, s * 1.1); f.restore();
    });
    step(spawn(rec, 'e', 0.1, 6, dt, () => ({ x: rnd(x0, x0 + bw), y: rnd(y0, y0 + bh), life: 1, decay: 0.03, size: rnd(1.5, 3) * k })), dt, p => glint(f, p.x, p.y, p.size, '253,224,71', Math.sin(p.life * Math.PI) * 0.8));
  };

  DRAW.constellation = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    halo(b, cx, cy, '253,224,138', 0.1);
    rec.st ||= Array.from({ length: 8 }, () => ({ x: rnd(0.08, 0.92), y: rnd(0.12, 0.85), ph: rnd(0, TAU), s: rnd(1.4, 2.6) }));
    f.save(); f.strokeStyle = `rgba(253,224,71,${0.25 + 0.15 * Math.sin(t * 0.002)})`; f.lineWidth = Math.max(0.5, 0.5 * k);
    rec.st.forEach((s, i) => { const o = rec.st[(i + 1) % rec.st.length]; f.beginPath(); f.moveTo(x0 + s.x * bw, y0 + s.y * bh); f.lineTo(x0 + o.x * bw, y0 + o.y * bh); f.stroke(); });
    f.restore();
    rec.st.forEach(s => glint(f, x0 + s.x * bw, y0 + s.y * bh, s.s * k, '254,249,195', 0.35 + 0.65 * Math.max(0, Math.sin(t * 0.003 + s.ph))));
    step(spawn(rec, 'c', 0.012, 2, dt, () => ({ x: x0 + bw * rnd(0.6, 1.1), y: y0 + bh * rnd(0, 0.35), vx: -rnd(1.4, 2) * k, vy: rnd(0.6, 0.9) * k, life: 1, decay: 0.02, size: rnd(1.4, 2.2) * k })), dt, p => { f.strokeStyle = `rgba(255,255,255,${p.life})`; f.lineWidth = Math.max(0.6, 0.7 * k); f.beginPath(); f.moveTo(p.x, p.y); f.lineTo(p.x - p.vx * 7, p.y - p.vy * 7); f.stroke(); dot(f, p.x, p.y, p.size, '255,255,255', p.life); });
  };

  DRAW.tornado = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    halo(b, cx, cy, '148,163,184', 0.16);
    rec.p ||= Array.from({ length: 30 }, () => ({ a: rnd(0, TAU), h: Math.random(), sp: rnd(0.05, 0.1) }));
    rec.p.forEach(p => {
      p.a += p.sp * dt * 2.2; p.h += 0.006 * dt * (0.6 + p.sp * 6);
      if (p.h > 1.15) { p.h = -0.1; p.a = rnd(0, TAU); }
      const y = y0 + bh * 1.02 - p.h * bh * 0.95, r = (2 + p.h * bw * 0.4) * k, x = cx + Math.cos(p.a) * r;
      const ctx = Math.sin(p.a) > 0 ? f : b;
      ctx.strokeStyle = `rgba(226,232,240,${0.25 + 0.45 * p.h})`; ctx.lineWidth = Math.max(0.6, (0.6 + p.h * 1.4) * k);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(p.a + 0.9) * r * 0.35, y + 2 * k); ctx.stroke();
    });
    step(spawn(rec, 'd', 0.12, 7, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 + bh * 0.9, vx: rnd(-0.2, 0.2) * k, vy: -rnd(0.3, 0.6) * k, life: 1, decay: 0.015, size: rnd(1.5, 3) * k })), dt, p => dot(f, p.x, p.y, p.size, '203,213,225', p.life * 0.8));
  };

  DRAW.koi = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    halo(b, cx, cy, '45,212,191', 0.12);
    rec.fish ||= Array.from({ length: 3 }, (_, i) => ({ ph: i * 2.1, sp: rnd(0.5, 0.8), c: ['#fb923c', '#f8fafc', '#fb7185'][i], rx: rnd(0.28, 0.4), ry: rnd(0.24, 0.36) }));
    rec.fish.forEach(u => {
      const a = t * 0.0009 * u.sp + u.ph;
      const x = cx + Math.cos(a) * bw * u.rx, y = cy + Math.sin(a) * bh * u.ry;
      const x2 = cx + Math.cos(a + 0.12) * bw * u.rx, y2 = cy + Math.sin(a + 0.12) * bh * u.ry;
      const ang = Math.atan2(y2 - y, x2 - x), wag = Math.sin(t * 0.012 + u.ph) * 0.5, s = 4.6 * k;
      f.save(); f.translate(x, y); f.rotate(ang); f.globalAlpha = 0.95;
      f.fillStyle = u.c; f.beginPath(); f.ellipse(0, 0, s, s * 0.45, 0, 0, TAU); f.fill();
      f.beginPath(); f.moveTo(-s * 0.8, 0); f.lineTo(-s * 1.5, -s * 0.55 * (1 + wag)); f.lineTo(-s * 1.5, s * 0.55 * (1 + wag)); f.closePath(); f.fill();
      if (u.c === '#f8fafc') { f.fillStyle = '#fb923c'; f.beginPath(); f.ellipse(s * 0.35, 0, s * 0.35, s * 0.2, 0, 0, TAU); f.fill(); }
      f.fillStyle = '#111827'; f.beginPath(); f.arc(s * 0.45, -s * 0.16, Math.max(0.5, 0.55 * k), 0, TAU); f.fill(); f.restore();
    });
    step(spawn(rec, 'p', 0.1, 8, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 + bh + 2 * k, vy: -rnd(0.25, 0.5) * k, life: 1, decay: rnd(0.008, 0.014), size: rnd(1.2, 2.6) * k, seed: rnd(0, TAU) })), dt, p => { p.x += Math.sin(t * 0.005 + p.seed) * 0.3 * k * dt; f.strokeStyle = 'rgba(165,243,252,.8)'; f.lineWidth = Math.max(0.5, 0.6 * k); f.beginPath(); f.arc(p.x, p.y, p.size, 0, TAU); f.stroke(); });
  };

  DRAW.sunrise = (rec, v) => {
    const { b, f, t, dt, k, bw, bh, x0, y0, cx, cy } = v;
    const cyc = (t * 0.00012 + (rec.phase || 0)) % 1, rise = Math.sin(cyc * Math.PI);
    const sy = y0 + bh * 0.92 - rise * bh * 0.55, sr = Math.min(bw, bh) * 0.3 * k + 3;
    halo(b, cx, sy, '251,146,60', 0.3 + 0.2 * rise);
    b.save(); const g = b.createLinearGradient(x0, y0, x0, y0 + bh);
    g.addColorStop(0, 'rgba(30,27,75,.25)'); g.addColorStop(0.7, `rgba(251,146,60,${0.1 + 0.2 * rise})`); g.addColorStop(1, 'rgba(244,114,182,.16)');
    b.fillStyle = g; b.fillRect(x0 - 4, y0 - 4, bw + 8, bh + 8); b.restore();
    f.save(); f.globalCompositeOperation = 'lighter'; f.strokeStyle = `rgba(253,186,116,${0.35 + 0.4 * rise})`; f.lineWidth = 1.1 * k;
    for (let i = 0; i < 8; i++) { const a = t * 0.0006 + i * Math.PI / 4; f.beginPath(); f.moveTo(cx + Math.cos(a) * sr * 1.25, sy + Math.sin(a) * sr * 1.25); f.lineTo(cx + Math.cos(a) * sr * 1.7, sy + Math.sin(a) * sr * 1.7); f.stroke(); }
    f.restore();
    const sg = f.createRadialGradient(cx - sr * 0.3, sy - sr * 0.3, sr * 0.1, cx, sy, sr);
    sg.addColorStop(0, '#fef9c3'); sg.addColorStop(0.6, '#fbbf24'); sg.addColorStop(1, 'rgba(249,115,22,.9)');
    f.fillStyle = sg; f.beginPath(); f.arc(cx, sy, sr, 0, TAU); f.fill();
    step(spawn(rec, 'e', 0.14, 8, dt, () => ({ x: rnd(x0, x0 + bw), y: y0 + bh, life: 1, decay: rnd(0.02, 0.04), size: rnd(1.6, 3.2) * k })), dt, p => glint(f, p.x, p.y, p.size, '253,224,71', Math.sin(p.life * Math.PI) * 0.85));
  };

  FX.push(...IDS);
})();
