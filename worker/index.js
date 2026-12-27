// Votes for the pieces. The rules are in src/votes.blood; this carries votes to the database and totals back.
import rules from "./votes.wasm";
import KNOWN from "./known.js";

const blood = new WebAssembly.Instance(rules, {}).exports;
blood.__wasm_call_ctors?.();
const lend = (text) => {
  const bytes = new TextEncoder().encode(text), at = blood.blood_alloc(bytes.length || 1, 1) >>> 0;
  new Uint8Array(blood.memory.buffer, at, bytes.length).set(bytes);
  return { at, n: bytes.length, free: () => blood.blood_free(at, bytes.length || 1) };
};
const known = lend(KNOWN);
const judge = (text) => {
  const t = lend(text), said = blood.vote_read(t.at, t.n, known.at, known.n);
  t.free();
  return said;
};
const answer = (body, status = 200, headers = {}) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers } });

// The address itself is never stored: only a hash of it with a secret that lives for one day.
async function sentToday(request, db, day) {
  await db.batch([
    db.prepare("delete from secrets where day < ?").bind(day),
    db.prepare("delete from sent where day < ?").bind(day),
    db.prepare("insert or ignore into secrets values (?, ?)").bind(day, crypto.randomUUID()),
  ]);
  const { secret } = await db.prepare("select secret from secrets where day = ?").bind(day).first();
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret + request.headers.get("CF-Connecting-IP")));
  const address = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return db.prepare("insert into sent values (?, ?, 1) on conflict (day, address) do update set n = n + 1 returning n").bind(day, address).first("n");
}

async function vote(request, env) {
  if (request.headers.get("Origin") !== new URL(request.url).origin) return answer({ error: "Votes come from the page itself." }, 403);
  if (Number(request.headers.get("Content-Length")) > 200) return answer({ error: "This is not a vote." }, 413);
  const text = (await request.text()).slice(0, 200), said = judge(text);
  if (!said) return answer({ error: "This is not a vote." }, 400);
  const quick = await env.MINUTE.limit({ key: request.headers.get("CF-Connecting-IP") ?? "" });
  const day = new Date().toISOString().slice(0, 10);
  if (!quick.success || !blood.vote_open((await sentToday(request, env.DB, day)) - 1)) return answer({ error: "Too many votes from here. Try again later." }, 429);
  const [phone, piece] = text.split(" ");
  if (said === 3) await env.DB.prepare("delete from votes where piece = ? and phone = ?").bind(piece, phone).run();
  else await env.DB.prepare("insert into votes values (?, ?, ?, ?) on conflict (piece, phone) do update set liked = excluded.liked, day = excluded.day").bind(piece, phone, said === 1 ? 1 : 0, day).run();
  return answer({ ok: true });
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    try {
      if (pathname === "/api/vote" && request.method === "POST") return await vote(request, env);
      if (pathname === "/api/loves" && request.method === "GET") {
        // Only the loves are public. How often a piece was passed over stays with us.
        const cache = caches.default, had = await cache.match(request.url);
        if (had) return had;
        const { results } = await env.DB.prepare("select piece, count(*) as n from votes where liked = 1 group by piece").all();
        const loves = answer(Object.fromEntries(results.map((r) => [r.piece, r.n])), 200, { "Cache-Control": "public, max-age=60" });
        ctx.waitUntil(cache.put(request.url, loves.clone()));
        return loves;
      }
    } catch (error) {
      console.error("Votes:", error);
      return answer({ error: "The votes are not working right now." }, 500);
    }
    if (pathname.startsWith("/api/")) return answer({ error: "Nothing here." }, 404);
    return env.ASSETS.fetch(request);
  },
};
