// Cloudflare Worker: trae los IDs de los Axies de una Ronin usando TU llave de Sky Mavis.
// La llave NO va aquí: se guarda en Cloudflare como secreto SKYMAVIS_KEY.
// Variable ALLOWED_ORIGIN = la dirección de tu página (ej. https://tuusuario.github.io), sin barra al final.
const QUERIES = [
  "query($o:String!,$f:Int!){axies(auctionType:All,criteria:{},from:$f,sort:IdAsc,size:100,owner:$o){total results{id}}}",
  "query($o:String!,$f:Int!){axies(from:$f,sort:IdAsc,size:100,owner:$o){total results{id}}}",
];
const MAX = 200;

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const okOrigin = !env.ALLOWED_ORIGIN || origin === env.ALLOWED_ORIGIN;
    const cors = { "Access-Control-Allow-Origin": okOrigin && origin ? origin : (env.ALLOWED_ORIGIN || "*"), "Vary": "Origin", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    const send = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=60" } });
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (!okOrigin) return send({ error: "origen no permitido" }, 403);
    const url = new URL(req.url);
    const owner = (url.searchParams.get("owner") || "").trim().toLowerCase().replace(/^ronin:/, "0x");
    if (!/^0x[a-f0-9]{40}$/.test(owner)) return send({ error: "Ronin no válida" }, 400);
    if (!env.SKYMAVIS_KEY) return send({ error: "falta el secreto SKYMAVIS_KEY en Cloudflare" }, 500);
    const debug = url.searchParams.get("debug") === "1";
    let lastErr = "";
    for (const q of QUERIES) {
      try {
        const ids = []; let total = 0;
        for (let from = 0; from < MAX; from += 100) {
          const r = await fetch("https://api-gateway.skymavis.com/graphql/marketplace", {
            method: "POST", headers: { "Content-Type": "application/json", "X-API-Key": env.SKYMAVIS_KEY },
            body: JSON.stringify({ query: q, variables: { o: owner, f: from } }),
          });
          const j = await r.json().catch(() => ({}));
          if (!r.ok || j.errors || !j.data || !j.data.axies) { lastErr = "HTTP " + r.status + " " + JSON.stringify(j.errors || j).slice(0, 300); throw new Error(lastErr); }
          total = j.data.axies.total || 0; j.data.axies.results.forEach((a) => ids.push(String(a.id)));
          if (ids.length >= total) break;
        }
        return send({ ids: ids.slice(0, MAX), total });
      } catch (e) { lastErr = lastErr || String(e); }
    }
    return send(debug ? { error: "la consulta falló", detalle: lastErr } : { error: "la consulta falló" }, 502);
  },
};
