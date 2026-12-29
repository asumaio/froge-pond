// ---------- positions ----------
let layout;
let seat = "hello"; // lily pad Froge is sitting on
let jump = null;    // jump in progress
let drag = null;    // where Froge is being held
let ground = 0;     // water level under him, for the reflection
let hat = null;
const frog = { x: 0, y: 0 }; // in scene pixels
const padPos = (name, t = 0) => typeof name === "object" ? name : ({
  x: layout.spots[name][0] * layout.W,
  y: layout.spots[name][1] * layout.H + (fx.checked ? Scene.bob(name, t) : 0),
});
function place(node, x, y) {
  node.style.left = x * layout.S + "px";
  node.style.top = y * layout.S + "px";
}
function arrange() {
  layout = Scene.resize();
  const { S, W, H, spots } = layout;
  place($("#lantern"), spots.lantern[0] * W, spots.lantern[1] * H - 38);
  place($("#radio"), spots.radio[0] * W, spots.radio[1] * H - 28);
  for (const a of document.querySelectorAll(".pad")) place(a, spots[a.dataset.pad][0] * W, spots[a.dataset.pad][1] * H + 7);
  Object.assign($("#froge").style, { width: 40 * S + "px", height: 40 * S + "px" });
}
addEventListener("resize", arrange);

// ---------- what Froge says ----------
let line = null, lineUntil = 0;
function say(text, ms = 2200) {
  line = text;
  lineUntil = performance.now() + ms;
}
const speech = (t) =>
  t < lineUntil ? line : state.happy ? "♥ ribbit ♥" : !state.online && !state.fireworks ? "zzz..."
    : state.fireworks ? "happy new year!"
    : state.event ? Events.LIST[state.event].greet
    : state.party ? "happy São João!"
    : state.weather === "clear" && isDay() ? "what a nice day."
    : state.cold ? "brr. scarf time." : SAYS[state.weather];
const isDay = () => { const h = state.hour ?? localHour; return h >= state.sun.rise && h < state.sun.set; };

function render() {
  $("#status").textContent = state.online ? "online!" : "offline";
  $("#status").className = state.online ? "on" : "off";
  $("#song").textContent = state.online && state.music ? "♪ " + state.song : "radio off";
}

// ---------- jump ----------
function hopTo(name, then) {
  const t = performance.now();
  if (jump) return;
  if (name === seat || !fx.checked) { seat = name; then?.(); return; }
  const a = padPos(seat, t), b = padPos(name, t);
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  jump = { from: seat, to: name, start: t, air: 420 + dist * 2.2, height: 22 + dist * .22, then, left: false };
}
const CROUCH = 160, LAND = 220;
function moveFrog(t) {
  let sx = 1, sy = 1, air = false, tilt = 0;
  if (jump) {
    const e = t - jump.start;
    const a = padPos(jump.from, t), b = padPos(jump.to, t);
    if (e < CROUCH) { // crouch
      const k = e / CROUCH;
      sx = 1 + .22 * k; sy = 1 - .25 * k;
      Object.assign(frog, a);
      ground = a.y;
    } else if (e < CROUCH + jump.air) { // in the air
      if (!jump.left) { jump.left = true; Scene.splash(a.x, a.y, 6); }
      const k = (e - CROUCH) / jump.air;
      frog.x = a.x + (b.x - a.x) * k;
      const start = typeof jump.from === "object" ? b.y : a.y; // thrown from mid-air
      ground = start + (b.y - start) * k;
      frog.y = a.y + (b.y - a.y) * k - Math.sin(Math.PI * k) * jump.height;
      const speed = Math.abs(Math.cos(Math.PI * k));
      sx = 1 - .16 * speed; sy = 1 + .22 * speed;
      tilt = Math.sign(b.x - a.x) * Math.sin(Math.PI * 2 * k) * 10;
      air = true;
    } else if (e < CROUCH + jump.air + LAND) { // land
      if (!jump.landed) { jump.landed = true; seat = jump.to; Scene.splash(b.x, b.y, 16); }
      const k = (e - CROUCH - jump.air) / LAND;
      const squash = Math.sin(Math.PI * k) * (1 - k * .4);
      sx = 1 + .35 * squash; sy = 1 - .32 * squash;
      Object.assign(frog, b);
      ground = b.y;
    } else {
      const then = jump.then;
      jump = null;
      then?.();
    }
  }
  if (drag) { Object.assign(frog, drag); air = true; tilt = Math.sin(t / 90) * 12; }
  else if (!jump) Object.assign(frog, padPos(seat, t));
  if (drag) ground = padPos(seat, t).y;
  else if (!jump) ground = frog.y;
  place($("#froge"), frog.x, frog.y);
  $("#froge canvas").style.transform = `rotate(${tilt}deg) scale(${sx}, ${sy})`;
  place($("#froge-says"), frog.x, frog.y - 34);
  $("#froge-says").style.opacity = jump ? 0 : 1;
  return air;
}

// ---------- a life of its own: blinking, tongue ----------
let blinkAt = 2000, tongueAt = 4000, tongue = null;
function catchFly(t) {
  if (!tongue) {
    if (t < tongueAt || jump || drag || !state.online || !fx.checked || t < happyUntil) return null;
    tongueAt = t + 3500 + Math.random() * 4000;
    const mouth = { x: frog.x, y: frog.y - 12 };
    const fly = Scene.nearestFly(mouth.x, mouth.y, 80, state.uniques, t);
    if (fly) tongue = { fly, start: t };
    return null;
  }
  const k = (t - tongue.start) / 420;
  if (k >= 1 || jump) {
    tongue.fly.gone = t + 9000;
    tongue = null;
    say("nom.", 900);
    return null;
  }
  if (k > .5) tongue.fly.gone = t + 9000;
  return { from: { x: frog.x, y: frog.y - 12 }, to: tongue.fly, k: Math.sin(Math.PI * k) };
}

let lastLook = "";
function drawFrog(t, air) {
  if (t > blinkAt + 140) blinkAt = t + 1800 + Math.random() * 3500;
  // looks at the mouse, or at the lily pad it is hovering
  const target = hover ? padPos(hover, t) : pointer;
  const look = (d) => (Math.abs(d) < 8 ? 0 : Math.sign(d));
  const outfit = Events.LIST[state.event] || {};
  const s = {
    hat: outfit.hat && (!hat || hat === "captain") ? outfit.hat : hat, // the day's hat, unless the duck gave him another
    prop: outfit.prop,
    blow: outfit.prop === "blower" && fx.checked && Math.floor(t / 800) % 3 === 0,
    asleep: !state.online && !state.happy && !state.fireworks,
    happy: state.happy,
    blink: t > blinkAt,
    breath: fx.checked && Math.floor(t / (state.online ? 700 : 1300)) % 2 === 1,
    lookX: target ? look(target.x - frog.x) : 0,
    lookY: target ? look(target.y - (frog.y - 20)) : 0,
    mouthOpen: !!tongue,
    air,
    music: state.online && state.music,
    hammer: state.party && state.online,
    umbrella: state.weather === "rain",
    scarf: state.cold,
  };
  const key = JSON.stringify(s);
  if (key !== lastLook) { lastLook = key; drawFroge($(".froge"), s); }
}
