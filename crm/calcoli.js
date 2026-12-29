// Calcoli: campi automatici delle opportunità, obiettivi della proposta FJD, report settimanale e mensile, cruscotto.
import { M, pd, iso, num, live, leggi, set, add } from "./base.js?v=12291015";
import { mia } from "./regole.js?v=12291015";
import { TI, ES, PROB } from "./report.js?v=12291015";
export const FASI = ["Lead", "Qualificata", "Sopralluogo", "Demo", "Offerta", "Negoziazione", "Vinta", "Persa"];
const FA = { Lead: "Lead", Qualificata: "Qualified", Sopralluogo: "Site survey", Demo: "Demo", Offerta: "Quote", Negoziazione: "Negotiation" };
const it = d => d.toLocaleDateString("it-IT"), en = d => d.toLocaleDateString("en-GB"), GG = 864e5, t1 = s => String(s || "").replace(/\s+/g, " ").trim();
const mig = (n, s) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, s), E = n => "€" + mig(n || 0, "."), piu = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const camp = (r, inizio) => Object.keys(r).find(k => k.startsWith(inizio)) || inizio;
const v = (r, i) => r[camp(r, i)];
const par = re => { const r = M.Parametri.find(x => re.test(x.Parametro || "")); return r ? r.Valore : ""; };
export const cambio = () => num(par(/^Cambio EUR/i)) || 0;
export const esito = o => pd(v(o, "Data esito"));
export const aperta = o => !/^(Vinta|Persa)$/.test(o.Fase), val = o => num(o["Valore (€)"]), pond = o => val(o) * (PROB[o.Fase] || 0);
const dentro = (d, a, b) => !!d && d >= a && d < b, somma = (l, f) => l.reduce((t, x) => t + f(x), 0);
export const lunedi = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const azi = id => M.Aziende.find(a => a["ID azienda"] === id), nome = r => (azi(r["ID azienda"]) || r).Azienda || r["ID azienda"] || "";
const tutte = D => D["Opportunità"].filter(o => o["ID opportunità"]), opps = D => tutte(D).filter(mia);
const att = D => D.Interazioni.filter(r => r.Registro === "Attività" && r.Stato === "Fatta");
const reg = (D, k) => D.Interazioni.filter(r => r.Registro === k);
const interno = id => { const a = azi(id); return !!a && (a["Tipo record"] === "Interno" || /\(interno\)/i.test(a.Azienda || "")); };
const temi = D => D["Temi Kea"].filter(r => r.Tema && r.Stato !== "Chiuso" && /^(Supporto FJD|Criticità)$/.test(r.Area));

// ---------- Campi automatici dell'opportunità ----------
export function derivati(o, D = M) {
  const x = { Azienda: nome(o), Dealer: o["ID dealer"] ? (azi(o["ID dealer"]) || {}).Azienda || "" : "" }, p = PROB[o.Fase];
  x["Probabilità"] = p == null ? "" : Math.round(p * 100) + "%"; x["Valore ponderato (€)"] = val(o) && p != null ? String(Math.round(pond(o) * 100) / 100) : "";
  const r = pd(o["Data registrazione"]), s = r && piu(r, num(par(/^Durata registrazione/i)) || 90);
  x["Scadenza registrazione"] = s ? it(s) : ""; x["Stato registrazione"] = !s ? "" : !aperta(o) ? "Chiusa" : new Date() > piu(s, 1) ? "Scaduta" : "Attiva";
  const Q = Object.keys(o).filter(k => /^Q /.test(k) && o[k]), n = Q.filter(k => o[k] === "Noto").length; if (Q.length) x.Qualifica = (n === 7 ? "Qualificato " : "Parziale ") + n + "/7";
  const l = att(D).filter(a => a["ID opportunità"] === o["ID opportunità"]);
  if (l.length) { const g = l.map(a => pd(a.Data)).filter(Boolean).sort((a, b) => a - b); x["N. attività"] = String(l.length); x["Ore impiegate"] = String(Math.round(somma(l, a => num(a["Durata (h)"]) + num(a["Viaggio (h)"])) * 100) / 100); if (g.length) x["Ultima attività"] = it(g[g.length - 1]); }
  return x;
}
const diversi = (r, x) => Object.fromEntries(Object.entries(x).filter(([k, w]) => k in r && String(r[k] ?? "") !== String(w ?? "")));

