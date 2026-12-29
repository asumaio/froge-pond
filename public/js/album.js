// The pond album: what this visitor has found so far, kept in their own browser.
// Finding everything earns Froge a captain's cap.
const ALBUM = [
  ["city", { clerigos: "the tallest tower", ponte: "the big iron arch", se: "up on the left hill", pilar: "up on the right hill", ribeira: "the colourful houses", metro: "it comes out of a tunnel" }],
  ["boats", { rabelo: "carries barrels", moliceiro: "painted prow", traineira: "smokes a little", caravela: "has crosses on its sails", xavega: "a half moon with oars" }],
  ["fish", { salmonete: "pink, with whiskers", sardinha: "never alone", truta: "likes insects", savel: "skips on the water", dourada: "golden between the eyes", lampreia: "long as a ribbon" }],
];

const Album = (() => {
  const KEY = "pond-album", PRIZE = "captain";
  const keys = ALBUM.flatMap(([, items]) => Object.keys(items));
  let found = new Set();
  try { found = new Set(JSON.parse(localStorage.getItem(KEY) || "[]").filter((k) => keys.includes(k))); }
  catch { /* private mode or a broken value: start again */ }

  let pretend = null; // preview panel: a made-up album, never saved
  const shown = () => pretend || found;
  const complete = () => shown().size === keys.length;
  const count = () => `${shown().size}/${keys.length}`;
  const panel = $("#album");

  function render() {
    $("#album-count").textContent = count();
    $("#album-total").textContent = complete() ? "all found! froge is a captain now." : `${count()} found. tap things in the pond to fill it.`;
    $("#album-list").replaceChildren(...ALBUM.flatMap(([group, items]) => {
      const title = document.createElement("h3"), list = document.createElement("ul");
      title.textContent = group;
      for (const [key, hint] of Object.entries(items)) {
        const item = document.createElement("li");
        if (shown().has(key)) {
          const open = document.createElement("button");
          open.type = "button";
          open.textContent = INFO[key][0];
          open.addEventListener("click", () => { close(); showInfo(key); });
          item.append(open);
        } else {
          item.className = "unknown";
          item.textContent = `??? ${hint}`;
        }
        list.append(item);
      }
      return [title, list];
    }));
  }

  function reward() {
    if (!HATS.includes(PRIZE)) HATS.push(PRIZE); // joins the other hats for good
    hat = PRIZE;
  }

  // returns true the first time something is found
  function discover(key) {
    if (shown().has(key) || !keys.includes(key)) return false;
    shown().add(key);
    if (!pretend) try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch { /* private mode */ }
    render();
    if (complete()) {
      reward();
      say("album complete! captain froge reporting.", 5000);
      frogRain();
    }
    return true;
  }

  // "all", "none", or anything else to go back to the real one
  function preview(mode) {
    pretend = mode === "all" ? new Set(keys) : mode === "none" ? new Set() : null;
    if (complete()) reward();
    else if (HATS.includes(PRIZE)) {
      HATS.splice(HATS.indexOf(PRIZE), 1);
      if (hat === PRIZE) hat = null;
    }
    render();
  }

  const close = () => (panel.hidden = true);
  $("#album-open").addEventListener("click", () => {
    if (!panel.hidden) return close();
    hideInfo();
    render();
    panel.hidden = false;
  });
  $("#album-close").addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  addEventListener("hashchange", close);
  $("#scene").addEventListener("pointerdown", close);

  if (complete()) reward();
  render();

  return { discover, count, preview };
})();
