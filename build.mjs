// Static site generator: data/games.json -> dist/. No dependencies.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import cfg from './src/config.mjs';
import { layout, home, listing, gamePage, grid, esc } from './src/templates.mjs';
import legal from './src/legal.mjs';

const OUT = 'dist';
const raw = JSON.parse(readFileSync('data/games.json', 'utf8'));

/* ---------- validate catalog (fail the build rather than ship a broken or unsafe entry) ---------- */
const errors = [], seen = new Set(), siteHost = new URL(cfg.url).hostname.replace(/^www\./, '');
for (const [i, g] of raw.entries()) {
  const at = `games[${i}] "${g.slug ?? g.title}"`;
  for (const k of ['title', 'slug', 'category', 'gameUrl']) if (!g[k]) errors.push(`${at}: missing ${k}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.slug ?? '')) errors.push(`${at}: slug must be lowercase-with-hyphens`);
  if (seen.has(g.slug)) errors.push(`${at}: duplicate slug`); seen.add(g.slug);
  if (!cfg.categories.some(c => c.slug === g.category)) errors.push(`${at}: unknown category "${g.category}"`);
  const url = g.gameUrl ?? '';
  if (url.startsWith('/games/') && !url.includes('..')) {
    if (!existsSync(join('public', url.split(/[?#]/)[0], url.split(/[?#]/)[0].endsWith('/') ? 'index.html' : ''))) errors.push(`${at}: file not found for ${url}`);
  } else if (!/^https:\/\/[^\s]+$/.test(url)) errors.push(`${at}: gameUrl must start with /games/ or https://`);
  else {
    const h = new URL(url).hostname.replace(/^www\./, '');
    if (h === siteHost) errors.push(`${at}: use a /games/ path for files on your own domain`);
  }
  for (const k of ['thumbnailUrl', 'previewUrl']) if (g[k] && !/^(\/(?!\/)|https:\/\/)/.test(g[k])) errors.push(`${at}: ${k} must be /path or https://`);
}
if (errors.length) { console.error('Catalog errors:\n  ' + errors.join('\n  ')); process.exit(1); }

const write = (path, text) => { const f = join(OUT, path); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); };
rmSync(OUT, { recursive: true, force: true });
cpSync('public', OUT, { recursive: true });

/* ---------- normalise entries ---------- */
const now = Date.now();
const games = raw.map(g => {
  const c = cfg.categories.find(c => c.slug === g.category);
  const orientation = g.orientation === 'portrait' ? 'portrait' : 'landscape';
  const ratio = /^\d+:\d+$/.test(g.aspectRatio ?? '') ? g.aspectRatio.split(':').map(Number) : orientation === 'portrait' ? [9, 16] : [16, 9];
  let thumb = g.thumbnailUrl;
  if (!thumb) { // auto-generated placeholder artwork
    thumb = `/thumbs/${g.slug}.svg`;
    const hue = [...g.slug].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 360, 7);
    write(thumb, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c.color}"/><stop offset="1" stop-color="hsl(${hue},70%,32%)"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="330" cy="40" r="90" fill="#fff" opacity=".12"/><circle cx="40" cy="270" r="110" fill="#000" opacity=".12"/><text x="200" y="175" font-size="110" text-anchor="middle">${esc(g.emoji ?? c.emoji)}</text></svg>`);
  }
  const external = g.gameUrl.startsWith('https://');
  return {
    ...g, orientation, ratio, thumb,
    // {PAGE_URL} in an external link becomes this game's page address (some distributors require it)
    gameUrl: g.gameUrl.replaceAll('{PAGE_URL}', encodeURIComponent(`${cfg.url}/game/${g.slug}/`)),
    tags: g.tags ?? [], plays: Number(g.plays) || 0, addedAt: g.addedAt ?? '2000-01-01',
    description: g.description ?? `Play ${g.title} free in your browser.`,
    howTo: g.howTo ?? 'Follow the on-screen instructions.',
    isNew: now - Date.parse(g.addedAt ?? 0) < cfg.newWithinDays * 864e5,
    isPopular: (Number(g.plays) || 0) >= cfg.popularPlays,
    // Self-hosted games must NOT get allow-same-origin (they could then escape the sandbox).
    // External games run on their own origin, so they can keep it for saves.
    sandbox: external ? 'allow-scripts allow-same-origin allow-pointer-lock allow-orientation-lock' + (g.allowPopups === true ? ' allow-popups allow-popups-to-escape-sandbox' : '') : 'allow-scripts allow-pointer-lock allow-orientation-lock'
  };
});

