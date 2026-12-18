export default {
  async fetch(request, env) {
    if (!env.TC_PASSWORD) {
      return new Response("Access not configured", {
        status: 503
      });
    }

    const expected = "Basic " + btoa("tc:" + env.TC_PASSWORD);
    const supplied = request.headers.get("Authorization") || "";

    const encoder = new TextEncoder();
    const a = await crypto.subtle.digest("SHA-256", encoder.encode(expected));
    const b = await crypto.subtle.digest("SHA-256", encoder.encode(supplied));

    if (!crypto.subtle.timingSafeEqual(a, b)) {
      return new Response("Authentication required", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="Transfer Center"',
          "Cache-Control": "no-store"
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
