// Festa de São João: balões, fogo de artifício, bandeirinhas e martelinhos.
const Party = (() => {
  const COLORS = ["#ff5d73", "#ffd35c", "#6be0ff", "#8dff8a", "#d99bff", "#ff9f4a"];
  const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];
  let bursts = [], bonks = [];

  const rect = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };

  const launch = (x, y, delay = 0) => bursts.push({ x, y, color: pick(), t: performance.now() + delay });
  const bonk = (x, y) => bonks.push({ x, y, color: pick(), t: performance.now() });

  // desenhado no céu, por isso também se reflete no rio
  function sky(c, W, hz, t, moving, auto) {
    // balões de papel a subir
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
      rect(c, x, y - 5, 1, 8, "#ffffff66");
      rect(c, x - 1, y + 5, 3, 2, Math.floor(time / 120 + i) % 2 ? "#ffe08a" : "#ff9f4a");
    }

    if (moving && auto && Math.random() < .03) launch(15 + Math.random() * (W - 30), 12 + Math.random() * hz * .45);
    bursts = bursts.filter((b) => t - b.t < 2000);
    for (const b of bursts) {
      const age = t - b.t;
      if (age < 0) continue;
      if (age < 500) { // o foguete a subir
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

  // fio de bandeirinhas no topo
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
      }
    }
  }

  // estrelas quando um martelinho acerta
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

  return { sky, bunting, effects, launch, bonk };
})();
