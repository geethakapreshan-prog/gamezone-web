// Tiny helper for the sample games: 800x450 canvas, input, beeps, mute messages, start/over screens.
const W = 800, H = 450;
const cv = document.querySelector('canvas'), x = cv.getContext('2d');
cv.width = W; cv.height = H;
const keys = new Set(), pointers = new Map(), taps = [];
let muted = false, ac, state = 'ready', msg = '', last = 0;
addEventListener('message', e => { if (e.data?.type === 'arcade:mute') muted = !!e.data.muted; });
function beep(f = 440, d = .08) {
  if (muted) return;
  try { ac ||= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = 'square'; g.gain.value = .04; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch {}
}
const pos = e => { const r = cv.getBoundingClientRect(), s = Math.min(r.width / W, r.height / H); return { x: (e.clientX - r.left - (r.width - W * s) / 2) / s, y: (e.clientY - r.top - (r.height - H * s) / 2) / s }; };
addEventListener('keydown', e => { if (/Arrow|Space/.test(e.code)) e.preventDefault(); keys.add(e.code); if (!e.repeat) taps.push({ key: e.code }); });
addEventListener('keyup', e => keys.delete(e.code));
cv.addEventListener('pointerdown', e => { const p = pos(e); pointers.set(e.pointerId, p); taps.push(p); });
addEventListener('pointermove', e => { if (pointers.has(e.pointerId)) pointers.set(e.pointerId, pos(e)); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => pointers.delete(e.pointerId));
addEventListener('blur', () => { keys.clear(); pointers.clear(); });
const text = (s, px, py, size = 22, color = '#fff') => { x.fillStyle = color; x.font = `800 ${size}px system-ui`; x.textAlign = 'center'; x.fillText(s, px, py); };
const box = (px, py, w, h, c, r = 8) => { x.fillStyle = c; x.beginPath(); x.roundRect(px, py, w, h, r); x.fill(); };
const over = m => { state = 'over'; msg = m; beep(130, .3); };
function run({ title, help, reset, update, draw }) {
  reset();
  (function loop(t) {
    const dt = Math.min((t - last) / 1000 || 0, .033); last = t;
    const input = taps.splice(0);
    if (state !== 'play') { if (input.length) { if (state === 'over') reset(); state = 'play'; beep(660); } }
    else update(dt, input);
    draw();
    if (state !== 'play') { box(0, 0, W, H, '#000a', 0); text(state === 'ready' ? title : msg, W / 2, 190, 44); text(state === 'ready' ? help : 'Tap or press a key to play again', W / 2, 250, 20); if (state === 'ready') text('Tap or press a key to start', W / 2, 295, 18, '#ffcb3d'); }
    requestAnimationFrame(loop);
  })(0);
}
