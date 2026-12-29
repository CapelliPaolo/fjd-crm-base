// Impaginazione comune di report e schede: testata, fatti in evidenza, sezioni, prossimi passi, firma.
// Il giorno nei riquadri è disegnato via CSS (data-*), così non sporca il testo quando si copia.
export function crea({ h, it, pd }) {
  const MESI = ["GEN", "FEB", "MAR", "APR", "MAG", "GIU", "LUG", "AGO", "SET", "OTT", "NOV", "DIC"], pieno = x => String(x || "").trim();
  const TONO = { "Impegno ottenuto": "si", "Impegno parziale": "meta", "Nessun impegno": "no" };
  const testa = ({ tipo, azienda, sotto, fatti }) => [h("div", { class: "tf" },
      h("div", { class: "tf-su" }, h("span", null, h("b", null, "FJDynamics Italia"), " Sport & Landscape"), h("span", { class: "tf-tipo" }, tipo)),
      h("h3", null, azienda), sotto ? h("div", { class: "tf-sotto" }, sotto) : null),
    h("div", { class: "fatti" }, fatti.filter(f => f && pieno(f[1])).map(([k, v]) => h("div", null, h("span", null, k), " ", h("b", { class: TONO[v] ? "tono " + TONO[v] : "" }, v))))];
  const sez = (t, x) => pieno(x) ? [h("h4", null, t), h("p", null, x)] : [];
  const evid = (t, x) => pieno(x) ? [h("div", { class: "evid" }, h("h4", null, t), h("p", null, x))] : [];
  const interno = (t, x) => pieno(x) ? [h("div", { class: "interno" }, h("h4", null, t, h("span", { class: "solo" }, " Solo interno")), h("p", null, x))] : [];
  const passi = (t, l) => l.length ? [h("h4", null, t), h("div", { class: "passi" }, l.slice().sort((x, y) => (pd(x.d) || 9e15) - (pd(y.d) || 9e15)).map(p => { const d = pd(p.d); return h("div", { class: "pf" }, h("i", { class: "gg", "aria-hidden": "true", "data-g": d ? String(d.getDate()) : "–", "data-m": d ? MESI[d.getMonth()] : "" }), h("div", null, h("b", null, p.t), p.s ? h("div", null, p.s) : null, h("div", { class: "quando" }, d ? it(p.d) + (p.ora ? ", ore " + p.ora : "") : "Data da definire"))); }))] : [];
  const firma = () => h("div", { class: "firma" }, h("b", null, "Paolo Capelli"), h("div", null, "Country Manager FJDynamics Italia"));
  return { testa, sez, evid, interno, passi, firma };
}
