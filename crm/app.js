import * as B from "./base.js?v=12291110";
import * as G from "./regole.js?v=12291110";
import * as P from "./report.js?v=12291110";
import * as Sc from "./schede.js?v=12291110";
import * as K from "./calcoli.js?v=12291110";
import * as Ve from "./vendite.js?v=12291110";
import * as Se from "./settimana.js?v=12291110";
import * as Ca from "./call.js?v=12291110";
import * as Cf from "./carta.js?v=12291110";
const { M, iso, pd } = B, $ = id => document.getElementById(id), it = s => { const d = pd(s); return d ? d.toLocaleDateString("it-IT") : ""; };
function h(tag, p, ...k) { const e = document.createElement(tag); for (const a in p || {}) { const v = p[a]; if (a === "on") for (const n in v) e.addEventListener(n, v[n]); else if (a === "class") e.className = v; else if (a in e && a !== "list") e[a] = v; else e.setAttribute(a, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c); return e; }
const col = (n, e) => { if (e) e.dataset.c = n; return e; };
const btn = (t, c, f, p) => h("button", { type: "button", class: "b " + c, on: { click: f }, ...p }, t);
const campo = (t, e) => h("label", null, t, e);
const sel = (l, v) => { const s = h("select", null, l.map(x => h("option", { value: x }, x || "—"))); s.value = v ?? l[0]; return s; };
const az = id => M.Aziende.find(a => a["ID azienda"] === id) || { "ID azienda": id, Azienda: id };
const nome = r => az(r["ID azienda"]).Azienda || r.Azienda;
let tA; function dico(t, err) { const a = $("avviso"); a.textContent = t; a.className = "on" + (err ? " err" : ""); clearTimeout(tA); tA = setTimeout(() => { a.className = ""; a.textContent = ""; }, err ? 9000 : 4500); }
async function lavora(b, f) { b.disabled = true; try { await f(); } catch (e) { console.error(e); dico("Non salvato: " + (e && e.message || e), 1); b.disabled = false; } }
const SK = "fjdcrm-salta"; let extra = 0;
const saltati = () => { try { const x = JSON.parse(localStorage.getItem(SK) || "{}"); return x.g === iso(new Date()) ? x.l : []; } catch (e) { return S.l; } }; const S = { l: [] };
const salta = id => { S.l = saltati().concat(id); try { localStorage.setItem(SK, JSON.stringify({ g: iso(new Date()), l: S.l })); } catch (e) { } };
const pulisci = t => String(t || "").replace(/^\d{1,2}:\d{2} · /, "");

let V = "oggi", ctx = null, scheda = null, chiude = "g";
function vai(v, c) { V = v; ctx = c || null; if (v !== "aziende") scheda = null; disegna(); scrollTo(0, 0); }
function testata(p) {
  $("titolo").textContent = { oggi: "Oggi", registra: "Registra", aziende: "Aziende", chiusura: chiude === "s" ? "Chiudi la settimana" : "Chiudi la giornata", pipeline: "Pipeline", call: "Weekly call", nuova: "Nuova azienda", scheda: "Scheda incontro" }[V];
  $("data").textContent = new Date().toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" });
  document.querySelectorAll("#schede button").forEach(b => b.dataset.v === (V === "scheda" || V === "nuova" ? "aziende" : V) ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  const n = G.REGOLE.nuoviAlGiorno, rt = p.richFatti + p.richiami.length, bar = (t, a, b) => h("div", null, h("div", { class: "riga" }, h("span", null, t), h("b", null, a + " di " + b)), h("div", { class: "prog" }, h("i", { style: "width:" + (b ? Math.min(100, a / b * 100) : 100) + "%" })));
  $("ritmo").replaceChildren(bar("Dealer", p.dealerOggi, G.REGOLE.dealerAlGiorno), bar("Clienti", p.clientiOggi, n - G.REGOLE.dealerAlGiorno), bar("Richiami", p.richFatti, rt));
  const x = $("barra"); x.hidden = false; x.className = B.live ? "attiva" : ""; x.textContent = B.live ? "Attiva: salva in Interazioni" : "MODALITÀ PROVA: nulla viene salvato nella Base" + (B.simulate ? " · modifiche solo qui: " + B.simulate : "");
}
function recapiti(a) {
  const ref = String(a["Referenti (nome | ruolo | email | telefono)"] || "").split("\n").filter(Boolean), con = M.Contatti.filter(c => c["ID azienda"] === a["ID azienda"]);
  const tel = [...new Set([a.Telefono, ...con.map(c => c.Telefono)].flatMap(t => String(t || "").split(/[;/]|\s{2,}/)).map(t => t.trim()).filter(t => t.replace(/\D/g, "").length > 5))].slice(0, 3);
  const mail = [...new Set([a.Email, ...con.map(c => c.Email)].join(" ").match(/[^\s;,|<>()]+@[^\s;,|<>()]+/g) || [])].slice(0, 2);
  const chi = con.filter(c => c.Nome).map(c => [c.Nome, c.Ruolo].filter(Boolean).join(", ")).slice(0, 2);
  return { tel, mail, chi: chi.length ? chi : ref.slice(0, 1), nomi: con.map(c => c.Nome).filter(Boolean) };
}
const righeRec = a => { const r = recapiti(a); return [r.chi.length ? h("div", null, r.chi.join(" · ")) : null,
  r.tel.length || r.mail.length ? h("div", { class: "azioni" }, r.tel.map(t => h("a", { class: "b", href: "tel:" + t.replace(/[^\d+]/g, "") }, t)), r.mail.map(m => h("a", { class: "b", href: "mailto:" + m, target: "_blank" }, m))) : h("p", { class: "nota" }, "Nessun recapito: cercalo sul sito e aggiungilo con «Modifica dati» dalla scheda azienda.")]; };
const luogo = a => [a.Comune, a.Provincia && !/\([A-Z]{2}\)\s*$/.test(a.Comune || "") && "(" + a.Provincia + ")", a.Regione].filter(Boolean).join(" ");

// ---------- Oggi ----------
function coda(p) {
  const l = p.richiami.map(r => ({ r, a: az(r["ID azienda"]), t: r["Ora inizio"] ? r.Tipo + " alle " + r["Ora inizio"] : /^(Email|LinkedIn)$/.test(r.Tipo) ? r.Tipo : "Richiamo" }));
  return l.concat(G.daContattare(p, extra).map(x => ({ a: x.a, n: x.n, t: (G.eDealer(x.a) ? "Dealer" : "Cliente finale") + " · " + (x.senza ? "recapito da trovare" : x.n ? "tentativo " + (x.n + 1) : "contatto nuovo") })));
}
let ultimaReg = null;
function vOggi(p) {
  const q = coda(p), x = q[0], out = [], ur = ultimaReg && M.Interazioni.find(r => r.ID === ultimaReg);
  if (ur) out.push(h("div", { class: "lista" }, h("div", null, h("span", null, "Ultima registrata: ", h("b", null, nome(ur))), h("div", { class: "azioni" }, Sc.incontro(ur) && btn("Scheda", "", () => SCH.apri(az(ur["ID azienda"]), ur)), btn("Report", "", () => apriReport(ur))))));
  const bz = SCH.bozze(); if (bz.length) out.push(h("section", { class: "sez" }, h("h2", null, B.live ? "Schede non salvate" : "Schede di prova su questo computer"), h("div", { class: "lista" }, bz.slice(0, 6).map(b => h("div", null, h("span", null, h("b", null, az(b.f.az).Azienda), h("br"), it(b.f.data) + " · " + b.f.tipo), h("div", { class: "azioni" }, btn("Apri", "", () => SCH.riprendi(b)), btn("Elimina", "", () => { SCH.butta(b.k); disegna(); })))))));
  if (!G.lavorativo(G.oggi())) out.push(h("p", { class: "nota" }, "Oggi non è un giorno lavorativo: la lista resta pronta."));
  if (x) { const a = x.a, u = p.ultimo[a["ID azienda"]], ritardo = x.r && pd(x.r.Data) < G.oggi();
    out.push(h("section", { class: "card" }, h("div", { class: "tag" }, "Prossima · " + x.t + (ritardo ? " · in ritardo dal " + it(x.r.Data) : "")), h("div", null, h("h3", null, a.Azienda), h("p", { class: "nota" }, [a["Priorità proposta"] && "Priorità " + a["Priorità proposta"], a.Vista, luogo(a)].filter(Boolean).join(" · "))), righeRec(a),
      h("div", null, h("b", null, "Obiettivo: "), x.r ? pulisci(x.r.Obiettivo) || "riprendere il contatto" : G.obiettivo(a)),
      u && h("div", { class: "nota" }, "Ultimo contatto " + it(u.Data) + " · " + u.Tipo + (u.Risultato ? ": " + String(u.Risultato).slice(0, 180) : "")),
      Sc.problemi(a["ID azienda"]).length ? h("div", { class: "lista giallo" }, Sc.problemi(a["ID azienda"]).map(q => rigaProblema(q))) : null,
      btn("Registra l'esito", "p", () => vai("registra", x)),
      x.r && Sc.incontro(x.r) ? btn(Sc.perRif(x.r.ID) ? "Apri la scheda preparata" : "Prepara la scheda incontro", "", () => SCH.apri(a, x.r)) : null,
      h("div", { class: "due" }, btn(x.r && x.r.Tipo === "Email" ? "Ho telefonato" : "Ho mandato un'email", "", () => vai("registra", { ...x, tipo: x.r && x.r.Tipo === "Email" ? "Telefonata" : "Email" })), btn("Sposta a domani", "", e => lavora(e.target, async () => { const d = iso(G.piuLav(G.oggi(), 1)); if (x.r) await B.set("Interazioni", x.r, { Data: d }); else salta(a["ID azienda"]); dico(a.Azienda + ": spostata al " + it(d)); disegna(); })))));
  } else out.push(h("section", { class: "card" }, h("h3", null, "Lista di oggi completata"), h("p", { class: "nota" }, p.nuovi.length ? "Restano " + p.nuovi.length + " aziende da contattare nei prossimi giorni." : "Tutte le aziende A e B in elenco hanno un contatto."), h("div", { class: "azioni" }, p.nuovi.length ? btn("Altri 3 contatti", "", () => { extra = p.nuoviOggi - G.REGOLE.nuoviAlGiorno + 3; disegna(); }) : null, btn("Chiudi la giornata", "n", () => vai("chiusura")))));
  if (q.length > 1) out.push(col(1, h("section", { class: "sez" }, h("h2", null, "Poi"), h("div", { class: "lista" }, q.slice(1).map(y => h("div", null, h("span", null, h("b", null, y.a.Azienda), h("br"), y.t), btn("Apri", "", () => vai("registra", y))))))));
  const g = P.giornoReport(); out.push(col(2, h("div", { class: "lista" }, h("div", null, h("span", null, h("b", null, "Daily report"), h("br"), P.inviato(g) ? "Inviato" : "Entro le 06:30 di domani"), btn("Apri", "", () => { chiude = "g"; vai("chiusura"); })), SE.daInviare().map(x => h("div", null, h("span", null, h("b", null, "Report settimanale"), h("br"), (x.tardi ? "In ritardo, era per il " : "Entro il ") + it(iso(x.entro))), btn("Apri", "", () => { chiude = "s"; SE.azzera(); vai("chiusura"); }))))));
  const tp = Sc.tuttiProblemi(); if (tp.length) out.push(h("section", { class: "sez" }, h("h2", null, "Problemi da risolvere (" + tp.length + ")"), h("div", { class: "lista" }, tp.slice(0, 5).map(q => rigaProblema(q, true)))));
  if (p.demo.length) out.push(h("section", { class: "sez" }, h("h2", null, "Demo di oggi"), h("div", { class: "lista" }, p.demo.map(r => h("div", null, h("span", null, h("b", null, nome(r)), h("br"), [r["Ora inizio"], r.Prodotto].filter(Boolean).join(" · "))))), h("p", { class: "nota" }, "Le demo avranno un'app a parte.")));
  if (p.orfani.length) out.push(h("section", { class: "card giallo" }, h("div", null, h("b", null, p.orfani.length + " aziende senza un prossimo passo."), " Richiami o metti in pausa?"), h("div", { class: "lista" }, p.orfani.slice(0, G.REGOLE.orfaniAlGiorno).map(a => { const u = p.ultimo[a["ID azienda"]];
    return h("div", { class: "pila" }, h("span", null, h("b", null, a.Azienda), h("br"), h("span", { class: "nota" }, it(u.Data) + " · " + u.Tipo + (u.Risultato ? ": " + String(u.Risultato).slice(0, 110) : ""))), h("div", { class: "azioni" },
      btn("Richiama", "", e => lavora(e.target, async () => { const d = iso(G.piuLav(G.oggi(), 1)); await nuovaAtt({ az: a, tipo: "Telefonata", data: d, stato: "Da fare", obiettivo: "Get back in touch" }); dico(a.Azienda + ": richiamo il " + it(d)); disegna(); })),
      btn("Pausa", "", e => lavora(e.target, async () => { await B.set("Aziende", a, { Stato: "In pausa" }); dico(a.Azienda + ": in pausa"); disegna(); })), btn("Apri", "", () => { scheda = a["ID azienda"]; V = "aziende"; disegna(); scrollTo(0, 0); }))); }))));
  return out;
}

// ---------- Registra ----------
async function nuovaAtt(o) {
  await B.fresh("Interazioni"); const ora = o.ora || "", id = B.nextId("Interazioni", "ID", "A-");
  const op = M["Opportunità"].filter(x => x["ID azienda"] === o.az["ID azienda"] && !/^(Vinta|Persa)$/.test(x.Fase));
  await B.add("Interazioni", { ID: id, Registro: "Attività", Data: o.data, "Ora inizio": ora, Stato: o.stato, Tipo: o.tipo, "ID azienda": o.az["ID azienda"], Azienda: o.az.Azienda, Contatto: o.contatto || "", Obiettivo: (ora && o.stato === "Da fare" ? ora + " · " : "") + (o.obiettivo || ""), Esito: o.esito || "", Risultato: o.risultato || "", Responsabile: "Paolo Capelli", "ID opportunità": op.length === 1 ? op[0]["ID opportunità"] : "", Note: o.note || "", "Durata (h)": o.durata || "" }); return id;
}
const ORD = ["Da verificare", "Verificato", "Da contattare", "Contattato"];
function cercaAz(scelta, crea) {
  const i = h("input", { type: "search", placeholder: "Nome, comune o ID", autocomplete: "off" }), l = h("div", { class: "lista", hidden: true });
  const n = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  i.addEventListener("input", () => { const q = n(i.value).split(/\s+/).filter(Boolean); l.hidden = !q.length; if (!q.length) return; const r = M.Aziende.filter(a => { const t = n([a["ID azienda"], a.Azienda, a["Ragione sociale"], a.Comune, a.Provincia].join(" ")); return q.every(x => t.includes(x)); }).slice(0, 12);
    l.replaceChildren(...[...(r.length ? r.map(a => h("div", null, h("span", null, h("b", null, a.Azienda), h("br"), h("span", { class: "nota" }, [luogo(a), a.Stato].filter(Boolean).join(" · "))), btn("Scegli", "", () => scelta(a)))) : [h("div", null, "Nessuna azienda trovata.")]), crea && h("div", null, h("span", null, "Non è in elenco?"), btn("+ Nuova azienda", "", () => VE.nuova(i.value.trim())))].filter(Boolean)); });
  return h("section", { class: "sez" }, campo("Azienda", i), l);
}
function vRegistra(p) {
  if (!ctx) return [h("p", { class: "nota" }, "Cerca l'azienda per registrare un'attività fuori lista."), cercaAz(a => vai("registra", { a }), true)];
  const a = ctx.a, id = a["ID azienda"], vuoti = G.tentativi(M, id), rec = recapiti(a), D = ctx.f = ctx.f || { tipo: ctx.tipo || (ctx.r && G.TIPI.includes(ctx.r.Tipo) ? ctx.r.Tipo : "Telefonata"), data: iso(new Date()), contatto: (ctx.r && ctx.r.Contatto) || rec.nomi[0] || "", testo: "", cons: "", cl: classe(a), motivo: "", esito: "", passi: null, demo: false, prod: [] };
  const primo = t => t === "Email" ? ["Email inviata"] : t === "LinkedIn" ? ["Messaggio LinkedIn inviato", "Non risponde"] : ["Non risponde"], E = [...primo(D.tipo), "Interessato", "Più avanti", "Non interessato"], NE = { "Più avanti": D.tipo === "LinkedIn" ? "Risentire più avanti" : "Richiama più avanti" };
  const inp = (k, pr) => { const e = h("input", { value: D[k], ...pr }); e.addEventListener("input", () => D[k] = e.value); return e; };
  const tipo = sel(G.TIPI, D.tipo); tipo.addEventListener("change", () => { D.tipo = tipo.value; if (primo(tipo.value)[0] !== E[0]) { D.esito = ""; D.passi = null; } disegna(); });
  const scegli = e => { D.esito = e; const x = G.proposta(e, D.tipo, vuoti); D.pausa = !!x.pausa; D.perche = x.perche; D.passi = x.pausa ? [] : [{ tipo: x.tipo, data: x.data, ora: "", testo: x.testo }];
    const br = e === "Interessato" && G.brochure(M, id, ctx.r && ctx.r.ID); if (br) { D.passi.unshift(br); D.perche = "La brochure il prossimo giorno lavorativo, poi l'approfondimento entro una settimana. Se una delle due non serve, premi «Togli»." + (rec.mail.length ? "" : " Manca l'email dell'azienda: aggiungila con «Modifica dati»."); } disegna(); };
  const passo = (s, i) => { const t = sel(G.TIPI, s.tipo), d = h("input", { type: "date", value: s.data }), o = h("input", { type: "time", value: s.ora }), x = h("input", { value: s.testo, placeholder: "Cosa fare" }); t.addEventListener("change", () => s.tipo = t.value); d.addEventListener("input", () => s.data = d.value); o.addEventListener("input", () => s.ora = o.value); x.addEventListener("input", () => s.testo = x.value);
    return h("div", { class: "passo" }, h("div", { class: "due" }, campo("Tipo", t), campo("Data", d), campo("Ora (facoltativa)", o), campo("Cosa fare", x)), h("div", null, btn("Togli", "", () => { D.passi.splice(i, 1); disegna(); }))); };
  const nt = h("textarea", { rows: 5, value: D.testo, placeholder: "Detta, scrivi o incolla il riassunto di Plaud." }); nt.addEventListener("input", () => D.testo = nt.value);
  const nc = h("textarea", { rows: 3, value: D.cons, placeholder: "Your view, next move, risks" }); nc.addEventListener("input", () => D.cons = nc.value);
  const dm = h("input", { type: "checkbox", checked: D.demo }); dm.addEventListener("change", () => { D.demo = dm.checked; disegna(); });
  const pz = h("input", { type: "checkbox", checked: !!D.pausa }); pz.addEventListener("change", () => D.pausa = pz.checked);
  return [h("section", { class: "card" }, h("div", null, h("h3", null, a.Azienda), h("p", { class: "nota" }, [luogo(a), vuoti ? vuoti + " tentativi senza risposta" : ""].filter(Boolean).join(" · "))), righeRec(a), h("div", { class: "due" }, campo("Attività", tipo), campo("Data", inp("data", { type: "date" })), campo("Con chi", inp("contatto")), campo("Durata (h)", inp("durata", { type: "number", min: 0, step: .25, value: D.durata || "" })))),
  col(1, h("section", { class: "sez" }, h("h2", null, "Com'è andata?"), h("div", { class: "due" }, E.map(e => btn(NE[e] || e, "g", () => scegli(e), { "aria-pressed": String(D.esito === e) }))))),
  campo("Fatti emersi", nt), campo("Considerazioni tue, in inglese (non vanno al cliente)", nc),
  col(2, bloccoClasse(a, D)),
  D.esito && h("section", { class: "card" }, h("h2", null, "Prossimo passo"), h("p", { class: "nota" }, D.perche), D.passi.map(passo), h("label", { class: "sp" }, pz, "Metti l'azienda in pausa"), h("div", null, btn("+ Altro passo", "", () => { D.passi.push({ tipo: "Telefonata", data: iso(G.piuLav(G.oggi(), G.REGOLE.richiamoGg)), ora: "", testo: "" }); disegna(); }))),
  h("section", { class: "card" }, h("label", { class: "sp" }, dm, h("span", null, h("b", null, "Ha chiesto una demo."), " Crea una richiesta aperta.")), D.demo && h("div", { class: "due" }, G.PRODOTTI.map(x => { const c = h("input", { type: "checkbox", checked: D.prod.includes(x) }); c.addEventListener("change", () => D.prod = c.checked ? D.prod.concat(x) : D.prod.filter(y => y !== x)); return h("label", { class: "sp" }, c, x.replace(" (RM21 Pro)", "")); }))),
  h("div", { class: "fine" }, btn(ctx.r || p.nuovi.some(n => n.a === a) ? "Salva e vai alla prossima" : "Salva", "n g", e => lavora(e.target, () => salva(a, D, vuoti))), Sc.INCONTRI.includes(D.tipo) && btn("Salva e compila la scheda incontro", "p", e => lavora(e.target, async () => { await salva(a, D, vuoti); const r = M.Interazioni.find(x => x.ID === D.fatto); if (r) SCH.apri(a, r); })), btn("Annulla", "", () => vai("oggi")))];
}
async function salva(a, D, vuoti) {
  if (!D.esito) throw Error("scegli com'è andata"); if (!pd(D.data)) throw Error("manca la data"); if (pd(D.data) > G.oggi()) throw Error("la data è nel futuro: usa il prossimo passo"); if (D.passi.some(s => !pd(s.data))) throw Error("manca la data del prossimo passo"); if (D.demo && !D.prod.length) throw Error("indica almeno un prodotto per la demo");
  const cam = cambi(a, D.cl); if (cam.testo && !D.motivo.trim()) { D.apri = true; disegna(); throw Error("scrivi il motivo del cambio di classificazione"); }
  const nota = [D.cons.trim() && "Considerations: " + D.cons.trim(), cam.testo && "Classificazione: " + cam.testo + ". Motivo: " + D.motivo.trim()].filter(Boolean).join("\n");
  const no = D.esito === "Non risponde", base = no ? "Non risponde (tentativo " + (vuoti + 1) + " di " + (D.tipo === "LinkedIn" ? 2 : G.REGOLE.tentativi) + ")" : G.inviato(D.esito) ? D.esito : "", ris = [base, D.testo.trim()].filter(Boolean).join(". ") || D.esito;
  let id = D.fatto; const r = ctx.r;
  if (!id) { if (r && r.Registro === "Attività") { await B.set("Interazioni", r, { Data: D.data, Stato: "Fatta", Tipo: D.tipo, Contatto: D.contatto, Esito: G.ESITO[D.esito], Risultato: ris, "Durata (h)": D.durata || "", Note: [r.Note, nota].filter(Boolean).join("\n") }); id = r.ID; }
    else { id = await nuovaAtt({ az: a, tipo: D.tipo, data: D.data, stato: "Fatta", contatto: D.contatto, obiettivo: r ? pulisci(r.Obiettivo) : "First contact", esito: G.ESITO[D.esito], risultato: ris, durata: D.durata, note: nota }); if (r) { await B.set("Interazioni", r, { Stato: "Fatta" }); const q = Sc.perRif(r.ID); if (q) await B.set("Interazioni", q, { "ID collegato": id }); } } D.fatto = id; }
  while (D.passi.length) { const s = D.passi[0]; await nuovaAtt({ az: a, tipo: s.tipo, data: s.data, ora: s.ora, stato: "Da fare", contatto: D.contatto, obiettivo: s.testo, note: "Da " + id }); D.passi.shift(); }
  if (D.demo && !D.rd) { await B.fresh("Richieste demo"); D.rd = B.nextId("Richieste demo", "ID richiesta", "RD-"); const op = M["Opportunità"].filter(x => x["ID azienda"] === a["ID azienda"] && !/^(Vinta|Persa)$/.test(x.Fase)); await B.add("Richieste demo", { "ID richiesta": D.rd, Data: D.data, "ID azienda": a["ID azienda"], Azienda: a.Azienda, Tipo: /Golf|Sviluppi/.test(a.Vista) ? "Cliente" : "Dealer", Contatto: D.contatto, Prodotti: D.prod, Note: D.testo.trim(), Stato: "Aperta", Origine: id, Provincia: a.Provincia, "ID opportunità": op.length === 1 ? op[0]["ID opportunità"] : "" }); }
  const ch = { "Ultimo contatto": D.data }, i = ORD.indexOf(a.Stato || "Da verificare"); Object.assign(ch, cam.ch); if (D.pausa) ch.Stato = "In pausa"; else if (!cam.ch.Stato && !no && i >= 0 && i < 3) ch.Stato = "Contattato"; if (no) delete ch["Ultimo contatto"]; if (Object.keys(ch).length) await B.set("Aziende", a, ch);
  ultimaReg = id; dico(a.Azienda + ": registrata" + (D.pausa ? ", in pausa" : "") + (B.live ? "" : " (prova)")); vai("oggi");
}

// ---------- Classificazione ----------
let kl = null;
const lista = s => String(s || "").split(/\s*,\s*/).filter(Boolean);
const classe = a => ({ p: a["Priorità proposta"] || "", r: a.Ruolo || "", s: a.Stato || "", i: a["Prodotto interesse"] || "", m: lista(a.Marchi) });
function cambi(a, c) {
  const o = classe(a), ch = {}, t = []; const cfr = (k, n, f) => { if (c[k] !== o[k]) { ch[f] = c[k]; t.push(n + " da " + (o[k] || "vuoto") + " a " + (c[k] || "vuoto")); } };
  cfr("p", "priorità", "Priorità proposta"); cfr("r", "ruolo", "Ruolo"); cfr("s", "stato", "Stato"); cfr("i", "prodotto d'interesse", "Prodotto interesse");
  if (ch.Ruolo && G.RUOLO[ch.Ruolo] && G.RUOLO[ch.Ruolo] !== a.Vista) ch.Vista = G.RUOLO[ch.Ruolo];
  const pi = c.m.filter(x => !o.m.includes(x)), me = o.m.filter(x => !c.m.includes(x)); if (pi.length || me.length) { ch.Marchi = c.m.slice(); t.push("marchi " + [pi.length && "+ " + pi.join(", "), me.length && "– " + me.join(", ")].filter(Boolean).join(" ")); }
  return { ch, testo: t.join("; ") };
}
function bloccoClasse(a, D, azione) {
  const c = D.cl, con = (l, v) => l.includes(v) ? l : [v].concat(l), s = (k, l) => { const e = sel(con(l, c[k]), c[k]); e.addEventListener("change", () => c[k] = e.value); return e; };
  const mo = h("input", { value: D.motivo, placeholder: "Es. decide a marzo, budget confermato" }); mo.addEventListener("input", () => D.motivo = mo.value);
  const d = h("details", { class: "card", open: !!D.apri }, h("summary", { style: "min-height:32px;font-weight:700;cursor:pointer" }, azione ? "Classificazione" : "È cambiato qualcosa sull'azienda?"),
    h("div", { class: "sez" }, h("div", { class: "due" }, campo("Priorità", s("p", ["A", "B", "C"])), campo("Stato", s("s", G.STATI)), ), campo("Ruolo", s("r", Object.keys(G.RUOLO))), campo("Prodotto d'interesse", s("i", G.PRODOTTI.map(x => x.replace(" (RM21 Pro)", "")))),
      h("b", { style: "font-size:14px" }, "Marchi che tratta o usa"), h("div", { class: "due" }, [...new Set(G.MARCHI.concat(c.m))].map(x => { const k = h("input", { type: "checkbox", checked: c.m.includes(x) }); k.addEventListener("change", () => c.m = k.checked ? c.m.concat(x) : c.m.filter(y => y !== x)); return h("label", { class: "sp" }, k, x); })),
      campo("Motivo del cambio", mo), azione && h("div", null, azione)));
  d.addEventListener("toggle", () => D.apri = d.open); return d;
}

// ---------- Report ----------
function foglio(titolo, costruisci, avviso) {
  let cli = false; const f = h("div", { class: "foglio", contentEditable: "true", role: "textbox", "aria-multiline": "true", "aria-label": "Testo modificabile" });
  const riempi = () => { f.replaceChildren(...costruisci(cli).flat().filter(Boolean)); av.hidden = !cli; vi.setAttribute("aria-pressed", String(!cli)); vc.setAttribute("aria-pressed", String(cli)); };
  const chiudi = () => { ov.remove(); document.body.classList.remove("rep"); }, vi = btn("Interno", "", () => { cli = false; riempi(); }), vc = btn("Per il cliente", "", () => { cli = true; riempi(); }), av = h("p", { class: "nota", hidden: true }, avviso);
  const ov = h("div", { id: "report", role: "dialog", "aria-modal": "true", "aria-label": titolo }, h("div", { class: "bar" }, h("div", { class: "azioni" }, vi, vc, btn("Copia", "n", async e => { const t = f.innerText; try { await navigator.clipboard.writeText(t); } catch (x) { const z = h("textarea", { value: t }); ov.append(z); z.select(); document.execCommand("copy"); z.remove(); } e.target.textContent = "Copiato"; setTimeout(() => e.target.textContent = "Copia", 1500); }), btn("Stampa o PDF", "", () => print()), btn("Chiudi", "", chiudi)), av), f);
  ov.addEventListener("keydown", e => { if (e.key === "Escape") chiudi(); }); document.body.append(ov); document.body.classList.add("rep"); riempi(); vi.focus();
}
function apriReport(r) {
  const passi = M.Interazioni.filter(x => new RegExp("(^|\\n)Da " + r.ID + "($|\\n)").test(x.Note || "")), rd = M["Richieste demo"].filter(x => x.Origine === r.ID), a = az(r["ID azienda"]);
  foglio("Report attività", cli => { const cons = P.consid(r), note = String(r.Note || "").split("\n").filter(x => !/^Da [A-Z]+-\d+$/.test(x)).join("\n"), dur = r["Durata (h)"] ? Math.round(+String(r["Durata (h)"]).replace(",", ".") * 60) : 0;
    return [CF.testa({ tipo: "Report " + (r.Tipo || "attività").toLowerCase().replace("linkedin", "LinkedIn"), azienda: a.Azienda, sotto: luogo(a), fatti: [["Data", it(r.Data) + (r["Ora inizio"] ? ", ore " + r["Ora inizio"] : "")], ["Con chi", r.Contatto], !cli && ["Esito", r.Esito], !cli && dur && ["Durata", dur < 60 ? dur + " min" : String(Math.round(dur / 6) / 10).replace(".", ",") + " h"], !cli && ["Riferimento", r.ID]] }),
      h("div", { class: "corpo" }, [CF.sez("Obiettivo", pulisci(r.Obiettivo)), CF.evid("Cosa è emerso", r.Risultato), CF.sez("Demo richiesta", rd.map(x => String(x.Prodotti).replace(/ \(RM21 Pro\)/g, "")).join("\n")),
        CF.passi("Prossimi passi", passi.map(x => ({ d: x.Data, ora: x["Ora inizio"], t: x.Tipo, s: cli ? "" : pulisci(x.Obiettivo) }))),
        !cli ? CF.interno(cons ? "Considerazioni" : "Note", note.replace(/^Considerations: /m, "")) : [], cli ? CF.firma() : null].flat())]; },
    "Rileggi prima di inviarlo: nelle attività registrate con l'app precedente i fatti possono contenere anche tue valutazioni. Puoi correggere il testo qui.");
}
const copia = async (t, b) => { try { await navigator.clipboard.writeText(t); } catch (e) { const x = h("textarea", { value: t }); document.body.append(x); x.select(); document.execCommand("copy"); x.remove(); } const o = b.textContent; b.textContent = "Copiato"; setTimeout(() => b.textContent = o, 1500); };
const CF = Cf.crea({ h, it, pd });
const VE = Ve.crea({ h, btn, col, campo, sel, az, luogo, it, dico, lavora, cercaAz, vai, nuovaAtt, disegna: () => disegna(), apriAz: id => apriAz(id) });
const SE = Se.crea({ h, btn, col, campo, sel, it, dico, lavora, copia, disegna: () => disegna() });
const CA = Ca.crea({ h, btn, az, dico, lavora, disegna: () => disegna(), su: () => { const c = document.querySelector("#vista .col"); if (c) c.scrollTop = 0; scrollTo(0, 0); }, apriOpp: o => VE.apri(o) });
const SCH = Sc.crea({ h, btn, col, campo, sel, az, luogo, it, dico, lavora, disegna: () => disegna(), vai, nuovaAtt, pulisci, foglio, carta: CF, nomi: a => recapiti(a).nomi, azienda: id => apriAz(id) });
function apriAz(id) { scheda = id; ctx = null; V = "aziende"; disegna(); scrollTo(0, 0); }
const chi = p => p.chi === "Noi" ? "noi" : (p.chi || "").toLowerCase();
const rigaProblema = (p, n) => h("div", null, h("span", null, n && [h("b", null, az(p.az).Azienda), h("br")], p.t, h("br"), h("span", { class: "nota" }, [p.st, chi(p) && "se ne occupa: " + chi(p), p.entro && "entro il " + it(p.entro) + (pd(p.entro) < G.oggi() ? " (scaduto)" : "")].filter(Boolean).join(" · "))), n && btn("Apri", "", () => apriAz(p.az)));

// ---------- Aziende ----------
// Modifica dei dati aziendali e dei contatti: si salvano solo i campi cambiati
let mod = null;
const CA1 = [["Azienda", "Nome"], ["Ragione sociale", "Ragione sociale"], ["Indirizzo", "Indirizzo"], ["CAP", "CAP"], ["Comune", "Comune"], ["Provincia", "Provincia (sigla)"], ["Regione", "Regione"]];
const CA2 = [["Telefono", "Telefono", "tel"], ["Email", "Email", "email"], ["Sito web", "Sito web", "url"], ["PEC / Codice SDI", "PEC / Codice SDI"], ["Partita IVA", "Partita IVA"], ["Codice fiscale", "Codice fiscale"]];
const CC = [["Nome", "Nome e cognome"], ["Ruolo", "Ruolo"], ["Telefono", "Telefono", "tel"], ["Email", "Email", "email"]];
const mostra = v => v == null ? "" : String(v);
function apriModifica(a) { const con = M.Contatti.filter(c => c["ID azienda"] === a["ID azienda"]); mod = { id: a["ID azienda"], a: {}, c: con.map(c => ({ id: c._id, v: {} })) }; disegna(); const i = document.querySelector("#vista input"); if (i) i.focus(); }
async function salvaModifica() {
  const pul = (o, riga) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v).trim()]).filter(([k, v]) => v !== mostra(riga[k]).trim())), id = mod.id;
  if ("Azienda" in mod.a && !mod.a.Azienda.trim()) throw Error("il nome dell'azienda non può essere vuoto");
  for (const v of [mod.a, ...mod.c.map(c => c.v)]) if (v.Email && v.Email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+/.test(v.Email.trim())) throw Error("controlla l'email " + v.Email.trim());
  if (mod.a["Partita IVA"] && mod.a["Partita IVA"].trim() && /^(IT)?[\s\d]*$/i.test(mod.a["Partita IVA"].trim()) && mod.a["Partita IVA"].replace(/\D/g, "").length !== 11) throw Error("la partita IVA deve avere 11 cifre");
  await B.fresh("Aziende"); await B.fresh("Contatti"); const a = az(id), ch = pul(mod.a, a); if (!a._id) throw Error("azienda non trovata nella Base"); let n = 0;
  if (ch.Provincia) ch.Provincia = ch.Provincia.toUpperCase();
  for (const x of mod.c) { const c = M.Contatti.find(y => y._id === x.id); if (!c) continue; const cc = pul(x.v, c); if ("Nome" in cc && !cc.Nome) throw Error("il nome del contatto non può essere vuoto"); if (cc.Ruolo) cc.Ruolo = [cc.Ruolo.replace(/,/g, " /")]; if (Object.keys(cc).length) { await B.set("Contatti", c, cc); n += Object.keys(cc).length; } }
  if (Object.keys(ch).length) { await B.set("Aziende", a, ch); n += Object.keys(ch).length; }
  // Il nome è ripetuto nelle altre tabelle: lo si allinea anche lì
  if (ch.Azienda) for (const t of ["Contatti", "Interazioni", "Opportunità"]) for (const x of M[t].filter(y => y["ID azienda"] === id && y.Azienda !== ch.Azienda)) await B.set(t, x, { Azienda: ch.Azienda });
  if (!n) throw Error("non hai cambiato nulla"); mod = null; dico("Dati aggiornati" + (B.live ? "" : " (prova)")); disegna(); scrollTo(0, 0);
}
function vModifica(a) {
  const con = M.Contatti.filter(c => c["ID azienda"] === mod.id), leg = (o, riga, [k, t, tipo]) => { const e = h("input", { type: tipo === "url" ? "text" : tipo || "text", value: k in o ? o[k] : mostra(riga[k]) }); e.addEventListener("input", () => o[k] = e.value); return campo(t, e); };
  const pers = [...new Set(["", ...G.PERSONE, a.Responsabile || ""])], rs = sel(pers, "Responsabile" in mod.a ? mod.a.Responsabile : a.Responsabile || ""); rs.addEventListener("change", () => mod.a.Responsabile = rs.value);
  const nt = h("textarea", { rows: 6, value: "Dettagli commerciali" in mod.a ? mod.a["Dettagli commerciali"] : mostra(a["Dettagli commerciali"]) }); nt.addEventListener("input", () => mod.a["Dettagli commerciali"] = nt.value);
  return [h("section", { class: "card" }, h("div", null, h("h2", null, "Modifica dati"), h("p", { class: "nota" }, a["ID azienda"] + " · " + a.Azienda)), leg(mod.a, a, CA1[0]), leg(mod.a, a, CA1[1]), leg(mod.a, a, CA1[2]), h("div", { class: "due" }, leg(mod.a, a, CA1[3]), leg(mod.a, a, CA1[4])), h("div", { class: "due" }, leg(mod.a, a, CA1[5]), leg(mod.a, a, CA1[6])), campo("Chi la segue", rs)),
  col(1, h("section", { class: "card" }, h("h2", null, "Recapiti e dati fiscali"), CA2.map(x => leg(mod.a, a, x)), campo("Dettagli commerciali", nt))),
  col(2, h("section", { class: "card" }, h("h2", null, "Contatti"), con.length ? con.map(c => { const s = mod.c.find(x => x.id === c._id) || (mod.c.push({ id: c._id, v: {} }), mod.c.at(-1)); return h("div", { class: "passo" }, leg(s.v, c, CC[0]), leg(s.v, c, CC[1]), h("div", { class: "due" }, leg(s.v, c, CC[2]), leg(s.v, c, CC[3]))); }) : h("p", { class: "nota" }, "Nessun contatto: aggiungilo dalla scheda con «+ Nuovo contatto»."))),
  h("div", { class: "fine" }, btn("Salva le modifiche", "n g", e => lavora(e.target, salvaModifica)), btn("Annulla", "", () => { mod = null; disegna(); }))];
}
function vAziende() {
  if (!scheda) return [cercaAz(a => { scheda = a["ID azienda"]; disegna(); scrollTo(0, 0); }, true), btn("+ Nuova azienda", "", () => VE.nuova())];
  if (mod && mod.id === scheda) return vModifica(az(scheda)); mod = null;
  const a = az(scheda), id = scheda, l = M.Interazioni.filter(r => r["ID azienda"] === id).sort((x, y) => (pd(y.Data) || 0) - (pd(x.Data) || 0)), ap = l.filter(r => r.Registro !== "Scheda incontro" && /^(Da fare|Da confermare|Confermata)$/.test(r.Stato)).reverse(), at = new Set(l.filter(r => r.Registro === "Attività" && r.Stato === "Fatta").map(r => r.Data)), fa = l.filter(r => r.Stato === "Fatta" && r.Registro !== "Scheda incontro" && !(r.Registro === "Appuntamento" && at.has(r.Data))), pb = Sc.problemi(id), si = Sc.schedeDi(id), op = M["Opportunità"].filter(o => o["ID azienda"] === id), con = M.Contatti.filter(c => c["ID azienda"] === id);
  const f = {}; const fi = (k, t, p) => campo(t, f[k] = h("input", p));
  const dt = h("details", null, h("summary", { style: "min-height:44px;font-weight:600;cursor:pointer" }, "+ Nuovo contatto"), h("div", { class: "due" }, fi("Nome", "Nome e cognome"), fi("Ruolo", "Ruolo"), fi("Email", "Email", { type: "email" }), fi("Telefono", "Telefono", { type: "tel" })), h("div", { style: "margin-top:10px" }, btn("Aggiungi", "n", e => lavora(e.target, async () => { const n = f.Nome.value.trim(); if (!n) throw Error("scrivi il nome"); if (con.some(c => String(c.Nome).toLowerCase() === n.toLowerCase())) throw Error("contatto già presente"); await B.fresh("Contatti"); await B.add("Contatti", { "ID contatto": B.nextId("Contatti", "ID contatto", "C-"), "ID azienda": id, Azienda: a.Azienda, Nome: n, Ruolo: f.Ruolo.value.trim() ? [f.Ruolo.value.trim().replace(/,/g, " /")] : "", Email: f.Email.value.trim(), Telefono: f.Telefono.value.trim(), Principale: "No" }); dico("Contatto aggiunto"); disegna(); }))));
  const K = kl && kl.id === id ? kl : (kl = { id, cl: classe(a), motivo: "" });
  const sc = btn("Salva classificazione", "n", e => lavora(e.target, async () => { const c = cambi(a, K.cl); if (!c.testo) throw Error("non hai cambiato nulla"); if (!K.motivo.trim()) throw Error("scrivi il motivo");
    await B.set("Aziende", a, c.ch); const u = fa[0], riga = "Classificazione: " + c.testo + ". Motivo: " + K.motivo.trim() + " (" + it(iso(new Date())) + ")";
    if (u) await B.set("Interazioni", u, { Note: [u.Note, riga].filter(Boolean).join("\n") }); else await B.set("Aziende", a, { "Motivo priorità": [a["Motivo priorità"], riga].filter(Boolean).join("\n") }); kl = null; dico("Classificazione aggiornata"); disegna(); }));
  return [btn("← Cerca un'altra azienda", "", () => { scheda = null; disegna(); }), h("section", { class: "card" }, h("div", null, h("h3", null, a.Azienda), h("p", { class: "nota" }, [id, a["Priorità proposta"] && "Priorità " + a["Priorità proposta"], a.Vista, luogo(a), G.collega(a) && "seguita da " + G.collega(a)].filter(Boolean).join(" · "))), righeRec(a), btn("Modifica dati", "", () => apriModifica(a)), bloccoClasse(a, K, sc), btn("Registra un'attività", "p", () => vai("registra", { a })), btn("Nuova scheda incontro", "", () => SCH.apri(a)), dt),
  col(1, h("i", { hidden: true })), pb.length ? h("section", { class: "sez" }, h("h2", null, "Problemi aperti"), h("div", { class: "lista giallo" }, pb.map(q => rigaProblema(q)))) : null,
  si.length ? h("section", { class: "sez" }, h("h2", null, "Schede incontro"), h("div", { class: "lista" }, si.map(r => h("div", null, h("span", null, h("b", null, it(r.Data) + " · " + r.Tipo), h("br"), h("span", { class: "nota" }, r.ID + " · " + ({ "Fatta": "completata", "Da fare": "preparata" }[r.Stato] || "bozza"))), h("div", { class: "azioni" }, btn("Apri", "", () => SCH.apri(a, null, r)), btn("Scheda", "", () => SCH.report(r))))))) : null,
  h("section", { class: "sez" }, h("h2", null, "Opportunità"), op.length ? h("div", { class: "lista" }, op.map(VE.riga)) : null, btn("+ Nuova opportunità", "", () => VE.apri(null, a))),
  ap.length ? h("section", { class: "sez" }, h("h2", null, "Da fare"), h("div", { class: "lista" }, ap.map(r => h("div", null, h("span", null, h("b", null, it(r.Data) + (r["Ora inizio"] ? " " + r["Ora inizio"] : "") + " · " + r.Tipo), h("br"), pulisci(r.Obiettivo)), r.Registro === "Demo" ? null : h("div", { class: "azioni" }, btn("Registra", "", () => vai("registra", { a, r })), Sc.incontro(r) && btn(Sc.perRif(r.ID) ? "Scheda" : "Prepara scheda", "", () => SCH.apri(a, r))))))) : null,
  col(2, h("section", { class: "sez" }, h("h2", null, "Storico"), fa.length ? h("div", { class: "card", style: "gap:0" }, fa.map(r => h("div", { class: "tempo" }, h("b", null, it(r.Data) + " · " + r.Tipo + (r.Esito ? " · " + r.Esito : "")), [r.Contatto, r.Risultato, r.Note].filter(Boolean).join("\n"), h("div", { class: "azioni" }, btn("Report", "", () => apriReport(r)), Sc.incontro(r) && !Sc.perRif(r.ID) && btn("Crea scheda incontro", "", () => SCH.apri(a, r)))))) : h("p", { class: "nota" }, "Nessuna attività registrata.")))];
}

