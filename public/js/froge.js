// Froge in pixel art, drawn on a 40x40 grid.
function drawFroge(canvas, s) {
  const g = canvas.getContext("2d");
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
  const cast = (x, y, w) => {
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

  if (s.asleep) {
    const up = s.breath ? 0 : 1; // the "z"s bob up and down
    for (const [x, y, w] of [[33, 6 + up, 5], [28, 2 - up, 3]]) {
      rect(x, y, w, 1, "#9fd8ff"); rect(x, y + w - 1, w, 1, "#9fd8ff");
      for (let i = 1; i < w - 1; i++) rect(x + w - 1 - i, y + i, 1, 1, "#9fd8ff");
    }
  }
}
