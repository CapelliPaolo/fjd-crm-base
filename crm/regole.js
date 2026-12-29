// Ritmo di prospezione: tutte le regole stanno qui.
import { pd, iso } from "./base.js?v=12291110";
export const REGOLE = { nuoviAlGiorno: 10, dealerAlGiorno: 5, richiamoGg: 3, piuAvantiSettimane: 2, tentativi: 3, orfaniAlGiorno: 5 };
export const TIPI = ["Telefonata", "Email", "LinkedIn", "Video call", "Incontro", "Call di qualifica", "Visita dealer", "Visita utilizzatore", "Sopralluogo", "Demo / prova", "Offerta", "Consegna", "Avviamento macchine", "Fiera / evento", "Formazione / onboarding", "Riunione interna FJD", "Altro"];
export const PRODOTTI = ["RCM01", "Rough Ranger (RM21 Pro)", "FRX", "Titan", "GM22S", "PaintMaster Pro", "PaintMaster Mini", "Robot tosaerba (modello da definire)"];
// Classificazione: elenchi chiusi. Il ruolo aggiorna anche la Vista, che decide l'ordine delle chiamate.
export const RUOLO = { "End user golf": "Golf e campi pratica", "End user calcio": "Sviluppi futuri", "Dealer di zona": "Dealer territoriali", "Dealer chiave": "Dealer territoriali", "Nuovo dealer candidato (uscita B)": "Dealer territoriali", "Distributore nazionale": "Distributori nazionali", "Partner strategico": "Partner chiave", "Istituzione": "Partner chiave", "Archivio": "" };
export const STATI = ["Da verificare", "Contattato", "Interessato", "In trattativa", "Demo da pianificare", "In pausa", "Scartato", "Firmato / cliente"];
export const MARCHI = ["Toro", "John Deere", "Jacobsen", "Ransomes", "Husqvarna", "Kress", "Grillo", "Kubota", "ECHO Robotics", "Stihl"];
// Aziende seguite da un collega FJD: restano nel CRM ma non entrano nei contatti nuovi né nei solleciti
export const PERSONE = ["Paolo Capelli", "Eric Dong", "Ann Xuan"];
export const collega = a => /^(Eric|Ann)\b/.test(a.Responsabile || "") ? a.Responsabile : "";
export const inviato = e => /inviat[ao]$/.test(e || "");
export const haRecapito = (M, a, idx) => String(a.Telefono || "").replace(/\D/g, "").length > 5 || /@/.test(a.Email || "") || !!idx[a["ID azienda"]];
// I contatti nuovi del giorno si dividono in due gruppi: potenziali dealer e clienti finali (golf club, società e associazioni sportive)
export const eDealer = a => /Dealer|Distributore/i.test(a.Ruolo || "") || /^(Dealer|Distributori|Operatori)/.test(a.Vista || "") || Object.keys(a).some(k => /^Marchi robot rivenduti/.test(k) && a[k]);
export const obiettivo = a => a.Vista === "Sviluppi futuri" ? "sapere chi gestisce i campi e chi decide, e fissare una visita o una video call" : a.Vista === "Golf e campi pratica" ? "sapere chi decide sul taglio e fissare una visita o una video call" : a.Vista === "Partner chiave" ? "trovare il referente giusto e capire come collaborare" : "capire clienti, assistenza e interesse a una prova";
const FISSE = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26"];
const REG = ["Piemonte", "Valle d'Aosta", "Liguria", "Lombardia", "Emilia-Romagna", "Veneto", "Trentino-Alto Adige", "Friuli-Venezia Giulia", "Toscana"];
const FUORI = ["Scartato", "Firmato / cliente", "In pausa"];
function pasquetta(y) { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b / 4 | 0) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c / 4 | 0) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return iso(new Date(y, (n / 31 | 0) - 1, n % 31 + 2)); }
export const oggi = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const lavorativo = d => d.getDay() % 6 !== 0 && !FISSE.includes(iso(d).slice(5)) && iso(d) !== pasquetta(d.getFullYear());
export function piuLav(d, n) { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (lavorativo(x)) n--; } return x; }
export function piuSett(d, n) { const x = new Date(d); x.setDate(x.getDate() + 7 * n); while (!lavorativo(x)) x.setDate(x.getDate() + 1); return x; }