// ---------- Chiusura ----------
let R = null;
function vChiusura(p) {
  const w = SE.daInviare().length, sc = (k, t) => btn(t, "", () => { chiude = k; disegna(); scrollTo(0, 0); }, { "aria-pressed": String(chiude === k) }), testa = h("div", { class: "due" }, sc("g", "Giornata"), sc("s", "Settimana" + (w ? " (" + w + ")" : "")));
  return [testa, ...(chiude === "s" ? SE.vista() : vGiornata(p))];
}
function vGiornata(p) {
  const q = coda(p), imp = p.fattiOggi.filter(r => r.Esito === "Impegno ottenuto").length, dom = G.piuLav(G.oggi(), 1), rd = M.Interazioni.filter(r => r.Registro !== "Scheda incontro" && /^(Da fare|Da confermare|Confermata)$/.test(r.Stato) && iso(pd(r.Data) || new Date(0)) === iso(dom)).length;
  const num = (n, t) => h("div", { class: "card", style: "gap:2px;padding:13px" }, h("b", { style: "font-size:23px" }, n), h("span", { class: "nota" }, t));
  if (!R) { const g = P.giornoReport(); R = { g, cash: "", ...P.daily(g, 0) }; }
  const T = {}, ck = [!R.tgt && "target del mese mancante in Parametri", !R.v.res && "nessuna attività nel giorno", "traduci in inglese i testi in italiano", "Updated Business Judgment: scrivi tu il giudizio"].filter(Boolean);
  const gi = h("input", { type: "date", value: iso(R.g) }); gi.addEventListener("change", () => { if (pd(gi.value)) { R = { g: pd(gi.value), ...P.daily(pd(gi.value), 0) }; disegna(); } });
  const campi = P.CAMPI.map(([k, t, l]) => { const e = T[k] = l ? h("textarea", { rows: Math.min(9, String(R.v[k]).split("\n").length + 2), value: R.v[k] }) : h("input", { value: R.v[k] }); e.addEventListener("input", () => R.v[k] = e.value); const cp = btn("Copia", "", ev => copia(e.value, ev.target)); e.setAttribute("aria-label", t); return l ? h("div", { class: "sez" }, h("div", { class: "riga c" }, h("b", null, t), cp), e) : h("div", { class: "breve" }, h("b", null, t.replace(" (USD)", " $")), e, cp); });
  const inv = P.inviato(R.g);
  return [h("div", { style: "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px" }, num(p.nuoviOggi + " di " + G.REGOLE.nuoviAlGiorno, "contatti nuovi: " + p.dealerOggi + " dealer, " + p.clientiOggi + (p.clientiOggi === 1 ? " cliente" : " clienti")), num(p.richFatti + " di " + (p.richFatti + p.richiami.length), "richiami"), num(String(imp), "impegni ottenuti")),
  p.richiami.length ? h("section", { class: "sez" }, h("h2", null, "Rimasti da fare"), h("div", { class: "lista" }, p.richiami.map(r => h("div", null, h("span", null, h("b", null, nome(r)), h("br"), r.Tipo + (pulisci(r.Obiettivo) ? ": " + pulisci(r.Obiettivo).slice(0, 80) : "")), btn("A domani", "", e => lavora(e.target, async () => { await B.set("Interazioni", r, { Data: iso(dom) }); disegna(); })))))) : null,
  h("section", { class: "card" }, h("h2", null, "Prossimo giorno di lavoro"), h("div", null, dom.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }) + ": " + rd + (rd === 1 ? " cosa" : " cose") + " in agenda e " + G.REGOLE.nuoviAlGiorno + " contatti nuovi: " + G.REGOLE.dealerAlGiorno + " dealer e " + (G.REGOLE.nuoviAlGiorno - G.REGOLE.dealerAlGiorno) + " clienti finali.")),
  h("section", { class: "card giallo" }, h("h2", null, "Daily report FJD"), h("div", null, inv ? "Già segnato come inviato." : "Da inviare in Lark entro le 06:30 del giorno dopo."), campo("Giorno del report", gi), h("p", { class: "nota" }, "Da controllare: " + ck.join(" · ") + ".")),
  col(1, h("section", { class: "card" }, campi.slice(0, 9))), col(2, h("section", { class: "card" }, campi.slice(9))), h("div", { class: "fine" }, h("div", { class: "due" }, btn("Copia tutto", "", e => copia(P.CAMPI.map(c => c[1] + "\n" + R.v[c[0]]).join("\n\n"), e.target)), btn("Ricalcola", "", () => { R = null; disegna(); })),
    btn("Segna come inviato", "n", e => lavora(e.target, async () => { const n = P.CAMPI.map(c => c[1]), o = { "Data invio": it(iso(new Date())), "Giorno del report": it(iso(R.g)), "Cambio EUR→USD": String(R.rate || "").replace(".", ",") }; n.forEach((c, i) => o[c] = R.v[P.CAMPI[i][0]]); if (inv) await B.set("Daily inviati", inv, o); else await B.add("Daily inviati", o); dico("Daily segnato come inviato"); disegna(); })))];
}