// ---------- Obiettivi dei 6 mesi ----------
const inizio = () => pd(par(/^Inizio collaborazione/i));
export const finestra = m => { const s = inizio(); return { a: new Date(s.getFullYear(), s.getMonth() + m - 1, s.getDate()), b: new Date(s.getFullYear(), s.getMonth() + m, s.getDate()) }; };
export function mese() { const t = new Date(); if (!inizio() || t < inizio()) return 0; for (let m = 1; m <= 6; m++) if (dentro(t, finestra(m).a, finestra(m).b)) return m; return 7; }
export function misura(D, k, w, t) {
  const A = att(D), O = opps(D), conta = l => ({ pct: t ? Math.min(1, l.length / t) : 0, txt: l.length + " of " + t }), nel = r => dentro(pd(r.Data), w.a, w.b);
  if (k === "contatti_sett") {
    let s = lunedi(w.a), c = 0, n = 0, m = 0; if (s < w.a) s = piu(s, 7);
    for (; s < w.b && s <= new Date(); s = piu(s, 7)) { const q = settimana(D, s), u = piu(s, 7) > new Date(); if (q >= t) c++; if (!u || q >= t) { n++; m += q; } }
    return { pct: n ? c / n : 0, txt: n ? c + "/" + n + " weeks ≥ " + t + " (avg " + (m / n).toFixed(1) + "/week)" : "no full week yet" };
  }
  if (k === "sellout_usd" || k === "vendite_cum") { const e = somma(O.filter(o => o.Fase === "Vinta" && dentro(esito(o), w.a, w.b)), val), T = k === "vendite_cum" ? t : cambio() ? t / cambio() : 0;
    return { v: e, pct: T ? Math.min(1, e / T) : 0, txt: T ? E(e) + " of " + E(T) : E(e) + " won (EUR/USD rate missing)" }; }
  const uno = f => [...new Set(A.filter(r => f.test(r.Tipo) && nel(r)).map(r => r["ID azienda"]))], ap = x => reg(D, "Appuntamento").filter(r => r.Tipo === x && r.Stato === "Fatta" && nel(r));
  if (k === "nuovi_prospect") return conta(O.filter(o => !interno(o["ID azienda"]) && dentro(pd(o["Data registrazione"]), w.a, w.b)));
  if (k === "partner_onboard") return conta(uno(/^Onboarding dealer$/));
  if (k === "fiere") return conta(A.filter(r => r.Tipo === "Fiera / evento" && nel(r)).concat(ap("Fiera / evento")));
  if (k === "test_campo") return conta(reg(D, "Demo").filter(r => r.Stato === "Fatta" && nel(r)));
  if (k === "formazione_dist") return conta(A.filter(r => r.Tipo === "Onboarding dealer" && nel(r)).concat(ap("Formazione dealer")));
  if (k === "dist_riordino") { const c = {}; O.forEach(o => { if (o.Fase === "Vinta" && dentro(esito(o), inizio(), w.b)) { const i = o.Canale === "Dealer" && o["ID dealer"] || o["ID azienda"]; c[i] = (c[i] || 0) + 1; } }); return conta(Object.keys(c).filter(i => c[i] > 1)); }
  return { pct: 0, txt: "" };
}
function settimana(D, a) { const b = piu(a, 7); return new Set(att(D).filter(r => r["ID azienda"] && !/Formazione|Riunione interna/.test(r.Tipo) && !interno(r["ID azienda"]) && dentro(pd(r.Data), a, b)).map(r => r["ID azienda"])).size; }
export function valuta(D, r, m) {
  const k = v(r, "Misura"), t = num(r.Target);
  if (k === "manuale") { const s = r["Stato manuale"] || "Da fare", x = r["Valore manuale"]; return { man: true, done: s === "Fatto", pct: s === "Fatto" ? 1 : x !== "" && t ? Math.min(1, num(x) / t) : 0, txt: (x ? "result " + x : "not reported yet") + (r["Evidenza / note"] ? " – " + r["Evidenza / note"] : "") }; }
  const q = misura(D, k, finestra(m), t); return { ...q, done: q.pct >= 1 };
}
const RIS = ["vendite_cum", "sellout_usd", "nuovi_prospect", "partner_onboard", "dist_riordino"];
export function obiettivi(D, m) {
  const l = D.Obiettivi.filter(r => String(r.Mese) === String(m) && r.ID).sort((a, b) => a.ID.localeCompare(b.ID)).map(r => ({ r, e: valuta(D, r, m), res: RIS.includes(v(r, "Misura")) }));
  const med = x => x.length ? somma(x, y => y.e.pct) / x.length : null, R = med(l.filter(x => x.res)), P = med(l.filter(x => !x.res)), w = m <= 3 ? [10, 90] : [30, 70];
  return { l, R, P, w, stima: R == null || P == null ? null : 5 * (w[0] * R + w[1] * P) };
}
export const targetMese = m => { const r = (M.Obiettivi || []).find(r => String(r.Mese) === String(m) && v(r, "Misura") === "sellout_usd"); return r ? num(r.Target) : 0; };

