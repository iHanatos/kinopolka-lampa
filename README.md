<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/language-English-6D4AFF?style=for-the-badge&labelColor=211F36" alt="English (current)"></a>
  <a href="README.ru.md"><img src="https://img.shields.io/badge/language-%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-6B7280?style=for-the-badge&labelColor=211F36" alt="Русский"></a>
  <img src="https://img.shields.io/badge/version-1.0-F48C68?style=for-the-badge&labelColor=211F36" alt="Version 1.0">
</p>

<p align="center">
  <a href="https://www.donationalerts.com/r/hanatos"><img src="https://files.donationalerts.com/uploads/qr/8814263/qr_dd68d9b9710c318188cf427215bebda4.png" alt="QR" width="150"></a>
  <br>
  <strong>Support the author</strong> — you can buy me a coffee: <a href="https://www.donationalerts.com/r/hanatos">donationalerts.com/r/hanatos</a><br>
  <sub>Support is voluntary: the plugin stays free and fully working without it.</sub>
</p>

<p align="center">
  <img src="assets/cover-en.svg" alt="Kinopolka — public Kinopoisk lists inside Lampa" width="100%">
</p>

<h1 align="center">Kinopolka for Lampa</h1>

<p align="center">
  Public Kinopoisk lists in a clean five-poster grid inside Lampa.<br>
  Russian and English UI, local cache, no Kinopoisk sign-in required.
</p>

<p align="center">
  <strong>Author: Hanatos</strong> · <strong>Version 1.0</strong> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://github.com/iHanatos/kinopolka-lampa">GitHub</a>
</p>

## Screenshots

In **All** mode, Movies and TV Series are shown in separate sections. Each section is a grid of five posters per row that scrolls down through the entire list; every poster carries a KP rating badge with the year, a Movie/Series badge and iOS-style genre chips with a folder chip (the Kinopoisk list the item belongs to). The filter in the top bar narrows the screen to movies, TV series, or both. The screenshots use the demo profile `kino_demo` with a neutral selection of popular titles.

![Kinopolka in All mode — Movies and TV Series sections, five-card grid](docs/screenshots/kinopolka-all-en.jpg)

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/kinopolka-movies-en.jpg" alt="Kinopolka with the Movies filter enabled"><br>
      <sub>Movies filter</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/kinopolka-series-en.jpg" alt="Kinopolka with the TV Series filter enabled"><br>
      <sub>TV Series filter</sub>
    </td>
  </tr>
</table>

![Kinopolka settings: profile, language, CORS proxy, auto-refresh](docs/screenshots/kinopolka-settings-en.jpg)

*Settings: profile, plugin language, layout, header and screen backgrounds, CORS proxy, auto-refresh, lists, refresh now and about.*

### Layout and background options

![Kinopolka in Rows layout](docs/screenshots/kinopolka-rows-en.jpg)

*Rows layout: Movies and TV Series become horizontal rows — 5 posters visible, press right to scroll to the end of the list.*

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/kinopolka-bg-neon-en.jpg" alt="Neon reel background"><br>
      <sub>Background picture: Neon reel</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/kinopolka-oled-en.jpg" alt="Black OLED background"><br>
      <sub>Black (OLED) background</sub>
    </td>
  </tr>
</table>

<img src="docs/screenshots/kinopolka-plain-en.jpg" alt="Kinopolka with poster overlays switched off">

*Poster overlays switched off in **Settings → Kinopolka → Poster overlays** — clean covers, only the title under the poster.*

## Installation via CUB

In CUB open **My plugins → Add a new plugin** and fill in:

| Field | Value |
| --- | --- |
| Name | `Kinopolka` |
| URL | `https://github.com/iHanatos/kinopolka-lampa/releases/latest/download/plugin.js` |
| Profile | `Common` (all profiles) or the Lampa profile you use |

Save the plugin. On Android TV, sign in to the same CUB account (**Settings → Sync**), then open **Settings → Extensions → Installed from CUB**, enable **Kinopolka** and restart Lampa.

> This is the one permanent install link, and it never changes: it always serves the **newest release** of the plugin straight from GitHub, so a new version reaches your device after you restart Lampa — no CDN cache delay. If you prefer a fixed address for a specific release, use `https://cdn.jsdelivr.net/gh/iHanatos/kinopolka-lampa@v1.0/plugin.js`.

**Without a CUB profile:** in Lampa open **Settings → Extensions → Add plugin**, paste the same URL and confirm. Enable the plugin if it is not enabled yet and restart Lampa.

