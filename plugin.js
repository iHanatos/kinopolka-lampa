(function () {
  'use strict';

  if (window.kinopolka_plugin_loaded) return;
  window.kinopolka_plugin_loaded = true;

  const PLUGIN_ID = 'kinopolka';
  const API_URL = 'https://graphql.kinopoisk.ru/graphql/';
  const QUERY_NAME = 'UserReactionMoviesPage';
  // Kinopoisk public-profile website operation; keep the document unchanged.
  const WEBSITE_QUERY = "query UserReactionMoviesPage($isAuthorized: Boolean!, $socialAlias: String!, $includeTypes: [ReactionType!]!, $limit: Int!, $offset: Int!, $orderBy: MovieReactionsOrderBy, $supportedFilterTypes: [FilterType]!, $filters: FilterValuesInput, $singleSelectFiltersLimit: Int!, $singleSelectFiltersOffset: Int!) {\n  userProfileBySocialAlias(socialAlias: { socialAlias: $socialAlias }) {\n    ...SocialUserProfileId\n    userData {\n      movieReactions(\n        limit: $limit\n        offset: $offset\n        orderBy: $orderBy\n        includeTypes: $includeTypes\n        supportedFilterTypes: $supportedFilterTypes\n        filters: $filters\n      ) {\n        ...UserReactionMoviesAvailableFilters\n        items {\n          ...UserReaction\n          __typename\n        }\n        total\n        limit\n        offset\n        __typename\n      }\n      __typename\n    }\n    __typename\n  }\n}\n\nfragment UserReactionToggleFilter on BooleanFilter {\n  id\n  enabled\n  name {\n    russian\n    __typename\n  }\n  __typename\n}\n\nfragment UserReactionSingleSelectFilters on SingleSelectFilter {\n  id\n  name {\n    russian\n    __typename\n  }\n  hint {\n    russian\n    __typename\n  }\n  values(offset: $singleSelectFiltersOffset, limit: $singleSelectFiltersLimit) {\n    items {\n      name {\n        russian\n        __typename\n      }\n      selectable\n      value\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment KpRatingValue on RatingValue {\n  value\n  isActive\n  count\n  __typename\n}\n\nfragment MovieForPoster on Movie {\n  id\n  title {\n    russian\n    original\n    __typename\n  }\n  poster {\n    avatarsUrl\n    __typename\n  }\n  genres {\n    id\n    name\n    __typename\n  }\n  rating {\n    kinopoisk {\n      ...KpRatingValue\n      __typename\n    }\n    __typename\n  }\n  userData @include(if: $isAuthorized) {\n    watchStatuses {\n      watched {\n        value\n        __typename\n      }\n      __typename\n    }\n    __typename\n  }\n  viewOption {\n    buttonText\n    isAvailableOnline: isWatchable(filter: { anyDevice: false, anyRegion: false })\n    purchasabilityStatus\n    contentPackageToBuy {\n      billingFeatureName\n      __typename\n    }\n    subscriptionBadge {\n      image {\n        avatarsUrl\n        __typename\n      }\n      __typename\n    }\n    type\n    posterWithRightholderLogo\n    __typename\n  }\n  ... on Film {\n    productionYear\n    __typename\n  }\n  ... on Video {\n    productionYear\n    __typename\n  }\n  ... on TvSeries {\n    releaseYears {\n      start\n      end\n      __typename\n    }\n    __typename\n  }\n  ... on TvShow {\n    releaseYears {\n      start\n      end\n      __typename\n    }\n    __typename\n  }\n  ... on MiniSeries {\n    releaseYears {\n      start\n      end\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment SocialUserProfileId on UserProfileInterface {\n  id {\n    kpId\n    ottId\n    puid\n    __typename\n  }\n  __typename\n}\n\nfragment UserReactionMoviesAvailableFilters on PagingList_UserMovieReactions {\n  availableFilters {\n    ... on BooleanFilter {\n      ...UserReactionToggleFilter\n      __typename\n    }\n    ... on SingleSelectFilter {\n      ...UserReactionSingleSelectFilters\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment UserReaction on UserMovieReactions {\n  movie {\n    ...MovieForPoster\n    contentId\n    __typename\n  }\n  reactions(includeTypes: $includeTypes) {\n    __typename\n    ... on Watched {\n      watched\n      __typename\n    }\n    ... on Vote {\n      value\n      __typename\n    }\n    ... on PlannedToWatch {\n      plannedToWatch\n      __typename\n    }\n  }\n  __typename\n}";
  const DEFAULT_PROFILE = 'hanatos';
  const CACHE_KEY = 'kinopolka_public_cache_v1';
  const SELECTED_KEY = 'kinopolka_selected_folders';
  const PAGE_SIZE = 20;
  const MAX_ITEMS = 5000;
  const ICON = '<svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#FFD18A"><rect x="9" y="6" width="26" height="32" rx="5" stroke-width="2.2"/><path d="M15 6v6m7-6v6m7-6v6M15 20h14M15 26h14M15 32h8" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const FOLDERS = [
    { id: 'planned', title: 'Буду смотреть', includeTypes: ['PLANNED_TO_WATCH'] },
    { id: 'watched', title: 'Просмотрено', includeTypes: ['WATCHED'] },
    { id: 'rated', title: 'Оценено', includeTypes: ['VOTE'] }
  ];

  let autoTimer = null;
  let refreshPromise = null;
  let retryAfter = 0;
  let lastError = '';
  let progressText = '';

  function isAndroid() {
    return !!(Lampa.Platform && Lampa.Platform.is('android') && Lampa.Reguest);
  }

  function readSelected() {
    let value;
    try { value = Lampa.Storage.get(SELECTED_KEY); } catch {}
    if (typeof value === 'string') {
      try { value = JSON.parse(value); } catch { value = null; }
    }
    if (!Array.isArray(value)) return ['planned'];
    return [...new Set(value.filter((id) => FOLDERS.some((folder) => folder.id === id)))];
  }

  function saveSelected(value) {
    const ids = [...new Set(value.filter((id) => FOLDERS.some((folder) => folder.id === id)))];
    Lampa.Storage.set(SELECTED_KEY, ids);
    return ids;
  }

  function getProfileAlias() {
    const value = String(Lampa.Storage.field('kinopolka_profile') || DEFAULT_PROFILE).trim();
    const match = value.match(/(?:^|\/)user\/([^/?#]+)/i);
    let alias = match ? match[1] : value.replace(/^@/, '');
    try { alias = decodeURIComponent(alias).trim(); } catch {}
    if (!/^[a-z0-9][a-z0-9._-]{0,63}$/i.test(alias)) {
      throw new Error('Укажите ID или имя публичного профиля Kinopoisk, например hanatos.');
    }
    return alias;
  }

  function emptyFilters() {
    return {
      booleanFilterValues: [],
      intRangeFilterValues: [],
      multiSelectFilterValues: [],
      realRangeFilterValues: [],
      singleSelectFilterValues: []
    };
  }

  function parseResponse(data) {
    let json = data;
    if (typeof json === 'string') {
      try { json = JSON.parse(json); }
      catch { throw new Error('Kinopoisk вернул нечитаемый ответ.'); }
    }
    if (Array.isArray(json && json.errors) && json.errors.length) {
      const message = json.errors.map((error) => String(error && error.message || '')).join(' ');
      if (/private|access denied|forbidden|not found|profile/i.test(message)) {
        throw new Error('Профиль Kinopoisk закрыт или недоступен. Откройте его для всех и повторите обновление.');
      }
      throw new Error('Kinopoisk изменил формат списка. Попробуйте позже.');
    }
    const result = json && json.data && json.data.userProfileBySocialAlias && json.data.userProfileBySocialAlias.userData && json.data.userProfileBySocialAlias.userData.movieReactions;
    if (!result || !Array.isArray(result.items)) {
      throw new Error('Профиль не найден или список недоступен без входа. Проверьте публичность профиля.');
    }
    return result;
  }

  function requestPage(variables) {
    return new Promise((resolve, reject) => {
      const request = new Lampa.Reguest();
      request.timeout(45000);
      request.native(
        API_URL,
        (data) => {
          try { resolve(parseResponse(data)); }
          catch (error) { reject(error); }
        },
        (error) => {
          const status = Number(error && error.status || 0);
          if (status === 429) reject(new Error('Kinopoisk временно ограничил запросы. Повторите позже.'));
          else reject(new Error('Не удалось подключиться к Kinopoisk. Проверьте интернет и публичность профиля.'));
        },
        {
          operationName: QUERY_NAME,
          query: WEBSITE_QUERY,
          variables
        },
        {
          method: 'POST',
          type: 'POST',
          timeout: 45000,
          headers: {
            'Content-Type': 'application/json',
            'service-id': '25',
            'source-id': '1',
            'Origin': 'https://www.kinopoisk.ru',
            'Referer': 'https://www.kinopoisk.ru/',
            'x-preferred-language': 'ru'
          }
        }
      );
    });
  }

  function mapItem(item, folderId) {
    const movie = item && item.movie;
    if (!movie || !movie.id) return null;
    const series = /Series|Show/i.test(movie.__typename || '');
    const year = movie.productionYear || (movie.releaseYears && movie.releaseYears.start) || '';
    return {
      id: String(movie.id),
      title: (movie.title && (movie.title.russian || movie.title.original)) || 'Без названия',
      originalTitle: (movie.title && movie.title.original) || '',
      year: year ? String(year) : '',
      mediaType: series ? 'tv' : 'movie',
      poster: (movie.poster && movie.poster.avatarsUrl) || '',
      folder: folderId
    };
  }

  async function fetchFolder(alias, folder, onPage) {
    const variables = {
      isAuthorized: false,
      socialAlias: alias,
      includeTypes: folder.includeTypes,
      limit: PAGE_SIZE,
      offset: 0,
      orderBy: 'UPDATED_AT_DESC',
      supportedFilterTypes: ['BOOLEAN', 'SINGLE_SELECT'],
      filters: emptyFilters(),
      // The plugin doesn't use available filter values; don't download them for every page.
      singleSelectFiltersLimit: 0,
      singleSelectFiltersOffset: 0
    };
    const records = [];
    const seen = new Set();
    let total = null;
    let offset = 0;

    while (offset < MAX_ITEMS) {
      variables.offset = offset;
      const response = await requestPage(variables);
      if (total === null) total = Number(response.total) || 0;
      else if (Number(response.total) !== total) throw new Error('Список изменился во время загрузки. Повторите обновление.');

      for (const row of response.items) {
        const item = mapItem(row, folder.id);
        if (!item || seen.has(item.id)) continue;
        seen.add(item.id);
        records.push(item);
      }

      const pageLimit = Number(response.limit) || PAGE_SIZE;
      offset += pageLimit;
      if (onPage) onPage(Math.min(offset, total), total);
      if (offset >= total || response.items.length === 0) break;
      if (offset >= MAX_ITEMS && offset < total) throw new Error('Список больше 5000 записей; остановил загрузку, чтобы не перегружать Lampa.');
      await new Promise((resolve) => setTimeout(resolve, 300));
    }

    if (records.length < total && total <= MAX_ITEMS) throw new Error('Kinopoisk вернул неполный список. Попробуйте ещё раз.');
    return { items: records, total: total || records.length };
  }

  function blankCache(alias) {
    return { profile: alias, folders: {} };
  }

  function readCache(alias) {
    let value;
    try { value = Lampa.Storage.get(CACHE_KEY); } catch {}
    if (typeof value === 'string') {
      try { value = JSON.parse(value); } catch { value = null; }
    }
    if (!value || value.profile !== alias || !value.folders || typeof value.folders !== 'object') return blankCache(alias);
    return value;
  }

  function writeCache(value) {
    Lampa.Storage.set(CACHE_KEY, value);
  }

  function getRefreshHours() {
    const hours = Number(Lampa.Storage.field('kinopolka_refresh_hours') || 6);
    return Number.isFinite(hours) ? Math.min(24, Math.max(1, hours)) : 6;
  }

  function cacheIsStale(alias) {
    const cache = readCache(alias);
    const age = getRefreshHours() * 60 * 60 * 1000;
    return readSelected().some((id) => !cache.folders[id] || !cache.folders[id].updatedAt || Date.now() - cache.folders[id].updatedAt >= age);
  }

  async function refreshLists() {
    if (refreshPromise) return refreshPromise;
    if (!isAndroid()) throw new Error('Чтение без сервера поддерживается в Android-версии Lampa.');

    const alias = getProfileAlias();
    const selected = readSelected();
    if (!selected.length) throw new Error('Сначала выберите хотя бы один список.');

    refreshPromise = (async () => {
      const cache = readCache(alias);
      let success = 0;
      const errors = [];
      for (const id of selected) {
        const folder = FOLDERS.find((item) => item.id === id);
        if (!folder) continue;
        progressText = 'Загружаю «' + folder.title + '»…';
        try {
          const result = await fetchFolder(alias, folder, (done, total) => {
            progressText = '«' + folder.title + '»: ' + done + ' из ' + total;
          });
          cache.folders[id] = {
            title: folder.title,
            items: result.items,
            total: result.total,
            updatedAt: Date.now()
          };
          writeCache(cache);
          success += 1;
        } catch (error) {
          errors.push(error);
        }
      }
      if (!success && errors.length) throw errors[0];
      lastError = errors.length ? errors[0].message : '';
      retryAfter = errors.length ? Date.now() + 15 * 60 * 1000 : 0;
      progressText = errors.length ? 'Часть списков не обновилась.' : 'Списки Kinopoisk обновлены.';
      return cache;
    })().catch((error) => {
      lastError = error.message || 'Не удалось обновить список.';
      retryAfter = Date.now() + 15 * 60 * 1000;
      progressText = lastError;
      throw error;
    }).finally(() => {
      refreshPromise = null;
    });

    return refreshPromise;
  }

  function refreshIfStale(force) {
    if (!isAndroid()) return;
    if (force) retryAfter = 0;
    else if (Date.now() < retryAfter) return;
    let alias;
    try { alias = getProfileAlias(); }
    catch (error) { lastError = error.message; return; }
    if (force || cacheIsStale(alias)) refreshLists().catch(() => {});
  }

  function scheduleAutoRefresh() {
    if (autoTimer) clearInterval(autoTimer);
    refreshIfStale(false);
    autoTimer = setInterval(() => refreshIfStale(false), 60000);
  }

  function showFolderPicker(onClose) {
    const alias = (() => { try { return getProfileAlias(); } catch { return ''; } })();
    const cache = alias ? readCache(alias) : blankCache('');
    let items = [];
    items = FOLDERS.map((folder) => ({
      id: folder.id,
      title: folder.title,
      subtitle: ((cache.folders[folder.id] && cache.folders[folder.id].total) || 0) + ' записей в кэше',
      checkbox: true,
      checked: readSelected().includes(folder.id),
      onCheck: () => {
        const ids = items.filter((item) => item.checked).map((item) => item.id);
        saveSelected(ids);
        if (ids.length) refreshIfStale(false);
        if (onClose) onClose(ids);
      }
    }));
    Lampa.Select.show({
      title: 'Списки Kinopoisk',
      items,
      nohide: true,
      onBack: () => { if (onClose) onClose(readSelected()); }
    });
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }

  function posterUrl(value) {
    const url = String(value || '').trim();
    if (!/^https:\/\//i.test(url)) return '';
    return url.replace(/\{size\}/g, '400x600');
  }

  function normalize(value) {
    return String(value || '').toLocaleLowerCase('ru-RU').replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/gi, ' ').trim();
  }

  function cardYear(card, type) {
    const date = String(type === 'tv' ? card.first_air_date || '' : card.release_date || '');
    const match = date.match(/^(\d{4})/);
    return match ? match[1] : '';
  }

  function matchScore(card, item, type) {
    const title = normalize(item.title);
    const original = normalize(item.originalTitle);
    const names = [card.title, card.name, card.original_title, card.original_name].map(normalize).filter(Boolean);
    let score = type === item.mediaType ? 14 : -18;
    if (names.some((name) => name === title || (original && name === original))) score += 60;
    else if (names.some((name) => name.includes(title) || title.includes(name))) score += 24;
    const year = String(item.year || '');
    const foundYear = cardYear(card, type);
    if (year && year === foundYear) score += 22;
    else if (year && foundYear && Math.abs(Number(year) - Number(foundYear)) <= 1) score += 8;
    else if (year && foundYear) score -= 15;
    return score;
  }

  function openFullCard(item) {
    Lampa.Noty.show('Ищу карточку в каталоге Lampa…');
    try {
      Lampa.Api.search({ query: encodeURIComponent(item.title) }, (result) => {
        const candidates = [];
        ['movie', 'tv'].forEach((type) => {
          const list = result && result[type] && Array.isArray(result[type].results) ? result[type].results : [];
          list.forEach((card) => candidates.push({ card, type, score: matchScore(card, item, type) }));
        });
        candidates.sort((a, b) => b.score - a.score);
        const match = candidates[0];
        if (!match || match.score < 20) {
          Lampa.Noty.show('Не нашёл совпадение в каталоге Lampa для «' + item.title + '».');
          return;
        }
        const card = Object.assign({}, match.card, { source: 'tmdb' });
        Lampa.Activity.push({
          url: '',
          title: card.title || card.name || item.title,
          component: 'full',
          card,
          id: card.id,
          method: match.type,
          source: 'tmdb'
        });
      });
    } catch {
      Lampa.Noty.show('Не удалось открыть карточку. Проверьте поиск Lampa.');
    }
  }

  function addStyles() {
    if (document.getElementById('kinopolka-styles')) return;
    const style = document.createElement('style');
    style.id = 'kinopolka-styles';
    style.textContent = `
      .kinopolka-menu__icon svg{stroke:#FFD18A}
      .menu__item.focus .kinopolka-menu__icon svg,.menu__item:hover .kinopolka-menu__icon svg{stroke:#382B68}
      .kinopolka-screen{height:100%;min-height:100%;overflow:auto;padding:2.1rem 4.2vw 3rem;color:var(--text-color,#fff);background:radial-gradient(ellipse at 86% 0,rgba(97,74,185,.18),transparent 36%)}
      .kinopolka__head{display:flex;align-items:flex-end;justify-content:space-between;gap:1.5rem;margin:0 0 1.65rem}
      .kinopolka__eyebrow{font-size:.77rem;letter-spacing:.14em;text-transform:uppercase;color:#b5aaff;font-weight:700;margin-bottom:.3rem}
      .kinopolka__title{font-size:2rem;line-height:1.1;margin:0;font-weight:700;letter-spacing:-.03em}
      .kinopolka__subtitle{font-size:.95rem;color:rgba(255,255,255,.62);margin:.55rem 0 0}
      .kinopolka__actions{display:flex;gap:.55rem;flex-wrap:wrap;justify-content:flex-end}
      .kinopolka__action{appearance:none;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.055);color:#fff;border-radius:999px;padding:.62rem 1rem;font:600 .85rem/1.2 system-ui,sans-serif;cursor:pointer;transition:background .18s,border-color .18s,transform .18s}
      .kinopolka__action:hover,.kinopolka__action.focus{background:rgba(126,107,255,.24);border-color:rgba(167,152,255,.72);transform:translateY(-1px)}
      .kinopolka__action--accent{background:linear-gradient(130deg,#806aff,#5d4ce0);border-color:transparent;box-shadow:0 7px 22px rgba(100,78,224,.24)}
      .kinopolka__status{min-height:1.5rem;margin:0 0 1rem;font-size:.82rem;color:rgba(255,255,255,.62)}
      .kinopolka__grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:1rem}
      .kinopolka__card{appearance:none;display:block;width:100%;padding:0;text-align:left;background:#12141a;color:#fff;border:1px solid rgba(255,255,255,.09);border-radius:11px;overflow:hidden;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.2);transition:transform .18s,border-color .18s,box-shadow .18s}
      .kinopolka__card:hover,.kinopolka__card.focus{transform:scale(1.035);border-color:#a398ff;box-shadow:0 12px 30px rgba(40,30,95,.5);z-index:2}
      .kinopolka__poster{position:relative;width:100%;aspect-ratio:2/3;background:linear-gradient(145deg,#28283b,#151821);overflow:hidden}
      .kinopolka__poster img{display:block;width:100%;height:100%;object-fit:cover}
      .kinopolka__poster-fallback{position:absolute;inset:0;display:grid;place-items:center;padding:1rem;text-align:center;color:rgba(255,255,255,.6);font-size:.9rem}
      .kinopolka__card-meta{padding:.68rem .72rem .78rem;min-height:4.15rem}
      .kinopolka__card-title{font-size:.91rem;line-height:1.25;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .kinopolka__card-year{font-size:.76rem;color:rgba(255,255,255,.56);margin-top:.35rem}
      .kinopolka__badge{position:absolute;left:.48rem;top:.48rem;padding:.27rem .43rem;border-radius:999px;background:rgba(11,12,17,.76);backdrop-filter:blur(8px);font-size:.64rem;line-height:1.1;color:#e0dbff}
      .kinopolka__empty{padding:1.4rem;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.025);border-radius:14px;color:rgba(255,255,255,.7);line-height:1.5}
      @media(max-width:680px){.kinopolka-screen{padding:1.4rem 1rem 2rem}.kinopolka__head{display:block}.kinopolka__actions{justify-content:flex-start;margin-top:1rem}.kinopolka__title{font-size:1.65rem}.kinopolka__grid{grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:.7rem}}
    `;
    document.head.appendChild(style);
  }

  function Screen() {
    addStyles();
    const html = $('<div class="kinopolka-screen">' +
      '<div class="kinopolka__head">' +
        '<div><div class="kinopolka__eyebrow">Kinopoisk · Lampa</div><h1 class="kinopolka__title">КиноПолка</h1><p class="kinopolka__subtitle">Публичные списки фильмов и сериалов</p></div>' +
        '<div class="kinopolka__actions">' +
          '<button class="kinopolka__action selector" data-action="folders">Списки</button>' +
          '<button class="kinopolka__action kinopolka__action--accent selector" data-action="refresh">Обновить</button>' +
        '</div>' +
      '</div>' +
      '<div class="kinopolka__status" aria-live="polite"></div>' +
      '<div class="kinopolka__grid"></div>' +
    '</div>');

    const statusNode = html.find('.kinopolka__status');
    const grid = html.find('.kinopolka__grid');
    let pollTimer = null;
    let refreshClickBusy = false;
    let lastSignature = '';

    function setStatus(text) {
      statusNode.text(text || '');
    }

    function selectedItems() {
      let alias;
      try { alias = getProfileAlias(); }
      catch { return []; }
      const cache = readCache(alias);
      const items = new Map();
      readSelected().forEach((id) => {
        const folder = cache.folders[id];
        (folder && folder.items || []).forEach((item) => {
          const previous = items.get(item.id);
          if (previous) previous.folders.push(id);
          else items.set(item.id, Object.assign({}, item, { folders: [id] }));
        });
      });
      return [...items.values()];
    }

    function dataSignature() {
      let alias;
      try { alias = getProfileAlias(); }
      catch { return ''; }
      const cache = readCache(alias);
      return readSelected().map((id) => id + ':' + ((cache.folders[id] && cache.folders[id].updatedAt) || 0)).join('|');
    }

    function renderItems() {
      grid.empty();
      lastSignature = dataSignature();
      const items = selectedItems();
      if (!items.length) {
        grid.append('<div class="kinopolka__empty">В выбранных списках пока нет записей. Откройте «Списки», чтобы выбрать разделы Kinopoisk.</div>');
        return;
      }
      items.forEach((item) => {
        const title = escapeHtml(item.title);
        const poster = posterUrl(item.poster);
        const badge = (item.folders || []).map((id) => {
          const folder = FOLDERS.find((entry) => entry.id === id);
          return folder && folder.title;
        }).filter(Boolean)[0] || '';
        const card = $('<button type="button" class="kinopolka__card selector" aria-label="' + title + '">' +
          '<div class="kinopolka__poster">' +
            (poster ? '<img loading="lazy" src="' + escapeHtml(poster) + '" alt="' + title + '"><span class="kinopolka__poster-fallback" style="display:none">' + title + '</span>' : '<span class="kinopolka__poster-fallback">' + title + '</span>') +
            (badge ? '<span class="kinopolka__badge">' + escapeHtml(badge) + '</span>' : '') +
          '</div>' +
          '<div class="kinopolka__card-meta"><div class="kinopolka__card-title">' + title + '</div><div class="kinopolka__card-year">' + escapeHtml(item.year || (item.mediaType === 'tv' ? 'Сериал' : 'Фильм')) + '</div></div>' +
        '</button>');
        card.find('img').on('error', function () {
          $(this).hide();
          $(this).siblings('.kinopolka__poster-fallback').show();
        });
        card.on('hover:enter', () => openFullCard(item));
        grid.append(card);
      });
    }

    html.find('[data-action="folders"]').on('hover:enter', () => showFolderPicker(() => renderItems()));
    html.find('[data-action="refresh"]').on('hover:enter', () => {
      if (refreshClickBusy) return;
      refreshClickBusy = true;
      setStatus(isAndroid() ? 'Обновляю список напрямую из Kinopoisk…' : 'Этот вариант работает в Android-версии Lampa.');
      refreshLists().then(() => {
        renderItems();
        const alias = getProfileAlias();
        const cache = readCache(alias);
        const times = readSelected().map((id) => (cache.folders[id] && cache.folders[id].updatedAt) || 0).filter(Boolean);
        setStatus(lastError || (times.length ? 'Обновлено: ' + new Date(Math.max(...times)).toLocaleString('ru-RU') : progressText));
      }).catch((error) => setStatus(error.message)).finally(() => { refreshClickBusy = false; });
    });

    this.create = function () { return this.render(); };
    this.render = function () { return html; };
    this.start = function () {
      renderItems();
      refreshIfStale(false);
      pollTimer = setInterval(() => {
        if (dataSignature() !== lastSignature) renderItems();
        if (refreshPromise) setStatus(progressText);
        else if (lastError) setStatus(lastError);
        else {
          let alias;
          try { alias = getProfileAlias(); } catch { alias = ''; }
          const cache = alias ? readCache(alias) : blankCache('');
          const times = readSelected().map((id) => (cache.folders[id] && cache.folders[id].updatedAt) || 0).filter(Boolean);
          if (times.length) setStatus('Обновлено: ' + new Date(Math.max(...times)).toLocaleString('ru-RU'));
        }
      }, 5000);
    };
    this.stop = function () {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = null;
    };
    this.destroy = function () {
      this.stop();
      html.remove();
    };
    this.empty = function () {};
  }

  function registerSettings() {
    if (!Lampa.SettingsApi || window.kinopolka_settings_registered) return;
    window.kinopolka_settings_registered = true;
    Lampa.SettingsApi.addComponent({ component: PLUGIN_ID, name: 'КиноПолка', icon: ICON, before: 'plugins' });
    Lampa.SettingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_profile', type: 'input', values: '', placeholder: 'hanatos', default: DEFAULT_PROFILE },
      field: { name: 'ID профиля Kinopoisk', description: 'Введите только имя из адреса профиля, например hanatos. Профиль должен быть публичным.' },
      onChange: () => { lastError = ''; refreshIfStale(true); }
    });
    Lampa.SettingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_refresh_hours', type: 'select', values: { '1': 'Каждый час', '3': 'Каждые 3 часа', '6': 'Каждые 6 часов', '12': 'Каждые 12 часов', '24': 'Раз в сутки' }, default: '6' },
      field: { name: 'Автообновление', description: 'Список читается напрямую устройством, пока запущена Lampa.' },
      onChange: () => { scheduleAutoRefresh(); }
    });
    Lampa.SettingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_folders_action', type: 'button' },
      field: { name: 'Выбрать списки', description: 'Отметьте разделы Kinopoisk, которые нужно показывать в КиноПолке.' },
      onChange: () => showFolderPicker()
    });
    Lampa.SettingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_refresh_action', type: 'button' },
      field: { name: 'Обновить сейчас', description: 'Загрузить выбранные списки прямо из Kinopoisk.' },
      onChange: () => {
        refreshLists().then(() => Lampa.Noty.show('КиноПолка: списки обновлены.')).catch((error) => Lampa.Noty.show('КиноПолка: ' + error.message));
      }
    });
    Lampa.SettingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_about', type: 'static' },
      field: { name: 'О плагине', description: 'КиноПолка показывает публичные списки Kinopoisk в Lampa. Списки загружаются напрямую на устройство; сервер и вход в аккаунт Kinopoisk не нужны.' }
    });
  }

  function registerMenu() {
    if (window.kinopolka_menu_registered) return;
    const menu = $('.menu .menu__list').eq(0);
    if (!menu.length) return;
    window.kinopolka_menu_registered = true;
    const button = $('<li class="menu__item selector"><div class="menu__ico kinopolka-menu__icon">' + ICON + '</div><div class="menu__text">КиноПолка</div></li>');
    button.on('hover:enter', () => Lampa.Activity.push({ url: '', title: 'КиноПолка', component: 'kinopolka_screen' }));
    menu.append(button);
  }

  function init() {
    if (!window.Lampa || window.kinopolka_initialized) return;
    window.kinopolka_initialized = true;
    addStyles();
    Lampa.Component.add('kinopolka_screen', Screen);
    registerSettings();
    registerMenu();
    scheduleAutoRefresh();
    Lampa.Listener.follow('app', (event) => {
      if (event.type === 'ready') {
        registerSettings();
        registerMenu();
        scheduleAutoRefresh();
      }
    });
  }

  if (window.appready && window.Lampa) init();
  else if (window.Lampa && Lampa.Listener) Lampa.Listener.follow('app', (event) => { if (event.type === 'ready') init(); });
  else window.addEventListener('load', init, { once: true });
})();
