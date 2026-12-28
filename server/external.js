// Dados de fora: tempo no Porto (Open-Meteo) e repositórios públicos (GitHub).
const PORTO = "latitude=41.15&longitude=-8.61";

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "user-agent": "pond-site", accept: "application/json" }, signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

export async function weather() {
  const d = await fetchJson(`https://api.open-meteo.com/v1/forecast?${PORTO}&current=temperature_2m,weather_code&daily=sunrise,sunset&timezone=Europe%2FLisbon&forecast_days=1`);
  const code = d.current.weather_code;
  const sky = (code >= 71 && code <= 77) || code === 85 || code === 86 ? "snow"
    : (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95 ? "rain"
    : code <= 1 ? "clear" : "cloudy";
  const hour = (iso) => Number(iso.slice(11, 13)) + Number(iso.slice(14, 16)) / 60;
  return { temp: Math.round(d.current.temperature_2m), sky, rise: hour(d.daily.sunrise[0]), set: hour(d.daily.sunset[0]) };
}

export async function projects(user) {
  const repos = await fetchJson(`https://api.github.com/users/${encodeURIComponent(user)}/repos?type=owner&sort=pushed&per_page=30`);
  return repos.filter((r) => !r.fork && !r.archived && !r.private).slice(0, 6)
    .map((r) => ({ name: r.name, desc: r.description || "", lang: r.language || "", url: r.html_url }));
}
