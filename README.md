<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/language-English-6D4AFF?style=for-the-badge&labelColor=211F36" alt="English (current)"></a>
  <a href="README.ru.md"><img src="https://img.shields.io/badge/language-%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-6B7280?style=for-the-badge&labelColor=211F36" alt="Русский"></a>
  <img src="https://img.shields.io/badge/version-0.3-F48C68?style=for-the-badge&labelColor=211F36" alt="Version 0.3">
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
  <strong>Author: Hanatos</strong> · <strong>Version 0.3</strong> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://github.com/iHanatos/kinopolka-lampa">GitHub</a>
</p>

## Screenshots

In **All** mode, Movies and TV Series are shown in separate sections. Each section is a grid of five posters per row that scrolls down through the entire list; every poster carries a KP rating badge, a Movie/Series badge and iOS-style genre chips. The filter in the top bar narrows the screen to movies, TV series, or both.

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

*Settings: profile, plugin language, CORS proxy, auto-refresh, lists, refresh now and about.*

## Installation via CUB

In CUB open **My plugins → Add a new plugin** and fill in:

| Field | Value |
| --- | --- |
| Name | `Kinopolka` |
| URL | `https://cdn.jsdelivr.net/gh/iHanatos/kinopolka-lampa@main/plugin.js` |
| Profile | `Common` (all profiles) or the Lampa profile you use |

Save the plugin. On Android TV, sign in to the same CUB account (**Settings → Sync**), then open **Settings → Extensions → Installed from CUB**, enable **Kinopolka** and restart Lampa.

**Without a CUB profile:** in Lampa open **Settings → Extensions → Add plugin**, paste the same URL and confirm. Enable the plugin if it is not enabled yet and restart Lampa.

## Usage

1. In Lampa open **Settings → Kinopolka**.
2. Set the Kinopoisk profile ID — only the part after `/user/` in the profile URL, for example `kino_demo`. The profile must be public.
3. Choose the Kinopoisk lists to show and the auto-refresh interval. Lists can also be changed from the Kinopolka top bar with the choose-lists button.
4. Open **Kinopolka** in the side menu. The top bar has three actions: **Refresh** (leftmost), **Filter** (All / Movies / TV Series) and **Choose lists** (checkbox picker with cached item counts).
5. In **All** mode, Movies and TV Series are separate sections, each a grid of five posters per row. Scroll down to reach the whole list: cards are rendered in batches (first 20, then +25 while scrolling), so even long lists stay smooth.
6. Press OK on a poster to open the matching card in the Lampa catalog. If there is no exact match, Lampa search opens for the title. In the card context menu choose **Add to Lampa favorites** and the category you need.
7. Hold OK on a poster to open the native Lampa **Action** menu straight away: Bookmarks, Liked, Watch later, Watch history, and the Status section (Watching, Watched, Planned, Continuing, Dropped).

## Features

- **Lists:** Plan to watch, Watched, Rated — public Kinopoisk lists of one public profile.
- **Filter:** All / Movies / TV Series in the top bar.
- **Layout:** separate Movies and TV Series sections, each a five-poster grid with vertical scrolling through the full list; cards are rendered in batches (20 at first, +25 while scrolling) for smooth navigation.
- **Design:** compact hero header with the author, cinema-themed background (projector beams, film reel, film strip, faint KINOPOLKA wordmark), custom film-reel icon.
- **Adaptive layout:** full-size layout for LG webOS and 1080p/4K screens, plus a compact layout for Android TV and narrow CSS viewports (~960×540) — the header stays compact and section headings are never hidden under it.
- **Order:** by date added on Kinopoisk (public profile GraphQL, `UPDATED_AT_DESC`); several selected lists are merged in list order, then by Kinopoisk position.
- **Capacity:** up to 5000 items per profile and selected list set.
- **Auto-refresh:** every 1, 3, 6, 12 or 24 hours while Lampa is running.
- **Local cache:** stored on the device; items removed on Kinopoisk disappear after the next successful refresh; cached lists stay available offline.
- **Cards:** larger KP rating badge, Movie or Series badge in the same style, up to two iOS-style genre chips on the poster, two-line title and year below; focus/hover scale with an amber/violet ring.
- **Opening & actions:** OK opens the exact Lampa card or Lampa search; hold OK opens the native Lampa **Action** menu with favorite categories and status marks; the context action **Add to Lampa favorites** is also available from the card menu.
- **Read-only:** the plugin never modifies Kinopoisk and never removes items from its lists.
- **Error handling:** if a background refresh fails while cache exists, cached cards stay visible with a compact red notice and the last successful update time; empty states explain whether the profile, lists, loading or an error is the reason.
- **Settings:** profile, plugin language, CORS proxy, auto-refresh interval, list selection, refresh now and about.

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

## Version history

| Version | Date | Summary |
| --- | --- | --- |
| **0.3** | 2026-12-18 | Cinema-themed background, new film-reel icon, compact hero with author, larger rating and Movie/Series badges, genre chips on posters, long-press native Action menu, responsive layout for Android TV and LG webOS, settings icon turns black when highlighted. |
| **0.2** | 2026-12-18 | Redesigned screen, separate Movies and TV Series sections in a five-poster grid, full-list batching, Russian/English UI with language setting, CORS proxy setting and Cloudflare Worker for webOS and browsers, bug fixes. |
| **0.1** | 2026-12-17 | Initial public release: public Kinopoisk lists in native Lampa horizontal rows, filter, auto-refresh, local cache, card/search opening, favorites action, CUB install. |

Full details: [CHANGELOG.md](CHANGELOG.md).

## Files

- [`plugin.js`](plugin.js) — the plugin (installable via CUB or directly in Lampa).
- [`proxy/cloudflare-worker.js`](proxy/cloudflare-worker.js) — ready-to-deploy Cloudflare Worker for the CORS proxy.
- [`assets/cover.svg`](assets/cover.svg) — Russian cover image.
- [`assets/cover-en.svg`](assets/cover-en.svg) — English cover image.
- [`docs/screenshots/`](docs/screenshots/) — English and Russian screenshots.
- [`CHANGELOG.md`](CHANGELOG.md) · [`CHANGELOG.ru.md`](CHANGELOG.ru.md) — version history (English / Russian).
- [`README.md`](README.md) · [`README.ru.md`](README.ru.md) — documentation (English / Russian).

---

<p align="center">
  Created by <a href="https://github.com/iHanatos">Hanatos</a> · <a href="https://github.com/iHanatos/kinopolka-lampa">github.com/iHanatos/kinopolka-lampa</a><br>
  <sub>Kinopoisk is a trademark of its respective owner. Kinopolka is not affiliated with Kinopoisk or Lampa.</sub>
</p>
