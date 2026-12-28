import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openDb } from "../server/db.js";
import { createApi } from "../server/api.js";

function setup() {
  const clock = { t: Date.UTC(2027, 0, 1) };
  const api = createApi({
    db: openDb(":memory:"),
    config: { visitorSecret: "test-only", statusToken: "test-only-token", githubUser: "someone" },
    sources: { weather: async () => ({ temp: 10, sky: "clear", rise: 8, set: 17 }), projects: async () => [] },
    now: () => clock.t,
  });
  const call = (method, path, { ip = "10.0.0.1", headers = {}, body = {} } = {}) =>
    api({ method, path, ip, body, headers: { host: "pond.test", "user-agent": "browser", ...headers } });
  return { clock, call };
}

test("counts visits and unique visitors", async () => {
  const { clock, call } = setup();
  await call("POST", "/api/visit");
  assert.equal((await call("POST", "/api/visit"))[1].visits, 1);
  clock.t += 31 * 60 * 1000;
  assert.equal((await call("POST", "/api/visit"))[1].visits, 2);
  const [, c] = await call("POST", "/api/visit", { ip: "10.0.0.2" });
  assert.deepEqual([c.visits, c.uniques], [3, 2]);
});

test("ignores bots and refuses other origins", async () => {
  const { call } = setup();
  assert.equal((await call("POST", "/api/visit", { headers: { "user-agent": "Googlebot" } }))[1].uniques, 0);
  assert.equal((await call("POST", "/api/visit", { headers: { origin: "https://other.test" } }))[0], 403);
  assert.equal((await call("POST", "/api/visit", { headers: { origin: "https://pond.test" } }))[0], 200);
});

test("limits pets per minute", async () => {
  const { call } = setup();
  assert.equal((await call("POST", "/api/pet", { body: { n: 1000 } }))[1].pets, 60);
  assert.equal((await call("POST", "/api/pet", { body: { n: 5 } }))[1].pets, 60);
});

test("status needs the token and expires", async () => {
  const { clock, call } = setup();
  const body = { music: { title: "song", artist: "band" } };
  assert.equal((await call("POST", "/api/status", { body }))[0], 401);
  assert.equal((await call("POST", "/api/status", { body, headers: { authorization: "Bearer test-only-token" } }))[0], 200);
  let [, state] = await call("GET", "/api/state");
  assert.deepEqual([state.online, state.music.title], [true, "song"]);
  clock.t += 91 * 1000;
  [, state] = await call("GET", "/api/state");
  assert.deepEqual([state.online, state.music], [false, null]);
});

test("backs up the database once a day and keeps the newest copies", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pond-"));
  const db = openDb(":memory:");
  db.bump("pets", 7);
  for (const day of ["2027-01-01", "2027-01-02", "2027-01-02", "2027-01-03"]) db.backup(dir, day, 2);
  assert.deepEqual(fs.readdirSync(dir).sort(), ["pond-2027-01-02.sqlite", "pond-2027-01-03.sqlite"]);
  const copy = openDb(path.join(dir, "pond-2027-01-03.sqlite"));
  assert.equal(copy.counts().pets, 7);
  copy.close();
  db.close();
  fs.rmSync(dir, { recursive: true, force: true });
});
