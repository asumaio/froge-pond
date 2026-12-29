// New Year's Eve in Porto: a countdown, then fireworks over the river.
const NewYear = (() => {
  const hud = $("#newyear");
  const big = $("#countdown");
  let forced = null; // preview panel: a fake midnight
  let last = null;   // seconds left on the previous tick

  // the wall clock in Porto
  function porto() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: TZ, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
    }).formatToParts(new Date()).map((x) => [x.type, Number(x.value)]));
    return p;
  }

  function update() {
    const p = porto();
    let left = null, year = p.year + 1;
    if (forced !== null) left = Math.ceil((forced - Date.now()) / 1000);
    else if (p.month === 12 && p.day >= 26)
      left = Math.round((Date.UTC(year, 0, 1) - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)) / 1000);
    else if (p.month === 1 && p.day === 1) { left = 0; year = p.year; }

    state.fireworks = left !== null && left <= 0;
    hud.hidden = false;
    big.hidden = !(left > 0 && left <= 60);
    if (left !== null) {
      const d = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24, m = Math.floor(left / 60) % 60;
      hud.textContent = state.fireworks ? `happy ${year}!`
        : "new year in " + (d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m ${left % 60}s`);
      if (!big.hidden) big.textContent = left;
      if (state.fireworks && last > 0) {
        say(`HAPPY ${year}!`, 8000);
        for (let i = 0; i < 8; i++) Party.launch(layout.W * (.1 + .8 * Math.random()), 10 + Math.random() * layout.hz * .45, i * 250);
      }
    } else { // the rest of the year: how long until the next day the pond dresses up for
      const soon = Events.next(p.year, p.month, p.day);
      const wait = Math.round((soon.at - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)) / 1000);
      const d = Math.floor(wait / 86400), h = Math.floor(wait / 3600) % 24, m = Math.floor(wait / 60) % 60;
      hud.textContent = `${soon.name} in ` + (d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`);
    }
    last = left;
  }

  // preview panel: seconds until a fake midnight, or null to go by the date
  function force(seconds) {
    forced = seconds === null ? null : Date.now() + seconds * 1000;
    last = null;
    update();
  }
  update();
  setInterval(update, 250);
  return { update, force };
})();