/* ---------- pages ---------- */
const urls = [];
const page = (path, opts) => { write(path + 'index.html', layout({ path, ...opts })); if (!opts.noindex) urls.push(path); };

page('/', { title: `${cfg.name}: ${cfg.tagline}`, active: 'home', body: home(games) });

function paginate(base, title, list, active, description) {
  const pages = Math.max(1, Math.ceil(list.length / cfg.perPage));
  for (let n = 1; n <= pages; n++) page(n === 1 ? base : `${base}${n}/`, {
    title: `${title}${n > 1 ? ` (page ${n})` : ''} | ${cfg.name}`, description, active,
    body: listing(title, list.slice((n - 1) * cfg.perPage, n * cfg.perPage), base, n, pages)
  });
}
const popular = [...games].sort((a, b) => b.plays - a.plays);
paginate('/all/', 'All Games', popular, 'all', cfg.description);
for (const c of cfg.categories) paginate(`/category/${c.slug}/`, `${c.name} Games`, popular.filter(g => g.category === c.slug), c.slug, `Play free ${c.name.toLowerCase()} games online at ${cfg.name}.`);

for (const g of games) {
  const score = o => (o.category === g.category ? 3 : 0) + o.tags.filter(t => g.tags.includes(t)).length;
  const related = popular.filter(o => o.slug !== g.slug).sort((a, b) => score(b) - score(a)).slice(0, 12);
  const path = `/game/${g.slug}/`;
  const html = layout({
    path, title: `${g.title} - Play Online Free | ${cfg.name}`, description: g.description.slice(0, 155), image: g.thumb, active: g.category,
    body: gamePage(g, related),
    jsonld: { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.title, description: g.description, url: cfg.url + path, image: new URL(g.thumb, cfg.url).href, genre: g.category, gamePlatform: 'Web browser' }
  }).replace('</head>', '<script src="/js/player.js" defer></script>\n</head>');
  write(path + 'index.html', html); urls.push(path);
}

for (const p of legal) page(p.path, { title: `${p.name} | ${cfg.name}`, description: `${p.name} for ${cfg.name}.`, body: p.body });
write('404.html', layout({ path: '/404', title: `Page not found | ${cfg.name}`, noindex: true, body: `<h1>Game over: page not found</h1><p><a class="btn" href="/">Back home</a></p>${grid(popular.slice(0, 12))}` }));

/* ---------- data + SEO + hosting files ---------- */
write('data/catalog.json', JSON.stringify(games.map(g => ({ s: g.slug, t: g.title, c: g.category, g: g.tags, i: g.thumb, n: g.isNew ? 1 : 0, p: g.isPopular ? 1 : 0, v: g.plays }))));
write('data/categories.json', JSON.stringify(cfg.categories));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${cfg.url}${u}</loc></url>`).join('\n')}\n</urlset>`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${cfg.url}/sitemap.xml\n`);
const adsTxt = [...(cfg.ads.client ? [`google.com, ${cfg.ads.client.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`] : []), ...cfg.ads.extraAdsTxt];
if (adsTxt.length) write('ads.txt', adsTxt.join('\n') + '\n');
// Netlify / Cloudflare Pages headers. The CSP sandbox also protects direct visits to self-hosted games.
write('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n\n/games/*\n  Access-Control-Allow-Origin: *\n  Content-Security-Policy: sandbox allow-scripts allow-pointer-lock allow-orientation-lock; frame-ancestors 'self'\n`);
console.log(`Built ${games.length} games, ${urls.length} pages -> ${OUT}/`);
