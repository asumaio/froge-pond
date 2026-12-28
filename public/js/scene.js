// The pond scene: sky, Porto in the background, water, lily pads and effects.
const Scene = (() => {
  const canvas = document.querySelector("#scene");
  const ctx = canvas.getContext("2d");
  const overlay = document.querySelector("#effects"); // above Froge: tongue, hearts, splashes
  const o = overlay.getContext("2d");
  const land = document.createElement("canvas"); // sky and city, later mirrored on the water
  const g = land.getContext("2d");
  let W, H, S, hz, spots;
  let ripples = [], drops = [], hearts = [], notes = [], shooting = null, fish = null;
  const flies = Array.from({ length: 60 }, () => ({ px: 0, py: 0, x: 0, y: 0, gone: 0 }));
  let flicker = 0;
  let duck = null; // { img, x, y } while it swims by
  let froge = null; // { img, x, y, ground }
  const obj = document.createElement("canvas"); // one floating thing at a time, to mirror it
  const oc = obj.getContext("2d");

  const rand = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

  // positions as fractions of the screen
  const WIDE = { lantern: [.09, .66], radio: [.83, .66], hello: [.5, .73], about: [.24, .82], projects: [.75, .80], github: [.53, .90] };
  const TALL = { lantern: [.2, .60], radio: [.74, .60], hello: [.5, .70], about: [.24, .79], projects: [.74, .80], github: [.45, .87] };

  function resize() {
    S = innerHeight < 500 ? 2 : innerWidth < 700 ? 3 : 4;
    const box = canvas.getBoundingClientRect();
    W = Math.ceil(box.width / S);
    H = Math.ceil(box.height / S);
    canvas.width = land.width = overlay.width = obj.width = W;
    canvas.height = land.height = overlay.height = obj.height = H;
    hz = Math.round(H * .52);
    spots = box.width < 700 ? TALL : WIDE;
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
    const x0 = W * .52, x1 = W * .94, mid = (x0 + x1) / 2, half = (x1 - x0) / 2;
    const up = Math.round(hz - Math.min(34, hz * .34)), low = hz - 7;
    // Serra do Pilar
    oval(g, W * 1.02, hz + 4, W * .11, hz - up + 2, far);
    rect(g, W * .94, up - 8, 12, 8, far); oval(g, W * .94 + 6, up - 9, 5, 4, far);
    rect(g, W * .94 + 8, up - 8, 4, 8, "#00000038"); rect(g, W * .94, up - 8, 1, 8, "#ffffff22");
    oval(g, W * .94 + 4, up - 10, 2, 2, "#ffffff18");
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
    // yellow metro crossing the upper deck
    const metro = (t / 45) % (W * 1.6);
    if (metro > W * .46 && metro < W) {
      rect(g, metro, up - 4, 18, 4, "#f2c230");
      for (let i = 2; i < 17; i += 4) rect(g, metro + i, up - 3, 2, 2, night ? "#fff6c4" : "#3a4a5a");
    }

    // colourful Ribeira houses
    const walls = ["#e0a43c", "#c9534a", "#4f84b5", "#e8d9b5", "#b86b9a", "#5f9e8a"];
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
      x += w;
    }
    rect(g, 0, hz - 1, W, 1, near);
    return p;
  }

  // position of the rabelo boat
  const boatAt = (t) => ({ x: (t / 130 + W * .35) % (W + 60) - 30, y: hz + 9 + Math.round(Math.sin(t / 500)) });

  // light comes from the upper left: highlights on top and left, shadows below and right
  function rabelo(c, { x, y }, dark) {
    // hull: gunwale, planks and keel
    rect(c, x - 14, y, 30, 1, "#8d5f3a"); rect(c, x - 14, y + 1, 30, 1, "#5a3821"); rect(c, x - 14, y + 2, 30, 1, "#3b2415");
    rect(c, x - 11, y + 3, 24, 1, "#24150b");
    for (let i = -10; i < 14; i += 6) rect(c, x + i, y + 1, 1, 2, "#24150b");
    rect(c, x - 16, y - 3, 3, 4, "#4a2e1a"); rect(c, x - 16, y - 3, 1, 4, "#8d5f3a");
    rect(c, x + 15, y - 5, 2, 6, "#3b2415"); rect(c, x + 15, y - 5, 1, 6, "#7a4f2c");
    // port wine barrels
    for (const d of [-9, -3, 7]) {
      rect(c, x + d, y - 3, 5, 3, "#8d5f3a"); rect(c, x + d, y - 3, 2, 3, "#b07c4e"); rect(c, x + d + 4, y - 3, 1, 3, "#5a3821");
      rect(c, x + d + 1, y - 3, 1, 3, "#3b2415"); rect(c, x + d, y - 3, 5, 1, "#ffffff22");
    }
    // mast, yard and billowing sail
    rect(c, x + 2, y - 22, 1, 22, "#2a1c10"); rect(c, x - 6, y - 20, 17, 1, "#5a3821");
    rect(c, x - 5, y - 19, 15, 11, dark ? "#b9a98c" : "#f4ead2");
    rect(c, x - 5, y - 19, 3, 11, "#ffffff30"); rect(c, x + 6, y - 19, 4, 11, "#3b241530");
    rect(c, x + 8, y - 19, 2, 11, "#3b241530"); rect(c, x - 5, y - 9, 15, 1, "#3b241545");
    rect(c, x - 5, y - 14, 15, 2, "#c2455a"); rect(c, x + 6, y - 14, 4, 2, "#8f2f42");
    rect(c, x + 3, y - 23, 4, 2, "#c2455a");
  }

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
  function mirror(time, base, tall, paint) {
    const b = Math.round(base);
    oc.clearRect(0, 0, W, H);
    paint(oc);
    for (let k = 1; k <= tall; k++) {
      const off = Math.round(Math.sin(time / 500 + k / 1.7) * Math.min(2, k / 9));
      ctx.globalAlpha = .5 * (1 - k / (tall + 6));
      ctx.drawImage(obj, 0, b - k, W, 1, off, b + k - 1, W, 1);
    }
    ctx.globalAlpha = 1;
  }

  function pad(x, y, r, flower, hover, t) {
    const ry = Math.round(r * .3);
    oval(ctx, x + 3, y + 4, r, ry, "#00000030"); oval(ctx, x + 2, y + 3, r - 1, ry, "#00000045"); // shadow on the water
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

    // where everything floating is, this frame
    const boat = boatAt(time);
    const [lx, ly] = [spots.lantern[0] * W, spots.lantern[1] * H];
    const lit = state.online && !(t < flicker && Math.floor(t / 70) % 2);
    const [rx, ry] = [spots.radio[0] * W, spots.radio[1] * H];
    const playing = state.online && state.music;
    const beat = playing && moving && t % 500 < 110 ? 1 : 0;
    const paintDuck = (c) => c.drawImage(duck.img, Math.round(duck.x) - 8, Math.round(duck.y) - 9);

    // reflections and soft shadows go first: ripples and objects are drawn over them
    mirror(time, boat.y + 4, 24, (c) => rabelo(c, boat, dark));
    mirror(time, ly + 3, 40, (c) => lantern(c, lx, ly, lit, time));
    mirror(time, ry + 3, 28, (c) => radio(c, rx, ry, beat));
    if (duck) mirror(time, duck.y + 2, 11, paintDuck);
    if (froge) {
      // in the air the reflection drops away from the water line (less than in real life, so it stays in view)
      const water = Math.max(froge.ground, froge.y), lift = (water - froge.y) * .35;
      mirror(time, water + 2, Math.round(28 + lift), (c) => c.drawImage(froge.img, Math.round(froge.x) - 20, Math.round(water - lift) - 36));
    }
    ripples = ripples.filter((r) => t - r.t < 1100);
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
    oval(ctx, boat.x + 1, boat.y + 4, 17, 2, "#0005");
    oval(ctx, rx + 1, ry + 3, 21, 2, "#0005");
    if (duck) oval(ctx, duck.x, duck.y + 2, 7, 1, "#0005");
    rabelo(ctx, boat, dark);

    for (const name of ["hello", "about", "projects", "github"]) {
      const [fx, fy] = spots[name];
      pad(Math.round(fx * W), Math.round(fy * H) + bob(name, time), 17, name !== "hello", hover === name, time);
    }

    // jumping fish
    if (moving && !fish && Math.random() < .002) fish = { x: 20 + Math.random() * (W - 40), y: hz + 14 + Math.random() * 20, t };
    if (fish) {
      const k = (t - fish.t) / 800;
      if (k >= 1) { splash(fish.x + 18, fish.y, 8); fish = null; }
      else {
        const x = fish.x + k * 18, y = fish.y - Math.sin(Math.PI * k) * 16;
        rect(ctx, x - 3, y, 6, 3, "#f0a050"); rect(ctx, x - 5, y - 1, 2, 5, "#f0a050"); rect(ctx, x + 1, y, 1, 1, "#2a1c10");
      }
    }

    // drawn before the lantern, radio and reeds, so the duck swims behind them
    if (duck) paintDuck(ctx);

    island(lx, ly + 2, lit);
    if (lit) for (let k = 0; k < 14; k++) { // the light shimmering on the water
      const w = Math.max(1, Math.round(7 - k * .4 + Math.sin(time / 260 + k * 1.9) * 2));
      rect(ctx, lx - w / 2 + Math.sin(time / 400 + k) * 1.5, ly + 8 + k * 3, w, 1, `rgba(255,211,107,${.42 * (1 - k / 14)})`);
    }
    lantern(ctx, lx, ly, lit, time);
    radio(ctx, rx, ry, beat); // bouncing to the music
    if (playing && moving && Math.random() < .02) note(t, false);
    notes = notes.filter((n) => t - n.t < 1800);
    for (const n of notes) {
      const k = (t - n.t) / 1800;
      const nx = rx + n.dx * k * 30 + Math.sin(k * 7) * 3, ny = ry - 20 - k * 30;
      rect(ctx, nx, ny, 2, 2, n.c); rect(ctx, nx + 1, ny - 4, 1, 4, n.c); rect(ctx, nx + 2, ny - 4, 1, 1, n.c);
    }

    if (state.party) Party.bunting(ctx, W, H, time, moving);

    reeds(time, pointer);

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
      rect(o, x - 2, y, 2, 2, "#ff6fa0"); rect(o, x + 1, y, 2, 2, "#ff6fa0");
      rect(o, x - 2, y + 2, 5, 1, "#ff6fa0"); rect(o, x - 1, y + 3, 3, 1, "#ff6fa0"); rect(o, x, y + 4, 1, 1, "#ff6fa0");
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

  return {
    resize, draw, drawEffects, bob, splash,
    setDuck: (d) => (duck = d),
    setFroge: (f) => (froge = f),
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
})();
