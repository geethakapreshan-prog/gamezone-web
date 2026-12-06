// HTML templates. Every catalog value goes through esc() before it reaches the page.
import cfg from './config.mjs';

export const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
const cat = slug => cfg.categories.find(c => c.slug === slug);
const live = () => Boolean(cfg.ads.client);

/* ===================== AD SLOTS =====================
   You normally do NOT paste code here: put IDs in src/config.mjs.
   For another ad network, replace the <ins> element below with that network's tag.
   Heights are reserved in style.css (.ad-*), so ads never shift the layout. */
export function ad(kind) {
  const id = cfg.ads.slots[kind];
  if (live() && id) return `<aside class="ad ad-${kind}"><span class="ad-label">Advertisement</span><div class="ad-box">
<!-- AD SLOT: ${kind} -->
<ins class="adsbygoogle" data-ad-client="${esc(cfg.ads.client)}" data-ad-slot="${esc(id)}"></ins>
</div></aside>`;
  if (!live() && cfg.ads.preview) return `<aside class="ad ad-${kind}" aria-hidden="true"><span class="ad-label">Advertisement</span><div class="ad-box ad-empty">Ad slot: ${kind}</div></aside>`;
  return '';
}

function adHead() {
  if (!live()) return '';
  const h5 = cfg.ads.h5GamesAds;
  return `<!-- AD SCRIPT: AdSense loader. Other networks' <head> scripts go here too. -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(cfg.ads.client)}" crossorigin="anonymous"${h5 ? ' data-ad-frequency-hint="60s"' : ''}${h5 && cfg.ads.testMode ? ' data-adbreak-test="on"' : ''}></script>
${h5 ? '<script>window.adsbygoogle=window.adsbygoogle||[];var adBreak=function(o){adsbygoogle.push(o)},adConfig=adBreak;</script>' : ''}`;
}

export function card(g) {
  const c = cat(g.category);
  const tag = g.isNew ? '<span class="tag tag-new">New</span>' : g.isPopular ? '<span class="tag tag-hot">Popular</span>' : '';
  return `<a class="card" href="/game/${g.slug}/"${g.previewUrl ? ` data-preview="${esc(g.previewUrl)}"` : ''}>
<img src="${esc(g.thumb)}" alt="" width="400" height="300" loading="lazy" decoding="async">${tag}
<span class="badge" style="--c:${c.color}">${esc(c.name)}</span><span class="card-title">${esc(g.title)}</span></a>`;
}
export const grid = list => `<div class="grid">${list.map(card).join('')}</div>`;

export function layout({ title, description = cfg.description, path, body, active = '', jsonld, image, noindex }) {
  const url = cfg.url + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(url)}">`}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website"><meta property="og:url" content="${esc(url)}">
${image ? `<meta property="og:image" content="${esc(new URL(image, cfg.url).href)}">` : ''}
<meta name="theme-color" content="#14122b">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='9' fill='%237c5cff'/><path d='M12 9l12 7-12 7z' fill='white'/></svg>">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'dark'}catch(e){}</script>
<link rel="stylesheet" href="/css/style.css">
${adHead()}
${jsonld ? `<script type="application/ld+json">${json(jsonld)}</script>` : ''}
<script src="/js/app.js" defer></script>
</head>
<body>
<header class="top">
 <div class="bar">
  <a class="logo" href="/"><span class="logo-mark">▶</span><span class="logo-text">${esc(cfg.name)}</span></a>
  <label class="search"><span class="sr">Search games</span><input id="q" type="search" placeholder="Search by title or tag…" autocomplete="off"></label>
  <button class="btn" id="lib-open" aria-haspopup="dialog">♥ <span class="hide-sm">My games</span></button>
  <button class="btn" id="theme" aria-label="Toggle light or dark theme">◐</button>
 </div>
 <nav class="chips" aria-label="Categories">
  <a href="/"${active === 'home' ? ' aria-current="page"' : ''}>🏠 Home</a>
  ${cfg.categories.map(c => `<a href="/category/${c.slug}/" style="--c:${c.color}"${active === c.slug ? ' aria-current="page"' : ''}>${c.emoji} ${esc(c.name)}</a>`).join('')}
  <a href="/all/"${active === 'all' ? ' aria-current="page"' : ''}>✨ All games</a>
 </nav>
</header>
<section id="results" class="wrap" hidden><h2 id="results-title" aria-live="polite"></h2><div class="grid" id="results-grid"></div></section>
<main id="main" class="wrap">${body}</main>
<dialog id="lib" class="drawer" aria-label="My games">
 <div class="drawer-head"><h2>My games</h2><button class="btn" data-close>✕</button></div>
 <h3>♥ Favorites</h3><div class="grid mini" id="favs"></div>
 <h3>🕘 Recently played</h3><div class="grid mini" id="recent"></div>
