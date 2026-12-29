// Froge in pixel art, drawn on a 40x40 grid.
function drawFroge(canvas, s) {
  let g = canvas.getContext("2d");
  const N = 40;
  g.clearRect(0, 0, N, N);

  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const oval = (cx, cy, rx, ry, c) => {
    g.fillStyle = c;
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++)
        if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) g.fillRect(x, y, 1, 1);
  };
  const OUT = "#0b2e17", GREEN = "#5fd35f", BELLY = "#d8f7a0";
  const b = s.breath ? 1 : 0; // breathing: the head drops 1 pixel

  // legs stretch in the air and tuck in when sitting
  const legs = s.air
    ? [[9, 33, 2.5, 5], [31, 33, 2.5, 5], [7, 37, 4, 1.8], [33, 37, 4, 1.8]]
    : [[8, 34, 5, 2.5], [32, 34, 5, 2.5]];
  // outlined shape: first a bigger dark version, then the fill
  const parts = [...legs, [20, 27 + b / 2, 13, 9 - b / 2], [13, 16 + b, 5.5, 5.5], [27, 16 + b, 5.5, 5.5]];
  parts.forEach(([x, y, rx, ry]) => oval(x, y, rx + 1, ry + 1, OUT));
  parts.forEach(([x, y, rx, ry]) => oval(x, y, rx, ry, GREEN));

  // volume: a shadow along the lower right edge, a highlight along the upper left
  const inside = (x, y) => parts.some(([cx, cy, rx, ry]) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (!inside(x, y)) continue;
      if (!inside(x + 2, y + 2)) rect(x, y, 1, 1, "#3aa84b");
      else if (!inside(x - 1, y - 2)) rect(x, y, 1, 1, "#93ec80");
    }
  for (const [x, y] of [[9, 28], [10, 29], [31, 27], [19, 13 + b], [21, 14 + b]]) rect(x, y, 1, 1, "#47bb50"); // spots

  // belly: shaded below, lighter on top
  oval(20, 30, 8, 5, "#b7dd7c");
  oval(19.5, 29.4, 7.2, 4.3, BELLY);
  oval(18, 28, 3, 1.6, "#eeffc8");

  // eyes
  const lx = s.lookX || 0, ly = s.lookY || 0;
  for (const x of [13, 27]) {
    if (s.asleep || s.blink) rect(x - 3, 16 + b, 6, 1, OUT);
    else if (s.happy) { rect(x - 3, 16, 2, 1, OUT); rect(x - 1, 15, 2, 1, OUT); rect(x + 1, 16, 2, 1, OUT); }
    else { oval(x, 16 + b, 3.5, 3.5, "#cddbe8"); oval(x - .4, 15.6 + b, 3, 3, "#fff"); rect(x - 1 + lx, 15 + b + ly, 3, 3, OUT); rect(x - 1 + lx, 15 + b + ly, 1, 1, "#fff"); }
  }

  // mouth and cheeks
  if (s.mouthOpen) { rect(17, 22, 6, 4, OUT); rect(18, 24, 4, 2, "#ff6fa0"); }
  else { rect(16, 24, 8, 1, OUT); rect(15, 23, 1, 1, OUT); rect(24, 23, 1, 1, OUT); }
  rect(10, 23, 3, 2, "#ff9ecb"); rect(27, 23, 3, 2, "#ff9ecb");
  rect(10, 24, 3, 1, "#f07fb4"); rect(27, 24, 3, 1, "#f07fb4");

  // a soft shadow cast on Froge's body
  let onLayer = false; // the day's hat and prop are painted apart and get their own shadow and light
  const cast = (x, y, w) => {
    if (onLayer) return;
    for (let i = x; i < x + w; i++) if (inside(i, y)) rect(i, y, 1, 1, "#05210f66");
  };

  if (s.scarf) {
    cast(11, 31, 13);
    // wrapped right around the body: each row is as wide as Froge is there
    for (let y = 27; y <= 30; y++) {
      const xs = [...Array(N).keys()].filter((x) => inside(x, y));
      const left = xs[0], width = xs[xs.length - 1] - left + 1;
      rect(left - 1, y, width + 2, 1, OUT);
      if (y === 30) continue;
      rect(left, y, width, 1, ["#e5484d", "#e5484d", "#b02f3a"][y - 27]);
      if (y === 27) rect(left + 1, y, Math.round(width * .55), 1, "#ff7d81");
      rect(left + width - 4, y, 4, 1, y === 29 ? "#8f222c" : "#b02f3a"); // turns away from the light
    }
    for (const x of [12, 17]) { rect(x, 28, 1, 2, "#c23a44"); rect(x + 1, 27, 1, 1, "#ff7d81"); } // folds
    rect(24, 30, 6, 7, OUT); // the loose end
    rect(25, 30, 4, 6, "#e5484d"); rect(25, 30, 1, 4, "#ff7d81"); rect(28, 30, 1, 6, "#b02f3a");
    rect(25, 30, 4, 1, "#8f222c"); // under the knot
    rect(25, 33, 4, 1, "#ffffff"); rect(28, 33, 1, 1, "#c9c9d6");
    for (const x of [25, 27]) rect(x, 36, 1, 1, "#e5484d"); // fringe
  }

  if (s.music) {
    const y = b;
    rect(11, 7 + y, 18, 4, OUT); rect(8, 9 + y, 5, 5, OUT); rect(27, 9 + y, 5, 5, OUT);
    rect(12, 8 + y, 16, 2, "#c9c9d6"); rect(12, 8 + y, 10, 1, "#ffffff"); rect(12, 9 + y, 16, 1, "#8f8fa3");
    for (const x of [9, 28]) { rect(x, 10 + y, 3, 3, "#c9c9d6"); rect(x + 2, 10 + y, 1, 3, "#8f8fa3"); }
    for (const x of [5, 31]) { // padded cups
      rect(x, 12 + y, 4, 10, OUT); rect(x - 1, 13 + y, 6, 8, OUT);
      rect(x, 13 + y, 4, 8, "#ff5fa2"); rect(x, 13 + y, 1, 7, "#ff9ecb"); rect(x + 1, 13 + y, 2, 1, "#ff9ecb");
      rect(x + 3, 14 + y, 1, 7, "#c2307a"); rect(x + 1, 20 + y, 3, 1, "#c2307a");
      rect(x + 1, 15 + y, 2, 4, "#d94088");
      cast(x, 22 + y, 4);
    }
  }

  if (s.umbrella && !s.hat) {
    rect(36, 9, 1, 20, "#c9c9d6"); rect(37, 9, 1, 20, "#77778c"); // pole
    rect(34, 29, 3, 1, "#77778c"); rect(34, 27, 1, 2, "#77778c"); // handle
    for (let i = 0; i < 6; i++) { // canopy: lit on the left, darker towards the right
      const half = 7 + i * 2, x = 20 - half, side = Math.round(half * .55);
      rect(x - 1, 2 + i, half * 2 + 2, 1, "#2e1a63");
      rect(x, 2 + i, half * 2, 1, "#a78bfa");
      rect(x, 2 + i, side, 1, "#c4b5fd");
      rect(x + half * 2 - side, 2 + i, side, 1, "#8055e0");
      rect(x, 2 + i, 2, 1, "#e4dcff");
      for (const rib of [-.5, 0, .5]) rect(20 + Math.round(half * rib), 2 + i, 1, 1, "#6d43c9");
    }
    rect(13, 1, 14, 1, "#2e1a63"); rect(20, 0, 1, 2, "#c9c9d6");
    for (let x = 3; x < 37; x += 6) { rect(x, 8, 5, 1, "#6d43c9"); rect(x + 1, 9, 3, 1, "#2e1a63"); } // scalloped edge
    rect(33, 8, 4, 1, "#c9c9d6");
  }

  if (s.hammer) { // São João toy hammer
    rect(2, 25, 4, 11, OUT);
    rect(3, 25, 2, 10, "#ffd35c"); rect(3, 25, 1, 10, "#fff0a8"); rect(4, 25, 1, 10, "#c8922a");
    rect(0, 19, 9, 7, OUT);
    rect(0, 20, 9, 5, "#ff5d73"); rect(2, 20, 5, 1, "#ffa3b0"); rect(2, 24, 5, 1, "#c2334c");
    for (const x of [0, 7]) { rect(x, 20, 2, 5, "#6be0ff"); rect(x, 20, 2, 1, "#d6f6ff"); rect(x, 24, 2, 1, "#2f9fc4"); }
    for (const x of [3, 5]) rect(x, 21, 1, 3, "#d9405a"); // bellows
  }

  // the hats follow the head, and cast a soft shadow on it

  if (s.hat === "crown") {
    const points = [[14, 5], [19, 3], [24, 5]], y = b;
    rect(13, 7 + y, 14, 6, OUT);
    for (const [x, top] of points) rect(x - 1, top - 1 + y, 4, 9 - top, OUT);
    rect(14, 8 + y, 12, 4, "#ffd35c");
    for (const [x, top] of points) {
      rect(x, top + y, 2, 8 - top, "#ffd35c");
      rect(x, top + y, 1, 8 - top, "#fff0a8"); rect(x + 1, top + 1 + y, 1, 7 - top, "#e0a52e");
    }
    rect(14, 8 + y, 1, 4, "#fff0a8"); rect(15, 8 + y, 3, 1, "#fff0a8");
    rect(23, 8 + y, 3, 4, "#e0a52e"); rect(25, 8 + y, 1, 4, "#a86f1c");
    rect(14, 11 + y, 12, 1, "#a86f1c");
    rect(19, 9 + y, 2, 2, "#e5484d"); rect(19, 9 + y, 1, 1, "#ffb3b8");
    for (const x of [16, 23]) { rect(x, 9 + y, 1, 2, "#4cc3f0"); rect(x, 9 + y, 1, 1, "#d6f6ff"); }
    cast(14, 13 + y, 12);
  }

  const main = g, layer = Object.assign(document.createElement("canvas"), { width: N, height: N });
  g = layer.getContext("2d");
  onLayer = true;

  if (s.hat === "santa") {
    const y = b;
    rect(11, 4 + y, 18, 8, OUT); rect(10, 10 + y, 20, 5, OUT); rect(27, 6 + y, 8, 8, OUT);
    rect(16, 3 + y, 9, 2, "#e5484d"); rect(13, 5 + y, 15, 6, "#e5484d"); rect(13, 6 + y, 3, 5, "#ff7d81"); rect(23, 5 + y, 5, 6, "#b02f3a");
    rect(28, 7 + y, 3, 3, "#e5484d"); rect(30, 9 + y, 3, 3, "#b02f3a"); // the drooping tip
    rect(31, 11 + y, 3, 3, "#ffffff"); rect(33, 12 + y, 1, 2, "#c9c9d6");
    rect(11, 11 + y, 18, 3, "#ffffff"); rect(11, 13 + y, 18, 1, "#c9c9d6"); rect(24, 11 + y, 5, 3, "#dfe3ee");
    cast(11, 14 + y, 18); cast(12, 15 + y, 16);
  }

  if (s.hat === "party") {
    const y = b;
    for (let i = 0; i < 11; i++) {
      const w = 2 + Math.floor(i * .9), x = 20 - (w >> 1);
      rect(x - 1, i + y, w + 2, 2, OUT);
    }
    for (let i = 0; i < 11; i++) { // stripes go on after the whole outline
      const w = 2 + Math.floor(i * .9), x = 20 - (w >> 1);
      rect(x, 1 + i + y, w, 1, i % 4 < 2 ? "#6be0ff" : "#ff5fa2");
      rect(x, 1 + i + y, 1, 1, "#ffffffaa"); rect(x + w - Math.ceil(w * .35), 1 + i + y, Math.ceil(w * .35), 1, "#00000040");
    }
    rect(18, y, 4, 2, OUT); rect(19, y, 2, 2, "#ffd35c"); rect(19, y, 1, 1, "#fffbe0"); // pompom
    rect(14, 12 + y, 12, 1, "#ffd35c"); rect(22, 12 + y, 4, 1, "#c8922a");
    cast(14, 13 + y, 12); cast(15, 14 + y, 10);
  }

  if (s.hat === "witch") {
    const y = b;
    for (let i = 0; i < 9; i++) {
      const w = 2 + i, x = 19 - (w >> 1) + (i < 3 ? 3 - i : 0); // the tip bends over
      rect(x - 1, i + y, w + 2, 3, OUT);
    }
    for (let i = 0; i < 9; i++) {
      const w = 2 + i, x = 19 - (w >> 1) + (i < 3 ? 3 - i : 0);
      rect(x, 1 + i + y, w, 1, "#2c2440"); rect(x, 1 + i + y, 1, 1, "#6a5a92");
    }
    rect(7, 10 + y, 26, 4, OUT); rect(14, 9 + y, 12, 2, "#f07f1e"); rect(14, 9 + y, 4, 1, "#ffb04a"); rect(18, 9 + y, 3, 2, "#ffd35c"); rect(19, 9 + y, 1, 2, "#8a5a10");
    rect(8, 11 + y, 24, 2, "#2c2440"); rect(8, 11 + y, 9, 1, "#6a5a92"); rect(8, 12 + y, 24, 1, "#17122a");
    cast(9, 14 + y, 22); cast(12, 15 + y, 16);
  }

  if (s.hat === "jester") {
    const y = b;
    rect(11, 8 + y, 18, 6, OUT);
    for (const [x, top, color, dark] of [[9, 7, "#ff5d73", "#b02f3a"], [18, 2, "#ffd35c", "#c8922a"], [27, 7, "#6be0ff", "#2f9fc4"]]) {
      rect(x, top - 1 + y, 6, 13 - top, OUT); rect(x + 1, top + y, 4, 11 - top, color); rect(x + 4, top + y, 1, 11 - top, dark); rect(x + 1, top + y, 1, 2, "#ffffffaa");
      rect(x + 1, top - 2 + y, 3, 3, OUT); rect(x + 2, top - 2 + y, 2, 2, "#ffe08a"); // bell
    }
    for (let x = 12; x < 28; x++) rect(x, 10 + y, 1, 3, ["#8dff8a", "#d99bff"][(x >> 2) % 2]);
    rect(12, 12 + y, 16, 1, "#00000045");
    cast(12, 14 + y, 16);
  }

  if (s.hat === "bunny") {
    const y = b;
    for (const x of [11, 24]) {
      rect(x, y, 6, 13, OUT); rect(x + 1, 1 + y, 4, 11, "#f4f6fb"); rect(x + 2, 3 + y, 2, 7, "#ffb3d1"); rect(x + 4, 2 + y, 1, 10, "#c3c9da"); rect(x + 1, 1 + y, 1, 4, "#ffffff");
    }
    rect(12, 11 + y, 16, 2, "#ffffff"); rect(12, 12 + y, 16, 1, "#c3c9da");
    cast(12, 13 + y, 16);
  }

  if (s.hat === "flowers") { // a crown of maias
    const y = b;
    rect(11, 11 + y, 18, 2, "#2f7a3a"); rect(11, 12 + y, 18, 1, "#1f5a2a");
    for (const [x, dy] of [[11, 1], [15, 0], [19, -1], [23, 0], [27, 1]]) {
      rect(x - 1, 9 + dy + y, 4, 3, "#ffd91a"); rect(x, 8 + dy + y, 2, 5, "#ffd91a"); rect(x, 10 + dy + y, 2, 1, "#f07f1e"); rect(x - 1, 9 + dy + y, 1, 1, "#fff6a0"); rect(x + 2, 11 + dy + y, 1, 1, "#c8920a");
    }
    cast(11, 13 + y, 18);
  }

  if (s.prop === "blower") { // party blower, rolled up or blown out
    const y = b, len = s.blow ? 13 : 4;
    rect(19, 23 + y, 3, 3, OUT); rect(20, 24 + y, 2, 2, "#ffd35c");
    rect(21, 24 + y, len + 1, 4, OUT);
    for (let i = 0; i < len; i++) rect(22 + i, 25 + y, 1, 2, i % 4 < 2 ? "#ff5fa2" : "#6be0ff");
    rect(22, 25 + y, len, 1, "#ffffff66");
    if (s.blow) { rect(34, 22 + y, 4, 4, OUT); rect(35, 23 + y, 2, 2, "#ff5fa2"); for (const [x, dy] of [[38, 21], [39, 26], [37, 29]]) rect(x, dy + y, 1, 1, "#ffd35c"); }
    cast(21, 28 + y, len);
  }

  const side = s.hammer ? 31 : 2; // whatever he holds goes on the free side
  if (s.prop === "carnation") {
    rect(side + 2, 24, 3, 12, OUT); rect(side + 3, 24, 1, 11, "#2f7a3a"); rect(side + 4, 30, 2, 1, "#4f9a5c");
    rect(side, 18, 7, 7, OUT); rect(side + 1, 19, 5, 5, "#e0243a"); rect(side + 1, 19, 2, 1, "#ff6b7a"); rect(side + 4, 22, 2, 2, "#8f1222"); rect(side + 3, 20, 1, 2, "#8f1222");
    cast(side, 36, 7);
  }
  if (s.prop === "flag") {
    const x = s.hammer ? 29 : 1;
    rect(x, 16, 3, 20, OUT); rect(x + 1, 17, 1, 18, "#c9c9d6");
    rect(x + 1, 15, 10, 9, OUT); rect(x + 2, 16, 3, 7, "#1f7a3a"); rect(x + 5, 16, 5, 7, "#d8232a"); rect(x + 4, 18, 3, 3, "#ffd35c"); rect(x + 5, 19, 1, 1, "#ffffff");
    rect(x + 8, 16, 2, 7, "#00000040"); rect(x + 2, 16, 8, 1, "#ffffff44");
    cast(x, 36, 8);
  }
  if (s.prop === "candle") {
    rect(side + 1, 25, 5, 11, OUT); rect(side + 2, 26, 3, 9, "#f4ead2"); rect(side + 4, 26, 1, 9, "#c3b58f");
    rect(side + 2, 19, 3, 7, OUT); rect(side + 3, 21, 1, 4, "#ffb02e"); rect(side + 3, 23, 1, 2, "#fff6c4");
    rect(side, 20, 7, 5, "#ffb02e26");
    cast(side, 36, 7);
  }

  g = main;
  onLayer = false;
  wear(g, layer);

  if (s.hat === "captain") { // the prize for filling the pond album
    const y = b;
    rect(12, 3 + y, 16, 7, OUT); rect(11, 9 + y, 18, 5, OUT);
    rect(13, 4 + y, 14, 5, "#f4f6fb"); rect(13, 4 + y, 6, 1, "#ffffff"); rect(23, 5 + y, 4, 4, "#c3c9da"); // white top
    rect(12, 9 + y, 16, 2, "#26365c"); rect(12, 9 + y, 6, 1, "#4a619a"); rect(24, 9 + y, 4, 2, "#172340"); // navy band
    rect(19, 6 + y, 2, 4, "#ffd35c"); rect(18, 7 + y, 4, 1, "#ffd35c"); rect(18, 9 + y, 1, 1, "#ffd35c"); rect(21, 9 + y, 1, 1, "#ffd35c"); // anchor
    rect(12, 11 + y, 16, 2, "#14141c"); rect(13, 11 + y, 6, 1, "#4a4a5e"); // visor
    cast(12, 14 + y, 16); cast(14, 15 + y, 12);
  }

  if (s.hat === "wizard") {
    const y = b;
    const row = (i) => [19 - Math.floor(i / 2), 2 + Math.floor(i / 2) * 2];
    for (let i = 0; i < 10; i++) { const [x, w] = row(i); rect(x - 1, i + y, w + 2, 3, OUT); }
    rect(11, 10 + y, 18, 4, OUT);
    for (let i = 0; i < 10; i++) { // cone, lit from the left
      const [x, w] = row(i), side = Math.ceil(w * .4);
      rect(x, 1 + i + y, w, 1, "#6d4fd0");
      rect(x + w - side, 1 + i + y, side, 1, "#4c359e");
      rect(x, 1 + i + y, 1, 1, "#a58bf5");
    }
    rect(15, 9 + y, 10, 2, "#ffd35c"); rect(15, 9 + y, 4, 1, "#fff0a8"); rect(22, 9 + y, 3, 2, "#c8922a");
    rect(19, 4 + y, 1, 3, "#ffe08a"); rect(18, 5 + y, 3, 1, "#ffe08a"); rect(19, 5 + y, 1, 1, "#fffbe0"); // star
    rect(12, 11 + y, 16, 1, "#6d4fd0"); rect(12, 11 + y, 6, 1, "#a58bf5"); rect(23, 11 + y, 5, 1, "#4c359e");
    rect(12, 12 + y, 16, 1, "#32226e"); // underside of the brim
    cast(12, 14 + y, 16); cast(14, 15 + y, 12);
  }

  if (s.hat === "shades") {
    for (const x of [8, 21]) {
      cast(x + 1, 19 + b, 9);
      rect(x, 14 + b, 11, 4, "#0c0c12"); rect(x + 1, 18 + b, 9, 1, "#0c0c12"); // rounded frame
      rect(x + 1, 15 + b, 9, 2, "#1d1d33"); rect(x + 2, 17 + b, 7, 1, "#4b3a78"); // tinted lens
      rect(x, 14 + b, 11, 1, "#45455c"); // lit top edge
      rect(x + 4, 15 + b, 2, 1, "#ffffff"); rect(x + 3, 16 + b, 2, 1, "#ffffffaa"); rect(x + 2, 17 + b, 1, 1, "#ffffff66");
    }
    rect(19, 15 + b, 2, 1, "#45455c");
  }

  if (s.girl) dressAsSweetheart(g, s, b);

  if (s.asleep) {
    const up = s.breath ? 0 : 1; // the "z"s bob up and down
    for (const [x, y, w] of [[33, 6 + up, 5], [28, 2 - up, 3]]) {
      rect(x, y, w, 1, "#9fd8ff"); rect(x, y + w - 1, w, 1, "#9fd8ff");
      for (let i = 1; i < w - 1; i++) rect(x + w - 1 - i, y + i, 1, 1, "#9fd8ff");
    }
  }
}

