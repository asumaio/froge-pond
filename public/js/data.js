// ---------- time in Porto ----------
// difference in minutes between a time zone and UTC
function offset(date, timeZone) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric",
  }).formatToParts(date).map((x) => [x.type, Number(x.value)]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(date / 60000) * 60000) / 60000);
}
let localHour = 12;
function tick() {
  const now = new Date();
  const text = now.toLocaleTimeString("en-GB", { timeZone: TZ });
  const [h, m] = text.split(":").map(Number);
  localHour = h + m / 60;
  $("#clock").textContent = text;
  const month = new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "numeric" }).format(now);
  state.party = state.forceParty ?? month === "6";
  $("#party").hidden = !state.party;
  $("#pond").classList.toggle("party", state.party);
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now).split("-").map(Number);
  state.event = state.forceEvent ? (Events.LIST[state.forceEvent] ? state.forceEvent : null) : Events.on(...day);
  $("#event").hidden = !state.event;
  $("#event").textContent = state.event ? Events.LIST[state.event].name : "";
  const diff = (offset(now, Intl.DateTimeFormat().resolvedOptions().timeZone) - offset(now, TZ)) / 60;
  $("#tz").textContent = diff === 0 ? "same time as you"
    : `you're ${Math.abs(diff)}h ${diff > 0 ? "ahead" : "behind"}`;
}
tick();
setInterval(tick, 1000);

// ---------- live data ----------
async function api(url, body) {
  const res = await fetch(url, body && { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(url + " " + res.status);
  return res.json();
}
function showCounts(c) {
  $("#visits").textContent = c.visits.toLocaleString("en-US");
  $("#visits-label").textContent = c.visits === 1 ? "visit" : "visits";
  $("#uniques-label").textContent = c.uniques === 1 ? "firefly (unique visitor)" : "fireflies (unique visitors)";
  $("#uniques").textContent = c.uniques.toLocaleString("en-US");
  pets = c.pets;
  showPets();
  if (state.real) Object.assign(state.real, c);
  state.uniques = Number(state.forceFlies) || c.uniques;
}
// merge the real data with whatever was picked in the preview panel
function applyReal() {
  const w = state.real?.weather;
  const m = state.real?.music;
  const force = (choice, real) => (choice ? choice === "1" : real);
  state.online = force(state.forceOnline, !!state.real?.online);
  state.music = force(state.forceMusic, !!m);
  state.song = m ? [m.artist, m.title].filter(Boolean).join(" - ") : "Sample Artist - Sample Song";
  state.weather = state.forceWeather || w?.sky || "clear";
  state.cold = force(state.forceCold, state.forceWeather ? state.forceWeather === "snow" : !!w && w.temp < 10);
  if (w) state.sun = { rise: w.rise, set: w.set };
  state.uniques = Number(state.forceFlies) || state.real?.uniques || 0;
  $("#weather").textContent = state.forceWeather ? state.forceWeather + " (preview)" : w ? w.temp + "°C, " + w.sky : "weather unavailable";
  render();
}
async function refresh() {
  try {
    const data = await api("/api/state");
    state.real = data;
    showCounts(data);
    if (data.github) {
      $("#github").href = "https://github.com/" + encodeURIComponent(data.github);
      if (data.projects) showProjects(data.projects);
    }
  } catch (err) { console.warn(err.message); }
  applyReal();
}
