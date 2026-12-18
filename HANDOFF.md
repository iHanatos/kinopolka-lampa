# Передача работы: КиноПолка для Lampa (версия 0.4)

## Проект и публикация

- Репозиторий: https://github.com/iHanatos/kinopolka-lampa
- Ветка: `main`; текущая версия плагина: `0.4` (`PLUGIN_VERSION` в `plugin.js`), дата релиза 2026-12-18.
- Основная ссылка установки для CUB и прямой установки (как и раньше, автообновляемая):
  https://cdn.jsdelivr.net/gh/iHanatos/kinopolka-lampa@main/plugin.js
  Закреплённая за релизом (отдаётся сразу, минуя кэш ветки @main): https://cdn.jsdelivr.net/gh/iHanatos/kinopolka-lampa@v0.4/plugin.js
- Ветка @main на jsDelivr кэшируется (до 12 ч), поэтому сразу после push `@main/plugin.js` может ещё отдавать предыдущую версию; purge API имеет throttling (повторный purge доступен примерно через час). Для мгновенной проверки использовать `@<tag>/plugin.js`.
- История версий: `CHANGELOG.md` (EN) и `CHANGELOG.ru.md` (RU): `0.1` (2026-12-17), `0.2` (2026-12-18), `0.3` (2026-12-18), `0.4` (2026-12-18, текущий). Каждый выпуск сопровождается тегом и GitHub Release (`v0.1` … `v0.4`).
- Документация: `README.md` (EN, по умолчанию) и `README.ru.md` (RU) с кнопками переключения языка сверху; в README есть разделы «Потребление ресурсов» и «Платформы».

## Что делает плагин

- `plugin.js` — автономный клиентский плагин Lampa; собственный сервер не нужен.
- Читает публичные списки Kinopoisk через GraphQL (`UserReactionMoviesPage`), профиль задаётся ID/именем после `/user/`.
- Поддерживаемые списки: «Буду смотреть» (`PLANNED_TO_WATCH`), «Просмотрено» (`WATCHED`), «Оценено» (`VOTE`).
- Порядок — по дате добавления на Kinopoisk (`orderBy: UPDATED_AT_DESC`); при нескольких списках — сначала порядок списков, затем позиция в Kinopoisk.
- Кэш хранится в Lampa на устройстве (`kinopolka_public_cache_v1`); автообновление работает только пока запущена Lampa (1/3/6/12/24 ч).
- Двуязычный интерфейс (RU/EN): настройка «Язык плагина» — «Как в Lampa» / «Русский» / «English»; переключение мгновенно обновляет экран, меню, кнопки верхней панели, настройки и действие избранного; жанры переводятся на английский.
- Фильтр «Все / Фильмы / Сериалы» — кнопка-воронка в верхней панели.
- Карточки: увеличенный бейдж рейтинга КП, бейдж «Фильм»/«Сериал» того же размера, до 2 жанров округлыми плашками и плашка папки (иконка папки + название списка, например «Буду смотреть») правее жанров внизу постера, название в 2 строки и год под постером. OK — открыть точную карточку Lampa или поиск; удержание OK — штатное меню Lampa «Действие» (избранное + статусы); в меню карточки — «Добавить в избранное Lampa».
- Иконка: `ICON_COLOR` и `ICON_WHITE` — встроенные WebP data URI (128/112 px), подготовлены из исходного арта (фон удалён через `connector__matrix__remove_image_background`, белый силуэт — по яркости). `HERO_ICON` — цветная в шапке, `MENU_ICON`/`SETTINGS_ICON` — белый силуэт в меню и настройках (в стеклянной теме Lampa `filter: invert(1)` на выделенном пункте делает её чёрной). Файлы в репо: `assets/icon.webp`, `assets/icon-white.webp`.
- Настройки оформления: `kinopolka_layout` (`grid`/`rows`), `kinopolka_banner_bg` (`glass`/`transparent`/`semi`/`oled`/`img1..3`), `kinopolka_screen_bg` (`cinema`/`transparent`/`semi`/`oled`/`img1..3`). Классы `kinopolka-bg--*` на экране и `kinopolka-hero--*` на шапке; картинки — `assets/backgrounds/{cinema-hall,neon-reel,film-strip}.webp` (1920×1080, сгенерированы и сжаты), URL через `assetBase()` (от `document.currentScript.src` плагина, fallback — jsDelivr `@main`). Для локальных тестов ассеты копируются в `lampa-source/build/web/assets/backgrounds/`.
- Раскладка «Ряды» (`rows`): секция получает `.kinopolka-section--rows` и обёртку `.kinopolka-row__viewport` → `.kinopolka-section__grid` (flex-трек, `width:max-content`, карточки `calc((93.6vw - 4.4rem)/5)`, компактно `calc((95.6vw - 2.2rem)/5)`). `ensureRowVisible` двигает `transform: translate3d(offset,0,0)` по `card.offsetLeft + paddingLeft` вьюпорта (offsetParent карточки — трек из-за `will-change:transform`), подгрузка порций — по `hover:focus` как в сетке.