// Puts a hat or something held onto Froge: first the shadow it throws on him, then the thing
// itself, lit from the left and darker to the right.
function wear(g, layer) {
  const { width: w, height: h } = layer;
  const shadow = Object.assign(document.createElement("canvas"), { width: w, height: h }), a = shadow.getContext("2d");
  a.drawImage(layer, 1, 2);
  a.globalCompositeOperation = "source-in";
  a.fillStyle = "#031a0a";
  a.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "source-atop"; // only where Froge is
  g.globalAlpha = .45;
  g.drawImage(shadow, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";

  const l = layer.getContext("2d"), pixels = l.getImageData(0, 0, w, h).data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && pixels[(y * w + x) * 4 + 3] > 0;
  const bright = (x, y) => pixels[(y * w + x) * 4] + pixels[(y * w + x) * 4 + 1] + pixels[(y * w + x) * 4 + 2] > 110; // not the outline
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!solid(x, y) || !bright(x, y)) continue;
      const at = (dx, dy) => solid(x + dx, y + dy) && bright(x + dx, y + dy);
      const tone = !at(1, 0) || !at(0, 1) ? "#12062066" : !at(2, 0) ? "#12062033" : !at(-1, 0) || !at(0, -1) ? "#ffffff55" : null;
      if (tone) { l.fillStyle = tone; l.fillRect(x, y, 1, 1); }
    }
  g.drawImage(layer, 0, 0);
}

