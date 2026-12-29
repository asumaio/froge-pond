// ---------- Froge thinks out loud ----------
const THOUGHTS = [
  "one more turn... (it was not one more turn)",
  "my code works. i don't know why.",
  "99 little bugs in the code...",
  "it works on my pond.",
  "i'm not lazy. i'm on energy saving mode.",
  "have you tried turning the pond off and on?",
  "ribbit driven development.",
  "i don't trust that duck.",
  "you can pick me up, you know.",
  "git commit -m \"fixed stuff\"",
];
let lastTouch = performance.now();
addEventListener("pointerdown", () => (lastTouch = performance.now()));
(function think() {
  setTimeout(() => {
    const quiet = performance.now() - lastTouch > 8000;
    if (quiet && fx.checked && state.online && !jump && !drag && !document.hidden)
      say(THOUGHTS[Math.floor(Math.random() * THOUGHTS.length)], 3500);
    think();
  }, 12000 + Math.random() * 14000);
})();

// ---------- the tab misses you ----------
const pageTitle = document.title;
addEventListener("visibilitychange", () => (document.title = document.hidden ? "froge misses you..." : pageTitle));

// ---------- hats ----------
const HATS = [null, "crown", "wizard", "shades"];
function nextHat() {
  hat = HATS[(HATS.indexOf(hat) + 1) % HATS.length];
  say({ crown: "bow before me.", wizard: "you shall not ribbit!", shades: "deal with it." }[hat] || "back to basics.");
}
let hatTyped = "";
addEventListener("keydown", (e) => {
  hatTyped = (hatTyped + e.key.toLowerCase()).slice(-3);
  if (hatTyped === "hat") nextHat();
});

// ---------- pick up and throw Froge ----------
let grab = null, thrown = false;
$("#froge").addEventListener("pointerdown", (e) => {
  thrown = false;
  if (!jump) grab = { x: e.clientX, y: e.clientY };
});
addEventListener("pointermove", (e) => {
  if (!grab || (!drag && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 8)) return;
  if (!drag) say("wheee!", 60000);
  const p = toScene(e);
  drag = { x: p.x, y: p.y + 14 };
});
function release() {
  grab = null;
  if (!drag) return;
  thrown = true;
  const high = drag.y < layout.hz;
  jump = { from: { ...frog }, to: seat, start: performance.now() - CROUCH, air: 600, height: 24, left: true };
  drag = null;
  say(high ? "i can fly! ...i can't fly." : "rude.");
}
addEventListener("pointerup", release);
addEventListener("pointercancel", release);
// letting go after a drag is not a pet
$("#froge").addEventListener("click", (e) => {
  if (thrown) e.stopImmediatePropagation();
  thrown = false;
}, true);

// ---------- a duck drops by ----------
const DUCK = [
  "........OOO.....",
  ".......OLLYO....",
  ".......OLKYOOO..",
  ".......OYYYRRRO.",
  "........OYyOOO..",
  ".OO....OLYyO....",
  ".OLOOOOLYYYyO...",
  ".OLYYYYYYYYyO...",
  "..OYYWWWYYYyO...",
  "...OyyyyyyyO....",
  "....OOOOOOO.....",
];
const duck = Object.assign(document.createElement("button"), { type: "button", id: "duck", title: "a duck", hidden: true });
const duckArt = Object.assign(document.createElement("canvas"), { width: 16, height: DUCK.length });
// the button is only the click area; the scene canvas paints the duck
duck.setAttribute("aria-label", "Poke the duck");
$("#pond").append(duck);
DUCK.forEach((row, y) => [...row].forEach((c, x) => {
  if (c === ".") return;
  const g = duckArt.getContext("2d");
  g.fillStyle = { O: "#3b2415", Y: "#ffd84a", L: "#fff08a", y: "#e0a92e", K: "#111111", R: "#ff8a3d", W: "#fff1b0" }[c];
  g.fillRect(x, y, 1, 1);
}));

let swim = null;
function swimStep(t) {
  if (!swim) return;
  const k = (t - swim.start) / 22000;
  if (k >= 1 || !fx.checked) { swim = null; duck.hidden = true; Scene.setDuck(null); return callDuck(); }
  const x = -16 + k * (layout.W + 32), y = layout.hz + 14 + Math.sin(t / 300);
  place(duck, x, y);
  Scene.setDuck({ img: duckArt, x, y });
  requestAnimationFrame(swimStep);
}
function sendDuck() {
  if (swim) return; // one duck at a time
  if (document.hidden || !fx.checked) return callDuck();
  Object.assign(duck.style, { width: 16 * layout.S + "px", height: DUCK.length * layout.S + "px" });
  duck.hidden = false;
  swim = { start: performance.now() };
  requestAnimationFrame(swimStep);
}
function callDuck(wait = 30000 + Math.random() * 40000) {
  setTimeout(sendDuck, wait);
}
callDuck(12000);
duck.addEventListener("click", () => {
  Scene.splash(parseFloat(duck.style.left) / layout.S, layout.hz + 18, 10);
  nextHat();
  say("quack! the duck left you a surprise.");
});
