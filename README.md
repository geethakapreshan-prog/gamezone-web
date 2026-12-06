# GameZone (gamezone.fun)

Static HTML/CSS/JS with a small Node build script. No framework, no npm dependencies.

## Run locally
Needs Node 18 or newer.

    npm run dev          # build + serve at http://localhost:3000
    npm run build        # build only, output in dist/

Don't double-click the HTML files: paths are root-relative and need a server. Re-run the build after edits.

## Project map
| Path | What it is |
|---|---|
| `src/config.mjs` | Name, domain, categories, ad IDs |
| `data/games.json` | The game catalog |
| `src/templates.mjs` | Page HTML and ad slot components |
| `public/css`, `public/js` | Styles, search/favorites, player |
| `public/games/<slug>/` | Self-hosted games (6 playable games + 1 placeholder page) |
| `build.mjs` | Validates the catalog, writes pages, sitemap, robots, headers |

## (a) Add games in bulk
Fields: `title`, `slug`, `category`, `gameUrl` are required. Optional: `tags`, `thumbnailUrl` (4:3, e.g. 400x300 WebP; blank = generated art), `previewUrl` (short muted hover video), `orientation` (`landscape`/`portrait`), `aspectRatio` (e.g. `4:3`), `featured`, `plays`, `addedAt` (YYYY-MM-DD), `description`, `howTo`, `emoji`, `supportsMute`.

Categories: `action`, `racing`, `puzzle`, `arcade`, `skill`, `2-player` (add more in config).

1. Make a spreadsheet with those column names. Separate tags with `|`. See `data/sample-import.csv`.
2. Export as CSV (UTF-8).
3. `npm run import -- my-games.csv` (new slugs are added, existing ones updated; empty cells don't erase values).
4. `npm run build`. Bad entries (duplicate slug, unknown category, missing file, non-HTTPS URL) stop the build with a list.

Commit or back up `games.json` before a large import. To remove sample entries, delete them from the JSON.

The site doesn't count plays: use real analytics numbers or leave 0 (the Popular row is hidden while all are 0). "New" comes from `addedAt` (last 30 days at build time). The six placeholder entries are parked in `data/placeholder-games.json` so they don't go live.

Write a real description and instructions for each game. Thousands of near-empty pages hurt both SEO and ad approval.

## (b) Embed external HTML5 games safely
1. **Get permission.** Use games you made, licensed, or got from a distributor whose terms allow embedding on a site with your ads. Don't hotlink games from other portals.
2. Set `gameUrl` to the provider's `https://` embed URL.
3. Check the provider allows framing (`X-Frame-Options` / `frame-ancestors`). A refusal usually shows as a blank frame.
4. Play it on desktop and a real phone.

| Source | iframe sandbox | Why |
|---|---|---|
| `/games/...` (your domain) | scripts, pointer lock, orientation lock | **No** `allow-same-origin`, so game code can't reach your page or storage |
| `https://` (other domain) | the same plus `allow-same-origin` | It stays on its own origin and can keep saves |

Popups, top-level navigation, forms and downloads stay blocked. If a game needs one, add it for that vetted provider only (`sandbox` in `build.mjs`).

Consequences for self-hosted games:
- `localStorage`/cookies are unavailable to them. For Unity or other builds that need saves, host them on a **separate domain** (e.g. `yourgames.net`) and use the `https://` URL. A separate domain is also the safest home for any third-party code.
- `_headers` applies the sandbox to direct visits of `/games/*`, but only on hosts that read that file (Netlify, Cloudflare Pages). Elsewhere, configure the same headers on your server.
- Unity builds with Brotli/gzip need the matching `Content-Encoding` header.

**Loading states:** nothing loads until Play is pressed. A spinner shows, and after 15 s a retry panel appears. Browsers don't tell the parent page why a cross-origin frame failed, so an error page can still count as "loaded": test your embeds.

**Sound button:** a site can't mute another origin's iframe. With `"supportsMute": true`, the player posts `{type:'arcade:mute', muted}`; the game must listen (see `public/games/_shared/kit.js`).

## (c) Ads and deployment
### Preview mode
`preview` is now `false`, so no empty boxes appear on the live site. Set it to `true` locally to see slot positions. Once a client ID is set, only slots with an ID render, at reserved sizes. If an ad is blocked or unfilled the space stays, which avoids layout shift.

| Slot key | Where | Reserved size (mobile / desktop) |
|---|---|---|
| `leaderboard` | Top of home and listing pages | 320x100 / 728x90 |
| `infeed` | Between home sections, inside long grids | 300x250 / 728x90 |
| `belowPlayer` | Under How to Play | 300x250 / 728x90 |
| `sidebar` | Game page, screens 1440px and wider | none / 300x600 |

### AdSense
1. Deploy with real content, then apply for AdSense. To verify the site, set `ads.client` so the loader script is on your pages.
2. Create display ad units. Paste the publisher ID into `ads.client` and each unit ID into `ads.slots`.
3. Build and deploy. The loader script and `ads.txt` are generated. Check the `ads.txt` line against the one in your AdSense account.
4. Other networks: replace the `<ins>` in `ad()` and the script in `adHead()` (`src/templates.mjs`, marked `AD SLOT` / `AD SCRIPT`), plus the push call at the bottom of `public/js/app.js`.

### Pre-game interstitial
The preview dialog is a placeholder and disappears once `client` is set. Don't put normal display units in it. For Google full-screen ads, get access to **AdSense H5 Games Ads**, then set `h5GamesAds: true` (keep `testMode: true` while testing, `false` for launch). The player calls `adBreak()` at the catalog-to-game transition; Google decides whether an ad shows. If nothing responds within 3 s the game starts anyway.

### Policy points
- The below-player slot sits under the How to Play panel, and the sidebar has a 150px gap, following Google's advice to keep ads about 150px from games. Check this if you edit the layout, especially on phones.
- No countdown walls, no ads styled as game cards, never ask for clicks.
- For visitors in the EEA, UK and Switzerland, personalised ads need a Google-certified consent platform (AdSense's Privacy & messaging offers one).
- If your audience includes children, check COPPA/GDPR-K duties and set ad tags accordingly.

References:
- https://support.google.com/adsense/answer/2768340
- https://support.google.com/adsense/answer/1346295
- https://support.google.com/publisherpolicies/answer/11975916
- https://developers.google.com/ad-placement/apis
- https://support.google.com/adsense/answer/13554116

### Deploy
1. Review the legal pages in `src/legal.mjs`.
2. Push the folder to a GitHub repository.
3. In Cloudflare Pages or Netlify, import it. Build command `npm run build`, output directory `dist`.
4. Add `gamezone.fun` as a custom domain, then submit `/sitemap.xml` in Google Search Console.

Any static host works if it serves from the domain root. Cloudflare Pages' free plan caps a site at 20,000 files and 25 MiB per file, so large game builds belong on separate storage.

## Scaling notes
Listing pages paginate at `perPage`. Search downloads `catalog.json` on first use; this is fine for hundreds to a few thousand games. Beyond that, move to a prebuilt search index or a search service. Favorites and recents are per browser.

## Third-party games
See `data/external-games-example.csv`. Copy it, replace every REPLACE value with what the distributor gives you, then import and build. Don't import it unchanged.
- `{PAGE_URL}` in `gameUrl` is replaced with the game's page address.
- `allowPopups: true` lets ads inside that game open in a new tab. Use it only for providers you trust.
- Put any ads.txt lines a distributor gives you in `ads.extraAdsTxt` in `src/config.mjs`.