## Usage

1. In Lampa open **Settings → Kinopolka**.
2. Set the Kinopoisk profile ID — only the part after `/user/` in the profile URL, for example `kino_demo`. The profile must be public.
3. Choose the interface language, layout (**Grid** or **Rows**), the header background and the background behind posters. Then choose the Kinopoisk lists to show and the auto-refresh interval. Lists can also be changed from the Kinopolka top bar with the choose-lists button.
4. Open **Kinopolka** in the side menu. The top bar has three actions: **Refresh** (leftmost), **Filter** (All / Movies / TV Series) and **Choose lists** (checkbox picker with cached item counts).
5. In **All** mode, Movies and TV Series are separate sections. In **Grid** layout each section is a grid of five posters per row — scroll down to reach the whole list. In **Rows** layout each section is a horizontal row of five visible posters — press right to scroll to the end of the list. In both layouts cards are rendered in batches (first 20, then +25 while scrolling), so even long lists stay smooth.
6. Press OK on a poster to open the matching card in the Lampa catalog. If there is no exact match, Lampa search opens for the title. In the card context menu choose **Add to Lampa favorites** and the category you need.
7. Hold OK on a poster to open the native Lampa **Action** menu straight away: Bookmarks, Liked, Watch later, Watch history, and the Status section (Watching, Watched, Planned, Continuing, Dropped).

## Features

- **Lists:** Plan to watch, Watched, Rated — public Kinopoisk lists of one public profile.
- **Filter:** All / Movies / TV Series in the top bar.
- **Layout:** two modes in settings — **Grid** (five posters per row, scroll down) and **Rows** (horizontal Movies and TV Series rows, five posters visible, scroll right to the end of the list); cards are rendered in batches (20 at first, +25 while scrolling) for smooth navigation.
- **Design:** compact header with the author and the plugin version, customizable backgrounds, plugin icon from the original artwork (colored in the header, white silhouette in the Lampa menu and settings).
- **Backgrounds:** two independent settings — **Header (banner) background** and **Background behind posters** — each with Glass/Cinema scene (default), **Transparent**, **Semi-transparent**, **Black (OLED)**, and three pictures: *Cinema hall*, *Neon reel*, *Film strip*.
- **Adaptive layout:** full-size layout for LG webOS and 1080p/4K screens, plus a compact layout for Android TV and narrow CSS viewports (~960×540) — the header stays compact and section headings are never hidden under it.
- **Order:** by date added on Kinopoisk (public profile GraphQL, `UPDATED_AT_DESC`); several selected lists are merged in list order, then by Kinopoisk position.
- **Capacity:** up to 5000 items per profile and selected list set.
- **Auto-refresh:** every 1, 3, 6, 12 or 24 hours while Lampa is running.
- **Local cache:** stored on the device; items removed on Kinopoisk disappear after the next successful refresh; cached lists stay available offline.
- **Cards:** everything is printed on the poster — KP rating badge with the release year next to it, Movie or Series badge in the same style, up to two iOS-style genre chips and a folder chip with the Kinopoisk list name; only the two-line title sits under the poster, and the badges stay pinned to the poster corners, so nothing shifts when a title is long; focus/hover scale with an amber/violet ring. All poster overlays can be switched off in the settings.
- **Section headings:** big **Movies** / **TV Series** titles with a soft dark strip behind them; in the Rows layout the heading of the section you are in stays on screen and never gets covered by a focused poster.
- **Opening & actions:** OK opens the exact Lampa card or Lampa search; hold OK opens the native Lampa **Action** menu with favorite categories and status marks; the context action **Add to Lampa favorites** is also available from the card menu.
- **Read-only:** the plugin never modifies Kinopoisk and never removes items from its lists.
- **Error handling:** if a background refresh fails while cache exists, cached cards stay visible with a compact red notice and the last successful update time; empty states explain whether the profile, lists, loading or an error is the reason.
- **Settings:** profile, poster overlays on/off, plugin language, layout, header background, screen background, CORS proxy, auto-refresh interval, list selection, refresh now, support the author and about.
- **A "Buy me a coffee" button in the header:** on the right side of the status line it opens a window with a QR code and a link to the support page https://www.donationalerts.com/r/hanatos.
- **A "Support the author" item in the settings:** the same QR code and a link to the support page. Support is voluntary — the plugin stays free and fully working without it.

## Languages

