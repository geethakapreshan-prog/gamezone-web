const icons = ['🍓','🚀','🐸','⭐','🎈','🍩','🦊','⚽'];
let cards, open, wait, moves;
run({ title: 'Memory Match', help: 'Tap two cards to find a pair',
reset() { cards = [...icons, ...icons].map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v], i) => ({ v, x: 190 + (i % 4) * 108, y: 40 + (i / 4 | 0) * 100, up: false })); open = []; wait = 0; moves = 0; },
update(dt, input) {
  if (wait > 0) { if ((wait -= dt) <= 0) { open.forEach(c => c.up = false); open = []; } return; }
  for (const p of input) { if (p.key || open.length > 1) continue; const c = cards.find(c => !c.up && p.x > c.x && p.x < c.x + 96 && p.y > c.y && p.y < c.y + 88); if (!c) continue; c.up = true; open.push(c); beep(500, .05);
    if (open.length === 2) { moves++; if (open[0].v === open[1].v) { open = []; beep(880); if (cards.every(c => c.up)) over('Solved in ' + moves + ' moves'); } else wait = .8; } }
},
draw() { box(0, 0, 800, 450, '#2a1f5e', 0); cards.forEach(c => { box(c.x, c.y, 96, 88, c.up ? '#fff' : '#8f7bff', 14); text(c.up ? c.v : '?', c.x + 48, c.y + 60, 40); }); text('Moves ' + moves, 90, 30); } });
