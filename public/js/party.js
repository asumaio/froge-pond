// São João festival: sky lanterns, fireworks, bunting and toy hammers.
const Party = (() => {
  const COLORS = ["#ff5d73", "#ffd35c", "#6be0ff", "#8dff8a", "#d99bff", "#ff9f4a"];
  const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];
  let bursts = [], bonks = [];

  const rect = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };

  const launch = (x, y, delay = 0) => bursts.push({ x, y, color: pick(), t: performance.now() + delay });
  const bonk = (x, y) => bonks.push({ x, y, color: pick(), t: performance.now() });

  // drawn in the sky, so it also reflects on the river
  function sky(c, W, hz, t, moving, auto) {
    // paper lanterns rising
    for (let i = 0; i < 9; i++) {
      const time = moving ? t : 0;
      const span = hz + 30;
      const y = hz + 10 - ((time / (55 + i * 7) + i * 41) % span);
      const x = ((i + .5) / 9) * W + Math.sin(time / 1400 + i * 2) * 6;
      const color = COLORS[i % COLORS.length];
      rect(c, x - 2, y - 6, 5, 1, color);
      rect(c, x - 4, y - 5, 9, 6, color);
      rect(c, x - 3, y + 1, 7, 2, color);
      rect(c, x - 2, y + 3, 5, 1, color);
      rect(c, x + 2, y - 5, 2, 8, "#00000030"); rect(c, x + 4, y - 4, 1, 4, "#00000050"); // shaded side
      rect(c, x - 3, y - 4, 1, 4, "#ffffff70"); rect(c, x - 2, y - 5, 2, 1, "#ffffff70"); // sheen
      rect(c, x - 1, y - 3, 3, 5, "#fff6c438"); rect(c, x - 2, y + 2, 5, 2, "#ffd35c66"); // light from inside
      rect(c, x, y - 5, 1, 8, "#ffffff45");
      rect(c, x - 2, y - 6, 5, 1, "#00000040"); rect(c, x - 2, y + 4, 5, 1, "#5a3418");
      rect(c, x - 1, y + 5, 3, 2, Math.floor(time / 120 + i) % 2 ? "#ffe08a" : "#ff9f4a");
    }

    fireworks(c, W, hz, t, moving && auto, .03);
  }

  // rockets and bursts; `auto` keeps launching new ones
  function fireworks(c, W, hz, t, auto, rate) {
    if (auto && Math.random() < rate) launch(15 + Math.random() * (W - 30), 12 + Math.random() * hz * .45);
    bursts = bursts.filter((b) => t - b.t < 2000);
    for (const b of bursts) {
      const age = t - b.t;
      if (age < 0) continue;
      if (age < 500) { // the rocket going up
        const k = age / 500, y = hz - (hz - b.y) * k;
        rect(c, b.x, y, 1, 2, "#fff6c4"); rect(c, b.x, y + 3, 1, 3, "#ffd35c66");
        continue;
      }
      const k = (age - 500) / 1500, r = 24 * (1 - (1 - k) ** 3);
      c.globalAlpha = Math.min(1, (1 - k) * 1.6);
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2, m = i % 2 ? 1 : .6;
        const x = b.x + Math.cos(a) * r * m, y = b.y + Math.sin(a) * r * m + k * k * 12;
        rect(c, x, y, 2, 2, b.color);
        rect(c, b.x + Math.cos(a) * r * m * .75, b.y + Math.sin(a) * r * m * .75 + k * k * 9, 1, 1, "#fff6c4");
      }
      c.globalAlpha = 1;
    }
  }

  // string of bunting at the top
  function bunting(c, W, H, t, moving) {
    const top = Math.round(H * .24);
    for (let x = 0; x < W; x++) {
      const seg = (x % 70) / 70;
      const y = top + Math.sin(seg * Math.PI) * 9;
      rect(c, x, y, 1, 1, "#2a1c10");
      if (x % 8 === 4) {
        const sway = moving ? Math.round(Math.sin(t / 400 + x)) : 0;
        const color = COLORS[(x >> 3) % COLORS.length];
        rect(c, x - 2, y + 1, 5, 2, color); rect(c, x - 1 + sway, y + 3, 3, 2, color); rect(c, x + sway, y + 5, 1, 1, color);
        // each flag folds: lit on the left, shaded on the right
        rect(c, x - 2, y + 1, 5, 1, "#00000030"); rect(c, x - 2, y + 2, 1, 1, "#ffffff66"); rect(c, x - 1 + sway, y + 3, 1, 2, "#ffffff55");
        rect(c, x + 1, y + 2, 2, 1, "#00000045"); rect(c, x + 1 + sway, y + 3, 1, 2, "#00000045");
      }
    }
  }

  // stars when a hammer lands
  function effects(c, t) {
    bonks = bonks.filter((b) => t - b.t < 450);
    for (const b of bonks) {
      const k = Math.max(0, (t - b.t) / 450);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, r = 4 + k * 14;
        rect(c, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, 2, 2, k < .5 ? b.color : "#fff6c4");
      }
    }
  }

  return { sky, fireworks, bunting, effects, launch, bonk };
})();
