/**
 * Kinopolka CORS proxy for Cloudflare Workers (free plan is enough).
 *
 * Why it is needed: Kinopoisk GraphQL answers only to https://www.kinopoisk.ru
 * and does not send CORS headers for other origins, so Lampa on LG webOS and in
 * browsers cannot read the public lists directly. This Worker forwards the
 * GraphQL request to Kinopoisk, adds the required service headers and returns
 * the response with Access-Control-Allow-Origin: *.
 *
 * Setup:
 *   1. https://dash.cloudflare.com -> Workers & Pages -> Create -> Create Worker.
 *   2. Give it a name, for example kinopolka-proxy, and deploy.
 *   3. Edit the code, paste this file, deploy again.
 *   4. Put the worker URL (https://kinopolka-proxy.<your-subdomain>.workers.dev)
 *      into Lampa -> Settings -> Kinopolka -> "CORS proxy for webOS & browser".
 *
 * The Worker also accepts an optional ?url= query parameter with another
 * Kinopoisk-compatible endpoint, which keeps it usable as a generic proxy.
 */

const KINOPOISK_ENDPOINT = 'https://graphql.kinopoisk.ru/graphql/';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, service-id, source-id, x-preferred-language',
  'Access-Control-Max-Age': '86400'
};

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, CORS_HEADERS)
      });
    }

    try {
      const requestUrl = new URL(request.url);
      const target = requestUrl.searchParams.get('url') || KINOPOISK_ENDPOINT;
      if (!/^https:\/\/graphql\.kinopoisk\.ru\//i.test(target)) {
        return new Response(JSON.stringify({ error: 'Target endpoint is not allowed' }), {
          status: 400,
          headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, CORS_HEADERS)
        });
      }

      const body = await request.text();
      const upstream = await fetch(target, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'service-id': '25',
          'source-id': '1',
          'x-preferred-language': 'ru',
          'Origin': 'https://www.kinopoisk.ru',
          'Referer': 'https://www.kinopoisk.ru/'
        },
        body
      });

      const text = await upstream.text();
      return new Response(text, {
        status: upstream.status,
        headers: Object.assign({
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store'
        }, CORS_HEADERS)
      });
    } catch (error) {
      return new Response(JSON.stringify({ error: 'Proxy request failed', details: String(error && error.message || error) }), {
        status: 502,
        headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, CORS_HEADERS)
      });
    }
  }
};
