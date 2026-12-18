# Changelog

All notable changes to **Kinopolka for Lampa** are documented in this file.
Russian version: [CHANGELOG.ru.md](CHANGELOG.ru.md) · Repository: [iHanatos/kinopolka-lampa](https://github.com/iHanatos/kinopolka-lampa)

## [1.0] — 2026-12-18

### Added

- **A "Buy me a coffee" button right in the screen header** (bottom right, next to the status line): it opens a window with a QR code and a link to the support page https://www.donationalerts.com/r/hanatos.
- **A "Support the author" item in "Settings → Kinopolka"** — the same QR code and link.
- **A donation banner with a QR code and a link in the README** (RU/EN) and in the repository description on GitHub. Support is voluntary: the plugin stays free and fully working without it.

### Fixed

- **The glow of the focused poster and the dark strip behind the section heading no longer overlap each other or the "Movies" / "TV Series" titles** — the scale of the focused card is reduced from 1.05 to 1.04, and the strip behind the heading is shorter at the bottom.

### Changed

- **The header now reads "BY HANATOS — PLUGIN VERSION 1.0"** (Russian: "АВТОР HANATOS — ВЕРСИЯ ПЛАГИНА 1.0") — the plugin version is signed right in the header.
- **The "About the plugin" and "License and disclaimer" texts in the settings are split into separate paragraphs**: first what is allowed, then a separate paragraph with what is not.
- **The gap from the section heading to the posters is a little larger now** (21 px instead of 16 px on 1080p), so a row does not stick to the title; in compact mode — 13 px instead of 8 px.

## [0.9] — 2026-12-18

### Fixed

- **Nothing scrolled down to the "TV Series" section in the Rows layout**: a row counted as visible as soon as only its top edge was on screen, so the posters stayed clipped below the bottom edge of the screen and the scroll never triggered. Switching to the next section now scrolls the whole section into view — the "TV Series" heading and the entire row of posters are visible at once. (The bug was most noticeable on LG webOS.)
- **The focused (enlarged) poster is no longer cut off by the bottom edge of the row window** — the row now has some extra height.

### Changed

- **The vertical rhythm is aligned**: the gap from the Kinopolka header to the section heading now equals the gap from the heading to the posters (16 px on 1080p, 8 px in compact mode) — in the Grid layout and in the Rows layout alike.
- **The header no longer mentions Kinopoisk and Lampa**: it now reads "BY HANATOS — 0.9" (Russian: "АВТОР HANATOS — 0.9"). The version in the header is updated together with the plugin.
- **The subtitle under the title no longer names Kinopoisk**: "Movies and TV series from public lists — ordered by date added".
- **A small margin is left at the bottom of the screen**, so the content does not butt right against the very edge of the TV.

### Added

- **A "License and disclaimer" item in "Settings → Kinopolka"** with the full text: the plugin is free, copying the code, modifying it and releasing your own builds without the author's written permission is not allowed, and copyright belongs to the author; the plugin is not affiliated with Kinopoisk, the author has no relation to that service and receives no income from it; the data comes from public Kinopoisk lists and requires no authorization.
- **A LICENSE file in the repository** — a license agreement in Russian and English.

## [0.8] — 2026-12-18

### Fixed

- **The section heading disappeared in the Rows layout**: scrolling down to *TV Series* and back up to *Movies* left the "Movies" title scrolled out of sight (the grid layout was not affected). The rows layout now keeps the heading of the section you are in on screen and brings it back when you return.

### Changed

- **Section headings are slightly larger and sit further from the posters** (2.15rem, 1.4rem on compact screens, with more space before the first row), so a focused poster never reaches the "Movies" / "TV Series" title.

## [0.7] — 2026-12-18

### Changed

- **The permanent install link is now the GitHub release asset:** `https://github.com/iHanatos/kinopolka-lampa/releases/latest/download/plugin.js`. It always serves the newest release immediately, without the branch-cache delay that jsDelivr applies to `@main` / `@latest` paths (those could keep an older copy for hours). The link address itself never changes between releases.
- A GitHub Action attaches `plugin.js` to every published release automatically, so the install link always matches the release notes.
- The plugin resolves its background pictures from the release tag when it is loaded from a release link.

## [0.6] — 2026-12-18

### Added

- **Poster overlays switch** in `Settings → Kinopolka`, right under the Kinopoisk profile field: keep the KP rating, the year, the Movie/Series badge, the genre chips and the Kinopoisk folder chip on the poster, or switch them off for clean covers.

### Fixed

- **The last poster of a row was clipped in the Rows layout** — the horizontal scroll limit was calculated from the padded width, so the row could be scrolled past the end and the final card was cut off.
- **A focused poster could cover the section heading or the header panel**: the header is now always painted above the content, the row no longer uses a negative top margin, and there is more clearance between the heading and the first row.

### Changed

- **Section headings are much bigger now**: *Movies* and *TV Series* are set in a large weight with a soft dark strip behind them, so the section is readable at a glance and never disappears under a poster.

## [0.5] — 2026-12-18

### Changed

- **Release year moved onto the poster** next to the KP rating badge; under the poster only the two-line title remains. Badges are pinned to the poster corners and the title keeps a fixed two-line height, so long titles no longer shift the layout.
- Screenshots and the demo profile `kino_demo` now use a neutral selection of popular titles instead of a real user list, so no personal lists are published in the repository.
- README (EN/RU) gained a **Your data and privacy** section: no profile is hardcoded, all settings and the cache stay in Lampa's local storage on the device, and the CORS proxy field is empty by default — `proxy/cloudflare-worker.js` is only the Worker source code, so every user deploys their own proxy and nobody's traffic passes through yours.
- A GitHub Action now clears the jsDelivr cache after every push (for the `@main`, `@latest` and default paths), and the documented install link uses the `@latest` alias, so one single link always serves the newest release instead of a stale copy for hours.

## [0.4] — 2026-12-18

### Added

- **New plugin icon from the original artwork:** the colored icon (background removed) is shown in the hero tile; a white silhouette version is used in the Lampa side menu and in Settings → Kinopolka, turning black on the highlighted row in the glass theme like native icons.
- **Layout setting** (`Settings → Kinopolka → Layout`): **Grid** — 5 posters per row with vertical scrolling (current behaviour) or **Rows** — separate horizontal Movies and TV Series rows with 5 visible posters, press right to scroll to the end of the list while further cards keep loading.
- **Header (banner) background setting:** Glass (default), Transparent, Semi-transparent, **Black (OLED)**, and three pictures — *Cinema hall*, *Neon reel*, *Film strip*.
- **Background behind posters setting:** Cinema scene (default), Transparent (Lampa background), Semi-transparent, **Black (OLED)**, and the same three pictures. Both backgrounds are configured independently.
- **Folder chip on posters:** the Kinopoisk list name (e.g. "Plan to watch") is now a chip with a small folder icon at the bottom of the poster, placed right after the genre chips and in the same iOS-style pill format; the year stays below the poster.
- **Resource usage and Platforms sections in the README** (English and Russian), including the measured plugin size, cache size per record, network/timer behaviour and notes on which Lampa platforms work directly and which need the CORS proxy.

### Changed

- Header and screen backgrounds are now switchable presets; background pictures are loaded from the plugin CDN only when selected.
- README screenshots updated (new icon, folder chips) and extended with Rows layout, Neon reel, Cinema hall and Black (OLED) examples.

## [0.3] — 2026-12-18

### Added

- **Cinema-themed background** behind the screen: projector beams, a film reel, a film strip with play frames and a faint `KINOPOLKA` wordmark — a self-contained inline SVG with a soft glow animation and no external assets.
- **New plugin icon** — a film reel with a play hub and a sparkle — used in the side menu, settings and the hero tile.
- **Author at the top of the plugin:** the hero eyebrow now reads `KINOPOISK × LAMPA · BY HANATOS` (RU: `АВТОР HANATOS`).
- **Hold OK on a poster** now opens the native Lampa **Action** menu straight away — Bookmarks, Liked, Watch later, Watch history, the **Status** section (Watching, Watched, Planned, Continuing, Dropped) and the checkmark on the current status; identical look and behaviour to native Lampa cards.
- **Larger card badges:** KP rating with a small `KP` label and a bold score, plus a type badge on every poster — **Movie** for films and **Series** for TV series — in the same style.
- **Genres on the poster:** up to two iOS-style rounded genre chips at the bottom of the poster; the year stays below the poster.

### Changed

- **Compact hero header:** about 116 px tall at 1080p and 76 px at 960×540 (previously ~150 px / ~230 px on Android TV) — smaller logo, title, stats and paddings, so posters and their titles fit above the fold.
- **Responsive layout for different screens:** the full layout is kept for LG webOS and 1080p/4K screens, while a compact layout kicks in for narrow CSS viewports (Android TV Lampa, ~960×540): the subtitle is hidden and typography, badges and spacing scale down.
- **Focus scrolling** now moves the grid only when the focused card is out of view: section headings stay visible and the initial view starts at the section heading instead of a centered first row; returning to the first row brings its heading back.

### Fixed

- Section headings and card titles hidden behind the header on Android TV and small viewports.
- Settings sidebar icon stayed white on the highlighted row in the Lampa glass theme — the icon is now black when highlighted and white otherwise, like native icons.
- TV series now show their release year under the poster: Kinopoisk returns `releaseYears` as a list of ranges, which the plugin previously read as a single object.

## [0.2] — 2026-12-18

This is the first release tracked in this changelog; version 0.1 was the initial public release.

### Added

- **Bilingual UI (Russian / English)** with the **Plugin language** setting (`Same as Lampa`, `Russian`, `English`). Switching applies instantly to the screen, the side-menu item, top-bar actions, settings and the card context action; genres are localized to English.
- **Separate Movies and TV Series sections**, each a grid of five posters per row with vertical scrolling through the whole list — no horizontal rows and no tiny 13+ column grid.
- **Full-list batching:** cards are rendered in batches (initial 20, then +25 while scrolling). Verified with a 293-item list: all 200 movies and 93 series are reachable by scrolling.
- **Card details:** KP rating badge, Series badge, poster, two-line title, year and up to two genres; focus/hover scale with an amber/violet ring.
- **CORS proxy setting** for LG webOS and browser clients — an endpoint URL or a generic proxy template containing `{url}` — plus a ready-to-deploy Cloudflare Worker in `proxy/cloudflare-worker.js` (no dependencies, free Cloudflare Workers plan is enough; adds Kinopoisk service headers, returns `Access-Control-Allow-Origin: *`, answers `OPTIONS` preflight, and forwards only to `graphql.kinopoisk.ru` or a compatible `?url=` target).
- **Error and empty states:** a compact red notice keeps cached cards visible with the stale "updated" time when a background refresh fails; empty states explain a missing profile, no selected lists, an empty filter result, loading or an error.
- **Documentation and screenshots:** English `README.md`, Russian `README.ru.md`, this changelog, `CHANGELOG.ru.md`, the English cover `assets/cover-en.svg`, and updated English and Russian screenshots.

### Changed

- **Complete screen redesign:** dark glass hero header with a gradient brand tile, title and subtitle, stat cards (visible card count with movie/series breakdown, current filter, profile handle), an "updated" status line with a dot, an animated refresh progress bar and a red error notice banner. Amber → violet accent palette; system font stack.
- **List order:** by date added on Kinopoisk (public profile GraphQL, `UPDATED_AT_DESC`); when several lists are selected they are merged in list order and then by Kinopoisk position.
- **Russian plural forms and date formatting** polished: "today, 01:48" / «сегодня, 01:48».

### Fixed

- Long list cut-off: the old horizontal row only exposed the first cards of a long list; the whole list is now reachable by scrolling.
- Compatibility with Lampa's `Element.prototype.append` override (children are now appended one by one).
- jQuery form-encoding of the GraphQL JSON body: non-Android clients now send the body as a JSON string, while the Android native bridge keeps the object.

## [0.1] — 2026-12-17

### Added

- Initial public release of Kinopolka for Lampa.
- Public Kinopoisk lists — **Plan to watch**, **Watched**, **Rated** — shown inside Lampa.
- Native Lampa horizontal rows for movies and series.
- Filter: All / Movies / TV Series.
- Auto-refresh every 1, 3, 6, 12 or 24 hours while Lampa is running.
- Local cache on the device.
- Public profile ID setting (the part after `/user/`).
- Opening the matching Lampa card or Lampa search, and the **Add to Lampa favorites** context action.
- Installation via CUB using the jsDelivr URL `https://cdn.jsdelivr.net/gh/iHanatos/kinopolka-lampa@main/plugin.js`.
