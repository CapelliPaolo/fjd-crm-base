// Export settimanale per la dashboard "FJD Italia · Demo e mercato".
// Aggiunge al pannello di setup la voce 7: un file JSON con le tabelle che la dashboard legge,
// la creazione (su richiesta) della tabella Trasferte e un avviso in app se l'ultimo export ha più di 7 giorni.
const FB = () => window.__fjdBase;
const TABLES = ["Aziende", "Attività", "Demo", "Richieste demo", "Appuntamenti", "Opportunità", "Trasferte"];
const KEY = "fjd2LastExport";
const TRASFERTE_FIELDS = [
  ["ID trasferta", "Text"], ["Data", "DateTime"], ["Destinazione", "Text"], ["ID azienda", "Text"],
  ["Km", "Number"], ["Ore guida", "Number"], ["Spese €", "Number"], ["Note", "Text"]
];

const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const lastExport = () => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } };
const daysSince = iso => iso ? Math.floor((Date.now() - new Date(iso + "T12:00:00").getTime()) / 864e5) : null;

async function buildBundle(log) {
  const { loadTable } = FB();
  const tables = {};
  for (const name of TABLES) {
    const t = await loadTable(name, true);
    if (!t) { log(name + ": tabella non presente, saltata"); continue; }
    tables[name] = [t.fields.map(f => f.name), ...t.rows.filter(r => r.some(c => c !== "" && c != null))];
    log(name + ": " + (tables[name].length - 1) + " righe");
  }
  return { kind: "fjd-export", version: 1, exportDate: today(), tables };
}

async function createTrasferte(log) {
  const { bitable, FieldType, tableList, resetTables } = FB();
  const list = await tableList();
  if (list["Trasferte"]) { log("La tabella Trasferte esiste già."); return; }
  await bitable.base.addTable({ name: "Trasferte", fields: TRASFERTE_FIELDS.map(([name, type]) => ({ name, type: FieldType[type] })) });
  resetTables();
  log("Tabella Trasferte creata: " + TRASFERTE_FIELDS.map(f => f[0]).join(", ") + ".");
}

function mountPanel() {
  const panel = document.getElementById("setupPanel");
  if (!panel || document.getElementById("exBox")) return;
  const box = el("div", "item"); box.id = "exBox";
  box.appendChild(el("strong", null, "7. Export settimanale per la dashboard"));
  const meta = el("div", "meta");
  box.appendChild(meta);
  const msg = el("div", "msg"); msg.style.whiteSpace = "pre-line";
  const log = s => { msg.textContent += (msg.textContent ? "\n" : "") + s; };
  const acts = el("div", "actions");
  const bExp = el("button", "small", "Scarica export");
  const bCopy = el("button", "small ghost", "Copia negli appunti");
  const bTr = el("button", "small ghost", "Crea tabella Trasferte");
  [bExp, bCopy, bTr].forEach(b => { b.type = "button"; acts.appendChild(b); });
  box.appendChild(acts); box.appendChild(msg);
  const refreshMeta = () => {
    const d = lastExport(), n = daysSince(d);
    meta.textContent = "Ogni venerdì: scarica il file e importalo nella dashboard con «Importa export». Tabelle incluse: " + TABLES.join(", ") +
      ". Ultimo export da questo dispositivo: " + (d ? d.split("-").reverse().join("/") + " (" + n + " giorni fa)" : "mai") + ".";
  };
  refreshMeta();
  const done = () => { try { localStorage.setItem(KEY, today()); } catch (e) {} refreshMeta(); const b = document.getElementById("exBanner"); if (b) b.remove(); };

  bExp.addEventListener("click", async () => {
    bExp.disabled = true; msg.textContent = "";
    try {
      const bundle = await buildBundle(log);
      const blob = new Blob([JSON.stringify(bundle)], { type: "application/json" });
      const a = el("a"); a.href = URL.createObjectURL(blob); a.download = "FJD_export_" + bundle.exportDate + ".json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      log("File " + a.download + " pronto. Se il download non parte dentro Lark, usa «Copia negli appunti» e incolla nella dashboard.");
      done();
    } catch (e) { log("Errore: " + (e && e.message || e)); }
    bExp.disabled = false;
  });
  bCopy.addEventListener("click", async () => {
    bCopy.disabled = true; msg.textContent = "";
    try {
      const bundle = await buildBundle(log);
      await navigator.clipboard.writeText(JSON.stringify(bundle));
      log("Export copiato negli appunti: nella dashboard apri «Importa export» e incollalo.");
      done();
    } catch (e) { log("Copia non riuscita: " + (e && e.message || e) + ". Usa «Scarica export»."); }
    bCopy.disabled = false;
  });
  let armed = false;
  bTr.addEventListener("click", async () => {
    if (!armed) { armed = true; bTr.textContent = "Conferma: crea Trasferte"; log("Premi di nuovo per aggiungere alla Base la tabella Trasferte (" + TRASFERTE_FIELDS.map(f => f[0]).join(", ") + ")."); return; }
    bTr.disabled = true;
    try { await createTrasferte(log); bTr.textContent = "Fatto"; } catch (e) { log("Errore: " + (e && e.message || e)); bTr.textContent = "Riprova"; bTr.disabled = false; armed = false; }
  });
  // solo il riquadro messaggi figlio diretto del pannello: quelli dentro le altre voci non vanno bene come riferimento
  const ref = [...panel.children].find(c => c.classList.contains("msg"));
  panel.insertBefore(box, ref || null);
}

function mountBanner() {
  const n = daysSince(lastExport());
  const friday = new Date().getDay() === 5;
  if (!(n == null ? friday : n >= 7) || document.getElementById("exBanner")) return;
  const b = el("div"); b.id = "exBanner";
  b.style.cssText = "margin:8px 0;padding:8px 12px;border-radius:8px;background:#FFF4E0;color:#5A3B00;font-size:13px;display:flex;gap:10px;align-items:center;justify-content:space-between";
  b.appendChild(el("span", null, n == null ? "Export settimanale per la dashboard: non ancora fatto da questo dispositivo." : "Export settimanale per la dashboard: ultimo " + n + " giorni fa."));
  const go = el("button", "small", "Apri export"); go.type = "button";
  go.addEventListener("click", () => {
    const p = document.getElementById("setupPanel");
    if (p && p.style.display === "none") { const g = document.querySelector('button[title="Manutenzione Base"]'); if (g) g.click(); else p.style.display = ""; }
    setTimeout(() => { const x = document.getElementById("exBox"); if (x) x.scrollIntoView({ behavior: "smooth" }); }, 200);
  });
  b.appendChild(go);
  const main = document.querySelector("main");
  if (main) main.insertBefore(b, main.firstChild);
}

// Rimette le voci del pannello ⚙ Base in ordine numerico (0, 1, 2 … 7), con il riquadro dei messaggi in fondo.
function sortPanel() {
  const panel = document.getElementById("setupPanel");
  if (!panel) return;
  const items = [...panel.children].filter(c => c.classList.contains("item"));
  const num = c => { const m = ((c.querySelector("strong") || {}).textContent || "").match(/^\s*(\d+)\./); return m ? +m[1] : 99; };
  const msg = [...panel.children].find(c => c.classList.contains("msg") && !c.closest(".item"));
  items.sort((a, b) => num(a) - num(b)).forEach(c => panel.insertBefore(c, msg || null));
}

export function mountExport() {
  try { mountPanel(); } catch (e) { console.error(e); }
  try { sortPanel(); } catch (e) { console.error(e); }
  try { mountBanner(); } catch (e) { console.error(e); }
}
