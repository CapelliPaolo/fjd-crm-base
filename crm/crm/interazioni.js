// Tabella unica «Interazioni»: sostituisce Attività, Demo, Appuntamenti e Schede incontro.
// Il resto dell'app continua a chiedere le quattro tabelle per nome; qui si decide quali righe e
// quali colonne di Interazioni corrispondono a ciascuna, nello stesso ordine che l'app si aspetta.
export const TABLE = "Interazioni";
export const REG = "Registro";
export const LINK = "Azienda (collegamento)";
export const FLAG = "App v2 attiva";

// Campi della tabella: [nome, tipo del SDK]. Il primo è il campo principale.
export const FIELDS = [
  ["ID", "Text"], [REG, "SingleSelect"], ["Data", "DateTime"], ["Ora inizio", "Text"], ["Ora fine", "Text"],
  ["Stato", "SingleSelect"], ["Tipo", "SingleSelect"], ["ID azienda", "Text"], ["Azienda", "Text"],
  ["Contatto", "Text"], ["Telefono referente", "Text"],
  ["Luogo", "Text"], ["Comune", "Text"], ["Provincia", "Text"],
  ["Obiettivo", "Text"], ["Impegno da ottenere", "Text"], ["Esito", "SingleSelect"], ["Risultato", "Text"],
  ["Prossimo passo", "Text"], ["Data prossimo passo", "DateTime"], ["Responsabile", "Text"], ["Stato scadenza", "SingleSelect"],
  ["ID opportunità", "Text"], ["ID collegato", "Text"], ["Note", "Text"], ["Durata (h)", "Number"], ["Viaggio (h)", "Number"],
  ["Piano", "Text"], ["Weekly call", "Checkbox"], ["Weekly note", "Text"],
  ["Prodotto", "Text"], ["Kit | attrezzo", "Text"], ["ID dealer presente", "Text"], ["Situazione di partenza", "Text"],
  ["Criteri di successo", "Text"], ["Decisore presente", "Text"], ["Data decisione", "DateTime"], ["Esito criteri", "SingleSelect"],
  ["Follow-up entro", "DateTime"], ["Follow-up fatto", "DateTime"], ["Follow-up in tempo", "Text"], ["Data pianificazione", "DateTime"],
  ["Contesto", "Text"], ["Qualifica (dati)", "Text"], ["Domande e risposte (dati)", "Text"], ["Obiezioni (dati)", "Text"],
  ["Prodotti da proporre", "Text"], ["Frase di chiusura", "Text"], ["Generata da", "Text"], ["Aggiornata il", "Text"],
  ["Sopralluogo (dati)", "Text"], ["Verbale (Docs)", "Text"]
];

// Stato unico: a sinistra il valore che usa l'app, a destra quello scritto in Interazioni.
const S_ATT = { "Sì": "Fatta", "No": "Da fare", "Annullata": "Annullata" };
const S_DEMO = { "Richiesta": "Richiesta", "Da confermare": "Da confermare", "Confermata": "Confermata", "Eseguita": "Fatta", "Annullata": "Annullata" };
const S_APP = { "Da confermare": "Da confermare", "Confermato": "Confermata", "Fatto": "Fatta", "Rinviato": "Rinviata", "Annullato": "Annullata" };
const S_SCH = { "Preparata": "Da fare", "In corso": "In corso", "Completata": "Fatta", "Annullata": "Annullata" };

