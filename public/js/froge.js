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

  if (s.scarf) { rect(10, 26, 20, 3, "#e5484d"); rect(25, 29, 4, 6, "#e5484d"); rect(25, 33, 4, 1, "#fff"); }

  if (s.music) {
    rect(12, 8 + b, 16, 2, "#c9c9d6"); rect(9, 10 + b, 3, 3, "#c9c9d6"); rect(28, 10 + b, 3, 3, "#c9c9d6");
    rect(5, 13 + b, 4, 8, "#ff5fa2"); rect(31, 13 + b, 4, 8, "#ff5fa2");
  }

  if (s.umbrella && !s.hat) {
    rect(36, 9, 1, 20, "#c9c9d6");
    for (let i = 0; i < 6; i++) rect(20 - (7 + i * 2), 2 + i, (7 + i * 2) * 2, 1, i === 5 ? "#8b5cf6" : "#a78bfa");
    rect(20, 1, 1, 1, "#c9c9d6"); rect(33, 8, 4, 1, "#c9c9d6");
  }

  if (s.hammer) { // São João toy hammer
    rect(3, 25, 2, 10, "#ffd35c");
    rect(0, 20, 9, 5, "#ff5d73"); rect(0, 20, 2, 5, "#6be0ff"); rect(7, 20, 2, 5, "#6be0ff");
  }

  if (s.hat === "crown") {
    rect(15, 8, 10, 3, "#ffd35c");
    rect(15, 5, 2, 3, "#ffd35c"); rect(19, 4, 2, 4, "#ffd35c"); rect(23, 5, 2, 3, "#ffd35c");
    rect(19, 9, 2, 1, "#e5484d");
  }
  if (s.hat === "wizard") {
    for (let i = 0; i < 10; i++) rect(19 - Math.floor(i / 2), 1 + i, 2 + Math.floor(i / 2) * 2, 1, "#6d4fd0");
    rect(12, 11, 16, 2, "#4c359e"); rect(19, 5, 2, 2, "#ffe08a");
  }
  if (s.hat === "shades") {
    rect(8, 14 + b, 11, 5, "#111"); rect(21, 14 + b, 11, 5, "#111"); rect(19, 15 + b, 2, 1, "#111");
    rect(10, 15 + b, 3, 1, "#fff"); rect(23, 15 + b, 3, 1, "#fff");
  }

  if (s.asleep) {
    const up = s.breath ? 0 : 1; // the "z"s bob up and down
    for (const [x, y, w] of [[33, 6 + up, 5], [28, 2 - up, 3]]) {
      rect(x, y, w, 1, "#9fd8ff"); rect(x, y + w - 1, w, 1, "#9fd8ff");
      for (let i = 1; i < w - 1; i++) rect(x + w - 1 - i, y + i, 1, 1, "#9fd8ff");
    }
  }
}
