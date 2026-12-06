let s, dir, next, food, t, score;
const place = () => { do food = [Math.random() * 32 | 0, Math.random() * 18 | 0]; while (s.some(p => p[0] === food[0] && p[1] === food[1])); };
run({ title: 'Snack Snake', help: 'Arrows / WASD, or tap where to turn',
reset() { s = [[8, 9], [7, 9], [6, 9]]; dir = next = [1, 0]; t = 0; score = 0; place(); },
update(dt, input) {
  for (const i of input) { let d; if (i.key) d = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }[i.key]; else d = dir[0] ? [0, i.y < s[0][1] * 25 ? -1 : 1] : [i.x < s[0][0] * 25 ? -1 : 1, 0]; if (d && d[0] !== -dir[0] && d[1] !== -dir[1]) next = d; }
  if ((t += dt) < .11) return; t = 0; dir = next;
  const h = [s[0][0] + dir[0], s[0][1] + dir[1]];
  const eat = h[0] === food[0] && h[1] === food[1];
  if (!eat) s.pop();
  if (h[0] < 0 || h[0] > 31 || h[1] < 0 || h[1] > 17 || s.some(p => p[0] === h[0] && p[1] === h[1])) return over('Score ' + score);
  s.unshift(h); if (eat) { score++; beep(760); place(); }
},
draw() { box(0, 0, 800, 450, '#0f3d3a', 0); s.forEach((p, i) => box(p[0] * 25 + 1, p[1] * 25 + 1, 23, 23, i ? '#19c3b1' : '#5df2a0')); box(food[0] * 25 + 3, food[1] * 25 + 3, 19, 19, '#ff5d73', 10); text('Score ' + score, 70, 30); } });
