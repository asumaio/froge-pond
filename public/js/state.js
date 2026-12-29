// State shared by the other scripts.
const $ = (s) => document.querySelector(s);
const TZ = "Europe/Lisbon"; // Porto uses the Lisbon time zone

// Real values come from the API; the preview panel can override them.
const state = { online: false, music: false, song: "", forceOnline: "", forceMusic: "", weather: "clear", temp: null, cold: false, sun: { rise: 7.5, set: 18 }, happy: false, hour: null,
  uniques: 0, party: false, forceParty: null, real: null, forceWeather: "", forceFlies: "", forceCold: "", event: null, forceEvent: "", fireworks: false };
const SAYS = {
  rain: "froge loves this weather.", clear: "good night for fireflies.",
  cloudy: "ribbit.", snow: "is that... snow?",
};