</dialog>
<footer class="foot wrap"><p>© ${new Date().getFullYear()} ${esc(cfg.name)}</p><a href="/about/">About</a><a href="/privacy/">Privacy Policy</a><a href="/terms/">Terms of Service</a><a href="/contact/">Contact</a></footer>
</body></html>`;
}

export function home(games) {
  const by = f => games.filter(f);
  const section = (title, list, href) => list.length ? `<section><div class="head"><h2>${title}</h2>${href ? `<a href="${href}">View all →</a>` : ''}</div>${grid(list)}</section>` : '';
  const featured = by(g => g.featured).slice(0, 5);
  const popular = [...games].sort((a, b) => b.plays - a.plays).slice(0, 12);
  const fresh = [...games].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 12);
  return `${ad('leaderboard')}
<h1 class="hero">${esc(cfg.tagline)} <span>🎮</span></h1>
<div class="grid featured">${featured.map(card).join('')}</div>
${popular.some(g => g.plays > 0) ? section('🔥 Popular', popular, '/all/') : ''}
${ad('infeed')}
${section('✨ New games', fresh, '/all/')}
${cfg.categories.map((c, i) => section(`${c.emoji} ${esc(c.name)}`, by(g => g.category === c.slug).slice(0, 12), `/category/${c.slug}/`) + (i === 2 ? ad('infeed') : '')).join('')}`;
}

export function listing(title, list, base, page, pages) {
  const link = n => (n === 1 ? base : `${base}${n}/`);
  const items = list.map(card);
  const slot = ad('infeed');
  if (slot && items.length > 18) items.splice(18, 0, `<div class="grid-ad">${slot}</div>`); // in-feed ad inside long grids
  return `${ad('leaderboard')}<h1>${esc(title)}</h1>
${items.length ? `<div class="grid">${items.join('')}</div>` : '<p>No games here yet.</p>'}
${slot && list.length <= 18 ? slot : ''}
${pages > 1 ? `<nav class="pager">${page > 1 ? `<a class="btn" href="${link(page - 1)}">← Previous</a>` : ''}<span>Page ${page} of ${pages}</span>${page < pages ? `<a class="btn" href="${link(page + 1)}">Next →</a>` : ''}</nav>` : ''}`;
}

export function gamePage(g, related) {
  const c = cat(g.category);
  const data = { slug: g.slug, title: g.title, orientation: g.orientation, h5: live() && cfg.ads.h5GamesAds, preview: !live() && cfg.ads.preview };
  return `<div class="play-layout">
<article class="play-main">
 <nav class="crumbs"><a href="/">Home</a> › <a href="/category/${c.slug}/">${esc(c.name)}</a></nav>
 <div class="player ${g.orientation}" id="player" style="--ratio:${g.ratio[0]}/${g.ratio[1]};--rw:${g.ratio[0] / g.ratio[1]}">
  <div class="stage" id="stage">
   <div class="cover" id="cover"><img src="${esc(g.thumb)}" alt="" width="400" height="300"><button class="play-btn" id="play">▶ Play now</button></div>
   <div class="loader" id="loader" hidden><div class="spin"></div><p>Loading game…</p></div>
   <div class="fallback" id="fallback" hidden><p>This game is taking a long time to load.</p><button class="btn" id="retry">Retry</button><button class="btn" id="wait">Keep waiting</button></div>
   <iframe id="frame" title="${esc(g.title)}" data-src="${esc(g.gameUrl)}" sandbox="${g.sandbox}" allow="fullscreen; autoplay; gamepad" referrerpolicy="strict-origin-when-cross-origin" hidden></iframe>
   <button class="exit" id="exit" hidden>✕ Exit full screen</button>
  </div>
  <div class="toolbar">
   <h1>${esc(g.title)}</h1>
   <button class="btn" id="fav" aria-pressed="false">♡ Favorite</button>
   ${g.supportsMute ? '<button class="btn" id="mute" aria-pressed="false">🔊 Sound on</button>' : ''}
   <button class="btn" id="focus" aria-pressed="false">🌙 Focus</button>
   <button class="btn" id="full">⛶ Full screen</button>
  </div>
 </div>
 <p class="rotate-hint">📱 Tip: rotate your phone or tap Full screen for a bigger view.</p>
 <section class="panel"><h2>How to Play</h2><p>${esc(g.howTo)}</p><p>${esc(g.description)}</p>
  <p class="tags">${g.tags.map(t => `<a href="/?q=${encodeURIComponent(t)}">#${esc(t)}</a>`).join(' ')}</p></section>
 <!-- Below-player ad: kept 150px or more from the game to prevent accidental clicks. -->
 <div class="below-ad">${ad('belowPlayer')}</div>
 <section><h2>Related games</h2>${grid(related)}</section>
</article>
<div class="side">${ad('sidebar')}</div>
</div>
<!-- Pre-game notice. Do NOT put AdSense display units in this dialog (not allowed in pop-ups).
     Full-screen Google ads must come from the H5 Games Ads API: see player.js. -->
<dialog id="pregame" class="modal"><h2>Get ready!</h2><p>Transition area: your ad network's approved interstitial appears at this point. This preview notice is hidden once ads are configured.</p><button class="play-btn" id="go">Start game</button></dialog>
<script type="application/json" id="game-data">${json(data)}</script>`;
}
