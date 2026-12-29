// ---------- mouse ----------
let pointer = null, hover = null;
// the page can be touched before main.js has laid the scene out
const toScene = (e) => {
  const box = $("#pond").getBoundingClientRect();
  return { x: (e.clientX - box.left) / layout.S, y: (e.clientY - box.top) / layout.S };
};
$("#pond").addEventListener("pointermove", (e) => (pointer = layout ? toScene(e) : null));
$("#pond").addEventListener("pointerleave", () => (pointer = null));
for (const a of document.querySelectorAll(".pad")) {
  for (const on of ["pointerenter", "focus"]) a.addEventListener(on, () => (hover = a.dataset.pad));
  for (const off of ["pointerleave", "blur"]) a.addEventListener(off, () => (hover = null));
}
// what happens when you catch a fish
const FISH_SAYS = {
  salmonete: "a salmonete! grilled? never. he's a friend.",
  sardinha: "sardinhas! smells like São João.",
  truta: "give that firefly back, truta!",
  savel: "sável! up the Douro he goes.",
  dourada: "a dourada! quick, make a wish.",
  lampreia: "lampreia... way too many teeth for me.",
};
function caughtFish({ name, x, y }) {
  say(FISH_SAYS[name], 3000);
  Scene.splash(x, y + 4, 8);
  const stars = (n) => { for (let i = 0; i < n; i++) setTimeout(() => Party.bonk(x + (Math.random() - .5) * 60, y - Math.random() * 30), i * 140); };
  if (name === "sardinha") stars(7); // the party starts early
  if (name === "truta") for (let i = 0; i < 3; i++) Scene.heart(x + (i - 1) * 8, y);
  if (name === "dourada") { Scene.shootingStar(x - 30, layout.hz * .25); stars(3); }
}
// tapping a fish, a boat, a monument, the water or the sky
$("#scene").addEventListener("pointerdown", (e) => {
  if (!layout) return;
  const her = toScene(e);
  if (Scene.tapSweetheart(her.x, her.y)) return say("she said ribbit!", 2500);
  const p = toScene(e), caught = Scene.pokeFish(p.x, p.y), thing = caught ? caught.name : Scene.pick(p.x, p.y);
  if (thing) showInfo(thing);
  else hideInfo();
  if (caught) caughtFish(caught);
  else if (p.y > layout.hz) Scene.splash(p.x, p.y, 10);
  else if (thing) return;
  else if (state.party || state.fireworks) Party.launch(p.x, p.y, -500); // bursts right where you tapped
  else Scene.shootingStar(p.x, p.y);
});
$("#scene").addEventListener("pointermove", (e) => {
  if (!layout) return;
  const p = toScene(e);
  $("#scene").style.cursor = Scene.pick(p.x, p.y) ? "pointer" : "";
});
// in June, every tap is a hammer bonk
$("#pond").addEventListener("pointerdown", (e) => {
  if (!state.party || !layout) return;
  const p = toScene(e);
  Party.bonk(p.x, p.y);
});
$("#lantern").addEventListener("click", () => {
  Scene.flickerLantern();
  say(state.online ? "the light is on, I'm around!" : "lights out. come back later.");
});
$("#radio").addEventListener("click", () => {
  if (state.online && state.music) { Scene.notes(); say("this one's a banger."); }
  else say("the radio is off.");
});

// ---------- lily pads and notes ----------
function route() {
  const page = location.hash.slice(1);
  $("#note").hidden = true;
  if (!["hello", "about", "projects"].includes(page)) return;
  const open = () => {
    if (location.hash.slice(1) !== page) return;
    document.querySelectorAll("#note section").forEach((s) => (s.hidden = s.dataset.page !== page));
    $("#note").hidden = false;
  };
  if (jump) { jump.then = () => route(); return; }
  hopTo(page, open);
}
addEventListener("hashchange", route);
addEventListener("keydown", (e) => { if (e.key === "Escape") location.hash = ""; });
$("#github").addEventListener("click", () => {
  if (!$("#github").hasAttribute("href")) hopTo("github", () => say("no github yet!"));
});

// ---------- petting ----------
let pets = 0, unsent = 0, sending = false;
let happyUntil = 0, combo = 0, lastPet = 0;
const showPets = () => {
  $("#pets").textContent = (pets + unsent).toLocaleString("en-US");
  $("#pets-label").textContent = pets + unsent === 1 ? "pet for froge" : "pets for froge";
};
async function sendPets() {
  if (sending || !unsent) return;
  sending = true;
  const n = unsent;
  try {
    const c = await api("/api/pet", { n });
    unsent -= n;
    showCounts(c);
  } catch { /* try again on the next cycle */ }
  sending = false;
}
setInterval(sendPets, 1500);
$("#froge").addEventListener("click", () => {
  const t = performance.now();
  unsent++;
  showPets();
  happyUntil = t + 900;
  for (let i = 0; i < 3; i++) Scene.heart(frog.x + (i - 1) * 9, frog.y - 24);
  combo = t - lastPet < 700 ? combo + 1 : 1;
  lastPet = t;
  if (state.party) { say("piu piu!", 900); Party.bonk(frog.x, frog.y - 30); }
  if (combo === 5) say("hehe, that tickles!");
  if (combo === 10) { combo = 0; say("BEST. DAY. EVER."); frogRain(); }
});

// ---------- secrets ----------
function frogRain() {
  for (let i = 0; i < 25; i++) {
    const f = Object.assign(el("span", "🐸"), { className: "hopper" });
    f.style.left = Math.random() * 95 + "vw";
    f.style.animationDelay = Math.random() * 1.5 + "s";
    f.addEventListener("animationend", () => f.remove());
    document.body.append(f);
  }
}
let typed = "";
addEventListener("keydown", (e) => {
  typed = (typed + e.key.toLowerCase()).slice(-6);
  if (typed === "ribbit") frogRain();
});
let titleClicks = 0;
$("#title").addEventListener("click", () => { if (++titleClicks % 5 === 0) frogRain(); });
