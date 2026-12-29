// Weekly call: pagina in inglese da condividere con FJD. Legge i dati già presenti; l'unica scrittura è la stella «Weekly call».
import * as B from "./base.js?v=12291110";
import * as G from "./regole.js?v=12291110";
import * as K from "./calcoli.js?v=12291110";
import { TI, ES, PROB } from "./report.js?v=12291110";
const { M, iso, pd } = B, piu = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), GG = 864e5;
const FA = { Lead: "Lead", Qualificata: "Qualified", Sopralluogo: "Site survey", Demo: "Demo", Offerta: "Quote", Negoziazione: "Negotiation" };
const DC = [["Contacted", /^(Contattato|Verificato)$/], ["Interested", /^Interessato$/], ["Demo to plan", /^Demo da pianificare$/], ["Negotiation", /^In trattativa$/], ["Signed", /^Firmato/]];
const eur = n => "€" + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ","), t1 = s => String(s || "").replace(/\s+/g, " ").trim(), noOra = s => t1(s).replace(/^\d{1,2}:\d{2} · /, "");
const en = s => { const d = s instanceof Date ? s : pd(s); return d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(d.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) }) : ""; };
const ris = r => t1(r.Risultato).replace(/^Email inviata/, "Email sent").replace(/^Messaggio LinkedIn inviato/, "LinkedIn message sent").replace(/^Non risponde \(tentativo (\d+) di (\d+)\)/, "No answer (attempt $1 of $2)").replace(/^Interessato$/, "Interested").replace(/^Più avanti$/, "To be contacted later").replace(/^Non interessato$/, "Not interested");
const pn = s => String(s || "").replace(/\s*\(RM21 Pro\)/i, "").replace(/^Robot tosaerba \(modello da definire\)$/, "Robotic mower (model TBD)");
const PF = "Dealer in primo piano (Weekly call)", focus = () => { const r = M.Parametri.find(x => x.Parametro === PF); return r ? String(r.Valore || "").split(/\s*,\s*/).filter(Boolean) : []; };
const dealerSi = x => /Dealer|Distributore/i.test(x.Ruolo || "") || /^(Dealer territoriali|Distributori nazionali)$/.test(x.Vista || "") || Object.keys(x).some(k => /^Marchi robot rivenduti/.test(k) && x[k]);
const VISITE = /Visita|Sopralluogo|Demo|Fiera|Onboarding|Incontro|Consegna|Avviamento/;
export function crea(u) {
  const { h, btn, az, dico, lavora } = u; let a = null, pres = false, ap = {}, tutti = {};
  const nome = r => az(r["ID azienda"]).Azienda || r.Azienda || "", interno = id => { const x = az(id); return x["Tipo record"] === "Interno" || /\(interno\)/i.test(x.Azienda || ""); };
  const fatte = () => M.Interazioni.filter(r => r.Registro === "Attività" && r.Stato === "Fatta" && pd(r.Data));
  const dentro = s => { const d = pd(s); return !!d && d >= a && d < piu(a, 7); };
  // Ultimo contatto vero con l'azienda: niente telefonate a vuoto né email senza risposta
  function ultimi() { const m = {}; for (const r of M.Interazioni) if (r.Stato === "Fatta" && r.Registro !== "Scheda incontro" && !G.nonRisp(r) && !/^(Email inviata|Messaggio LinkedIn inviato)/i.test(r.Risultato || "") && !G.interna(r)) { const d = pd(r.Data), i = r["ID azienda"]; if (d && d <= new Date() && (!m[i] || d > m[i])) m[i] = d; } return m; }
  function prossimi() { const m = {}; for (const r of M.Interazioni) if (/^(Da fare|Da confermare|Confermata)$/.test(r.Stato) && r.Registro !== "Scheda incontro" && pd(r.Data)) { const i = r["ID azienda"]; if (!m[i] || pd(r.Data) < pd(m[i].Data)) m[i] = r; } return m; }
  const gg = d => d ? Math.max(0, Math.round((G.oggi() - d) / GG)) : null, tinta = n => n == null ? "k0" : n <= 7 ? "k1" : n <= 14 ? "k2" : n <= 30 ? "k3" : "k4";
  const eta = d => { const n = gg(d); return h("span", { class: "eta " + tinta(n) }, n == null ? "no contact logged" : n === 0 ? "today" : n + (n === 1 ? " day ago" : " days ago")); };
  const passo = (t, d) => { const x = pd(d), s = x && x < G.oggi(); return h("div", { class: "nx" + (s ? " rosso" : "") }, t || x ? [h("b", null, (s ? "Overdue " : "") + (x ? en(x) : "No date")), t ? " · " + t : ""] : "No next step"); };
  const blocco = (n, t, s, ...k) => h("section", { class: "card wb" }, h("div", { class: "riga" }, h("h2", null, n + ". " + t), s ? h("span", { class: "nota" }, s) : null), ...k);
  const dopo = (r) => (r ? noOra(r.Obiettivo) || TI[r.Tipo] || r.Tipo : "");

  function numeri(A) {
    const primo = {}; fatte().forEach(r => { const i = r["ID azienda"], d = pd(r.Data); if (i && (!primo[i] || d < primo[i])) primo[i] = d; });
    const con = new Set(A.filter(r => r["ID azienda"] && !interno(r["ID azienda"]) && !G.interna(r)).map(r => r["ID azienda"])), nuovi = [...con].filter(i => dentro(iso(primo[i])));
    const O = M["Opportunità"].filter(o => o["ID opportunità"] && K.aperta(o) && G.mia(o)), senza = O.filter(o => !K.val(o)).length, tot = O.reduce((t, o) => t + K.val(o), 0), pon = O.reduce((t, o) => t + K.pond(o), 0);
    const ord = M["Opportunità"].filter(o => G.mia(o) && o.Fase === "Vinta" && K.esito(o) && K.esito(o) >= a && K.esito(o) < piu(a, 7));
    const c = (n, t, s) => h("div", { class: "num" }, h("b", null, String(n)), h("span", null, t), s ? h("span", { class: "nota" }, s) : null);
    return h("div", { class: "numeri" }, c(A.length, "activities done"), c(con.size, "companies contacted", nuovi.length + " for the first time"), c(A.filter(r => VISITE.test(r.Tipo)).length, "visits, meetings, demos"), c(ord.length ? eur(ord.reduce((t, o) => t + K.val(o), 0)) : "€0", "orders this week"),
      ...(tot ? [c(eur(tot), "open pipeline", O.length + (O.length === 1 ? " opportunity" : " opportunities") + (senza ? ", " + senza + " not quoted yet" : "")), c(eur(pon), "weighted pipeline")] : [c(O.length, "open opportunities", "no quotes yet"), c(M.Aziende.filter(x => dealerSi(x) && /^Firmato/.test(x.Stato || "")).length, "dealers signed")]));
  }
  function temi(A, nx) {
    const l = A.filter(r => r["Weekly call"]).sort((x, y) => pd(y.Data) - pd(x.Data));
    if (!l.length) return h("p", { class: "nota" }, pres ? "No key topics for this week." : "No key topics yet: open block 6 and press ☆ next to the activities to discuss.");
    return h("div", { class: "temi" }, l.map(r => { const n = nx[r["ID azienda"]], tx = t1(r["Weekly note"]) || ris(r), p = h("p", { class: "tx", title: "Click to expand", on: { click: () => p.classList.toggle("su") } }, tx || (pres ? "" : "No result recorded for this activity."));
      return h("article", { class: "tema" }, h("div", { class: "riga" }, h("b", null, nome(r)), h("span", { class: "nota" }, en(r.Data) + " · " + (TI[r.Tipo] || r.Tipo))), r.Esito ? h("span", { class: "nota" }, "Outcome: " + (ES[r.Esito] || r.Esito)) : null, p, n ? passo(dopo(n), n.Data) : null); }));
  }
  function vendite(ul) {
    const O = M["Opportunità"].filter(o => o["ID opportunità"] && K.aperta(o)), con = o => !G.mia(o) && /Paolo Capelli/.test(o.Responsabile), L = O.filter(o => G.mia(o) || con(o)), X = O.filter(o => !L.includes(o));
    const via = o => o["ID dealer"] ? h("span", null, "via " + az(o["ID dealer"]).Azienda) : dealerSi(az(o["ID azienda"])) ? null : h("span", { class: "nota" }, "Dealer to be assigned");
    const carta = o => { const nuova = dentro(o["Data registrazione"]), mossa = !nuova && dentro(o["Data cambio fase"]), k = [h("b", null, nome(o)), h("span", null, pn(o["Prodotto principale"]) + (o["Quantità"] > 1 ? " ×" + o["Quantità"] : "")), h("span", { class: "eu" }, K.val(o) ? eur(K.val(o)) : "No quote yet"), via(o),
      h("div", { class: "tagli" }, eta(ul[o["ID azienda"]]), nuova ? h("span", { class: "eta nw" }, "New") : null, mossa ? h("span", { class: "eta nw" }, "Moved") : null, con(o) ? h("span", { class: "eta" }, "with " + o.Responsabile.replace(/\s*\+?\s*Paolo Capelli\s*\+?\s*/, "")) : null), passo(t1(o["Prossima azione"]), o["Data prossima azione"])];
      return pres ? h("div", { class: "carta fissa" }, k) : h("button", { type: "button", class: "carta fissa", on: { click: () => u.apriOpp(o) } }, k); };
    return [h("div", { class: "bordo" }, h("div", { class: "kanban c6" }, Object.keys(FA).map(f => { const l = L.filter(o => o.Fase === f).sort((x, y) => K.val(y) - K.val(x)), t = l.filter(G.mia).reduce((s, o) => s + K.val(o), 0); return h("section", { class: "kol", "aria-label": FA[f] }, h("h3", null, FA[f], h("span", { class: "nota" }, " " + l.length)), h("span", { class: "nota" }, Math.round(PROB[f] * 100) + "%" + (t ? " · " + eur(t) : "")), l.map(carta)); }))),
      X.length ? h("p", { class: "nota" }, h("b", null, "Followed by others, not in the totals: "), X.map(o => nome(o) + " (" + o.Responsabile + ", " + (FA[o.Fase] || o.Fase) + (K.val(o) ? ", " + eur(K.val(o)) : "") + ")").join(" · ")) : null, legenda()];
  }
  const legenda = () => h("div", { class: "tagli" }, h("span", { class: "nota" }, "Last contact with the customer:"), [["k1", "7 days or less"], ["k2", "8–14 days"], ["k3", "15–30 days"], ["k4", "over 30 days"], ["k0", "none"]].map(([c, t]) => h("span", { class: "eta " + c }, t)));
  // Stella sui dealer: l'elenco sta in Parametri, così resta uguale per tutti i computer
  const stellaD = x => pres ? null : btn(focus().includes(x["ID azienda"]) ? "★" : "☆", "st", e => lavora(e.currentTarget, async () => { const i = x["ID azienda"], l = focus(), on = !l.includes(i), v = (on ? l.concat(i) : l.filter(y => y !== i)).join(", "), r = M.Parametri.find(y => y.Parametro === PF);
    if (r) await B.set("Parametri", r, { Valore: v }); else await B.add("Parametri", { Parametro: PF, Valore: v }); dico(x.Azienda + (on ? ": in the focus dealers" : ": removed from the focus dealers")); u.disegna(); }), { "aria-pressed": String(focus().includes(x["ID azienda"])), "aria-label": "Focus dealer: " + x.Azienda, title: "Focus dealer" });
  function primoPiano(F, ul, nx) {
    const l = F.map(i => M.Aziende.find(x => x["ID azienda"] === i)).filter(Boolean); if (!l.length) return pres ? null : h("p", { class: "nota" }, "Press ☆ on a dealer to put it at the top of this block.");
    return h("div", { class: "sez" }, h("h3", null, "Focus dealers"), h("div", { class: "fuoco" }, l.map(x => { const i = x["ID azienda"], n = nx[i], st = (DC.find(c => c[1].test(x.Stato || "")) || [])[0] || (/pausa/i.test(x.Stato || "") ? "On hold" : ""), op = M["Opportunità"].filter(o => K.aperta(o) && (o["ID dealer"] === i || o["ID azienda"] === i)).map(o => o["ID azienda"] === i ? pn(o["Prodotto principale"]) : nome(o));
      const wn = M.Interazioni.filter(r => r["ID azienda"] === i && r.Stato === "Fatta" && t1(r["Weekly note"])).sort((p, q) => pd(q.Data) - pd(p.Data))[0];
      return h("article", { class: "tema fc" }, h("div", { class: "riga c" }, h("b", null, x.Azienda), h("span", { class: "tagli" }, st ? h("span", { class: "stato" }, st) : null, eta(ul[i]), stellaD(x))), wn ? h("div", null, t1(wn["Weekly note"])) : null, op.length ? h("div", null, h("span", { class: "nota" }, "Opportunities: "), op.join(", ")) : null, n ? passo(dopo(n), n.Data) : h("div", { class: "nx rosso" }, "Next step to be set")); })));
  }
  function dealer(ul, nx) {
    const F = focus();
    const D = M.Aziende.filter(x => x.Ruolo !== "Archivio" && (F.includes(x["ID azienda"]) || dealerSi(x) && !!(x.Ruolo || x.Vista)) && DC.some(c => c[1].test(x.Stato || "")));
    const riga = x => { const i = x["ID azienda"], n = nx[i]; return h("div", { class: "carta fissa" }, h("div", { class: "riga c" }, h("b", null, x.Azienda), stellaD(x)), h("span", { class: "nota" }, [/Distributore/.test(x.Ruolo || "") ? "National distributor" : /candidato/.test(x.Ruolo || "") ? "New candidate" : "", x.Regione && x.Regione !== "Nazionale" ? x.Regione : "", G.collega(x) ? "Followed by " + G.collega(x) : ""].filter(Boolean).join(" · ")), h("div", { class: "tagli" }, eta(ul[i])), n ? passo(dopo(n), n.Data) : null); };
    return [primoPiano(F, ul, nx), h("div", { class: "bordo" }, h("div", { class: "kanban c5" }, DC.map(([t, re]) => { const l = D.filter(x => re.test(x.Stato)).sort((x, y) => (ul[y["ID azienda"]] || 0) - (ul[x["ID azienda"]] || 0) || String(x.Azienda).localeCompare(y.Azienda)), v = tutti[t] ? l : l.slice(0, 5);
      return h("section", { class: "kol", "aria-label": t }, h("h3", null, t, h("span", { class: "nota" }, " " + l.length)), v.map(riga), l.length > 5 ? btn(tutti[t] ? "Show fewer" : "Show all " + l.length, "", () => { tutti[t] = !tutti[t]; u.disegna(); }) : null); })))].filter(Boolean);
  }
  function aiuto() { const l = M["Temi Kea"].filter(r => r.Tema && r.Stato !== "Chiuso"), P = { Alta: 0, Media: 1, Bassa: 2 }, E = { Alta: "High", Media: "Medium", Bassa: "Low" };
    return l.length ? h("div", null, l.sort((x, y) => (P[x["Priorità"]] ?? 3) - (P[y["Priorità"]] ?? 3)).map(r => h("div", { class: "voce" }, h("b", null, r.Tema), E[r["Priorità"]] ? h("span", { class: "stato" }, E[r["Priorità"]]) : null, r.Dettaglio ? h("div", null, t1(r.Dettaglio)) : null))) : h("p", { class: "nota" }, "Nothing needed from FJD this week."); }
  function elenco(A) {
    const stella = r => btn(r["Weekly call"] ? "★" : "☆", "st", e => lavora(e.currentTarget, async () => { const on = !r["Weekly call"]; await B.set("Interazioni", r, { "Weekly call": on ? "Sì" : "" }); dico(nome(r) + (on ? ": added to the key topics" : ": removed from the key topics") + (B.live ? "" : " (prova)")); u.disegna(); }), { "aria-pressed": String(!!r["Weekly call"]), "aria-label": "Key topic: " + nome(r), title: "Key topic for the call" });
    const d = h("details", { open: !!ap.t }, h("summary", { class: "som" }, "Show the " + A.length + " activities"), h("div", { class: "scorri" }, h("table", { class: "tab" }, h("thead", null, h("tr", null, (pres ? [] : ["Key"]).concat("Date", "Company", "Type", "Contact", "Result").map(x => h("th", null, x)))), h("tbody", null, A.slice().sort((x, y) => pd(x.Data) - pd(y.Data)).map(r => h("tr", null, pres ? null : h("td", null, stella(r)), h("td", { class: "dt" }, en(r.Data)), h("td", null, h("b", null, nome(r))), h("td", null, TI[r.Tipo] || r.Tipo), h("td", null, r.Contatto || ""), h("td", null, ris(r))))))));
    d.addEventListener("toggle", () => ap.t = d.open); return d;
  }
  function presenta(on) { pres = on; ap = {}; const av = document.getElementById("avviso"); av.className = ""; av.textContent = ""; tutti = {}; document.body.classList.toggle("pres", on); u.disegna(); u.su(); }
  addEventListener("keydown", e => { if (e.key === "Escape" && pres) presenta(false); });
  function vista() {
    if (!a) a = piu(K.lunedi(new Date()), -7); const A = fatte().filter(r => dentro(r.Data)), ul = ultimi(), nx = prossimi(), sp = n => () => { a = piu(a, n); u.disegna(); };
    return [h("div", { class: "call" }, h("div", { class: "barra-p" }, h("div", null, h("h3", null, "Weekly call – FJD Italia"), h("span", { class: "nota" }, "Week " + en(a) + " – " + en(piu(a, 6)) + " · Paolo Capelli")),
      h("div", { class: "azioni", style: "margin-left:auto" }, pres ? btn("Exit", "", () => presenta(false)) : [btn("‹", "", sp(-7), { "aria-label": "Previous week" }), btn("›", "", sp(7), { "aria-label": "Next week", disabled: piu(a, 7) > new Date() }), btn("Present", "p", () => presenta(true))])),
      blocco(1, "Week in numbers", "", numeri(A)), blocco(2, "Key topics", "", temi(A, nx)), blocco(3, "Sales pipeline", "Always developed with a dealer", ...vendite(ul).filter(Boolean)), blocco(4, "Dealer pipeline", "", ...dealer(ul, nx)), blocco(5, "Support needed from FJD", "", aiuto()), blocco(6, "All activities", "", elenco(A)))];
  }
  return { vista, azzera: () => { a = null; } };
}
