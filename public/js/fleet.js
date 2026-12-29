// Portuguese boats that take turns sailing past. All face right, `y` is just above the water.
// Light comes from the upper left: highlights on top and left, shadows below and right.
const Fleet = (() => {
  const rect = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const over = (from, to) => Math.max(0, (to - from) / (1 - from)); // 0 until `from`, then up to 1

  // a curved hull, column by column: `top` and `bottom` give its outline, `paint` each pixel's colour
  function hull(c, x, y, len, top, bottom, paint) {
    for (let dx = -len; dx <= len; dx++) {
      const u = dx / len, a = Math.round(y + top(u)), b = Math.round(y + bottom(u));
      for (let r = a; r <= b; r++) rect(c, x + dx, r, 1, 1, paint(r - a, b - r, u));
      if (u > .7) rect(c, x + dx, a + 1, 1, Math.max(0, b - a), "#00000030"); // the far end turns from the light
    }
  }

  // Douro: the port wine boat
  function rabelo(c, x, y, dark) {
    rect(c, x - 14, y, 30, 1, "#8d5f3a"); rect(c, x - 14, y + 1, 30, 1, "#5a3821"); rect(c, x - 14, y + 2, 30, 1, "#3b2415");
    rect(c, x - 11, y + 3, 24, 1, "#24150b");
    for (let i = -10; i < 14; i += 6) rect(c, x + i, y + 1, 1, 2, "#24150b");
    rect(c, x - 16, y - 3, 3, 4, "#4a2e1a"); rect(c, x - 16, y - 3, 1, 4, "#8d5f3a");
    rect(c, x + 15, y - 5, 2, 6, "#3b2415"); rect(c, x + 15, y - 5, 1, 6, "#7a4f2c");
    for (const d of [-9, -3, 7]) { // barrels
      rect(c, x + d, y - 3, 5, 3, "#8d5f3a"); rect(c, x + d, y - 3, 2, 3, "#b07c4e"); rect(c, x + d + 4, y - 3, 1, 3, "#5a3821");
      rect(c, x + d + 1, y - 3, 1, 3, "#3b2415"); rect(c, x + d, y - 3, 5, 1, "#ffffff22");
    }
    rect(c, x + 2, y - 22, 1, 22, "#2a1c10"); rect(c, x - 6, y - 20, 17, 1, "#5a3821");
    rect(c, x - 5, y - 19, 15, 11, dark ? "#b9a98c" : "#f4ead2");
    rect(c, x - 5, y - 19, 3, 11, "#ffffff30"); rect(c, x + 6, y - 19, 4, 11, "#3b241530");
    rect(c, x + 8, y - 19, 2, 11, "#3b241530"); rect(c, x - 5, y - 9, 15, 1, "#3b241545");
    rect(c, x - 5, y - 14, 15, 2, "#c2455a"); rect(c, x + 6, y - 14, 4, 2, "#8f2f42");
    rect(c, x + 3, y - 23, 4, 2, "#c2455a");
  }

  // Ria de Aveiro: tall painted prow, collecting seaweed
  function moliceiro(c, x, y, dark) {
    const paint = (d, up, u) => {
      if (u > .62 || u < -.7) return d === 0 ? "#f4ead2" : ["#d8434f", "#ffd35c", "#2f7fc4"][Math.floor((d - 1) / 2) % 3];
      return d === 0 ? "#f4ead2" : d === 1 ? "#d8434f" : up === 0 ? "#140d09" : "#2b1d14";
    };
    hull(c, x, y, 21, (u) => -1 - over(.45, u) ** 2 * 15 - over(.6, -u) ** 2 * 7, (u) => 3 - over(.45, u) ** 2 * 11 - over(.55, -u) ** 2 * 6, paint);
    rect(c, x + 20, y - 18, 1, 3, "#2b1d14");
    for (const [d, w] of [[-10, 9], [4, 7]]) { // heaps of moliço
      rect(c, x + d, y - 3, w, 2, "#3f7a3a"); rect(c, x + d + 1, y - 4, w - 3, 1, "#5fa04c"); rect(c, x + d + w - 2, y - 3, 2, 2, "#2c5a2a");
    }
    rect(c, x - 2, y - 24, 1, 23, "#2a1c10");
    for (let r = 0; r < 13; r++) rect(c, x - 9 + Math.round(r / 5), y - 21 + r, 7, 1, dark ? "#b9a98c" : "#f4ead2");
    rect(c, x - 9, y - 21, 2, 9, "#ffffff40"); rect(c, x - 3, y - 21, 3, 13, "#3b241530"); rect(c, x - 9, y - 21, 9, 1, "#5a3821");
  }

  // the fishing boat of any Portuguese harbour
  function traineira(c, x, y, dark) {
    hull(c, x, y, 18, (u) => -3 - over(.35, u) ** 2 * 4, (u) => 3 - over(.65, Math.abs(u)) ** 2 * 4,
      (d, up) => (d === 0 ? "#f4ead2" : up < 2 ? (up ? "#c2455a" : "#7d2233") : d === 1 ? "#3f9ad4" : "#1f6fa8"));
    rect(c, x - 13, y - 11, 11, 8, "#e9e4d6"); rect(c, x - 13, y - 11, 2, 8, "#ffffff"); rect(c, x - 5, y - 11, 3, 8, "#b8b2a4");
    rect(c, x - 14, y - 13, 13, 2, "#c2455a"); rect(c, x - 14, y - 13, 13, 1, "#f07a8c");
    for (const d of [-11, -7]) { rect(c, x + d, y - 9, 3, 3, dark ? "#ffd36b" : "#2b4a66"); rect(c, x + d, y - 9, 3, 1, dark ? "#fff3b0" : "#5a86a8"); }
    rect(c, x + 4, y - 20, 1, 17, "#5a3821"); rect(c, x + 4, y - 20, 8, 1, "#5a3821");
    for (let i = 0; i < 12; i++) rect(c, x + 5 + i, y - 19 + i, 1, 1, "#3b241590");
    rect(c, x + 7, y - 5, 7, 2, "#e8862f"); rect(c, x + 8, y - 6, 4, 1, "#ffb257"); // the net
    for (const d of [8, 11]) rect(c, x + d, y - 5, 1, 1, "#8a4a14");
    rect(c, x + 3, y - 22, 3, 2, dark ? "#8dff8a" : "#2f9a4a");
  }

  // the ship of the Descobertas, with the cross of the Order of Christ
  function caravela(c, x, y, dark) {
    hull(c, x, y, 18, (u) => -3 - over(.35, -u) * 7 - over(.65, u) * 4, (u) => 3 - over(.55, Math.abs(u)) ** 2 * 5,
      (d, up) => (d === 0 ? "#b07c4e" : up === 0 ? "#24150b" : d % 3 === 0 ? "#4a2e1a" : "#7a4f2c"));
    for (const d of [-14, -10]) rect(c, x + d, y - 6, 2, 2, "#ffd35c");
    const sail = (mx, high, cross) => {
      rect(c, x + mx, y - high - 3, 1, high, "#2a1c10");
      for (let r = 0; r <= high - 9; r++) {
        const k = r / (high - 9), a = x + mx + 4 - Math.round(12 * k), b = x + mx + 5 + Math.round(3 * Math.sin(k * 2.4));
        rect(c, a, y - high + r, b - a, 1, dark ? "#b9a98c" : "#f4ead2");
        rect(c, a, y - high + r, 2, 1, "#ffffff45"); rect(c, b - 3, y - high + r, 3, 1, "#3b241530");
        rect(c, a - 1, y - high + r, 1, 1, "#5a3821"); // the slanting yard
      }
      if (!cross) return;
      const cx = x + mx, cy = y - high + 11;
      rect(c, cx - 1, cy - 3, 3, 8, "#c2334c"); rect(c, cx - 3, cy, 7, 2, "#c2334c");
      rect(c, cx - 2, cy - 4, 5, 1, "#c2334c"); rect(c, cx - 4, cy - 1, 1, 4, "#c2334c"); rect(c, cx + 4, cy - 1, 1, 4, "#c2334c");
      rect(c, cx, cy - 2, 1, 5, "#ffffff"); rect(c, cx - 2, cy, 5, 1, "#ffffff");
    };
    sail(-8, 23, false);
    sail(5, 29, true);
    rect(c, x + 6, y - 32, 5, 2, "#c2455a");
  }

  // Arte xávega: the half-moon boat that leaves from the beaches
  function xavega(c, x, y) {
    const rise = (u) => Math.abs(u) ** 3;
    for (const d of [-6, 4]) { // rowers and oars
      rect(c, x + d, y - 7, 3, 3, "#e0a070"); rect(c, x + d, y - 8, 3, 1, "#2a1c10"); rect(c, x + d - 1, y - 4, 5, 3, d < 0 ? "#c2455a" : "#2f7fc4");
    }
    hull(c, x, y, 20, (u) => -2 - rise(u) * 14, (u) => 3 - u ** 4 * 13,
      (d, up) => (d === 0 ? "#f4ead2" : d < 3 ? "#2f7fc4" : up === 0 ? "#1c120a" : d === 3 ? "#f4ead2" : "#c2455a"));
    for (const d of [-21, 20]) rect(c, x + d, y - 19, 1, 4, "#2a1c10");
    rect(c, x + 12, y - 3, 3, 3, "#f4ead2"); rect(c, x + 13, y - 2, 1, 1, "#1c120a"); // the painted eye
    for (const d of [-9, 1]) for (let i = 0; i < 9; i++) rect(c, x + d - i, y - 3 + i, 1, 1, "#8d5f3a");
  }

  // each boat is painted apart, shaded as a whole and given a dark outline
  const art = document.createElement("canvas"), edge = document.createElement("canvas");
  art.width = edge.width = 80; art.height = edge.height = 60;
  const a = art.getContext("2d"), e = edge.getContext("2d");
  const OX = 40, OY = 46; // where the boat's own (x, y) sits on those canvases

  function shaded(c, x, y, dark, boat) {
    a.clearRect(0, 0, 80, 60);
    boat(a, OX, OY, dark);
    a.globalCompositeOperation = "source-atop";
    rect(a, OX - 24, 0, 13, 60, "#ffffff14"); // the near end catches the light
    rect(a, OX + 6, 0, 30, 60, "#1a0c2c24"); rect(a, OX + 13, 0, 30, 60, "#1a0c2c22"); // the far end turns away
    rect(a, 0, OY, 80, 14, "#00000030"); rect(a, 0, OY + 2, 80, 12, "#00000038"); // dark along the water
    if (dark) rect(a, 0, 0, 80, 60, "#0b0c3040");
    a.globalCompositeOperation = "source-over";
    e.clearRect(0, 0, 80, 60);
    e.drawImage(art, 0, 0);
    e.globalCompositeOperation = "source-in";
    rect(e, 0, 0, 80, 60, "#140c14b0");
    e.globalCompositeOperation = "source-over";
    const left = Math.round(x) - OX, top = Math.round(y) - OY;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(edge, left + dx, top + dy);
    c.drawImage(art, left, top);
  }

  // foam left behind, a little wave at the bow, and whatever each boat does while it goes
  function wake(c, name, t, x, y) {
    const tick = Math.floor(t / 130);
    for (let i = 0; i < 48; i++) {
      const fade = 1 - i / 48, sx = x - 17 - i;
      if ((i + tick) % 5 < 3) rect(c, sx, y + 4 + Math.round(i * .14 + Math.sin(i / 3 - t / 220)), 2, 1, `rgba(225,245,255,${.75 * fade})`);
      if ((i + tick + 2) % 7 < 3) rect(c, sx, y + 3 - Math.round(i * .04), 2, 1, `rgba(225,245,255,${.45 * fade})`);
      if ((i * 3 + tick) % 11 === 0) rect(c, sx, y + 6 + (i % 3) + Math.round(i * .1), 1, 1, `rgba(255,255,255,${.6 * fade})`);
    }
    for (let i = 0; i < 5; i++) rect(c, x + 18 + i, y + 4 + Math.round(i * .7), 2, 1, `rgba(235,250,255,${.8 - i * .14})`);
    if (name === "xavega") // the oars dip and leave rings
      for (const d of [-18, -8]) {
        const k = ((t + 2800 + d * 40) % 1400) / 1400;
        c.strokeStyle = `rgba(215,240,255,${.7 * (1 - k)})`;
        c.beginPath(); c.ellipse(x + d, y + 6, 1 + k * 7, .5 + k * 2, 0, 0, Math.PI * 2); c.stroke();
      }
    if (name === "traineira") // engine smoke
      for (let i = 0; i < 5; i++) {
        const k = ((t / 1800) + i / 5) % 1, r = 1 + Math.round(k * 2);
        rect(c, x - 9 - k * 22, y - 15 - k * 9, r, r, `rgba(205,210,225,${.6 * (1 - k)})`);
      }
  }

  const BOATS = { rabelo, moliceiro, traineira, caravela, xavega };
  return { names: Object.keys(BOATS), paint: (name, c, x, y, dark) => shaded(c, x, y, dark, BOATS[name]), wake };
})();
