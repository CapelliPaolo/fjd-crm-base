// Pipeline (opportunità) e nuova azienda.
// Vista principale: lista per scadenza del prossimo passo, con la striscia «Da sistemare»; il Kanban è solo una vista.
import * as B from "./base.js?v=12291100";
import * as G from "./regole.js?v=12291100";
import * as K from "./calcoli.js?v=12291100";
import { PROB } from "./report.js?v=12291100";
const { M, iso, pd, num } = B, Q = ["Ruolo", "Problema", "Soluzione attuale", "Capacità assistenza", "Decisore", "Budget e modalità", "Tempi"];
export const CF = "Data cambio fase";
export function crea(u) {
  const { h, btn, col, campo, sel, az, luogo, it, dico, lavora, cercaAz } = u, eur = n => "€ " + Math.round(n).toLocaleString("it-IT", { useGrouping: "always" }); let F = null, N = null;
  const leg = (D, k, p, el) => { const e = h(el || "input", { value: D[k] ?? "", ...p }); e.addEventListener("input", () => D[k] = e.value); return e; };
  const scelta = (D, k, l, f) => { const v = D[k] || "", e = sel(l.includes(v) ? l : [v].concat(l), v); e.addEventListener("change", () => { D[k] = e.value; f && u.disegna(); }); return e; };
  const ME = "Paolo Capelli", mia = G.mia; let aperti = { p: 1, q: 0, n: 0, s: 0 };
  const det = (k, t, x) => { const d = h("details", { class: "card", open: !!aperti[k] }, h("summary", { class: "som" }, t), x); d.addEventListener("toggle", () => aperti[k] = d.open); return d; };
  let modo = "lista", filtro = "mie", fix = "", fx = null, FX = null;
  const pn = s => String(s || "").replace(/\s*\(RM21 Pro\)/i, ""), nome = o => az(o["ID azienda"]).Azienda || o["ID azienda"];
  const gg = d => Math.round((G.oggi() - d) / 864e5), dIso = s => { const d = pd(s); return d ? iso(d) : ""; };
  const ferma = o => { const d = pd(o["Data prossima azione"]); return !d ? "nessun prossimo passo" : d < G.oggi() ? "prossimo passo scaduto il " + it(o["Data prossima azione"]) : ""; };
  const inFase = o => { const d = pd(o[CF]); return d ? Math.max(0, gg(d)) : null; };
  const conOfferta = o => /^(Offerta|Negoziazione)$/.test(o.Fase), eDealer = a => /Dealer|Distributore/i.test(a.Ruolo || "") || /^(Dealer territoriali|Distributori nazionali)$/.test(a.Vista || "");
  const FIX = [["valore", "Offerta senza valore", o => conOfferta(o) && !K.val(o), "r"], ["dealer", "Dealer da indicare", o => !o["ID dealer"] && !eDealer(az(o["ID azienda"])), "y"], ["chiusura", "Chiusura prevista mancante", o => !pd(o["Chiusura prevista"]), "y"],
    ["passo", "Prossimo passo scaduto o assente", o => !!ferma(o), "r"], ["ferme", "Ferme in fase da più di 30 gg", o => (inFase(o) ?? 0) > 30, "k"],
    ["qualifica", "Qualifica incompleta", o => !/^Qualificato/.test(o.Qualifica || ""), "k"]];
  const riga = o => { const f = K.aperta(o) && mia(o) && ferma(o); return h("div", null, h("span", null, h("b", null, nome(o)), h("br"), [pn(o["Prodotto principale"]), K.val(o) ? eur(K.val(o)) : "nessun preventivo", !K.aperta(o) && o.Fase, !mia(o) && "segue " + o.Responsabile].filter(Boolean).join(" · "), h("br"), h("span", { class: "nota" }, f ? h("b", { style: "color:#8A1C1C" }, f) : o["Prossima azione"] ? [it(o["Data prossima azione"]), o["Prossima azione"]].filter(Boolean).join(": ") : "")), btn("Apri", "", () => apri(o))); };
  function apri(o, a) {
    const n = { Fase: "Qualificata", Canale: "Diretto", "Quantità": 1, "ID azienda": a ? a["ID azienda"] : "", Segnalatore: a ? a.Segnalatore || "" : "", "Prodotto principale": "", Contatto: a ? (M.Contatti.find(c => c["ID azienda"] === a["ID azienda"] && c.Nome) || {}).Nome || "" : "", Email: a ? a.Email || "" : "", Telefono: a ? a.Telefono || "" : "" };
    F = { o: o || null, d: o ? { ...o } : n, agenda: null }; if (F.d["Valore (€)"] === 0) F.d["Valore (€)"] = ""; fx = null; FX = null; u.vai("pipeline");
  }
  const apriCon = (o, fase) => { apri(o); F.d.Fase = fase; u.disegna(); };
  // ---------- Scritture rapide dalla lista ----------
  async function cambia(o, ch) {
    const c = { ...ch }; if ("Fase" in c && c.Fase !== o.Fase) c[CF] = iso(new Date());
    const x = K.derivati({ ...o, ...c }); for (const k in x) if (String(o[k] ?? "") !== x[k]) c[k] = x[k];
    await B.set("Opportunità", o, c);
  }
  async function salvaIn(e, o, ch) {
    e.disabled = true;
    try { await cambia(o, ch); dico(nome(o) + ": aggiornata" + (B.live ? "" : " (prova)")); } catch (err) { console.error(err); dico("Non salvato: " + (err && err.message || err), 1); }
    u.disegna();
  }
  const inFaseSel = o => { const l = K.FASI.includes(o.Fase) ? K.FASI : ["", ...K.FASI], e = sel(l, o.Fase || ""); e.className = "in"; e.setAttribute("aria-label", "Fase " + nome(o));
    e.addEventListener("change", () => /^(Vinta|Persa)$/.test(e.value) ? apriCon(o, e.value) : salvaIn(e, o, { Fase: e.value })); return e; };
  const inVal = o => { const e = h("input", { type: "number", min: 0, step: 100, value: K.val(o) || "", placeholder: "+ stima", class: "in" + (K.val(o) || !conOfferta(o) ? "" : " manca"), "aria-label": "Valore " + nome(o) });
    e.addEventListener("change", () => salvaIn(e, o, { "Valore (€)": e.value })); return e; };
  const inChiude = o => { const e = h("input", { type: "date", value: dIso(o["Chiusura prevista"]), class: "in" + (pd(o["Chiusura prevista"]) ? "" : " manca"), "aria-label": "Chiusura prevista " + nome(o) });
    e.addEventListener("change", () => salvaIn(e, o, { "Chiusura prevista": e.value })); return e; };
  // «Fatto ✓»: registra l'attività svolta e, se c'è, il passo successivo.
  function pannelloFatto(o) {
    const S = FX = FX && FX.id === o._id ? FX : { id: o._id, tipo: "Telefonata", ris: "", passo: "", data: "" };
    const t = sel(G.TIPI, S.tipo); t.addEventListener("change", () => S.tipo = t.value);
    const inp = (k, p) => { const e = h("input", { value: S[k], ...p }); e.addEventListener("input", () => S[k] = e.value); return e; };
    return h("div", { class: "fatto" }, h("p", { class: "nota" }, "Fatto: ", h("b", null, o["Prossima azione"] || "attività sull'opportunità")),
      h("div", { class: "g4" }, campo("Tipo", t), campo("Com'è andata (solo fatti)", inp("ris")), campo("Prossimo passo (facoltativo)", inp("passo")), campo("Entro il", inp("data", { type: "date" }))),
      h("div", { class: "azioni" }, btn("Registra attività", "n", e => lavora(e.target, () => registraFatto(o, S))), btn("Annulla", "", () => { fx = null; FX = null; u.disegna(); })));
  }
  async function registraFatto(o, S) {
    const a = az(o["ID azienda"]), p = S.passo.trim(), ob = String(o["Prossima azione"] || "").trim(), oggi = iso(new Date());
    if (p && !pd(S.data)) throw Error("indica la data del prossimo passo"); if (!p && S.data) throw Error("scrivi il prossimo passo");
    const ap = ob && M.Interazioni.find(r => r["ID azienda"] === o["ID azienda"] && r.Registro === "Attività" && r.Stato === "Da fare" && String(r.Obiettivo || "").includes(ob));
    if (ap) await B.set("Interazioni", ap, { Stato: "Fatta", Data: oggi, Tipo: S.tipo, Risultato: S.ris.trim() });
    else await u.nuovaAtt({ az: a, tipo: S.tipo, data: oggi, stato: "Fatta", contatto: o.Contatto, obiettivo: ob || "Avanzamento opportunità", risultato: S.ris.trim() });
    await cambia(o, { "Prossima azione": p, "Data prossima azione": p ? S.data : "" });
    if (p) await u.nuovaAtt({ az: a, tipo: "Telefonata", data: S.data, stato: "Da fare", contatto: o.Contatto, obiettivo: p });
    fx = null; FX = null; dico(a.Azienda + ": attività registrata" + (p ? ", prossimo passo il " + it(S.data) : "") + (B.live ? "" : " (prova)")); u.disegna();
  }
  // ---------- Lista ----------
  function tabella(L, gruppi) {
    const tr = o => { const m = mia(o) && K.aperta(o), d = inFase(o), sc = m && ferma(o);
      return [h("tr", null,
        h("td", null, h("button", { type: "button", class: "lk", on: { click: () => apri(o) } }, nome(o)), mia(o) ? null : h("div", { class: "nota" }, "segue " + (o.Responsabile || ""))),
        h("td", null, pn(o["Prodotto principale"]) || "—"),
        h("td", null, m ? inFaseSel(o) : o.Fase || "—"),
        h("td", null, m ? inVal(o) : K.val(o) ? eur(K.val(o)) : "—"),
        h("td", null, m ? inChiude(o) : it(o["Chiusura prevista"]) || "—"),
        h("td", null, o["Prossima azione"] || "—"),
        h("td", { class: "dt" + (sc ? " rosso" : "") }, it(o["Data prossima azione"]) || "—"),
        h("td", { class: "dt" }, d == null ? "—" : d + " gg"),
        h("td", null, m ? btn("Fatto ✓", "", () => { fx = fx === o._id ? null : o._id; FX = null; u.disegna(); }, { "aria-pressed": String(fx === o._id) }) : null)),
        fx === o._id ? h("tr", null, h("td", { colSpan: 9 }, pannelloFatto(o))) : null];
    };
    const corpo = [];
    for (const [cl, t, f] of gruppi) { const l = L.filter(f); if (t) corpo.push(h("tr", { class: "gr " + cl }, h("td", { colSpan: 9 }, t + " · " + l.length))); l.forEach(o => corpo.push(...tr(o))); }
    if (!L.length) corpo.push(h("tr", null, h("td", { colSpan: 9, class: "nota" }, "Nessuna opportunità in questo elenco.")));
    return h("div", { class: "card scorri" }, h("table", { class: "tab" }, h("thead", null, h("tr", null, ["Azienda", "Prodotto", "Fase", "Valore €", "Chiusura", "Prossimo passo", "Entro", "In fase da", ""].map(x => h("th", null, x)))), h("tbody", null, corpo)));
  }
  const perData = (x, y) => (pd(x["Data prossima azione"]) || 0) - (pd(y["Data prossima azione"]) || 0);
  const GRUPPI = [["r", "Scaduti o senza prossimo passo", o => !!ferma(o)], ["y", "Prossimi 30 giorni", o => !ferma(o) && gg(pd(o["Data prossima azione"])) >= -30], ["g", "Oltre 30 giorni", o => !ferma(o) && gg(pd(o["Data prossima azione"])) < -30]];
  // ---------- Kanban (solo vista e cambio fase) ----------
  function kanban(A, V) {
    const carta = o => h("button", { type: "button", class: "carta", draggable: o.Fase !== "Vinta", on: { click: () => apri(o), dragstart: e => e.dataTransfer.setData("text/plain", o._id) } },
      h("b", null, nome(o)), h("span", { class: "nota" }, [pn(o["Prodotto principale"]), K.val(o) ? eur(K.val(o)) : "nessun preventivo"].filter(Boolean).join(" · ")),
      o["Prossima azione"] ? h("span", null, h("b", { class: "data" + (ferma(o) ? " rossa" : "") }, it(o["Data prossima azione"])), " ", o["Prossima azione"]) : h("span", { class: "rosso" }, "nessun prossimo passo"));
    return h("div", { class: "kanban" }, K.FASI.filter(f => f !== "Persa").map(f => {
      const l = f === "Vinta" ? V : A.filter(o => o.Fase === f), tot = l.reduce((t, o) => t + K.val(o), 0);
      const k = h("section", { class: "kol" + (f === "Vinta" ? " vinta" : ""), "aria-label": f, on: {
        dragover: e => { e.preventDefault(); k.classList.add("su"); }, dragleave: () => k.classList.remove("su"),
        drop: e => { e.preventDefault(); k.classList.remove("su"); const o = A.find(x => x._id === e.dataTransfer.getData("text/plain")); if (!o || o.Fase === f) return; if (f === "Vinta") apriCon(o, f); else salvaIn(k, o, { Fase: f }); } } },
        h("h2", null, f + " ", h("span", { class: "nota" }, String(l.length))), h("p", { class: "nota" }, f === "Vinta" ? "ultimi 6 mesi · " + (tot ? eur(tot) : "€ 0") : "prob. " + Math.round((PROB[f] || 0) * 100) + "%" + (l.length ? " · " + (tot ? eur(tot) : "€ —") : "")), l.map(carta));
      return k; }), h("p", { class: "nota", style: "grid-column:1/-1" }, "Trascina una carta su un'altra colonna per cambiare fase. «Persa» si sceglie dal dettaglio, con il motivo."));
  }
  function vista() {
    if (F) return modulo();
    const O = M["Opportunità"].filter(o => o["ID opportunità"]), A = O.filter(o => K.aperta(o) && mia(o)), X = O.filter(o => K.aperta(o) && !mia(o)), C = O.filter(o => !K.aperta(o));
    const tot = A.reduce((t, o) => t + K.val(o), 0), pon = A.reduce((t, o) => t + K.pond(o), 0), sei = new Date(); sei.setMonth(sei.getMonth() - 6);
    const V = C.filter(o => mia(o) && o.Fase === "Vinta" && (K.esito(o) || new Date()) >= sei), vin = V.reduce((t, o) => t + K.val(o), 0);
    const chip = (t, on, f, cl) => btn(t, "chip " + (cl || ""), f, { "aria-pressed": String(!!on) });
    const barra = h("div", { class: "barra-p" },
      h("div", { class: "seg", role: "group", "aria-label": "Vista" }, chip("Lista", modo === "lista", () => { modo = "lista"; u.disegna(); }), chip("Kanban", modo === "kanban", () => { modo = "kanban"; fix = ""; u.disegna(); })),
      modo === "lista" ? [chip("Mie aperte (" + A.length + ")", filtro === "mie", () => { filtro = "mie"; u.disegna(); }), chip("Seguite da altri (" + X.length + ")", filtro === "altri", () => { filtro = "altri"; fix = ""; u.disegna(); }), chip("Chiuse (" + C.length + ")", filtro === "chiuse", () => { filtro = "chiuse"; fix = ""; u.disegna(); })] : null,
      h("span", { class: "kpi" }, "Aperto ", h("b", null, tot ? eur(tot) : "€ —"), " · Pesato ", h("b", null, pon ? eur(pon) : "€ —"), " · Vinto 6 mesi ", h("b", null, eur(vin)), " / € 200.000"),
      btn("+ Nuova opportunità", "p", () => apri()));
    const strip = A.length ? h("div", { class: "card fix" }, h("b", null, "Da sistemare"), FIX.map(([k, t, f, cl]) => { const n = A.filter(f).length; return chip(t + " · " + n, fix === k, () => { fix = fix === k ? "" : k; filtro = "mie"; modo = "lista"; u.disegna(); }, cl + (n ? "" : " vuoto")); }), fix ? h("span", { class: "nota" }, "Filtro attivo: clic di nuovo per toglierlo") : null) : null;
    let corpo;
    if (modo === "kanban") corpo = kanban(A, V);
    else if (filtro === "altri") corpo = tabella(X.sort(perData), [["g", "", () => true]]);
    else if (filtro === "chiuse") corpo = tabella(C.sort((x, y) => (K.esito(y) || 0) - (K.esito(x) || 0)), [["g", "Vinte", o => o.Fase === "Vinta"], ["g", "Perse", o => o.Fase === "Persa"]]);
    else { const f = (FIX.find(x => x[0] === fix) || [])[2]; corpo = tabella(A.filter(o => !f || f(o)).sort(perData), GRUPPI); }
    return [h("div", { class: "pipe" }, barra, strip, corpo, modo === "lista" && filtro === "mie" ? h("p", { class: "nota" }, "Fase, valore e chiusura si cambiano in riga. «Fatto ✓» registra l'attività nelle Interazioni e propone il passo successivo. Clic sul nome per il dettaglio.") : null)];
  }
  // ---------- Dettaglio (due colonne) ----------
  function modulo() {
    const D = F.d, o = F.o, via = () => { F = null; u.disegna(); scrollTo(0, 0); };
    if (!D["ID azienda"]) return [btn("← Pipeline", "", via), h("p", { class: "nota" }, "Per quale azienda?"), cercaAz(a => apri(null, a))];
    const a = az(D["ID azienda"]), fin = !K.aperta(D), dcf = o ? inFase(o) : null;
    if (F.agenda == null) F.agenda = !M.Interazioni.some(r => r["ID azienda"] === D["ID azienda"] && r.Stato === "Da fare" && r.Registro === "Attività");
    const ag = h("input", { type: "checkbox", checked: F.agenda }); ag.addEventListener("change", () => F.agenda = ag.checked);
    const S = M.Interazioni.filter(r => r["ID azienda"] === D["ID azienda"] && (!o || !r["ID opportunità"] || r["ID opportunità"] === o["ID opportunità"])).sort((x, y) => String(y.Data || "").localeCompare(String(x.Data || ""))).slice(0, 20);
    return [btn("← Pipeline", "", via),
      h("section", { class: "card" }, h("div", { class: "riga c" }, h("div", null, h("h3", null, a.Azienda), h("p", { class: "nota" }, [o && o["ID opportunità"], luogo(a), D.Canale, mia(D) ? null : "segue " + D.Responsabile, o && o["Stato registrazione"] && "registrazione " + String(o["Stato registrazione"]).toLowerCase()].filter(Boolean).join(" · "))),
        h("div", { class: "azioni" }, D.Qualifica ? h("span", { class: "stato" }, D.Qualifica) : null, dcf != null ? h("span", { class: "stato" }, "in fase da " + dcf + " gg") : null))),
      h("section", { class: "card avanza" }, h("h2", null, "Cosa serve per avanzare"),
        h("div", { class: "tre" }, campo("Fase", scelta(D, "Fase", K.FASI, 1)), campo("Valore (€)", leg(D, "Valore (€)", { type: "number", min: 0, step: 100 })), campo("Chiusura prevista", leg(D, "Chiusura prevista", { type: "date", value: dIso(D["Chiusura prevista"]) }))),
        D.Fase === "Persa" ? campo("Motivo della perdita", leg(D, "Motivo perdita")) : null,
        fin ? null : h("div", { class: "due l" }, campo("Prossimo passo (facoltativo)", leg(D, "Prossima azione")), campo("Entro il", leg(D, "Data prossima azione", { type: "date", value: dIso(D["Data prossima azione"]) }))),
        fin ? null : h("label", { class: "sp" }, ag, "Mettilo anche nella lista di quel giorno")),
      h("section", { class: "card" }, h("h2", null, "Opportunità"), campo("Nome opportunità", leg(D, "Nome opportunità", { placeholder: a.Azienda + " – RCM01" })),
        h("div", { class: "due l" }, campo("Prodotto principale", scelta(D, "Prodotto principale", ["", ...G.PRODOTTI])), campo("Quantità", leg(D, "Quantità", { type: "number", min: 1 })))),
      det("s", "Storico attività (" + S.length + ")", h("div", null, S.length ? S.map(r => h("div", { class: "tempo" }, h("b", null, [it(r.Data), r.Tipo, r.Stato].filter(Boolean).join(" · ")), [r.Obiettivo, r.Risultato].filter(Boolean).join("\n"))) : h("p", { class: "nota" }, "Nessuna attività registrata."))),
      h("div", { class: "fine" }, btn(o ? "Salva modifiche" : "Registra opportunità", "n g", e => lavora(e.target, salva))),
      col(1, det("p", "Persone e canale", h("div", { class: "sez" }, h("div", { class: "due" }, campo("Contatto", leg(D, "Contatto")), campo("Chi decide", leg(D, "Decisore"))), h("div", { class: "due" }, campo("Email", leg(D, "Email")), campo("Telefono", leg(D, "Telefono"))), campo("Canale", scelta(D, "Canale", ["Diretto", "Dealer"], 1)),
        D.Canale === "Dealer" ? (D["ID dealer"] ? h("div", { class: "riga c" }, h("span", null, "Dealer: ", h("b", null, az(D["ID dealer"]).Azienda)), btn("Cambia", "", () => { D["ID dealer"] = ""; u.disegna(); })) : h("div", { class: "sez" }, h("b", null, "Quale dealer?"), cercaAz(x => { D["ID dealer"] = x["ID azienda"]; u.disegna(); }))) : null, h("div", { class: "due" }, campo("Seguita da", leg(D, "Responsabile", { placeholder: ME })), campo("Segnalato da", leg(D, "Segnalatore")))))),
      det("q", "Dettagli e qualifica" + (D.Qualifica ? " · " + D.Qualifica : ""), h("div", { class: "sez" }, campo("Segmento", leg(D, "Segmento", { placeholder: "Verde Naturale - Golf" })), campo("Concorrente", leg(D, "Concorrente")), campo("Criteri di successo concordati", leg(D, "Criteri di successo concordati", { rows: 3 }, "textarea")),
        h("div", { class: "due" }, Q.map(q => campo(q, scelta(D, "Q " + q, ["", "Noto", "Parziale", "Da chiedere"])))), campo("Note di qualifica", leg(D, "Note qualifica", { rows: 5 }, "textarea")))),
      det("n", "Note (testo in inglese)", h("div", { class: "sez" }, campo("Note", leg(D, "Note", { rows: 4 }, "textarea"))))];
  }
  async function salva() {
    const D = F.d, o = F.o, a = az(D["ID azienda"]), fin = !K.aperta(D); D.Responsabile = String(D.Responsabile || "").trim() || ME; D["Nome opportunità"] = String(D["Nome opportunità"] || "").trim() || a.Azienda + (D["Prodotto principale"] ? " – " + D["Prodotto principale"] : "");
    const pa = String(D["Prossima azione"] || "").trim(); if (!fin && pa && !pd(D["Data prossima azione"])) throw Error("indica la data del prossimo passo"); if (!fin && !pa && pd(D["Data prossima azione"])) throw Error("scrivi il prossimo passo");
    if (D.Canale === "Dealer" && !D["ID dealer"]) throw Error("scegli il dealer"); if (D.Fase === "Persa" && !String(D["Motivo perdita"] || "").trim()) throw Error("scrivi il motivo della perdita");
    if (D.Canale !== "Dealer") D["ID dealer"] = ""; const ke = K.camp((o || M["Opportunità"][0] || {}), "Data esito"), es = fin ? (o && o.Fase === D.Fase && o[ke]) || iso(new Date()) : "";
    const CAMPI = ["Nome opportunità", "Contatto", "Email", "Telefono", "Segmento", "Canale", "ID dealer", "Prodotto principale", "Quantità", "Valore (€)", "Fase", "Chiusura prevista", "Decisore", "Criteri di successo concordati", "Prossima azione", "Data prossima azione", "Motivo perdita", "Note", "Note qualifica", "Concorrente", "Segnalatore", "Responsabile", ...Q.map(q => "Q " + q)];
    const passo = !fin && F.agenda && pa && pd(D["Data prossima azione"]) && (!o || o["Data prossima azione"] !== D["Data prossima azione"] || o["Prossima azione"] !== D["Prossima azione"] || !M.Interazioni.some(r => r["ID azienda"] === D["ID azienda"] && r.Stato === "Da fare"));
    if (F.fatto) { /* già scritta: si completa solo l'agenda */ }
    else if (o) { const c = {}, y = x => x === 0 ? "" : String(x ?? ""); for (const k of CAMPI) if (y(o[k]) !== y(D[k])) c[k] = D[k]; if (String(o[ke] || "") !== es) c[ke] = es; if (o.Fase !== D.Fase) c[CF] = iso(new Date()); const nuovo = { ...o, ...c }, x = K.derivati(nuovo); for (const k in x) if (String(o[k] ?? "") !== x[k]) c[k] = x[k]; if (Object.keys(c).length) await B.set("Opportunità", o, c); }
    else { await B.fresh("Opportunità"); const r = { "ID opportunità": B.nextId("Opportunità", "ID opportunità", "OP-"), "ID azienda": D["ID azienda"], "Data registrazione": iso(new Date()), [ke]: es, [CF]: iso(new Date()) }; for (const k of CAMPI) if (D[k] !== "" && D[k] != null) r[k] = D[k]; await B.add("Opportunità", { ...r, ...K.derivati(r) }); }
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
