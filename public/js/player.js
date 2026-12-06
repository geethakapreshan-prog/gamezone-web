// Game page: click-to-load iframe, loading/fallback states, full screen, focus, sound, pre-game break.
(() => {
  const $ = s => document.querySelector(s);
  const g = JSON.parse($('#game-data').textContent);
  const frame = $('#frame'), stage = $('#stage'), loader = $('#loader'), fallback = $('#fallback'), store = window.arcadeStore;
  let started = false, muted = false, slow;

  function load() {
    $('#cover').hidden = true; fallback.hidden = true; loader.hidden = false; frame.hidden = false;
    clearTimeout(slow);
    slow = setTimeout(() => { fallback.hidden = false; }, 15000);
    frame.src = frame.dataset.src;
  }
  frame.addEventListener('load', () => {
    if (!frame.getAttribute('src')) return;
    clearTimeout(slow); loader.hidden = true; fallback.hidden = true; sendMute(); frame.focus();
  });
  $('#retry').onclick = load;
  $('#wait').onclick = () => { fallback.hidden = true; };

  function start() {
    if (started) return; started = true;
    store.set('recent', [g.slug, ...store.get('recent').filter(s => s !== g.slug)].slice(0, 12));
    load();
  }

  /* ===== PRE-GAME / TRANSITION AD POINT =====
     AdSense H5 Games Ads: enable ads.h5GamesAds in config.mjs and this adBreak() runs.
     Another network with its own video/interstitial SDK: call it here, then call start(). */
  function preGame() {
    if (g.h5 && typeof window.adBreak === 'function') {
      $('#play').disabled = true;
      // If the ad script is blocked, nothing calls back, so start anyway.
      const guard = setTimeout(start, 3000);
      window.adBreak({ type: 'start', name: 'game-start', beforeAd: () => clearTimeout(guard), adBreakDone: () => { clearTimeout(guard); start(); } });
    } else if (g.preview) $('#pregame').showModal();
    else start();
  }
  $('#play').onclick = preGame;
  $('#go').onclick = () => { $('#pregame').close(); start(); };

  /* ---- favorite ---- */
  const fav = $('#fav');
  let isFav = store.get('favs').includes(g.slug);
  const paint = () => { fav.textContent = isFav ? '♥ Saved' : '♡ Favorite'; fav.setAttribute('aria-pressed', isFav); };
  fav.onclick = () => { isFav = !isFav; const rest = store.get('favs').filter(s => s !== g.slug); store.set('favs', isFav ? [g.slug, ...rest] : rest); paint(); };
  paint();

  /* ---- sound (games opt in with supportsMute and listen for this message) ---- */
  function sendMute() { frame.contentWindow?.postMessage({ type: 'arcade:mute', muted }, '*'); }
  const mute = $('#mute');
  if (mute) mute.onclick = () => { muted = !muted; mute.textContent = muted ? '🔇 Muted' : '🔊 Sound on'; mute.setAttribute('aria-pressed', muted); sendMute(); };

  /* ---- focus mode ---- */
  const focusBtn = $('#focus');
  const setFocus = on => { document.body.classList.toggle('focus', on); document.documentElement.classList.toggle('focus', on); focusBtn.setAttribute('aria-pressed', on); focusBtn.textContent = on ? '☀️ Exit focus' : '🌙 Focus'; };
  focusBtn.onclick = () => setFocus(!document.body.classList.contains('focus'));

  /* ---- full screen, with a CSS fallback for browsers without element full screen (iPhone) ---- */
  const exit = $('#exit');
  const pseudo = on => { stage.classList.toggle('pseudo', on); document.body.classList.toggle('pseudo-on', on); exit.hidden = !on; };
  async function goFull() {
    if (!started) start();
    try {
      if (!stage.requestFullscreen) throw 0;
      await stage.requestFullscreen();
      screen.orientation?.lock?.(g.orientation).catch(() => {});
    } catch { pseudo(true); }
  }
  // Full screen skips the pre-game break only when none is configured.
  $('#full').onclick = () => (!started && (g.h5 || g.preview)) ? preGame() : goFull();
  exit.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); pseudo(false); };
  document.addEventListener('fullscreenchange', () => { exit.hidden = !document.fullscreenElement; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { pseudo(false); setFocus(false); } });
})();
