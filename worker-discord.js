// Cloudflare Worker: manda avisos al canal de Discord (inicio del torneo, resultados de cada serie y campeón).
// Nada secreto va aquí: el enlace del canal de Discord se guarda en Cloudflare como secreto DISCORD_WEBHOOK.
// Variables (Settings > Variables): ALLOWED_ORIGIN, SITE_URL, FIREBASE_PROJECT, DB_URL. Guía: «Cloudflare - Avisos de Discord.md»
const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
const J = (s) => JSON.parse(new TextDecoder().decode(b64u(s)));
let jwk = { t: 0, keys: [] };
async function keys() {
  if (Date.now() - jwk.t < 3600e3 && jwk.keys.length) return jwk.keys;
  const r = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
  jwk = { t: Date.now(), keys: (await r.json()).keys || [] };
  return jwk.keys;
}
// Comprueba que el pase viene de alguien que entró de verdad a TU página (firmado por Google/Firebase)
async function verify(tok, project) {
  const [h, p, s] = String(tok).split(".");
  if (!s) throw new Error("pase inválido");
  const head = J(h), pay = J(p);
  if (head.alg !== "RS256") throw new Error("pase inválido");
  const k = (await keys()).find((x) => x.kid === head.kid);
  if (!k) throw new Error("pase desconocido");
  const key = await crypto.subtle.importKey("jwk", k, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  if (!(await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(s), new TextEncoder().encode(h + "." + p)))) throw new Error("firma inválida");
  const n = Date.now() / 1000;
  if (pay.exp < n || pay.iat > n + 120 || pay.aud !== project || pay.iss !== "https://securetoken.google.com/" + project || !pay.sub) throw new Error("pase vencido o de otro proyecto");
  return pay;
}
const round = (m) => (m.id === "GF" ? "Gran Final" : m.br === "W" ? `Ganadores · Ronda ${m.round}` : `Perdedores · Ronda ${m.round}`);

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const okOrigin = !env.ALLOWED_ORIGIN || origin === env.ALLOWED_ORIGIN;
    const cors = { "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*", "Vary": "Origin", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization" };
    const send = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return send({ error: "usa POST" }, 405);
    if (!okOrigin) return send({ error: "origen no permitido" }, 403);
    if (!env.DISCORD_WEBHOOK || !env.FIREBASE_PROJECT || !env.DB_URL) return send({ error: "faltan variables o el secreto DISCORD_WEBHOOK en Cloudflare" }, 500);
    let tok = (req.headers.get("Authorization") || "").replace(/^Bearer /, ""), body;
    try { await verify(tok, env.FIREBASE_PROJECT); body = await req.json(); } catch (e) { return send({ error: "no autorizado" }, 401); }
    const tid = String(body.tid || "");
    if (!/^[A-Za-z0-9_-]{2,40}$/.test(tid) || !["inicio", "serie"].includes(body.tipo)) return send({ error: "datos no válidos" }, 400);
    const get = async (path) => (await fetch(`${env.DB_URL}/${path}.json?auth=${encodeURIComponent(tok)}`)).json();
    const [meta, players, bracket, draw] = await Promise.all([get("tlist/" + tid), get(`tourn/${tid}/players`), get(`tourn/${tid}/bracket`), get(`tourn/${tid}/draw`)]);
    if (!meta || meta.test || meta.hidden || meta.status === "cancelado") return send({ ok: true, omitido: "torneo de prueba, oculto o cancelado" });
    const nm = (s) => ((players || {})[s] || {}).name || "Jugador " + s;
    const link = (env.SITE_URL ? env.SITE_URL.replace(/\/$/, "") : "") + "/torneo.html?t=" + tid;
    let embed, dedupe;
    if (body.tipo === "inicio") {
      if (meta.status !== "progreso" || !draw || !draw.at || Date.now() - draw.at > 600e3) return send({ ok: true, omitido: "no es reciente" });
      dedupe = `inicio/${tid}/${draw.at}`;
      embed = { title: `🏁 ¡Empieza ${meta.name}!`, description: `El sorteo ya está hecho y los brackets están listos. ¡Mucha suerte a todos!`, color: 0xf2c14e, url: link };
    } else {
      const m = (bracket || {})[String(body.mid || "")];
      if (!m || !m.winner || !m.at || Date.now() - m.at > 600e3) return send({ ok: true, omitido: "no es reciente" });
      dedupe = `serie/${tid}/${m.id}/${m.at}`;
      const loser = m.winner === m.a ? m.b : m.a;
      const next = Object.values(bracket).filter((x) => x.a && x.b && !x.winner).slice(0, 6).map((x) => `• ${round(x)}: **${nm(x.a)}** vs **${nm(x.b)}**`);
      if (m.id === "GF") embed = { title: `🏆 ¡${nm(m.winner)} es el campeón de ${meta.name}!`, description: `Gran Final: **${nm(m.winner)}** ${Math.max(m.wa, m.wb)} - ${Math.min(m.wa, m.wb)} **${nm(loser)}**`, color: 0xf2c14e, url: link };
      else embed = { title: `✅ ${meta.name} · ${round(m)}`, description: `**${nm(m.winner)}** venció a **${nm(loser)}** (${Math.max(m.wa, m.wb)} - ${Math.min(m.wa, m.wb)})` + (next.length ? `\n\n**Combates listos ahora:**\n${next.join("\n")}` : ""), color: 0x2ecc71, url: link };
    }
    // No repetir el mismo aviso si varias personas lo piden a la vez
    const cache = caches.default, ck = new Request("https://avisos.invalid/" + dedupe);
    if (await cache.match(ck)) return send({ ok: true, omitido: "ya enviado" });
    await cache.put(ck, new Response("1", { headers: { "Cache-Control": "max-age=86400" } }));
    const r = await fetch(env.DISCORD_WEBHOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "Torneos Axie", embeds: [embed] }) });
    return send(r.ok ? { ok: true } : { error: "Discord respondió " + r.status }, r.ok ? 200 : 502);
  },
};