// Colonne nell'ordine della tabella d'origine: [nome d'origine, campo in Interazioni, mappa valori]
export const KINDS = {
  "Attività": { reg: "Attività", cols: [
    ["ID attività", "ID"], ["Data", "Data"], ["ID azienda", "ID azienda"], ["Azienda", "Azienda"], ["Contatto", "Contatto"],
    ["Tipo attività", "Tipo"], ["Obiettivo", "Obiettivo"], ["Impegno da ottenere", "Impegno da ottenere"], ["Esito", "Esito"],
    ["Impegno ottenuto | risultato", "Risultato"], ["Prossima azione (vecchio formato)", "Prossimo passo"],
    ["Data prossima azione (vecchio formato)", "Data prossimo passo"], ["Responsabile", "Responsabile"],
    ["Fatta (Sì = svolta · No = da fare · Annullata)", "Stato", S_ATT], ["Stato scadenza", "Stato scadenza"],
    ["ID opportunità", "ID opportunità"], ["Note", "Note"], ["Durata incontro (h)", "Durata (h)"], ["Viaggio (h)", "Viaggio (h)"],
    ["ID scheda", "ID collegato"], [LINK, LINK], ["Piano", "Piano"], ["Weekly call", "Weekly call"],
    ["Weekly note (why / next step)", "Weekly note"]] },
  "Demo": { reg: "Demo", cols: [
    ["ID demo", "ID"], ["Data", "Data"], ["ID azienda", "ID azienda"], ["Azienda", "Azienda"], ["ID opportunità", "ID opportunità"],
    ["Sito | indirizzo", "Luogo"], ["Prodotto", "Prodotto"], ["Kit | attrezzo", "Kit | attrezzo"], ["ID dealer presente", "ID dealer presente"],
    ["Situazione di partenza (misurata)", "Situazione di partenza"], ["Criteri di successo", "Criteri di successo"],
    ["Decisore presente", "Decisore presente"], ["Data decisione concordata", "Data decisione"], ["Stato", "Stato", S_DEMO],
    ["Esito criteri", "Esito criteri"], ["Risultati osservati", "Risultato"], ["Follow-up entro", "Follow-up entro"],
    ["Follow-up fatto (data)", "Follow-up fatto"], ["Follow-up in tempo", "Follow-up in tempo"], ["Note", "Note"], ["Ora", "Ora inizio"],
    ["Comune", "Comune"], ["Provincia", "Provincia"], ["Referente sul posto", "Contatto"], ["Telefono referente", "Telefono referente"],
    ["Data pianificazione", "Data pianificazione"], [LINK, LINK]] },
  "Appuntamenti": { reg: "Appuntamento", cols: [
    ["ID appuntamento", "ID"], ["Data", "Data"], ["Ora inizio", "Ora inizio"], ["Ora fine", "Ora fine"], ["ID azienda", "ID azienda"],
    ["Azienda", "Azienda"], ["Tipo", "Tipo"], ["Stato", "Stato", S_APP], ["Luogo | indirizzo", "Luogo"], ["Comune", "Comune"],
    ["Provincia", "Provincia"], ["Referente sul posto", "Contatto"], ["Telefono referente", "Telefono referente"],
    ["ID demo", "ID collegato"], ["ID opportunità", "ID opportunità"], ["Obiettivo", "Obiettivo"], ["Note", "Note"], [LINK, LINK]] },
  "Schede incontro": { reg: "Scheda incontro", cols: [
    ["ID scheda", "ID"], ["ID appuntamento | demo", "ID collegato"], ["ID azienda", "ID azienda"], ["Azienda", "Azienda"], ["Data", "Data"],
    ["Tipo", "Tipo"], ["Stato scheda", "Stato", S_SCH], ["Obiettivo", "Obiettivo"], ["Impegno da ottenere", "Impegno da ottenere"],
    ["Contesto (fatti)", "Contesto"], ["Qualifica (dati)", "Qualifica (dati)"], ["Domande e risposte (dati)", "Domande e risposte (dati)"],
    ["Obiezioni (dati)", "Obiezioni (dati)"], ["Prodotti da proporre", "Prodotti da proporre"], ["Frase di chiusura", "Frase di chiusura"],
    ["Appunti", "Note"], ["Impegno ottenuto", "Risultato"], ["Esito", "Esito"], ["Prossimo passo", "Prossimo passo"],
    ["Data prossimo passo", "Data prossimo passo"], ["Generata da", "Generata da"], ["Aggiornata il", "Aggiornata il"],
    ["ID opportunità", "ID opportunità"], ["Sopralluogo (dati)", "Sopralluogo (dati)"], ["Verbale (Docs)", "Verbale (Docs)"], [LINK, LINK]] }
};

const inv = m => Object.fromEntries(Object.entries(m).map(([a, b]) => [b, a]));
export const toNew = (map, v) => (map && v != null && map[v] != null ? map[v] : v);
export const toOld = (map, v) => { const i = map && inv(map); return i && v != null && i[v] != null ? i[v] : v; };

// Vista di una delle quattro tabelle costruita sulle righe di Interazioni già lette.
export function project(kind, base) {
  const k = KINDS[kind], at = {};
  base.fields.forEach((f, i) => { at[f.name] = i; });
  const miss = k.cols.filter(c => at[c[1]] == null).map(c => c[1]);
  if (at[REG] == null) miss.push(REG);
  if (miss.length) throw { code: "tool_error", message: "In Interazioni mancano i campi: " + miss.join(", ") };
  const fields = k.cols.map(c => ({ ...base.fields[at[c[1]]], name: c[0], src: c[1], vmap: c[2] || null }));
  const recIds = [], rows = [];
  base.rows.forEach((r, i) => {
    if (r[at[REG]] !== k.reg) return;
    recIds.push(base.recIds[i]);
    rows.push(k.cols.map(c => toOld(c[2], r[at[c[1]]])));
  });
  return { fields, recIds, rows };
}

// Orario scritto dall'app in testa all'obiettivo («10:30 · …»): va anche in «Ora inizio».
export const hourOf = t => { const m = String(t || "").match(/^(\d{1,2}:\d{2}) · /); return m ? m[1].padStart(5, "0") : ""; };

// Riga d'origine → valori per campo di Interazioni.
export function convert(kind, names, row) {
  const k = KINDS[kind], out = { [REG]: k.reg };
  k.cols.forEach(c => { if (c[0] === LINK) return; const i = names.indexOf(c[0]); if (i >= 0) out[c[1]] = toNew(c[2], row[i] == null ? "" : row[i]); });
  if (kind === "Attività" && hourOf(out.Obiettivo)) out["Ora inizio"] = hourOf(out.Obiettivo);
  if (kind === "Demo") out.Tipo = "Demo";
  return out;
}
