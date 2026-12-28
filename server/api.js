// Rotas da API do lago.
import crypto from "node:crypto";
import * as external from "./external.js";

const MINUTE = 60 * 1000;
const VISIT_GAP = 30 * MINUTE;      // uma visita nova após 30 min sem aparecer
const OFFLINE_AFTER = 90 * 1000;    // sem sinal do PC há 90 s: offline
const PETS_PER_MINUTE = 60;         // limite de festas por visitante
const POSTS_PER_MINUTE = 120;       // limite de pedidos de escrita por IP

const sha = (s) => crypto.createHash("sha256").update(s).digest();
// compara segredos sem revelar, pelo tempo de resposta, onde diferem
const sameSecret = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const text = (v) => (typeof v === "string" ? v.slice(0, 120) : "");

export function createApi({ db, config, sources = external, now = Date.now }) {
  let window = 0;
  const posts = new Map();
  function tooMany(ip) {
    const minute = Math.floor(now() / MINUTE);
    if (minute !== window) { window = minute; posts.clear(); }
    posts.set(ip, (posts.get(ip) || 0) + 1);
    return posts.get(ip) > POSTS_PER_MINUTE;
  }

  // guarda respostas externas; se a fonte falhar, devolve a última boa e tenta daqui a um minuto
  const pending = new Map();
  async function cached(key, ttl, load) {
    const row = db.read(key);
    if (row && now() - row.at < ttl) return JSON.parse(row.body);
    if (!pending.has(key)) {
      pending.set(key, load()
        .then((value) => { db.write(key, value, now()); return value; })
        .catch((err) => {
          console.error(key, err.message);
          const value = row ? JSON.parse(row.body) : null;
          db.write(key, value, now() - ttl + MINUTE);
          return value;
        })
        .finally(() => pending.delete(key)));
    }
    return pending.get(key);
  }

  function status() {
    const row = db.read("status");
    const online = !!row && now() - row.at < OFFLINE_AFTER;
    return { online, music: online ? JSON.parse(row.body).music : null };
  }

  // o PC envia o seu sinal de vida e a música atual
  function setStatus(headers, body) {
    if (!sameSecret(headers.authorization || "", "Bearer " + config.statusToken)) return [401, { error: "unauthorized" }];
    if (!body) return [400, { error: "bad request" }];
    const music = body.music && text(body.music.title)
      ? { title: text(body.music.title), artist: text(body.music.artist) } : null;
    db.write("status", { music }, now());
    return [200, { ok: true }];
  }

  // visitas e festas
  function visit(path, { headers, ip, body }) {
    // só o próprio site pode escrever
    if (headers.origin && URL.parse(headers.origin)?.host !== headers.host) return [403, { error: "forbidden" }];
    const agent = headers["user-agent"] || "";
    if (/bot|crawl|spider|preview/i.test(agent)) return [200, db.counts()];

    // identifica o visitante sem guardar o IP
    const hash = crypto.createHmac("sha256", config.visitorSecret).update(ip + "|" + agent).digest("hex");
    const at = now();
    const seen = db.touchVisitor(hash, at);
    if (seen.added || at - seen.last_seen > VISIT_GAP) db.bump("visits", 1);

    if (path === "/api/pet") {
      const minute = Math.floor(at / MINUTE);
      const used = seen.pet_minute === minute ? seen.pet_count : 0;
      const n = Math.max(0, Math.min(Math.floor(Number(body?.n)) || 0, PETS_PER_MINUTE - used));
      if (n) {
        db.setPetWindow(hash, minute, used + n);
        db.bump("pets", n);
      }
    }
    return [200, db.counts()];
  }

  // devolve [código HTTP, dados]
  return async function handle({ method, path, headers, ip, body }) {
    if (method === "GET" && path === "/api/state") {
      const user = config.githubUser;
      const [weather, projects] = await Promise.all([
        cached("weather", 15 * MINUTE, sources.weather),
        user ? cached("github:" + user, 60 * MINUTE, () => sources.projects(user)) : null,
      ]);
      return [200, { ...db.counts(), ...status(), weather, github: user, projects }];
    }
    if (method === "POST" && ["/api/visit", "/api/pet", "/api/status"].includes(path)) {
      if (tooMany(ip)) return [429, { error: "slow down" }];
      return path === "/api/status" ? setStatus(headers, body) : visit(path, { headers, ip, body });
    }
    return [404, { error: "not found" }];
  };
}
