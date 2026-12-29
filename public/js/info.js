// What you can tap on in the pond, and the little story behind each thing.
const INFO = {
  // the city
  clerigos: ["Torre dos Clérigos", "monument · Porto", "Designed by the Italian architect Nicolau Nasoni and finished in 1763. With about 75 m and more than 200 steps, it helped ships coming up the Douro find the city."],
  ponte: ["Ponte Dom Luís I", "bridge · Porto ↔ Gaia", "Opened in 1886 and designed by Théophile Seyrig, a former partner of Gustave Eiffel. It has two decks: cars cross below and, since 2005, the metro crosses on top."],
  se: ["Sé do Porto", "cathedral · Porto", "Started in the 12th century and built almost like a fortress, then dressed up with Gothic and Baroque parts. King João I married Philippa of Lancaster here in 1387."],
  pilar: ["Mosteiro da Serra do Pilar", "monastery · Vila Nova de Gaia", "Begun in the 16th century, famous for its round church and round cloister. Its hilltop made it a key position during the Siege of Porto (1832-1833)."],
  ribeira: ["Ribeira", "riverside quarter · Porto", "Narrow, colourful houses stacked along the Douro. Part of the historic centre that UNESCO listed as World Heritage in 1996."],
  metro: ["Metro do Porto", "since 2002", "The yellow light rail of the city. Line D crosses the upper deck of the Dom Luís I bridge, high above the river."],
  // the boats
  rabelo: ["Barco rabelo", "boat · Douro", "A flat-bottomed boat that carried casks of port wine down the wild Douro to the cellars of Gaia. Today they race each other on São João."],
  moliceiro: ["Moliceiro", "boat · Ria de Aveiro", "Made to gather moliço, the water plants farmers used as fertiliser. Its tall prow is painted with bright, often cheeky, scenes."],
  traineira: ["Traineira", "fishing boat · the whole coast", "The motor boat that circles a shoal with a large net. Much of the sardine you eat in June comes aboard one of these."],
  caravela: ["Caravela", "ship · 15th century", "Small, light and with triangular sails that let it sail close to the wind, it took Portuguese sailors down the coast of Africa. The cross is of the Order of Christ."],
  xavega: ["Barco da xávega", "boat · central coast beaches", "A half-moon boat launched straight from the sand to lay a long net, later hauled back to the beach. Oxen used to pull it; now it is mostly tractors."],
  // the fish
  salmonete: ["Salmonete", "red mullet · sea and estuaries", "Pink-red, with two little whiskers it uses to search the bottom for food. Setúbal is famous for cooking it."],
  sardinha: ["Sardinha", "sardine · Atlantic", "Swims in big shoals and is the queen of the Santos Populares, grilled and served on a slice of bread."],
  truta: ["Truta", "brown trout · northern rivers", "Likes cold, clear and fast water, and jumps to catch insects. A good sign that a river is healthy."],
  savel: ["Sável", "shad · big rivers", "Lives at sea and swims up the rivers in spring to lay its eggs. Dams have made that journey much harder."],
  dourada: ["Dourada", "gilthead bream · coast and lagoons", "Named after the golden band between its eyes. A favourite on the grill all over Portugal."],
  lampreia: ["Lampreia", "lamprey · Minho and Douro", "A jawless fish with a sucker full of teeth, from a family older than the dinosaurs. In late winter it is cooked with rice, a prized delicacy."],
};

function showInfo(key, peek) { // a peek from the preview panel does not count for the album
  const [title, tag, text] = INFO[key];
  $("#info-title").textContent = title;
  $("#info-tag").textContent = tag;
  $("#info-text").textContent = text;
  const fresh = !peek && Album.discover(key), line = $("#info-new");
  line.hidden = !fresh;
  line.textContent = fresh ? `new in your pond album! ${Album.count()}` : "";
  const card = $("#info");
  card.hidden = false;
  card.style.animation = "none"; void card.offsetWidth; card.style.animation = ""; // pop again
}
const hideInfo = () => ($("#info").hidden = true);
$("#info-close").addEventListener("click", hideInfo);
addEventListener("keydown", (e) => { if (e.key === "Escape") hideInfo(); });
addEventListener("hashchange", hideInfo); // opening a lily pad page takes its place
