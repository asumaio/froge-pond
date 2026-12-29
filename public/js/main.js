// ---------- startup ----------
if (["localhost", "127.0.0.1"].includes(location.hostname) || new URLSearchParams(location.search).has("preview")) {
  $("#demo").hidden = false;
  $("#demo-online").onchange = (e) => { state.forceOnline = e.target.value; applyReal(); };
  $("#demo-music").onchange = (e) => { state.forceMusic = e.target.value; applyReal(); };
  $("#demo-weather").onchange = (e) => { state.forceWeather = e.target.value; applyReal(); };
  $("#demo-flies").onchange = (e) => { state.forceFlies = e.target.value; applyReal(); };
  $("#demo-fish").onchange = (e) => { if (e.target.value) Scene.sendFish(e.target.value, $("#demo-swim").value); e.target.value = ""; };
  $("#demo-boat").onchange = (e) => Scene.setBoat(e.target.value);
  $("#demo-time").onchange = (e) => { state.hour = e.target.value ? Number(e.target.value) : null; };
  for (const [key, { name }] of Object.entries(Events.LIST)) $("#demo-event").add(new Option(name, key));
  $("#demo-event").onchange = (e) => {
    const v = e.target.value; // "" goes by the date; New Year and São João have their own machinery
    const special = ["saojoao", "countdown", "newyear"].includes(v);
    state.forceEvent = special ? "none" : v;
    state.forceParty = v ? v === "saojoao" : null;
    NewYear.force(v === "countdown" ? 12 : v === "newyear" ? -1 : null);
    tick();
  };
  $("#demo-scarf").onchange = (e) => { state.forceCold = e.target.value; applyReal(); };
  $("#demo-hat").onchange = (e) => { if (e.target.value) hat = e.target.value === "none" ? null : e.target.value; };
  $("#demo-album").onchange = (e) => Album.preview(e.target.value);
  for (const [key, [title]] of Object.entries(INFO)) $("#demo-card").add(new Option(title, key));
  $("#demo-card").onchange = (e) => { if (e.target.value) showInfo(e.target.value, true); e.target.value = ""; };
  $("#demo-surprise").onchange = (e) => {
    const surprise = { duck: sendDuck, frogs: frogRain, star: () => Scene.shootingStar(layout.W * .3, layout.hz * .25), game: () => $("#play").click() }[e.target.value];
    surprise?.();
    e.target.value = "";
  };
}

applyReal();
arrange();
route();
api("/api/visit", {}).catch((err) => console.warn(err.message)).then(refresh);
setInterval(() => { if (!document.hidden) refresh(); }, 15000);
addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
requestAnimationFrame(function loop(t) {
  state.happy = t < happyUntil;
  const air = moveFrog(t);
  Scene.setFroge({ img: $("#froge canvas"), x: frog.x, y: frog.y, ground });
  Scene.draw(t, state, state.hour ?? localHour, fx.checked, pointer, hover);
  Scene.drawEffects(t, catchFly(t));
  drawFrog(t, air);
  const text = speech(t);
  if ($("#froge-says").textContent !== text) $("#froge-says").textContent = text;
  requestAnimationFrame(loop);
});
