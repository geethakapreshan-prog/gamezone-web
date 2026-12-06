let m, d, zone, w, score;
run({ title: 'Perfect Stop', help: 'Tap or press Space when the marker is in the zone',
reset() { m = 100; d = 1; w = 140; zone = 330; score = 0; },
update(dt, input) {
  m += d * (320 + score * 25) * dt; if (m > 700) { m = 700; d = -1; } if (m < 100) { m = 100; d = 1; }
  if (input.length) { if (m >= zone && m <= zone + w) { score++; beep(700 + score * 30); w = Math.max(30, w - 8); zone = 120 + Math.random() * (560 - w); } else over('Streak ' + score); }
},
draw() { box(0, 0, 800, 450, '#122a52', 0); box(100, 200, 600, 50, '#ffffff22'); box(zone, 200, w, 50, '#5df2a0'); box(m - 4, 185, 8, 80, '#ffcb3d'); text('Streak ' + score, 400, 100, 36); } });
