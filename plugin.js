/* КиноПолка для Lampa — создатель: Hanatos */
(function () {
  'use strict';

  if (window.kinopolka_plugin_loaded) return;
  window.kinopolka_plugin_loaded = true;

  const PLUGIN_ID = 'kinopolka';
  const PLUGIN_AUTHOR = 'Hanatos';
  const API_URL = 'https://graphql.kinopoisk.ru/graphql/';
  const QUERY_NAME = 'UserReactionMoviesPage';
  // Kinopoisk public-profile website operation; keep the document unchanged.
  const WEBSITE_QUERY = "query UserReactionMoviesPage($isAuthorized: Boolean!, $socialAlias: String!, $includeTypes: [ReactionType!]!, $limit: Int!, $offset: Int!, $orderBy: MovieReactionsOrderBy, $supportedFilterTypes: [FilterType]!, $filters: FilterValuesInput, $singleSelectFiltersLimit: Int!, $singleSelectFiltersOffset: Int!) {\n  userProfileBySocialAlias(socialAlias: { socialAlias: $socialAlias }) {\n    ...SocialUserProfileId\n    userData {\n      movieReactions(\n        limit: $limit\n        offset: $offset\n        orderBy: $orderBy\n        includeTypes: $includeTypes\n        supportedFilterTypes: $supportedFilterTypes\n        filters: $filters\n      ) {\n        ...UserReactionMoviesAvailableFilters\n        items {\n          ...UserReaction\n          __typename\n        }\n        total\n        limit\n        offset\n        __typename\n      }\n      __typename\n    }\n    __typename\n  }\n}\n\nfragment UserReactionToggleFilter on BooleanFilter {\n  id\n  enabled\n  name {\n    russian\n    __typename\n  }\n  __typename\n}\n\nfragment UserReactionSingleSelectFilters on SingleSelectFilter {\n  id\n  name {\n    russian\n    __typename\n  }\n  hint {\n    russian\n    __typename\n  }\n  values(offset: $singleSelectFiltersOffset, limit: $singleSelectFiltersLimit) {\n    items {\n      name {\n        russian\n        __typename\n      }\n      selectable\n      value\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment KpRatingValue on RatingValue {\n  value\n  isActive\n  count\n  __typename\n}\n\nfragment MovieForPoster on Movie {\n  id\n  title {\n    russian\n    original\n    __typename\n  }\n  poster {\n    avatarsUrl\n    __typename\n  }\n  genres {\n    id\n    name\n    __typename\n  }\n  rating {\n    kinopoisk {\n      ...KpRatingValue\n      __typename\n    }\n    __typename\n  }\n  userData @include(if: $isAuthorized) {\n    watchStatuses {\n      watched {\n        value\n        __typename\n      }\n      __typename\n    }\n    __typename\n  }\n  viewOption {\n    buttonText\n    isAvailableOnline: isWatchable(filter: { anyDevice: false, anyRegion: false })\n    purchasabilityStatus\n    contentPackageToBuy {\n      billingFeatureName\n      __typename\n    }\n    subscriptionBadge {\n      image {\n        avatarsUrl\n        __typename\n      }\n      __typename\n    }\n    type\n    posterWithRightholderLogo\n    __typename\n  }\n  ... on Film {\n    productionYear\n    __typename\n  }\n  ... on Video {\n    productionYear\n    __typename\n  }\n  ... on TvSeries {\n    releaseYears {\n      start\n      end\n      __typename\n    }\n    __typename\n  }\n  ... on TvShow {\n    releaseYears {\n      start\n      end\n      __typename\n    }\n    __typename\n  }\n  ... on MiniSeries {\n    releaseYears {\n      start\n      end\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment SocialUserProfileId on UserProfileInterface {\n  id {\n    kpId\n    ottId\n    puid\n    __typename\n  }\n  __typename\n}\n\nfragment UserReactionMoviesAvailableFilters on PagingList_UserMovieReactions {\n  availableFilters {\n    ... on BooleanFilter {\n      ...UserReactionToggleFilter\n      __typename\n    }\n    ... on SingleSelectFilter {\n      ...UserReactionSingleSelectFilters\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment UserReaction on UserMovieReactions {\n  movie {\n    ...MovieForPoster\n    contentId\n    __typename\n  }\n  reactions(includeTypes: $includeTypes) {\n    __typename\n    ... on Watched {\n      watched\n      __typename\n    }\n    ... on Vote {\n      value\n      __typename\n    }\n    ... on PlannedToWatch {\n      plannedToWatch\n      __typename\n    }\n  }\n  __typename\n}";
  const DEFAULT_PROFILE = 'hanatos';
  const CACHE_KEY = 'kinopolka_public_cache_v1';
  const SELECTED_KEY = 'kinopolka_selected_folders';
  const FILTER_MODE_KEY = 'kinopolka_filter_mode';
  const GRID_ROWS_KEY = 'kinopolka_grid_rows';
  const PAGE_SIZE = 20;
  const MAX_ITEMS = 5000;
  const ICON = '<svg width="39" height="39" viewBox="0 0 39 39" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="31" height="27" rx="5"/><path d="M11 6v27M28 6v27M4 13h7M4 19.5h7M4 26h7M28 13h7M28 19.5h7M28 26h7"/><path d="m16.5 14.5 8 5-8 5z" fill="currentColor" stroke="none"/></svg>';
  const REFRESH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7v5h-5"/><path d="M4.9 9a7.5 7.5 0 0 1 12.6-2L20 12M4 17v-5h5"/><path d="M19.1 15a7.5 7.5 0 0 1-12.6 2L4 12"/></svg>';
  const FOLDERS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H10l2 2h6.5A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="M3 9h18"/></svg>';
  const FILTER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6.2 7.1v5.5l-3.6 1.9v-7.4z"/></svg>';
  const GRID_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="5" height="5" rx="1"/><rect x="10" y="3" width="5" height="5" rx="1"/><rect x="17" y="3" width="4" height="5" rx="1"/><rect x="3" y="10" width="5" height="5" rx="1"/><rect x="10" y="10" width="5" height="5" rx="1"/><rect x="17" y="10" width="4" height="5" rx="1"/><path d="M3 18h18"/></svg>';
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
  let favoritePluginAction = null;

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

  function getFilterMode() {
    const saved = String(Lampa.Storage.field(FILTER_MODE_KEY) || '');
    if (['all', 'movie', 'tv'].includes(saved)) return saved;
    const old = String(Lampa.Storage.field('kinopolka_display_mode') || '');
    const migrated = old === 'movies' ? 'movie' : old === 'series' ? 'tv' : 'all';
    Lampa.Storage.set(FILTER_MODE_KEY, migrated);
    return migrated;
  }

  function getGridRows() {
    const rows = Number(Lampa.Storage.field(GRID_ROWS_KEY) || 5);
    return [1, 3, 5].includes(rows) ? rows : 5;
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
          else if (!isAndroid()) reject(new Error('Kinopoisk не разрешил прямой запрос из браузерного клиента Lampa (CORS). Без сервера список можно загрузить только на клиентах, где Kinopoisk разрешает прямое соединение.'));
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

  function mapItem(item, folderId, position) {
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
      folder: folderId,
      kinopoiskPosition: Number(position) || 0
    };
  }

  async function fetchFolder(alias, folder, onPage) {
    const variables = {
      isAuthorized: false,
      socialAlias: alias,
      includeTypes: folder.includeTypes,
      limit: PAGE_SIZE,
      offset: 0,
      // Kinopoisk orders the list by latest reaction update; a new addition is the update for this folder.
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

      for (let index = 0; index < response.items.length; index++) {
        const item = mapItem(response.items[index], folder.id, offset + index);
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
    if (!Lampa.Reguest) throw new Error('Эта версия Lampa не поддерживает сетевые запросы плагина.');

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
      if (success) refreshVisibleScreen();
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
    if (!Lampa.Reguest) return;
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
      }
    }));
    let controller = 'content';
    try { controller = Lampa.Controller.enabled().name || controller; } catch {}
    Lampa.Select.show({
      title: 'Списки Kinopoisk',
      items,
      nohide: true,
      onBack: () => {
        Lampa.Controller.toggle(controller);
        if (onClose) setTimeout(() => onClose(readSelected()), 0);
      }
    });
  }

  function posterUrl(value) {
    let url = String(value || '').trim();
    if (url.indexOf('//') === 0) url = 'https:' + url;
    if (/^http:\/\//i.test(url)) url = url.replace(/^http:/i, 'https:');
    if (!/^https:\/\//i.test(url)) return '';
    url = url.replace(/\{size\}/g, '400x600');
    if (/get-kinopoisk-image\//i.test(url) && !/(?:\/\d{2,4}x\d{2,4}|\/orig)\/?(?:\?.*)?$/i.test(url)) url = url.replace(/\/?(?:\?.*)?$/, '/400x600$&');
    return url;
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

  function searchLampaCard(item, callback) {
    const year = String(item.year || '').trim();
    const queries = [...new Set([item.title, item.originalTitle, year && (item.title + ' ' + year), year && (item.originalTitle + ' ' + year)]
      .map((query) => String(query || '').trim()).filter(Boolean))];
    let queryIndex = 0;
    let best = null;
    let complete = false;

    const finish = (match) => {
      if (complete) return;
      complete = true;
      callback(match ? Object.assign({}, match.card, { source: 'tmdb' }) : null, match && match.type);
    };

    const searchNext = () => {
      if (complete) return;
      if (queryIndex >= queries.length) {
        finish(best && best.score >= 52 ? best : null);
        return;
      }

      const query = queries[queryIndex++];
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        searchNext();
      }, 12000);

      try {
        Lampa.Api.search({ query: encodeURIComponent(query) }, (result) => {
          if (settled || complete) return;
          settled = true;
          clearTimeout(timer);
          const candidates = [];
          ['movie', 'tv'].forEach((type) => {
            const list = result && result[type] && Array.isArray(result[type].results) ? result[type].results : [];
            list.forEach((card) => candidates.push({ card, type, score: matchScore(card, item, type) }));
          });
          candidates.sort((a, b) => b.score - a.score);
          if (candidates[0] && (!best || candidates[0].score > best.score)) best = candidates[0];
          if (best && best.score >= 60) finish(best);
          else searchNext();
        });
      } catch {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          searchNext();
        }
      }
    };

    if (!Lampa.Api || typeof Lampa.Api.search !== 'function') finish(null);
    else searchNext();
  }

  function openLampaSearch(item) {
    const type = item.mediaType === 'tv' ? 'tv' : 'movie';
    Lampa.Activity.push({
      url: 'search/' + type,
      title: 'Поиск в каталоге Lampa · ' + item.title,
      component: 'category_full',
      page: 1,
      query: encodeURIComponent(item.title),
      source: 'tmdb'
    });
  }

  function openFullCard(item) {
    Lampa.Noty.show('Ищу карточку в каталоге Lampa…');
    searchLampaCard(item, (card, type) => {
      if (!card) {
        Lampa.Noty.show('Точную карточку не нашёл. Открыл поиск Lampa по «' + item.title + '».');
        openLampaSearch(item);
        return;
      }
      card.kinopolka_item = item;
      Lampa.Activity.push({
        url: '',
        title: card.title || card.name || item.title,
        component: 'full',
        card,
        id: card.id,
        method: type,
        source: 'tmdb'
      });
    });
  }

  function showFavoritePicker(item, currentCard) {
    const categories = [
      { where: 'book', title: 'Закладки', checkbox: true },
      { where: 'like', title: 'Нравится', checkbox: true },
      { where: 'wath', title: 'Позже', checkbox: true },
      { where: 'history', title: 'История просмотров', checkbox: true },
      { where: 'look', title: 'Смотрю' },
      { where: 'viewed', title: 'Просмотрено' },
      { where: 'scheduled', title: 'Запланировано' },
      { where: 'continued', title: 'Продолжение следует' },
      { where: 'thrown', title: 'Брошено' }
    ];
    const marks = ['look', 'viewed', 'scheduled', 'continued', 'thrown'];
    let controller = 'content';
    try { controller = Lampa.Controller.enabled().name || controller; } catch {}
    const open = (card) => {
      if (!card || !Lampa.Favorite || typeof Lampa.Favorite.toggle !== 'function') {
        Lampa.Noty.show('Эта версия Lampa не поддерживает управление категориями избранного.');
        return;
      }
      const savedCard = Object.assign({}, card, { source: card.source || 'tmdb' });
      const status = typeof Lampa.Favorite.check === 'function' ? Lampa.Favorite.check(savedCard) : {};
      const names = categories.map((category) => {
        let title = category.title;
        try {
          const translated = Lampa.Lang.translate('title_' + category.where);
          if (translated && translated !== 'title_' + category.where) title = translated;
        } catch {}
        const entry = { title, where: category.where };
        if (category.checkbox) {
          entry.checkbox = true;
          entry.checked = Boolean(status[category.where]);
          entry.onCheck = () => {
            const added = Lampa.Favorite.toggle(category.where, savedCard);
            entry.checked = Boolean(added);
            Lampa.Noty.show((added ? 'Добавлено в «' : 'Удалено из «') + title + '».');
          };
        }
        return entry;
      });
      Lampa.Select.show({
        title: 'Избранное',
        items: names,
        nohide: true,
        onSelect: (choice) => {
          if (!choice || !marks.includes(choice.where)) return;
          const added = Lampa.Favorite.toggle(choice.where, savedCard);
          if (Lampa.Select && typeof Lampa.Select.close === 'function') Lampa.Select.close();
          else Lampa.Controller.toggle(controller);
          Lampa.Noty.show((added ? 'Добавлено в «' : 'Удалено из «') + choice.title + '».');
        },
        onBack: () => Lampa.Controller.toggle(controller)
      });
    };

    if (currentCard && currentCard.source === 'tmdb') open(currentCard);
    else if (item) {
      Lampa.Noty.show('Ищу карточку в каталоге Lampa…');
      searchLampaCard(item, (card) => {
        if (card) open(card);
        else Lampa.Noty.show('Не нашёл точную карточку «' + item.title + '» в каталоге Lampa.');
      });
    }
  }

  function registerFavoritePluginAction() {
    if (favoritePluginAction || !Lampa.Manifest) return;
    favoritePluginAction = {
      type: 'video',
      name: 'Добавить в избранное Lampa',
      onContextMenu: () => ({ title: 'Добавить в избранное Lampa' }),
      onContextLauch: (card) => {
        if (card) showFavoritePicker(card.kinopolka_item || null, card);
      }
    };
    Lampa.Manifest.plugins = favoritePluginAction;
  }

  function unregisterFavoritePluginAction() {
    if (!favoritePluginAction || !Lampa.Manifest || !Array.isArray(Lampa.Manifest.plugins)) return;
    const index = Lampa.Manifest.plugins.indexOf(favoritePluginAction);
    if (index >= 0) Lampa.Manifest.plugins.splice(index, 1);
    favoritePluginAction = null;
  }

  function refreshVisibleScreen() {
    const active = Lampa.Activity && Lampa.Activity.active && Lampa.Activity.active();
    const component = active && active.component === 'kinopolka_screen' && active.activity && active.activity.component;
    if (component && typeof component.refreshContent === 'function') component.refreshContent();
    else if (active && active.component === 'kinopolka_screen' && active.activity && typeof active.activity.refresh === 'function') active.activity.refresh();
  }

  function addStyles() {
    if (document.getElementById('kinopolka-styles')) return;
    const style = document.createElement('style');
    style.id = 'kinopolka-styles';
    style.textContent = `
      .menu__item.kinopolka-menu__item .kinopolka-menu__icon{display:flex;align-items:center;justify-content:center}
      .menu__item.kinopolka-menu__item .kinopolka-menu__icon svg{display:block;width:1.55em!important;height:1.55em!important;max-width:none;color:#fff!important;stroke:#fff!important;transition:color .15s,stroke .15s}
      .menu__item.kinopolka-menu__item .kinopolka-menu__icon svg path:last-child{fill:currentColor!important;stroke:none!important}
      .menu__item.kinopolka-menu__item.focus .kinopolka-menu__icon svg,.menu__item.kinopolka-menu__item:hover .kinopolka-menu__icon svg,.menu__item.kinopolka-menu__item:focus .kinopolka-menu__icon svg{color:#17151e!important;stroke:#17151e!important}
      .menu__item.kinopolka-menu__item.focus .kinopolka-menu__icon svg path:last-child,.menu__item.kinopolka-menu__item:hover .kinopolka-menu__icon svg path:last-child,.menu__item.kinopolka-menu__item:focus .kinopolka-menu__icon svg path:last-child{fill:#17151e!important}
      .head__action.kinopolka-head-action svg{width:1.45em;height:1.45em}
      .kinopolka-grid.mapping--grid > *{box-sizing:border-box}
      .kinopolka-screen{box-sizing:border-box;height:100%;min-height:0;display:flex;flex-direction:column;padding:1.7rem 3.8vw 0;color:var(--text-color,#fff)}
      .kinopolka__head{flex:0 0 auto;margin:0 0 1.1rem}
      .kinopolka__eyebrow{font-size:.76rem;letter-spacing:.13em;text-transform:uppercase;color:#b5aaff;font-weight:700;margin-bottom:.35rem}
      .kinopolka__title{font-size:1.9rem;line-height:1.1;margin:0;font-weight:700;letter-spacing:-.025em}
      .kinopolka__subtitle{font-size:.9rem;color:rgba(255,255,255,.62);margin:.45rem 0 0}
      .kinopolka__status{min-height:1.35rem;margin:.75rem 0 0;font-size:.78rem;color:rgba(255,255,255,.52)}
      .kinopolka__content{flex:1 1 auto;min-height:0}
      .kinopolka__content>div{height:100%}
      .kinopolka__content .scroll{height:100%}
      .kinopolka__empty{padding:1.2rem 0;color:rgba(255,255,255,.68);line-height:1.5;font-size:1rem}
      @media(max-width:680px){.kinopolka-screen{padding:1.25rem 1rem 0}.kinopolka__title{font-size:1.55rem}}
    `;
    document.head.appendChild(style);
  }

  function Screen() {
    addStyles();
    const html = $('<div class="kinopolka-screen">' +
      '<div class="kinopolka__head">' +
        '<div class="kinopolka__eyebrow">Kinopoisk · Lampa · ' + PLUGIN_AUTHOR + '</div>' +
        '<h1 class="kinopolka__title">КиноПолка</h1>' +
        '<p class="kinopolka__subtitle">Фильмы и сериалы в порядке Kinopoisk · новые добавления сверху</p>' +
        '<div class="kinopolka__status" aria-live="polite"></div>' +
      '</div>' +
      '<div class="kinopolka__content"></div>' +
    '</div>');

    const statusNode = html.find('.kinopolka__status');
    const content = html.find('.kinopolka__content');
    const headButtons = [];
    let main = null;
    let pollTimer = null;
    let screenActivity = null;

    function currentItems() {
      let alias;
      try { alias = getProfileAlias(); }
      catch { return []; }
      const cache = readCache(alias);
      const items = new Map();
      readSelected().forEach((id, folderOrder) => {
        const folder = cache.folders[id];
        (folder && folder.items || []).forEach((item, index) => {
          const previous = items.get(item.id);
          if (previous) previous.folders.push(id);
          else items.set(item.id, Object.assign({}, item, {
            folders: [id],
            kinopolkaFolderOrder: folderOrder,
            kinopolkaPosition: Number.isFinite(Number(item.kinopoiskPosition)) ? Number(item.kinopoiskPosition) : index
          }));
        });
      });
      return [...items.values()].sort((a, b) =>
        a.kinopolkaFolderOrder - b.kinopolkaFolderOrder ||
        a.kinopolkaPosition - b.kinopolkaPosition ||
        String(a.id).localeCompare(String(b.id), 'en')
      );
    }

    function filteredItems(items) {
      const mode = getFilterMode();
      return items.filter((item) => mode === 'all' || item.mediaType === mode);
    }

    function gridColumns(rows) {
      const width = Math.max(320, content[0].clientWidth || window.innerWidth || 1280);
      const height = Math.max(240, content[0].clientHeight || (window.innerHeight || 720) * 0.7);
      const targetWidth = Math.max(44, height / rows / 1.9);
      return Math.max(2, Math.min(40, Math.ceil(width / targetWidth)));
    }

    function dataSignature() {
      let alias;
      try { alias = getProfileAlias(); }
      catch { return ''; }
      const cache = readCache(alias);
      const rows = getGridRows();
      return alias + ':' + getFilterMode() + ':' + rows + ':' + gridColumns(rows) + ':' + readSelected().map((id) => id + ':' + ((cache.folders[id] && cache.folders[id].updatedAt) || 0)).join('|');
    }

    function renderStatus() {
      if (refreshPromise) return progressText || 'Обновляю список Kinopoisk…';
      if (lastError) return lastError;
      let alias;
      try { alias = getProfileAlias(); } catch { return 'Укажите ID публичного профиля Kinopoisk в настройках.'; }
      const cache = readCache(alias);
      const times = readSelected().map((id) => (cache.folders[id] && cache.folders[id].updatedAt) || 0).filter(Boolean);
      const all = currentItems();
      const visible = filteredItems(all).length;
      const filterTitle = getFilterMode() === 'movie' ? 'фильмы' : getFilterMode() === 'tv' ? 'сериалы' : 'все типы';
      const count = visible + ' ' + (visible === 1 ? 'карточка' : 'карточек') + ' · ' + filterTitle;
      if (times.length) return count + ' · обновлено ' + new Date(Math.max(...times)).toLocaleString('ru-RU');
      return visible ? count : 'Выберите списки Kinopoisk и нажмите «Обновить» в верхней панели.';
    }

    function lineCard(item) {
      const card = {
        id: String(item.id),
        title: item.title,
        original_title: item.originalTitle,
        poster: posterUrl(item.poster),
        source: 'kinopolka',
        media_type: item.mediaType,
        kinopolka_item: item,
        params: {}
      };
      if (item.mediaType === 'tv') {
        card.name = item.title;
        card.original_name = item.originalTitle;
        card.first_air_date = item.year ? item.year + '-01-01' : '';
      } else {
        card.release_date = item.year ? item.year + '-01-01' : '';
      }
      const cardModules = Lampa.Maker && Lampa.Maker.module && Lampa.Maker.module('Card');
      if (cardModules && cardModules.MASK) card.params.module = cardModules.toggle(cardModules.MASK.base, 'Favorite');
      return card;
    }

    function createMain() {
      content.empty();
      const items = filteredItems(currentItems());
      if (!items.length) {
        content.append('<div class="kinopolka__empty">В выбранных списках нет записей этого типа. Нажмите «Фильтр» сверху, чтобы показать остальные.</div>');
        return;
      }
      if (!Lampa.Maker || !Lampa.Maker.get || !Lampa.Maker.module || !Lampa.Utils || !Lampa.Utils.createInstance) {
        content.append('<div class="kinopolka__empty">Эта версия Lampa не поддерживает встроенную сетку карточек.</div>');
        return;
      }

      const rows = getGridRows();
      const columns = gridColumns(rows);
      const pageSize = Math.max(60, Math.min(120, columns * rows * 2));
      const cards = items.map(lineCard);
      const totalPages = Math.ceil(cards.length / pageSize);
      const categoryModules = Lampa.Maker.module('Category');
      let gridStyle = document.getElementById('kinopolka-grid-runtime');
      if (!gridStyle) {
        gridStyle = document.createElement('style');
        gridStyle.id = 'kinopolka-grid-runtime';
        document.head.appendChild(gridStyle);
      }
      gridStyle.textContent = '.kinopolka-screen .kinopolka-grid.mapping--grid > *{width:' + (100 / columns).toFixed(4) + '%!important;box-sizing:border-box!important}';
      const object = {
        url: '',
        title: 'КиноПолка',
        page: 1,
        params: { items: { mapping: 'grid', cols: Math.max(3, Math.min(6, columns)), limit_view: 60, limit_collection: 48 } }
      };

      main = Lampa.Utils.createInstance(Lampa.Maker.get('Category'), object, { module: categoryModules.MASK.base });
      main.activity = screenActivity;
      main.dataSignature = dataSignature();
      main.kinopolkaColumns = columns;
      main.use({
        onNext: function (resolve) {
          const page = Number(this.object && this.object.page) || 1;
          const start = (page - 1) * pageSize;
          resolve({ results: cards.slice(start, start + pageSize), total_pages: totalPages });
        },
        onInstance: (card, data) => {
          const element = card.render(true);
          if (element && element.style) {
            element.style.width = (100 / columns).toFixed(4) + '%';
            element.style.boxSizing = 'border-box';
          }
          card.use({ onEnter: () => data.kinopolka_item && openFullCard(data.kinopolka_item) });
        }
      });
      main.create();
      main.body.addClass('kinopolka-grid');
      content.append(main.render());
      main.build({ results: cards.slice(0, pageSize), total_pages: totalPages });
    }

    function focusedItemId() {
      if (!main || !main.items || !main.items.length) return null;
      const index = Number(main.active) || 0;
      const card = main.items[index];
      return card && card.data && card.data.kinopolka_item && String(card.data.kinopolka_item.id);
    }

    function syncMain(force) {
      const signature = dataSignature();
      if (main && !force && main.dataSignature === signature) {
        updateStatus();
        return;
      }

      let controller = '';
      try { controller = Lampa.Controller.enabled().name || ''; } catch {}
      const wasStarted = controller === 'content' || controller === 'head';
      const id = focusedItemId();
      if (main) main.destroy();
      main = null;
      createMain();
      if (main) {
        main.dataSignature = signature;
        if (wasStarted) {
          main.start();
          let index = main.items.findIndex((card) => String(card.data && card.data.kinopolka_item && card.data.kinopolka_item.id) === String(id));
          if (index >= 0) {
            main.active = index;
            main.last = main.items[index].render(true);
            main.scroll.update(main.last, false);
            if (Lampa.Controller.collectionFocus) Lampa.Controller.collectionFocus(main.last, main.scroll.render(true));
          }
          if (controller === 'head') Lampa.Controller.toggle('head');
        }
      }
      updateStatus();
    }

    function addHeadAction(icon, title, action) {
      if (!Lampa.Head || typeof Lampa.Head.addIcon !== 'function') return;
      const button = Lampa.Head.addIcon(icon, action);
      button.addClass('kinopolka-head-action').attr({ title, 'aria-label': title });
      headButtons.push(button);
    }

    function removeHeadActions() {
      headButtons.forEach((button) => button.remove());
      headButtons.length = 0;
    }

    function showHeadPicker(title, items, onSelect) {
      let controller = 'head';
      try { controller = Lampa.Controller.enabled().name || controller; } catch {}
      Lampa.Select.show({
        title,
        items,
        nohide: true,
        onSelect: (item) => {
          if (!item) return;
          onSelect(item);
          Lampa.Select.close();
          Lampa.Controller.toggle(controller);
          syncMain();
        },
        onBack: () => Lampa.Controller.toggle(controller)
      });
    }

    function showFilterPicker() {
      const all = currentItems();
      const options = [
        { value: 'all', title: 'Все · ' + all.length, selected: getFilterMode() === 'all' },
        { value: 'movie', title: 'Фильмы · ' + all.filter((item) => item.mediaType === 'movie').length, selected: getFilterMode() === 'movie' },
        { value: 'tv', title: 'Сериалы · ' + all.filter((item) => item.mediaType === 'tv').length, selected: getFilterMode() === 'tv' }
      ];
      showHeadPicker('Фильтр КиноПолки', options, (option) => Lampa.Storage.set(FILTER_MODE_KEY, option.value));
    }

    function showGridPicker() {
      const options = [
        { value: 1, title: '1 ряд', selected: getGridRows() === 1 },
        { value: 3, title: '3 ряда', selected: getGridRows() === 3 },
        { value: 5, title: '5 рядов', selected: getGridRows() === 5 }
      ];
      showHeadPicker('Ряды в сетке', options, (option) => Lampa.Storage.set(GRID_ROWS_KEY, Number(option.value)));
    }

    function refreshNow() {
      if (refreshPromise) return Lampa.Noty.show('КиноПолка уже обновляется.');
      lastError = '';
      progressText = 'Обновляю список Kinopoisk…';
      updateStatus();
      refreshLists().then(() => {
        Lampa.Noty.show(lastError ? 'КиноПолка: часть списков не обновилась. ' + lastError : 'КиноПолка: списки обновлены.');
      }).catch((error) => Lampa.Noty.show('КиноПолка: ' + error.message));
    }

    function addHeadActions() {
      removeHeadActions();
      addHeadAction(FOLDERS_ICON, 'Выбрать списки Kinopoisk', () => showFolderPicker(syncMain));
      addHeadAction(FILTER_ICON, 'Фильтр: все, фильмы или сериалы', showFilterPicker);
      addHeadAction(GRID_ICON, 'Количество рядов: 1, 3 или 5', showGridPicker);
      addHeadAction(REFRESH_ICON, 'Обновить списки Kinopoisk', refreshNow);
    }

    function updateStatus() {
      statusNode.text(renderStatus());
    }

    this.create = function () {
      screenActivity = this.activity;
      createMain();
      return this.render();
    };
    this.render = function () { return html; };
    this.start = function () {
      screenActivity = this.activity;
      if (main && main.dataSignature !== dataSignature()) syncMain();
      addHeadActions();
      registerFavoritePluginAction();
      if (main) main.start();
      updateStatus();
      refreshIfStale(false);
      pollTimer = setInterval(updateStatus, 1000);
    };
    this.refreshContent = function () { syncMain(true); };
    this.pause = function () {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = null;
      removeHeadActions();
      if (main) main.pause();
    };
    this.stop = this.pause;
    this.destroy = function () {
      this.pause();
      unregisterFavoritePluginAction();
      if (main) main.destroy();
      main = null;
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
      param: {
        name: GRID_ROWS_KEY,
        type: 'select',
        values: {
          '1': '1 ряд',
          '3': '3 ряда',
          '5': '5 рядов'
        },
        default: '5'
      },
      field: { name: 'Количество рядов сетки', description: 'Тот же переключатель доступен сверху в КиноПолке. Фильтр фильмов и сериалов находится в верхней панели.' },
      onChange: () => refreshVisibleScreen()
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
      field: { name: 'О плагине', description: 'КиноПолка показывает публичные списки Kinopoisk в Lampa. Создатель: ' + PLUGIN_AUTHOR + '. Сервер, пароль и вход не нужны. В браузерных клиентах, включая LG webOS, Kinopoisk может блокировать прямую загрузку списка (CORS).' }
    });
  }

  function registerMenu() {
    if (window.kinopolka_menu_registered) return;
    const menu = $('.menu .menu__list').eq(0);
    if (!menu.length) return;
    window.kinopolka_menu_registered = true;
    const open = () => Lampa.Activity.push({ url: '', title: 'КиноПолка', component: 'kinopolka_screen' });
    if (Lampa.Menu && typeof Lampa.Menu.addButton === 'function') {
      const button = Lampa.Menu.addButton(ICON, 'КиноПолка', open);
      if (button && button.addClass) button.addClass('kinopolka-menu__item');
      if (button && button.find) {
        const icon = button.find('.menu__ico').addClass('kinopolka-menu__icon');
        icon.closest('.menu__item').addClass('kinopolka-menu__item');
      }
    } else {
      const button = $('<li class="menu__item selector kinopolka-menu__item"><div class="menu__ico kinopolka-menu__icon">' + ICON + '</div><div class="menu__text">КиноПолка</div></li>');
      button.on('hover:enter', open);
      menu.append(button);
    }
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