// ---------- Report settimanale FJD ----------
export const CAMPIW = [["H", "本周进展-本周下单金额/美元", "Ordini della settimana", "Ordini (H)"], ["I", "本周进展-开发信数量&新建联客户", "Email e nuovi contatti", "Email e nuovi contatti (I)"], ["J", "本周进展-在谈订单", "Ordini in trattativa", "Ordini in trattativa (J)"], ["K", "下周计划", "Piano della prossima settimana", "Piano settimana successiva (K)"], ["L", "需要协调与帮助", "Aiuto necessario da FJD", "Aiuto da FJD (L)"]];
export const inviatoW = a => (M["Report inviati"] || []).find(r => { const d = pd(r["Settimana dal"]); return d && iso(lunedi(d)) === iso(a); });
export function weekly(a, campagne) {
  const D = M, b = piu(a, 7), c = piu(a, 14), oggi = lunediOggi(), rate = cambio(), O = opps(D), pr = o => o["Prodotto principale"] || o["Nome opportunità"], q = o => o["Quantità"] ? " ×" + o["Quantità"] : "";
  const $ = e => rate ? "$" + mig(e * rate, ",") + " (€" + mig(e, ",") + ")" : "€" + mig(e, ",") + " (USD rate missing)", S = r => nome(r) + " – " + (TI[r.Tipo] || r.Tipo || (r.Registro === "Demo" ? "Demo" : ""));
  const won = O.filter(o => o.Fase === "Vinta" && dentro(esito(o), a, b)), lost = O.filter(o => o.Fase === "Persa" && dentro(esito(o), a, b));
  const H = [won.length ? "Orders this week: " + $(somma(won, val)) + " – " + won.length + (won.length === 1 ? " order" : " orders") : "Orders this week: $0"];
  won.forEach(o => H.push("• " + nome(o) + " – " + pr(o) + q(o) + " – " + $(val(o)) + (o.Canale ? " – " + (o.Canale === "Dealer" ? "via dealer" : "direct") : "")));
  if (lost.length) H.push("Lost this week: " + lost.map(o => nome(o) + " – " + pr(o)).join("; "));
  const A = att(D).filter(r => dentro(pd(r.Data), a, b)), INC = /Visita|Sopralluogo|Demo|Fiera|Onboarding|Incontro|Consegna|Avviamento/, m = A.filter(r => INC.test(r.Tipo) || /Call di qualifica|Video call|Negoziazione|Offerta/.test(r.Tipo));
  if (m.length) { H.push("", "Highlights:"); m.sort((x, y) => pd(x.Data) - pd(y.Data)).forEach(r => H.push("• " + S(r) + (r.Esito ? " – " + (ES[r.Esito] || r.Esito) : "") + (r.Risultato ? ": " + t1(r.Risultato) : ""))); }
  const n = re => A.filter(r => re.test(r.Tipo)).length, em = n(/^Email$/), cp = Number(campagne) || 0, primo = {};
  att(D).forEach(r => { const d = pd(r.Data), i = r["ID azienda"]; if (d && i && (!primo[i] || d < primo[i])) primo[i] = d; });
  const nuovi = Object.keys(primo).filter(i => dentro(primo[i], a, b) && !interno(i)), RD = D["Richieste demo"].filter(r => dentro(pd(r.Data), a, b)), DP = reg(D, "Demo").filter(r => dentro(pd(r["Data pianificazione"]), a, b));
  const I = ["Emails: " + (em + cp) + (cp ? " (" + cp + " campaign, " + em + " one-to-one)" : ""), ...(n(/^LinkedIn$/) ? ["LinkedIn messages: " + n(/^LinkedIn$/)] : []), "Calls: " + n(/Telefonata|Call di qualifica|Video call|Call \/ video/), "Visits / meetings / demos: " + n(INC), "New companies contacted: " + nuovi.length + (nuovi.length ? " – " + nuovi.map(i => nome({ "ID azienda": i })).join(", ") : ""),
    "Demo requests collected: " + RD.length + (RD.length ? " – " + RD.map(r => nome(r) + " (" + r.Prodotti + ")").join("; ") : ""), "Demos scheduled: " + DP.length + (DP.length ? " – " + DP.map(r => nome(r) + " – " + r.Prodotto + " on " + it(pd(r.Data))).join("; ") : "")];
  const neg = O.filter(o => aperta(o) && o.Fase !== "Lead").sort((x, y) => FASI.indexOf(y.Fase) - FASI.indexOf(x.Fase)), dt = s => pd(s) ? it(pd(s)) : "";
  const J = neg.map(o => "• " + nome(o) + " – " + pr(o) + q(o) + " – " + (FA[o.Fase] || o.Fase) + " – " + (val(o) ? $(val(o)) : "value TBD") + (dt(o["Chiusura prevista"]) ? " – expected close " + dt(o["Chiusura prevista"]) : "") + (o["Prossima azione"] ? " – next: " + t1(o["Prossima azione"]) + (dt(o["Data prossima azione"]) ? " (" + dt(o["Data prossima azione"]) + ")" : "") : ""));
  const ap = D.Interazioni.filter(r => r.Registro !== "Scheda incontro" && /^(Da fare|Da confermare|Confermata|Richiesta)$/.test(r.Stato)), dom = d => d.toLocaleDateString("en-GB", { weekday: "short" }) + " " + it(d).split("/").slice(0, 2).map(x => x.padStart(2, "0")).join("/");
  const K = [...new Set(ap.filter(r => dentro(pd(r.Data), b, c)).sort((x, y) => pd(x.Data) - pd(y.Data) || String(x["Ora inizio"] || "99").localeCompare(String(y["Ora inizio"] || "99"))).map(r => "• " + dom(pd(r.Data)) + " – " + S(r) + (r["Ora inizio"] ? " at " + r["Ora inizio"] : "") + (r.Registro === "Demo" ? " " + (r.Prodotto || "") : t1(r.Obiettivo).replace(/^\d{1,2}:\d{2} · /, "") ? ": " + t1(r.Obiettivo).replace(/^\d{1,2}:\d{2} · /, "") : "")))];
  if (!K.length) K.push("No activities scheduled yet"); const rit = ap.filter(r => pd(r.Data) && pd(r.Data) < (oggi < b ? oggi : b)).length; if (rit) K.push("Overdue follow-ups to recover: " + rit);
  const rv = reg(D, "Appuntamento").filter(r => r.Stato === "Rinviata"); if (rv.length) K.push("Postponed, new date to be set: " + rv.map(S).join("; "));
  return { H: H.join("\n"), I: I.join("\n"), J: J.join("\n") || "None", K: K.join("\n"), L: temi(D).map(r => "• " + r.Tema + (r.Dettaglio ? ": " + t1(r.Dettaglio) : "")).join("\n") || "None" };
}
const lunediOggi = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };

