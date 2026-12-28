// Accesso alla Base: letture per nome di campo, scritture vere solo se la modalità è attiva.
// In prova ogni modifica resta nel modello in memoria e si perde ricaricando.
import { bitable, dashboard, FieldType as T } from "https://cdn.jsdelivr.net/npm/@lark-base-open/js-sdk@1.0.2/+esm";
import * as IX from "./interazioni.js?v=12281030";

export const M = {};          // righe per tabella: { campo: testo, _id: record }
export let live = false;
const TB = {}, MT = {}, OPT = {};
const p2 = n => String(n).padStart(2, "0");
export const iso = d => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
export function pd(s) {        // testo → data locale
  if (!s) return null; let m = String(s).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = String(s).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
}
export const num = s => { if (typeof s === "number") return s; const t = String(s || "").replace(/[^\d,.-]/g, ""); if (!t) return 0;
  const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "") : t); return isNaN(n) ? 0 : n; };

const txt = v => v == null ? "" : Array.isArray(v) ? v.map(x => x == null ? "" : typeof x === "object" ? (x.text ?? x.name ?? "") : String(x)).join("") : typeof v === "object" ? (v.text || v.name || "") : String(v);
function dec(f, v) {
  if (v == null) return "";
  switch (f.type) {
    case T.DateTime: return iso(new Date(v));
    case T.Checkbox: return v ? "Sì" : "";
    case T.MultiSelect: return v.map(x => x.text).join(", ");
    case T.Number: case T.Currency: return typeof v === "number" ? v : num(txt(v));
    default: return txt(v);
  }
}
async function enc(name, f, v) {
  if (v === "" || v == null) return null;
  switch (f.type) {
    case T.DateTime: { const d = pd(v); return d ? d.getTime() : null; }
    case T.Number: case T.Currency: return num(v);
    case T.Checkbox: return v === true || v === "Sì";
    case T.SingleSelect: case T.MultiSelect: {
      const k = name + "|" + f.id; const o = OPT[k] = OPT[k] || { f: await TB[name].getField(f.id) }; o.l = o.l || await o.f.getOptions();
      const out = [];
      for (const n of f.type === T.MultiSelect ? [].concat(v) : [String(v)]) {
        if (!o.l.some(x => x.name === n)) { await o.f.addOption(n); o.l = await o.f.getOptions(); }
        const x = o.l.find(x => x.name === n); out.push({ id: x.id, text: x.name });
      }
      return f.type === T.MultiSelect ? out : out[0];
    }
    case T.Url: return [{ type: "url", text: String(v), link: String(v) }];
    default: return [{ type: "text", text: String(v) }];
  }
}
// Pagina a sinistra: finché non è stata aggiunta, Lark apre l'app in modalità «crea» e aspetta la conferma.
export const daAggiungere = () => /[?&]is(Create|Config)=1/.test(location.href);
export const aggiungiPagina = () => dashboard.saveConfig({ dataConditions: [], customConfig: { app: "crm" } });
export const leggi = name => read(name);
async function read(name) {
  const t = TB[name]; if (!t) return null;
  const fs = MT[name] = await t.getFieldMetaList(), out = []; let tok, more = true;
  while (more) {
    const r = await t.getRecordsByPage(tok ? { pageSize: 200, pageToken: tok } : { pageSize: 200 });
    for (const x of r.records) { const o = { _id: x.recordId }; for (const f of fs) o[f.name] = dec(f, x.fields[f.id]); out.push(o); }
    more = r.hasMore; tok = r.pageToken;
  }
  return out;
}
const OTHER = ["Contatti", "Opportunità", "Richieste demo", "Temi Kea", "Daily inviati", "Obiettivi", "Report inviati"];
export async function load() {
  for (const t of await bitable.base.getTableList()) TB[await t.getName()] = t;
  M.Parametri = await read("Parametri") || [];
  const fl = M.Parametri.find(r => String(r.Parametro || "").trim() === IX.FLAG);
  live = !!(fl && /^(1|Sì)$/.test(String(fl.Valore).trim()) && TB[IX.TABLE]);
  M.Aziende = (await read("Aziende") || []).filter(r => r["ID azienda"]);
  if (live) M.Interazioni = (await read(IX.TABLE)).filter(r => r.ID);
  else {                      // finché si lavora con l'app attuale, i dati freschi sono nelle tabelle di oggi
    M.Interazioni = [];
    for (const k of Object.keys(IX.KINDS)) {
      const rows = await read(k) || [], names = (MT[k] || []).map(f => f.name);
      for (const r of rows) { const o = IX.convert(k, names, names.map(n => r[n])); if (o.ID) { o._id = "orig:" + r._id; M.Interazioni.push(o); } }
    }
  }
  await Promise.all(OTHER.map(async n => { M[n] = await read(n) || []; }));
  await assicura("Opportunità", "Data cambio fase");
}
// Crea un campo data che manca (una volta sola); se la Base lo rifiuta l'app continua senza.
async function assicura(name, campo) {
  const t = TB[name]; if (!live || !t || !MT[name] || MT[name].some(f => f.name === campo)) return;
  try { await t.addField({ type: T.DateTime, name: campo }); MT[name] = await t.getFieldMetaList(); } catch (e) { console.warn("Campo non creato: " + campo, e); }
}
// Prima di una scrittura vera rilegge la tabella: evita ID doppi se è aperta un'altra finestra.
export async function fresh(name) { if (live) { const r = await read(name); if (r) M[name] = name === "Interazioni" ? r.filter(x => x.ID) : name === "Aziende" ? r.filter(x => x["ID azienda"]) : r; } }
export let simulate = 0;
export async function add(name, o) {
  if (live) {
    const f = {}; const by = Object.fromEntries(MT[name].map(m => [m.name, m]));
    for (const k in o) if (by[k]) { const v = await enc(name, by[k], o[k]); if (v != null) f[by[k].id] = v; }
    const az = o["ID azienda"] && M.Aziende.find(a => a["ID azienda"] === o["ID azienda"]);
    if (az && by[IX.LINK]) f[by[IX.LINK].id] = { recordIds: [az._id], tableId: TB.Aziende.id, text: "", type: "text" };
    o._id = await TB[name].addRecord({ fields: f });
  } else { o._id = "prova-" + (++simulate); }
  for (const k in o) if (Array.isArray(o[k])) o[k] = o[k].join(", ");
  M[name].push(o); return o;
}
export async function set(name, row, ch) {
  if (live) {
    const f = {}; const by = Object.fromEntries(MT[name].map(m => [m.name, m]));
    for (const k in ch) if (by[k]) f[by[k].id] = await enc(name, by[k], ch[k]);
    await TB[name].setRecord(row._id, { fields: f });
  } else simulate++;
  const cur = M[name].find(r => r._id === row._id) || row; const loc = Object.fromEntries(Object.entries(ch).map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : v]));
  Object.assign(cur, loc); Object.assign(row, loc);
}
export const nextId = (name, field, pre) => pre + String(Math.max(0, ...M[name].map(r => String(r[field] || "")).filter(x => x.startsWith(pre)).map(x => +(x.match(/(\d+)$/) || [0, 0])[1])) + 1).padStart(4, "0");
