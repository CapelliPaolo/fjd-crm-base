// Pipeline (opportunità) e nuova azienda.
import * as B from "./base.js?v=12241429";
import * as G from "./regole.js?v=12241429";
import * as K from "./calcoli.js?v=12241429";
const { M, iso, pd, num } = B, Q = ["Ruolo", "Problema", "Soluzione attuale", "Capacità assistenza", "Decisore", "Budget e modalità", "Tempi"];
export function crea(u) {
  const { h, btn, col, campo, sel, az, luogo, it, dico, lavora, cercaAz } = u, eur = n => "€ " + Math.round(n).toLocaleString("it-IT", { useGrouping: "always" }); let F = null, N = null, chiuse = false;
  const leg = (D, k, p, el) => { const e = h(el || "input", { value: D[k] ?? "", ...p }); e.addEventListener("input", () => D[k] = e.value); return e; };
  const scelta = (D, k, l, f) => { const v = D[k] || "", e = sel(l.includes(v) ? l : [v].concat(l), v); e.addEventListener("change", () => { D[k] = e.value; f && u.disegna(); }); return e; };
  const ME = "Paolo Capelli", mia = G.mia; let aperti = { p: 1, q: innerWidth > 760 };
  const det = (k, t, x) => { const d = h("details", { class: "card", open: !!aperti[k] }, h("summary", { class: "som" }, t), x); d.addEventListener("toggle", () => aperti[k] = d.open); return d; };
  const ferma = o => { const d = pd(o["Data prossima azione"]); return !d ? "nessun prossimo passo" : d < G.oggi() ? "prossimo passo scaduto il " + it(o["Data prossima azione"]) : ""; };
  const riga = o => { const f = K.aperta(o) && mia(o) && ferma(o); return h("div", null, h("span", null, h("b", null, az(o["ID azienda"]).Azienda), h("br"), [o["Prodotto principale"], K.val(o) ? eur(K.val(o)) : "valore da stimare", !K.aperta(o) && o.Fase, !mia(o) && "segue " + o.Responsabile].filter(Boolean).join(" · "), h("br"), h("span", { class: "nota" }, f ? h("b", { style: "color:#8A1C1C" }, f) : o["Prossima azione"] ? [it(o["Data prossima azione"]), o["Prossima azione"]].filter(Boolean).join(": ") : "")), btn("Apri", "", () => apri(o))); };
  function apri(o, a) {
    const n = { Fase: "Qualificata", Canale: "Diretto", "Quantità": 1, "ID azienda": a ? a["ID azienda"] : "", Segnalatore: a ? a.Segnalatore || "" : "", "Prodotto principale": "", Contatto: a ? (M.Contatti.find(c => c["ID azienda"] === a["ID azienda"] && c.Nome) || {}).Nome || "" : "", Email: a ? a.Email || "" : "", Telefono: a ? a.Telefono || "" : "" };
    F = { o: o || null, d: o ? { ...o } : n, agenda: null }; if (F.d["Valore (€)"] === 0) F.d["Valore (€)"] = ""; u.vai("pipeline");
  }
  function vista() {
    if (F) return modulo();
    const O = M["Opportunità"].filter(o => o["ID opportunità"]), A = O.filter(o => K.aperta(o) && mia(o)), X = O.filter(o => K.aperta(o) && !mia(o)), C = O.filter(o => !K.aperta(o)), tot = A.reduce((t, o) => t + K.val(o), 0), pon = A.reduce((t, o) => t + K.pond(o), 0);
    const num2 = (n, t) => h("div", { class: "card", style: "gap:2px;padding:13px" }, h("b", { style: "font-size:20px" }, n), h("span", { class: "nota" }, t));
    const dt = C.length && h("details", { class: "card", open: chiuse }, h("summary", { class: "som" }, "Vinte e perse (" + C.length + ")"), h("div", null, C.map(riga).map(x => (x.style.cssText = "display:flex;justify-content:space-between;gap:12px;padding:10px 0", x)))); if (dt) dt.addEventListener("toggle", () => chiuse = dt.open);
    return [h("div", { class: "due" }, num2(eur(tot), A.length + (A.length === 1 ? " opportunità aperta" : " opportunità aperte")), num2(eur(pon), "pesato per fase")), btn("+ Nuova opportunità", "p", () => apri()),
      ...K.FASI.slice(0, 6).reverse().filter(f => A.some(o => o.Fase === f)).map((f, i) => { const l = A.filter(o => o.Fase === f); return l.length ? col(i < 2 ? 1 : 2, h("section", { class: "sez" }, h("h2", null, f + " (" + l.length + ")"), h("div", { class: "lista" }, l.map(riga)))) : null; }), A.some(o => !o.Fase) ? h("div", { class: "lista" }, A.filter(o => !o.Fase).map(riga)) : null, X.length ? col(2, h("section", { class: "sez" }, h("h2", null, "Seguite da altri (" + X.length + ")"), h("p", { class: "nota" }, "Non contano nei tuoi risultati."), h("div", { class: "lista" }, X.map(riga)))) : null, dt ? col(2, dt) : null];
  }
  function modulo() {
    const D = F.d, o = F.o, via = () => { F = null; u.disegna(); scrollTo(0, 0); };
    if (!D["ID azienda"]) return [btn("← Pipeline", "", via), h("p", { class: "nota" }, "Per quale azienda?"), cercaAz(a => apri(null, a))];
    const a = az(D["ID azienda"]), fin = !K.aperta(D);
    if (F.agenda == null) F.agenda = !M.Interazioni.some(r => r["ID azienda"] === D["ID azienda"] && r.Stato === "Da fare" && r.Registro === "Attività");
    const ag = h("input", { type: "checkbox", checked: F.agenda }); ag.addEventListener("change", () => F.agenda = ag.checked);
    return [btn("← Pipeline", "", via), h("section", { class: "card" }, h("div", null, h("h3", null, a.Azienda), h("p", { class: "nota" }, [o && o["ID opportunità"], luogo(a), o && o["Stato registrazione"] && "registrazione " + String(o["Stato registrazione"]).toLowerCase()].filter(Boolean).join(" · "))),
      campo("Nome opportunità", leg(D, "Nome opportunità", { placeholder: a.Azienda + " – RCM01" })), h("div", { class: "due" }, campo("Fase", scelta(D, "Fase", K.FASI, 1)), campo("Valore (€)", leg(D, "Valore (€)", { type: "number", min: 0, step: 100 }))),
      campo("Prodotto principale", scelta(D, "Prodotto principale", ["", ...G.PRODOTTI])), h("div", { class: "due" }, campo("Quantità", leg(D, "Quantità", { type: "number", min: 1 })), campo("Chiusura prevista", leg(D, "Chiusura prevista", { type: "date" }))),
      D.Fase === "Persa" ? campo("Motivo della perdita", leg(D, "Motivo perdita")) : null),
    col(1, h("i", { hidden: true })), fin ? null : h("section", { class: "card" }, h("h2", null, "Prossimo passo"), campo("Cosa fare", leg(D, "Prossima azione")), campo("Entro il", leg(D, "Data prossima azione", { type: "date" })), h("label", { class: "sp" }, ag, "Mettilo anche nella lista di quel giorno")),
    det("p", "Persone e canale", h("div", { class: "sez" }, campo("Contatto", leg(D, "Contatto")), campo("Chi decide", leg(D, "Decisore")), h("div", { class: "due" }, campo("Email", leg(D, "Email")), campo("Telefono", leg(D, "Telefono"))), campo("Canale", scelta(D, "Canale", ["Diretto", "Dealer"], 1)),
      D.Canale === "Dealer" ? (D["ID dealer"] ? h("div", { class: "riga c" }, h("span", null, "Dealer: ", h("b", null, az(D["ID dealer"]).Azienda)), btn("Cambia", "", () => { D["ID dealer"] = ""; u.disegna(); })) : h("div", { class: "sez" }, h("b", null, "Quale dealer?"), cercaAz(x => { D["ID dealer"] = x["ID azienda"]; u.disegna(); }))) : null, h("div", { class: "due" }, campo("Seguita da", leg(D, "Responsabile", { placeholder: ME })), campo("Segnalato da", leg(D, "Segnalatore"))))),
    col(2, det("q", "Dettagli e qualifica" + (D.Qualifica ? " · " + D.Qualifica : ""), h("div", { class: "sez" }, campo("Segmento", leg(D, "Segmento", { placeholder: "Verde Naturale - Golf" })), campo("Concorrente", leg(D, "Concorrente")), campo("Criteri di successo concordati", leg(D, "Criteri di successo concordati", { rows: 3 }, "textarea")),
      h("div", { class: "due" }, Q.map(q => campo(q, scelta(D, "Q " + q, ["", "Noto", "Parziale", "Da chiedere"])))), campo("Note di qualifica", leg(D, "Note qualifica", { rows: 5 }, "textarea")), campo("Note", leg(D, "Note", { rows: 3 }, "textarea"))))),
    col(1, h("div", { class: "fine" }, btn(o ? "Salva modifiche" : "Registra opportunità", "n g", e => lavora(e.target, salva))))];
  }
  async function salva() {
    const D = F.d, o = F.o, a = az(D["ID azienda"]), fin = !K.aperta(D); D.Responsabile = String(D.Responsabile || "").trim() || ME; D["Nome opportunità"] = String(D["Nome opportunità"] || "").trim() || a.Azienda + (D["Prodotto principale"] ? " – " + D["Prodotto principale"] : "");
    if (!fin && mia(D) && (!String(D["Prossima azione"] || "").trim() || !pd(D["Data prossima azione"]))) throw Error("indica il prossimo passo e la data"); if (D.Canale === "Dealer" && !D["ID dealer"]) throw Error("scegli il dealer"); if (D.Fase === "Persa" && !String(D["Motivo perdita"] || "").trim()) throw Error("scrivi il motivo della perdita");
    if (D.Canale !== "Dealer") D["ID dealer"] = ""; const ke = K.camp((o || M["Opportunità"][0] || {}), "Data esito"), es = fin ? (o && o.Fase === D.Fase && o[ke]) || iso(new Date()) : "";
    const CAMPI = ["Nome opportunità", "Contatto", "Email", "Telefono", "Segmento", "Canale", "ID dealer", "Prodotto principale", "Quantità", "Valore (€)", "Fase", "Chiusura prevista", "Decisore", "Criteri di successo concordati", "Prossima azione", "Data prossima azione", "Motivo perdita", "Note", "Note qualifica", "Concorrente", "Segnalatore", "Responsabile", ...Q.map(q => "Q " + q)];
    const passo = !fin && F.agenda && (!o || o["Data prossima azione"] !== D["Data prossima azione"] || o["Prossima azione"] !== D["Prossima azione"] || !M.Interazioni.some(r => r["ID azienda"] === D["ID azienda"] && r.Stato === "Da fare"));
    if (F.fatto) { /* già scritta: si completa solo l'agenda */ }
    else if (o) { const c = {}, y = x => x === 0 ? "" : String(x ?? ""); for (const k of CAMPI) if (y(o[k]) !== y(D[k])) c[k] = D[k]; if (String(o[ke] || "") !== es) c[ke] = es; const nuovo = { ...o, ...c }, x = K.derivati(nuovo); for (const k in x) if (String(o[k] ?? "") !== x[k]) c[k] = x[k]; if (Object.keys(c).length) await B.set("Opportunità", o, c); }
    else { await B.fresh("Opportunità"); const r = { "ID opportunità": B.nextId("Opportunità", "ID opportunità", "OP-"), "ID azienda": D["ID azienda"], "Data registrazione": iso(new Date()), [ke]: es }; for (const k of CAMPI) if (D[k] !== "" && D[k] != null) r[k] = D[k]; await B.add("Opportunità", { ...r, ...K.derivati(r) }); }
    F.fatto = 1; if (passo) await u.nuovaAtt({ az: a, tipo: "Telefonata", data: D["Data prossima azione"], stato: "Da fare", contatto: D.Contatto, obiettivo: D["Prossima azione"] });
    dico(a.Azienda + (o ? ": opportunità aggiornata" : ": opportunità registrata") + (B.live ? "" : " (prova)")); F = null; u.disegna(); scrollTo(0, 0);
  }
  // ---------- Nuova azienda ----------
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), chiave = t => norm(t).replace(/\b(s\.?r\.?l\.?s?|s\.?p\.?a\.?|s\.?n\.?c\.?|s\.?a\.?s\.?|a\.?s\.?d\.?|s\.?s\.?d\.?|golf club|golf|club|circolo|country|the|di|del|della)\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
  const FASE = { "Distributori nazionali": "1", "Dealer territoriali": "1A", "Golf e campi pratica": "2", "Sviluppi futuri": "3 - futuro" };
  const simili = n => { const k = chiave(n); return k ? M.Aziende.filter(a => { const x = chiave(a.Azienda); return x && (x === k || Math.min(x.length, k.length) >= 5 && (x.includes(k) || k.includes(x))); }) : []; };
  function nuova(nome) { N = { nome: nome || "", ruolo: "End user golf", prio: "B", ok: "" }; u.vai("nuova"); }
  function vNuova() {
    if (!N) N = { nome: "", ruolo: "End user golf", prio: "B", ok: "" }; const s = simili(N.nome);
    return [btn("← Annulla", "", () => { N = null; u.vai("aziende"); }), h("section", { class: "card" }, campo("Nome azienda", leg(N, "nome")), N.ok && s.length ? h("div", { class: "lista giallo", style: "border-radius:12px" }, h("div", null, h("b", null, "Forse c'è già. Se è un'altra azienda, premi di nuovo Salva.")), s.slice(0, 4).map(a => h("div", null, h("span", null, h("b", null, a.Azienda), h("br"), luogo(a)), btn("Apri", "", () => { N = null; u.apriAz(a["ID azienda"]); })))) : null,
      campo("Ruolo", scelta(N, "ruolo", Object.keys(G.RUOLO))), h("div", { class: "due" }, campo("Priorità", scelta(N, "prio", ["A", "B", "C"])), campo("Prodotto d'interesse", scelta(N, "prod", ["", ...G.PRODOTTI.map(x => x.replace(" (RM21 Pro)", ""))]))), h("div", { class: "due" }, campo("Comune", leg(N, "comune")), campo("Provincia", leg(N, "prov", { maxLength: 2, placeholder: "TO" }))), campo("Regione", leg(N, "regione"))),
    col(1, h("section", { class: "card" }, h("h2", null, "Contatto"), h("div", { class: "due" }, campo("Nome", leg(N, "ref")), campo("Ruolo", leg(N, "refr"))), h("div", { class: "due" }, campo("Email", leg(N, "email", { type: "email" })), campo("Telefono", leg(N, "tel", { type: "tel" }))), campo("Sito web", leg(N, "sito")), campo("Segnalata da", leg(N, "seg")), campo("Note", leg(N, "note", { rows: 3 }, "textarea")))),
    h("div", { class: "fine" }, btn("Salva azienda", "n g", e => lavora(e.target, async () => {
      const n = N.nome.trim(); if (!n) throw Error("scrivi il nome dell'azienda"); if (M.Aziende.some(a => norm(a.Azienda).trim() === norm(n))) { N.ok = n; u.disegna(); throw Error("questa azienda esiste già"); }
      if (simili(n).length && N.ok !== n) { N.ok = n; u.disegna(); scrollTo(0, 0); throw Error("controlla le aziende simili"); }
      if (!N.id) { await B.fresh("Aziende"); N.id = B.nextId("Aziende", "ID azienda", "IT-"); const v = G.RUOLO[N.ruolo] || ""; const x = N.ref ? [N.ref, N.refr, N.email, N.tel].map(t => t || "").join(" | ") : "";
        N.a = await B.add("Aziende", { "ID azienda": N.id, Azienda: n, Ruolo: N.ruolo, Vista: v, Fase: FASE[v] || "", "Priorità proposta": N.prio, Stato: "Da verificare", "Tipo record": "Azienda", "Prodotto interesse": N.prod || "", Comune: (N.comune || "").trim(), Provincia: (N.prov || "").trim().toUpperCase(), Regione: (N.regione || "").trim(), Email: (N.email || "").trim(), Telefono: (N.tel || "").trim(), "Sito web": (N.sito || "").trim(), Segnalatore: (N.seg || "").trim(), "Dettagli commerciali": (N.note || "").trim(), "Referenti (nome | ruolo | email | telefono)": x, Responsabile: "Paolo Capelli" }); }
      if ((N.ref || "").trim()) { await B.fresh("Contatti"); await B.add("Contatti", { "ID contatto": B.nextId("Contatti", "ID contatto", "C-"), "ID azienda": N.id, Azienda: n, Nome: N.ref.trim(), Ruolo: N.refr ? [N.refr.trim().replace(/,/g, " /")] : "", Email: (N.email || "").trim(), Telefono: (N.tel || "").trim(), Principale: "Sì" }); }
      const id = N.id; N = null; dico(n + ": azienda creata" + (B.live ? "" : " (prova)")); u.apriAz(id); })))];
  }
  return { vista, apri, riga, chiudi: () => { F = null; }, nuova, vNuova };
}
