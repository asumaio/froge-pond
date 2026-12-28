// Servidor do site: ficheiros de public/ e a API. Sem dependências.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { loadConfig, ROOT } from "./config.js";
import { openDb } from "./db.js";
import { createApi } from "./api.js";

const config = loadConfig();
const handle = createApi({ db: openDb(path.join(config.dataDir, "pond.sqlite")), config });
const PUBLIC = path.join(ROOT, "public");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".ico": "image/x-icon" };
const HEADERS = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "content-security-policy":
    "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:",
};

// atrás de um proxy, o IP real é o último que o proxy acrescentou
const clientIp = (req) =>
  (config.trustProxy && req.headers["x-forwarded-for"]?.split(",").at(-1).trim()) || req.socket.remoteAddress || "";

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    if ((size += chunk.length) > 2048) throw Object.assign(new Error("body too large"), { status: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { return null; }
}

function sendFile(req, res, pathname) {
  if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
  const file = path.join(PUBLIC, pathname === "/" ? "index.html" : pathname);
  if (!file.startsWith(PUBLIC + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, body) => {
    if (err) return res.writeHead(404, HEADERS).end("not found");
    const type = TYPES[path.extname(file)] || "application/octet-stream";
    res.writeHead(200, { ...HEADERS, "content-type": type + "; charset=utf-8", "cache-control": "no-cache" });
    res.end(req.method === "HEAD" ? undefined : body);
  });
}

async function onRequest(req, res) {
  const { pathname } = new URL(req.url, "http://localhost");
  if (!pathname.startsWith("/api/")) return sendFile(req, res, pathname);
  const body = req.method === "POST" ? await readJson(req) : null;
  const [status, data] = await handle({ method: req.method, path: pathname, headers: req.headers, ip: clientIp(req), body });
  res.writeHead(status, { ...HEADERS, "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(data));
}

http.createServer((req, res) => {
  onRequest(req, res).catch((err) => {
    console.error(err.message);
    if (!res.headersSent) res.writeHead(err.status || 500);
    res.end();
  });
}).listen(config.port, config.host, () => console.log(`pond running on http://${config.host}:${config.port}`));
