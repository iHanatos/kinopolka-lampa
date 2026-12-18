/* КиноПолка для Lampa / Kinopolka for Lampa — author: Hanatos */
(function () {
  'use strict';

  if (window.kinopolka_plugin_loaded) return;
  window.kinopolka_plugin_loaded = true;

  const PLUGIN_VERSION = '1.0';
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
  const LAYOUT_KEY = 'kinopolka_layout';
  const BANNER_BG_KEY = 'kinopolka_banner_bg';
  const SCREEN_BG_KEY = 'kinopolka_screen_bg';
  const OVERLAYS_KEY = 'kinopolka_overlays';
  const PAGE_SIZE = 20;
  const MAX_ITEMS = 5000;
  const INITIAL_BATCH = 20;
  const BATCH_SIZE = 25;
  const LOAD_AHEAD = 10;

  // Plugin icon (embedded WebP data URIs): colored for the hero tile, white silhouette for Lampa menu and settings.
  const ICON_COLOR = 'data:image/webp;base64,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';
  const ICON_WHITE = 'data:image/webp;base64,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';
  const HERO_ICON = '<img class="kinopolka-hero__logo-img" src="' + ICON_COLOR + '" alt="">';
  const MENU_ICON = '<img class="kinopolka-menu-icon" src="' + ICON_WHITE + '" alt="">';
  const SETTINGS_ICON = '<img class="kinopolka-settings-icon" src="' + ICON_WHITE + '" alt="">';
  const FOLDER_MINI_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H10l2 2h6.5A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/></svg>';
  // Where the plugin was loaded from (jsDelivr, mirror or local dev server) — used for background image assets.
  const PLUGIN_SCRIPT_SRC = (function () { try { return (document.currentScript && document.currentScript.src) || ''; } catch (e) { return ''; } })();
  const FALLBACK_ASSET_BASE = 'https://cdn.jsdelivr.net/gh/iHanatos/kinopolka-lampa@v' + PLUGIN_VERSION + '/';
  const BG_IMAGES = {
    img1: 'assets/backgrounds/cinema-hall.webp',
    img2: 'assets/backgrounds/neon-reel.webp',
    img3: 'assets/backgrounds/film-strip.webp'
  };
  const SCREEN_BG_MODES = ['cinema', 'transparent', 'semi', 'oled', 'img1', 'img2', 'img3'];
  const BANNER_BG_MODES = ['glass', 'transparent', 'semi', 'oled', 'img1', 'img2', 'img3'];
  const REFRESH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7v5h-5"/><path d="M4.9 9a7.5 7.5 0 0 1 12.6-2L20 12M4 17v-5h5"/><path d="M19.1 15a7.5 7.5 0 0 1-12.6 2L4 12"/></svg>';
  const FOLDERS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H10l2 2h6.5A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="M3 9h18"/></svg>';
  const FILTER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6.2 7.1v5.5l-3.6 1.9v-7.4z"/></svg>';
  const COFFEE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13v5.5A5.5 5.5 0 0 1 11.5 19h-2A5.5 5.5 0 0 1 4 13.5z"/><path d="M17 9.5h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8.5 2.5c-.7 1 .7 1.7 0 2.8M12.5 2.5c-.7 1 .7 1.7 0 2.8"/></svg>';
  // Voluntary support: the donation page and its QR code.
  const DONATE_URL = 'https://www.donationalerts.com/r/hanatos';
  const DONATE_QR = 'https://files.donationalerts.com/uploads/qr/8814263/qr_dd68d9b9710c318188cf427215bebda4.png';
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
      eyebrow: 'АВТОР HANATOS',
      version_label: 'версия плагина',
      subtitle: 'Фильмы и сериалы из публичных списков — по дате добавления',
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
      badge_movie: 'Фильм',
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
      action_title: 'Действие',
      favorite_plugin_name: 'Добавить в избранное Lampa',
      fav_status: 'Статус',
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
      settings_layout_name: 'Вид раскладки',
      settings_layout_desc: 'Сетка — 5 постеров в ряд с прокруткой вниз. Ряды — отдельные горизонтальные ряды «Фильмы» и «Сериалы»: видно 5 постеров, листайте вправо до конца списка.',
      layout_grid: 'Сетка 5 в ряд (как сейчас)',
      layout_rows: 'Ряды: 5 видно, листать вправо',
      settings_banner_bg_name: 'Фон шапки (баннера)',
      settings_banner_bg_desc: 'Оформление плашки с названием: стекло, прозрачный, полупрозрачный, чёрный для OLED или картинка.',
      settings_screen_bg_name: 'Фон под фильмами',
      settings_screen_bg_desc: 'Фон всего экрана за постерами: киносцена, прозрачный (фон Lampa), полупрозрачный, чёрный для OLED или картинка.',
      bg_glass: 'Стекло (по умолчанию)',
      bg_transparent: 'Прозрачный',
      bg_semi: 'Полупрозрачный',
      bg_oled: 'Чёрный (OLED)',
      bg_cinema: 'Киносцена (по умолчанию)',
      bg_screen_transparent: 'Прозрачный (фон Lampa)',
      bg_img1: 'Картинка: Кинозал',
      bg_img2: 'Картинка: Неоновая катушка',
      bg_img3: 'Картинка: Киноплёнка',
      settings_overlays_name: 'Наклейки на обложке',
      settings_overlays_desc: 'Показывать на постере рейтинг КП, год, тип (Фильм/Сериал), жанры и папку Kinopoisk. Выключите, чтобы обложки были чистыми.',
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
      settings_about_desc: '<div class="kinopolka-text"><p>КиноПолка показывает публичные списки Kinopoisk в Lampa.</p><p>Создатель: {author}. Сервер и вход не нужны.</p><p>На Android список загружается напрямую; на LG webOS и в браузере укажите CORS-прокси в настройках.</p><p>Версия {version}.</p></div>',
      settings_license_name: 'Лицензия и дисклеймер',
      settings_license_desc: '<div class="kinopolka-text"><p>Плагин бесплатный, его можно свободно использовать.</p><p>Копировать код, изменять его и выпускать собственные сборки без письменного разрешения автора запрещено — авторские права принадлежат автору плагина.</p><p>Плагин не связан с Кинопоиском: автор не имеет отношения к этому сервису, не представляет его и не получает от него дохода.</p><p>Данные берутся из публичных списков Кинопоиска, поэтому авторизация и оплата не нужны.</p></div>',
      donate_name: 'Угостить кофе',
      donate_title: 'Поддержать автора',
      donate_text: 'Поддержка добровольная: плагин остаётся бесплатным и полностью рабочим без неё. Отсканируйте код камерой телефона или откройте страницу поддержки.',
      donate_note: 'Спасибо!',
      donate_settings_name: 'Поддержать автора'
    },
    en: {
      menu_title: 'Kinopolka',
      screen_title: 'Kinopolka',
      eyebrow: 'BY HANATOS',
      version_label: 'plugin version',
      subtitle: 'Movies and TV series from public lists — ordered by date added',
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
      badge_movie: 'Movie',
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
      action_title: 'Action',
      favorite_plugin_name: 'Add to Lampa favorites',
      fav_status: 'Status',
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
      settings_layout_name: 'Layout',
      settings_layout_desc: 'Grid — 5 posters per row, scroll down. Rows — separate horizontal Movies and TV Series rows: 5 posters visible, scroll right to the end of the list.',
      layout_grid: 'Grid, 5 per row (current)',
      layout_rows: 'Rows: 5 visible, scroll right',
      settings_banner_bg_name: 'Header (banner) background',
      settings_banner_bg_desc: 'Style of the title panel: glass, transparent, semi-transparent, black for OLED or a picture.',
      settings_screen_bg_name: 'Background behind posters',
      settings_screen_bg_desc: 'Whole-screen background behind the posters: cinema scene, transparent (Lampa background), semi-transparent, black for OLED or a picture.',
      bg_glass: 'Glass (default)',
      bg_transparent: 'Transparent',
      bg_semi: 'Semi-transparent',
      bg_oled: 'Black (OLED)',
      bg_cinema: 'Cinema scene (default)',
      bg_screen_transparent: 'Transparent (Lampa background)',
      bg_img1: 'Picture: Cinema hall',
      bg_img2: 'Picture: Neon reel',
      bg_img3: 'Picture: Film strip',
      settings_overlays_name: 'Poster overlays',
      settings_overlays_desc: 'Show the KP rating, the year, the Movie/Series type, the genres and the Kinopoisk folder chip on the poster. Turn it off for clean covers.',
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
      settings_about_desc: '<div class="kinopolka-text"><p>Kinopolka shows public Kinopoisk lists in Lampa.</p><p>Author: {author}. No server or sign-in required.</p><p>On Android the list loads directly; on LG webOS and in browsers set a CORS proxy in the settings.</p><p>Version {version}.</p></div>',
      settings_license_name: 'License and disclaimer',
      settings_license_desc: '<div class="kinopolka-text"><p>The plugin is free and may be used freely.</p><p>You may not copy the code, modify it, or publish your own builds of it without the author’s written permission — the copyright belongs to the plugin author.</p><p>The plugin is not affiliated with Kinopoisk: the author has no connection to that service, does not represent it and receives no income from it.</p><p>The data comes from public Kinopoisk lists, so no authorization or payment is required.</p></div>',
      donate_name: 'Buy me a coffee',
      donate_title: 'Support the author',
      donate_text: 'Support is voluntary: the plugin stays free and fully working without it. Scan the code with your phone camera or open the support page.',
      donate_note: 'Thank you!',
      donate_settings_name: 'Support the author'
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

  function assetBase() {
    if (PLUGIN_SCRIPT_SRC) {
      try {
        const clean = PLUGIN_SCRIPT_SRC.split(/[?#]/)[0];
        // Release download links (releases/latest/download/plugin.js) are not a repository root.
        if (/\/[^/]+\.js$/i.test(clean) && clean.indexOf('/releases/') < 0) {
          return clean.replace(/[^/]*$/, '');
        }
      } catch {}
    }
    return FALLBACK_ASSET_BASE;
  }

  function getLayoutMode() {
    const saved = String(Lampa.Storage.field(LAYOUT_KEY) || '');
    return saved === 'rows' ? 'rows' : 'grid';
  }

  function getBannerBg() {
    const saved = String(Lampa.Storage.field(BANNER_BG_KEY) || '');
    return BANNER_BG_MODES.indexOf(saved) >= 0 ? saved : 'glass';
  }

  function getScreenBg() {
    const saved = String(Lampa.Storage.field(SCREEN_BG_KEY) || '');
    return SCREEN_BG_MODES.indexOf(saved) >= 0 ? saved : 'cinema';
  }

  function getOverlays() {
    const value = Lampa.Storage.field(OVERLAYS_KEY);
    if (value === undefined || value === null || value === '') return true;
    return !(value === false || value === 'false' || value === '0' || value === 0);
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
    // Series return releaseYears as a list of ranges: [{ start, end }]; films and videos use productionYear.
    const releaseYears = movie.releaseYears;
    const seriesYear = Array.isArray(releaseYears)
      ? (releaseYears[0] && releaseYears[0].start) || ''
      : (releaseYears && releaseYears.start) || '';
    const year = movie.productionYear || seriesYear || '';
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

      // Same list as the native Lampa card action menu: checkboxes, "Status" separator and status marks.
      const items = [];
      [
        ['book', ['title_book'], t('fav_book')],
        ['like', ['title_like'], t('fav_like')],
        ['wath', ['title_wath'], t('fav_wath')],
        ['history', ['title_history', 'menu_history'], t('fav_history')]
      ].forEach(([where, keys, fallback]) => {
        items.push({
          title: lampaFirst(keys, fallback),
          where,
          checkbox: true,
          checked: Boolean(status[where])
        });
      });

      items.push({
        title: lampaFirst(['settings_cub_status'], t('fav_status')),
        separator: true
      });

      [
        ['look', ['title_look'], t('fav_look')],
        ['viewed', ['title_viewed'], t('fav_viewed')],
        ['scheduled', ['title_scheduled'], t('fav_scheduled')],
        ['continued', ['title_continued'], t('fav_continued')],
        ['thrown', ['title_thrown'], t('fav_thrown')]
      ].forEach(([where, keys, fallback]) => {
        items.push({
          title: lampaFirst(keys, fallback),
          where,
          picked: Boolean(status[where]),
          collect: true
        });
      });

      Lampa.Select.show({
        title: lampaFirst(['title_action'], t('action_title')),
        items,
        onCheck: (choice) => {
          if (!choice || !choice.where) return;
          try { Lampa.Favorite.toggle(choice.where, savedCard); } catch {}
        },
        onSelect: (choice) => {
          if (choice && choice.collect && choice.where) {
            try { Lampa.Favorite.toggle(choice.where, savedCard); } catch {}
          }
          try { Lampa.Controller.toggle(controller); } catch {}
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
      const button = Lampa.Menu.addButton(MENU_ICON, title, open);
      if (button && button.addClass) {
        button.addClass('kinopolka-menu__item');
        button.find('.menu__text').text(title);
        button.find('.menu__ico').addClass('kinopolka-menu__icon');
      }
    } else {
      const button = $('<li class="menu__item selector kinopolka-menu__item"><div class="menu__ico kinopolka-menu__icon">' + MENU_ICON + '</div><div class="menu__text"></div></li>');
      button.find('.menu__text').text(title);
      button.on('hover:enter', open);
      menu.append(button);
    }
  }

  function lampaFirst(keys, fallback) {
    try {
      if (Lampa.Lang && typeof Lampa.Lang.translate === 'function') {
        for (let i = 0; i < keys.length; i++) {
          const value = Lampa.Lang.translate(keys[i]);
          if (value && value !== keys[i]) return value;
        }
      }
    } catch {}
    return fallback;
  }

  // Cinema-themed SVG scene behind the screen: projector beams, film reel, film strip and a faint wordmark.
  function buildBackdrop() {
    let grid = '';
    for (let x = 120; x < 1920; x += 120) grid += '<path d="M' + x + ' 0V1080"/>';
    for (let y = 120; y < 1080; y += 120) grid += '<path d="M0 ' + y + 'H1920"/>';
    let holes = '';
    [-90, -30, 30, 90, 150, 210].forEach((deg) => {
      const rad = deg * Math.PI / 180;
      const cx = (1745 + Math.cos(rad) * 112).toFixed(1);
      const cy = (190 + Math.sin(rad) * 112).toFixed(1);
      holes += '<circle cx="' + cx + '" cy="' + cy + '" r="34" fill="#090a1b" fill-opacity=".55" stroke="#c9b8ff" stroke-opacity=".22" stroke-width="2"/>';
    });
    let dust = '';
    [[240, 180, 7, .34], [420, 120, 4, .3], [640, 210, 5, .28], [860, 140, 3, .3], [1080, 230, 6, .22], [1320, 150, 4, .32], [520, 430, 5, .22], [260, 520, 3, .3], [1500, 640, 6, .28], [1680, 780, 4, .3], [1250, 860, 5, .22], [760, 760, 4, .2], [100, 820, 5, .26], [1860, 430, 6, .24], [380, 940, 3, .3], [980, 420, 3, .24]].forEach(([x, y, r, o]) => {
      dust += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#ffd9a0" opacity="' + o + '"/>';
    });
    let sparkles = '';
    [[300, 90, 10], [1120, 90, 8], [1640, 560, 12], [150, 640, 8], [880, 980, 9]].forEach(([x, y, s]) => {
      const q = (s * 0.28).toFixed(1);
      sparkles += '<path d="M' + x + ' ' + (y - s) + 'L' + (x + q) + ' ' + (y - q) + 'L' + (x + s) + ' ' + y + 'L' + (x + q) + ' ' + (y + q) + 'L' + x + ' ' + (y + s) + 'L' + (x - q) + ' ' + (y + q) + 'L' + (x - s) + ' ' + y + 'L' + (x - q) + ' ' + (y - q) + 'Z" fill="#ffe1ad" opacity=".5"/>';
    });
    return '<svg class="kinopolka-backdrop" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="kpbBase" x1="0" y1="0" x2="1920" y2="1080" gradientUnits="userSpaceOnUse"><stop stop-color="#070817"/><stop offset=".48" stop-color="#0f0f2c"/><stop offset="1" stop-color="#1c1342"/></linearGradient>' +
        '<radialGradient id="kpbViolet" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1560 30) rotate(128) scale(980 720)"><stop stop-color="#7a57ff" stop-opacity=".55"/><stop offset=".55" stop-color="#7a57ff" stop-opacity=".16"/><stop offset="1" stop-color="#7a57ff" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="kpbAmber" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(150 1020) rotate(-52) scale(820 520)"><stop stop-color="#ff9d5c" stop-opacity=".42"/><stop offset=".6" stop-color="#ff9d5c" stop-opacity=".1"/><stop offset="1" stop-color="#ff9d5c" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="kpbCyan" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(760 260) rotate(20) scale(640 400)"><stop stop-color="#46b7ff" stop-opacity=".2"/><stop offset="1" stop-color="#46b7ff" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="kpbBeam" x1="1880" y1="-20" x2="960" y2="1080" gradientUnits="userSpaceOnUse"><stop stop-color="#ffd9a0" stop-opacity=".4"/><stop offset=".5" stop-color="#ffb36b" stop-opacity=".11"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="kpbBeam2" x1="1900" y1="0" x2="1470" y2="1080" gradientUnits="userSpaceOnUse"><stop stop-color="#b79cff" stop-opacity=".34"/><stop offset=".6" stop-color="#8a6bff" stop-opacity=".08"/><stop offset="1" stop-color="#8a6bff" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="kpbStrip" x1="0" y1="0" x2="2300" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#201842"/><stop offset=".5" stop-color="#3a2970"/><stop offset="1" stop-color="#1f173f"/></linearGradient>' +
        '<linearGradient id="kpbFrame" x1="0" y1="0" x2="146" y2="74" gradientUnits="userSpaceOnUse"><stop stop-color="#ffc37a" stop-opacity=".6"/><stop offset=".55" stop-color="#f47e8c" stop-opacity=".38"/><stop offset="1" stop-color="#8a6bff" stop-opacity=".5"/></linearGradient>' +
        '<pattern id="kpbHoles" width="58" height="118" patternUnits="userSpaceOnUse"><rect x="17" y="12" width="24" height="17" rx="5" fill="#070817" fill-opacity=".85"/><rect x="17" y="89" width="24" height="17" rx="5" fill="#070817" fill-opacity=".85"/></pattern>' +
        '<pattern id="kpbFrames" width="236" height="118" patternUnits="userSpaceOnUse"><rect x="52" y="22" width="146" height="74" rx="9" fill="url(#kpbFrame)" stroke="#ffffff" stroke-opacity=".16"/><path d="M118 44l26 15-26 15z" fill="#ffffff" fill-opacity=".55"/></pattern>' +
      '</defs>' +
      '<rect width="1920" height="1080" fill="url(#kpbBase)"/>' +
      '<rect width="1920" height="1080" fill="url(#kpbViolet)"/>' +
      '<rect width="1920" height="1080" fill="url(#kpbCyan)"/>' +
      '<rect width="1920" height="1080" fill="url(#kpbAmber)"/>' +
      '<g stroke="#bcb8ff" stroke-opacity=".055" stroke-width="1" fill="none">' + grid + '</g>' +
      '<g class="kinopolka-backdrop__beam">' +
        '<path d="M1920 -40 L1920 20 L930 1080 L1240 1080 Z" fill="url(#kpbBeam)"/>' +
        '<path d="M1920 -10 L1920 40 L1460 1080 L1650 1080 Z" fill="url(#kpbBeam2)"/>' +
      '</g>' +
      '<g transform="translate(1745 190) rotate(-18)" opacity=".85">' +
        '<circle r="228" fill="none" stroke="#8f76ff" stroke-opacity=".2" stroke-width="30"/>' +
        '<circle r="166" fill="none" stroke="#ffd18a" stroke-opacity=".14" stroke-width="3"/>' +
        holes +
        '<circle r="44" fill="#090a1b" fill-opacity=".55" stroke="#ffd18a" stroke-opacity=".3" stroke-width="3"/>' +
        '<path d="M-44 0H-166M22 -38L83 -143M22 38L83 143" stroke="#c9b8ff" stroke-opacity=".14" stroke-width="10" stroke-linecap="round"/>' +
      '</g>' +
      '<text x="64" y="1040" font-family="Inter,Segoe UI,Arial,sans-serif" font-weight="800" font-size="150" letter-spacing="16" fill="none" stroke="#ffffff" stroke-opacity=".055" stroke-width="2">KINOPOLKA</text>' +
      '<g transform="translate(-140 912) rotate(-5 1200 60)">' +
        '<rect x="0" y="0" width="2300" height="118" rx="16" fill="url(#kpbStrip)" stroke="#ffffff" stroke-opacity=".08"/>' +
        '<rect x="0" y="0" width="2300" height="118" rx="16" fill="url(#kpbHoles)"/>' +
        '<rect x="0" y="0" width="2300" height="118" rx="16" fill="url(#kpbFrames)"/>' +
      '</g>' +
      '<g transform="translate(1985 -140) rotate(68)">' +
        '<rect x="0" y="0" width="1300" height="118" rx="16" fill="url(#kpbStrip)" opacity=".55"/>' +
        '<rect x="0" y="0" width="1300" height="118" rx="16" fill="url(#kpbHoles)" opacity=".85"/>' +
      '</g>' +
      '<g class="kinopolka-backdrop__dust">' + dust + sparkles + '</g>' +
    '</svg>';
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
      .menu__item.kinopolka-menu__item .kinopolka-menu__icon img{display:block;width:1.7em!important;height:1.7em!important;max-width:none;object-fit:contain}
      .kinopolka-settings-icon{display:block;width:2em!important;height:2em!important;object-fit:contain}
      .head__action.kinopolka-head-action svg{width:1.45em;height:1.45em}
      .kinopolka-activity-body{height:100%!important;overflow:hidden!important}

      .kinopolka-screen{--kp-ink:#f5f3ff;--kp-muted:rgba(230,227,248,.68);--kp-dim:rgba(226,223,246,.5);--kp-amber:#ffd18a;--kp-coral:#f48c68;--kp-violet:#a78bff;--kp-mint:#9be6c0;--kp-rose:#ff9b91;position:relative;box-sizing:border-box;height:100%;min-height:0;display:flex;flex-direction:column;padding:.85rem 0 1.2rem;color:var(--kp-ink);overflow:hidden;font-family:"Inter","Segoe UI","Roboto","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;text-align:left;isolation:isolate;background:#0a0b1c}
      .kinopolka-screen *,.kinopolka-screen *:before,.kinopolka-screen *:after{box-sizing:border-box}
      .kinopolka-backdrop{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;z-index:-3;pointer-events:none;display:block}
      .kinopolka-screen:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;z-index:-2;pointer-events:none;background:radial-gradient(120% 95% at 50% 0%,rgba(6,7,16,0) 0%,rgba(6,7,16,.2) 55%,rgba(6,7,16,.6) 100%),linear-gradient(180deg,rgba(6,7,16,.34) 0%,rgba(6,7,16,.18) 38%,rgba(6,7,16,.56) 100%)}
      .kinopolka-screen:after{content:"";position:absolute;top:0;right:0;bottom:0;left:0;z-index:-1;pointer-events:none;background:radial-gradient(62rem 20rem at 50% 0%,rgba(9,10,24,.5) 0%,rgba(9,10,24,0) 100%)}
      .kinopolka-backdrop__beam{animation:kinopolka-glow 7s ease-in-out infinite alternate}
      .kinopolka-backdrop__dust{animation:kinopolka-dust 9s ease-in-out infinite alternate}
      @keyframes kinopolka-glow{from{opacity:.72}to{opacity:1}}
      @keyframes kinopolka-dust{from{opacity:.62}to{opacity:1}}

      /* screen background variants */
      .kinopolka-screen.kinopolka-bg--transparent{background:transparent!important}
      .kinopolka-screen.kinopolka-bg--transparent:before,.kinopolka-screen.kinopolka-bg--transparent:after{display:none}
      .kinopolka-screen.kinopolka-bg--transparent .kinopolka-backdrop{display:none}
      .kinopolka-screen.kinopolka-bg--semi{background:transparent!important}
      .kinopolka-screen.kinopolka-bg--semi .kinopolka-backdrop{display:none}
      .kinopolka-screen.kinopolka-bg--semi:after{display:none}
      .kinopolka-screen.kinopolka-bg--semi:before{background:linear-gradient(180deg,rgba(6,7,16,.6) 0%,rgba(6,7,16,.42) 42%,rgba(6,7,16,.72) 100%)}
      .kinopolka-screen.kinopolka-bg--oled{background:#000!important}
      .kinopolka-screen.kinopolka-bg--oled:before,.kinopolka-screen.kinopolka-bg--oled:after{display:none}
      .kinopolka-screen.kinopolka-bg--oled .kinopolka-backdrop{display:none}
      .kinopolka-screen.kinopolka-bg--img1,.kinopolka-screen.kinopolka-bg--img2,.kinopolka-screen.kinopolka-bg--img3{background-color:#070817!important;background-image:linear-gradient(180deg,rgba(6,7,16,.68) 0%,rgba(6,7,16,.46) 42%,rgba(6,7,16,.8) 100%),var(--kp-screen-img);background-position:center;background-size:cover;background-repeat:no-repeat}
      .kinopolka-screen.kinopolka-bg--img1:before,.kinopolka-screen.kinopolka-bg--img2:before,.kinopolka-screen.kinopolka-bg--img3:before,.kinopolka-screen.kinopolka-bg--img1:after,.kinopolka-screen.kinopolka-bg--img2:after,.kinopolka-screen.kinopolka-bg--img3:after{display:none}
      .kinopolka-screen.kinopolka-bg--img1 .kinopolka-backdrop,.kinopolka-screen.kinopolka-bg--img2 .kinopolka-backdrop,.kinopolka-screen.kinopolka-bg--img3 .kinopolka-backdrop{display:none}

      .kinopolka-hero{position:relative;z-index:6;flex:0 0 auto;margin:0 3.2vw;border-radius:1.2rem;overflow:hidden;background:linear-gradient(116deg,rgba(26,27,50,.95) 0%,rgba(18,19,39,.94) 46%,rgba(33,25,66,.95) 100%);border:1px solid rgba(255,255,255,.1);box-shadow:0 1.1rem 2.6rem rgba(3,4,12,.5),inset 0 1px 0 rgba(255,255,255,.08);animation:kinopolka-rise .45s cubic-bezier(.2,.7,.2,1) both}
      .kinopolka-hero__aurora{position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;background:radial-gradient(24rem 12rem at 92% -24%,rgba(139,108,255,.5) 0%,rgba(139,108,255,0) 70%),radial-gradient(18rem 10rem at 72% 132%,rgba(255,152,104,.3) 0%,rgba(255,152,104,0) 70%)}
      .kinopolka-hero__grid{position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;opacity:.5;background-image:linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);background-size:2.8rem 2.8rem;background-position:right top}
      .kinopolka-hero__inner{position:relative;display:flex;align-items:center;justify-content:space-between;padding:.85rem 1.45rem .62rem}
      .kinopolka-hero__brand{display:flex;align-items:center;flex:1 1 auto;min-width:0}
      .kinopolka-hero__logo{flex:0 0 auto;width:3.9rem;height:3.9rem;display:flex;align-items:center;justify-content:center}
      .kinopolka-hero__logo-img{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 .35rem .8rem rgba(0,0,0,.5))}
      .kinopolka-hero__copy{padding-left:.95rem;min-width:0}
      .kinopolka-hero__eyebrow{display:block;font-size:.62rem;line-height:1;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--kp-amber);opacity:.95;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .kinopolka-hero__title{margin:.34rem 0 0;font-size:1.85rem;line-height:1;font-weight:800;letter-spacing:-.035em;color:#fff;white-space:nowrap}
      .kinopolka-hero__subtitle{margin:.34rem 0 0;font-size:.78rem;line-height:1.3;color:var(--kp-muted);max-width:33rem;font-weight:450;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

      .kinopolka-hero__stats{display:flex;align-items:stretch;flex:0 0 auto;margin-left:1.25rem}
      .kinopolka-stat{display:flex;flex-direction:column;justify-content:center;min-height:3.3rem;padding:.4rem .9rem;margin-left:.5rem;border-radius:.9rem;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
      .kinopolka-stat--count{flex-direction:row;align-items:center;padding:.35rem .95rem .35rem .9rem}
      .kinopolka-stat__value{font-size:1.65rem;line-height:1;font-weight:800;letter-spacing:-.03em;color:var(--kp-amber);font-variant-numeric:tabular-nums;margin-right:.6rem;background:linear-gradient(120deg,#ffe2ab 0%,#ffb27c 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
      .kinopolka-stat__stack{display:flex;flex-direction:column;justify-content:center;min-width:0}
      .kinopolka-stat__label{font-size:.74rem;line-height:1.15;font-weight:700;color:#fff;white-space:nowrap}
      .kinopolka-stat__sub{margin-top:.2rem;font-size:.62rem;line-height:1.15;color:var(--kp-dim);white-space:nowrap}
      .kinopolka-stat__kicker{font-size:.56rem;line-height:1;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--kp-dim);margin-bottom:.34rem;white-space:nowrap}
      .kinopolka-stat__text{font-size:.78rem;line-height:1.15;font-weight:700;color:#fff;white-space:nowrap;max-width:10.5rem;overflow:hidden;text-overflow:ellipsis}
      .kinopolka-stat--filter .kinopolka-stat__text{color:var(--kp-amber)}
      .kinopolka-stat--profile .kinopolka-stat__text{color:#e9e4ff}

      .kinopolka-hero__foot{position:relative;display:flex;align-items:center;min-height:1.5rem;padding:.18rem 1.45rem .48rem;font-size:.7rem;line-height:1.2;color:var(--kp-muted)}
      .kinopolka-hero__dot{flex:0 0 auto;width:.4rem;height:.4rem;border-radius:50%;margin-right:.5rem;background:var(--kp-mint);box-shadow:0 0 .55rem rgba(155,230,192,.7)}
      .kinopolka-hero__status{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .kinopolka-hero.is-refreshing .kinopolka-hero__dot{background:var(--kp-amber);box-shadow:0 0 .6rem rgba(255,209,138,.85);animation:kinopolka-pulse 1.1s ease-in-out infinite}
      .kinopolka-hero.is-idle .kinopolka-hero__dot{background:rgba(255,255,255,.3);box-shadow:none}
      .kinopolka-hero.is-error .kinopolka-hero__dot{background:var(--kp-rose);box-shadow:0 0 .6rem rgba(255,155,145,.75)}
      .kinopolka-hero.is-error .kinopolka-hero__status{color:#ffc0b8}
      .kinopolka-hero__progress{position:absolute;left:0;right:0;bottom:0;height:.17rem;overflow:hidden;opacity:0;transition:opacity .25s ease;pointer-events:none}
      .kinopolka-hero.is-refreshing .kinopolka-hero__progress{opacity:1}
      .kinopolka-hero__progress:after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:38%;background:linear-gradient(90deg,rgba(255,209,138,0),#ffd18a 35%,#a78bff 100%);animation:kinopolka-progress 1.35s cubic-bezier(.45,.05,.35,1) infinite}
      @keyframes kinopolka-rise{from{opacity:0;transform:translateY(.5rem)}to{opacity:1;transform:none}}
      @keyframes kinopolka-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.78)}}
      @keyframes kinopolka-progress{0%{left:-40%}100%{left:104%}}

      /* support the author (voluntary donation) */
      .kinopolka-donate{flex:0 0 auto;display:inline-flex;align-items:center;gap:.42rem;height:1.75rem;padding:0 .85rem;margin-left:auto;border:1px solid rgba(255,209,138,.38);border-radius:999px;background:linear-gradient(120deg,rgba(255,209,138,.18),rgba(167,139,255,.18));color:#ffe2ab;font-family:inherit;font-size:.72rem;font-weight:700;letter-spacing:.01em;white-space:nowrap;cursor:pointer;outline:none;transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease}
      .kinopolka-donate__icon{display:flex;align-items:center;justify-content:center}
      .kinopolka-donate__icon svg{width:1.05rem;height:1.05rem}
      .kinopolka-donate:hover{border-color:rgba(255,209,138,.7)}
      .kinopolka-donate.focus{border-color:rgba(255,209,138,.95);box-shadow:0 0 0 .1rem rgba(255,209,138,.4),0 .5rem 1.4rem rgba(0,0,0,.42);transform:translateY(-1px)}
      .kinopolka-donate-modal{display:flex;align-items:center;gap:1.2rem;padding:.5rem .2rem}
      .kinopolka-donate-modal__qr{flex:0 0 auto;width:11rem;height:11rem;border-radius:1rem;background:#fff;padding:.5rem;box-sizing:content-box}
      .kinopolka-donate-modal__text{min-width:0;font-size:.92rem;line-height:1.5;color:rgba(245,243,255,.86)}
      .kinopolka-donate-modal__lead{margin:0 0 .7rem}
      .kinopolka-donate-modal__link{display:inline-block;color:#ffd18a;font-weight:700;text-decoration:none;word-break:break-all}
      .kinopolka-donate-modal__note{margin:.7rem 0 0;color:rgba(230,227,248,.6)}
      .kinopolka-donate-box{display:flex;align-items:center;gap:.9rem;margin-top:.4rem}
      .kinopolka-donate-box__qr{flex:0 0 auto;width:7.5rem;height:7.5rem;border-radius:.7rem;background:#fff;padding:.4rem;box-sizing:content-box}
      .kinopolka-donate-box__text{min-width:0;font-size:.85rem;line-height:1.45}
      .kinopolka-donate-box__text p{margin:0 0 .5rem}
      .kinopolka-donate-box__link{color:#ffd18a;font-weight:700;text-decoration:none;word-break:break-all}
      .kinopolka-text p{margin:0 0 .7rem}
      .kinopolka-text p:last-child{margin-bottom:0}

      /* header (banner) background variants */
      .kinopolka-hero.kinopolka-hero--transparent{background:none;border-color:transparent;box-shadow:none}
      .kinopolka-hero.kinopolka-hero--transparent .kinopolka-hero__aurora,.kinopolka-hero.kinopolka-hero--transparent .kinopolka-hero__grid{display:none}
      .kinopolka-hero.kinopolka-hero--transparent .kinopolka-hero__inner,.kinopolka-hero.kinopolka-hero--transparent .kinopolka-hero__foot{text-shadow:0 1px 10px rgba(0,0,0,.65)}
      .kinopolka-hero.kinopolka-hero--transparent .kinopolka-stat{background:rgba(10,11,24,.34);border-color:rgba(255,255,255,.14)}
      .kinopolka-hero.kinopolka-hero--semi{background:rgba(12,13,30,.36);border-color:rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
      .kinopolka-hero.kinopolka-hero--semi .kinopolka-hero__aurora{opacity:.4}
      .kinopolka-hero.kinopolka-hero--semi .kinopolka-hero__grid{display:none}
      .kinopolka-hero.kinopolka-hero--semi .kinopolka-stat{background:rgba(10,11,24,.3)}
      .kinopolka-hero.kinopolka-hero--oled{background:#000;border-color:rgba(255,255,255,.1);box-shadow:none}
      .kinopolka-hero.kinopolka-hero--oled .kinopolka-hero__aurora,.kinopolka-hero.kinopolka-hero--oled .kinopolka-hero__grid{display:none}
      .kinopolka-hero.kinopolka-hero--oled .kinopolka-stat{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.14);box-shadow:none}
      .kinopolka-hero.kinopolka-hero--img1,.kinopolka-hero.kinopolka-hero--img2,.kinopolka-hero.kinopolka-hero--img3{background-color:#0b0c1e;background-image:linear-gradient(90deg,rgba(7,8,18,.94) 0%,rgba(7,8,18,.78) 44%,rgba(7,8,18,.42) 100%),var(--kp-banner-img);background-position:center;background-size:cover;background-repeat:no-repeat}
      .kinopolka-hero.kinopolka-hero--img1{background-position:center 82%}
      .kinopolka-hero.kinopolka-hero--img1 .kinopolka-hero__aurora,.kinopolka-hero.kinopolka-hero--img2 .kinopolka-hero__aurora,.kinopolka-hero.kinopolka-hero--img3 .kinopolka-hero__aurora,.kinopolka-hero.kinopolka-hero--img1 .kinopolka-hero__grid,.kinopolka-hero.kinopolka-hero--img2 .kinopolka-hero__grid,.kinopolka-hero.kinopolka-hero--img3 .kinopolka-hero__grid{display:none}
      .kinopolka-hero.kinopolka-hero--img1 .kinopolka-stat,.kinopolka-hero.kinopolka-hero--img2 .kinopolka-stat,.kinopolka-hero.kinopolka-hero--img3 .kinopolka-stat{background:rgba(10,11,24,.42)}

      .kinopolka-notice{flex:0 0 auto;display:none;align-items:flex-start;margin:.7rem 3.2vw 0;padding:.6rem .95rem;border-radius:.9rem;background:rgba(255,155,145,.1);border:1px solid rgba(255,155,145,.26);color:#ffc8c0;font-size:.78rem;line-height:1.4}
      .kinopolka-notice.is-visible{display:flex}
      .kinopolka-notice__icon{flex:0 0 auto;width:1.15rem;height:1.15rem;border-radius:50%;display:flex;align-items:center;justify-content:center;margin-right:.6rem;margin-top:.04rem;background:rgba(255,155,145,.22);color:#ffb8ad;font-size:.7rem;font-weight:800;line-height:1}
      .kinopolka-notice__text{min-width:0}

      .kinopolka__content{flex:1 1 auto;min-height:0;position:relative;z-index:1;margin-top:.7rem}
      .kinopolka__content:before{content:"";position:absolute;left:0;right:0;top:0;height:.75rem;z-index:4;pointer-events:none;background:linear-gradient(180deg,rgba(9,10,24,.75) 0%,rgba(9,10,24,0) 100%)}
      .kinopolka__content>.scroll{position:absolute;top:0;right:0;bottom:0;left:0;width:auto;height:auto;overflow:hidden}
      .kinopolka__content>.scroll .scroll__content{width:100%}
      .kinopolka__content .scroll__body{width:100%;box-sizing:border-box;padding:.3rem 3.2vw 3.4rem}
      body.touch-device .kinopolka__content>.scroll{overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch}

      .kinopolka-section{position:relative;z-index:2}
      .kinopolka-section+.kinopolka-section{margin-top:2.2rem}
      .kinopolka-section__head{position:relative;z-index:3;display:flex;align-items:center;margin:0 0 1.35rem;padding:0 .1rem}
      .kinopolka-section__head:before{content:"";position:absolute;left:-.8rem;right:-.8rem;top:-.55rem;bottom:-.2rem;z-index:-1;border-radius:1.1rem;background:linear-gradient(90deg,rgba(8,9,18,.88) 0%,rgba(8,9,18,.6) 40%,rgba(8,9,18,0) 100%)}
      .kinopolka-section__mark{flex:0 0 auto;width:.38rem;height:2.1rem;border-radius:99px;background:linear-gradient(180deg,#ffd18a 0%,#f48c68 52%,#a78bff 100%);box-shadow:0 0 .9rem rgba(244,140,104,.45)}
      .kinopolka-section__title{flex:0 0 auto;margin:0 0 0 .9rem;font-size:2.15rem;line-height:1;font-weight:800;letter-spacing:-.035em;color:#fff;text-shadow:0 .2rem 1.4rem rgba(0,0,0,.7)}
      .kinopolka-section__count{flex:0 0 auto;margin-left:.95rem;padding:.36rem .85rem;border-radius:999px;font-size:.9rem;line-height:1.05;font-weight:800;letter-spacing:.02em;color:var(--kp-amber);background:rgba(255,209,138,.14);border:1px solid rgba(255,209,138,.3);box-shadow:0 .3rem .9rem rgba(0,0,0,.35);font-variant-numeric:tabular-nums}
      .kinopolka-section__line{flex:1 1 auto;height:1px;margin-left:1.15rem;background:linear-gradient(90deg,rgba(255,255,255,.24),rgba(255,255,255,0))}

      .kinopolka-section__grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.55rem 1.1rem;align-items:start}
      .kinopolka-section--rows .kinopolka-section__head{margin-bottom:0}
      .kinopolka-section--rows .kinopolka-row__viewport{position:relative;overflow:hidden;margin:0 -3.2vw;padding:1.35rem 3.2vw 1rem}
      .kinopolka-section--rows .kinopolka-section__grid{display:flex;flex-wrap:nowrap;gap:1.1rem;width:max-content;align-items:flex-start;padding-right:1.4rem;will-change:transform;transition:transform .28s cubic-bezier(.2,.7,.2,1)}
      .kinopolka-section--rows .kinopolka-card{flex:0 0 auto;width:min(calc((93.6vw - 4.4rem) / 5),calc((100vh - 20rem) / 1.5))}
      .kinopolka-section+.kinopolka-section--rows,.kinopolka-section--rows+.kinopolka-section{margin-top:1.35rem}
      .kinopolka-card{position:relative;display:flex;flex-direction:column;min-width:0;border-radius:.95rem;outline:none;cursor:pointer;transform-origin:50% 50%;transition:transform .2s cubic-bezier(.2,.7,.2,1);will-change:transform}
      .kinopolka-card__poster{position:relative;height:0;padding-top:150%;border-radius:.85rem;overflow:hidden;background:linear-gradient(155deg,#27263c 0%,#16161f 100%);border:1px solid rgba(255,255,255,.09);box-shadow:0 .55rem 1.35rem rgba(0,0,0,.4);transition:border-color .2s ease,box-shadow .2s ease}
      .kinopolka-card__placeholder{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.16)}
      .kinopolka-card__placeholder svg{width:2.4rem;height:2.4rem}
      .kinopolka-card__img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .32s ease}
      .kinopolka-card__img.is-loaded{opacity:1}
      .kinopolka-card__shade{position:absolute;left:0;right:0;bottom:0;height:30%;pointer-events:none;background:linear-gradient(180deg,rgba(8,8,16,0) 0%,rgba(8,8,16,.42) 100%)}
      .kinopolka-card__topleft{position:absolute;top:.62rem;left:.62rem;z-index:1;display:flex;align-items:center}
      .kinopolka-card__rating,.kinopolka-card__type,.kinopolka-card__year{display:flex;align-items:center;height:1.8rem;padding:0 .64rem;border-radius:.6rem;background:rgba(9,9,18,.82);border:1px solid rgba(255,255,255,.15);box-shadow:0 .25rem .7rem rgba(0,0,0,.35);line-height:1;white-space:nowrap}
      .kinopolka-card__rating{color:var(--kp-amber)}
      .kinopolka-card__rating.is-high{color:var(--kp-mint);border-color:rgba(155,230,192,.32)}
      .kinopolka-card__rating.is-low{color:var(--kp-rose);border-color:rgba(255,155,145,.32)}
      .kinopolka-card__rating-label{font-size:.66rem;font-weight:800;letter-spacing:.06em;opacity:.92;margin-right:.32rem;text-transform:uppercase}
      .kinopolka-card__rating-value{font-size:.98rem;font-weight:800;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
      .kinopolka-card__year{margin-left:.34rem;padding:0 .56rem;font-size:.74rem;font-weight:800;letter-spacing:.01em;color:rgba(245,243,255,.9);font-variant-numeric:tabular-nums}
      .kinopolka-card__type{position:absolute;top:.62rem;right:.62rem;z-index:1;font-size:.72rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#f3f0ff}
      .kinopolka-card__type--tv{color:#e6dcff;border-color:rgba(167,139,255,.4)}
      .kinopolka-card__type--movie{color:#ffe2b6;border-color:rgba(255,209,138,.36)}
      .kinopolka-card__genres{position:absolute;left:.62rem;right:.62rem;bottom:.62rem;z-index:1;display:flex;align-items:center;overflow:hidden;pointer-events:none}
      .kinopolka-card__genre{flex:0 0 auto;max-width:9.5rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;height:1.5rem;line-height:1.46rem;padding:0 .64rem;margin-right:.34rem;border-radius:999px;background:rgba(12,12,24,.74);border:1px solid rgba(255,255,255,.18);color:rgba(245,243,255,.95);font-size:.66rem;font-weight:650;letter-spacing:.01em}
      .kinopolka-card__folder{display:inline-flex;align-items:center;flex:0 1 auto;min-width:0;max-width:9.5rem;padding:0 .58rem;background:rgba(12,12,24,.78);border-color:rgba(255,209,138,.32);color:#ffe6bd}
      .kinopolka-card__folder svg{flex:0 0 auto;width:.95em;height:.95em;margin-right:.34em;opacity:.92;stroke:#ffd18a}
      .kinopolka-card__folder-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .kinopolka-card__body{padding:.5rem .12rem 0;min-width:0}
      .kinopolka-screen.kinopolka-hide-overlays .kinopolka-card__topleft,.kinopolka-screen.kinopolka-hide-overlays .kinopolka-card__type,.kinopolka-screen.kinopolka-hide-overlays .kinopolka-card__genres{display:none}
      .kinopolka-card__title{font-size:.9rem;font-weight:650;line-height:1.27;color:#f1effb;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.54em;word-break:break-word;transition:color .2s ease}
      .kinopolka-card.focus{transform:scale(1.04);z-index:3}
      .kinopolka-card.focus .kinopolka-card__poster{border-color:rgba(255,209,138,.9);box-shadow:0 0 0 .12rem rgba(255,209,138,.55),0 0 0 .34rem rgba(167,139,255,.28),0 1.3rem 2.6rem rgba(0,0,0,.62)}
      .kinopolka-card.focus .kinopolka-card__title{color:#fff}
      .kinopolka-card.focus .kinopolka-card__img{filter:brightness(1.06)}
      @media(hover:hover){
        .kinopolka-card:hover{transform:scale(1.04);z-index:3}
        .kinopolka-card:hover .kinopolka-card__poster{border-color:rgba(255,209,138,.9);box-shadow:0 0 0 .12rem rgba(255,209,138,.55),0 0 0 .34rem rgba(167,139,255,.28),0 1.3rem 2.6rem rgba(0,0,0,.62)}
        .kinopolka-card:hover .kinopolka-card__title{color:#fff}
        .kinopolka-card:hover .kinopolka-card__img{filter:brightness(1.06)}
      }

      .kinopolka-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:3rem 2rem;max-width:36rem;margin:2rem auto 0;border-radius:1.5rem;background:rgba(16,17,36,.62);border:1px solid rgba(255,255,255,.09);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
      .kinopolka-empty__icon{width:4rem;height:4rem;border-radius:1.25rem;display:flex;align-items:center;justify-content:center;margin-bottom:1rem;background:linear-gradient(140deg,rgba(255,209,138,.16) 0%,rgba(167,139,255,.22) 100%);border:1px solid rgba(255,255,255,.1);color:var(--kp-amber)}
      .kinopolka-empty__icon svg{width:2rem;height:2rem}
      .kinopolka-empty__title{font-size:1.28rem;font-weight:800;letter-spacing:-.02em;color:#fff;margin-bottom:.45rem}
      .kinopolka-empty__text{font-size:.88rem;line-height:1.55;color:var(--kp-muted);max-width:28rem}

      @media(max-width:1180px),(max-height:700px){
        .kinopolka-screen{padding-top:.55rem;padding-bottom:.8rem}
        .kinopolka-hero{margin:0 2.2vw;border-radius:.95rem}
        .kinopolka-hero__inner{padding:.55rem .9rem .4rem}
        .kinopolka-hero__logo{width:2.9rem;height:2.9rem}
        .kinopolka-hero__copy{padding-left:.7rem}
        .kinopolka-hero__eyebrow{font-size:.5rem;letter-spacing:.14em}
        .kinopolka-hero__title{margin-top:.24rem;font-size:1.32rem}
        .kinopolka-hero__subtitle{display:none}
        .kinopolka-hero__stats{margin-left:.7rem}
        .kinopolka-stat{min-height:2.5rem;padding:.25rem .55rem;margin-left:.35rem;border-radius:.7rem}
        .kinopolka-stat--count{padding:.25rem .55rem .25rem .5rem}
        .kinopolka-stat__value{font-size:1.32rem;margin-right:.42rem}
        .kinopolka-stat__label{font-size:.6rem}
        .kinopolka-stat__sub{margin-top:.14rem;font-size:.5rem}
        .kinopolka-stat__kicker{font-size:.46rem;letter-spacing:.1em;margin-bottom:.2rem}
        .kinopolka-stat__text{font-size:.62rem;max-width:7rem}
        .kinopolka-hero__foot{min-height:1rem;padding:.06rem .9rem .28rem;font-size:.56rem}
        .kinopolka-donate{height:1.35rem;padding:0 .6rem;font-size:.55rem;gap:.3rem}
        .kinopolka-donate__icon svg{width:.85rem;height:.85rem}
        .kinopolka-hero__dot{width:.3rem;height:.3rem;margin-right:.35rem}
        .kinopolka-notice{margin:.5rem 2.2vw 0;padding:.45rem .7rem;font-size:.64rem;border-radius:.7rem}
        .kinopolka-notice__icon{width:.9rem;height:.9rem;font-size:.54rem;margin-right:.45rem;margin-top:0}
        .kinopolka__content{margin-top:.4rem}
        .kinopolka__content:before{height:.6rem}
        .kinopolka__content .scroll__body{padding:.1rem 2.2vw 1.6rem}
        .kinopolka-section+.kinopolka-section{margin-top:1.35rem}
        .kinopolka-section__head{margin-bottom:.8rem}
        .kinopolka-section__head:before{left:-.5rem;right:-.5rem;top:-.35rem;bottom:-.15rem}
        .kinopolka-section__mark{width:.28rem;height:1.45rem}
        .kinopolka-section__title{margin-left:.65rem;font-size:1.4rem}
        .kinopolka-section__count{margin-left:.55rem;padding:.22rem .55rem;font-size:.68rem}
        .kinopolka-section__line{margin-left:.7rem}
        .kinopolka-section__grid{gap:.95rem .55rem}
        .kinopolka-section--rows .kinopolka-row__viewport{margin:0 -2.2vw;padding:.8rem 2.2vw .5rem}
        .kinopolka-section--rows .kinopolka-section__grid{gap:.55rem;padding-right:.9rem}
        .kinopolka-section--rows .kinopolka-card{width:min(calc((95.6vw - 2.2rem) / 5),calc((100vh - 13rem) / 1.5))}
        .kinopolka-section+.kinopolka-section--rows,.kinopolka-section--rows+.kinopolka-section{margin-top:1.05rem}
        .kinopolka-card__poster{border-radius:.62rem}
        .kinopolka-card__placeholder svg{width:1.5rem;height:1.5rem}
        .kinopolka-card__topleft{top:.4rem;left:.4rem}
        .kinopolka-card__rating,.kinopolka-card__type,.kinopolka-card__year{height:1.42rem;padding:0 .44rem;border-radius:.44rem}
        .kinopolka-card__year{margin-left:.22rem;padding:0 .36rem;font-size:.55rem}
        .kinopolka-card__type{position:absolute;top:.4rem;right:.4rem;font-size:.56rem;letter-spacing:.05em}
        .kinopolka-card__rating-label{font-size:.5rem;margin-right:.2rem}
        .kinopolka-card__rating-value{font-size:.76rem}
        .kinopolka-card__genres{left:.4rem;right:.4rem;bottom:.4rem}
        .kinopolka-card__genre{height:1.12rem;line-height:1.08rem;padding:0 .42rem;margin-right:.22rem;font-size:.5rem;max-width:6.5rem}
        .kinopolka-card__folder{padding:0 .38rem;max-width:7.8rem}
        .kinopolka-card__body{padding-top:.35rem}
        .kinopolka-card__title{font-size:.7rem;min-height:2.54em}
        .kinopolka-card__meta{margin-top:.16rem;font-size:.54rem}
        .kinopolka-card.focus .kinopolka-card__poster,.kinopolka-card:hover .kinopolka-card__poster{box-shadow:0 0 0 .1rem rgba(255,209,138,.6),0 0 0 .24rem rgba(167,139,255,.26),0 .8rem 1.6rem rgba(0,0,0,.55)}
        .kinopolka-empty{padding:2rem 1.4rem;margin-top:1rem}
        .kinopolka-empty__icon{width:3.2rem;height:3.2rem;border-radius:1rem}
        .kinopolka-empty__title{font-size:1.05rem}
        .kinopolka-empty__text{font-size:.74rem}
      }
      @media(max-width:760px){
        .kinopolka-hero__eyebrow{max-width:12rem}
        .kinopolka-stat--filter{display:none}
      }
      @media(prefers-reduced-motion:reduce){
        .kinopolka-hero,.kinopolka-hero__dot,.kinopolka-hero__progress:after,.kinopolka-backdrop__beam,.kinopolka-backdrop__dust{animation:none!important}
        .kinopolka-card,.kinopolka-card__poster,.kinopolka-card__img{transition:none!important}
      }
    `;
    document.head.appendChild(style);
  }

  // Support the author: a small modal with the donation QR code and the link.
  function donateSettingsHtml() {
    return '<div class="kinopolka-donate-box">' +
      '<img class="kinopolka-donate-box__qr" src="' + DONATE_QR + '" alt="QR">' +
      '<div class="kinopolka-donate-box__text">' +
      '<p>' + t('donate_text') + '</p>' +
      '<a class="kinopolka-donate-box__link" href="' + DONATE_URL + '" target="_blank" rel="noopener">' + DONATE_URL + '</a>' +
      '</div></div>';
  }

  function openDonateModal() {
    if (!Lampa.Modal || typeof Lampa.Modal.open !== 'function') return;
    if (typeof Lampa.Modal.opened === 'function' && Lampa.Modal.opened()) return;
    const wrap = document.createElement('div');
    wrap.className = 'kinopolka-donate-modal';
    const qr = document.createElement('img');
    qr.className = 'kinopolka-donate-modal__qr';
    qr.alt = 'QR';
    qr.src = DONATE_QR;
    const text = document.createElement('div');
    text.className = 'kinopolka-donate-modal__text';
    const lead = document.createElement('p');
    lead.className = 'kinopolka-donate-modal__lead';
    lead.textContent = t('donate_text');
    const link = document.createElement('a');
    link.className = 'kinopolka-donate-modal__link selector';
    link.href = DONATE_URL;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = DONATE_URL;
    const openLink = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      try { window.open(DONATE_URL, '_blank', 'noopener'); } catch (error) {}
    };
    link.addEventListener('click', openLink);
    link.addEventListener('hover:enter', openLink);
    const note = document.createElement('p');
    note.className = 'kinopolka-donate-modal__note';
    note.textContent = t('donate_note');
    text.appendChild(lead);
    text.appendChild(link);
    text.appendChild(note);
    wrap.appendChild(qr);
    wrap.appendChild(text);
    try {
      Lampa.Modal.open({ title: t('donate_title'), html: $(wrap), size: 'medium' });
    } catch (error) {}
  }

  function Screen() {
    addStyles();
    const api = this;
    const html = $(
      '<div class="kinopolka-screen">' +
        buildBackdrop() +
        '<header class="kinopolka-hero">' +
          '<div class="kinopolka-hero__aurora" aria-hidden="true"></div>' +
          '<div class="kinopolka-hero__grid" aria-hidden="true"></div>' +
          '<div class="kinopolka-hero__inner">' +
            '<div class="kinopolka-hero__brand">' +
              '<span class="kinopolka-hero__logo" aria-hidden="true">' + HERO_ICON + '</span>' +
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
            '<button type="button" class="kinopolka-donate selector">' +
              '<span class="kinopolka-donate__icon" aria-hidden="true">' + COFFEE_ICON + '</span>' +
              '<span class="kinopolka-donate__text"></span>' +
            '</button>' +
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
    const donateNode = html.find('.kinopolka-donate');
    const donateElement = donateNode && donateNode.length ? donateNode[0] : null;
    if (donateElement) {
      donateElement.addEventListener('click', () => openDonateModal());
      donateElement.addEventListener('hover:enter', () => openDonateModal());
    }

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
    let builtLayout = '';

    function applyAppearance() {
      const screenBg = getScreenBg();
      const bannerBg = getBannerBg();
      const base = assetBase();
      const screenClass = 'kinopolka-bg--';
      const bannerClass = 'kinopolka-hero--';
      if (html && html[0]) {
        SCREEN_BG_MODES.forEach((mode) => html[0].classList.remove(screenClass + mode));
        html[0].classList.add(screenClass + screenBg);
        if (BG_IMAGES[screenBg]) html[0].style.setProperty('--kp-screen-img', 'url("' + base + BG_IMAGES[screenBg] + '")');
        else html[0].style.removeProperty('--kp-screen-img');
        html[0].classList.toggle('kinopolka-hide-overlays', !getOverlays());
      }
      if (heroNode && heroNode[0]) {
        BANNER_BG_MODES.forEach((mode) => heroNode[0].classList.remove(bannerClass + mode));
        heroNode[0].classList.add(bannerClass + bannerBg);
        if (BG_IMAGES[bannerBg]) heroNode[0].style.setProperty('--kp-banner-img', 'url("' + base + BG_IMAGES[bannerBg] + '")');
        else heroNode[0].style.removeProperty('--kp-banner-img');
      }
    }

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
      const visual = getLayoutMode() + ':' + getBannerBg() + ':' + getScreenBg() + ':' + (getOverlays() ? 'ov1' : 'ov0');
      let alias;
      try { alias = getProfileAlias(); }
      catch { return 'invalid:' + getFilterMode() + ':' + readSelected().join(',') + ':' + getLanguage() + ':' + visual; }
      const cache = readCache(alias);
      const folders = readSelected().map((id) => {
        const folder = cache.folders[id];
        return id + ':' + ((folder && folder.updatedAt) || 0) + ':' + ((folder && Array.isArray(folder.items) && folder.items.length) || 0);
      }).join('|');
      return alias + ':' + getFilterMode() + ':' + getLanguage() + ':' + visual + ':' + folders;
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
      eyebrowNode.text(t('eyebrow') + ' — ' + t('version_label') + ' ' + PLUGIN_VERSION);
      titleNode.text(t('screen_title'));
      subtitleNode.text(t('subtitle'));
      if (donateNode && donateNode.length) {
        donateNode.find('.kinopolka-donate__text').text(t('donate_name'));
        donateNode.attr('aria-label', t('donate_title'));
      }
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

      const topLeft = document.createElement('div');
      topLeft.className = 'kinopolka-card__topleft';
      const rating = Number(item.rating) || 0;
      if (rating > 0) {
        const badge = document.createElement('span');
        badge.className = 'kinopolka-card__rating' + (rating >= 7 ? ' is-high' : rating < 5.5 ? ' is-low' : '');
        const ratingLabel = document.createElement('span');
        ratingLabel.className = 'kinopolka-card__rating-label';
        ratingLabel.textContent = t('rating_prefix');
        const ratingValue = document.createElement('span');
        ratingValue.className = 'kinopolka-card__rating-value';
        ratingValue.textContent = rating.toFixed(1);
        badge.appendChild(ratingLabel);
        badge.appendChild(ratingValue);
        topLeft.appendChild(badge);
      }
      if (item.year) {
        const yearBadge = document.createElement('span');
        yearBadge.className = 'kinopolka-card__year';
        yearBadge.textContent = String(item.year);
        topLeft.appendChild(yearBadge);
      }
      if (topLeft.childNodes.length) poster.appendChild(topLeft);

      const isTv = item.mediaType === 'tv';
      const typeBadge = document.createElement('span');
      typeBadge.className = 'kinopolka-card__type ' + (isTv ? 'kinopolka-card__type--tv' : 'kinopolka-card__type--movie');
      typeBadge.textContent = isTv ? t('badge_series') : t('badge_movie');
      poster.appendChild(typeBadge);

      const genres = localizedGenres(item.genres).slice(0, 2);
      const folderName = folderTitle(item.folder || 'planned');
      const genresNode = document.createElement('div');
      genresNode.className = 'kinopolka-card__genres';
      genres.forEach((genre) => {
        const chip = document.createElement('span');
        chip.className = 'kinopolka-card__genre';
        chip.textContent = genre;
        genresNode.appendChild(chip);
      });
      const folderChip = document.createElement('span');
      folderChip.className = 'kinopolka-card__genre kinopolka-card__folder';
      folderChip.innerHTML = FOLDER_MINI_ICON;
      const folderText = document.createElement('span');
      folderText.className = 'kinopolka-card__folder-text';
      folderText.textContent = folderName;
      folderChip.appendChild(folderText);
      folderChip.title = folderName;
      genresNode.appendChild(folderChip);
      poster.appendChild(genresNode);

      const body = document.createElement('div');
      body.className = 'kinopolka-card__body';
      const titleNode = document.createElement('div');
      titleNode.className = 'kinopolka-card__title';
      titleNode.textContent = title;
      titleNode.title = title;
      body.appendChild(titleNode);
      card.appendChild(poster);
      card.appendChild(body);

      card.addEventListener('hover:focus', () => {
        if (destroyed || building) return;
        lastCard = card;
        lastFocusedId = id;
        lastFocusedSection = sectionState.id;
        ensureSectionBatch(sectionState, index);
        ensureCardVisible(card);
        if (sectionState.isRows) ensureRowVisible(sectionState, card);
      });
      card.addEventListener('hover:enter', () => {
        if (!destroyed) openFullCard(item);
      });
      card.addEventListener('hover:long', () => {
        if (!destroyed && !building) showFavoritePicker(item, null);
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
      if (getLayoutMode() === 'rows') return;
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

    // Scrolls only when the focused card is out of view, keeping section headings visible when possible.
    function ensureCardVisible(card) {
      if (!scroll || !card) return;
      const root = scroll.render(true);
      const view = root.getBoundingClientRect();
      const rect = card.getBoundingClientRect();
      if (!view.height) return;
      const pad = 8;
      let delta = 0;
      const section = card.closest ? card.closest('.kinopolka-section') : null;
      const isRows = !!(section && section.classList.contains('kinopolka-section--rows'));
      const sectionHead = section && section.querySelector ? section.querySelector('.kinopolka-section__head') : null;

      if (isRows && sectionHead) {
        // In the rows layout a section is one heading plus one poster row, so the whole section is scrolled into view.
        // A card whose top edge is on screen still looks cut off, because the row is taller than the space left under
        // the heading - that is what left the series row stuck below the fold on LG webOS.
        const headRect = sectionHead.getBoundingClientRect();
        const rowBox = section && section.querySelector ? section.querySelector('.kinopolka-row__viewport') : null;
        const rowRect = rowBox ? rowBox.getBoundingClientRect() : rect;
        const top = Math.min(headRect.top, rowRect.top);
        const bottom = Math.max(headRect.bottom, rowRect.bottom);
        if (top < view.top + pad) {
          // The section is above the window: bring its heading back to the top.
          delta = top - (view.top + pad);
        } else if (bottom > view.bottom - pad) {
          // The section is below the window: scroll as little as possible, and align the heading to the top of the
          // window when the section does not fit into it at all.
          const fits = (bottom - top) <= (view.height - pad * 2);
          delta = fits ? (bottom - (view.bottom - pad)) : (top - (view.top + pad));
        }
      } else if (rect.bottom > view.bottom - pad) {
        delta = rect.bottom - (view.bottom - pad);
      } else if (rect.top < view.top + pad) {
        delta = rect.top - (view.top + pad);
        const parent = card.parentNode;
        if (parent && parent.children) {
          let position = -1;
          for (let i = 0; i < parent.children.length; i++) {
            if (parent.children[i] === card) { position = i; break; }
          }
          if (position >= 0 && position < 5) {
            const head = section && section.querySelector ? section.querySelector('.kinopolka-section__head') : null;
            if (head) delta = head.getBoundingClientRect().top - (view.top + pad);
          }
        }
      }
      if (Math.abs(delta) > 1) {
        try { scroll.wheel(delta); } catch {}
      }
    }

    // Horizontal scrolling for the "rows" layout: keeps the focused card inside the visible row window.
    function ensureRowVisible(sectionState, card) {
      if (!sectionState || !sectionState.isRows || !sectionState.viewport || !sectionState.track || !card) return;
      const styles = getComputedStyle(sectionState.viewport);
      const padLeft = parseFloat(styles.paddingLeft) || 0;
      const padRight = parseFloat(styles.paddingRight) || 0;
      const viewWidth = sectionState.viewport.clientWidth;
      // The visible card area is the viewport content box (without its paddings).
      const contentWidth = viewWidth - padLeft - padRight;
      if (contentWidth <= 0) return;
      const pad = 18;
      const contentLeft = padLeft;
      const contentRight = padLeft + contentWidth;
      const left = padLeft + card.offsetLeft;
      const right = left + card.offsetWidth;
      let offset = sectionState.offset || 0;
      if (right > contentRight - pad - offset) offset = -(right - (contentRight - pad));
      else if (left < contentLeft + pad - offset) offset = -(left - (contentLeft + pad));
      // Never scroll further than the last card: the old limit used the padded width and clipped the last poster.
      const maxShift = Math.max(0, sectionState.track.scrollWidth - contentWidth);
      offset = Math.max(-maxShift, Math.min(0, offset));
      if (Math.abs(offset - (sectionState.offset || 0)) > 0.5) {
        sectionState.offset = offset;
        sectionState.track.style.transform = 'translate3d(' + offset.toFixed(1) + 'px,0,0)';
      }
    }

    // True when the focus is on a card of the first section — the support button of the header goes above it.
    function isFirstSectionFocused() {
      if (!sections.length || !donateElement) return false;
      const focused = document.querySelector('.selector.focus');
      if (!focused || !focused.classList.contains('kinopolka-card')) return false;
      const section = focused.closest ? focused.closest('.kinopolka-section') : null;
      if (!section || section.getAttribute('data-section') !== sections[0].id) return false;
      return true;
    }

    // The support button lives in the header, so it is added to the navigation collection separately.
    function syncCollection() {
      try {
        Lampa.Controller.collectionSet(scroll.render(true));
        if (donateNode && donateNode.length) Lampa.Controller.collectionAppend(donateNode);
      } catch {}
    }

    function buildContent(force, options) {
      if (!scroll || destroyed) return;
      options = options || {};
      const layoutMode = getLayoutMode();
      const isRows = layoutMode === 'rows';
      const layoutChanged = Boolean(builtLayout) && builtLayout !== layoutMode;
      applyAppearance();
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
      let preserveExact = false;
      if (preserveId) {
        for (let i = 0; i < state.list.length; i++) {
          const section = state.list[i];
          const index = section.items.findIndex((item) => String(item.id) === String(preserveId));
          if (index >= 0) {
            preserveTarget = { sectionId: section.id, index, item: section.items[index] };
            preserveExact = true;
            break;
          }
        }
      }
      if (!preserveTarget && lastFocusedSection) {
        const fallback = state.list.find((section) => section.id === lastFocusedSection);
        if (fallback && fallback.items.length) preserveTarget = { sectionId: fallback.id, index: 0, item: fallback.items[0] };
      }

      const previousScroll = scroll.position();
      building = true;
      scroll.clear();
      scroll.reset();
      sections = [];
      lastCard = null;

      state.list.forEach((section) => {
        const sectionState = { id: section.id, title: section.title, items: section.items, rendered: 0, isRows: isRows, offset: 0, viewport: null, track: null };
        const wrapper = document.createElement('section');
        wrapper.className = 'kinopolka-section' + (isRows ? ' kinopolka-section--rows' : '');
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
        if (isRows) {
          const viewport = document.createElement('div');
          viewport.className = 'kinopolka-row__viewport';
          viewport.appendChild(grid);
          wrapper.appendChild(head);
          wrapper.appendChild(viewport);
          sectionState.viewport = viewport;
          sectionState.track = grid;
        } else {
          wrapper.appendChild(head);
          wrapper.appendChild(grid);
        }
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
      builtLayout = layoutMode;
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
          if (preserveExact && !layoutChanged) {
            try {
              if (previousScroll) scroll.shift(-previousScroll);
            } catch {}
          } else {
            scroll.reset();
          }
          ensureCardVisible(targetEl);
          if (isContentActive()) {
            try {
              syncCollection();
              Lampa.Controller.collectionFocus(targetEl, scroll.render(true));
            } catch {}
          }
        }
      } else {
        lastFocusedId = '';
        lastFocusedSection = '';
        if (isContentActive()) {
          try { syncCollection(); } catch {}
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
        syncCollection();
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
        // Up from the first section goes to the support button in the header, and from there to the Lampa header.
        const focused = document.querySelector('.selector.focus');
        if (donateElement && focused === donateElement) {
          Lampa.Controller.toggle('head');
          return;
        }
        if (isFirstSectionFocused()) {
          try { Lampa.Controller.collectionFocus(donateElement, scroll.render(true)); } catch {}
          return;
        }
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
      if (!scroll || !lastCard || !document.body.contains(lastCard)) return;
      // In the rows layout the heading of the section has to stay on screen, so the section is aligned, not the card.
      if (getLayoutMode() === 'rows') ensureCardVisible(lastCard);
      else scroll.update(lastCard, true);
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
    settingsApi.addComponent({ component: PLUGIN_ID, name: t('settings_component_name'), icon: SETTINGS_ICON, before: 'plugins' });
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
      param: { name: OVERLAYS_KEY, type: 'trigger', default: true },
      field: { name: t('settings_overlays_name'), description: t('settings_overlays_desc') },
      onChange: () => { refreshVisibleScreen(); }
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
      param: {
        name: LAYOUT_KEY,
        type: 'select',
        values: { grid: t('layout_grid'), rows: t('layout_rows') },
        default: 'grid'
      },
      field: { name: t('settings_layout_name'), description: t('settings_layout_desc') },
      onChange: () => { refreshVisibleScreen(); }
    });
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: {
        name: BANNER_BG_KEY,
        type: 'select',
        values: {
          glass: t('bg_glass'),
          transparent: t('bg_transparent'),
          semi: t('bg_semi'),
          oled: t('bg_oled'),
          img1: t('bg_img1'),
          img2: t('bg_img2'),
          img3: t('bg_img3')
        },
        default: 'glass'
      },
      field: { name: t('settings_banner_bg_name'), description: t('settings_banner_bg_desc') },
      onChange: () => { refreshVisibleScreen(); }
    });
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: {
        name: SCREEN_BG_KEY,
        type: 'select',
        values: {
          cinema: t('bg_cinema'),
          transparent: t('bg_screen_transparent'),
          semi: t('bg_semi'),
          oled: t('bg_oled'),
          img1: t('bg_img1'),
          img2: t('bg_img2'),
          img3: t('bg_img3')
        },
        default: 'cinema'
      },
      field: { name: t('settings_screen_bg_name'), description: t('settings_screen_bg_desc') },
      onChange: () => { refreshVisibleScreen(); }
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
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_license', type: 'static' },
      field: { name: t('settings_license_name'), description: t('settings_license_desc') }
    });
    settingsApi.addParam({
      component: PLUGIN_ID,
      param: { name: 'kinopolka_donate', type: 'static' },
      field: { name: t('donate_settings_name'), description: donateSettingsHtml() }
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