// Le opportunità con un altro responsabile restano visibili ma non contano nei risultati di Paolo.
export const mia = o => !o.Responsabile || o.Responsabile === "Paolo Capelli";
export const interna = r => /Riunione interna|Formazione/.test(r.Tipo || "");
export const nonRisp = r => /^Non risponde/i.test(String(r.Risultato || ""));
const fatto = r => r.Stato === "Fatta" && r.Registro !== "Scheda incontro";
const aperto = r => /^(Da fare|Da confermare|Confermata|Richiesta|In corso)$/.test(r.Stato) && r.Registro !== "Scheda incontro";
export function tentativi(M, id) {   // tentativi a vuoto dopo l'ultimo contatto vero
  const l = M.Interazioni.filter(r => r["ID azienda"] === id && fatto(r)).sort((a, b) => pd(b.Data) - pd(a.Data) || String(b.ID).localeCompare(String(a.ID))); let n = 0;
  for (const r of l) { if (nonRisp(r)) n++; else break; } return n;
}
// Dealer che risultano già attivi sul golf (verifica nei locator Toro e John Deere): prima degli altri
const suGolf = a => /Golf confermato|Autorizzato Toro golf/i.test(a["Verifica rete"] || "");
function gruppo(a) { const p = a["Priorità proposta"]; return p === "A" ? 0 : p === "B" ? 1 : -1; }
export function piano(M, saltati = []) {
  const t = oggi(), ts = iso(t), by = {};
  for (const r of M.Interazioni) { const id = r["ID azienda"]; if (!id) continue; const z = by[id] = by[id] || { vere: 0, vuoti: [], aperti: 0, prima: null };
    if (aperto(r)) z.aperti++; else if (fatto(r) && !interna(r)) { const d = pd(r.Data); if (nonRisp(r)) z.vuoti.push(d); else z.vere++; if (d && (!z.prima || d < z.prima)) z.prima = d; } }
  const richiami = M.Interazioni.filter(r => aperto(r) && r.Registro !== "Demo" && pd(r.Data) && pd(r.Data) <= t)
    .sort((a, b) => (String(a["Ora inizio"] || "99")).localeCompare(String(b["Ora inizio"] || "99")) || pd(a.Data) - pd(b.Data));
  const demo = M.Interazioni.filter(r => aperto(r) && r.Registro === "Demo" && iso(pd(r.Data) || new Date(0)) === ts);
  const idx = {}; for (const c of M.Contatti) if (String(c.Telefono || "").replace(/\D/g, "").length > 5 || /@/.test(c.Email || "")) idx[c["ID azienda"]] = 1;
  const altrui = {}; for (const o of M["Opportunità"] || []) if (!/^(Vinta|Persa)$/.test(o.Fase)) { const i = o["ID azienda"]; altrui[i] = altrui[i] !== false && !mia(o); }
  const nuovi = [], orfani = [];
  for (const a of M.Aziende) { if (FUORI.includes(a.Stato)) continue; const id = a["ID azienda"], z = by[id];
    if (z && z.aperti) continue;
    if (altrui[id] || collega(a)) continue;
    if (z && z.vere) { orfani.push(a); continue; }
    const g = gruppo(a);
    if (z && z.vuoti.length) { const u = new Date(Math.max(...z.vuoti)); if (piuLav(u, REGOLE.richiamoGg) > t) continue; nuovi.push({ a, g: g < 0 ? 4 : g, n: z.vuoti.length }); continue; }
    if (g >= 0) nuovi.push({ a, g, n: 0 }); }
  const rr = x => { const i = REG.indexOf(String(x || "").trim()); return i < 0 ? REG.length : i; };
  for (const x of nuovi) x.senza = !haRecapito(M, x.a, idx);
  nuovi.sort((x, y) => x.senza - y.senza || x.g - y.g || (y.n > 0) - (x.n > 0) || suGolf(y.a) - suGolf(x.a) || rr(x.a.Regione) - rr(y.a.Regione) || String(x.a.Azienda).localeCompare(String(y.a.Azienda)));
  const ultimo = {}; for (const r of M.Interazioni) if (fatto(r) && pd(r.Data)) { const k = r["ID azienda"]; if (!ultimo[k] || pd(r.Data) > pd(ultimo[k].Data)) ultimo[k] = r; }
  const PR = { A: 0, B: 1 }; orfani.sort((x, y) => (PR[x["Priorità proposta"]] ?? 2) - (PR[y["Priorità proposta"]] ?? 2) || pd(ultimo[x["ID azienda"]].Data) - pd(ultimo[y["ID azienda"]].Data));
  const fattiOggi = M.Interazioni.filter(r => fatto(r) && r.Registro === "Attività" && !interna(r) && iso(pd(r.Data) || new Date(0)) === ts);
  const primi = [...new Set(fattiOggi.map(r => r["ID azienda"]).filter(id => by[id] && by[id].prima && iso(by[id].prima) === ts))], nuoviOggi = primi.length;
  const dealerOggi = primi.filter(id => { const a = M.Aziende.find(x => x["ID azienda"] === id); return a && eDealer(a); }).length, clientiOggi = nuoviOggi - dealerOggi;
  const richFatti = new Set(fattiOggi.map(r => r["ID azienda"]).filter(id => by[id] && by[id].prima && iso(by[id].prima) !== ts)).size;
  return { richiami, demo, nuovi: nuovi.filter(x => !saltati.includes(x.a["ID azienda"])), totNuovi: nuovi.length, orfani, ultimo, nuoviOggi, dealerOggi, clientiOggi, richFatti, fattiOggi };
}
// Contatti nuovi da proporre adesso: quota per gruppo, alternati; se un gruppo è finito lo completa l'altro
export function daContattare(p, extra = 0) {
  const qD = REGOLE.dealerAlGiorno, qC = REGOLE.nuoviAlGiorno - qD, D = p.nuovi.filter(x => eDealer(x.a)), C = p.nuovi.filter(x => !eDealer(x.a));
  const rD = Math.max(0, qD - p.dealerOggi), rC = Math.max(0, qC - p.clientiOggi), n = Math.max(rD + rC, REGOLE.nuoviAlGiorno + extra - p.nuoviOggi);
  const d = D.slice(0, rD), c = C.slice(0, rC), rD2 = D.slice(d.length), rC2 = C.slice(c.length);
  while (d.length + c.length < n && (rD2.length || rC2.length)) { if (rD2.length && (d.length <= c.length || !rC2.length)) d.push(rD2.shift()); else c.push(rC2.shift()); }
  const out = []; for (let i = 0; i < Math.max(d.length, c.length); i++) { if (d[i]) out.push(d[i]); if (c[i]) out.push(c[i]); } return out;
}
// Prossimo passo proposto per ogni esito
export function proposta(esito, tipo, vuoti) {
  const t = oggi(), li = tipo === "LinkedIn";
  if (esito === "Messaggio LinkedIn inviato") return { tipo: "LinkedIn", data: iso(piuLav(t, 5)), testo: "Check the reply on LinkedIn", perche: "Controllo della risposta dopo 5 giorni lavorativi." };
  if (esito === "Non risponde" && li) return vuoti + 1 >= 2
    ? { pausa: true, perche: "Due messaggi LinkedIn senza risposta: l'azienda va in pausa." }
    : { tipo: "LinkedIn", data: iso(piuLav(t, 5)), testo: "Second LinkedIn message", perche: "Nessuna risposta: un secondo messaggio dopo 5 giorni lavorativi." };
  if (esito === "Non risponde") return vuoti + 1 >= REGOLE.tentativi
    ? { tipo: "Email", data: iso(piuLav(t, 1)), testo: "Email after " + REGOLE.tentativi + " unanswered calls", perche: "Terzo tentativo a vuoto: si passa all'email." }
    : { tipo: "Telefonata", data: iso(piuLav(t, REGOLE.richiamoGg)), testo: "Follow-up", perche: "Tentativo " + (vuoti + 1) + " di " + REGOLE.tentativi + ": richiamo dopo " + REGOLE.richiamoGg + " giorni lavorativi." };
  if (esito === "Email inviata") return vuoti >= REGOLE.tentativi
    ? { pausa: true, perche: "Dopo " + REGOLE.tentativi + " telefonate a vuoto e l'email, l'azienda va in pausa." }
    : { tipo: "Telefonata", data: iso(piuLav(t, REGOLE.richiamoGg)), testo: "Call after the email", perche: "Richiamo dopo " + REGOLE.richiamoGg + " giorni lavorativi." };
  if (esito === "Interessato") return { tipo: "Video call", data: iso(piuLav(t, 5)), testo: "In-depth discussion", perche: "Entro una settimana. Con l'ora indicata diventa un appuntamento." };
  if (esito === "Più avanti") return { tipo: li ? "LinkedIn" : "Telefonata", data: iso(piuSett(t, REGOLE.piuAvantiSettimane)), testo: "Follow-up", perche: "Dopo " + REGOLE.piuAvantiSettimane + " settimane, se il cliente non indica una data." };
  return { pausa: true, perche: "L'azienda va in pausa ed esce dalla lista quotidiana." };
}
// Primo contatto con interesse: si propone anche l'email con la brochure per il giorno lavorativo dopo.
// Non torna se con l'azienda c'è già stato un contatto vero o se la brochure è già in agenda o già inviata.
export function brochure(M, id, tranne) {
  const l = M.Interazioni.filter(r => r["ID azienda"] === id && r.ID !== tranne && r.Stato !== "Annullata");
  if (l.some(r => /brochure/i.test((r.Obiettivo || "") + " " + (r.Risultato || "")))) return null;
  if (l.some(r => r.Stato === "Fatta" && !nonRisp(r) && !/^(Email inviata|Messaggio LinkedIn inviato)/i.test(r.Risultato || ""))) return null;
  return { tipo: "Email", data: iso(piuLav(oggi(), 1)), ora: "", testo: "Send the brochure" };
}
export const ESITO = { "Non risponde": "", "Email inviata": "", "Messaggio LinkedIn inviato": "", "Interessato": "Impegno ottenuto", "Più avanti": "Impegno parziale", "Non interessato": "Nessun impegno" };
