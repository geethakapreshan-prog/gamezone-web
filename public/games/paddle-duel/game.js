let a, b, ball, sa, sb;
const serve = d => ball = { x: 400, y: 225, vx: 300 * d, vy: (Math.random() - .5) * 300 };
run({ title: 'Paddle Duel', help: 'P1: W / S    P2: Up / Down    Touch: drag your side',
reset() { a = b = 180; sa = sb = 0; serve(1); },
update(dt) {
  a += (keys.has('KeyS') - keys.has('KeyW')) * 420 * dt; b += (keys.has('ArrowDown') - keys.has('ArrowUp')) * 420 * dt;
  for (const p of pointers.values()) if (p.x < 400) a = p.y - 45; else b = p.y - 45;
  a = Math.max(0, Math.min(360, a)); b = Math.max(0, Math.min(360, b));
  ball.x += ball.vx * dt; ball.y += ball.vy * dt;
  if (ball.y < 8 || ball.y > 442) { ball.vy *= -1; ball.y = Math.max(8, Math.min(442, ball.y)); }
  const hit = py => { ball.vx *= -1.06; ball.vy = (ball.y - py - 45) * 7; beep(440, .04); };
  if (ball.vx < 0 && ball.x < 48 && ball.x > 28 && ball.y > a - 8 && ball.y < a + 98) hit(a);
  if (ball.vx > 0 && ball.x > 752 && ball.x < 772 && ball.y > b - 8 && ball.y < b + 98) hit(b);
  if (ball.x < 0) { sb++; serve(1); beep(200); } if (ball.x > 800) { sa++; serve(-1); beep(200); }
  if (sa > 6 || sb > 6) over(`Player ${sa > sb ? 1 : 2} wins!`);
},
draw() { box(0, 0, 800, 450, '#3b1450', 0); box(399, 0, 2, 450, '#fff3'); box(25, a, 15, 90, '#4da3ff'); box(760, b, 15, 90, '#ff5d73'); box(ball.x - 8, ball.y - 8, 16, 16, '#fff'); text(sa, 330, 55, 40); text(sb, 470, 55, 40); } });
