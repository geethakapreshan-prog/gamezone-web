let lane, cars, score, spawn, road;
const lx = i => 280 + i * 120;
run({ title: 'Lane Rush', help: 'Left / right arrows, or tap a side',
reset() { lane = 1; cars = []; score = 0; spawn = 0; road = 0; },
update(dt, input) {
  for (const i of input) { const d = i.key ? (/Right|KeyD/.test(i.key) ? 1 : /Left|KeyA/.test(i.key) ? -1 : 0) : (i.x > 400 ? 1 : -1); lane = Math.max(0, Math.min(2, lane + d)); }
  const v = 220 + score * 8; road = (road + v * dt) % 60;
  if ((spawn -= dt) < 0) { cars.push({ l: Math.random() * 3 | 0, y: -90 }); spawn = 300 / v; }
  cars.forEach(c => c.y += v * dt);
  if (cars.some(c => c.l === lane && c.y + 76 > 345 && c.y < 421)) over('Passed ' + score);
  const n = cars.length; cars = cars.filter(c => c.y < 450); if (n > cars.length) { score += n - cars.length; beep(520, .04); }
},
draw() { box(0, 0, 800, 450, '#1f6b4a', 0); box(220, 0, 360, 450, '#33324a', 0); for (let y = road - 60; y < 450; y += 60) { box(338, y, 4, 30, '#fff8'); box(458, y, 4, 30, '#fff8'); } const car = (cx, y, c) => { box(cx - 26, y, 52, 76, c, 14); box(cx - 18, y + 16, 36, 18, '#bfe6ff'); }; cars.forEach(c => car(lx(c.l), c.y, '#ff5d73')); car(lx(lane), 345, '#ffcb3d'); text('Passed ' + score, 90, 30); } });
