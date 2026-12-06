// Bulk import:  npm run import -- my-games.csv   (adds new slugs, updates existing ones)
import { readFileSync, writeFileSync } from 'node:fs';
const file = process.argv[2];
if (!file) { console.error('Usage: npm run import -- file.csv'); process.exit(1); }
function parse(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim()));
}
const [head, ...rows] = parse(readFileSync(file, 'utf8').replace(/^﻿/, ''));
const games = JSON.parse(readFileSync('data/games.json', 'utf8'));
const map = new Map(games.map(g => [g.slug, g]));
let added = 0, updated = 0;
for (const r of rows) {
  const g = {};
  head.forEach((k, i) => { const v = (r[i] ?? '').trim(); if (v) g[k.trim()] = v; });
  g.slug ||= (g.title ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (g.tags) g.tags = g.tags.split('|').map(s => s.trim()).filter(Boolean);
  if (g.plays) g.plays = Number(g.plays) || 0;
  if (g.allowPopups) g.allowPopups = /^(true|1|yes)$/i.test(g.allowPopups);
  if (g.featured) g.featured = /^(true|1|yes)$/i.test(g.featured);
  if (g.supportsMute) g.supportsMute = /^(true|1|yes)$/i.test(g.supportsMute);
  if (map.has(g.slug)) { Object.assign(map.get(g.slug), g); updated++; }
  else { g.addedAt ||= new Date().toISOString().slice(0, 10); map.set(g.slug, g); added++; }
}
writeFileSync('data/games.json', JSON.stringify([...map.values()], null, 2) + '\n');
console.log(`Added ${added}, updated ${updated}. Now run: npm run build`);
