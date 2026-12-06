// Shared behaviour: theme, instant search, favorites/recents, hover previews, display ads.
(() => {
  const $ = s => document.querySelector(s);
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  let data;
  const load = () => data ||= Promise.all(['/data/catalog.json', '/data/categories.json'].map(u => fetch(u).then(r => { if (!r.ok) throw Error(); return r.json(); })))
    .catch(e => { data = null; throw e; });

  // Build cards with DOM APIs (no innerHTML with catalog data)
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  function card(g, cats) {
    const a = el('a', 'card'), img = el('img'), c = cats.find(c => c.slug === g.c);
    a.href = `/game/${g.s}/`; img.src = g.i; img.alt = ''; img.width = 400; img.height = 300; img.loading = 'lazy';
    a.append(img);
    if (g.n || g.p) a.append(el('span', 'tag ' + (g.n ? 'tag-new' : 'tag-hot'), g.n ? 'New' : 'Popular'));
    const b = el('span', 'badge', c.name); b.style.setProperty('--c', c.color);
    a.append(b, el('span', 'card-title', g.t));
    return a;
  }

  $('#theme').onclick = () => {
    const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {}
  };

  /* ---- instant search (title, tags, category) ---- */
  const q = $('#q');
  async function search() {
    const term = q.value.trim().toLowerCase();
    $('#results').hidden = !term; $('#main').hidden = !!term;
    if (!term) return;
    try {
      const [games, cats] = await load();
      if (term !== q.value.trim().toLowerCase()) return;
      const words = term.split(/\s+/);
      const hits = games.filter(g => { const h = `${g.t} ${g.g.join(' ')} ${cats.find(c => c.slug === g.c).name}`.toLowerCase(); return words.every(w => h.includes(w)); })
        .sort((a, b) => b.t.toLowerCase().startsWith(term) - a.t.toLowerCase().startsWith(term) || b.v - a.v);
      $('#results-title').textContent = hits.length ? `${hits.length} game${hits.length > 1 ? 's' : ''} for “${q.value.trim()}”` : `No games found for “${q.value.trim()}”`;
      $('#results-grid').replaceChildren(...hits.slice(0, 60).map(g => card(g, cats)));
      scrollTo(0, 0);
    } catch { $('#results-title').textContent = 'Search is unavailable. Check your connection and try again.'; }
  }
  let timer;
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 80); });
  q.addEventListener('focus', () => load().catch(() => {}), { once: true });
  q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; search(); } });
  const initial = new URLSearchParams(location.search).get('q');
  if (initial) { q.value = initial; search(); }

  /* ---- favorites + recently played ---- */
  const lib = $('#lib');
  $('#lib-open').onclick = async () => {
    lib.showModal();
    try {
      const [games, cats] = await load();
      for (const [id, key, empty] of [['#favs', 'favs', 'Tap ♡ on a game to save it here.'], ['#recent', 'recent', 'Games you play will show up here.']]) {
        const list = store.get(key).map(s => games.find(g => g.s === s)).filter(Boolean);
        $(id).replaceChildren(...(list.length ? list.map(g => card(g, cats)) : [el('p', '', empty)]));
      }
    } catch { $('#favs').textContent = 'Could not load your games.'; }
  };
  lib.addEventListener('click', e => { if (e.target === lib || e.target.closest('[data-close]')) lib.close(); });
  window.arcadeStore = store;

  /* ---- optional hover preview video (previewUrl in games.json) ---- */
  document.addEventListener('pointerover', e => {
    const a = e.target.closest?.('.card[data-preview]');
    if (!a || e.pointerType !== 'mouse' || a.querySelector('video')) return;
    const v = el('video'); Object.assign(v, { src: a.dataset.preview, muted: true, loop: true, autoplay: true, playsInline: true });
    a.querySelector('img').after(v);
    a.addEventListener('pointerleave', () => v.remove(), { once: true });
  });

  /* ---- display ads: request only slots that are actually visible ---- */
  document.querySelectorAll('ins.adsbygoogle').forEach(ins => {
    if (ins.offsetWidth) (window.adsbygoogle = window.adsbygoogle || []).push({});
  });
})();
