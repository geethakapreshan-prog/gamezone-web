let ship, shots, rocks, score, cool, spawn;
run({ title: 'Star Blaster', help: 'Arrows / drag to move. Auto-fire.',
reset() { ship = 400; shots = []; rocks = []; score = 0; cool = 0; spawn = 0; },
update(dt) {
  const p = [...pointers.values()][0];
  if (p) ship += Math.max(-420 * dt, Math.min(420 * dt, p.x - ship));
  ship += ((keys.has('ArrowRight') || keys.has('KeyD')) - (keys.has('ArrowLeft') || keys.has('KeyA'))) * 420 * dt;
  ship = Math.max(20, Math.min(780, ship));
  if ((cool -= dt) < 0) { shots.push({ x: ship, y: 390 }); cool = .25; }
  if ((spawn -= dt) < 0) { rocks.push({ x: 30 + Math.random() * 740, y: -20, v: 90 + score * 3 + Math.random() * 60 }); spawn = Math.max(.25, .9 - score * .01); }
  shots.forEach(s => s.y -= 500 * dt); rocks.forEach(r => r.y += r.v * dt);
  for (const r of rocks) for (const s of shots) if (!r.dead && !s.dead && Math.hypot(r.x - s.x, r.y - s.y) < 24) { r.dead = s.dead = true; score++; beep(300); }
  shots = shots.filter(s => !s.dead && s.y > 0); rocks = rocks.filter(r => !r.dead);
  if (rocks.some(r => r.y > 440 || Math.hypot(r.x - ship, r.y - 410) < 34)) over('Score ' + score);
},
draw() { box(0, 0, 800, 450, '#0d0b1e', 0); shots.forEach(s => box(s.x - 3, s.y, 6, 14, '#ffcb3d', 3)); rocks.forEach(r => box(r.x - 20, r.y - 20, 40, 40, '#ff5d73', 16)); x.fillStyle = '#5df2a0'; x.beginPath(); x.moveTo(ship, 385); x.lineTo(ship + 24, 432); x.lineTo(ship - 24, 432); x.fill(); text('Score ' + score, 70, 30); } });