const cru = async () => { if (await K.cruscotto() < 0) { clearTimeout(tC); tC = setTimeout(cru, 6e4); } };
let tC, letto = Date.now();
// Su PC la videata è divisa in colonne che scorrono da sole; nel pannello stretto le colonne si accodano.
function impagina(l) { const m = $("vista"), c = [], top = {}; m.querySelectorAll(".col").forEach((x, i) => top[i] = x.scrollTop); let n = 0; const vf = V + (scheda || "") + chiude; for (const e of l) { if (e.dataset && e.dataset.c != null) n = +e.dataset.c; (c[n] = c[n] || h("div", { class: "col" })).append(e); }
  const k = c.filter(Boolean); m.className = "n" + k.length; m.replaceChildren(...k); if (impagina.vf === vf) k.forEach((x, i) => x.scrollTop = top[i] || 0); impagina.vf = vf; }
// Pagina lasciata aperta: rilegge i dati solo quando non c'è un modulo in compilazione.
async function aggiorna() { if (V !== "oggi" || document.hidden || !B.live) return; letto = Date.now(); try { for (const t of ["Interazioni", "Opportunità", "Daily inviati", "Report inviati"]) await B.fresh(t); if (V === "oggi") disegna(); } catch (e) { console.warn(e); } }
// Weekly call: apre subito con i dati in memoria e li rilegge dalla Base.
async function rileggi() { if (!B.live) return; try { for (const t of ["Interazioni", "Opportunità", "Aziende", "Temi Kea", "Parametri"]) await B.fresh(t); if (V === "call") disegna(); } catch (e) { console.warn(e); } }
function creaPagina() { document.querySelector("header").hidden = true; $("barra").hidden = true; $("vista").replaceChildren(h("section", { class: "card" }, h("h3", null, "CRM quotidiano"), h("div", null, "Collegato alla Base. Aggiungilo alla pagina per usarlo dalla barra a sinistra."), btn("Aggiungi alla pagina", "p", e => lavora(e.target, async () => { await B.aggiungiPagina(); })))); }
function disegna() { const p = G.piano(M, saltati()); testata(p); const f = { oggi: vOggi, registra: vRegistra, aziende: vAziende, chiusura: vChiusura, pipeline: VE.vista, call: CA.vista, nuova: VE.vNuova, scheda: SCH.vista }[V]; impagina(f(p).flat().filter(Boolean)); clearTimeout(tC); tC = setTimeout(cru, 8000); }
document.querySelectorAll("#schede button").forEach(b => b.addEventListener("click", () => { if (b.dataset.v === "chiusura") { R = null; chiude = "g"; SE.azzera(); } if (b.dataset.v === "pipeline") VE.chiudi(); if (b.dataset.v === "call") { CA.azzera(); rileggi(); } scheda = null; mod = null; vai(b.dataset.v); }));
try { await B.load(); if (B.daAggiungere()) creaPagina(); else { disegna(); setInterval(aggiorna, 18e5); document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - letto > 3e5) aggiorna(); }); } window.__crm = { B, G, P, M, K }; }
catch (e) { console.error(e); $("vista").replaceChildren(h("p", null, "Non riesco a leggere la Base: " + (e && e.message || e))); }