The Kinopolka UI is bilingual: **Russian** and **English**. The **Plugin language** setting (**Same as Lampa**, **Russian**, **English**) switches the screen, the side-menu item, top-bar actions, settings and the card context action instantly; genres are localized to English as well. The screenshots in this README are English; Russian screenshots are in [README.ru.md](README.ru.md).

## LG webOS and browsers (CORS)

Kinopoisk's GraphQL endpoint sends CORS headers only for `https://www.kinopoisk.ru`, so browser-based Lampa clients — including **LG webOS** TVs such as the latest LG OLED models (for example, LG G5 with the latest webOS) — cannot read public lists directly: the browser blocks the response. A client-side plugin cannot bypass this restriction, so a small proxy that forwards the request and adds CORS headers is required.

### Deploy a Cloudflare Worker

The free Cloudflare Workers plan is enough, and the Worker in this repository has no dependencies.

1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com/), open **Workers & Pages → Create → Create Worker**, give it a name such as `kinopolka-proxy`, and deploy.
2. Open **Edit code**, replace the code with the contents of [`proxy/cloudflare-worker.js`](proxy/cloudflare-worker.js), and deploy again.
3. Copy the Worker URL: `https://kinopolka-proxy.<your-subdomain>.workers.dev`.
4. In Lampa open **Settings → Kinopolka → CORS proxy for webOS & browser**, paste the URL, save, then press **Refresh** in the Kinopolka top bar — the lists load through the Worker.

The Worker adds the Kinopoisk service headers, returns `Access-Control-Allow-Origin: *`, answers `OPTIONS` preflight requests, and forwards requests only to `graphql.kinopoisk.ru` (the default endpoint or a compatible target passed in `?url=`).

### Notes

- Any proxy that forwards a JSON `POST` and adds CORS headers works. Enter either an endpoint URL (like the Worker above) or a generic proxy template containing `{url}` — the encoded Kinopoisk URL is substituted there.
- On Android TV and in the Lampa APK, lists load directly without a proxy.
- Cached lists work offline on any platform.
- No Kinopoisk login, password or token is needed.
- Auto-refresh runs only while Lampa is open. Kinopoisk's unofficial API may change at any time, so plugin updates may be required.

## Appearance and layout settings

Open **Settings → Kinopolka**:

- **Layout** — `Grid` (five posters per row, scroll down) or `Rows` (separate horizontal Movies and TV Series rows: five posters visible, press right to scroll to the end of the list).
- **Header (banner) background** — `Glass` (default), `Transparent`, `Semi-transparent`, `Black (OLED)`, or one of the pictures: `Cinema hall`, `Neon reel`, `Film strip`.
- **Background behind posters** — `Cinema scene` (default), `Transparent (Lampa background)`, `Semi-transparent`, `Black (OLED)`, or one of the pictures above.
- **Poster overlays** — a switch right under the Kinopoisk profile field: keep the KP rating, year, Movie/Series badge, genre chips and folder chip on the poster, or turn them off for clean covers.
- **Support the author** — a QR code and a link to the support page; support is voluntary, the plugin stays free and fully working without it.

The two backgrounds are configured independently. `Transparent` shows Lampa's own background, `Semi-transparent` adds only a light darkening layer, and `Black (OLED)` uses pure black without pictures or gradients for OLED TVs. Background pictures are loaded only when selected.

The plugin header now reads **"BY HANATOS — PLUGIN VERSION 1.0"** (Russian: **"АВТОР HANATOS — ВЕРСИЯ ПЛАГИНА 1.0"**): the version is signed right in the header and is updated together with the plugin.

## Resource usage

