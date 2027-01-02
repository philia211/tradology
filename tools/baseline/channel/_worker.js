/* The closed channel: nothing is served without the app's own key, so the bundle is not a page
   anyone can browse to. Everything else is a 404. */
const KEY = "a5ea7068862babc2977dcbe639c8b37a";

export default {
  async fetch(request, env) {
    if ((request.headers.get("x-tz-key") || "") !== KEY) {
      return new Response("Not Found", { status: 404, headers: { "content-type": "text/plain", "cache-control": "no-store" } });
    }
    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    out.headers.set("cache-control", "no-store, no-cache, must-revalidate, max-age=0");
    out.headers.set("x-tz-channel", "1");
    return out;
  }
};
