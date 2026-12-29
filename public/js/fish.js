// Fish from Portuguese waters. Each one moves its own way and does something when you tap it.
const Fish = (() => {
  const rect = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  // sprites facing right: D back, O body, L belly, T tail and fins, W/K eye, P and G markings
  const EYE = { W: "#ffffff", K: "#1b1010" };
  const SPRITES = {
    salmonete: {
      rows: ["......TT.....", "T...DDDDDD...", "TT.DDOOODDDD.", ".TTOOOOOOOWKD", "TT.OOLLLOOOO.", "T...LLLLLLT..", "......TT...T."],
      colors: { D: "#b8322f", O: "#ee6a4d", L: "#ffc9ad", T: "#f0a030" },
    },
    sardinha: {
      rows: ["T..DDD...", "TTDOOOOD.", ".TOKOKWKD", "TTOLLLLO.", "T..LLL..."],
      colors: { D: "#2f5f8a", O: "#9fc3dc", L: "#f4faff", T: "#6f93b0" },
    },
    truta: {
      rows: ["......TT.....", "T...DDDDDD...", "TT.DOKOOKODD.", ".TTPPPPPPOWKD", "TT.OKLLLOKOO.", "T...LLLLLL...", "......TT....."],
      colors: { D: "#4f5f32", O: "#a7b060", L: "#f4ebc8", T: "#6b7a3e", P: "#e87a8c" },
    },
    savel: {
      rows: [".......TT......", "T....DDDDDD....", "TT..DOOOOOODD..", ".TTTOOOOOKOOWKD", "TT..OLLLLLLOOO.", "T.....LLLLL...."],
      colors: { D: "#35506b", O: "#a9bccb", L: "#f4f8fb", T: "#5d7890" },
    },
    dourada: {
      rows: [".....TTT.....", "T...DDDDDD...", "TT.DOOOOOODD.", ".TTOOOOOOGGGD", ".TTOOKOOOOWKD", "TT.OLLLLLOOO.", "T...LLLLLL...", ".....TT......"],
      colors: { D: "#6e7f8c", O: "#d6dde2", L: "#fbfdfe", T: "#a89a5c", G: "#ffc81f" },
    },
  };
  // hops: how many jumps; reach and height in pixels; air: milliseconds each
  const JUMPS = {
    salmonete: { reach: 30, height: 26, air: 1100 },
    sardinha: { reach: 24, height: 17, air: 850, shoal: 5 },
    truta: { reach: 26, height: 40, air: 1300 },
    savel: { reach: 24, height: 18, air: 620, hops: 3 },
    dourada: { reach: 38, height: 32, air: 1900 },
  };
  const names = [...Object.keys(JUMPS), "lampreia"];
  const SWIM = 700; // milliseconds as a shadow before coming up
  let fish = null, next = 0, last = null;

  // every screen pixel looks up its colour in the turned sprite, which keeps the edges crisp
  function sprite(c, name, x, y, angle, dir, wag, plain) {
    const { rows, colors } = SPRITES[name];
    const cos = Math.cos(angle), sin = Math.sin(angle), mx = rows[0].length >> 1, my = rows.length >> 1;
    const at = (px, py) => {
      const sx = Math.round(px * cos + py * sin) + mx;
      const bend = sx < 3 ? wag : 0; // the tail flaps
      const key = rows[Math.round(-px * sin + py * cos) + my - bend]?.[sx];
      return colors[key] || EYE[key];
    };
    for (let py = -9; py <= 9; py++)
      for (let px = -9; px <= 9; px++) {
        const color = at(px, py), X = x + px * dir, Y = y + py;
        if (plain) { if (color) rect(c, X, Y, 1, 1, color); continue; } // under water: no crisp edges
        if (!color) { // dark outline around the body
          if (at(px - 1, py) || at(px + 1, py) || at(px, py - 1) || at(px, py + 1)) rect(c, X, Y, 1, 1, "#0d1a26c0");
          continue;
        }
        rect(c, X, Y, 1, 1, color);
        if (!at(px, py - 1)) rect(c, X, Y, 1, 1, "#ffffff48"); // light along the back
        else if (!at(px, py + 1) || !at(px, py + 2)) rect(c, X, Y, 1, 1, "#00103048"); // shaded belly
      }
  }

  // the lamprey's long body follows a line of points, head first; a missing point is out of sight
  const LENGTH = 26;
  function lamprey(c, points, dir, plain) {
    const thick = (i) => (i > 20 ? 1 : i > 15 ? 2 : 3);
    if (!plain) // dark outline first, so the body is drawn over it
      points.forEach((p, i) => p && rect(c, p[0] - 1, p[1] - 2, 3, thick(i) + 2, "#0d1a26a0"));
    for (let i = points.length - 1; i >= 0; i--) {
      if (!points[i]) continue;
      const [px, py] = points[i];
      rect(c, px, py - 1, 1, thick(i), "#6b5634"); rect(c, px, py - 1, 1, 1, "#9c8250");
      if (thick(i) > 2) rect(c, px, py + 1, 1, 1, "#c2a878");
      if (i % 4 === 2) rect(c, px, py, 1, 1, "#453620");
      if (i === 0) { rect(c, px + dir, py - 2, 2, 5, "#8a3a3a"); rect(c, px + dir * 2, py - 1, 1, 3, "#f0d9c0"); }
      if (i === 2) rect(c, px, py - 1, 1, 1, "#ffe08a");
    }
  }
  // swimming: a wave running down the body, centred on (x, y)
  const snake = (x, y, dir, t, amp) =>
    Array.from({ length: LENGTH }, (_, i) => [x + dir * (13 - i), y + Math.round(Math.sin(i / 3.2 - t / 130) * amp)]);

  // most of the time they jump; sometimes they just swim by
  const pickMode = () => { const r = Math.random(); return r < .45 ? "jump" : r < .75 ? "cruise" : "deep"; };

  let lane = [18, 14]; // how far under the shore they swim, and how much that varies
  function start(name, t, W, hz, mode) {
    const dir = Math.random() < .5 ? -1 : 1;
    const x = 50 + Math.random() * (W - 100);
    fish = { name, dir, x, y: hz + lane[0] + Math.random() * lane[1], t, hop: 0, hits: [], poked: false, splashed: false,
      mode: mode || pickMode() };
    last = name;
    next = t + 11000 + Math.random() * 13000;
  }

  const ring = (c, x, y, k, size) => {
    c.strokeStyle = `rgba(215,240,255,${.75 * (1 - k)})`;
    c.beginPath(); c.ellipse(x, y, 1 + k * size, .5 + k * size * .3, 0, 0, Math.PI * 2); c.stroke();
  };

  // a fish seen through the water: tinted by it, and every row bent a little by the ripples
  const wet = document.createElement("canvas");
  wet.width = 64; wet.height = 20;
  const w = wet.getContext("2d");
  const MID = 10; // the row of `wet` that sits at the fish's own y

  function submerged(ctx, paint, x, y, t, tint, alpha, from) {
    w.clearRect(0, 0, 64, 20);
    paint(w, 32, MID);
    w.globalCompositeOperation = "source-atop";
    rect(w, 0, 0, 64, 20, tint);
    w.globalCompositeOperation = "source-over";
    ctx.globalAlpha = alpha;
    for (let row = from; row < 20; row++) {
      const bend = Math.round(Math.sin(t / 190 + row * 1.1) * 1.2);
      ctx.drawImage(wet, 0, row, 64, 1, x - 32 + bend, y - MID + row, 64, 1);
    }
    ctx.globalAlpha = 1;
  }

  // no jumping: "cruise" swims half out of the water, "deep" glides underneath
  function swim(t, age, f, kit) {
    const { ctx, oval, splash, dark } = kit;
    const lasts = f.mode === "cruise" ? 4600 : 5200, k = age / lasts;
    if (k >= 1) { splash(f.x + f.dir * lasts * .022, f.y, 4); return (fish = null); }
    const seen = Math.min(1, k * 6, (1 - k) * 6); // fades in and out
    const eel = f.name === "lampreia", half = eel ? 14 : 8, shoal = JUMPS[f.name]?.shoal || 1, wag = Math.sin(t / 90) > 0 ? 1 : -1, deep = f.mode === "deep";
    const water = dark ? "10,34,58" : "28,92,116";
    for (let n = 0; n < shoal; n++) {
      const x = Math.round(f.x + f.dir * (age * .022 - n * 12));
      const y = Math.round(f.y + (n % 2) * 5 + (deep ? Math.sin(t / 520 + n) * 3 : 0));
      f.hits.push([x, y]);
      if (eel) f.hits.push([x + f.dir * 10, y], [x - f.dir * 10, y]);

      if (deep) { // only a soft, wobbling shape, with water moving over it
        const angle = Math.sin(t / 260 + n) * .14 * f.dir;
        oval(ctx, x, y + 1, half + 1, 3, `rgba(${water},${.35 * seen})`);
        const paint = eel ? (c, cx, cy) => lamprey(c, snake(cx, cy, f.dir, t, 2.6), f.dir, true)
          : (c, cx, cy) => sprite(c, f.name, cx, cy, angle, f.dir, wag, true);
        submerged(ctx, paint, x, y + 1, t, `rgba(${water},${eel ? .38 : .55})`, (eel ? .95 : .72) * seen, 0);
        for (let i = 0; i < 4; i++) { // light on the surface, above the fish
          const sx = x - 13 + ((i * 9 + t / 70) % 27), sy = y - 4 + (i % 3) * 3;
          rect(ctx, sx, sy, 3 + (i % 2) * 2, 1, `rgba(200,236,255,${.3 * seen})`);
        }
        for (let i = 0; i < 2; i++) { // bubbles that pop into rings
          const b = ((t / 1100) + i / 2 + n * .2) % 1, bx = x + f.dir * 8 - f.dir * i * 5;
          if (b < .6) rect(ctx, bx, y - b * 12, 1, 1, `rgba(220,245,255,${.9 * seen})`);
          else { ctx.globalAlpha = seen; ring(ctx, bx, y - 8, (b - .6) / .4, 6); ctx.globalAlpha = 1; }
        }
      } else { // the back out in the air, the belly under the water line at y
        const paint = eel ? (c, cx, cy, plain) => lamprey(c, snake(cx, cy - 1, f.dir, t, 2.6), f.dir, plain)
          : (c, cx, cy, plain) => sprite(c, f.name, cx, cy, 0, f.dir, wag, plain);
        const line = eel ? y + 1 : y;
        submerged(ctx, (c, cx, cy) => paint(c, cx, cy, true), x, y, t, `rgba(${water},.6)`, .65 * seen, MID + line - y);
        ctx.save();
        ctx.beginPath(); ctx.rect(x - 32, y - 10, 64, 10 + line - y); ctx.clip();
        ctx.globalAlpha = seen;
        paint(ctx, x, y);
        ctx.restore();
        ctx.globalAlpha = 1;
        const tick = Math.floor(t / 90);
        for (let i = -half; i <= half; i++) // foam where the body breaks the surface
          if ((i + tick + 40) % 4 < (eel ? 2 : 3)) rect(ctx, x + i, line + (Math.abs(i) > half - 2 ? 1 : 0), 1, 1, `rgba(235,250,255,${(Math.abs(i) > half - 3 ? .95 : .55) * seen})`);
        for (let i = half; i < (n ? 17 : half + 34); i++) { // a V-shaped wake opening behind, long only for the leader
          if ((i + tick) % 5 > 2) continue;
          const color = `rgba(225,245,255,${.85 * seen * (1 - (i - half) / 34)})`, spread = (i - half) * .2;
          rect(ctx, x - f.dir * i, y - spread, 2, 1, color); rect(ctx, x - f.dir * i, y + 1 + spread, 2, 1, color);
        }
        rect(ctx, x + f.dir * (half + 1), y, 2, 1, `rgba(255,255,255,${.9 * seen})`); rect(ctx, x + f.dir * half, y + 1, 2, 1, `rgba(255,255,255,${.6 * seen})`);
      }
    }
  }

  // the lamprey leaps like a ribbon: each bit of the body follows the head along the arc
  function leap(t, age, f, kit) {
    const { ctx, oval, mirror, splash } = kit;
    const reach = 44, height = 28, k = age / 1600, lag = .024;
    if (!f.splashed) { f.splashed = true; splash(f.x, f.y, 7); }
    if (k >= 1 && !f.landed) { f.landed = true; splash(f.x + f.dir * reach, f.y, 12); }
    if (k - LENGTH * lag >= 1) return (fish = null);
    const points = Array.from({ length: LENGTH }, (_, i) => {
      const u = k - i * lag;
      if (u < 0 || u > 1) return null;
      return [Math.round(f.x + f.dir * reach * u), Math.round(f.y - Math.sin(Math.PI * u) * height + Math.sin(i / 2.4 - t / 90) * 1.4)];
    });
    for (let i = 0; i < LENGTH; i += 4)
      if (points[i]) {
        f.hits.push(points[i]);
        oval(ctx, points[i][0], f.y + 4, 3, 1, "rgba(0,8,16,.3)");
      }
    const paint = (c) => lamprey(c, points, f.dir);
    mirror(t, f.y + 4, height + 10, paint, 1, height * 2.4);
    paint(ctx);
  }

  // kit: what the scene lends us (canvas, size, oval, mirror, splash, nearestFly)
  function draw(t, moving, kit) {
    const { ctx, W, hz, oval, mirror, splash, nearestFly } = kit;
    if (!moving) return (fish = null);
    if (!fish) {
      if (!next) next = t + 3000 + Math.random() * 5000;
      if (t < next) return;
      const others = names.filter((n) => n !== last);
      start(others[Math.floor(Math.random() * others.length)], t, W, hz);
    }
    const f = fish, age = t - f.t;
    f.hits = [];
    if (age < SWIM) { // a shadow and a few bubbles show where it is coming from
      const k = age / SWIM, x = f.x - f.dir * (1 - k) * 18;
      oval(ctx, x, f.y + 2, f.name === "lampreia" ? 10 : 6, 2, `rgba(3,14,26,${.55 * k})`);
      if (k > .5) rect(ctx, x + f.dir * 4, f.y - 1 - ((t / 60) % 4), 1, 1, "#cfeeffaa");
      return;
    }

    if (f.mode !== "jump") return swim(t, age - SWIM, f, kit);

    if (f.name === "lampreia") return leap(t, age - SWIM, f, kit);

    const j = JUMPS[f.name], count = j.shoal || 1;
    if (!f.splashed) { f.splashed = true; splash(f.x, f.y, 7); }
    const hops = j.hops || 1, lower = 1 - f.hop * .25; // each skip is a little lower
    const k = (age - SWIM - f.hop * j.air) / j.air;
    if (!j.shoal && k >= 1) {
      splash(f.x + f.dir * j.reach * (f.hop + 1), f.y, 14 - f.hop * 3);
      if (++f.hop >= hops) fish = null;
      return;
    }

    const wag = Math.sin(t / 55) > 0 ? 1 : -1, shown = [];
    for (let n = 0; n < count; n++) {
      const kn = j.shoal ? (age - SWIM - n * 150) / j.air : k;
      if (kn < 0 || kn > 1) continue;
      const height = j.height * lower * (j.shoal ? 1 - (n % 3) * .18 : 1);
      const x = f.x + f.dir * (j.shoal ? n * 9 - 14 + j.reach * kn : j.reach * (f.hop + kn));
      const y = f.y + (j.shoal ? (n % 2) * 4 : 0), lift = Math.sin(Math.PI * kn) * height;
      const angle = Math.atan2(-Math.cos(Math.PI * kn) * height * Math.PI, j.reach); // nose follows the arc
      shown.push({ x, y, lift, angle, k: kn });
      f.hits.push([x, y - lift]);
      oval(ctx, x, y + 4, Math.max(2, Math.round((j.shoal ? 5 : 8) - lift / 7)), 1, `rgba(0,8,16,${Math.max(.2, .6 - lift / 90)})`);
    }
    if (j.shoal && age > SWIM + (count - 1) * 150 + j.air) { splash(f.x + f.dir * 30, f.y, 10); fish = null; return; }

    const paint = (c) => shown.forEach((s) => sprite(c, f.name, Math.round(s.x), Math.round(s.y - s.lift), s.angle, f.dir, wag));
    mirror(t, f.y + 4, Math.round(j.height) + 10, paint, 1, j.height * 2.4);
    paint(ctx);
    for (const s of shown)
      for (let n = 1; n <= 3; n++) { // drops falling off the tail
        const b = s.k - n * .07;
        if (b > 0) rect(ctx, s.x - f.dir * (4 + n * 3), s.y - Math.sin(Math.PI * b) * j.height * lower + n * n * .7, 1, 2, "#cfeeffbb");
      }

    if (f.name === "truta") { // it leaps after a firefly and swallows it at the top
      const fx = f.x + f.dir * (j.reach / 2 + 6), fy = f.y - j.height - 2;
      if (k < .5) {
        const bx = fx + Math.sin(t / 90) * 2, by = fy + Math.cos(t / 70) * 2;
        rect(ctx, bx - 1, by - 1, 3, 3, "rgba(214,255,110,.35)"); rect(ctx, bx, by, 1, 1, "#f4ffb0");
      } else if (!f.ate) {
        f.ate = nearestFly(fx, fy, W, t) || {};
        if (!f.poked) f.ate.gone = t + 20000;
      }
    }
    if (f.name === "dourada") // a golden sparkle trail
      for (let n = 1; n <= 6; n++) {
        const b = k - n * .05;
        if (b <= 0) continue;
        const sx = f.x + f.dir * (j.reach * b - 3), sy = f.y - Math.sin(Math.PI * b) * j.height + Math.sin(t / 80 + n) * 3;
        rect(ctx, sx, sy, 1, 1, "#ffe27a");
        if (n % 2) { rect(ctx, sx - 1, sy, 3, 1, "#ffd23f88"); rect(ctx, sx, sy - 1, 1, 3, "#ffd23f88"); }
      }
  }

  // was a fish tapped? Returns which one, once per appearance
  function poke(x, y) {
    const f = fish;
    const hit = f && !f.poked && f.hits.find(([hx, hy]) => Math.hypot(hx - x, hy - y) < 12);
    if (!hit) return null;
    f.poked = true;
    if (f.name === "truta" && f.ate) f.ate.gone = 0; // gives the firefly back
    // a swimming fish leaps when tapped; the sável gets three more skips
    if (f.mode !== "jump" || f.name === "savel") {
      Object.assign(f, { mode: "jump", x: hit[0], t: performance.now() - SWIM, hop: 0, splashed: false, landed: false });
    }
    return { name: f.name, x: hit[0], y: hit[1] };
  }

  return { names, draw, poke, lane: (top, depth) => (lane = [top, depth]), send: (name, t, W, hz, mode) => start(name, t, W, hz, mode) };
})();
