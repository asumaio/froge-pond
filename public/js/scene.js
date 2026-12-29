// The pond scene: sky, Porto in the background, water, lily pads and effects.
const Scene = (() => {
  const canvas = document.querySelector("#scene");
  const ctx = canvas.getContext("2d");
  const overlay = document.querySelector("#effects"); // above Froge: tongue, hearts, splashes
  const o = overlay.getContext("2d");
  const land = document.createElement("canvas"); // sky and city, later mirrored on the water
  const g = land.getContext("2d");
  let W, H, S, hz, spots;
  let ripples = [], drops = [], hearts = [], notes = [], shooting = null;
  const flies = Array.from({ length: 60 }, () => ({ px: 0, py: 0, x: 0, y: 0, gone: 0 }));
  let flicker = 0;
  let duck = null; // { img, x, y } while it swims by
  let forcedBoat = ""; // picked in the preview panel
  let places = [], sailing = null; // what can be tapped, noted while drawing
  let froge = null; // { img, x, y, ground }
  const obj = document.createElement("canvas"); // one floating thing at a time, to mirror it
  const oc = obj.getContext("2d");

  const rand = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

  // positions as fractions of the screen
  const WIDE = { lantern: [.09, .66], radio: [.83, .66], hello: [.5, .73], about: [.25, .81], projects: [.74, .80], github: [.53, .89] };
  const TALL = { lantern: [.2, .62], radio: [.74, .62], hello: [.5, .72], about: [.24, .81], projects: [.74, .815], github: [.45, .89] };

  function resize() {
    // small screens need a wider pond; only very large ones get the biggest pixels
    S = innerHeight < 500 || innerWidth < 700 ? 2 : innerWidth < 2400 ? 3 : 4;
    const box = canvas.getBoundingClientRect();
    W = Math.ceil(box.width / S);
    H = Math.ceil(box.height / S);
    canvas.width = land.width = overlay.width = obj.width = W;
    canvas.height = land.height = overlay.height = obj.height = H;
    hz = Math.round(H * .52);
    // on a phone the fish keep to the open water below the lamp and the radio, away from the boats
    Fish.lane(box.width < 700 ? Math.round(H * .66) - hz : 18, 14);
    spots = { ...(box.width < 700 ? TALL : WIDE) };
    const short = innerHeight < 500; // a phone held sideways: no hint below, the HUD takes the top left
    if (short && box.width >= 700) Object.assign(spots, { lantern: [.34, .66], github: [.63, .86] });
    const lowest = (H - Math.ceil((short ? 56 : 92) / S)) / H; // leave room for its label and the hint below
    spots.github = [spots.github[0], Math.min(spots.github[1], lowest)];
    return { S, W, H, hz, spots };
  }

  // how each lily pad bobs (Froge and the label follow)
  const bob = (name, t) => Math.round(Math.sin(t / 700 + name.length * 2) * 1.2);

  const SKIES = {
    night:  ["#0d0b2b", "#1e2456", "#3a3f78"],
    dawn:   ["#4b4a8f", "#c9719a", "#ffc58f"],
    day:    ["#4f9fe0", "#86c5ee", "#cfeaf5"],
    sunset: ["#3b2a63", "#c2527a", "#ffa15c"],
  };
  const phase = (h, { rise, set }) => (h < rise - .5 || h >= set + .5 ? "night" : h < rise + 1.5 ? "dawn" : h < set - 1.5 ? "day" : "sunset");

  const rect = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const oval = (c, cx, cy, rx, ry, color) => {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2));
      rect(c, cx - w, cy + y, w * 2 + 1, 1, color);
    }
  };

  function drawLand(t, state, hour) {
    const p = phase(hour, state.sun);
    const night = p === "night";
    const grey = state.weather !== "clear";

    SKIES[p].forEach((c, i) => rect(g, 0, (hz / 3) * i, W, hz / 3 + 1, c));
    for (let i = 1; i < 3; i++) // checkerboard transitions between the bands
      for (let x = 0; x < W; x += 2) rect(g, x + (i % 2), (hz / 3) * i - 1, 1, 1, SKIES[p][i]);
    if (grey) rect(g, 0, 0, W, hz, night ? "#14162a80" : "#7d869899");

    if (night && !grey) for (let i = 0; i < 90; i++)
      if (Math.sin(t / 900 + i * 7) > -.8) rect(g, rand(i) * W, rand(i + 99) * hz * .8, 1, 1, "#e8ecff");

    // sun by day, moon by night, on an arc that follows the time
    const { rise, set } = state.sun;
    const isSun = hour >= rise && hour < set;
    const k = isSun ? (hour - rise) / (set - rise) : ((hour - set + 24) % 24) / (24 - set + rise);
    const bx = W * (.1 + .8 * k), by = hz * (.75 - .5 * Math.sin(Math.PI * k));
    oval(g, bx, by, 9, 9, isSun ? "#ffe27a" : "#f1efd8");
    if (!isSun) {
      oval(g, bx + 4, by - 3, 7, 7, SKIES.night[1]);
      for (const [dx, dy] of [[-6, -1], [-3, 5], [-5, 3]]) rect(g, bx + dx, by + dy, 2, 2, "#cfcbb4");
    } else oval(g, bx - 2, by - 2, 5, 5, "#fff3b0");

    if (grey || p !== "night") for (let i = 0; i < (grey ? 9 : 3); i++) {
      const x = ((rand(i + 5) * W + t / (260 - i * 12)) % (W + 80)) - 40;
      const y = 8 + rand(i + 11) * hz * .4;
      const c = grey ? (night ? "#3b3f5c" : "#aab3c2") : "#ffffffcc";
      oval(g, x, y, 16, 4, c); oval(g, x - 6, y - 3, 7, 4, c); oval(g, x + 7, y - 2, 6, 3, c);
      rect(g, x - 13, y + 3, 27, 1, night ? "#00000030" : "#5a6c9030");
    }

    if (!night && !grey) for (let i = 0; i < 3; i++) { // seagulls
      const x = (t / 90 + i * 23) % (W + 60) - 30, y = hz * .3 + i * 6 + Math.sin(t / 700 + i) * 3;
      const flap = Math.sin(t / 160 + i) > 0 ? -1 : 1;
      rect(g, x, y, 1, 1, "#fff");
      for (const d of [-2, -1, 1, 2]) rect(g, x + d, y + (Math.abs(d) === 2 ? flap : 0), 1, 1, "#fff");
    }

    if (state.party) Party.sky(g, W, hz, performance.now(), t > 0, p !== "day");
    else if (state.fireworks) Party.fireworks(g, W, hz, performance.now(), t > 0, .08);

    const far = night ? "#15163a" : p === "day" ? "#6f93a8" : "#6d4a73";
    const near = night ? "#0c0d24" : p === "day" ? "#4a6670" : "#3d2a4d";
    const roof = night ? "#4a2233" : "#b5573f";

    // hill and Clérigos Tower
    oval(g, W * .18, hz + 8, W * .3, hz * .2, far);
    const tx = W * .2, base = hz + 8 - hz * .2 + 2, th = Math.min(34, hz * .3);
    rect(g, tx - 4, base - th, 9, th + 4, far);
    rect(g, tx - 5, base - th, 11, 2, far);
    rect(g, tx - 3, base - th - 6, 7, 6, far);
    rect(g, tx - 1, base - th - 10, 3, 4, far);
    rect(g, tx, base - th - 13, 1, 3, far);
    rect(g, tx + 2, base - th, 3, th + 4, "#00000038"); rect(g, tx - 4, base - th, 1, th + 4, "#ffffff22");
    rect(g, tx + 1, base - th - 6, 3, 6, "#00000038"); rect(g, tx - 3, base - th - 6, 1, 6, "#ffffff22");
    for (const d of [0, 13, 24]) { rect(g, tx - 5, base - th + d, 11, 1, "#ffffff26"); rect(g, tx - 4, base - th + d + 1, 9, 1, "#00000040"); }
    rect(g, tx - 1, base - th + 6, 3, 4, night ? "#ffd36b" : "#00000040");

    // Dom Luís I Bridge: iron arch and two decks
    const iron = night ? "#59628f" : "#4b5566";
    const x0 = W * .52, x1 = W * .9, mid = (x0 + x1) / 2, half = (x1 - x0) / 2;
    const up = Math.round(hz - Math.min(34, hz * .34)), low = hz - 7;
    for (let x = x0; x <= x1; x++) {
      const k2 = 1 - ((x - mid) / half) ** 2;
      const y = hz - (hz - up - 3) * k2;
      rect(g, x, y, 1, 2, iron);
      rect(g, x, y, 1, 1, "#ffffff30"); rect(g, x, y + 2, 1, 1, "#00000050");
      rect(g, x, y - 3 * k2, 1, 1, iron);
      if (Math.round(x) % 6 === 0) {
        rect(g, x, up, 1, Math.max(0, y - up), iron + "bb");
        if (y < low) rect(g, x, y, 1, low - y, iron + "77");
      }
    }
    rect(g, W * .46, up, W * .54, 2, iron);
    rect(g, W * .48, low, W * .5, 2, iron);
    for (const y of [up, low]) { rect(g, W * .48, y, W * .5, 1, "#ffffff35"); rect(g, W * .48, y + 2, W * .5, 1, "#00000055"); }
    for (const x of [x0, x1]) { // stone pillars
      rect(g, x - 2, up, 4, hz - up, iron); rect(g, x - 2, up, 1, hz - up, "#ffffff35"); rect(g, x + 1, up, 1, hz - up, "#00000055");
      rect(g, x - 3, hz - 3, 6, 3, iron); rect(g, x - 3, hz - 3, 6, 1, "#ffffff30");
    }
    if (night) for (let x = W * .48; x < W; x += 9) rect(g, x, up - 1, 1, 1, "#ffd36b");
    // the two banks: rounded hills lit from the upper left, drawn over the ends of the decks
    const tone = night
      ? { deep: "#10132e", shade: "#161a3b", base: "#1d2249", light: "#272d5c", rim: "#3d4680", leaf: "#141c3a", leafLit: "#2b3a66", stone: "#333a70", stoneLit: "#4a5290", stoneDark: "#22264e", roof: "#3a2a4e" }
      : p === "day"
      ? { deep: "#3c5c50", shade: "#4a705a", base: "#5d8764", light: "#77a270", rim: "#a3c489", leaf: "#35604a", leafLit: "#86b56c", stone: "#b7b0a2", stoneLit: "#ddd7c8", stoneDark: "#807a70", roof: "#b5573f" }
      : { deep: "#35244a", shade: "#452f57", base: "#5a3e68", light: "#765078", rim: "#b47a84", leaf: "#33244a", leafLit: "#8a5c7c", stone: "#8d6f8a", stoneLit: "#c09aa0", stoneDark: "#5c4664", roof: "#8a3f45" };

    const halfAt = (rx, top, y) => Math.round(rx * Math.max(0, 1 - ((hz + 4 - y) / (hz + 4 - top)) ** 4) ** .25);
    const bank = (cx, rx, top, seed) => {
      const ry = hz + 4 - top;
      // bands of light, with a checkerboard where one turns into the next
      const bands = [tone.deep, tone.shade, tone.base, tone.light];
      for (let y = top; y <= hz + 4; y++) {
        const w = halfAt(rx, top, y), down = (y - top) / ry;
        for (let dx = -w; dx <= w; dx++) {
          const lit = 2.3 - (dx / rx) * 1.7 - down * 1.3 + (((cx + dx + y) & 1) ? .22 : -.22);
          rect(g, cx + dx, y, 1, 1, bands[Math.max(0, Math.min(3, Math.floor(lit)))]);
        }
        rect(g, cx - w, y, 2, 1, tone.rim);
      }
      for (let x = -halfAt(rx, top, top + 1); x <= 0; x++) rect(g, cx + x, top, 1, 1, tone.rim);
      // rocky ledges
      for (let k = 0; k < 4; k++) {
        const y = top + Math.round(ry * (.2 + k * .17)), w = halfAt(rx, top, y);
        const x = cx - w + 3 + Math.floor(rand(seed + k) * w), len = 5 + Math.floor(rand(seed + k + 9) * 9);
        rect(g, x, y, len, 1, tone.stone); rect(g, x, y + 1, len, 1, tone.deep);
      }
      // clumps of trees, each lit on top
      for (let k = 0; k < 34; k++) {
        const y = top + 6 + Math.floor(rand(seed + k * 3) * (ry - 8));
        const w = halfAt(rx, top, y) - 3;
        const x = cx + Math.round((rand(seed + k * 7 + 1) * 2 - 1) * w);
        const r = 1 + Math.floor(rand(seed + k * 11) * 2.6);
        oval(g, x + 1, y + 1, r, r, tone.deep);
        oval(g, x, y, r, r, tone.leaf);
        rect(g, x - r + 1, y - r, r, 1, tone.leafLit); rect(g, x - r, y - r + 1, 1, 1, tone.leafLit);
      }
    };

    const top = up - 14, seBase = top + 4;
    const seX = Math.round(W * .43), seR = Math.max(18, Math.round(W * .09));
    // the right hill starts at the end of the bridge and is wide enough to hold the monastery
    const pilarR = Math.max(28, Math.round(W * .12));
    const pilarX = Math.min(Math.round(W * .9) + Math.round(pilarR * .8), W - 18 + halfAt(pilarR, top, seBase));
    bank(seX, seR, top, 500);
    bank(pilarX, pilarR, top, 900);

    // a stone building: lit face on the left, shaded face on the right
    const block = (x, y, w, h) => {
      const side = Math.ceil(w * .6);
      rect(g, x, y, w, h, tone.stone);
      rect(g, x, y, 1, h, tone.stoneLit); rect(g, x, y, side, 1, tone.stoneLit);
      rect(g, x + side, y, w - side, h, tone.stoneDark);
      rect(g, x, y + h, w, 1, tone.deep);
    };
    const tiles = (x, y, w) => { rect(g, x, y, w, 1, tone.roof); rect(g, x + 1, y - 1, w - 2, 1, tone.roof); };
    const glow = night ? "#ffd36b" : "#2a2333";

    // the Sé: two square towers with domes, and the nave with its rose window
    block(seX - 4, seBase - 11, 9, 11); tiles(seX - 4, seBase - 12, 9); rect(g, seX, seBase - 16, 1, 3, tone.stoneLit);
    for (const x of [seX - 9, seX + 5]) {
      block(x, seBase - 16, 5, 16); rect(g, x - 1, seBase - 17, 7, 1, tone.stoneLit);
      block(x + 1, seBase - 20, 3, 3); rect(g, x + 2, seBase - 22, 1, 2, tone.stoneDark);
      rect(g, x + 2, seBase - 13, 1, 3, glow);
    }
    rect(g, seX - 1, seBase - 9, 3, 3, glow); rect(g, seX - 1, seBase - 3, 3, 3, tone.deep);

    // Serra do Pilar: the round church and its cloister
    const px = W - 10;
    block(px - 7, seBase - 7, 16, 7); tiles(px - 7, seBase - 8, 16);
    block(px - 4, seBase - 13, 9, 5); block(px - 2, seBase - 16, 5, 2); tiles(px - 2, seBase - 17, 5);
    rect(g, px, seBase - 21, 1, 3, tone.stoneLit);
    for (const d of [-4, 0, 4]) rect(g, px + d, seBase - 5, 1, 3, glow);
    for (const d of [-2, 2]) rect(g, px + d, seBase - 12, 1, 2, glow);

    // tunnel mouths, fully inside the hills
    const west = seX + halfAt(seR, top, up - 8) - 1, east = pilarX - halfAt(pilarR, top, up - 8) + 1;

    // the upper deck runs over the hillside, right into the mouths
    for (const [a, b] of [[west, seX + seR + 2], [pilarX - pilarR - 2, east]]) {
      rect(g, a, up, b - a, 2, iron); rect(g, a, up, b - a, 1, "#ffffff35"); rect(g, a, up + 2, b - a, 1, "#00000055");
    }

    const inside = night ? "#07081a" : "#22313f";
    for (const x of [west - 6, east]) { // an arch with a light stone rim
      rect(g, x + 1, up - 10, 4, 1, "#ffffff38"); rect(g, x, up - 9, 6, 11, "#ffffff38");
      rect(g, x + 1, up - 8, 4, 10, inside); rect(g, x + 2, up - 9, 2, 1, inside);
    }

    // the track carries on into the dark
    for (const x of [west - 5, east]) {
      rect(g, x, up, 5, 2, iron); rect(g, x, up, 5, 1, "#ffffff70");
    }

    // the metro: drawn after the mouths so it comes out of their dark inside
    const metro = Math.round(west - TRAIN - 8 + (t / 45) % (east - west + TRAIN + W * .6));
    g.save();
    g.beginPath(); g.rect(west - 5, up - 10, east - west + 10, 11); g.clip();
    train(g, metro, up, night);
    g.restore();
    // shadow inside the tunnel: darker the deeper it goes
    ["f0", "b8", "78", "38"].forEach((alpha, k) => {
      rect(g, west - 5 + k, up - 9, 1, 11, inside + alpha);
      rect(g, east + 4 - k, up - 9, 1, 11, inside + alpha);
    });

    // colourful Ribeira houses
    const walls = ["#e0a43c", "#c9534a", "#4f84b5", "#e8d9b5", "#b86b9a", "#5f9e8a"];
    const houses = [];
    for (let x = 0, i = 0; x < W * .5; i++) {
      const w = 6 + Math.floor(rand(i) * 6), h = 9 + Math.floor(rand(i + 40) * 16);
      rect(g, x, hz - h, w, h, walls[i % walls.length]);
      rect(g, x, hz - h, w, h, night ? "#0b0c22c8" : p === "day" ? "#00000010" : "#3a1a4a66");
      rect(g, x, hz - h, 1, h, "#ffffff1c"); rect(g, x + w - 2, hz - h, 2, h, "#00000045");
      rect(g, x - 1, hz - h - 2, w + 2, 2, roof); rect(g, x - 1, hz - h - 2, w, 1, "#ffffff2a");
      rect(g, x, hz - h, w, 1, "#00000055");
      if (i % 2) { rect(g, x + 2, hz - h - 5, 2, 3, roof); rect(g, x + 3, hz - h - 5, 1, 3, "#00000050"); }
      for (let wy = hz - h + 2; wy < hz - 3; wy += 4)
        for (let wx = x + 1; wx < x + w - 2; wx += 3)
        {
          const on = night && rand(wx * 31 + wy) > .55;
          rect(g, wx, wy, 2, 2, on ? "#ffd36b" : "#00000055");
          rect(g, wx, wy, 2, 1, on ? "#fff3b0" : "#00000030"); rect(g, wx, wy + 2, 2, 1, "#ffffff20");
        }
      rect(g, x + (w >> 1) - 1, hz - 3, 2, 3, "#2a1c10aa");
      houses.push({ x, w, h });
      x += w;
    }
    rect(g, 0, hz - 1, W, 1, near);
    Events.land(g, state.event, { W, hz, t, night, houses, deck: up, bridge: [Math.round(x0), Math.round(x1)],
      spires: [[Math.round(tx), Math.round(base - th - 13)], [seX - 7, seBase - 23], [seX + 7, seBase - 23], [px, seBase - 22]] });
    const area = (key, x, y, w, h) => ({ key, x, y, w, h });
    const onDeck = Math.min(east, Math.max(west, metro + TRAIN / 2));
    places = [ // the first match wins, so the small things come first
      area("clerigos", tx - 7, base - th - 14, 15, th - 6),
      area("metro", onDeck - TRAIN / 2, up - 9, TRAIN, 11),
      area("se", seX - 11, seBase - 23, 23, 24),
      area("pilar", px - 9, seBase - 22, 19, 23),
      area("ribeira", 0, hz - 26, W * .5, 26),
      area("ponte", W * .46, up - 3, W * .46, hz - up + 3),
    ];
    return p;
  }

  // Metro do Porto: two coupled trams, silver with a dark window band and yellow lines.
  // `y` is the top of the deck they run on.
  const TRAM = 26, TRAIN = TRAM * 2 + 1; // one unit, and the pair with its coupling
  function tram(c, x, y, night) {
    for (let i = 0; i < TRAM; i++) {
      const X = x + i, end = Math.min(i, TRAM - 1 - i); // how far from the nearest nose
      if (i === 8 || i === 17) { // bellows between the sections
        rect(c, X, y - 5, 1, 4, "#2a2e37"); rect(c, X, y - 5, 1, 1, "#4a4f5c");
        continue;
      }
      if (end === 0) { // rounded nose
        rect(c, X, y - 4, 1, 3, "#c3c7d0"); rect(c, X, y - 4, 1, 2, night ? "#56688a" : "#2c3d52");
        rect(c, X, y - 2, 1, 1, "#fff6c4");
        continue;
      }
      if (end > 2) { rect(c, X, y - 6, 1, 1, "#777d8a"); if (i % 7 < 3) rect(c, X, y - 7, 1, 1, "#474c57"); } // roof boxes
      rect(c, X, y - 5, 1, 1, end === 1 ? "#d5d8df" : "#f2c230");
      const pillar = i % 4 === 0 && end > 2;
      const glass = end < 3 ? (night ? "#56688a" : "#2c3d52") : night ? "#ffd977" : "#1d2430";
      rect(c, X, y - 4, 1, 2, pillar ? "#3a404d" : glass);
      if (!pillar && i % 4 === 1) rect(c, X, y - 4, 1, 1, night ? "#fff3c0" : "#5f7a99"); // glint
      rect(c, X, y - 2, 1, 1, "#e2e5ec");
      rect(c, X, y - 1, 1, 1, "#8b909d");
      if ([3, 4, 12, 13, 21, 22].includes(i)) rect(c, X, y - 1, 1, 1, "#1c1f27"); // wheels
    }
    // light from the upper left: each section darkens towards its far end
    for (const [a, w] of [[1, 7], [9, 8], [18, 7]]) {
      rect(c, x + a, y - 5, 1, 4, "#ffffff40");
      rect(c, x + a + w - 2, y - 5, 2, 4, "#10142838");
    }
    rect(c, x + 2, y - 2, TRAM - 4, 1, "#10142818");
    if (night) rect(c, x + TRAM, y - 3, 2, 2, "#fff6c455"); // headlight
  }
  function train(c, x, y, night) {
    rect(c, x + 2, y, TRAIN - 3, 1, "#00000080"); // shadow on the deck
    tram(c, x, y, night);
    tram(c, x + TRAM + 1, y, night);
    rect(c, x + TRAM, y - 3, 1, 1, "#2a2e37"); // coupling
    for (const d of [13, TRAM + 14]) { // pantographs
      rect(c, x + d, y - 7, 1, 1, "#3a3e48"); rect(c, x + d - 2, y - 8, 5, 1, "#3a3e48");
    }
  }

  // one boat at a time crosses the river; the next lap brings the next kind
  const boatAt = (t) => {
    const lap = W + 100, way = t / 130 + W * .35 + 40;
    return { name: forcedBoat || Fleet.names[Math.floor(way / lap) % Fleet.names.length], x: (way % lap) - 50, y: hz + 9 + Math.round(Math.sin(t / 500)) };
  };

  // lantern: lit when I'm online
  function lantern(c, lx, ly, lit, time) {
    if (lit) {
      const r = Math.round(Math.sin(time / 300));
      for (const [rx, a] of [[20, "0f"], [15, "18"], [11, "24"], [8, "38"]]) oval(c, lx, ly - 30, rx + r, rx - 2 + r, "#ffd36b" + a);
    }
    // post: lit edge, body and shaded edge, with rings and a stepped base
    rect(c, lx - 1, ly - 26, 3, 28, "#3b2415"); rect(c, lx - 1, ly - 26, 1, 28, "#8d5f3a"); rect(c, lx + 1, ly - 26, 1, 28, "#1c120a");
    for (const d of [-22, -8]) { rect(c, lx - 2, ly + d, 5, 2, "#2a1c10"); rect(c, lx - 2, ly + d, 3, 1, "#a87a4c"); }
    rect(c, lx - 3, ly - 1, 7, 2, "#2a1c10"); rect(c, lx - 3, ly - 1, 4, 1, "#8d5f3a");
    rect(c, lx - 4, ly + 1, 9, 2, "#1c120a"); rect(c, lx - 4, ly + 1, 5, 1, "#6b4a2e");
    if (lit) rect(c, lx - 1, ly - 26, 1, 8, "#ffd36b");
    // lamp
    rect(c, lx - 4, ly - 35, 9, 10, "#2a1c10");
    rect(c, lx - 3, ly - 34, 7, 8, lit ? "#ffe08a" : "#3d4250");
    rect(c, lx - 3, ly - 34, 3, 4, lit ? "#fff9da" : "#5a6072");
    rect(c, lx + 2, ly - 34, 2, 8, lit ? "#f2a93b" : "#2b2f3b");
    rect(c, lx - 3, ly - 27, 7, 1, lit ? "#e8962f" : "#262a35");
    rect(c, lx, ly - 34, 1, 8, "#2a1c1099"); rect(c, lx - 4, ly - 35, 1, 10, "#8d5f3a");
    rect(c, lx - 3, ly - 25, 7, 1, "#1c120a");
    // roof and finial
    rect(c, lx - 6, ly - 36, 13, 2, "#3b2415"); rect(c, lx - 6, ly - 36, 8, 1, "#a87a4c"); rect(c, lx + 3, ly - 35, 4, 1, "#1c120a");
    rect(c, lx - 4, ly - 38, 9, 2, "#3b2415"); rect(c, lx - 4, ly - 38, 5, 1, "#8d5f3a");
    rect(c, lx - 2, ly - 39, 5, 1, "#2a1c10"); rect(c, lx, ly - 41, 1, 2, "#a87a4c");
  }

  // radio on a log
  function radio(c, rx, ry, beat) {
    // log: lit on top, dark underneath, bark and growth rings
    rect(c, rx - 18, ry - 4, 36, 7, "#5a3821"); rect(c, rx - 18, ry - 4, 36, 2, "#7d5232");
    rect(c, rx - 18, ry + 1, 36, 2, "#3a2414");
    for (let i = 0; i < 7; i++) rect(c, rx - 15 + i * 5 + (i % 2), ry - 2 + (i % 3), 3, 1, "#3a2414");
    rect(c, rx - 19, ry - 3, 1, 5, "#3a2414");
    oval(c, rx + 18, ry - 1, 3, 3, "#c99a66"); oval(c, rx + 18, ry - 1, 2, 2, "#9a6d42"); rect(c, rx + 18, ry - 1, 1, 1, "#c99a66");

    const top = ry - 16 - beat;
    rect(c, rx - 5, top - 2, 11, 1, "#c9c9d6"); rect(c, rx - 5, top - 2, 1, 2, "#c9c9d6"); rect(c, rx + 5, top - 2, 1, 2, "#8f8fa3");
    rect(c, rx - 9, top, 19, 12, "#c2455a");
    rect(c, rx - 9, top, 19, 1, "#f07a8c"); rect(c, rx - 9, top, 1, 12, "#dc5d70");
    rect(c, rx + 8, top + 1, 2, 11, "#8f2f42"); rect(c, rx - 9, top + 10, 19, 2, "#8f2f42");
    // speaker
    oval(c, rx - 4, ry - 10 - beat, 4 + beat, 4, "#8f2f42"); oval(c, rx - 4, ry - 10 - beat, 3 + beat, 3, "#2a1c10");
    oval(c, rx - 4, ry - 10 - beat, 1, 1, "#5a4a55"); rect(c, rx - 5, ry - 12 - beat, 1, 1, "#a79aa8");
    // dial and knobs
    rect(c, rx + 1, top + 2, 7, 4, "#5a3821"); rect(c, rx + 2, top + 3, 5, 2, "#ffe08a"); rect(c, rx + 4, top + 3, 1, 2, "#c2455a");
    for (const d of [2, 5]) { rect(c, rx + d, top + 7, 2, 2, "#f4ead2"); rect(c, rx + d + 1, top + 8, 1, 1, "#9a8f7a"); }
    // antenna
    rect(c, rx + 6, ry - 24 - beat, 1, 8, "#ddd"); rect(c, rx + 6, ry - 25 - beat, 1, 1, "#ff6fa0");
  }

  // upside-down, wobbling, fading copy of whatever `paint` draws, below its waterline
  function mirror(time, base, tall, paint, wobble = 1, fade = tall + 6) {
    const b = Math.round(base);
    oc.clearRect(0, 0, W, H);
    paint(oc);
    for (let k = 1; k <= tall; k++) {
      const off = Math.round(Math.sin(time / 500 + k / 1.7) * Math.min(2, k / 9) * wobble);
      ctx.globalAlpha = .5 * (1 - k / fade);
      ctx.drawImage(obj, 0, b - k, W, 1, off, b + k - 1, W, 1);
    }
    ctx.globalAlpha = 1;
  }

  function pad(x, y, r, flower, hover, t) {
    const ry = Math.round(r * .3);
    if (hover) { ctx.strokeStyle = "#ffe08a"; ctx.beginPath(); ctx.ellipse(x, y + 1, r + 4 + Math.sin(t / 150), r * .3 + 3, 0, 0, Math.PI * 2); ctx.stroke(); }
    oval(ctx, x, y + 2, r, ry, "#14432a");     // underside
    oval(ctx, x, y + 1, r, ry, "#1f5a38");     // thickness of the leaf
    oval(ctx, x, y, r, ry, "#2e7d46");         // shaded edge
    oval(ctx, x - 1, y - 1, r - 2, ry - 1, "#43a35a");
    oval(ctx, x - 4, y - 2, r - 8, ry - 2, "#57b86a"); // where the light falls
    oval(ctx, x - 6, y - 3, 4, 1, "#7fd68a");
    for (const [dx, dy] of [[-13, 0], [-9, 2], [-2, 3], [-8, -3], [1, -4], [8, -3]]) // veins from the centre
      for (let k = .2; k < 1; k += .14) rect(ctx, x + dx * k, y + dy * k, 1, 1, "#2e7d46");
    ctx.fillStyle = "#0f3326"; // the notch in the leaf
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r, y); ctx.lineTo(x + r - 3, y + ry + 1); ctx.fill();
    rect(ctx, x + 3, y + 1, 5, 1, "#57b86a"); // lit lip of the notch
    rect(ctx, x - 2, y + 2, 2, 1, "#dff6ff"); rect(ctx, x - 2, y + 3, 2, 1, "#1f5a38"); // dew drop
    if (flower) {
      const fx = x - r + 5, fy = y - 2;
      oval(ctx, fx + 1, fy + 2, 4, 1, "#1f5a3899");
      oval(ctx, fx, fy, 4, 1, "#d9629f"); oval(ctx, fx, fy - 1, 3, 1, "#ff9ecb");
      rect(ctx, fx - 3, fy - 2, 2, 1, "#ff9ecb"); rect(ctx, fx + 2, fy - 2, 2, 1, "#d9629f");
      rect(ctx, fx - 2, fy - 4, 2, 3, "#ffd1e6"); rect(ctx, fx + 1, fy - 3, 1, 2, "#ff9ecb");
      rect(ctx, fx - 1, fy - 5, 1, 1, "#fff0f7"); rect(ctx, fx, fy - 2, 2, 1, "#ffe08a"); rect(ctx, fx + 1, fy - 2, 1, 1, "#e0a92e");
    }
  }

  // the little island under the lamp post, warmed by the light
  function island(x, y, lit) {
    oval(ctx, x + 3, y + 3, 15, 4, "#00000045");
    oval(ctx, x, y + 1, 15, 4, "#0f2a1c"); oval(ctx, x, y, 14, 3, "#1d3b2a"); oval(ctx, x - 2, y - 1, 10, 2, "#2c5238");
    if (lit) { oval(ctx, x, y, 11, 2, "#ffd36b38"); oval(ctx, x, y, 6, 1, "#ffd36b55"); }
    for (const [dx, dy, h] of [[-12, 0, 4], [-10, 1, 3], [10, 0, 5], [12, 1, 3], [7, 2, 2]]) {
      rect(ctx, x + dx, y + dy - h, 1, h, "#2c6a40"); rect(ctx, x + dx, y + dy - h, 1, 1, "#4f9a5c");
    }
    rect(ctx, x - 7, y + 1, 4, 2, "#4a5260"); rect(ctx, x - 7, y + 1, 3, 1, "#77808f"); // pebbles
    rect(ctx, x + 4, y, 3, 2, "#3d4452"); rect(ctx, x + 4, y, 2, 1, "#6a7382");
  }

  // cattails and grass in the corners: back ones darker, front ones catch the light
  function reeds(time, pointer) {
    for (const left of [true, false]) {
      const edge = left ? W * .04 : W * .96;
      oval(ctx, edge, H + 1, W * .07, 5, "#07160f");
    }
    for (let i = 0; i < 36; i++) {
      const left = i % 2 === 0, front = i >= 18;
      const x = left ? rand(i) * W * .08 : W - rand(i) * W * .08;
      const h = 14 + rand(i + 9) * (front ? 26 : 38);
      const near = pointer && Math.abs(pointer.x - x) < 14 && pointer.y > H - h - 10;
      const sway = Math.sin(time / 800 + i) * 2 + (near ? (x < pointer.x ? -5 : 5) : 0);
      const at = (s) => x + sway * (s / h) ** 2;
      const [dark, mid, light] = front ? ["#123524", "#22573a", "#3f8655"] : ["#0a2318", "#123524", "#1f4a32"];
      for (let s = 0; s < h; s++) {
        rect(ctx, at(s), H - s, 1, 1, s > h * .55 ? light : mid);
        if (s < h * .7) rect(ctx, at(s) + 1, H - s, 1, 1, dark);
      }
      if (i % 4 === 1) { // a long leaf that bends over
        const dir = left ? 1 : -1, len = h * .8;
        for (let s = 0; s < len; s++) {
          const k = s / len;
          rect(ctx, x + dir * k * k * 11 + sway * k * k, H - s + Math.max(0, k - .75) * 22, 2 - (k > .7 ? 1 : 0), 1, k > .45 ? light : mid);
        }
      }
      if (i % 3 === 0) { // cattail head
        const cx = Math.round(at(h)), top = H - h - 8;
        rect(ctx, cx, top - 3, 1, 3, light);
        rect(ctx, cx - 1, top, 3, 9, "#5a3418"); rect(ctx, cx, top - 1, 1, 11, "#5a3418");
        rect(ctx, cx - 1, top + 1, 1, 7, "#9a6232"); rect(ctx, cx - 1, top + 2, 1, 2, "#c4874a");
        rect(ctx, cx + 1, top + 1, 1, 7, "#35200f"); rect(ctx, cx, top + 8, 1, 1, "#35200f");
      }
    }
  }

  // on Valentine's Day a pink frog waits on a lily pad of her own, near Froge
  const her = Object.assign(document.createElement("canvas"), { width: 40, height: 40 });
  let herLook = "", herSpot = null;
  function sweetheart(time) {
    const narrow = W * S < 700;
    const x = Math.round(W * (narrow ? .78 : .63)), y = Math.round(H * (narrow ? .715 : .75)) + Math.round(Math.sin(time / 700 + 2));
    const blink = time % 3800 > 3650, breath = Math.floor(time / 800) % 2 === 1;
    if (herLook !== `${blink} ${breath}`) {
      herLook = `${blink} ${breath}`;
      drawFroge(her, { girl: true, blink, breath, lookX: -1, lookY: 0 });
    }
    herSpot = { x, y };
    pad(x, y, narrow ? 15 : 19, true, false, time);
    mirror(time, y + 2, 28, (c) => c.drawImage(her, x - 20, y - 36), 1, 36);
    oval(ctx, x + 2, y + 1, 13, 3, "#00000055");
    ctx.drawImage(her, x - 20, y - 36);
    if (time && Math.random() < .025) api.heart(x - 8 - Math.random() * 10, y - 28);
  }

  function draw(t, state, hour, moving, pointer, hover) {
    const time = moving ? t : 0;
    const p = drawLand(time, state, hour);
    const night = p === "night", dark = night || p === "sunset";
    ctx.drawImage(land, 0, 0, W, hz, 0, 0, W, hz);

    if (shooting) {
      const k = (t - shooting.t) / 700;
      if (k >= 1) shooting = null;
      else for (let i = 0; i < 12; i++) rect(ctx, shooting.x + k * 50 - i * 2, shooting.y + k * 22 - i, 2, 1, `rgba(255,250,220,${(1 - i / 12) * (1 - k)})`);
    }

    // water: the reflection is the scene above, row by row, rippling
    for (let y = 0; y < H - hz; y++) {
      const off = Math.round(Math.sin(time / 600 + y / 2.5) * (1 + y / 40));
      ctx.drawImage(land, 0, Math.max(0, hz - 1 - y), W, 1, off, hz + y, W, 1);
    }
    const water = ctx.createLinearGradient(0, hz, 0, H);
    water.addColorStop(0, night ? "#0a1c3088" : "#14506477");
    water.addColorStop(1, "#061a1cf2");
    ctx.fillStyle = water;
    ctx.fillRect(0, hz, W, H - hz);
    for (let i = 0; i < 40; i++)
      rect(ctx, (rand(i + 3) * W + time / 200) % W, hz + 3 + rand(i + 77) * (H - hz), 3 + rand(i) * 5, 1, "#ffffff18");

    Events.water(ctx, state.event, { W, H, hz, t: time });

    // where everything floating is, this frame
    const boat = boatAt(time);
    sailing = boat;
    const [lx, ly] = [spots.lantern[0] * W, spots.lantern[1] * H];
    const lit = state.online && !(t < flicker && Math.floor(t / 70) % 2);
    const [rx, ry] = [spots.radio[0] * W, spots.radio[1] * H];
    const playing = state.online && state.music;
    const beat = playing && moving && t % 500 < 110 ? 1 : 0;
    const paintDuck = (c) => c.drawImage(duck.img, Math.round(duck.x) - 8, Math.round(duck.y) - 9);

    // reflections and soft shadows go first: ripples and objects are drawn over them
    const paintBoat = (c) => Fleet.paint(boat.name, c, Math.round(boat.x), boat.y, dark);
    mirror(time, boat.y + 4, 36, paintBoat, 1, 44);
    mirror(time, ly + 3, 42, (c) => lantern(c, lx, ly, lit, time), 0, 80); // no wobble: a thin post turns into squiggles
    if (lit) for (const [r, a] of [[13, "0c"], [9, "12"], [5, "1c"]]) oval(ctx, lx, ly + 35, r, r - 2, "#ffd36b" + a);
    mirror(time, ry + 3, 28, (c) => radio(c, rx, ry, beat));
    if (duck) mirror(time, duck.y + 2, 11, paintDuck);
    if (froge) {
      // in the air the reflection drops away from the water line (less than in real life, so it stays in view)
      const water = Math.max(froge.ground, froge.y), lift = (water - froge.y) * .35;
      mirror(time, water + 2, Math.round(28 + lift), (c) => c.drawImage(froge.img, Math.round(froge.x) - 20, Math.round(water - lift) - 36));
    }
    ripples = ripples.filter((r) => t - r.t < 1100);
    ctx.save(); // a tap near the shore must not ripple over the hills, the houses or the bridge
    ctx.beginPath(); ctx.rect(0, hz + 1, W, H - hz - 1); ctx.clip();
    for (const r of ripples) {
      const k = Math.max(0, (t - r.t) / 1100);
      ctx.strokeStyle = `rgba(215,240,255,${.7 * (1 - k)})`;
      for (const m of [1, .55]) { ctx.beginPath(); ctx.ellipse(r.x, r.y, (2 + k * r.size) * m, (1 + k * r.size * .32) * m, 0, 0, Math.PI * 2); ctx.stroke(); }
    }

    drops = drops.filter((d) => t - d.t < 600);
    for (const d of drops) {
      const s = (t - d.t) / 1000;
      rect(ctx, d.x + d.vx * s, d.y + d.vy * s + 90 * s * s, 1, 2, "#cfeeff");
    }
    ctx.restore();
    oval(ctx, boat.x + 3, boat.y + 5, 24, 3, "#0004"); oval(ctx, boat.x + 2, boat.y + 4, 19, 2, "#0006");
    Fleet.wake(ctx, boat.name, time, Math.round(boat.x), boat.y);
    oval(ctx, rx + 1, ry + 3, 21, 2, "#0005");
    if (duck) oval(ctx, duck.x, duck.y + 2, 7, 1, "#0005");
    paintBoat(ctx);

    for (const name of ["hello", "about", "projects", "github"]) {
      const [fx, fy] = spots[name];
      pad(Math.round(fx * W), Math.round(fy * H) + bob(name, time), W * S < 700 || S < 3 ? 17 : 22, name !== "hello", hover === name, time);
    }

    herSpot = null;
    if (state.event === "valentine") sweetheart(time);

    Fish.draw(t, moving, { ctx, W, hz, dark, oval, mirror, splash, nearestFly: (x, y, range, now) => api.nearestFly(x, y, range, state.uniques, now) });

    // drawn before the lantern, radio and reeds, so the duck swims behind them
    if (duck) paintDuck(ctx);

    island(lx, ly + 2, lit);
    lantern(ctx, lx, ly, lit, time);
    radio(ctx, rx, ry, beat); // bouncing to the music
    if (playing && moving && Math.random() < .02) note(t, false);
    notes = notes.filter((n) => t - n.t < 1800);
    for (const n of notes) {
      const k = (t - n.t) / 1800;
      const nx = rx + n.dx * k * 30 + Math.sin(k * 7) * 3, ny = ry - 20 - k * 30;
      const shape = (x, y, c) => { rect(ctx, x, y, 2, 2, c); rect(ctx, x + 1, y - 4, 1, 4, c); rect(ctx, x + 2, y - 4, 1, 1, c); };
      shape(nx + 1, ny + 1, "#00000070"); shape(nx, ny, n.c); rect(ctx, nx, ny, 1, 1, "#ffffff");
    }

    if (state.party) Party.bunting(ctx, W, H, time, moving);

    Events.corners(ctx, state.event, { W, H, t: moving ? t : 3000 });
    reeds(time, pointer);
    Events.front(ctx, state.event, { W, H, t: time });

    // one firefly per unique visitor (up to 60); they flee from the mouse
    for (let i = 0; i < Math.min(60, state.uniques); i++) {
      const f = flies[i];
      f.px *= .94; f.py *= .94;
      const bx = rand(i + 200) * W + Math.sin(time / 1700 + i) * 12 + f.px;
      const by = hz * .6 + rand(i + 300) * (H - hz * .6) + Math.cos(time / 2100 + i * 2) * 8 + f.py;
      if (pointer) {
        const dx = bx - pointer.x, dy = by - pointer.y, d = Math.hypot(dx, dy);
        if (d < 18 && d > 0) { f.px += (dx / d) * 1.6; f.py += (dy / d) * 1.6; }
      }
      f.x = bx; f.y = by;
      if (t < f.gone) continue;
      const glow = .5 + .5 * Math.sin(time / 500 + i * 3);
      if (dark) { rect(ctx, bx - 1, by - 1, 3, 3, `rgba(214,255,110,${glow * .25})`); rect(ctx, bx, by, 1, 1, `rgba(240,255,170,${.4 + glow * .6})`); }
      else rect(ctx, bx, by, 1, 1, "#ffffffb0");
    }

    if (state.weather === "rain") {
      for (let i = 0; i < 90; i++) {
        const y = (rand(i) * H + time / (3 + rand(i + 1) * 3)) % H;
        rect(ctx, rand(i + 500) * W, y, 1, 4, "#b4dcf066");
      }
      if (moving && Math.random() < .18) ripples.push({ x: Math.random() * W, y: hz + 6 + Math.random() * (H - hz - 8), size: 6, t });
    } else if (state.weather === "snow") {
      for (let i = 0; i < 70; i++)
        rect(ctx, rand(i + 500) * W + Math.sin(time / 900 + i) * 4, (rand(i) * H + time / 40) % H, 1, 1, "#fff");
    }
  }

  // effects on top of everything
  function drawEffects(t, tongue) {
    o.clearRect(0, 0, W, H);
    Party.effects(o, t);
    if (tongue) {
      const { from, to, k } = tongue; // k: 0 → 1 → 0
      const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k;
      o.strokeStyle = "#ff6fa0"; o.lineWidth = 2;
      o.beginPath(); o.moveTo(from.x, from.y); o.lineTo(x, y); o.stroke();
      rect(o, x - 1, y - 1, 3, 3, "#ff9ecb");
    }
    hearts = hearts.filter((h) => t - h.t < 1200);
    for (const h of hearts) {
      const k = (t - h.t) / 1200;
      const x = Math.round(h.x + Math.sin(k * 6 + h.dx) * 3 + h.dx * k), y = Math.round(h.y - k * 26);
      o.globalAlpha = 1 - k;
      const shape = (x, y, c) => {
        rect(o, x - 2, y, 2, 2, c); rect(o, x + 1, y, 2, 2, c);
        rect(o, x - 2, y + 2, 5, 1, c); rect(o, x - 1, y + 3, 3, 1, c); rect(o, x, y + 4, 1, 1, c);
      };
      shape(x + 1, y + 1, "#7a1f48"); shape(x, y, "#ff6fa0"); rect(o, x - 2, y, 1, 1, "#ffd1e6");
      o.globalAlpha = 1;
    }
  }

  const now = () => performance.now();
  function splash(x, y, count = 14) {
    const t = now();
    ripples.push({ x, y, size: count + 10, t }, { x, y, size: count + 4, t: t + 140 });
    for (let i = 0; i < count; i++) drops.push({ x, y, vx: (Math.random() - .5) * 50, vy: -20 - Math.random() * 35, t });
  }
  function note(t, burst) {
    for (let i = 0; i < (burst ? 8 : 1); i++)
      notes.push({ t: t + i * 60, dx: Math.random() - .5, c: ["#ff9ecb", "#ffe08a", "#9fd8ff"][Math.floor(Math.random() * 3)] });
  }

  const api = {
    tapSweetheart(x, y) {
      if (!herSpot || Math.abs(x - herSpot.x) > 16 || y < herSpot.y - 32 || y > herSpot.y + 4) return false;
      for (let i = 0; i < 4; i++) api.heart(herSpot.x + (i - 1.5) * 7, herSpot.y - 30);
      return true;
    },
    resize, draw, drawEffects, bob, splash,
    setDuck: (d) => (duck = d),
    setFroge: (f) => (froge = f),
    pokeFish: (x, y) => Fish.poke(x, y),
    // the boat or monument under a point, if any
    pick(x, y) {
      if (sailing && Math.abs(x - sailing.x) < 21 && y > sailing.y - 30 && y < sailing.y + 6) return sailing.name;
      return places.find((a) => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h)?.key || null;
    },
    sendFish: (name, mode) => Fish.send(name, now(), W, hz, mode),
    setBoat: (name) => (forcedBoat = name),
    notes: () => note(now(), true),
    flickerLantern: () => (flicker = now() + 600),
    shootingStar: (x, y) => (shooting = { x, y, t: now() }),
    heart: (x, y) => hearts.push({ x, y, dx: (Math.random() - .5) * 14, t: now() }),
    // closest firefly to a point, within range
    nearestFly(x, y, range, count, t) {
      let best = null, bestD = range;
      flies.slice(0, Math.min(60, count)).forEach((f) => {
        const d = Math.hypot(f.x - x, f.y - y);
        if (t >= f.gone && d < bestD && f.y < y + 10) { best = f; bestD = d; }
      });
      return best;
    },
  };
  return api;
})();
