// Days the pond dresses up for, by the date in Porto: what they are and how the city looks.
const Events = (() => {
  // Easter Sunday (anonymous Gregorian algorithm); Carnival and Good Friday follow from it
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return Date.UTC(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
  }

  // hat and prop are what Froge wears and holds
  const LIST = {
    christmas: { short: "Christmas", name: "Merry Christmas!", greet: "ho ho ribbit!", hat: "santa" },
    halloween: { short: "Halloween", name: "Happy Halloween!", greet: "boo! did i scare you?", hat: "witch" },
    saints: { short: "All Saints' Day", name: "All Saints' Day", greet: "any sweets for the saints?", prop: "candle" },
    valentine: { short: "Valentine's Day", name: "Happy Valentine's Day!", greet: "you make my heart go ribbit.", prop: "carnation" },
    birthday: { short: "Asuma's birthday", name: "Happy birthday, Asuma!", greet: "happy birthday, Asuma!", hat: "party", prop: "blower" },
    carnival: { short: "Carnival", name: "It's Carnival!", greet: "nobody will know it's me.", hat: "jester" },
    easter: { short: "Easter", name: "Happy Easter!", greet: "i found an egg.", hat: "bunny" },
    april25: { short: "Freedom Day", name: "Happy Freedom Day!", greet: "freedom!", prop: "carnation" },
    may1: { short: "May Day", name: "Happy May Day!", greet: "no work today.", hat: "flowers" },
    june10: { short: "Portugal Day", name: "Portugal Day", greet: "long live Portugal!", prop: "flag" },
    oct5: { short: "Republic Day", name: "Republic Day", greet: "long live the Republic!", prop: "flag" },
    dec1: { short: "Restoration Day", name: "Restoration Day", greet: "long live independence!", prop: "flag" },
  };

  function on(year, month, day) {
    const md = month * 100 + day;
    if (md === 422) return "birthday";
    if (md === 214) return "valentine";
    const fromEaster = Math.round((Date.UTC(year, month - 1, day) - easter(year)) / 86400000);
    if (fromEaster >= -50 && fromEaster <= -47) return "carnival"; // Saturday to Shrove Tuesday
    if (fromEaster >= -2 && fromEaster <= 0) return "easter";
    const fixed = { 425: "april25", 501: "may1", 610: "june10", 1005: "oct5", 1031: "halloween", 1101: "saints", 1102: "saints", 1201: "dec1" };
    if (fixed[md]) return fixed[md];
    return md >= 1202 || md <= 106 ? "christmas" : null;
  }

  // ---------- drawing ----------
  const rect = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const BRIGHT = ["#ff5d73", "#ffd35c", "#6be0ff", "#8dff8a", "#d99bff", "#ff9f4a"];
  const rand = (i) => { const x = Math.sin(i * 91.7 + 1.3) * 43758.5453; return x - Math.floor(x); };

  // ---------- solid things ----------
  // Every decoration is painted once on its own, given an outline, light from the upper left and a
  // shadow behind it, and kept to be stamped again. `key` names the look, including its animation frame.
  const made = new Map();
  const blank = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  function bake(w, h, paint) {
    const W = w + 5, H = h + 5, art = blank(W, H), a = art.getContext("2d");
    a.translate(2, 2); paint(a); a.setTransform(1, 0, 0, 1, 0, 0);
    const tinted = (color, cut, dx, dy) => { // the shape in one colour, or only the edge facing (-dx, -dy)
      const c = blank(W, H), g = c.getContext("2d");
      g.drawImage(art, 0, 0);
      g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, W, H);
      if (cut) { g.globalCompositeOperation = "destination-out"; g.drawImage(art, dx, dy); }
      return c;
    };
    const light = tinted("#ffffff", true, 1, 1), shade = tinted("#0a0620", true, -1, -1), dark = tinted("#0b0716");
    const half = tinted("#0a0620", true, -2, -1);
    a.globalCompositeOperation = "source-atop";
    a.globalAlpha = .45; a.drawImage(light, 0, 0);
    a.globalAlpha = .45; a.drawImage(shade, 0, 0);
    a.globalAlpha = .2; a.drawImage(half, 0, 0);
    const out = blank(W, H), o = out.getContext("2d");
    o.globalAlpha = .38; o.drawImage(dark, 2, 2); // the shadow it throws
    o.globalAlpha = .85; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o.drawImage(dark, dx, dy);
    o.globalAlpha = 1; o.drawImage(art, 0, 0);
    return out;
  }
  // stamps the w x h look so that its own point (ox, oy) lands on (x, y)
  function solid(c, key, x, y, w, h, ox, oy, paint) {
    let look = made.get(key);
    if (!look) made.set(key, (look = bake(w, h, paint)));
    c.drawImage(look, Math.round(x) - ox - 2, Math.round(y) - oy - 2);
  }

  const oval = (c, cx, cy, rx, ry, color) => {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2));
      rect(c, cx - w, cy + y, w * 2 + 1, 1, color);
    }
  };

  // a tiny 3x5 alphabet for the banners, one number per row
  const FONT = {
    A: "75755", B: "65656", D: "65556", E: "74647", H: "55755", I: "72227", L: "44447", M: "57755", P: "75744", R: "65655",
    S: "74717", T: "72222", U: "55557", Y: "55222", 2: "71747", 5: "74717", " ": "00000",
  };
  function banner(c, text, cx, y, cloth, ink) {
    const w = text.length * 4 + 5;
    solid(c, "banner " + text, cx, y, w, 12, w >> 1, 3, (a) => {
      for (const end of [0, w - 1]) rect(a, end, 0, 1, 3, "#c9a46a"); // ropes
      rect(a, 0, 3, w, 9, cloth);
      for (let i = 6; i < w; i += 9) rect(a, i, 3, 3, 9, "#00000022"); // folds
      [...text].forEach((ch, i) => [...(FONT[ch] || "00000")].forEach((row, dy) => {
        for (let dx = 0; dx < 3; dx++) if (row & (4 >> dx)) rect(a, 3 + i * 4 + dx, 5 + dy, 1, 1, ink);
      }));
    });
  }

  // a sagging wire from one point to another, with something hanging every few pixels
  function garland(c, x1, y1, x2, y2, sag, step, item) {
    for (let x = x1; x <= x2; x++) {
      const k = (x - x1) / Math.max(1, x2 - x1), y = y1 + (y2 - y1) * k + Math.sin(k * Math.PI) * sag;
      rect(c, x, y, 1, 1, "#1b1420");
      if ((x - x1) % step === 2) item(x, Math.round(y) + 1, Math.floor((x - x1) / step));
    }
  }
  const pennant = (c, colors) => (x, y, i) => {
    const color = colors[i % colors.length];
    rect(c, x - 1, y, 3, 2, color); rect(c, x, y + 2, 1, 2, color);
    rect(c, x + 1, y, 1, 2, "#00000045"); rect(c, x - 1, y, 1, 1, "#ffffff55");
  };

  function balloon(c, x, y, color, t, i) {
    const bob = Math.round(Math.sin(t / 600 + i * 2));
    for (let k = 0; k < 7; k++) { rect(c, x + (k > 3 ? 1 : 0), y + 4 + k + bob, 1, 1, "#e8e8f0cc"); rect(c, x + (k > 3 ? 2 : 1), y + 5 + k + bob, 1, 1, "#00000040"); }
    solid(c, "balloon " + color, x, y + bob, 7, 10, 3, 4, (a) => {
      rect(a, 2, 0, 3, 1, color); rect(a, 1, 1, 5, 1, color); rect(a, 0, 2, 7, 4, color); rect(a, 1, 6, 5, 1, color); rect(a, 2, 7, 3, 1, color); rect(a, 3, 8, 1, 2, color);
      rect(a, 5, 2, 2, 4, "#00000038"); rect(a, 2, 6, 4, 2, "#00000038"); rect(a, 1, 2, 2, 2, "#ffffff99"); rect(a, 1, 4, 1, 1, "#ffffff55");
    });
  }

  function pumpkin(c, x, y, lit) { // y is where it sits
    rect(c, x - 3, y, 10, 2, "#00000055");
    solid(c, "pumpkin " + lit, x, y, 9, 9, 4, 8, (a) => {
      rect(a, 2, 3, 5, 6, "#f07f1e"); rect(a, 0, 4, 9, 4, "#f07f1e"); rect(a, 1, 3, 7, 6, "#f07f1e");
      rect(a, 2, 3, 2, 1, "#ffc45a"); rect(a, 1, 4, 1, 3, "#ffb04a");
      rect(a, 6, 4, 2, 4, "#b9530f"); rect(a, 2, 4, 1, 4, "#c96414"); rect(a, 3, 8, 3, 1, "#9a430a"); // ribs
      rect(a, 4, 1, 1, 2, "#4a6b2a"); rect(a, 5, 0, 2, 1, "#6d9440");
      const face = lit ? "#fff3a0" : "#3b1d06";
      rect(a, 2, 4, 2, 1, face); rect(a, 5, 4, 2, 1, face); rect(a, 2, 6, 5, 1, face); rect(a, 4, 6, 1, 1, "#b9530f"); rect(a, 3, 7, 1, 1, face); rect(a, 5, 7, 1, 1, face);
    });
  }

  function candle(c, x, y, t, i) { // y is where it stands
    rect(c, x, y, 5, 1, "#00000055");
    const flick = Math.floor(t / 140 + i * 3) % 3 === 0 ? 1 : 0;
    rect(c, x - 3, y - 10, 8, 8, "#ffb02e18"); rect(c, x - 2, y - 9, 6, 6, "#ffd35c24");
    solid(c, "wax", x, y, 3, 4, 0, 4, (a) => {
      rect(a, 0, 0, 3, 4, "#f4ead2"); rect(a, 2, 0, 1, 4, "#c3b58f"); rect(a, 0, 0, 1, 4, "#ffffff"); rect(a, 1, 1, 1, 2, "#e2d5ae"); // wax and a drip
    });
    // the flame stays bright: no outline or shade on light
    rect(c, x + 1, y - 5, 1, 1, "#2a1c10");
    rect(c, x, y - 7, 3, 2, "#ff8a1e"); rect(c, x + 1, y - 8 - flick, 1, 2 + flick, "#ffb02e"); rect(c, x + 1, y - 7, 1, 2, "#fff6c4");
  }

  function carnation(c, x, y) { // red carnation on its stem; y is the foot
    rect(c, x + 1, y, 4, 1, "#00000050");
    solid(c, "carnation", x, y, 7, 11, 3, 11, (a) => {
      rect(a, 3, 5, 1, 6, "#2f8a3a"); rect(a, 4, 8, 2, 1, "#4f9a5c"); rect(a, 5, 7, 1, 1, "#4f9a5c"); rect(a, 1, 9, 2, 1, "#1f5a2a"); // stem and leaves
      rect(a, 2, 4, 3, 2, "#2f7a3a");
      rect(a, 1, 0, 2, 2, "#e0243a"); rect(a, 4, 0, 2, 2, "#e0243a"); rect(a, 0, 1, 7, 3, "#e0243a"); rect(a, 1, 4, 5, 1, "#b0162c"); // ruffled head
      rect(a, 1, 0, 1, 2, "#ff6b7a"); rect(a, 0, 1, 2, 1, "#ff8d98"); rect(a, 3, 1, 1, 3, "#8f1222"); rect(a, 5, 2, 2, 2, "#a5122a"); rect(a, 2, 2, 1, 1, "#ff6b7a");
    });
  }

  function flag(c, x, y, t) { // Portuguese flag; y is the foot of the pole
    const frame = ((Math.floor(t / 94) % 12) + 12) % 12;
    solid(c, "flag " + frame, x, y, 14, 16, 1, 16, (a) => {
      rect(a, 0, 1, 2, 15, "#c9c9d6"); rect(a, 1, 1, 1, 15, "#77778c"); rect(a, 0, 0, 2, 2, "#ffd35c");
      for (let i = 0; i < 12; i++) {
        const phase = frame / 12 * Math.PI * 2 - i / 2, fx = 2 + i, fy = 2 + Math.round(Math.sin(phase) * Math.min(1, i / 4));
        rect(a, fx, fy, 1, 8, i < 5 ? "#1f7a3a" : "#d8232a");
        if (Math.cos(phase) < -.35) rect(a, fx, fy, 1, 8, "#00000048"); else if (Math.cos(phase) > .6) rect(a, fx, fy, 1, 8, "#ffffff2c"); // folds
        if (i >= 3 && i <= 6) rect(a, fx, fy + 2, 1, 4, "#ffd35c");
        if (i === 4 || i === 5) rect(a, fx, fy + 3, 1, 2, "#ffffff");
        if (i === 5) rect(a, fx, fy + 4, 1, 1, "#d8232a");
      }
    });
  }

  function tree(c, x, y, t, night) { // the city's Christmas tree; y is the ground
    oval(c, x + 4, y, 13, 2, "#00000060");
    const top = y - 31;
    solid(c, "tree", x, y, 25, 32, 12, 32, (a) => tall(a, 12, 1, 32));
    baubles(c, x, top, t, night);
  }
  function tall(c, x, top, y) { // trunk and branches
    rect(c, x - 1, y - 4, 3, 4, "#5a3418"); rect(c, x + 1, y - 4, 1, 4, "#35200f");
    for (let i = 0; i < 27; i++) {
      const half = Math.floor((i % 9) * .75 + i * .2) + 1, row = top + i;
      rect(c, x - half, row, half * 2 + 1, 1, "#1f6b3a");
      rect(c, x - half, row, Math.ceil(half * .7), 1, "#2f8a4a");
      rect(c, x + 1, row, half, 1, "#124a28");
      if (i % 9 === 8) rect(c, x - half, row, half * 2 + 1, 1, "#0e3a20");
      if (i % 9 === 0 && i) rect(c, x - half - 1, row - 1, half * 2 + 3, 1, "#0b2c18"); // shadow under each tier
      if (i % 3 === 1) rect(c, x - half + 1, row, 2, 1, "#57b86a");
    }
  }
  function baubles(c, x, top, t, night) {
    for (let k = 0; k < 18; k++) {
      const i = 4 + Math.floor(rand(k) * 22), half = Math.floor((i % 9) * .75 + i * .2);
      const bx = x + Math.round((rand(k + 30) * 2 - 1) * half), on = Math.floor(t / 400 + k) % 3 !== 0;
      if (on && night) rect(c, bx - 1, top + i - 1, 3, 3, BRIGHT[k % 6] + "44");
      rect(c, bx, top + i, 2, 2, on ? BRIGHT[k % 6] : "#35604a"); rect(c, bx, top + i, 1, 1, on ? "#ffffff" : "#57b86a"); rect(c, bx + 1, top + i + 1, 1, 1, "#00000060");
    }
    if (night) rect(c, x - 3, top - 5, 7, 7, "#ffd35c33");
    rect(c, x, top - 4, 1, 5, "#ffd35c"); rect(c, x - 2, top - 2, 5, 1, "#ffd35c"); rect(c, x - 1, top - 3, 3, 3, "#ffd35c"); rect(c, x, top - 2, 1, 1, "#fff6c4");
  }

  // Santa's sleigh crossing the sky, pulled by three reindeer
  function sleigh(c, W, hz, t) {
    const x = Math.round(((t / 45) % (W + 190)) - 80), y = Math.round(hz * .34 + Math.sin(t / 900) * 5);
    const trot = Math.floor(t / 160) % 2;
    for (let i = 1; i < 16; i++) // stardust behind
      if ((i + Math.floor(t / 90)) % 3) rect(c, x - i * 4, y + 6 + Math.round(Math.sin(i + t / 200) * 2), 1, 1, `rgba(255,240,170,${1 - i / 16})`);
    for (let i = x + 15; i < x + 62; i += 2) rect(c, i, y + 4, 1, 1, "#5a3418"); // reins
    solid(c, "sleigh", x, y, 22, 20, 2, 8, (a) => {
      rect(a, 1, 19, 19, 1, "#c9c9d6"); rect(a, 19, 17, 2, 2, "#c9c9d6"); for (const px of [4, 14]) rect(a, px, 17, 1, 2, "#8f8fa3"); // runner
      rect(a, 2, 12, 15, 6, "#c2233a"); rect(a, 1, 10, 4, 3, "#c2233a"); rect(a, 17, 11, 2, 4, "#c2233a");
      rect(a, 2, 12, 15, 1, "#ff5d73"); rect(a, 3, 16, 14, 2, "#7d1224"); rect(a, 3, 14, 12, 1, "#ffd35c"); rect(a, 5, 15, 8, 1, "#c8922a"); // gold trim
      rect(a, 2, 6, 6, 6, "#8a5a2b"); rect(a, 3, 5, 3, 1, "#8a5a2b"); rect(a, 6, 6, 2, 6, "#5a3418"); rect(a, 3, 7, 2, 2, "#b5793f"); rect(a, 3, 5, 3, 1, "#ffd35c"); // sack
      rect(a, 9, 7, 6, 5, "#e5484d"); rect(a, 13, 7, 2, 5, "#a82a34"); rect(a, 9, 10, 6, 1, "#2a1c10"); rect(a, 11, 10, 1, 1, "#ffd35c"); rect(a, 14, 8, 3, 2, "#e5484d"); rect(a, 17, 8, 1, 2, "#2a1c10"); // Santa
      rect(a, 9, 4, 5, 3, "#f2c29a"); rect(a, 13, 5, 1, 1, "#d89a78"); rect(a, 12, 4, 1, 1, "#1b1420"); rect(a, 9, 6, 6, 3, "#ffffff"); rect(a, 13, 8, 2, 1, "#c9c9d6");
      rect(a, 8, 2, 6, 2, "#e5484d"); rect(a, 7, 1, 4, 1, "#e5484d"); rect(a, 6, 1, 2, 3, "#ffffff"); rect(a, 9, 3, 5, 1, "#ffffff"); rect(a, 12, 2, 2, 1, "#a82a34");
    });
    for (let k = 0; k < 3; k++) {
      const rx = x + 23 + k * 15, ry = y + ((k + trot) % 2), legs = (k + trot) % 2;
      solid(c, `deer ${legs} ${k === 2}`, rx, ry, 16, 16, 2, 5, (a) => {
        rect(a, 2, 8, 9, 4, "#9a6232"); rect(a, 3, 7, 7, 1, "#9a6232"); rect(a, 2, 8, 9, 1, "#c4874a"); rect(a, 3, 11, 8, 1, "#5a3418"); rect(a, 4, 10, 4, 1, "#d9b48a");
        rect(a, 9, 5, 3, 4, "#9a6232"); rect(a, 9, 3, 5, 4, "#9a6232"); rect(a, 12, 5, 3, 2, "#b5793f"); rect(a, 12, 4, 1, 1, "#1b1420"); rect(a, 9, 3, 1, 1, "#c4874a");
        rect(a, 9, 0, 1, 3, "#f1e3bd"); rect(a, 8, 1, 1, 1, "#f1e3bd"); rect(a, 12, 0, 1, 3, "#c3b58f"); rect(a, 13, 1, 1, 1, "#c3b58f"); // antlers
        rect(a, 1, 7, 2, 2, "#ffffff"); rect(a, 9, 8, 2, 1, "#c2233a"); rect(a, 10, 9, 1, 1, "#ffd35c"); // tail, collar and bell
        const step = legs ? 1 : -1;
        for (const [dx, lean, back] of [[3, -step, 1], [5, step], [8, -step, 1], [10, step]]) { rect(a, dx, 12, 1, 2, back ? "#4a2c14" : "#7a4c26"); rect(a, dx + lean, 14, 1, 2, "#2a1c10"); }
        rect(a, 14, 5, 2, 2, k === 2 ? "#ff3b3b" : "#2a1c10");
      });
      if (k === 2) rect(c, rx + 10, ry - 1, 6, 6, "#ff3b3b30"); // Rudolph's glow
    }
  }

  function bats(c, W, hz, t) {
    for (let i = 0; i < 4; i++) {
      const x = Math.round(((t / (38 + i * 5) + rand(i) * W) % (W + 40)) - 20);
      const y = Math.round(hz * (.18 + rand(i + 7) * .4) + Math.sin(t / 300 + i * 2) * 4);
      const up = Math.sin(t / 110 + i) > 0 ? -2 : 1;
      rect(c, x - 1, y, 3, 2, "#14101f"); rect(c, x - 1, y - 1, 1, 1, "#14101f"); rect(c, x + 1, y - 1, 1, 1, "#14101f");
      for (const d of [-1, 1]) { rect(c, x + d * 2, y + (up > 0 ? 0 : -1), 2, 1, "#14101f"); rect(c, x + d * 4 - (d > 0 ? 0 : 1), y + up, 2, 1, "#2a2340"); }
      rect(c, x, y, 1, 1, "#ff9f4a");
    }
  }

  // drawn into the sky-and-city picture, so it all reflects on the river
  function land(c, event, v) {
    if (!event) return;
    const { W, hz, t, night, houses, spires, deck, bridge } = v;
    const roofs = (sag, step, item) => houses.forEach((h, i) => i % 2 === 0 && houses[i + 1] &&
      garland(c, h.x, hz - h.h - 1, houses[i + 1].x + houses[i + 1].w, hz - houses[i + 1].h - 1, sag, step, item));
    const onRoofs = (every, paint) => houses.forEach((h, i) => i % every === 1 && paint(h.x + (h.w >> 1), hz - h.h - 2, i));
    const shore = (step, paint) => { for (let x = 6, i = 0; x < W * .5; x += step, i++) paint(x + Math.round(rand(i) * 4), hz - 1, i); };
    const onBridge = (step, item) => garland(c, bridge[0], deck + 2, bridge[1], deck + 2, 0, step, item);
    const bulbs = (colors) => (x, y, i) => {
      const on = Math.floor(t / 450 + i) % 3 !== 0, color = colors[i % colors.length];
      if (on && night) rect(c, x - 1, y - 1, 3, 4, color + "40");
      rect(c, x, y, 1, 2, on ? color : "#4a4560"); rect(c, x, y, 1, 1, on ? "#ffffff" : "#4a4560");
    };
    const flags = () => {
      onRoofs(4, (x, y) => flag(c, x, y, t));
      for (const [x, y] of spires) flag(c, x, y + 2, t + x * 9);
      onBridge(8, pennant(c, ["#1f7a3a", "#d8232a", "#ffd35c"]));
    };

    if (event === "christmas") {
      for (const h of houses) { rect(c, h.x - 1, hz - h.h - 3, h.w + 2, 1, "#f4f8ff"); rect(c, h.x + h.w - 3, hz - h.h - 2, 3, 1, "#c5d0e8"); } // snow on the roofs
      roofs(4, 5, bulbs(BRIGHT));
      onBridge(6, bulbs(["#ffd35c", "#fff6c4"]));
      for (const [x, y] of spires) { rect(c, x - 2, y - 2, 5, 5, "#ffd35c33"); rect(c, x, y - 2, 1, 5, "#ffd35c"); rect(c, x - 2, y, 5, 1, "#ffd35c"); rect(c, x, y, 1, 1, "#fff6c4"); }
      tree(c, Math.round(W * .49), hz - 1, t, night);
      sleigh(c, W, hz, t);
    } else if (event === "halloween") {
      roofs(4, 9, pennant(c, ["#f07f1e", "#7a4fc0", "#1b1420"]));
      onRoofs(7, (x, y) => pumpkin(c, x, y + 1, true));
      shore(58, (x, y) => pumpkin(c, x, y, true));
      pumpkin(c, spires[0][0], spires[0][1] + 3, true);
      bats(c, W, hz, t);
    } else if (event === "saints") {
      onRoofs(5, (x, y, i) => candle(c, x, y, t, i));
      shore(64, (x, y, i) => candle(c, x, y, t, i + 2));
      for (let x = bridge[0] + 16, i = 0; x < bridge[1]; x += 42, i++) candle(c, x, deck - 1, t, i);
    } else if (event === "birthday" || event === "carnival") {
      roofs(5, 5, pennant(c, BRIGHT));
      onBridge(6, pennant(c, BRIGHT));
      onRoofs(3, (x, y, i) => balloon(c, x, y - 11, BRIGHT[i % 6], t, i));
      spires.forEach(([x, y], i) => { balloon(c, x - 3, y - 9, BRIGHT[(i + 1) % 6], t, i); balloon(c, x + 3, y - 7, BRIGHT[(i + 4) % 6], t, i + 2); });
      if (event === "birthday") banner(c, "HAPPY BIRTHDAY", (bridge[0] + bridge[1]) / 2, deck + 8, "#ff5d73", "#ffffff");
      else for (let i = 0; i < 14; i++) // streamers thrown from the roofs
        for (let k = 0; k < 22; k++) rect(c, rand(i) * W * .9 + Math.round(Math.sin(k / 2.5 + i + t / 300) * 3), hz * .45 + rand(i + 9) * hz * .25 + k, 1, 1, BRIGHT[i % 6]);
    } else if (event === "valentine") { // a few heart balloons over the roofs
      const heart = (x, y, i) => {
        const bob = Math.round(Math.sin(t / 600 + i * 2)), color = i % 2 ? "#ff5d73" : "#ff9ecb";
        for (let k = 0; k < 7; k++) rect(c, x + (k > 3 ? 1 : 0), y + 4 + k + bob, 1, 1, "#e8e8f0cc");
        solid(c, "heart " + color, x, y + bob, 9, 8, 4, 4, (a) => {
          rect(a, 1, 0, 3, 1, color); rect(a, 5, 0, 3, 1, color); rect(a, 0, 1, 9, 3, color); rect(a, 1, 4, 7, 1, color); rect(a, 2, 5, 5, 1, color); rect(a, 3, 6, 3, 1, color); rect(a, 4, 7, 1, 1, color);
          rect(a, 1, 1, 2, 2, "#ffffffaa"); rect(a, 6, 3, 2, 2, "#00000038");
        });
      };
      onRoofs(5, (x, y, i) => heart(x, y - 11, i));
      spires.slice(1, 3).forEach(([x, y], i) => heart(x, y - 10, i + 1));
    } else if (event === "april25") { // the carnation is Froge's; the city just carries the banner
      banner(c, "25 ABRIL", (bridge[0] + bridge[1]) / 2, deck + 8, "#d8232a", "#ffffff");
    } else if (event === "may1") { // a sprig of maias by a door here and there
      houses.forEach((h, i) => i % 4 === 1 && solid(c, "maia", h.x + (h.w >> 1) + 2, hz - 7, 5, 5, 2, 1, (a) => {
        rect(a, 1, 0, 3, 5, "#ffd91a"); rect(a, 0, 1, 5, 3, "#ffd91a"); rect(a, 2, 2, 1, 1, "#f07f1e"); rect(a, 1, 1, 1, 1, "#fff6a0"); rect(a, 3, 3, 2, 1, "#c8920a");
      }));
    } else if (event === "easter") {
      roofs(4, 7, (x, y, i) => solid(c, "blossom " + (i % 3), x, y, 5, 5, 2, 1, (a) => {
        const petal = ["#ffb3d1", "#fff6c4", "#bfe8ff"][i % 3];
        rect(a, 1, 0, 3, 5, petal); rect(a, 0, 1, 5, 3, petal); rect(a, 2, 2, 1, 1, "#ff9f4a"); rect(a, 1, 1, 1, 1, "#ffffff"); rect(a, 3, 3, 2, 1, "#00000040");
      }));
      shore(17, (x, y, i) => { // painted eggs
        const color = BRIGHT[i % 6], trim = BRIGHT[(i + 3) % 6];
        rect(c, x - 2, y, 8, 2, "#00000055");
        solid(c, "egg " + (i % 6), x, y, 7, 9, 3, 9, (a) => {
          rect(a, 2, 0, 3, 1, color); rect(a, 1, 1, 5, 2, color); rect(a, 0, 3, 7, 4, color); rect(a, 1, 7, 5, 1, color); rect(a, 2, 8, 3, 1, color);
          rect(a, 0, 4, 7, 1, "#ffffff"); for (let k = 1; k < 7; k += 2) rect(a, k, 5, 1, 1, trim); rect(a, 1, 7, 5, 1, "#00000030");
          rect(a, 5, 2, 2, 5, "#00000040"); rect(a, 3, 7, 3, 2, "#00000040"); rect(a, 1, 2, 2, 2, "#ffffffbb");
        });
      });
    } else flags(); // the national days
  }

  // things floating on the river, drawn over the water
  function water(c, event, { W, H, hz, t }) {
    if (event !== "halloween" && event !== "saints") return;
    for (let i = 0; i < 3; i++) {
      const x = Math.round((rand(i + 60) * W + t / (170 + i * 20)) % (W + 20)) - 10;
      const y = Math.round(hz + 16 + rand(i + 80) * (H - hz - 40) + Math.sin(t / 600 + i) * 1.5);
      rect(c, x - 4, y + 1, 11, 2, "#00000060");
      if (event === "saints") { rect(c, x - 3, y, 8, 1, "#2e7d46"); rect(c, x - 2, y - 1, 6, 1, "#43a35a"); candle(c, x, y - 1, t, i); }
      else pumpkin(c, x, y, true);
      for (let k = 2; k < 8; k += 2) rect(c, x - 1 + Math.round(Math.sin(t / 250 + k + i)), y + 1 + k, 3, 1, `rgba(255,190,80,${.4 - k / 22})`); // glow on the water
    }
  }

  // confetti and petals falling in front of everything
  function front(c, event, { W, H, t }) {
    if (event === "april25") return petals(c, { W, H, t });
    const colors = { birthday: BRIGHT, carnival: BRIGHT, easter: ["#ffb3d1", "#ffffff"] }[event];
    if (!colors) return;
    for (let i = 0, n = event === "carnival" ? 90 : 45; i < n; i++) {
      const y = Math.round((rand(i) * H + t / (22 + rand(i + 1) * 30)) % H);
      const x = Math.round(rand(i + 500) * W + Math.sin(t / 500 + i) * 5);
      rect(c, x + 1, y + 1, 2, 1, "#00000045");
      rect(c, x, y, Math.floor(t / 200 + i) % 2 ? 2 : 1, Math.floor(t / 200 + i) % 2 ? 1 : 2, colors[i % colors.length]);
    }
  }

  // lit from the upper left: h light, t fur, s shade; p/q the inside of the ears, w/v the cream front
  const EARS = "...hpqs..hpqs...";
  const BUNNY = [
    "....ht....ht....", EARS, EARS, EARS, EARS, EARS, EARS, EARS, "...hpqs..hpqs...",
    "...hhtttttts....", "..hhtttttttsss..", ".hhttttttttttss.", ".htkwttttttkwts.", ".htkkttttttkkss.", ".tcctwwppwwtccs.",
    "..ttwwwkkwwvts..", "...twwwwwwwvs...", "..sssvvvvvvsss..", ".hhttwwwwwwtsss.", ".httwwwwwwwwtss.", ".twwtwwwwwvtwvs.",
    ".twvttwwvvttwvs.", "..sssssssssssss.",
  ];
  const FLOPPED = ["....ht..........", "...hpqs.........", "...hpqs.........", "...hpqs..hhhhtt.", "...hpqs..hppppqt", "...hpqs..hssssss", "...hpqs..hs.....", "...hpqs..hs.....", "...hpqs..hs....."]; // one ear folds
  const FUR = { h: "#e8bd8c", t: "#c99060", s: "#94603a", p: "#f8b4c2", q: "#d4758d", k: "#24140f", w: "#fff4e2", v: "#dcc29c", c: "#f2859a" };

  function paintBunny(a, flop) {
    BUNNY.forEach((row, j) => [...(flop && j < FLOPPED.length ? FLOPPED[j] : row)].forEach((ch, i) => FUR[ch] && rect(a, i, j, 1, 1, FUR[ch])));
    a.globalCompositeOperation = "source-atop"; // the plants shade him from below and from the side
    for (const [from, alpha] of [[12, .14], [17, .2], [20, .24]]) rect(a, 0, from, 16, 24 - from, `rgba(6,30,22,${alpha})`);
    rect(a, 11, 0, 5, 24, "rgba(6,20,30,.16)");
    a.globalCompositeOperation = "source-over";
  }

  // behind the reeds: at Easter a bunny peeks out of each bottom corner and ducks again
  function corners(c, event, { W, H, t }) {
    if (event !== "easter") return;
    for (const [side, delay] of [[1, 0], [-1, 2600]]) {
      const x = side > 0 ? Math.round(W * .07) + 4 : W - Math.round(W * .07) - 4;
      const k = ((t + delay) % 7000) / 7000, up = Math.min(1, Math.max(0, Math.min(k * 9, (.85 - k) * 9)));
      const y = H - 23 + Math.round((1 - up) * 18), flop = Math.floor(t / 300) % 11 < 2;
      oval(c, x + 2, H - 3, 12, 3, "#00000080");
      solid(c, `bunny ${flop}`, x, y, 16, BUNNY.length, 8, 0, (a) => paintBunny(a, flop));
      // leaves in front keep him half hidden, each with its own shadow on him
      const blades = [[-12, 13, -1], [-9, 19, -1], [-7, 9, 1], [-5, 12, -1], [-2, 7, 1], [2, 8, -1], [5, 11, 1], [7, 30, 1], [9, 15, 1], [12, 10, -1]];
      for (const [dx, tall, lean] of blades)
        for (let k = 0; k < tall; k++) {
          const bx = x + dx * side + Math.round((k / tall) ** 2 * 3 * lean), by = H - k;
          rect(c, bx + 2, by + 1, 1, 1, "#00000055");
          rect(c, bx, by, 1, 1, k > tall * .65 ? "#3f8655" : "#22573a"); if (k < tall * .7) rect(c, bx + 1, by, 1, 1, "#123524");
        }
    }
  }

  // carnation petals that drift down like snow
  function petals(c, { W, H, t }) {
    for (let i = 0; i < 60; i++) {
      const y = Math.round((rand(i) * H + t / (34 + rand(i + 1) * 40)) % H);
      const x = Math.round(rand(i + 500) * W + Math.sin(t / 700 + i) * 9);
      const red = ["#e0243a", "#ff5468", "#b0162c"][i % 3], turn = Math.floor(t / 320 + i) % 4;
      const shape = turn % 2 ? [[0, 0, 2, 1], [1, 1, 2, 1]] : [[0, 0, 1, 2], [1, 0, 1, 3]];
      for (const [dx, dy, w, h] of shape) rect(c, x + dx + 1, y + dy + 1, w, h, "#00000050");
      for (const [dx, dy, w, h] of shape) rect(c, x + dx, y + dy, w, h, red);
      rect(c, x, y, 1, 1, "#ff9aa6");
    }
  }

  // the next day the pond dresses up for, after the given one
  function next(year, month, day) {
    for (let i = 1; i <= 400; i++) {
      const at = Date.UTC(year, month - 1, day + i), d = new Date(at), before = new Date(at - 86400000);
      const md = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
      if (md === 101) return { at, name: "new year" };
      if (md === 601) return { at, name: "São João" };
      const id = on(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
      if (id && id !== on(before.getUTCFullYear(), before.getUTCMonth() + 1, before.getUTCDate())) return { at, name: LIST[id].short };
    }
    return null;
  }

  return { LIST, on, next, land, water, front, corners, flag };
})();