// Froge's sweetheart for Valentine's Day: the same frog in pink, with lashes and a bow.
function dressAsSweetheart(g, s, b) {
  const pink = {
    "0b2e17": "#571238", "5fd35f": "#ff8fc6", "3aa84b": "#d65c9c", "93ec80": "#ffc0e0", "47bb50": "#ea74b2",
    "b7dd7c": "#efc0d8", "d8f7a0": "#ffe0ef", "eeffc8": "#fff4fa", "ff9ecb": "#f0528a", "f07fb4": "#cf3a72",
  };
  const image = g.getImageData(0, 0, 40, 40), d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const to = pink[[d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, "0")).join("")];
    if (to) [d[i], d[i + 1], d[i + 2]] = [1, 3, 5].map((k) => parseInt(to.slice(k, k + 2), 16));
  }
  g.putImageData(image, 0, 0);
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  if (!s.blink) for (const [x, dir] of [[9, -1], [30, 1]]) { rect(x, 13 + b, 2, 1, "#571238"); rect(x + dir, 12 + b, 1, 1, "#571238"); } // lashes
  // the bow: two pinched loops and a knot, o outline, h light, r red, s shade
  const bow = [".ooo.....ooo.", "ohhro...orrso", "ohrrrooorrrso", "orrsrohorsrso", "orrrrooorrrso", "orsso...osssо", ".ooo.....ooo."];
  const tone = { o: "#571238", h: "#ff8d98", r: "#e5484d", s: "#a8283a" };
  bow.forEach((row, y) => [...row].forEach((ch, x) => rect(24 + x, 6 + b + y, 1, 1, tone[ch] || (ch === "." ? "transparent" : tone.o))));
}
