// https://4stories.me/historyofart/* を Cloud Run の美術史サイトへ中継する Worker。
// 4stories.me のほかのパスには関与しない（ルートは wrangler.toml の routes で /historyofart* だけ）。
const PREFIX = '/historyofart';
const PASS = ['accept', 'accept-encoding', 'accept-language', 'if-none-match', 'if-modified-since', 'range', 'user-agent'];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === PREFIX) return Response.redirect(`${url.origin}${PREFIX}/${url.search}`, 301);
    if (!url.pathname.startsWith(PREFIX + '/')) return new Response('Not found', { status: 404 });
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
    }

    const origin = new URL(env.ORIGIN);
    const target = new URL(url.pathname + url.search, origin);
    const headers = new Headers();
    for (const h of PASS) if (request.headers.has(h)) headers.set(h, request.headers.get(h));

    const res = await fetch(target, { method: request.method, headers, redirect: 'manual', cf: { cacheEverything: true } });
    const out = new Response(res.body, res);
    // オリジン（run.app）を指す転送先は 4stories.me に書き換える
    const loc = res.headers.get('location');
    if (loc) {
      const l = new URL(loc, target);
      if (l.host === origin.host) out.headers.set('location', `${url.origin}${l.pathname}${l.search}`);
    }
    return out;
  },
};