// ---------- Report mensile ----------
export function mensile(m) {
  const D = M, w = finestra(m), O = opps(D), ob = obiettivi(D, m), nel = o => o.Fase === "Vinta" && dentro(esito(o), w.a, w.b), won = O.filter(nel), tg = targetMese(m), ap = O.filter(aperta), A = att(D).filter(r => dentro(pd(r.Data), w.a, w.b)), c = {};
  A.forEach(r => { const k = TI[r.Tipo] || r.Tipo; c[k] = (c[k] || 0) + 1; }); const riga = x => "• " + v(x.r, "Testo originale") + " → " + (x.e.done ? "ACHIEVED" : "in progress") + " – " + x.e.txt;
  const T = ["FJD Italia – Paolo Capelli · Monthly report · Month " + m + " (" + en(w.a) + " – " + en(piu(w.b, -1)) + ")", "", "RESULTS", "• Orders won: " + E(somma(won, val)) + (tg && cambio() ? " vs target " + E(tg / cambio()) : "") + (won.length ? " – " + won.map(o => nome(o) + " " + (o["Prodotto principale"] || o["Nome opportunità"])).join("; ") : ""),
    "• Key deliverable: " + totale(D).txt, "• Open pipeline: " + ap.length + (ap.length === 1 ? " opportunity, " : " opportunities, ") + E(somma(ap, val)) + " (weighted " + E(somma(ap, pond)) + ")", ...ob.l.filter(x => x.res).map(riga), "", "PROCESS AND EXECUTION", "• Activities logged: " + A.length + (A.length ? " (" + Object.entries(c).map(x => x.join(" ")).join(", ") + ")" : ""), ...ob.l.filter(x => !x.res).map(riga)];
  if (m < 6) T.push("", "NEXT MONTH FOCUS (month " + (m + 1) + ")", ...obiettivi(D, m + 1).l.map(x => "• " + v(x.r, "Testo originale")));
  const s = temi(D); T.push("", "SUPPORT NEEDED", ...(s.length ? s.map(r => "• " + r.Tema + (r.Dettaglio ? ": " + t1(r.Dettaglio) : "")) : ["None"]));
  return { testo: T.join("\n"), ob };
}
function totale(D) { const r = D.Obiettivi.find(r => v(r, "Misura") === "vendite_cum"), x = misura(D, "vendite_cum", { a: inizio(), b: finestra(6).b }, r && num(r.Target) || 2e5); return x; }