## Экран и раскладка (0.4)

- `Screen()` рисует киношный фон (inline SVG `buildBackdrop()`: лучи проектора, катушка, киноплёнка, надпись `KINOPOLKA`, без внешних файлов), компактную «шапку-hero» (бренд с автором в надзаголовке, статистика, статус, прогресс-бар, баннер ошибки) и контент на `Lampa.Scroll` (вертикальный скролл).
- Разделы «Фильмы» и «Сериалы» — CSS-сетка `repeat(5, minmax(0, 1fr))` (5 постеров в ряд), вертикальная прокрутка по всему списку.
- Карточки создаются порциями: `INITIAL_BATCH = 20`, далее `BATCH_SIZE = 25` при подходе фокуса/скролла (`LOAD_AHEAD = 10`); `Lampa.Controller.collectionAppend` добавляет их в навигацию. Проверено на демо-кэше из 293 записей (200 фильмов + 93 сериала): доступны все.
- Навигация: собственный контроллер `content` (`Lampa.Controller.add('content', contentController)`) — left/right/up/down/back; `ensureCardVisible(card)` прокручивает сетку только когда карточка не помещается в экран (заголовки разделов не прячутся под шапкой; при возврате к первому ряду заголовок раздела снова виден). Возврат из карточки сохраняет фокус и позицию.
- **Адаптивность:** полноразмерная раскладка для 1080p/4K (LG webOS, браузер) и компактная для `(max-width:1180px), (max-height:700px)` — Android TV Lampa работает в CSS-вьюпорте ~960×540: там шапка ~76 px, подзаголовок скрыт, шрифты/бейджи/отступы меньше. Шапка на 1080p ~116 px (было ~150 px).
- **Иконка:** цветной и белый WebP (data URI) из исходного арта; в шапке — `HERO_ICON`, в меню — `MENU_ICON` (прямой `<img>` в `.menu__ico`, нативная CSS Lampa инвертирует его при фокусе), в настройках — `SETTINGS_ICON` (`.settings-folder__icon > *` 2em; в glass-теме `filter: invert(1)` на выделенном пункте даёт чёрную иконку).
- **Фоны-картинки:** для вариантов `img1..3` CSS использует `var(--kp-screen-img)` на `.kinopolka-screen` и `var(--kp-banner-img)` на `.kinopolka-hero`; значения задаёт `applyAppearance()` из `assetBase() + BG_IMAGES[...]`. В режимах `transparent/semi/oled` inline-SVG `buildBackdrop()` скрывается, `:before`/`:after` отключаются/меняются.
- **Удержание OK:** на карточке `hover:long` → `showFavoritePicker(item)` → поиск карточки в каталоге Lampa → `Lampa.Select.show` со списком как в нативном `card.js` (чекбоксы «Закладки/Нравится/Позже/История просмотров», разделитель «Статус», статусы с `picked`-галочкой); названия берутся из `Lampa.Lang.translate` (`lampaFirst`).
- Вся вёрстка на rem/px без `aspect-ratio`, flex-gap и `inset`, чтобы работало и на старых Chromium webOS (5+).

## Важные технические детали и исправленные баги

- **Lampa переопределяет `Element.prototype.append`** (принимает только один аргумент). В плагине дочерние узлы добавляются через `appendChild` по одному — не использовать `append(a, b, c)` на DOM-элементах.
- **Год сериалов:** Kinopoisk отдаёт `releaseYears` списком диапазонов `[{start,end}]`, а не объектом — `mapItem` берёт `releaseYears[0].start`; у фильмов `productionYear`.
- **Тело GraphQL-запроса:** на Android (`Lampa.Reguest.native` → нативный мост) передаётся объект; на остальных платформах Lampa использует jQuery, который форму-кодирует объект, поэтому для браузера/ webOS тело передаётся строкой `JSON.stringify(body)`. Ошибка «invalid request body» из-за этого устранена.
- **Lampa Data-URI / меню:** `registerMenu()` использует `Lampa.Menu.addButton` (при наличии) и обновляет текст пункта при смене языка.
- **Фокус и клавиатура:** `contentController.left` уходит в меню, `up` — в шапку, `down`/`right` — по сетке; `ensureFocusedLoad()` догружает порцию перед переходом.
- **Кэш при ошибке обновления:** если фоновое обновление не удалось, но кэш есть — карточки остаются, показывается баннер ошибки и время последнего успешного обновления. Пустые состояния показывают подсказки (профиль, списки, загрузка, ошибка).

## LG webOS и браузеры (CORS)