- **Plugin file:** `plugin.js` is about 140 KB (includes the embedded icon; no external libraries).
- **Background pictures:** three WebP images, about 215 KB in total, loaded from the same CDN as the plugin only when a picture background is selected.
- **Cache (localStorage):** about 0.36 KB per record — 293 items ≈ 105 KB, 1000 items ≈ 0.36 MB, three large lists (≈4500 items) ≈ 1.6 MB.
- **Network:** only on refresh — 1 GraphQL request per 20 records (Kinopoisk's limit; a 293-item list takes 15 requests) — and when you open a card or search in Lampa. No background network activity while Lampa is idle.
- **CPU and timers:** one lightweight timer once per minute to check auto-refresh, plus a 1-second UI poll only while the Kinopolka screen is open. Card DOM nodes are created in batches (20 at start, +25 while scrolling or pressing right); poster images are lazy-loaded.
- **Memory:** depends on the number of rendered cards and loaded posters — the first screen loads about 20–40 posters; a fully scrolled 300-item list with posters takes tens of MB in the Lampa WebView, so very long lists render progressively instead of all at once.

## Platforms

Kinopolka is a standard Lampa plugin and uses no native code. How it works on Lampa platforms:

| Platform | How Kinopolka works | Status |
| --- | --- | --- |
| **Android TV / Google TV / Android** (Lampa APK) | Direct request through the Lampa native network bridge — no proxy needed | Supported; direct path through the Android bridge |
| **LG webOS** (including latest OLED models, e.g. LG G5) | Browser-based Lampa → CORS proxy (Cloudflare Worker) | Works via CORS proxy (verified on LG webOS) |
| **Samsung Tizen** (Tizen 5.5+ / 2019+ TVs and MSX) | Browser-based Lampa, same web-engine path → CORS proxy | Should work via CORS proxy; not device-tested |
| **Apple TV (tvOS via Luxo), iOS / iPadOS** | WebKit-based Lampa client → CORS proxy | Should work via CORS proxy; not device-tested |
| **Windows / macOS / Linux** (browser, PWA, NW.js/Electron builds) | Browser path → CORS proxy (unless the desktop build allows direct cross-origin requests) | Should work via CORS proxy |
| **Android-based TVs: Yandex TV, Salut TV, Philips / Whale TV** | Android APK (direct) or browser (CORS proxy) | Should work; not device-tested |
| **Samsung Orsay / LG NetCast (old TVs)** | Requires a very old JS engine | Not supported — the plugin needs Chromium 55+ / Safari 11+ (async/await) |

Only Android and LG webOS are target platforms verified in practice; other browser-based platforms use the same standard APIs and the same CORS-proxy path, but were not physically tested.

## Your data and privacy

Kinopolka ships **no personal data at all**:

- **No profile is hardcoded.** The Kinopoisk profile field starts empty, so a fresh install asks for the profile ID and only then requests that public profile from the Kinopoisk API. Other users never see your lists, and you never see theirs.
- **Your data stays on your device.** The profile ID, the selected lists, the interface language and the cached cards live in Lampa's local storage on your TV or phone. Updating the plugin does not touch them, and nothing is uploaded anywhere — no account, no token, no statistics.
- **No shared proxy.** The CORS proxy field is empty by default, and [`proxy/cloudflare-worker.js`](proxy/cloudflare-worker.js) is only the *source code* of a Cloudflare Worker — not a running proxy. Every user deploys their own free Worker and pastes their own address, so nobody's traffic goes through your Worker.
- **Public demo data only.** The screenshots and the demo profile `kino_demo` use a neutral selection of popular titles; no real user lists are published in this repository.

The plugin file is the same for everybody: your personal channel is the link below plus your own settings in Lampa, so a release reaches your device after you restart Lampa — while other users get exactly the same clean file and enter their own profile ID.

## License and disclaimer

Kinopolka is free: install it, run it and use it as you like — personal use and sharing the ready-made file without changes are both allowed. Copyright in the plugin code belongs to the author, Hanatos.

You may not copy the source code, modify it, or make forks, modifications and new versions (including ones based on the plugin code) and distribute them without the author's written permission. If you want to improve the plugin or use its code in your own project, ask the author first — write to the [issues](https://github.com/iHanatos/kinopolka-lampa/issues).

Kinopolka is not affiliated with Kinopoisk: the author has no relation to that service, does not represent it and receives no income from it. The plugin only reads public lists by the open profile ID, does not sign in to an account and does not store logins, passwords or tokens, so no payment or rights confirmation is required. The full agreement is in the [LICENSE](LICENSE) file.

## Support the author

Support is voluntary: the plugin is free, and without it nothing changes and nothing is switched off.

Two ways to support the author — scan the QR code with your phone camera or open the support page:

<p align="center">
  <a href="https://www.donationalerts.com/r/hanatos"><img src="https://files.donationalerts.com/uploads/qr/8814263/qr_dd68d9b9710c318188cf427215bebda4.png" alt="QR code for supporting the author" width="180"></a>
  <br>
  <a href="https://www.donationalerts.com/r/hanatos">https://www.donationalerts.com/r/hanatos</a>
</p>

The **"Buy me a coffee"** button is right in the plugin header — at the bottom right, next to the status line: it opens a window with a QR code and a link to the support page. There is a second **"Support the author"** item in **Settings → Kinopolka** — with the same QR code and link.

No mandatory payments, subscriptions or conditions: support changes nothing in the license and in the plugin's features.

## Version history

| Version | Date | Summary |
| --- | --- | --- |
| **1.0** | 2026-12-18 | Added a "Buy me a coffee" button in the screen header and a "Support the author" item in the settings — a QR code and a link to the support page — plus a donation banner in the README; the header now reads "BY HANATOS — PLUGIN VERSION 1.0", and the glow of the focused poster no longer overlaps the strip behind the section heading. |
| **0.9** | 2026-12-18 | Fixed the Rows layout not scrolling down to the "TV Series" section and clipping the focused poster; the vertical rhythm is aligned, the header now reads "BY HANATOS — 0.9" without Kinopoisk and Lampa mentions, and a "License and disclaimer" item plus the LICENSE file were added. |
| **0.8** | 2026-12-18 | Fixed the section heading vanishing in the Rows layout when you navigate back up; headings are slightly larger and sit further from the posters so a focused poster never touches them. |
| **0.7** | 2026-12-18 | The permanent install link now points to the GitHub release asset (`releases/latest/download/plugin.js`), so it always serves the newest release immediately — no CDN branch cache delay; the asset is attached automatically when a release is published. |
| **0.6** | 2026-12-18 | Fixed the last poster being clipped in the Rows layout, much larger **Movies** / **TV Series** headings that are never covered by a focused poster, header and headings now always stay on top, and a new **Poster overlays** switch in the settings to hide the rating, year, type, genres and folder chip. |
| **0.5** | 2026-12-18 | Release year moved onto the poster next to the KP rating (only the title stays under the poster, badges stay pinned, long titles no longer shift the layout), neutral demo data in all screenshots, new **Your data and privacy** section. |
| **0.4** | 2026-12-18 | New plugin icon from the original artwork (colored in the header, white in Lampa menu and settings), folder chip next to genres on posters, layout setting (Grid / Rows), header and screen background presets (transparent, semi-transparent, Black (OLED), three pictures), resource usage and platform notes. |
| **0.3** | 2026-12-18 | Cinema-themed background, compact hero with author, larger rating and Movie/Series badges, genre chips on posters, long-press native Action menu, responsive layout for Android TV and LG webOS, settings icon turns black when highlighted. |
| **0.2** | 2026-12-18 | Redesigned screen, separate Movies and TV Series sections in a five-poster grid, full-list batching, Russian/English UI with language setting, CORS proxy setting and Cloudflare Worker for webOS and browsers, bug fixes. |
| **0.1** | 2026-12-17 | Initial public release: public Kinopoisk lists in native Lampa horizontal rows, filter, auto-refresh, local cache, card/search opening, favorites action, CUB install. |

Full details: [CHANGELOG.md](CHANGELOG.md).

## Files

- [`plugin.js`](plugin.js) — the plugin (installable via CUB or directly in Lampa).
- [`LICENSE`](LICENSE) — license agreement and disclaimer (Russian and English).
- [`proxy/cloudflare-worker.js`](proxy/cloudflare-worker.js) — ready-to-deploy Cloudflare Worker for the CORS proxy.
- [`assets/cover.svg`](assets/cover.svg) — Russian cover image.
- [`assets/cover-en.svg`](assets/cover-en.svg) — English cover image.
- [`assets/icon.webp`](assets/icon.webp) · [`assets/icon-white.webp`](assets/icon-white.webp) — colored and white plugin icons.
- [`assets/backgrounds/`](assets/backgrounds/) — background pictures (Cinema hall, Neon reel, Film strip).
- [`docs/screenshots/`](docs/screenshots/) — English and Russian screenshots.
- [`CHANGELOG.md`](CHANGELOG.md) · [`CHANGELOG.ru.md`](CHANGELOG.ru.md) — version history (English / Russian).
- [`README.md`](README.md) · [`README.ru.md`](README.ru.md) — documentation (English / Russian).

---

<p align="center">
  Created by <a href="https://github.com/iHanatos">Hanatos</a> · <a href="https://github.com/iHanatos/kinopolka-lampa">github.com/iHanatos/kinopolka-lampa</a><br>
  Support the author: <a href="https://www.donationalerts.com/r/hanatos">donationalerts.com/r/hanatos</a> (voluntary)<br>
  <sub>Kinopolka is free to use, but the plugin code is copyrighted by its author — modifying it or releasing your own builds requires the author's permission (<a href="LICENSE">LICENSE</a>). The code is provided as is, without warranty: the plugin may contain inaccuracies and bugs, and Kinopoisk's unofficial API may change at any time. Kinopoisk is a trademark of its respective owner. Kinopolka is not affiliated with Kinopoisk or Lampa.</sub>
</p>
