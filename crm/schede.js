// Scheda incontro unica: vale per qualsiasi incontro, passato o da preparare.
// I problemi non risolti di un'azienda si riportano da soli nella scheda successiva.
import * as B from "./base.js?v=12241426";
import * as G from "./regole.js?v=12241426";
const { M, iso, pd } = B;
export const INCONTRI = ["Incontro", "Sopralluogo", "Visita dealer", "Visita utilizzatore", "Visita cliente", "Video call", "Call di qualifica", "Call / video", "Consegna", "Avviamento macchine", "Assistenza in campo", "Fiera / evento", "Riunione FJD", "Riunione interna FJD", "Formazione / onboarding", "Formazione dealer"];
export const incontro = r => INCONTRI.includes(r.Tipo) && r.Registro !== "Demo";
const TIPI = {
  "Primo incontro": ["Chi decide", "Budget", "Tempi", "Macchine in uso", "Chi fa la manutenzione"],
  "Sopralluogo": ["Superficie da trattare", "Altezza di taglio", "Pendenze e ostacoli", "Segnale RTK e copertura rete", "Corrente e punto di ricarica", "Rimessa e accessi", "Macchine in uso", "Ore di lavoro a settimana"],
  "Approfondimento tecnico": ["Applicazione", "Macchine confrontate", "Requisiti da rispettare"],
  "Trattativa": ["Configurazione discussa", "Condizioni richieste", "Chi decide", "Data della decisione"],
  "Risoluzione di un problema": ["Macchina e matricola", "Da quando succede", "In quali condizioni", "Cosa è già stato provato"],
  "Verifica periodica": ["Macchine in uso", "Ore lavorate", "Risultati rispetto alle attese"],
  "Altro incontro": []
};
const INTERNI = ["Chi decide", "Budget", "Tempi", "Data della decisione", "Condizioni richieste", "Macchine confrontate"];
const STATI = ["Aperto", "In corso", "Risolto"], CHI = ["Noi", "Cliente", "Dealer", "FJD sede"];
const js = (t, d) => { try { const v = JSON.parse(t); return v == null ? d : v; } catch (e) { return d; } };
const sc = r => r.Registro === "Scheda incontro";
const ord = (a, b) => (pd(a.Data) || 0) - (pd(b.Data) || 0) || String(a.ID).localeCompare(String(b.ID));
export const schedeDi = id => M.Interazioni.filter(r => sc(r) && r["ID azienda"] === id && r.Stato !== "Annullata").sort(ord).reverse();
export const perRif = rif => rif ? M.Interazioni.find(r => sc(r) && r["ID collegato"] === rif && r.Stato !== "Annullata") : null;
const dati2 = r => { const x = js(r["Sopralluogo (dati)"], null); return x && x.v === 2 ? x : null; };
// Ultima versione di ogni problema, scorrendo le schede in ordine di data
export function problemi(id, escludi) {
  const m = new Map(); for (const r of M.Interazioni.filter(r => sc(r) && r["ID azienda"] === id && r.ID !== escludi && /^(Fatta|In corso)$/.test(r.Stato)).sort(ord)) { const x = dati2(r); if (x) for (const p of x.prob || []) if (p.k) m.set(p.k, { ...p, da: m.has(p.k) ? m.get(p.k).da : r.ID, dal: m.has(p.k) ? m.get(p.k).dal : r.Data }); }
  return [...m.values()].filter(p => p.st !== "Risolto");
}
export function tuttiProblemi() {
  const ids = [...new Set(M.Interazioni.filter(r => sc(r) && dati2(r)).map(r => r["ID azienda"]))];
  return ids.flatMap(id => problemi(id).map(p => ({ ...p, az: id }))).sort((a, b) => String(a.entro || "9").localeCompare(String(b.entro || "9")));
}