- `https://graphql.kinopoisk.ru/graphql/` отдаёт CORS-заголовки только для `https://www.kinopoisk.ru`; из браузера/webOS прямой запрос блокируется (preflight `OPTIONS` → 403). Публичные бесплатные CORS-прокси ненадёжны (проверено — большинство не работает).
- Решение: настройка `kinopolka_proxy` («CORS-прокси для webOS и браузера») + готовый Cloudflare Worker `proxy/cloudflare-worker.js` (бесплатный тариф; пересылает POST на `graphql.kinopoisk.ru`, добавляет `service-id`/`source-id`/`x-preferred-language`, возвращает `Access-Control-Allow-Origin: *`, отвечает на `OPTIONS`).
- Форматы настройки:
  - адрес эндпоинта (например `https://kinopolka-proxy.NAME.workers.dev`) — плагин шлёт POST с `Content-Type: application/json`, Worker сам добавляет заголовки Kinopoisk;
  - шаблон с `{url}` (например `https://proxy.example/?url={url}`) — плагин подставляет `encodeURIComponent(API_URL)` и отправляет заголовки Kinopoisk (подходит для универсальных CORS-прокси, проксирующих заголовки).
- Ошибки: `error_cors` (прямой запрос заблокирован, подсказка про настройку и README), `error_proxy` (не удалось достучаться до прокси).
- Реальный запрос через локальный прокси-сервер с той же логикой, что и Worker, проверен в браузерной Lampa: 293 записи загружены, прогресс отображается. Сам Worker проверен отдельно (Node-импорт обработчика): OPTIONS 204, POST 200 с данными Kinopoisk.

## Проверки

- `node --check plugin.js` и `node --check proxy/cloudflare-worker.js` (как .mjs) — успешно.
- Локальная Lampa (`http://localhost:3000`, dev-сборка в `%TEMP%\lampa-source`) + Playwright (Chrome) + демо-кэш `kino_demo` (293 записи):
  - сетка 5 колонок, все 200 фильмов и 93 сериала доступны прокруткой вниз, переход из раздела фильмов в раздел сериалов;
  - фильтр «Все / Фильмы / Сериалы», выбор списков (чекбоксы), обновление через локальный прокси, ошибки CORS/прокси, пустые состояния;
  - смена языка через настройки (RU→EN) на лету; открытие карточки и возврат с сохранением фокуса/скролла;
  - настройки 0.4 через реальный UI: раскладка «Ряды» (видно 5 карточек, листание вправо, подгрузка 25→75 карточек), фоны шапки/экрана (все 7+7 вариантов, классы и фоновые картинки применяются), плашка папки на постере;
  - белая иконка: меню — `img` инвертируется нативной CSS Lampa при фокусе; настройки — `filter: invert(1)` на `.settings-folder__icon` в `body.glass--style` даёт чёрную иконку на белой плашке;
  - проверка на 1600×900, 1920×1080, 1280×720 и 960×540 (эмуляция Android TV): шапка не перекрывает заголовки разделов, карточка с названием целиком помещается по высоте;
  - удержание OK: `hover:long` → меню «Действие» (Закладки/Нравится/Позже/История просмотров, «Статус», 5 статусов), чекбокс и статус меняют `Lampa.Favorite`, контроллер возвращается в `content`;
  - иконка в настройках в `body.glass--style` + фокус: белый PNG/WebP в `<img>` + `filter: invert(1)` → чёрная иконка; вне фокуса — белая;
  - скриншоты 1600×900 (RU и EN) в `docs/screenshots/*.jpg` (JPG q86 ~200–280 КБ, сняты с отключённым ambient-фоном Lampa для стабильности).
- Реальные Kinopoisk-запросы проверены через Node (профиль `hanatos`, `UPDATED_AT_DESC`, лимит 20 — максимум, который отдаёт API).

## Что проверить дальше

1. Установить обновление по CUB-ссылке на Android TV и на LG webOS (G5 OLED): проверить реальный публичный профиль, пульт, фильтр, избранное, автообновление; на webOS — с развёрнутым Cloudflare Worker.
2. Если Kinopoisk изменит GraphQL/формат — смотреть `WEBSITE_QUERY`, `requestPage`, `parseResponse`, `mapItem`.
3. При выпуске новой версии: поднять `PLUGIN_VERSION`, дополнить `CHANGELOG.md`/`CHANGELOG.ru.md`, обновить скриншоты при изменении UI, `node --check plugin.js`, коммит, push в `main`, очистить jsDelivr (`https://purge.jsdelivr.net/gh/iHanatos/kinopolka-lampa@main/plugin.js`), проверить содержимое и новые файлы (`assets/backgrounds/*.webp`), создать тег и GitHub Release. У `@main` на jsDelivr иногда остаётся старый edge-кэш: помогает повторный purge и проверка через `fastly.jsdelivr.net`.
