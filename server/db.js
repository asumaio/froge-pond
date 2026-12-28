// Base de dados SQLite (incluída no Node).
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";

export function openDb(file) {
  const sql = new DatabaseSync(file);
  sql.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  const run = (q, ...args) => sql.prepare(q).run(...args);
  const get = (q, ...args) => sql.prepare(q).get(...args);

  const bump = (name, n) =>
    run("INSERT INTO counters (name, value) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET value = value + ?", name, n, n);
  const counter = (name) => get("SELECT value FROM counters WHERE name = ?", name)?.value ?? 0;

  return {
    bump,
    counts: () => ({ visits: counter("visits"), pets: counter("pets"), uniques: get("SELECT COUNT(*) AS n FROM visitors").n }),
    // regista a passagem de um visitante e devolve o que se sabia dele antes
    touchVisitor(hash, now) {
      const added = run("INSERT OR IGNORE INTO visitors (hash, first_seen, last_seen) VALUES (?, ?, ?)", hash, now, now).changes > 0;
      const before = get("SELECT last_seen, pet_minute, pet_count FROM visitors WHERE hash = ?", hash);
      run("UPDATE visitors SET last_seen = ? WHERE hash = ?", now, hash);
      return { added, ...before };
    },
    setPetWindow: (hash, minute, count) => run("UPDATE visitors SET pet_minute = ?, pet_count = ? WHERE hash = ?", minute, count, hash),
    read: (key) => get("SELECT body, at FROM cache WHERE key = ?", key),
    write: (key, value, at) => run("INSERT OR REPLACE INTO cache (key, body, at) VALUES (?, ?, ?)", key, JSON.stringify(value), at),
    close: () => sql.close(),
  };
}