export function crea(U) {
  const { h, btn, col, campo, sel, az, luogo, it, dico, lavora, disegna, vai, nuovaAtt, pulisci, foglio, nomi } = U; let F = null;
  const PRE = "fjdcrm-scheda-", chiave = f => f.k0 || PRE + (f.id || f.rif || f.az), oggi = () => iso(new Date());
  const tieni = () => { F.sporco = true; try { localStorage.setItem(chiave(F), JSON.stringify(F)); } catch (e) { } }, butta = k => { try { localStorage.removeItem(k); } catch (e) { } };
  function bozze() { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PRE)) { const f = js(localStorage.getItem(k), null); if (f && f.az) o.push({ k, f }); } } } catch (e) { } return o; }
  // Una bozza può riferirsi ad attività fatte in prova e mai salvate: tiene solo i legami che esistono davvero.
  function sana(f) { const c = id => M.Interazioni.find(r => r.ID === id && r["ID azienda"] === f.az), r = f.rif && c(f.rif); if (f.rif && !(r && (r.Stato !== "Fatta" || r.Data === f.data))) f.rif = ""; for (const x of f.azioni) if (x.id && !(c(x.id) && c(x.id).Data === x.entro)) delete x.id; if (f.id && !c(f.id)) f.id = ""; return f; }
  function suggerisci(f) { const s = TIPI[f.tipo] || []; f.dati = f.dati.filter(d => String(d.v).trim() || s.includes(d.k)); for (const k of s) if (!f.dati.some(d => d.k === k)) f.dati.push({ k, v: "", i: INTERNI.includes(k) }); }
  const passiDi = rif => M.Interazioni.filter(x => rif && new RegExp("(^|\\n)Da " + rif + "($|\\n)").test(x.Note || "")).map(x => ({ chi: "Noi", cosa: x.Tipo, entro: x.Data || "", id: x.ID }));
  function leggi(r) {
    const x = dati2(r) || {}, cons = String(r.Note || "").replace(/^Considerations: /, "");
    return { id: r.ID, rif: r["ID collegato"] || "", az: r["ID azienda"], tipo: r.Tipo || "Altro incontro", data: r.Data, ora: r["Ora inizio"] || "", luogo: r.Luogo || "", chi: r.Contatto || "", scopo: r.Obiettivo || "", fatti: r.Contesto || "", dec: r.Risultato || "", cons, dati: x.dati || [], prob: x.prob || [], azioni: x.azioni || [], stato: r.Stato, vecchia: !dati2(r) };
  }
  // r = attività o appuntamento collegato; senza r è una scheda libera
  function apri(a, r, riga) {
    const s = riga || (r && perRif(r.ID)); let f;
    if (s) f = leggi(s);
    else {
      const id = a["ID azienda"], ap = problemi(id), prima = !schedeDi(id).length, t = r ? r.Tipo : "";
      f = { id: "", rif: r ? r.ID : "", az: id, tipo: t === "Sopralluogo" ? t : t === "Assistenza in campo" || ap.length ? "Risoluzione di un problema" : prima ? "Primo incontro" : "Approfondimento tecnico", data: (r && r.Data) || oggi(), ora: (r && r["Ora inizio"]) || "", luogo: /call/i.test(t) ? "Online" : (r && r.Luogo) || [a.Indirizzo, a.Comune, a.Provincia && "(" + a.Provincia + ")"].filter(Boolean).join(" "), chi: (r && r.Contatto) || nomi(a)[0] || "", scopo: r ? pulisci(r.Obiettivo) : "", fatti: r && r.Stato === "Fatta" ? r.Risultato || "" : "", dec: "", cons: "", dati: [], prob: ap, azioni: r ? passiDi(r.ID) : [], stato: "" };
      suggerisci(f);
    }
    let b = null; try { b = js(localStorage.getItem(chiave(f)), null); } catch (e) { }
    if (b && b.az === f.az) { f = sana(b); dico("Ripresa la bozza salvata su questo computer"); }
    F = f; vai("scheda");
  }
  const futura = () => pd(F.data) && pd(F.data) > G.oggi();
  async function salva(completa) {
    const a = az(F.az); if (!pd(F.data)) throw Error("manca la data"); if (completa && futura()) throw Error("l'incontro è nel futuro: salvala come preparata");
    if (completa && !F.fatti.trim() && !F.dec.trim() && !F.prob.length) throw Error("scrivi almeno i fatti emersi, un accordo o un problema");
    const vk = chiave(F); F.prob = F.prob.filter(p => p.t.trim()); F.azioni = F.azioni.filter(x => x.cosa.trim());
    if (completa && !F.rif) {        // l'incontro non era registrato: lo aggancia o crea l'attività
      const g = M.Interazioni.find(r => r["ID azienda"] === F.az && r.Registro === "Attività" && r.Stato === "Fatta" && r.Data === F.data && incontro(r) && !perRif(r.ID));
      F.rif = g ? g.ID : await nuovaAtt({ az: a, tipo: F.tipo === "Sopralluogo" ? "Sopralluogo" : F.luogo === "Online" ? "Video call" : "Incontro", data: F.data, stato: "Fatta", contatto: F.chi, obiettivo: F.scopo, risultato: F.dec.trim() || F.fatti.trim().slice(0, 400) || F.tipo });
    }
    const lg = completa && F.rif && M.Interazioni.find(r => r.ID === F.rif);   // l'incontro era ancora da fare: ora è svolto
    if (lg && !/^(Fatta|Annullata)$/.test(lg.Stato)) await B.set("Interazioni", lg, { Data: F.data, Stato: "Fatta", Contatto: F.chi, Risultato: lg.Risultato || F.dec.trim() || F.fatti.trim().slice(0, 400) });
    if (completa) for (const x of F.azioni) if (x.chi === "Noi" && pd(x.entro) && !x.id) x.id = await nuovaAtt({ az: a, tipo: "Altro", data: x.entro, stato: "Da fare", contatto: F.chi, obiettivo: x.cosa.trim(), note: "Da " + F.rif });
    if (!F.id) { await B.fresh("Interazioni"); }
    const id = F.id || B.nextId("Interazioni", "ID", "SC-"); let n = Math.max(0, ...F.prob.map(p => String(p.k || "").startsWith(id + ".") ? +p.k.split(".")[1] : 0)); for (const p of F.prob) if (!p.k) p.k = id + "." + (++n);
    const o = { Data: F.data, "Ora inizio": F.ora, Stato: completa ? "Fatta" : futura() ? "Da fare" : "In corso", Tipo: F.tipo, Contatto: F.chi, Luogo: F.luogo, Obiettivo: F.scopo, Contesto: F.fatti, Risultato: F.dec, Note: F.cons.trim() ? "Considerations: " + F.cons.trim() : "", "ID collegato": F.rif, "Aggiornata il": new Date().toLocaleString("it-IT"), "Sopralluogo (dati)": JSON.stringify({ v: 2, dati: F.dati.filter(d => String(d.v).trim()), prob: F.prob.map(({ da, dal, ...p }) => p), azioni: F.azioni }) };
    const q = F.id && M.Interazioni.find(r => r.ID === F.id);
    if (q) await B.set("Interazioni", q, o); else await B.add("Interazioni", { ID: id, Registro: "Scheda incontro", "ID azienda": F.az, Azienda: a.Azienda, "Generata da": "CRM quotidiano", ...o });
    F.id = id; F.stato = o.Stato; F.sporco = false; butta(vk); delete F.k0;
    if (!B.live) { const k0 = PRE + "prova-" + F.az + "-" + F.data; try { localStorage.setItem(k0, JSON.stringify({ ...F, id: "", rif: "", stato: "", prova: true, prob: F.prob.map(p => String(p.k).startsWith(id + ".") ? { ...p, k: undefined } : p), azioni: F.azioni.map(({ id, ...x }) => x) })); } catch (e) { } }
    dico((completa ? "Scheda completata" : o.Stato === "Da fare" ? "Scheda preparata" : "Bozza salvata") + (B.live ? "" : " (prova)"));
  }

  function vista() {
    if (!F) return [h("p", null, "Nessuna scheda aperta.")];
    const a = az(F.az), ing = (k, p) => { const e = h("input", { value: F[k], ...p }); e.addEventListener("input", () => { F[k] = e.value; tieni(); }); return e; };
    const area = (k, r, p) => { const e = h("textarea", { rows: r, value: F[k], placeholder: p }); e.addEventListener("input", () => { F[k] = e.value; tieni(); }); return e; };
    const cella = (o, k, p) => { const e = h("input", { value: o[k] || "", ...p }); e.addEventListener("input", () => { o[k] = e.value; tieni(); }); return e; };
    const scelta = (o, k, l) => { const e = sel(l.includes(o[k]) ? l : [o[k] || ""].concat(l), o[k]); e.addEventListener("change", () => { o[k] = e.value; tieni(); }); return e; };
    const via = (l, x) => btn("Togli", "", () => { l.splice(l.indexOf(x), 1); tieni(); disegna(); });
    const nT = Object.keys(TIPI), tp = sel(nT.includes(F.tipo) ? nT : [F.tipo].concat(nT), F.tipo); tp.addEventListener("change", () => { F.tipo = tp.value; suggerisci(F); tieni(); disegna(); });
    const dt = ing("data", { type: "date" }); dt.addEventListener("change", () => disegna());
    const rigaProb = p => h("div", { class: "passo" }, p.da && h("div", { class: "nota" }, "Aperto dal " + it(p.dal) + " (" + p.da + ")"), campo("Problema o esigenza", cella(p, "t", { placeholder: "Cosa non va o cosa serve" })), campo("Che effetto ha", cella(p, "i", { placeholder: "Ore perse, qualità, costi" })), campo("Soluzione o prossima mossa", cella(p, "s", { placeholder: "Cosa si fa per risolverlo" })), h("div", { class: "due" }, campo("Stato", scelta(p, "st", STATI)), campo("Chi se ne occupa", scelta(p, "chi", CHI)), campo("Entro", cella(p, "entro", { type: "date" }))), h("div", null, via(F.prob, p)));
    const rigaAz = x => h("div", { class: "passo" }, h("div", { class: "due" }, campo("Chi", scelta(x, "chi", CHI)), campo("Entro", cella(x, "entro", { type: "date" }))), campo("Cosa", cella(x, "cosa")), h("div", { class: "riga c" }, h("span", { class: "nota" }, x.id ? "Già in agenda" : ""), via(F.azioni, x)));
    const rigaDato = d => { const c = h("input", { type: "checkbox", checked: !!d.i }); c.addEventListener("change", () => { d.i = c.checked; tieni(); }); const nome = TIPI[F.tipo] && TIPI[F.tipo].includes(d.k) ? null : cella(d, "k", { placeholder: "Voce", "aria-label": "Voce" });
      return h("div", { class: "dato" }, nome || h("b", null, d.k), cella(d, "v", { "aria-label": d.k || "Valore" }), h("label", { class: "sp mini" }, c, "Solo interno")); };
    const vecchia = F.vecchia && F.id ? h("p", { class: "nota" }, "Scheda creata con l'app precedente: domande, qualifica e obiezioni restano nel report interno.") : null;
    return [h("section", { class: "card" }, h("div", null, h("h3", null, a.Azienda), h("p", { class: "nota" }, [F.id && !F.prova ? F.id : "Nuova scheda", F.stato === "Fatta" ? "completata" : F.stato === "Da fare" ? "preparata" : F.stato === "In corso" ? "bozza" : "", luogo(a)].filter(Boolean).join(" · "))), vecchia, campo("Tipo di incontro", tp), h("div", { class: "due" }, campo("Data", dt), campo("Ora", ing("ora", { type: "time" }))), campo("Chi c'era", ing("chi", { placeholder: "Nomi e ruoli" })), campo("Luogo", ing("luogo")), campo(futura() ? "Cosa vogliamo ottenere" : "Perché ci siamo incontrati", ing("scopo"))),
      col(1, campo(futura() ? "Cosa sappiamo già" : "Fatti emersi", area("fatti", 6, "Detta, scrivi o incolla il riassunto di Plaud."))),
      h("section", { class: "card" }, h("h2", null, "Problemi ed esigenze"), h("p", { class: "nota" }, "Quelli non risolti tornano da soli nella prossima scheda di questa azienda."), F.prob.map(rigaProb), h("div", null, btn("+ Problema o esigenza", "", () => { F.prob.push({ t: "", i: "", s: "", st: "Aperto", chi: "Noi", entro: "" }); tieni(); disegna(); }))),
      col(0, h("section", { class: "card" }, h("h2", null, "Dati rilevati"), h("p", { class: "nota" }, "Le voci vuote non compaiono nella scheda."), F.dati.map(rigaDato), h("div", null, btn("+ Altra voce", "", () => { F.dati.push({ k: "", v: "", i: false }); tieni(); disegna(); })))),
      col(2, campo("Accordi e decisioni", area("dec", 3, "Cosa abbiamo deciso insieme"))),
      h("section", { class: "card" }, h("h2", null, "Azioni"), h("p", { class: "nota" }, "Quando completi la scheda, le azioni nostre con una data finiscono in agenda. Il testo compare anche nella versione per il cliente."), F.azioni.map(rigaAz), h("div", null, btn("+ Azione", "", () => { F.azioni.push({ chi: "Noi", cosa: "", entro: "" }); tieni(); disegna(); }))),
      campo("Considerazioni tue, in inglese (non vanno al cliente)", area("cons", 3, "Your view, next move, risks")),
      h("div", { class: "fine" }, btn("Vedi la scheda", "", () => report(F)),
      futura() ? btn("Salva come preparata", "n g", e => lavora(e.target, async () => { await salva(false); disegna(); })) : btn("Completa la scheda", "n g", e => lavora(e.target, async () => { await salva(true); disegna(); report(F); })),
      !futura() && F.stato !== "Fatta" && btn("Salva bozza", "", e => lavora(e.target, async () => { await salva(false); disegna(); })), btn("Torna all'azienda", "", () => U.azienda(F.az)))];
  }

  function report(f0) {
    const f = f0.Registro ? leggi(f0) : f0, a = az(f.az), r = f.vecchia && M.Interazioni.find(x => x.ID === f.id), fut = pd(f.data) > G.oggi();
    foglio("Scheda incontro", cli => {
      const par = (t, x) => String(x || "").trim() ? [h("h4", null, t), h("p", null, x)] : [], riga = (k, v) => v ? h("tr", null, h("th", null, k), h("td", null, v)) : null, tab = (te, ri) => h("div", { class: "scorri" }, h("table", { class: "griglia" }, h("thead", null, h("tr", null, te.map(x => h("th", { scope: "col" }, x)))), h("tbody", null, ri.map(x => h("tr", null, x.map(y => h("td", /^\d\d\/\d\d\/\d{4}$/.test(y) ? { class: "dt" } : null, y || "–")))))));
      const da = f.dati.filter(d => String(d.v).trim() && !(cli && d.i)), pr = f.prob.filter(p => p.t.trim()), ac = f.azioni.filter(x => x.cosa.trim()), chi = c => c === "Noi" ? "FJDynamics Italia" : c === "FJD sede" ? "FJDynamics" : c || "";
      return [h("div", { class: "nota" }, "FJDynamics Italia · Sport & Landscape"), h("h3", null, "Scheda incontro"), h("table", null, h("tbody", null, riga("Azienda", [a.Azienda, luogo(a)].filter(Boolean).join(", ")), riga("Tipo", f.tipo), riga("Data", it(f.data) + (f.ora ? ", ore " + f.ora : "")), riga("Presenti", f.chi), riga("Luogo", f.luogo), !cli && riga("Riferimento", [f.prova ? "" : f.id, f.rif].filter(Boolean).join(" · ")))),
        par(fut ? "Obiettivo" : "Scopo dell'incontro", f.scopo), par(fut ? "Cosa sappiamo già" : "Fatti emersi", f.fatti),
        pr.length ? [h("h4", null, "Problemi ed esigenze"), pr.map((p, i) => h("div", { class: "voce" }, h("b", null, (i + 1) + ". " + p.t), h("span", { class: "stato" }, p.st), p.i && h("div", null, "Effetto: " + p.i), p.s && h("div", null, "Soluzione: " + p.s), (p.chi || p.entro) && h("div", null, [p.chi && "Se ne occupa: " + chi(p.chi), p.entro && "entro il " + it(p.entro)].filter(Boolean).join(", "))))] : [],
        da.length ? [h("h4", null, "Dati rilevati"), h("table", null, h("tbody", null, da.map(d => riga(d.k || "Altro", d.v))))] : [], par("Accordi e decisioni", f.dec),
        ac.length ? [h("h4", null, "Azioni"), tab(["Chi", "Cosa", "Entro"], ac.map(x => [chi(x.chi), x.cosa, it(x.entro)]))] : [],
        !cli && r ? [par("Qualifica", js(r["Qualifica (dati)"], []).filter(x => x.nota || x.stato !== "Da chiedere").map(x => "• " + x.criterio + ": " + [x.stato, x.nota].filter(Boolean).join(", ")).join("\n")), par("Domande e risposte", js(r["Domande e risposte (dati)"], []).map(x => "• " + (x.d || x) + (x.r ? " → " + x.r : "")).join("\n")), par("Obiezioni", js(r["Obiezioni (dati)"], []).filter(x => x.e || x.n).map(x => "• " + x.o + (x.n ? " → " + x.n : "")).join("\n"))].flat() : [],
        !cli ? par("Considerazioni", f.cons) : [], cli ? h("p", { style: "margin-top:22px" }, "Paolo Capelli\nCountry Manager FJDynamics Italia") : null].flat(2);
    }, "Rileggi prima di inviarla: controlla fatti, problemi e azioni. Restano fuori le considerazioni e i dati segnati «Solo interno». Puoi correggere il testo qui.");
  }
  return { vista, apri, report, bozze, butta, riprendi: b => { F = sana(b.f); F.k0 = b.k; vai("scheda"); }, az: () => F && F.az };
}
