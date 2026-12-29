// ---------- startup ----------
if (["localhost", "127.0.0.1"].includes(location.hostname)) {
  $("#demo").hidden = false;
  $("#demo-online").onchange = (e) => { state.forceOnline = e.target.value; applyReal(); };
  $("#demo-music").onchange = (e) => { state.forceMusic = e.target.value; applyReal(); };
  $("#demo-weather").onchange = (e) => { state.forceWeather = e.target.value; applyReal(); };
  $("#demo-flies").onchange = (e) => { state.forceFlies = e.target.value; applyReal(); };
  $("#demo-party").onchange = (e) => { state.forceParty = e.target.value ? e.target.value === "1" : null; tick(); };
  $("#demo-fish").onchange = (e) => { if (e.target.value) Scene.sendFish(e.target.value, $("#demo-swim").value); e.target.value = ""; };
  $("#demo-boat").onchange = (e) => Scene.setBoat(e.target.value);
  $("#demo-time").onchange = (e) => { state.hour = e.target.value ? Number(e.target.value) : null; };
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
