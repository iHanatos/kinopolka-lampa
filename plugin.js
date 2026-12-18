/* КиноПолка для Lampa / Kinopolka for Lampa — author: Hanatos */
(function () {
  'use strict';

  if (window.kinopolka_plugin_loaded) return;
  window.kinopolka_plugin_loaded = true;

  const PLUGIN_VERSION = '0.2';
  const PLUGIN_ID = 'kinopolka';
  const PLUGIN_AUTHOR = 'Hanatos';
  const API_URL = 'https://graphql.kinopoisk.ru/graphql/';
  const QUERY_NAME = 'UserReactionMoviesPage';
  // Kinopoisk public-profile website operation; keep the document unchanged.
  const WEBSITE_QUERY = "query UserReactionMoviesPage($isAuthorized: Boolean!, $socialAlias: String!, $includeTypes: [ReactionType!]!, $limit: Int!, $offset: Int!, $orderBy: MovieReactionsOrderBy, $supportedFilterTypes: [FilterType]!, $filters: FilterValuesInput, $singleSelectFiltersLimit: Int!, $singleSelectFiltersOffset: Int!) {\n  userProfileBySocialAlias(socialAlias: { socialAlias: $socialAlias }) {\n    ...SocialUserProfileId\n    userData {\n      movieReactions(\n        limit: $limit\n        offset: $offset\n        orderBy: $orderBy\n        includeTypes: $includeTypes\n        supportedFilterTypes: $supportedFilterTypes\n        filters: $filters\n      ) {\n        ...UserReactionMoviesAvailableFilters\n        items {\n          ...UserReaction\n          __typename\n        }\n        total\n        limit\n        offset\n        __typename\n      }\n      __typename\n    }\n    __typename\n  }\n}\n\nfragment UserReactionToggleFilter on BooleanFilter {\n  id\n  enabled\n  name {\n    russian\n    __typename\n  }\n  __typename\n}\n\nfragment UserReactionSingleSelectFilters on SingleSelectFilter {\n  id\n  name {\n    russian\n    __typename\n  }\n  hint {\n    russian\n    __typename\n  }\n  values(offset: $singleSelectFiltersOffset, limit: $singleSelectFiltersLimit) {\n    items {\n      name {\n        russian\n        __typename\n      }\n      selectable\n      value\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment KpRatingValue on RatingValue {\n  value\n  isActive\n  count\n  __typename\n}\n\nfragment MovieForPoster on Movie {\n  id\n  title {\n    russian\n    original\n    __typename\n  }\n  poster {\n    avatarsUrl\n    __typename\n  }\n  genres {\n    id\n    name\n    __typename\n  }\n  rating {\n    kinopoisk {\n      ...KpRatingValue\n      __typename\n    }\n    __typename\n  }\n  userData @include(if: $isAuthorized) {\n    watchStatuses {\n      watched {\n        value\n        __typename\n      }\n      __typename\n    }\n    __typename\n  }\n  viewOption {\n    buttonText\n    isAvailableOnline: isWatchable(filter: { anyDevice: false, anyRegion: false })\n    purchasabilityStatus\n    contentPackageToBuy {\n      billingFeatureName\n      __typename\n    }\n    subscriptionBadge {\n      image {\n        avatarsUrl\n        __typename\n      }\n      __typename\n    }\n    type\n    posterWithRightholderLogo\n    __typename\n  }\n  ... on Film {\n    productionYear\n    __typename\n  }\n  ... on Video {\n    productionYear\n    __typename\n  }\n  ... on TvSeries {\n    releaseYears {\n      start\n      end\n      __typename\n    }\n    __typename\n  }\n  ... on TvShow {\n    releaseYears {\n      start\n      end\n      __typename\n    }\n    __typename\n  }\n  ... on MiniSeries {\n    releaseYears {\n      start\n      end\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment SocialUserProfileId on UserProfileInterface {\n  id {\n    kpId\n    ottId\n    puid\n    __typename\n  }\n  __typename\n}\n\nfragment UserReactionMoviesAvailableFilters on PagingList_UserMovieReactions {\n  availableFilters {\n    ... on BooleanFilter {\n      ...UserReactionToggleFilter\n      __typename\n    }\n    ... on SingleSelectFilter {\n      ...UserReactionSingleSelectFilters\n      __typename\n    }\n    __typename\n  }\n  __typename\n}\n\nfragment UserReaction on UserMovieReactions {\n  movie {\n    ...MovieForPoster\n    contentId\n    __typename\n  }\n  reactions(includeTypes: $includeTypes) {\n    __typename\n    ... on Watched {\n      watched\n      __typename\n    }\n    ... on Vote {\n      value\n      __typename\n    }\n    ... on PlannedToWatch {\n      plannedToWatch\n      __typename\n    }\n  }\n  __typename\n}";
  const DEFAULT_PROFILE = '';
  const CACHE_KEY = 'kinopolka_public_cache_v1';
  const SELECTED_KEY = 'kinopolka_selected_folders';
  const FILTER_MODE_KEY = 'kinopolka_filter_mode';
  const LANGUAGE_KEY = 'kinopolka_language';
  const PROXY_FIELD = 'kinopolka_proxy';
  const PAGE_SIZE = 20;
  const MAX_ITEMS = 5000;
  const INITIAL_BATCH = 20;
  const BATCH_SIZE = 25;
  const LOAD_AHEAD = 10;

  const ICON = '<svg width="39" height="39" viewBox="0 0 39 39" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="31" height="27" rx="5"/><path d="M11 6v27M28 6v27M4 13h7M4 19.5h7M4 26h7M28 13h7M28 19.5h7M28 26h7"/><path d="m16.5 14.5 8 5-8 5z" fill="currentColor" stroke="none"/></svg>';
  const REFRESH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7v5h-5"/><path d="M4.9 9a7.5 7.5 0 0 1 12.6-2L20 12M4 17v-5h5"/><path d="M19.1 15a7.5 7.5 0 0 1-12.6 2L4 12"/></svg>';
  const FOLDERS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H10l2 2h6.5A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="M3 9h18"/></svg>';
  const FILTER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6.2 7.1v5.5l-3.6 1.9v-7.4z"/></svg>';
  const EMPTY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 5v14M17 5v14M3 9h4M3 12h4M3 15h4M17 9h4M17 12h4M17 15h4"/><path d="m10.2 9.2 4.6 2.8-4.6 2.8z" fill="currentColor" stroke="none"/></svg>';
  const POSTER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8" cy="9" r="1.4"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/></svg>';

  const FOLDERS = [
    { id: 'planned', includeTypes: ['PLANNED_TO_WATCH'] },
    { id: 'watched', includeTypes: ['WATCHED'] },
    { id: 'rated', includeTypes: ['VOTE'] }
  ];

  const COUNT_WORDS = {
    ru: ['карточка', 'карточки', 'карточек'],
    en: ['card', 'cards', 'cards']
  };

  const MEDIA_WORDS = {
    ru: {
      movie: ['фильм', 'фильма', 'фильмов'],
      tv: ['сериал', 'сериала', 'сериалов']
    },
    en: {
      movie: ['movie', 'movies', 'movies'],
      tv: ['series', 'series', 'series']
    }
  };

  const GENRES_EN = {
    'драма': 'Drama',
    'комедия': 'Comedy',
    'триллер': 'Thriller',
    'фантастика': 'Sci-Fi',
    'боевик': 'Action',
    'мелодрама': 'Romance',
    'ужасы': 'Horror',
    'приключения': 'Adventure',
    'криминал': 'Crime',
    'детектив': 'Mystery',
    'мультфильм': 'Animation',
    'аниме': 'Anime',
    'документальный': 'Documentary',
    'семейный': 'Family',
    'военный': 'War',
    'история': 'History',
    'музыка': 'Music',
    'мюзикл': 'Musical',
    'фэнтези': 'Fantasy',
    'фентези': 'Fantasy',
    'вестерн': 'Western',
    'биография': 'Biography',
    'спорт': 'Sport',
    'короткометражка': 'Short',
    'концерт': 'Concert',
    'реальное тв': 'Reality TV',
    'ток-шоу': 'Talk show',
    'церемония': 'Ceremony',
    'новости': 'News',
    'для взрослых': 'Adult',
    'детский': 'Kids',
    'нуар': 'Noir',
    'драмеди': 'Dramedy'
  };

  const STRINGS = {
    ru: {
      menu_title: 'КиноПолка',
      screen_title: 'КиноПолка',
      eyebrow: 'KINOPOISK × LAMPA',
      subtitle: 'Фильмы и сериалы из публичных списков Kinopoisk — по дате добавления',
      untitled: 'Без названия',
      section_movies: 'Фильмы',
      section_series: 'Сериалы',
      filter_all: 'Все',
      filter_movies: 'Фильмы',
      filter_series: 'Сериалы',
      stat_filter: 'Фильтр',
      stat_profile: 'Профиль',
      stat_of_total: 'из {total}',
      status_refreshing: 'Обновляю список Kinopoisk…',
      status_loading_folder: 'Загружаю «{folder}»…',
      status_folder_progress: '«{folder}»: {done} из {total}',
      status_partial_updated: 'Часть списков не обновилась.',
      status_updated_at: 'обновлено {date}',
      status_today_at: 'сегодня, {time}',
      status_update_failed: 'не удалось обновить',
      status_need_profile: 'Укажите ID публичного профиля Kinopoisk в настройках.',
      status_choose_lists: 'Выберите хотя бы один список Kinopoisk.',
      status_no_items: 'Списки ещё не загружены — нажмите «Обновить» в верхней панели.',
      status_no_type: 'В выбранных списках нет записей этого типа.',
      badge_series: 'Сериал',
      rating_prefix: 'КП',
      profile_not_set: 'не задан',
      head_folders: 'Выбрать списки Kinopoisk',
      head_filter: 'Фильтр: все, фильмы или сериалы',
      head_refresh: 'Обновить списки Kinopoisk',
      filter_picker_title: 'Фильтр КиноПолки',
      folders_picker_title: 'Списки Kinopoisk',
      cache_count: 'Записей в кэше: {count}',
      folder_planned: 'Буду смотреть',
      folder_watched: 'Просмотрено',
      folder_rated: 'Оценено',
      empty_title: 'Пока нечего показать',
      empty_error_title: 'Не удалось загрузить списки',
      empty_no_profile: 'Укажите ID публичного профиля Kinopoisk в настройках КиноПолки.',
      empty_no_selected: 'Выберите хотя бы один список Kinopoisk в настройках или в верхней панели.',
      empty_no_cache: 'Списки ещё не загружены. Нажмите «Обновить» в верхней панели.',
      empty_loading: 'Загружаю списки Kinopoisk…',
      empty_no_type: 'В выбранных списках нет записей этого типа. Нажмите «Фильтр» сверху, чтобы показать остальные.',
      toast_searching_card: 'Ищу карточку в каталоге Lampa…',
      toast_no_exact_card: 'Точную карточку не нашёл. Открыл поиск Lampa по «{title}».',
      search_activity_title: 'Поиск в каталоге Lampa · {title}',
      toast_already_refreshing: 'КиноПолка уже обновляется.',
      toast_lists_refreshed: 'КиноПолка: списки обновлены.',
      toast_plugin_partial: 'КиноПолка: часть списков не обновилась. {error}',
      toast_prefix_error: 'КиноПолка: {error}',
      error_generic: 'Не удалось обновить список. Попробуйте позже.',
      error_profile_invalid: 'Укажите ID или имя публичного профиля Kinopoisk, например kino_demo.',
      error_no_reguest: 'Эта версия Lampa не поддерживает сетевые запросы плагина.',
      error_no_selected: 'Сначала выберите хотя бы один список.',
      error_bad_response: 'Kinopoisk вернул нечитаемый ответ.',
      error_private: 'Профиль Kinopoisk закрыт или недоступен. Откройте его для всех и повторите обновление.',
      error_format: 'Kinopoisk изменил формат списка. Попробуйте позже.',
      error_not_found: 'Профиль не найден или список недоступен без входа. Проверьте публичность профиля.',
      error_rate_limit: 'Kinopoisk временно ограничил запросы. Повторите позже.',
      error_cors: 'Kinopoisk не отдаёт списки браузерным клиентам Lampa, включая LG webOS (ограничение CORS). Укажите CORS-прокси в настройках КиноПолки — инструкция есть в README на GitHub.',
      error_proxy: 'Не удалось подключиться к CORS-прокси. Проверьте адрес прокси в настройках КиноПолки.',
      error_network: 'Не удалось подключиться к Kinopoisk. Проверьте интернет и публичность профиля.',
      error_changed: 'Список изменился во время загрузки. Повторите обновление.',
      error_too_many: 'Список больше 5000 записей; остановил загрузку, чтобы не перегружать Lampa.',
      error_incomplete: 'Kinopoisk вернул неполный список. Попробуйте ещё раз.',
      favorites_title: 'Избранное',
      favorite_plugin_name: 'Добавить в избранное Lampa',
      fav_book: 'Закладки',
      fav_like: 'Нравится',
      fav_wath: 'Позже',
      fav_history: 'История просмотров',
      fav_look: 'Смотрю',
      fav_viewed: 'Просмотрено',
      fav_scheduled: 'Запланировано',
      fav_continued: 'Продолжение следует',
      fav_thrown: 'Брошено',
      fav_added: 'Добавлено в «{title}».',
      fav_removed: 'Удалено из «{title}».',
      fav_unsupported: 'Эта версия Lampa не поддерживает управление категориями избранного.',
      fav_not_found: 'Не нашёл точную карточку «{title}» в каталоге Lampa.',
      settings_component_name: 'КиноПолка',
      settings_profile_name: 'ID профиля Kinopoisk',
      settings_profile_desc: 'Введите имя из адреса после /user/, например kino_demo. Профиль должен быть публичным.',
      settings_profile_placeholder: 'например, kino_demo',
      settings_language_name: 'Язык плагина',
      settings_language_desc: 'Автоматически определяет язык Lampa или задаёт русский/английский для КиноПолки.',
      language_auto: 'Как в Lampa',
      language_ru: 'Русский',
      language_en: 'English',
      settings_proxy_name: 'CORS-прокси для webOS и браузера',
      settings_proxy_desc: 'Необязательно. Адрес вашего Cloudflare Worker или другого прокси, который добавляет CORS-заголовки. Нужен для LG webOS и браузерных клиентов: вставьте адрес вида https://kinopolka-proxy.NAME.workers.dev или шаблон с {url}. Инструкция — в README на GitHub.',
      settings_proxy_placeholder: 'https://kinopolka-proxy.NAME.workers.dev',
      settings_refresh_name: 'Автообновление',
      settings_refresh_desc: 'Список обновляется на устройстве, пока запущена Lampa.',
      refresh_1: 'Каждый час',
      refresh_3: 'Каждые 3 часа',
      refresh_6: 'Каждые 6 часов',
      refresh_12: 'Каждые 12 часов',
      refresh_24: 'Раз в сутки',
      settings_folders_name: 'Выбрать списки',
      settings_folders_desc: 'Отметьте разделы Kinopoisk, которые нужно показывать в КиноПолке.',
      settings_refresh_action_name: 'Обновить сейчас',
      settings_refresh_action_desc: 'Загрузить выбранные списки прямо из Kinopoisk.',
      settings_about_name: 'О плагине',
      settings_about_desc: 'КиноПолка показывает публичные списки Kinopoisk в Lampa. Создатель: {author}. Сервер и вход не нужны. На Android список загружается напрямую; на LG webOS и в браузере укажите CORS-прокси в настройках. Версия {version}.'
    },
    en: {
      menu_title: 'Kinopolka',
      screen_title: 'Kinopolka',
      eyebrow: 'KINOPOISK × LAMPA',
      subtitle: 'Movies and TV series from public Kinopoisk lists — ordered by date added',
      untitled: 'Untitled',
      section_movies: 'Movies',
      section_series: 'TV Series',
      filter_all: 'All',
      filter_movies: 'Movies',
      filter_series: 'TV Series',
      stat_filter: 'Filter',
      stat_profile: 'Profile',
      stat_of_total: 'of {total}',
      status_refreshing: 'Refreshing the Kinopoisk list…',
      status_loading_folder: 'Loading “{folder}”…',
      status_folder_progress: '“{folder}”: {done} of {total}',
      status_partial_updated: 'Some lists failed to refresh.',
      status_updated_at: 'updated {date}',
      status_today_at: 'today, {time}',
      status_update_failed: 'update failed',
      status_need_profile: 'Set a public Kinopoisk profile ID in the settings.',
      status_choose_lists: 'Select at least one Kinopoisk list.',
      status_no_items: 'Lists are not loaded yet — press Refresh in the top bar.',
      status_no_type: 'No items of this type in the selected lists.',
      badge_series: 'Series',
      rating_prefix: 'KP',
      profile_not_set: 'not set',
      head_folders: 'Choose Kinopoisk lists',
      head_filter: 'Filter: all, movies or TV series',
      head_refresh: 'Refresh Kinopoisk lists',
      filter_picker_title: 'Kinopolka filter',
      folders_picker_title: 'Kinopoisk lists',
      cache_count: 'Cached items: {count}',
      folder_planned: 'Plan to watch',
      folder_watched: 'Watched',
      folder_rated: 'Rated',
      empty_title: 'Nothing to show yet',
      empty_error_title: 'Could not load the lists',
      empty_no_profile: 'Set a public Kinopoisk profile ID in the Kinopolka settings.',
      empty_no_selected: 'Select at least one Kinopoisk list in the settings or in the top bar.',
      empty_no_cache: 'Lists are not loaded yet. Press Refresh in the top bar.',
      empty_loading: 'Loading Kinopoisk lists…',
      empty_no_type: 'No items of this type in the selected lists. Use Filter in the top bar to show the rest.',
      toast_searching_card: 'Looking for a card in the Lampa catalog…',
      toast_no_exact_card: 'No exact match found. Opened Lampa search for “{title}”.',
      search_activity_title: 'Search in Lampa catalog · {title}',
      toast_already_refreshing: 'Kinopolka is already refreshing.',
      toast_lists_refreshed: 'Kinopolka: lists refreshed.',
      toast_plugin_partial: 'Kinopolka: some lists failed to refresh. {error}',
      toast_prefix_error: 'Kinopolka: {error}',
      error_generic: 'Could not refresh the list. Please try again later.',
      error_profile_invalid: 'Enter a public Kinopoisk profile ID or name, for example kino_demo.',
      error_no_reguest: 'This Lampa version does not support plugin network requests.',
      error_no_selected: 'Select at least one list first.',
      error_bad_response: 'Kinopoisk returned an unreadable response.',
      error_private: 'The Kinopoisk profile is private or unavailable. Make it public and refresh again.',
      error_format: 'Kinopoisk changed the list format. Please try again later.',
      error_not_found: 'Profile not found or the list is unavailable without signing in. Check that the profile is public.',
      error_rate_limit: 'Kinopoisk temporarily limited requests. Please try again later.',
      error_cors: 'Kinopoisk does not allow direct requests from browser-based Lampa clients, including LG webOS (CORS). Set a CORS proxy in the Kinopolka settings — see the README on GitHub for setup.',
      error_proxy: 'Could not reach the CORS proxy. Check the proxy URL in the Kinopolka settings.',
      error_network: 'Could not connect to Kinopoisk. Check the internet connection and that the profile is public.',
      error_changed: 'The list changed while loading. Please refresh again.',
      error_too_many: 'The list is larger than 5000 items; loading stopped to avoid overloading Lampa.',
      error_incomplete: 'Kinopoisk returned an incomplete list. Please try again.',
      favorites_title: 'Favorites',
      favorite_plugin_name: 'Add to Lampa favorites',
      fav_book: 'Bookmarks',
      fav_like: 'Liked',
      fav_wath: 'Watch later',
      fav_history: 'Watch history',
      fav_look: 'Watching',
      fav_viewed: 'Watched',
      fav_scheduled: 'Scheduled',
      fav_continued: 'Continuing',
      fav_thrown: 'Dropped',
      fav_added: 'Added to “{title}”.',
      fav_removed: 'Removed from “{title}”.',
      fav_unsupported: 'This Lampa version does not support managing favorite categories.',
      fav_not_found: 'Could not find an exact card for “{title}” in the Lampa catalog.',
      settings_component_name: 'Kinopolka',
      settings_profile_name: 'Kinopoisk profile ID',
      settings_profile_desc: 'Enter the name after /user/ in the profile URL, for example kino_demo. The profile must be public.',
      settings_profile_placeholder: 'e.g. kino_demo',
      settings_language_name: 'Plugin language',
      settings_language_desc: 'Follows the Lampa language automatically or forces Russian/English for Kinopolka.',
      language_auto: 'Same as Lampa',
      language_ru: 'Russian',
      language_en: 'English',
      settings_proxy_name: 'CORS proxy for webOS & browser',
      settings_proxy_desc: 'Optional. URL of your Cloudflare Worker or another proxy that adds CORS headers. Required on LG webOS and browser clients: paste an address like https://kinopolka-proxy.NAME.workers.dev or a template containing {url}. Setup guide — in the README on GitHub.',
      settings_proxy_placeholder: 'https://kinopolka-proxy.NAME.workers.dev',
      settings_refresh_name: 'Auto-refresh',
      settings_refresh_desc: 'The list is refreshed by the device while Lampa is running.',
      refresh_1: 'Every hour',
      refresh_3: 'Every 3 hours',
      refresh_6: 'Every 6 hours',
      refresh_12: 'Every 12 hours',
      refresh_24: 'Once a day',
      settings_folders_name: 'Choose lists',
      settings_folders_desc: 'Select the Kinopoisk sections to show in Kinopolka.',
      settings_refresh_action_name: 'Refresh now',
      settings_refresh_action_desc: 'Load the selected lists directly from Kinopoisk.',
      settings_about_name: 'About',
      settings_about_desc: 'Kinopolka shows public Kinopoisk lists in Lampa. Author: {author}. No server or sign-in required. On Android the list loads directly; on LG webOS and in browsers set a CORS proxy in the settings. Version {version}.'
    }
  };

  let autoTimer = null;
  let refreshPromise = null;
  let retryAfter = 0;
  let lastError = null;
  let progress = null;
  let favoritePluginAction = null;

  function getLanguage() {
    let explicit = 'auto';
    try { explicit = String(Lampa.Storage.get(LANGUAGE_KEY, 'auto') || 'auto').toLowerCase(); } catch {}
    if (explicit === 'ru' || explicit === 'en') return explicit;
    let lampa = 'ru';
    try { lampa = String(Lampa.Storage.get('language', 'ru') || 'ru').toLowerCase(); } catch {}
    return lampa.indexOf('en') === 0 ? 'en' : 'ru';
  }

  function t(key, vars) {
    const lang = getLanguage();
    let text = (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.ru[key] || key;
    if (vars) {
      Object.keys(vars).forEach((name) => {
        text = text.split('{' + name + '}').join(String(vars[name]));
      });
    }
    return text;
  }

  function pluralWord(count, forms) {
    const n = Math.abs(Number(count) || 0);
    const lastTwo = n % 100;
    const last = n % 10;
    if (lastTwo >= 11 && lastTwo <= 14) return forms[2];
    if (last === 1) return forms[0];
    if (last >= 2 && last <= 4) return forms[1];
    return forms[2];
  }

  function folderTitle(id) {
    return t('folder_' + id);
  }

  function localizedGenres(genres) {
    if (!Array.isArray(genres)) return [];
    const lang = getLanguage();
    return genres.map((genre) => {
      const name = String(genre || '').trim();
      if (!name) return '';
      if (lang === 'en') {
        const translated = GENRES_EN[name.toLocaleLowerCase('ru-RU')];
        if (translated) return translated;
      }
      return name;
    }).filter(Boolean);
  }

  function createError(key, vars) {
    const error = new Error(t(key, vars));
    error.kinopolkaKey = key;
    error.kinopolkaVars = vars || null;
    return error;
  }

  function errorMessage(error) {
    if (!error) return '';
    if (error.kinopolkaKey) return t(error.kinopolkaKey, error.kinopolkaVars);
    return error.message || t('error_generic');
  }

  function isAndroid() {
    return !!(Lampa.Platform && Lampa.Platform.is('android') && Lampa.Reguest);
  }

  function getProxyValue() {
    try { return String(Lampa.Storage.field(PROXY_FIELD) || '').trim(); } catch { return ''; }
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

  function getProfileAlias() {
    const value = String(Lampa.Storage.field('kinopolka_profile') || DEFAULT_PROFILE).trim();
    const match = value.match(/(?:^|\/)user\/([^/?#]+)/i);
    let alias = match ? match[1] : value.replace(/^@/, '');
    try { alias = decodeURIComponent(alias).trim(); } catch {}
    if (!/^[a-z0-9][a-z0-9._-]{0,63}$/i.test(alias)) {
      throw createError('error_profile_invalid');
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
      catch { throw createError('error_bad_response'); }
    }
    if (Array.isArray(json && json.errors) && json.errors.length) {
      const message = json.errors.map((error) => String(error && error.message || '')).join(' ');
      if (/private|access denied|forbidden|not found|profile/i.test(message)) {
        throw createError('error_private');
      }
      throw createError('error_format');
    }
    const result = json && json.data && json.data.userProfileBySocialAlias && json.data.userProfileBySocialAlias.userData && json.data.userProfileBySocialAlias.userData.movieReactions;
    if (!result || !Array.isArray(result.items)) {
      if (json && (json.error || json.message)) throw createError('error_bad_response');
      throw createError('error_not_found');
    }
    return result;
  }

  function requestPage(variables) {
    return new Promise((resolve, reject) => {
      const proxy = getProxyValue();
      const body = {
        operationName: QUERY_NAME,
        query: WEBSITE_QUERY,
        variables
      };
      let url = API_URL;
      let headers = {
        'Content-Type': 'application/json',
        'service-id': '25',
        'source-id': '1',
        'Origin': 'https://www.kinopoisk.ru',
        'Referer': 'https://www.kinopoisk.ru/',
        'x-preferred-language': 'ru'
      };
      if (proxy) {
        if (proxy.indexOf('{url}') >= 0) {
          // Generic CORS proxy: target URL goes into the template, Kinopoisk headers stay in the request.
          url = proxy.split('{url}').join(encodeURIComponent(API_URL));
          headers = {
            'Content-Type': 'application/json',
            'service-id': '25',
            'source-id': '1',
            'x-preferred-language': 'ru'
          };
        } else {
          // Own proxy endpoint (Cloudflare Worker from proxy/cloudflare-worker.js) adds Kinopoisk headers itself.
          url = proxy;
          headers = { 'Content-Type': 'application/json' };
        }
      }
      const request = new Lampa.Reguest();
      request.timeout(45000);
      // On Android the native bridge takes the object itself; Lampa's jQuery client needs a JSON string,
      // otherwise jQuery form-encodes the body and Kinopoisk rejects the request.
      const payload = isAndroid() ? body : JSON.stringify(body);
      request.native(
        url,
        (data) => {
          try { resolve(parseResponse(data)); }
          catch (error) { reject(error); }
        },
        (error) => {
          const status = Number(error && error.status || 0);
          if (status === 429) reject(createError('error_rate_limit'));
          else if (typeof navigator !== 'undefined' && navigator.onLine === false) reject(createError('error_network'));
          else if (proxy) reject(createError('error_proxy'));
          else if (!isAndroid()) reject(createError('error_cors'));
          else reject(createError('error_network'));
        },
        payload,
        {
          method: 'POST',
          type: 'POST',
          timeout: 45000,
          headers
        }
      );
    });
  }

  function mapItem(item, folderId, position) {
    const movie = item && item.movie;
    if (!movie || !movie.id) return null;
    const series = /Series|Show/i.test(movie.__typename || '');
    const year = movie.productionYear || (movie.releaseYears && movie.releaseYears.start) || '';
    const ratingValue = movie.rating && movie.rating.kinopoisk && movie.rating.kinopoisk.value;
    const rating = Number(ratingValue);
    const genres = Array.isArray(movie.genres)
      ? movie.genres.map((genre) => {
          if (!genre) return '';
          return typeof genre === 'string' ? genre : (genre.name || '');
        }).filter(Boolean)
      : [];
    return {
      id: String(movie.id),
      title: (movie.title && (movie.title.russian || movie.title.original)) || '',
      originalTitle: (movie.title && movie.title.original) || '',
      year: year ? String(year) : '',
      mediaType: series ? 'tv' : 'movie',
      poster: (movie.poster && movie.poster.avatarsUrl) || '',
      folder: folderId,
      kinopoiskPosition: Number(position) || 0,
      rating: Number.isFinite(rating) ? rating : 0,
      genres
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
      else if (Number(response.total) !== total) throw createError('error_changed');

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
      if (offset >= MAX_ITEMS && offset < total) throw createError('error_too_many');
      await new Promise((resolve) => setTimeout(resolve, 300));
    }

    if (records.length < total && total <= MAX_ITEMS) throw createError('error_incomplete');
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
    if (!Lampa.Reguest) throw createError('error_no_reguest');

    const alias = getProfileAlias();
    const selected = readSelected();
    if (!selected.length) throw createError('error_no_selected');

    progress = { key: 'status_refreshing' };

    refreshPromise = (async () => {
      const cache = readCache(alias);
      let success = 0;
      const errors = [];
      for (const id of selected) {
        const folder = FOLDERS.find((item) => item.id === id);
        if (!folder) continue;
        const title = folderTitle(id);
        progress = { key: 'status_loading_folder', vars: { folder: title } };
        try {
          const result = await fetchFolder(alias, folder, (done, total) => {
            progress = { key: 'status_folder_progress', vars: { folder: title, done, total } };
          });
          cache.folders[id] = {
            title,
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
      lastError = errors.length ? errors[0] : null;
      retryAfter = errors.length ? Date.now() + 15 * 60 * 1000 : 0;
      progress = errors.length ? { key: 'status_partial_updated' } : null;
      if (success) refreshVisibleScreen();
      return cache;
    })().catch((error) => {
      lastError = error;
      retryAfter = Date.now() + 15 * 60 * 1000;
      progress = null;
      throw error;
    }).finally(() => {
      refreshPromise = null;
      progress = null;
    });

    return refreshPromise;
  }

  function refreshIfStale(force) {
    if (!Lampa.Reguest) return;
    if (force) retryAfter = 0;
    else if (Date.now() < retryAfter) return;
    let alias;
    try { alias = getProfileAlias(); }
    catch (error) { lastError = error; return; }
    if (force || cacheIsStale(alias)) refreshLists().catch(() => {});
  }

  function scheduleAutoRefresh() {
    if (autoTimer) clearInterval(autoTimer);
    refreshIfStale(false);
    autoTimer = setInterval(() => refreshIfStale(false), 60000);
  }

  function refreshVisibleScreen() {
    const active = Lampa.Activity && Lampa.Activity.active && Lampa.Activity.active();
    const component = active && active.component === 'kinopolka_screen' && active.activity && active.activity.component;
    if (component && typeof component.refreshContent === 'function') component.refreshContent();
    else if (active && active.component === 'kinopolka_screen' && active.activity && typeof active.activity.refresh === 'function') active.activity.refresh();
  }

  function getCurrentControllerName() {
    try {
      const enabled = Lampa.Controller && Lampa.Controller.enabled && Lampa.Controller.enabled();
      return enabled && enabled.name ? enabled.name : 'content';
    } catch { return 'content'; }
  }

  function showFolderPicker(onClose) {
    const alias = (() => { try { return getProfileAlias(); } catch { return ''; } })();
    const cache = alias ? readCache(alias) : blankCache('');
    const items = FOLDERS.map((folder) => ({
      id: folder.id,
      title: folderTitle(folder.id),
      subtitle: t('cache_count', { count: ((cache.folders[folder.id] && cache.folders[folder.id].total) || 0) }),
      checkbox: true,
      checked: readSelected().includes(folder.id),
      onCheck: () => {
        const ids = items.filter((item) => item.checked).map((item) => item.id);
        saveSelected(ids);
        if (ids.length) refreshIfStale(false);
      }
    }));
    const controller = getCurrentControllerName();
    let restored = false;
    const restore = () => {
      if (restored) return;
      restored = true;
      try { Lampa.Controller.toggle(controller); } catch {}
    };
    Lampa.Select.show({
      title: t('folders_picker_title'),
      items,
      nohide: true,
      onBack: () => {
        restore();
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
    const title = item.title || t('untitled');
    Lampa.Activity.push({
      url: 'search/' + type,
      title: t('search_activity_title', { title }),
      component: 'category_full',
      page: 1,
      query: encodeURIComponent(title),
      source: 'tmdb'
    });
  }

  function openFullCard(item) {
    Lampa.Noty.show(t('toast_searching_card'));
    searchLampaCard(item, (card, type) => {
      if (!card) {
        Lampa.Noty.show(t('toast_no_exact_card', { title: item.title || t('untitled') }));
        openLampaSearch(item);
        return;
      }
      card.kinopolka_item = item;
      Lampa.Activity.push({
        url: '',
        title: card.title || card.name || item.title || t('untitled'),
        component: 'full',
        card,
        id: card.id,
        method: type,
        source: 'tmdb'
      });
    });
  }

  function showFavoritePicker(item, currentCard) {
    const categories = ['book', 'like', 'wath', 'history', 'look', 'viewed', 'scheduled', 'continued', 'thrown'];
    const checkboxes = ['book', 'like', 'wath', 'history'];
    const marks = ['look', 'viewed', 'scheduled', 'continued', 'thrown'];
    const controller = getCurrentControllerName();
    let restored = false;
    const restore = () => {
      if (restored) return;
      restored = true;
      try { Lampa.Controller.toggle(controller); } catch {}
    };
    const open = (card) => {
      if (!card || !Lampa.Favorite || typeof Lampa.Favorite.toggle !== 'function') {
        Lampa.Noty.show(t('fav_unsupported'));
        return;
      }
      const savedCard = Object.assign({}, card, { source: card.source || 'tmdb' });
      let status = {};
      try { status = typeof Lampa.Favorite.check === 'function' ? (Lampa.Favorite.check(savedCard) || {}) : {}; } catch {}
      const entries = categories.map((where) => {
        const title = t('fav_' + where);
        const entry = { title, where };
        if (checkboxes.includes(where)) {
          entry.checkbox = true;
          entry.checked = Boolean(status[where]);
          entry.onCheck = () => {
            const added = Boolean(Lampa.Favorite.toggle(where, savedCard));
            entry.checked = added;
            Lampa.Noty.show(added ? t('fav_added', { title }) : t('fav_removed', { title }));
          };
        }
        return entry;
      });
      Lampa.Select.show({
        title: t('favorites_title'),
        items: entries,
        nohide: true,
        onSelect: (choice) => {
          if (!choice || !marks.includes(choice.where)) return;
          const added = Boolean(Lampa.Favorite.toggle(choice.where, savedCard));
          if (Lampa.Select && typeof Lampa.Select.close === 'function') Lampa.Select.close();
          else restore();
          Lampa.Noty.show(added ? t('fav_added', { title: choice.title }) : t('fav_removed', { title: choice.title }));
        },
        onBack: restore
      });
    };

    if (currentCard && currentCard.source === 'tmdb') open(currentCard);
    else if (item) {
      Lampa.Noty.show(t('toast_searching_card'));
      searchLampaCard(item, (card) => {
        if (card) open(card);
        else Lampa.Noty.show(t('fav_not_found', { title: item.title || t('untitled') }));
      });
    }
  }

  function registerFavoritePluginAction() {
    if (favoritePluginAction || !Lampa.Manifest) return;
    favoritePluginAction = {
      type: 'video',
      name: t('favorite_plugin_name'),
      onContextMenu: () => ({ title: t('favorite_plugin_name') }),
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

  function refreshFavoritePluginAction() {
    if (!favoritePluginAction) return;
    unregisterFavoritePluginAction();
    registerFavoritePluginAction();
  }

  function triggerRefreshFromSettings() {
    if (refreshPromise) return Lampa.Noty.show(t('toast_already_refreshing'));
    lastError = null;
    progress = { key: 'status_refreshing' };
    refreshLists().then(() => {
      Lampa.Noty.show(lastError ? t('toast_plugin_partial', { error: errorMessage(lastError) }) : t('toast_lists_refreshed'));
    }).catch((error) => Lampa.Noty.show(t('toast_prefix_error', { error: errorMessage(error) })));
  }

  function registerMenu() {
    const menu = $('.menu .menu__list').eq(0);
    if (!menu.length) return;
    const title = t('menu_title');
    const existing = menu.find('.kinopolka-menu__item').first();
    if (existing.length) {
      existing.find('.menu__text').text(title);
      return;
    }
    const open = () => Lampa.Activity.push({ url: '', title: t('screen_title'), component: 'kinopolka_screen' });
    if (Lampa.Menu && typeof Lampa.Menu.addButton === 'function') {
      const button = Lampa.Menu.addButton(ICON, title, open);
      if (button && button.addClass) {
        button.addClass('kinopolka-menu__item');
        button.find('.menu__text').text(title);
        button.find('.menu__ico').addClass('kinopolka-menu__icon');
      }
    } else {
      const button = $('<li class="menu__item selector kinopolka-menu__item"><div class="menu__ico kinopolka-menu__icon">' + ICON + '</div><div class="menu__text"></div></li>');
      button.find('.menu__text').text(title);
      button.on('hover:enter', open);
      menu.append(button);
    }
  }

  function formatUpdated(timestamp) {
    const lang = getLanguage();
    const locale = lang === 'en' ? 'en-US' : 'ru-RU';
    const date = new Date(Number(timestamp) || 0);
    if (!Number.isFinite(date.getTime())) return '';
    const now = new Date();
    try {
      const time = date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
      const sameDay = date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
      if (sameDay) return t('status_today_at', { time });
      const options = { day: 'numeric', month: 'short' };
      if (date.getFullYear() !== now.getFullYear()) options.year = 'numeric';
      return date.toLocaleDateString(locale, options) + ', ' + time;
    } catch {
      return date.toLocaleString();
    }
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
      .kinopolka-activity-body{height:100%!important;overflow:hidden!important}

      .kinopolka-screen{--kp-ink:#f5f3ff;--kp-muted:rgba(228,225,246,.62);--kp-dim:rgba(228,225,246,.42);--kp-amber:#ffd18a;--kp-coral:#f48c68;--kp-violet:#a78bff;--kp-mint:#9be6c0;--kp-rose:#ff9b91;position:relative;box-sizing:border-box;height:100%;min-height:0;display:flex;flex-direction:column;padding:1.15rem 0 0;color:var(--kp-ink);overflow:hidden;font-family:"Inter","Segoe UI","Roboto","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;text-align:left;isolation:isolate}
      .kinopolka-screen *,.kinopolka-screen *:before,.kinopolka-screen *:after{box-sizing:border-box}
      .kinopolka-screen:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;z-index:-1;pointer-events:none;background:radial-gradient(80rem 36rem at 82% -12%,rgba(112,82,232,.18) 0%,rgba(112,82,232,0) 62%),linear-gradient(180deg,rgba(10,11,20,.82) 0%,rgba(10,11,20,.68) 42%,rgba(10,11,20,.84) 100%)}

      .kinopolka-hero{position:relative;flex:0 0 auto;margin:0 3.2vw;border-radius:1.4rem;overflow:hidden;background:linear-gradient(116deg,#191a30 0%,#141527 46%,#201940 100%);border:1px solid rgba(255,255,255,.085);box-shadow:0 1.4rem 3rem rgba(3,4,12,.45),inset 0 1px 0 rgba(255,255,255,.075);animation:kinopolka-rise .45s cubic-bezier(.2,.7,.2,1) both}
      .kinopolka-hero__aurora{position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;background:radial-gradient(24rem 15rem at 92% -18%,rgba(139,108,255,.5) 0%,rgba(139,108,255,0) 70%),radial-gradient(20rem 12rem at 68% 128%,rgba(255,152,104,.32) 0%,rgba(255,152,104,0) 70%)}
      .kinopolka-hero__grid{position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;opacity:.55;background-image:linear-gradient(rgba(255,255,255,.032) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.032) 1px,transparent 1px);background-size:3.2rem 3.2rem;background-position:right top}
      .kinopolka-hero__inner{position:relative;display:flex;align-items:center;justify-content:space-between;padding:1.25rem 1.65rem .95rem}
      .kinopolka-hero__brand{display:flex;align-items:center;flex:1 1 auto;min-width:0}
      .kinopolka-hero__logo{flex:0 0 auto;width:4.15rem;height:4.15rem;border-radius:1.2rem;display:flex;align-items:center;justify-content:center;color:#1a1330;background:linear-gradient(140deg,#ffe3b0 0%,#ffc16b 34%,#f48c68 68%,#a78bff 128%);box-shadow:0 .7rem 1.7rem rgba(244,140,104,.28),inset 0 1px 0 rgba(255,255,255,.6)}
      .kinopolka-hero__logo svg{display:block;width:2.4rem;height:2.4rem}
      .kinopolka-hero__copy{padding-left:1.15rem;min-width:0}
      .kinopolka-hero__eyebrow{display:block;font-size:.67rem;line-height:1;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:var(--kp-amber);opacity:.94;white-space:nowrap}
      .kinopolka-hero__title{margin:.42rem 0 0;font-size:2.2rem;line-height:1;font-weight:800;letter-spacing:-.035em;color:#fff;white-space:nowrap}
      .kinopolka-hero__subtitle{margin:.45rem 0 0;font-size:.86rem;line-height:1.35;color:var(--kp-muted);max-width:35rem;font-weight:450}

      .kinopolka-hero__stats{display:flex;align-items:stretch;flex:0 0 auto;margin-left:1.5rem}
      .kinopolka-stat{display:flex;flex-direction:column;justify-content:center;min-height:4.15rem;padding:.55rem 1.1rem;margin-left:.6rem;border-radius:1.05rem;background:rgba(255,255,255,.052);border:1px solid rgba(255,255,255,.085);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
      .kinopolka-stat--count{flex-direction:row;align-items:center;padding:.5rem 1.25rem .5rem 1.15rem}
      .kinopolka-stat__value{font-size:2.05rem;line-height:1;font-weight:800;letter-spacing:-.03em;color:var(--kp-amber);font-variant-numeric:tabular-nums;margin-right:.75rem;background:linear-gradient(120deg,#ffe2ab 0%,#ffb27c 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
      .kinopolka-stat__stack{display:flex;flex-direction:column;justify-content:center;min-width:0}
      .kinopolka-stat__label{font-size:.8rem;line-height:1.15;font-weight:700;color:#fff;white-space:nowrap}
      .kinopolka-stat__sub{margin-top:.24rem;font-size:.66rem;line-height:1.15;color:var(--kp-dim);white-space:nowrap}
      .kinopolka-stat__kicker{font-size:.6rem;line-height:1;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--kp-dim);margin-bottom:.42rem;white-space:nowrap}
      .kinopolka-stat__text{font-size:.84rem;line-height:1.15;font-weight:700;color:#fff;white-space:nowrap;max-width:11.5rem;overflow:hidden;text-overflow:ellipsis}
      .kinopolka-stat--filter .kinopolka-stat__text{color:var(--kp-amber)}
      .kinopolka-stat--profile .kinopolka-stat__text{color:#e9e4ff}

      .kinopolka-hero__foot{position:relative;display:flex;align-items:center;min-height:1.9rem;padding:.34rem 1.65rem .6rem;font-size:.75rem;line-height:1.2;color:var(--kp-muted)}
      .kinopolka-hero__dot{flex:0 0 auto;width:.44rem;height:.44rem;border-radius:50%;margin-right:.55rem;background:var(--kp-mint);box-shadow:0 0 .55rem rgba(155,230,192,.7)}
      .kinopolka-hero__status{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .kinopolka-hero.is-refreshing .kinopolka-hero__dot{background:var(--kp-amber);box-shadow:0 0 .6rem rgba(255,209,138,.85);animation:kinopolka-pulse 1.1s ease-in-out infinite}
      .kinopolka-hero.is-idle .kinopolka-hero__dot{background:rgba(255,255,255,.3);box-shadow:none}
      .kinopolka-hero.is-error .kinopolka-hero__dot{background:var(--kp-rose);box-shadow:0 0 .6rem rgba(255,155,145,.75)}
      .kinopolka-hero.is-error .kinopolka-hero__status{color:#ffc0b8}
      .kinopolka-hero__progress{position:absolute;left:0;right:0;bottom:0;height:.18rem;overflow:hidden;opacity:0;transition:opacity .25s ease;pointer-events:none}
      .kinopolka-hero.is-refreshing .kinopolka-hero__progress{opacity:1}
      .kinopolka-hero__progress:after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:38%;background:linear-gradient(90deg,rgba(255,209,138,0),#ffd18a 35%,#a78bff 100%);animation:kinopolka-progress 1.35s cubic-bezier(.45,.05,.35,1) infinite}
      @keyframes kinopolka-rise{from{opacity:0;transform:translateY(.55rem)}to{opacity:1;transform:none}}
      @keyframes kinopolka-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.78)}}
      @keyframes kinopolka-progress{0%{left:-40%}100%{left:104%}}

      .kinopolka-notice{flex:0 0 auto;display:none;align-items:flex-start;margin:.8rem 3.2vw 0;padding:.65rem 1rem;border-radius:.95rem;background:rgba(255,155,145,.09);border:1px solid rgba(255,155,145,.24);color:#ffc8c0;font-size:.78rem;line-height:1.4}
      .kinopolka-notice.is-visible{display:flex}
      .kinopolka-notice__icon{flex:0 0 auto;width:1.15rem;height:1.15rem;border-radius:50%;display:flex;align-items:center;justify-content:center;margin-right:.6rem;margin-top:.04rem;background:rgba(255,155,145,.22);color:#ffb8ad;font-size:.7rem;font-weight:800;line-height:1}
      .kinopolka-notice__text{min-width:0}

      .kinopolka__content{flex:1 1 auto;min-height:0;position:relative;margin-top:.95rem}
      .kinopolka__content:before{content:"";position:absolute;left:0;right:0;top:0;height:1.15rem;z-index:2;pointer-events:none;background:linear-gradient(180deg,rgba(10,11,20,.95) 0%,rgba(10,11,20,0) 100%)}
      .kinopolka__content>.scroll{position:absolute;top:0;right:0;bottom:0;left:0;width:auto;height:auto;overflow:hidden}
      .kinopolka__content>.scroll .scroll__content{width:100%}
      .kinopolka__content .scroll__body{width:100%;box-sizing:border-box;padding:.35rem 3.2vw 3rem}
      body.touch-device .kinopolka__content>.scroll{overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch}

      .kinopolka-section{position:relative}
      .kinopolka-section+.kinopolka-section{margin-top:2.15rem}
      .kinopolka-section__head{display:flex;align-items:center;margin:0 0 1.05rem;padding:0 .1rem}
      .kinopolka-section__mark{flex:0 0 auto;width:.3rem;height:1.5rem;border-radius:99px;background:linear-gradient(180deg,#ffd18a 0%,#f48c68 52%,#a78bff 100%);box-shadow:0 0 .8rem rgba(244,140,104,.35)}
      .kinopolka-section__title{flex:0 0 auto;margin:0 0 0 .75rem;font-size:1.45rem;line-height:1.1;font-weight:800;letter-spacing:-.02em;color:#fff}
      .kinopolka-section__count{flex:0 0 auto;margin-left:.7rem;padding:.26rem .62rem;border-radius:999px;font-size:.7rem;line-height:1.15;font-weight:700;letter-spacing:.02em;color:var(--kp-amber);background:rgba(255,209,138,.1);border:1px solid rgba(255,209,138,.2);font-variant-numeric:tabular-nums}
      .kinopolka-section__line{flex:1 1 auto;height:1px;margin-left:1rem;background:linear-gradient(90deg,rgba(255,255,255,.15),rgba(255,255,255,0))}

      .kinopolka-section__grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.85rem 1.15rem;align-items:start}
      .kinopolka-card{position:relative;display:flex;flex-direction:column;min-width:0;border-radius:.95rem;outline:none;cursor:pointer;transform-origin:50% 50%;transition:transform .2s cubic-bezier(.2,.7,.2,1);will-change:transform}
      .kinopolka-card__poster{position:relative;height:0;padding-top:150%;border-radius:.85rem;overflow:hidden;background:linear-gradient(155deg,#27263c 0%,#16161f 100%);border:1px solid rgba(255,255,255,.08);box-shadow:0 .5rem 1.25rem rgba(0,0,0,.32);transition:border-color .2s ease,box-shadow .2s ease}
      .kinopolka-card__placeholder{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.16)}
      .kinopolka-card__placeholder svg{width:2.4rem;height:2.4rem}
      .kinopolka-card__img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .32s ease}
      .kinopolka-card__img.is-loaded{opacity:1}
      .kinopolka-card__shade{position:absolute;left:0;right:0;bottom:0;height:32%;pointer-events:none;background:linear-gradient(180deg,rgba(8,8,16,0) 0%,rgba(8,8,16,.46) 100%)}
      .kinopolka-card__rating{position:absolute;top:.55rem;left:.55rem;z-index:1;font-size:.68rem;line-height:1;font-weight:800;padding:.34rem .48rem;border-radius:.5rem;background:rgba(10,10,18,.8);border:1px solid rgba(255,255,255,.13);color:var(--kp-amber);letter-spacing:.01em}
      .kinopolka-card__rating.is-high{color:var(--kp-mint);border-color:rgba(155,230,192,.28)}
      .kinopolka-card__rating.is-low{color:var(--kp-rose);border-color:rgba(255,155,145,.28)}
      .kinopolka-card__type{position:absolute;top:.55rem;right:.55rem;z-index:1;font-size:.55rem;line-height:1;font-weight:800;letter-spacing:.07em;text-transform:uppercase;padding:.32rem .44rem;border-radius:.45rem;background:rgba(10,10,18,.74);border:1px solid rgba(255,255,255,.12);color:rgba(240,238,255,.86)}
      .kinopolka-card__body{padding:.62rem .12rem 0;min-width:0}
      .kinopolka-card__title{font-size:.92rem;font-weight:650;line-height:1.28;color:#f1effb;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.56em;word-break:break-word;transition:color .2s ease}
      .kinopolka-card__meta{margin-top:.3rem;font-size:.71rem;line-height:1.25;color:var(--kp-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .kinopolka-card.focus{transform:scale(1.05);z-index:3}
      .kinopolka-card.focus .kinopolka-card__poster{border-color:rgba(255,209,138,.9);box-shadow:0 0 0 .12rem rgba(255,209,138,.55),0 0 0 .34rem rgba(167,139,255,.28),0 1.3rem 2.6rem rgba(0,0,0,.62)}
      .kinopolka-card.focus .kinopolka-card__title{color:#fff}
      .kinopolka-card.focus .kinopolka-card__img{filter:brightness(1.06)}
      @media(hover:hover){
        .kinopolka-card:hover{transform:scale(1.05);z-index:3}
        .kinopolka-card:hover .kinopolka-card__poster{border-color:rgba(255,209,138,.9);box-shadow:0 0 0 .12rem rgba(255,209,138,.55),0 0 0 .34rem rgba(167,139,255,.28),0 1.3rem 2.6rem rgba(0,0,0,.62)}
        .kinopolka-card:hover .kinopolka-card__title{color:#fff}
        .kinopolka-card:hover .kinopolka-card__img{filter:brightness(1.06)}
      }

      .kinopolka-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:3.2rem 2rem;max-width:36rem;margin:2rem auto 0;border-radius:1.6rem;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.075);box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
      .kinopolka-empty__icon{width:4.2rem;height:4.2rem;border-radius:1.3rem;display:flex;align-items:center;justify-content:center;margin-bottom:1.1rem;background:linear-gradient(140deg,rgba(255,209,138,.16) 0%,rgba(167,139,255,.2) 100%);border:1px solid rgba(255,255,255,.1);color:var(--kp-amber)}
      .kinopolka-empty__icon svg{width:2rem;height:2rem}
      .kinopolka-empty__title{font-size:1.3rem;font-weight:800;letter-spacing:-.02em;color:#fff;margin-bottom:.5rem}
      .kinopolka-empty__text{font-size:.9rem;line-height:1.55;color:var(--kp-muted);max-width:28rem}

      @media(max-width:1180px){
        .kinopolka-hero__inner{flex-wrap:wrap}
        .kinopolka-hero__subtitle{max-width:30rem}
        .kinopolka-hero__stats{width:100%;margin-left:0;margin-top:1rem}
        .kinopolka-stat--count{flex:1 1 auto}
      }
      @media(max-width:760px){
        .kinopolka-screen{padding-top:.9rem}
        .kinopolka-hero{margin:0 1rem;border-radius:1.1rem}
        .kinopolka-hero__inner{padding:1rem 1rem .8rem}
        .kinopolka-hero__logo{width:3.2rem;height:3.2rem;border-radius:.95rem}
        .kinopolka-hero__logo svg{width:1.85rem;height:1.85rem}
        .kinopolka-hero__copy{padding-left:.8rem}
        .kinopolka-hero__title{font-size:1.6rem}
        .kinopolka-hero__eyebrow{font-size:.58rem;letter-spacing:.18em}
        .kinopolka-hero__subtitle{font-size:.76rem}
        .kinopolka-hero__stats{flex-wrap:wrap}
        .kinopolka-stat{min-height:3.4rem;padding:.45rem .8rem;margin-left:.45rem;margin-top:.45rem}
        .kinopolka-stat--count{flex:1 1 100%;margin-left:0}
        .kinopolka-stat__value{font-size:1.65rem}
        .kinopolka-hero__foot{padding:.3rem 1rem .55rem;font-size:.69rem}
        .kinopolka-notice{margin:.7rem 1rem 0}
        .kinopolka__content .scroll__body{padding:.25rem 1rem 2rem}
        .kinopolka-section__title{font-size:1.2rem}
        .kinopolka-section__grid{gap:1.1rem .55rem}
        .kinopolka-card__title{font-size:.76rem;min-height:2.56em}
        .kinopolka-card__meta{font-size:.6rem}
        .kinopolka-card__rating{font-size:.56rem;padding:.22rem .32rem;top:.32rem;left:.32rem}
        .kinopolka-card__type{font-size:.5rem;padding:.2rem .3rem;top:.32rem;right:.32rem}
      }
      @media(prefers-reduced-motion:reduce){
        .kinopolka-hero,.kinopolka-hero__dot,.kinopolka-hero__progress:after{animation:none!important}
        .kinopolka-card,.kinopolka-card__poster,.kinopolka-card__img{transition:none!important}
      }
    `;
    document.head.appendChild(style);
  }

  function Screen() {
    addStyles();
    const api = this;
    const html = $(
      '<div class="kinopolka-screen">' +
        '<header class="kinopolka-hero">' +
          '<div class="kinopolka-hero__aurora" aria-hidden="true"></div>' +
          '<div class="kinopolka-hero__grid" aria-hidden="true"></div>' +
          '<div class="kinopolka-hero__inner">' +
            '<div class="kinopolka-hero__brand">' +
              '<span class="kinopolka-hero__logo" aria-hidden="true">' + ICON + '</span>' +
              '<div class="kinopolka-hero__copy">' +
                '<span class="kinopolka-hero__eyebrow"></span>' +
                '<h1 class="kinopolka-hero__title"></h1>' +
                '<p class="kinopolka-hero__subtitle"></p>' +
              '</div>' +
            '</div>' +
            '<div class="kinopolka-hero__stats">' +
              '<div class="kinopolka-stat kinopolka-stat--count">' +
                '<span class="kinopolka-stat__value"></span>' +
                '<span class="kinopolka-stat__stack">' +
                  '<span class="kinopolka-stat__label"></span>' +
                  '<span class="kinopolka-stat__sub"></span>' +
                '</span>' +
              '</div>' +
              '<div class="kinopolka-stat kinopolka-stat--filter">' +
                '<span class="kinopolka-stat__kicker"></span>' +
                '<span class="kinopolka-stat__text"></span>' +
              '</div>' +
              '<div class="kinopolka-stat kinopolka-stat--profile">' +
                '<span class="kinopolka-stat__kicker"></span>' +
                '<span class="kinopolka-stat__text"></span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="kinopolka-hero__foot">' +
            '<span class="kinopolka-hero__dot" aria-hidden="true"></span>' +
            '<span class="kinopolka-hero__status" aria-live="polite"></span>' +
            '<span class="kinopolka-hero__progress" aria-hidden="true"></span>' +
          '</div>' +
        '</header>' +
        '<div class="kinopolka-notice" role="alert"><span class="kinopolka-notice__icon" aria-hidden="true">!</span><span class="kinopolka-notice__text"></span></div>' +
        '<div class="kinopolka__content"></div>' +
      '</div>'
    );

    const content = html.find('.kinopolka__content');
    const heroNode = html.find('.kinopolka-hero');
    const statusNode = html.find('.kinopolka-hero__status');
    const eyebrowNode = html.find('.kinopolka-hero__eyebrow');
    const titleNode = html.find('.kinopolka-hero__title');
    const subtitleNode = html.find('.kinopolka-hero__subtitle');
    const countValue = html.find('.kinopolka-stat--count .kinopolka-stat__value');
    const countLabel = html.find('.kinopolka-stat--count .kinopolka-stat__label');
    const countSub = html.find('.kinopolka-stat--count .kinopolka-stat__sub');
    const filterKicker = html.find('.kinopolka-stat--filter .kinopolka-stat__kicker');
    const filterText = html.find('.kinopolka-stat--filter .kinopolka-stat__text');
    const profileKicker = html.find('.kinopolka-stat--profile .kinopolka-stat__kicker');
    const profileText = html.find('.kinopolka-stat--profile .kinopolka-stat__text');
    const noticeNode = html.find('.kinopolka-notice');
    const noticeText = html.find('.kinopolka-notice__text');

    let scroll = null;
    let sections = [];
    let signature = '';
    let counts = { all: 0, movies: 0, series: 0, visible: 0, mode: 'all' };
    let lastCard = null;
    let lastFocusedId = '';
    let lastFocusedSection = '';
    let headButtons = [];
    let pollTimer = null;
    let scrollTimer = 0;
    let screenActivity = null;
    let started = false;
    let building = false;
    let destroyed = false;
    let bodyNode = null;
    let screenLanguage = getLanguage();

    function isContentActive() {
      try { return !!(Lampa.Controller && Lampa.Controller.own && Lampa.Controller.own(api)); }
      catch { return false; }
    }

    function filterModeTitle(mode) {
      if (mode === 'movie') return t('filter_movies');
      if (mode === 'tv') return t('filter_series');
      return t('filter_all');
    }

    function currentItems() {
      let alias;
      try { alias = getProfileAlias(); }
      catch { return []; }
      const cache = readCache(alias);
      const items = new Map();
      readSelected().forEach((id, folderOrder) => {
        const folder = cache.folders[id];
        const list = folder && Array.isArray(folder.items) ? folder.items : [];
        list.forEach((item, index) => {
          if (!item || !item.id) return;
          const previous = items.get(item.id);
          if (previous) previous.folders.push(id);
          else items.set(item.id, Object.assign({ rating: 0, genres: [] }, item, {
            folders: [id],
            kinopolkaFolderOrder: folderOrder,
            kinopoiskPosition: Number.isFinite(Number(item.kinopoiskPosition)) ? Number(item.kinopoiskPosition) : index
          }));
        });
      });
      return [...items.values()].sort((a, b) =>
        a.kinopolkaFolderOrder - b.kinopolkaFolderOrder ||
        a.kinopoiskPosition - b.kinopoiskPosition ||
        String(a.id).localeCompare(String(b.id), 'en')
      );
    }

    function computeSections() {
      const all = currentItems();
      const movies = all.filter((item) => item.mediaType === 'movie');
      const series = all.filter((item) => item.mediaType === 'tv');
      const mode = getFilterMode();
      const data = [];
      if (mode !== 'tv') data.push({ id: 'movie', title: t('section_movies'), items: movies });
      if (mode !== 'movie') data.push({ id: 'tv', title: t('section_series'), items: series });
      return {
        all, movies, series, mode,
        list: data.filter((section) => section.items.length)
      };
    }

    function computeSignature() {
      let alias;
      try { alias = getProfileAlias(); }
      catch { return 'invalid:' + getFilterMode() + ':' + readSelected().join(',') + ':' + getLanguage(); }
      const cache = readCache(alias);
      const folders = readSelected().map((id) => {
        const folder = cache.folders[id];
        return id + ':' + ((folder && folder.updatedAt) || 0) + ':' + ((folder && Array.isArray(folder.items) && folder.items.length) || 0);
      }).join('|');
      return alias + ':' + getFilterMode() + ':' + getLanguage() + ':' + folders;
    }

    function updateHeaderMeta() {
      const lang = getLanguage();
      const alias = (() => { try { return getProfileAlias(); } catch { return ''; } })();
      const mode = counts.mode || getFilterMode();
      const visible = counts.visible || 0;
      const total = counts.all || 0;
      const words = COUNT_WORDS[lang] || COUNT_WORDS.ru;
      const media = MEDIA_WORDS[lang] || MEDIA_WORDS.ru;
      countValue.text(String(visible));
      countLabel.text(pluralWord(visible, words));
      if (mode === 'all') {
        countSub.text(counts.movies + ' ' + pluralWord(counts.movies, media.movie) + ' · ' + counts.series + ' ' + pluralWord(counts.series, media.tv));
      } else {
        countSub.text(t('stat_of_total', { total: total + ' ' + pluralWord(total, words) }));
      }
      filterText.text(filterModeTitle(mode));
      profileText.text(alias ? '@' + alias : t('profile_not_set'));
      profileText.attr('title', alias ? '@' + alias : '');
    }

    function updateStaticTexts() {
      eyebrowNode.text(t('eyebrow'));
      titleNode.text(t('screen_title'));
      subtitleNode.text(t('subtitle'));
      filterKicker.text(t('stat_filter'));
      profileKicker.text(t('stat_profile'));
      updateHeaderMeta();
    }

    function renderStatus() {
      if (refreshPromise) return progress ? t(progress.key, progress.vars) : t('status_refreshing');
      let alias;
      try { alias = getProfileAlias(); }
      catch { return t('status_need_profile'); }
      if (!readSelected().length) return t('status_choose_lists');
      const cache = readCache(alias);
      const times = readSelected().map((id) => (cache.folders[id] && cache.folders[id].updatedAt) || 0).filter(Boolean);
      const visible = counts.visible;
      if (!visible) {
        if (lastError) return t('status_update_failed');
        const anyItems = readSelected().some((id) => {
          const folder = cache.folders[id];
          return folder && Array.isArray(folder.items) && folder.items.length > 0;
        });
        return anyItems ? t('status_no_type') : t('status_no_items');
      }
      return times.length ? t('status_updated_at', { date: formatUpdated(Math.max.apply(null, times)) }) : '';
    }

    function updateStatus() {
      const refreshing = Boolean(refreshPromise);
      const errored = Boolean(lastError) && !refreshing;
      const hasVisible = counts.visible > 0;
      heroNode.toggleClass('is-refreshing', refreshing);
      heroNode.toggleClass('is-error', errored && !hasVisible);
      heroNode.toggleClass('is-idle', !refreshing && !errored && !hasVisible);
      statusNode.text(renderStatus());
      noticeText.text(errored ? errorMessage(lastError) : '');
      noticeNode.toggleClass('is-visible', errored && hasVisible);
      updateHeaderMeta();
      updateEmptyText();
    }

    function updateEmptyText() {
      if (!scroll) return;
      const empty = scroll.body(true).querySelector('.kinopolka-empty');
      if (!empty) return;
      const info = emptyInfo();
      const titleNode = empty.querySelector('.kinopolka-empty__title');
      const textNode = empty.querySelector('.kinopolka-empty__text');
      if (titleNode) titleNode.textContent = info.title;
      if (textNode) textNode.textContent = info.text;
    }

    function emptyInfo() {
      let alias;
      try { alias = getProfileAlias(); }
      catch { return { title: t('empty_title'), text: t('empty_no_profile') }; }
      if (!readSelected().length) return { title: t('empty_title'), text: t('empty_no_selected') };
      const cache = readCache(alias);
      const anyItems = readSelected().some((id) => {
        const folder = cache.folders[id];
        return folder && Array.isArray(folder.items) && folder.items.length > 0;
      });
      if (!anyItems) {
        if (refreshPromise) return { title: t('empty_title'), text: t('empty_loading') };
        if (lastError) return { title: t('empty_error_title'), text: errorMessage(lastError) };
        return { title: t('empty_title'), text: t('empty_no_cache') };
      }
      return { title: t('empty_title'), text: t('empty_no_type') };
    }

    function renderEmpty() {
      const info = emptyInfo();
      const empty = document.createElement('div');
      empty.className = 'kinopolka-empty';
      empty.setAttribute('role', 'status');
      const icon = document.createElement('div');
      icon.className = 'kinopolka-empty__icon';
      icon.innerHTML = EMPTY_ICON;
      const title = document.createElement('div');
      title.className = 'kinopolka-empty__title';
      title.textContent = info.title;
      const text = document.createElement('div');
      text.className = 'kinopolka-empty__text';
      text.textContent = info.text;
      empty.appendChild(icon);
      empty.appendChild(title);
      empty.appendChild(text);
      scroll.body(true).appendChild(empty);
    }

    function createCard(item, sectionState, index) {
      const card = document.createElement('div');
      card.className = 'kinopolka-card selector';
      const id = String(item.id || '');
      card.setAttribute('data-id', id);
      card.setAttribute('data-section', sectionState.id);
      const title = item.title || t('untitled');
      card.setAttribute('aria-label', title);

      const poster = document.createElement('div');
      poster.className = 'kinopolka-card__poster';
      const placeholder = document.createElement('div');
      placeholder.className = 'kinopolka-card__placeholder';
      placeholder.innerHTML = POSTER_ICON;
      poster.appendChild(placeholder);

      const imgUrl = posterUrl(item.poster);
      if (imgUrl) {
        const img = document.createElement('img');
        img.className = 'kinopolka-card__img';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.alt = '';
        img.draggable = false;
        img.addEventListener('load', () => img.classList.add('is-loaded'));
        img.addEventListener('error', () => { img.remove(); });
        img.src = imgUrl;
        if (img.complete && img.naturalWidth) img.classList.add('is-loaded');
        poster.appendChild(img);
      }

      const shade = document.createElement('div');
      shade.className = 'kinopolka-card__shade';
      poster.appendChild(shade);

      const rating = Number(item.rating) || 0;
      if (rating > 0) {
        const badge = document.createElement('span');
        badge.className = 'kinopolka-card__rating' + (rating >= 7 ? ' is-high' : rating < 5.5 ? ' is-low' : '');
        badge.textContent = t('rating_prefix') + ' ' + rating.toFixed(1);
        poster.appendChild(badge);
      }

      if (item.mediaType === 'tv') {
        const typeBadge = document.createElement('span');
        typeBadge.className = 'kinopolka-card__type';
        typeBadge.textContent = t('badge_series');
        poster.appendChild(typeBadge);
      }

      const body = document.createElement('div');
      body.className = 'kinopolka-card__body';
      const titleNode = document.createElement('div');
      titleNode.className = 'kinopolka-card__title';
      titleNode.textContent = title;
      titleNode.title = title;
      const metaNode = document.createElement('div');
      metaNode.className = 'kinopolka-card__meta';
      const metaParts = [];
      if (item.year) metaParts.push(String(item.year));
      const genres = localizedGenres(item.genres).slice(0, 2);
      if (genres.length) metaParts.push(genres.join(', '));
      metaNode.textContent = metaParts.join(' · ') || folderTitle(item.folder || 'planned');
      body.appendChild(titleNode);
      body.appendChild(metaNode);
      card.appendChild(poster);
      card.appendChild(body);

      card.addEventListener('hover:focus', () => {
        if (destroyed || building) return;
        lastCard = card;
        lastFocusedId = id;
        lastFocusedSection = sectionState.id;
        ensureSectionBatch(sectionState, index);
        if (scroll) scroll.update(card, true);
      });
      card.addEventListener('hover:enter', () => {
        if (!destroyed) openFullCard(item);
      });

      return card;
    }

    function appendBatch(sectionState, size) {
      if (!sectionState || sectionState.rendered >= sectionState.items.length) return 0;
      const start = sectionState.rendered;
      const end = Math.min(sectionState.items.length, start + (size || BATCH_SIZE));
      const fragment = document.createDocumentFragment();
      const added = [];
      for (let index = start; index < end; index++) {
        const card = createCard(sectionState.items[index], sectionState, index);
        fragment.appendChild(card);
        added.push(card);
      }
      sectionState.grid.appendChild(fragment);
      sectionState.rendered = end;
      // Restart the section fade-in only when cards are created for the first time.
      if (!building && isContentActive()) {
        try { Lampa.Controller.collectionAppend(added); } catch {}
      }
      return added.length;
    }

    function ensureSectionBatch(sectionState, index) {
      if (!sectionState || sectionState.rendered >= sectionState.items.length) return;
      if (index >= sectionState.rendered - LOAD_AHEAD) appendBatch(sectionState, BATCH_SIZE);
    }

    function ensureFocusedLoad() {
      if (!lastFocusedSection) return;
      const sectionState = sections.find((section) => section.id === lastFocusedSection);
      if (!sectionState) return;
      const index = sectionState.items.findIndex((item) => String(item.id) === String(lastFocusedId));
      if (index >= 0) ensureSectionBatch(sectionState, index);
    }

    function onViewportScroll() {
      if (building || destroyed || !scroll || !sections.length || scrollTimer) return;
      scrollTimer = setTimeout(() => {
        scrollTimer = 0;
        if (building || destroyed || !scroll || !sections.length) return;
        const root = scroll.render(true);
        const viewport = root.getBoundingClientRect();
        const height = viewport.height || window.innerHeight || 1;
        for (let i = 0; i < sections.length; i++) {
          const sectionState = sections[i];
          if (sectionState.rendered >= sectionState.items.length) continue;
          const cards = sectionState.grid.children;
          if (!cards.length) continue;
          const lastRect = cards[cards.length - 1].getBoundingClientRect();
          if (lastRect.bottom >= viewport.top - 1 && lastRect.top <= viewport.bottom + height * 0.85) {
            appendBatch(sectionState, BATCH_SIZE);
          }
        }
      }, 90);
    }

    function findCardById(id) {
      if (!scroll || !id) return null;
      const cards = scroll.render(true).querySelectorAll('.kinopolka-card');
      for (let i = 0; i < cards.length; i++) {
        if (cards[i].getAttribute('data-id') === String(id)) return cards[i];
      }
      return null;
    }

    function buildContent(force, options) {
      if (!scroll || destroyed) return;
      options = options || {};
      const preserveId = options.preserveId !== undefined ? options.preserveId : lastFocusedId;
      const state = computeSections();
      const newSignature = computeSignature();
      counts = {
        all: state.all.length,
        movies: state.movies.length,
        series: state.series.length,
        mode: state.mode,
        visible: state.mode === 'movie' ? state.movies.length : state.mode === 'tv' ? state.series.length : state.all.length
      };
      if (!force && newSignature === signature && scroll.body(true).childNodes.length) {
        updateStatus();
        return;
      }

      let preserveTarget = null;
      if (preserveId) {
        for (let i = 0; i < state.list.length; i++) {
          const section = state.list[i];
          const index = section.items.findIndex((item) => String(item.id) === String(preserveId));
          if (index >= 0) {
            preserveTarget = { sectionId: section.id, index, item: section.items[index] };
            break;
          }
        }
      }
      if (!preserveTarget && lastFocusedSection) {
        const fallback = state.list.find((section) => section.id === lastFocusedSection);
        if (fallback && fallback.items.length) preserveTarget = { sectionId: fallback.id, index: 0, item: fallback.items[0] };
      }

      building = true;
      scroll.clear();
      scroll.reset();
      sections = [];
      lastCard = null;

      state.list.forEach((section) => {
        const sectionState = { id: section.id, title: section.title, items: section.items, rendered: 0 };
        const wrapper = document.createElement('section');
        wrapper.className = 'kinopolka-section';
        wrapper.setAttribute('data-section', section.id);
        const head = document.createElement('div');
        head.className = 'kinopolka-section__head';
        const mark = document.createElement('span');
        mark.className = 'kinopolka-section__mark';
        const titleNode = document.createElement('h2');
        titleNode.className = 'kinopolka-section__title';
        titleNode.textContent = section.title;
        const countNode = document.createElement('span');
        countNode.className = 'kinopolka-section__count';
        countNode.textContent = String(section.items.length);
        const lineNode = document.createElement('span');
        lineNode.className = 'kinopolka-section__line';
        // Lampa replaces Element.prototype.append with a single-argument version, so append child by child.
        head.appendChild(mark);
        head.appendChild(titleNode);
        head.appendChild(countNode);
        head.appendChild(lineNode);
        const grid = document.createElement('div');
        grid.className = 'kinopolka-section__grid';
        wrapper.appendChild(head);
        wrapper.appendChild(grid);
        sectionState.wrapper = wrapper;
        sectionState.grid = grid;
        sections.push(sectionState);
        scroll.body(true).appendChild(wrapper);
        let initial = INITIAL_BATCH;
        if (preserveTarget && preserveTarget.sectionId === section.id) {
          initial = Math.min(section.items.length, Math.max(INITIAL_BATCH, Math.ceil((preserveTarget.index + 1) / BATCH_SIZE) * BATCH_SIZE));
        }
        appendBatch(sectionState, initial);
      });

      if (!sections.length) renderEmpty();
      building = false;
      signature = newSignature;
      updateStatus();

      let targetEl = null;
      if (preserveTarget) targetEl = findCardById(preserveTarget.item.id);
      if (!targetEl && sections.length) {
        const firstGrid = sections[0].grid;
        if (firstGrid.children.length) targetEl = firstGrid.children[0];
      }
      if (targetEl) {
        lastCard = targetEl;
        lastFocusedId = targetEl.getAttribute('data-id');
        lastFocusedSection = targetEl.getAttribute('data-section');
        if (document.body && document.body.contains(html[0])) {
          scroll.immediate(targetEl, true);
          if (isContentActive()) {
            try {
              Lampa.Controller.collectionSet(scroll.render(true));
              Lampa.Controller.collectionFocus(targetEl, scroll.render(true));
            } catch {}
          }
        }
      } else {
        lastFocusedId = '';
        lastFocusedSection = '';
        if (isContentActive()) {
          try { Lampa.Controller.collectionSet(scroll.render(true)); } catch {}
        }
      }
    }

    function syncMain(force) {
      if (!scroll || destroyed) return;
      if (force || computeSignature() !== signature) buildContent(Boolean(force), { preserveId: lastFocusedId });
      else updateStatus();
    }

    function ensureScroll() {
      if (scroll) return;
      scroll = new Lampa.Scroll({ mask: false, over: false, step: 250, end_ratio: 2, nopadding: true });
      scroll.onWheel = (step) => {
        if (destroyed || !scroll) return;
        try { if (!isContentActive()) Lampa.Controller.toggle('content'); } catch {}
        if (step > 0) ensureFocusedLoad();
        try { Navigator.move(step > 0 ? 'down' : 'up'); } catch {}
      };
      scroll.onScroll = onViewportScroll;
      scroll.onEnd = onViewportScroll;
      content.append(scroll.render());
    }

    const contentController = {
      link: api,
      invisible: true,
      toggle: () => {
        if (!scroll || destroyed) return;
        scroll.restorePosition();
        Lampa.Controller.collectionSet(scroll.render(true));
        let target = lastCard && document.body.contains(lastCard) ? lastCard : null;
        if (!target) target = findCardById(lastFocusedId);
        if (!target) target = scroll.render(true).querySelector('.kinopolka-card.selector');
        if (target) {
          lastCard = target;
          lastFocusedId = target.getAttribute('data-id');
          lastFocusedSection = target.getAttribute('data-section');
          Lampa.Controller.collectionFocus(target, scroll.render(true));
        }
      },
      left: () => {
        if (Navigator.canmove('left')) Navigator.move('left');
        else Lampa.Controller.toggle('menu');
      },
      right: () => {
        if (Navigator.canmove('right')) Navigator.move('right');
      },
      up: () => {
        if (Navigator.canmove('up')) Navigator.move('up');
        else Lampa.Controller.toggle('head');
      },
      down: () => {
        ensureFocusedLoad();
        if (Navigator.canmove('down')) Navigator.move('down');
      },
      back: () => {
        Lampa.Activity.backward();
      }
    };

    function addHeadAction(icon, title, action) {
      if (!Lampa.Head || typeof Lampa.Head.addIcon !== 'function') return;
      const button = Lampa.Head.addIcon(icon, action);
      if (button && button.addClass) {
        button.addClass('kinopolka-head-action');
        if (button.attr) button.attr({ title, 'aria-label': title });
      }
      headButtons.push(button);
    }

    function removeHeadActions() {
      headButtons.forEach((button) => {
        try { if (button && button.remove) button.remove(); } catch {}
      });
      headButtons.length = 0;
    }

    function showHeadPicker(title, items, onSelect) {
      const controller = getCurrentControllerName();
      let restored = false;
      const restore = () => {
        if (restored) return;
        restored = true;
        try { Lampa.Controller.toggle(controller); } catch {}
      };
      Lampa.Select.show({
        title,
        items,
        nohide: true,
        onSelect: (item) => {
          if (!item) return;
          onSelect(item);
          if (Lampa.Select && typeof Lampa.Select.close === 'function') Lampa.Select.close();
          else restore();
          setTimeout(() => { syncMain(); updateStatus(); }, 0);
        },
        onBack: restore
      });
    }

    function showFilterPicker() {
      const state = computeSections();
      const mode = getFilterMode();
      const options = [
        { value: 'all', title: t('filter_all') + ' · ' + state.all.length, selected: mode === 'all' },
        { value: 'movie', title: t('filter_movies') + ' · ' + state.movies.length, selected: mode === 'movie' },
        { value: 'tv', title: t('filter_series') + ' · ' + state.series.length, selected: mode === 'tv' }
      ];
      showHeadPicker(t('filter_picker_title'), options, (option) => {
        Lampa.Storage.set(FILTER_MODE_KEY, option.value);
      });
    }

    function refreshNow() {
      if (refreshPromise) return Lampa.Noty.show(t('toast_already_refreshing'));
      lastError = null;
      progress = { key: 'status_refreshing' };
      const pending = refreshLists();
      updateStatus();
      pending.then(() => {
        Lampa.Noty.show(lastError ? t('toast_plugin_partial', { error: errorMessage(lastError) }) : t('toast_lists_refreshed'));
      }).catch((error) => Lampa.Noty.show(t('toast_prefix_error', { error: errorMessage(error) })));
    }

    function addHeadActions() {
      removeHeadActions();
      addHeadAction(FOLDERS_ICON, t('head_folders'), () => showFolderPicker(() => { syncMain(); updateStatus(); }));
      addHeadAction(FILTER_ICON, t('head_filter'), showFilterPicker);
      addHeadAction(REFRESH_ICON, t('head_refresh'), refreshNow);
    }

    function pollTick() {
      if (destroyed || !scroll) return;
      if (getLanguage() !== screenLanguage) {
        api.applyLanguage();
        return;
      }
      if (computeSignature() !== signature) buildContent(false, { preserveId: lastFocusedId });
      else updateStatus();
    }

    this.create = function (body) {
      screenActivity = this.activity;
      if (body && body.addClass) {
        bodyNode = body;
        bodyNode.addClass('kinopolka-activity-body');
      }
      ensureScroll();
      screenLanguage = getLanguage();
      updateStaticTexts();
      buildContent(true, {});
      return this.render();
    };

    this.render = function () {
      return html;
    };

    this.start = function () {
      screenActivity = this.activity;
      started = true;
      ensureScroll();
      const lang = getLanguage();
      if (lang !== screenLanguage) {
        screenLanguage = lang;
        updateStaticTexts();
        buildContent(true, { preserveId: lastFocusedId });
      } else if (computeSignature() !== signature) {
        buildContent(true, { preserveId: lastFocusedId });
      } else {
        updateStatus();
      }
      addHeadActions();
      registerMenu();
      registerFavoritePluginAction();
      try {
        Lampa.Controller.add('content', contentController);
        Lampa.Controller.toggle('content');
      } catch (error) {
        console.log('Kinopolka: controller start error', error);
      }
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = setInterval(pollTick, 1000);
      refreshIfStale(false);
    };

    this.applyLanguage = function () {
      const lang = getLanguage();
      if (lang === screenLanguage) {
        updateStatus();
        return;
      }
      screenLanguage = lang;
      updateStaticTexts();
      refreshFavoritePluginAction();
      registerMenu();
      if (started) addHeadActions();
      syncActivityTitle();
      buildContent(true, { preserveId: lastFocusedId });
    };

    function syncActivityTitle() {
      let active = null;
      try { active = Lampa.Activity && Lampa.Activity.active && Lampa.Activity.active(); } catch {}
      if (!active || active.component !== 'kinopolka_screen') return;
      active.title = t('screen_title');
      try {
        if (Lampa.Head && typeof Lampa.Head.title === 'function') Lampa.Head.title(active.title);
        else $('.head__title').text(active.title);
      } catch {}
    }

    this.refreshContent = function () {
      if (destroyed) return;
      const lang = getLanguage();
      if (lang !== screenLanguage) {
        screenLanguage = lang;
        updateStaticTexts();
        syncActivityTitle();
      }
      buildContent(true, { preserveId: lastFocusedId });
    };

    this.pause = function () {
      started = false;
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = null;
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = 0;
      removeHeadActions();
    };

    this.stop = this.pause;

    this.resize = function () {
      if (scroll && lastCard && document.body.contains(lastCard)) scroll.update(lastCard, true);
    };

    this.destroy = function () {
      destroyed = true;
      this.pause();
      unregisterFavoritePluginAction();
      if (scroll) {
        try { scroll.destroy(); } catch {}
        scroll = null;
      }
      if (bodyNode) {
        bodyNode.removeClass('kinopolka-activity-body');
        bodyNode = null;
      }
      html.remove();
    };

    this.empty = function () {};
  }

  function handleLanguageChange() {
    registerSettings(true);
    registerMenu();
    refreshFavoritePluginAction();
    const folder = $('.settings-folder[data-component="' + PLUGIN_ID + '"]');
    if (folder.length) {
      const nameNode = folder.find('.settings-folder__name');
      if (nameNode.length) nameNode.text(t('settings_component_name'));
    }
    let active = null;
    try { active = Lampa.Activity && Lampa.Activity.active && Lampa.Activity.active(); } catch {}
    const component = active && active.component === 'kinopolka_screen' && active.activity && active.activity.component;
    if (component && typeof component.applyLanguage === 'function') component.applyLanguage();
    try {
      const enabled = Lampa.Controller && Lampa.Controller.enabled && Lampa.Controller.enabled();
      if (Lampa.Settings && typeof Lampa.Settings.update === 'function' && enabled && enabled.name === 'settings_component' && document.body.classList.contains('settings--open')) {
        Lampa.Settings.update();
      }
    } catch {}
  }

  function registerSettings(force) {
    if (!Lampa.SettingsApi) return;
    const settingsApi = Lampa.SettingsApi;
    if (window.kinopolka_settings_registered && !force) return;
    if (force) {
      try { if (typeof settingsApi.removeComponent === 'function') settingsApi.removeComponent(PLUGIN_ID); } catch {}
      try { if (typeof settingsApi.removeParams === 'function') settingsApi.removeParams(PLUGIN_ID); } catch {}
    }
    window.kinopolka_settings_registered = true;
    settingsApi.addComponent({ component: PLUGIN_ID, name: t('settings_component_name'), icon: ICON, before: 'plugins' });
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_profile', type: 'input', values: '', placeholder: t('settings_profile_placeholder'), default: DEFAULT_PROFILE },
      field: { name: t('settings_profile_name'), description: t('settings_profile_desc') },
      onChange: () => {
        lastError = null;
        refreshVisibleScreen();
        refreshIfStale(true);
      }
    });
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: {
        name: LANGUAGE_KEY,
        type: 'select',
        values: { auto: t('language_auto'), ru: t('language_ru'), en: t('language_en') },
        default: 'auto'
      },
      field: { name: t('settings_language_name'), description: t('settings_language_desc') },
      onChange: () => { handleLanguageChange(); }
    });
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: PROXY_FIELD, type: 'input', values: '', placeholder: t('settings_proxy_placeholder'), default: '' },
      field: { name: t('settings_proxy_name'), description: t('settings_proxy_desc') },
      onChange: () => {
        lastError = null;
        refreshVisibleScreen();
        refreshIfStale(true);
      }
    });
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: {
        name: 'kinopolka_refresh_hours',
        type: 'select',
        values: {
          '1': t('refresh_1'),
          '3': t('refresh_3'),
          '6': t('refresh_6'),
          '12': t('refresh_12'),
          '24': t('refresh_24')
        },
        default: '6'
      },
      field: { name: t('settings_refresh_name'), description: t('settings_refresh_desc') },
      onChange: () => { scheduleAutoRefresh(); }
    });
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_folders_action', type: 'button' },
      field: { name: t('settings_folders_name'), description: t('settings_folders_desc') },
      onChange: () => showFolderPicker(() => { refreshVisibleScreen(); })
    });
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_refresh_action', type: 'button' },
      field: { name: t('settings_refresh_action_name'), description: t('settings_refresh_action_desc') },
      onChange: () => triggerRefreshFromSettings()
    });
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_about', type: 'static' },
      field: { name: t('settings_about_name'), description: t('settings_about_desc', { author: PLUGIN_AUTHOR, version: PLUGIN_VERSION }) }
    });
  }

  function init() {
    if (!window.Lampa || window.kinopolka_initialized) return;
    window.kinopolka_initialized = true;
    addStyles();
    Lampa.Component.add('kinopolka_screen', Screen);
    registerSettings(false);
    registerMenu();
    scheduleAutoRefresh();
    if (Lampa.Listener && typeof Lampa.Listener.follow === 'function') {
      Lampa.Listener.follow('app', (event) => {
        if (event.type === 'ready') {
          registerSettings(false);
          registerMenu();
          scheduleAutoRefresh();
        }
      });
    }
  }

  if (window.appready && window.Lampa) init();
  else if (window.Lampa && Lampa.Listener) Lampa.Listener.follow('app', (event) => { if (event.type === 'ready') init(); });
  else window.addEventListener('load', init, { once: true });
})();
