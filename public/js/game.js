// Mini-game: catch as many fireflies as you can in 30 seconds.
(() => {
  const DURATION = 30000, BEST_KEY = "pond-firefly-best";
  const layer = $("#game"), field = $("#game-field"), end = $("#game-end");
  let running = false, score = 0, started = 0, nextSpawn = 0, previous = 0, flies = [];

  const readBest = () => { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } };
  const saveBest = (n) => { try { localStorage.setItem(BEST_KEY, n); } catch { /* private mode */ } };

  function clear() {
    field.replaceChildren();
    flies = [];
  }

  function start() {
    location.hash = "";
    clear();
    score = 0;
    started = previous = performance.now();
    nextSpawn = started;
    running = true;
    layer.hidden = false;
    end.hidden = true;
    $("#game-score").textContent = 0;
    requestAnimationFrame(frame);
  }

  function quit() {
    running = false;
    clear();
    layer.hidden = true;
  }

  function finish() {
    running = false;
    clear();
    $("#game-time").textContent = 0;
    const best = readBest();
    if (score > best) saveBest(score);
    $("#game-result").textContent = `you caught ${score} point${score === 1 ? "" : "s"} of light!`;
    $("#game-best").textContent = score > best ? "new record!" : `your record: ${best}`;
    end.hidden = false;
    say(score > best ? "a new record. nom nom." : "froge is impressed. a little.", 4000);
  }

  function spawn(now) {
    const golden = Math.random() < .1;
    const node = Object.assign(document.createElement("button"), { type: "button", className: golden ? "fly golden" : "fly" });
    node.setAttribute("aria-label", golden ? "golden firefly" : "firefly");
    const speed = golden ? 150 : 60;
    const fly = {
      node, golden, born: now, life: golden ? 1600 : 2800,
      x: field.clientWidth * (.08 + .84 * Math.random()), y: field.clientHeight * (.2 + .68 * Math.random()),
      vx: (Math.random() - .5) * speed * 2, vy: (Math.random() - .5) * speed,
    };
    node.addEventListener("pointerdown", () => catchIt(fly));
    node.addEventListener("click", (e) => { if (e.detail === 0) catchIt(fly); }); // keyboard
    field.append(node);
    flies.push(fly);
  }

  function catchIt(fly) {
    if (!running || !flies.includes(fly)) return;
    const points = fly.golden ? 5 : 1;
    score += points;
    $("#game-score").textContent = score;
    flies = flies.filter((f) => f !== fly);
    fly.node.className = "fly-points";
    fly.node.textContent = "+" + points;
    fly.node.addEventListener("animationend", () => fly.node.remove());
  }

  function frame(now) {
    if (!running) return;
    const left = DURATION - (now - started);
    if (left <= 0) return finish();
    $("#game-time").textContent = Math.ceil(left / 1000);
    const dt = Math.min(50, now - previous) / 1000;
    previous = now;
    if (now >= nextSpawn) { spawn(now); nextSpawn = now + 450 + Math.random() * 250; }
    flies = flies.filter((f) => {
      const age = (now - f.born) / f.life;
      if (age >= 1) { f.node.remove(); return false; }
      f.x += (f.vx + Math.sin(now / 220 + f.born) * 40) * dt;
      f.y += (f.vy + Math.cos(now / 260 + f.born) * 40) * dt;
      f.node.style.transform = `translate(${f.x}px, ${f.y}px)`;
      f.node.style.opacity = Math.min(1, age * 6, (1 - age) * 3);
      return true;
    });
    requestAnimationFrame(frame);
  }

  $("#play").addEventListener("click", start);
  $("#game-again").addEventListener("click", start);
  $("#game-quit").addEventListener("click", quit);
  $("#game-back").addEventListener("click", quit);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !layer.hidden) quit(); });
  addEventListener("visibilitychange", () => { if (document.hidden && running) quit(); });
})();
