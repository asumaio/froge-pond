// Estado partilhado pelos outros scripts.
const $ = (s) => document.querySelector(s);
const TZ = "Europe/Lisbon"; // o Porto usa o fuso de Lisboa

// Os valores reais vêm da API; o painel de preview pode substituí-los.
const state = { online: false, music: false, song: "", forceOnline: "", forceMusic: "", weather: "clear", temp: null, cold: false, sun: { rise: 7.5, set: 18 }, happy: false, hour: null,
  uniques: 0, party: false, forceParty: null, real: null, forceWeather: "", forceFlies: "" };
const SAYS = {
  rain: "froge loves this weather.", clear: "good night for fireflies.",
  cloudy: "ribbit.", snow: "is that... snow?",
};
