// ---------- conteúdo ----------
document.querySelectorAll("[data-cfg]").forEach((e) => (e.textContent = CONFIG[e.dataset.cfg]));
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
CONFIG.facts.forEach((f) => $("#facts").append(el("li", f)));
CONFIG.about.forEach((p) => $("#about").append(el("p", p)));
function showProjects(list) {
  if (!list.length) return $("#projects").replaceChildren(el("li", "nothing public yet, check back soon."));
  $("#projects").replaceChildren(...list.map((p) => {
    const li = document.createElement("li");
    const name = p.url?.startsWith("https://github.com/")
      ? Object.assign(el("a", p.name), { href: p.url, target: "_blank", rel: "noopener" }) : el("b", p.name);
    li.append(name, el("span", p.desc ? " - " + p.desc + " " : " "), Object.assign(el("span", p.lang), { className: "dim" }));
    return li;
  }));
}
showProjects([]);

const days = Math.max(1, Math.floor((Date.now() - Date.parse(CONFIG.born)) / 86400000) + 1);
$("#age").textContent = "day " + days + " of the pond";

const fx = $("#fx");
fx.checked = !matchMedia("(prefers-reduced-motion: reduce)").matches;
