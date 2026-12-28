// SQLite database (built into Node).
import fs from "node:fs";
import path from "node:path";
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
    // records a visit and returns what was known about the visitor before
    touchVisitor(hash, now) {
      const added = run("INSERT OR IGNORE INTO visitors (hash, first_seen, last_seen) VALUES (?, ?, ?)", hash, now, now).changes > 0;
      const before = get("SELECT last_seen, pet_minute, pet_count FROM visitors WHERE hash = ?", hash);
      run("UPDATE visitors SET last_seen = ? WHERE hash = ?", now, hash);
      return { added, ...before };
    },
    setPetWindow: (hash, minute, count) => run("UPDATE visitors SET pet_minute = ?, pet_count = ? WHERE hash = ?", minute, count, hash),
    read: (key) => get("SELECT body, at FROM cache WHERE key = ?", key),
    write: (key, value, at) => run("INSERT OR REPLACE INTO cache (key, body, at) VALUES (?, ?, ?)", key, JSON.stringify(value), at),
    // one copy per day in `dir`, keeping the newest `keep`
    backup(dir, day = new Date().toISOString().slice(0, 10), keep = 14) {
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
      const file = path.join(dir, `pond-${day}.sqlite`);
      if (!fs.existsSync(file)) sql.prepare("VACUUM INTO ?").run(file);
      const old = fs.readdirSync(dir).filter((n) => /^pond-\d{4}-\d\d-\d\d\.sqlite$/.test(n)).sort().slice(0, -keep);
      for (const name of old) fs.unlinkSync(path.join(dir, name));
    },
    close: () => sql.close(),
  };
}