// ---------- Cruscotto «Weekly call»: Obiettivi, Storico settimanale, campi automatici ----------
let gira = false, ultimo = 0;
export async function cruscotto() {
  if (!live || !inizio()) return 0; if (gira || Date.now() - ultimo < 6e4) return -1; gira = true; let n = 0;
  try {
    const D = { ...M }; for (const k of ["Interazioni", "Opportunità", "Obiettivi", "Storico settimanale"]) D[k] = (await leggi(k)) || [];
    const scrivi = async (t, r, x) => { const c = diversi(r, x); if (Object.keys(c).length) { await set(t, r, c); n++; } };
    for (const o of tutte(D)) await scrivi("Opportunità", o, derivati(o, D));
    const m = mese(), O = opps(D), W = Math.round(somma(O.filter(o => o.Fase === "Vinta" && dentro(esito(o), inizio(), finestra(6).b)), val)), P = Math.round(somma(O.filter(aperta), pond));
    for (const r of D.Obiettivi) { if (!r.ID) continue; const q = String(r.Mese) === String(m), k = v(r, "Misura"), x = { "Mese corrente": q ? "Sì" : "" }; let e = null;
      if (k === "vendite_cum") { e = totale(D); e.txt += " · won " + E(W) + " + weighted pipeline " + E(P); x["Vinto €"] = W; x["Vinto + ponderato €"] = W + P; }
      else if (q && k === "contatti_sett") { const t = num(r.Target) || 5, s = settimana(D, lunedi(new Date())); e = { pct: Math.min(1, s / t), txt: "questa settimana " + s + "/" + t + " · settimane a target " + misura(D, k, finestra(m), t).txt.replace(" weeks", "").replace(/\(avg.*$/, "").trim() }; }
      else if (q) { e = valuta(D, r, m); e.txt = e.txt.replace(" of ", " su ").replace("not reported yet", "da aggiornare"); }
      if (e) { x["Progresso %"] = Math.round(e.pct * 100); x.Avanzamento = e.txt; } await scrivi("Obiettivi", r, x); }
    const l = lunedi(new Date()), nm = l.getFullYear() + "-W" + iso(l).slice(8) + "/" + iso(l).slice(5, 7), fir = M.Aziende.filter(a => /ealer/i.test(a.Ruolo || "") && a.Stato === "Firmato / cliente").length, riga = D["Storico settimanale"].find(r => r.Settimana === nm);
    const s = { "Inizio settimana": iso(l), "Dealer firmati": fir }; if (riga) await scrivi("Storico settimanale", riga, s); else { M["Storico settimanale"] = D["Storico settimanale"]; await add("Storico settimanale", { Settimana: nm, ...s }); n++; }
    ultimo = Date.now();
  } catch (e) { console.warn("Cruscotto non aggiornato", e); } finally { gira = false; } return n;
}
