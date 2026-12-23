// Demo in campo: rilievi strutturati nel report demo, ticket tecnico per FJD (EN),
// rapporto demo (interno o per il cliente) e guida demo per prodotto.
// Si aggancia alla vista Demo esistente; scrive solo nelle tabelle Demo (tramite il report già esistente) e Ticket.
const FB = () => window.__fjdBase;
const el = (tag, props, txt) => { const e = document.createElement(tag); if (props) Object.assign(e, props); if (txt != null) e.textContent = txt; return e; };
const $ = id => document.getElementById(id);
const todayIso = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const MARK = "— Rilievi in campo —";

// Colonne della tabella Demo (stesso ordine del CRM)
const D = { id: 0, data: 1, idAz: 2, az: 3, opp: 4, sito: 5, prod: 6, kit: 7, dealer: 8, partenza: 9, criteri: 10, decisore: 11, dataDec: 12, stato: 13, esito: 14, risultati: 15, fuEntro: 16, fuFatto: 17, note: 19, ora: 20, comune: 21, prov: 22, referente: 23 };

const CHECK = [
  "Terreno non saturo d'acqua",
  "Pendenze entro i limiti di scheda",
  "Segnale RTK verificato (NTRIP/CORS o base)",
  "Accesso e copertura assicurativa confermati",
  "Firmware aggiornato, batteria carica e di ricambio",
  "Superintendent / green keeper presente"
];

// ---------- dati ----------
async function demoRows() {
  const t = await FB().loadTable("Demo", true);
  return t ? t.rows.filter(r => r[D.id]) : [];
}
let AZN = null;
async function azNames() {
  if (AZN) return AZN;
  const t = await FB().loadTable("Aziende");
  AZN = {}; if (t) t.rows.forEach(r => { if (r[0]) AZN[r[0]] = r[2]; });
  return AZN;
}
const conductor = (r, names) => {
  const d = String(r[D.dealer] || "").trim();
  if (!d || /FJD diretto/i.test(d)) return "FJD diretto (Paolo Capelli)";
  const id = (d.match(/^(IT-\d{3,5})/i) || [])[1];
  return "Dealer " + (id && names[id.toUpperCase()] ? names[id.toUpperCase()] : d);
};

// ---------- 1. rilievi nel report demo ----------
function mountRilievi() {
  const form = $("fRep"), ris = $("dm-ris");
  if (!form || !ris || $("dc-box")) return;
  const box = el("fieldset", { id: "dc-box" });
  box.style.cssText = "border:1px solid var(--line,#ddd);border-radius:10px;padding:10px 12px;display:grid;gap:10px";
  box.appendChild(el("legend", null, "Rilievi in campo")).style.cssText = "font-weight:700;padding:0 6px";
  const info = el("div", { className: "hint", id: "dc-cond" }); box.appendChild(info);

  const chk = el("div"); chk.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;font-size:13px";
  CHECK.forEach((c, i) => { const l = el("label"); l.style.cssText = "display:flex;gap:6px;align-items:center;font-weight:400";
    const cb = el("input", { type: "checkbox", id: "dc-ck" + i }); cb.style.width = "auto"; l.appendChild(cb); l.appendChild(document.createTextNode(c)); chk.appendChild(l); });
  box.appendChild(el("strong", null, "Go / no-go")); box.appendChild(chk);

  const mk = (id, label, type, ph) => { const l = el("label", { htmlFor: id }, label); const i = el(type === "select" ? "select" : "input", { id }); if (type !== "select") { i.type = type; if (type === "number") { i.step = "any"; i.min = "0"; } if (ph) i.placeholder = ph; } l.appendChild(i); return l; };
  const r1 = el("div", { className: "row" });
  r1.appendChild(mk("dc-matr", "Matricola / firmware", "text", "SN… / v…"));
  const cond = mk("dc-terr", "Condizioni terreno", "select");
  ["", "Asciutto", "Umido", "Bagnato", "Saturo"].forEach(v => cond.querySelector("select").appendChild(el("option", { value: v }, v || "—")));
  r1.appendChild(cond); box.appendChild(r1);
  const r2 = el("div", { className: "row" });
  r2.appendChild(mk("dc-area", "Superficie lavorata (m²)", "number"));
  r2.appendChild(mk("dc-ore", "Tempo di lavoro (h)", "number"));
  r2.appendChild(mk("dc-hoc", "Altezza di taglio (mm)", "number"));
  box.appendChild(r2);
  const r3 = el("div", { className: "row" });
  r3.appendChild(mk("dc-pend", "Pendenza max lavorata (°)", "number"));
  r3.appendChild(mk("dc-int", "Interventi manuali (n.)", "number"));
  const resa = el("div", { id: "dc-resa", className: "hint" }); resa.style.alignSelf = "end"; r3.appendChild(resa);
  box.appendChild(r3);

  // problemi tecnici + ticket
  const pl = el("label", { htmlFor: "dc-prob" }, "Problemi tecnici (in italiano, finiscono nel report)");
  pl.appendChild(el("textarea", { id: "dc-prob", rows: 2, placeholder: "Es. perdita fix RTK sotto gli alberi alla buca 7, 3 volte in 20 minuti" }));
  box.appendChild(pl);
  const tl = el("label", { htmlFor: "dc-ticket" }, "Ticket per FJD (in inglese)");
  tl.appendChild(el("textarea", { id: "dc-ticket", rows: 3, placeholder: "Issue: … · When/how often: … · Conditions: … · Expected vs actual: … · Photos/logs: …" }));
  box.appendChild(tl);
  const ta = el("div", { className: "actions" });
  const tb = el("button", { type: "button", className: "small ghost", id: "dc-tk" }, "Crea ticket FJD");
  const tm = el("span", { className: "hint", id: "dc-tkmsg" });
  ta.appendChild(tb); ta.appendChild(tm); box.appendChild(ta);

  ris.closest("label").before(box);

  const upd = () => { const a = parseFloat($("dc-area").value), h = parseFloat($("dc-ore").value);
    resa.textContent = a > 0 && h > 0 ? "Resa misurata: " + Math.round(a / h).toLocaleString("it-IT") + " m²/h" : ""; };
  $("dc-area").addEventListener("input", upd); $("dc-ore").addEventListener("input", upd);

  // mostra chi ha condotto la demo scelta
  const showCond = async () => { const id = $("dm-demo") && $("dm-demo").value; if (!id) { info.textContent = ""; return; }
    const [rows, names] = await Promise.all([demoRows(), azNames()]); const r = rows.find(x => x[D.id] === id);
    info.textContent = r ? "Condotta da: " + conductor(r, names) + " · " + (r[D.prod] || "") + (r[D.kit] ? " + " + r[D.kit] : "") : ""; };
  $("dm-demo") && $("dm-demo").addEventListener("change", showCond); setTimeout(showCond, 800);

  // ticket: due clic, scrive una riga in Ticket
  let armed = false;
  tb.addEventListener("click", async () => {
    const txt = $("dc-ticket").value.trim(), id = $("dm-demo") && $("dm-demo").value;
    if (!id) { tm.textContent = "Scegli la demo."; return; }
    if (!txt) { tm.textContent = "Scrivi il ticket in inglese."; return; }
    if (!armed) { armed = true; tb.textContent = "Conferma: crea ticket"; tm.textContent = "Premi di nuovo per aggiungerlo alla tabella Ticket."; return; }
    tb.disabled = true; tm.textContent = "Scrivo…";
    try { const tid = await createTicket(id, txt); tm.textContent = "Ticket " + tid + " creato."; $("dc-ticket").value = ""; tb.textContent = "Crea ticket FJD"; }
    catch (e) { tm.textContent = "Errore: " + (e && e.message || e); tb.textContent = "Riprova"; }
    tb.disabled = false; armed = false;
  });

  // dopo un salvataggio riuscito l'app scrive «Report salvato»: svuoto anche i rilievi
  const dmMsg = $("dm-msg");
  if (dmMsg) new MutationObserver(() => { if (/Report salvato/.test(dmMsg.textContent)) {
    ["dc-matr", "dc-terr", "dc-area", "dc-ore", "dc-hoc", "dc-pend", "dc-int", "dc-prob"].forEach(i => { if ($(i)) $(i).value = ""; });
    CHECK.forEach((c, i) => { $("dc-ck" + i).checked = false; }); upd(); } }).observe(dmMsg, { childList: true, characterData: true, subtree: true });

  // al salvataggio del report, i rilievi entrano in testa ai «Risultati osservati»
  document.addEventListener("submit", ev => {
    if (ev.target !== form) return;
    const block = rilieviText(); if (!block) return;
    const cur = ris.value; if (cur.startsWith(MARK)) return;
    ris.value = block + (cur.trim() ? "\n\n" + cur : "");
  }, true);
}

function rilieviText() {
  const v = id => ($(id) && $(id).value || "").trim();
  const checks = CHECK.map((c, i) => ($("dc-ck" + i).checked ? "✓ " : "✗ ") + c);
  const anyCheck = CHECK.some((c, i) => $("dc-ck" + i).checked);
  const a = parseFloat(v("dc-area")), h = parseFloat(v("dc-ore"));
  const lines = [];
  if (v("dc-matr")) lines.push("Matricola/firmware: " + v("dc-matr"));
  if (v("dc-terr")) lines.push("Terreno: " + v("dc-terr"));
  if (a > 0) lines.push("Superficie: " + a.toLocaleString("it-IT") + " m²");
  if (h > 0) lines.push("Tempo: " + String(h).replace(".", ",") + " h");
  if (a > 0 && h > 0) lines.push("Resa: " + Math.round(a / h).toLocaleString("it-IT") + " m²/h");
  if (v("dc-hoc")) lines.push("Altezza di taglio: " + v("dc-hoc") + " mm");
  if (v("dc-pend")) lines.push("Pendenza max: " + v("dc-pend") + "°");
  if (v("dc-int")) lines.push("Interventi manuali: " + v("dc-int"));
  if (v("dc-prob")) lines.push("Problemi tecnici: " + v("dc-prob"));
  if (!lines.length && !anyCheck) return "";
  return MARK + "\n" + (anyCheck ? "Go/no-go: " + checks.join(" · ") + "\n" : "") + lines.join("\n") + "\n— fine rilievi —";
}

async function createTicket(demoId, text) {
  const { loadTable, toCell } = FB();
  const [rows, names] = await Promise.all([demoRows(), azNames()]);
  const r = rows.find(x => x[D.id] === demoId); if (!r) throw new Error("demo non trovata");
  const t = await loadTable("Ticket", true); if (!t) throw new Error("tabella Ticket non trovata nella Base");
  let max = 0; t.rows.forEach(x => { const m = String(x[0] || "").match(/(\d+)$/); if (m) max = Math.max(max, +m[1]); });
  const tid = "TK-" + String(max + 1).padStart(4, "0");
  const dealerRaw = String(r[D.dealer] || ""); const did = (dealerRaw.match(/^(IT-\d{3,5})/i) || [])[1] || "";
  const vals = {
    "ID ticket": tid, "Apertura (data e ora)": todayIso(), "ID dealer": did.toUpperCase(),
    "Dealer": did ? (names[did.toUpperCase()] || dealerRaw) : "FJD diretto", "ID azienda cliente": r[D.idAz],
    "Cliente": names[r[D.idAz]] || r[D.az] || "", "Prodotto": r[D.prod] || "", "Matricola": ($("dc-matr") && $("dc-matr").value.trim()) || "",
    "Problema": text, "Stato": "Aperto", "Note": "From demo " + demoId + " on " + (r[D.data] || "")
  };
  const fields = {};
  for (const f of t.fields) { if (vals[f.name] == null || vals[f.name] === "") continue;
    const c = await toCell(f, String(vals[f.name]), t.table); if (c !== undefined && c !== null) fields[f.id] = c; }
  await t.table.addRecords([{ fields }]);
  try { await FB().mcp.invalidate(); } catch (e) {}
  return tid;
}

// ---------- 2. rapporto demo ----------
function parseRilievi(txt) {
  const s = String(txt || ""); const i = s.indexOf(MARK); if (i < 0) return { ril: "", rest: s.trim() };
  const j = s.indexOf("— fine rilievi —", i);
  const ril = s.slice(i + MARK.length, j < 0 ? undefined : j).trim();
  const rest = (s.slice(0, i) + (j < 0 ? "" : s.slice(j + "— fine rilievi —".length))).trim();
  return { ril, rest };
}
function reportHtml(r, names, kind) {
  const esc = x => String(x ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const p = x => esc(x).replace(/\n/g, "<br>");
  const { ril, rest } = parseRilievi(r[D.risultati]);
  const cliente = names[r[D.idAz]] || r[D.az] || r[D.idAz];
  const row = (k, v) => v ? `<tr><th>${esc(k)}</th><td>${p(v)}</td></tr>` : "";
  const rilRows = ril.split("\n").filter(Boolean).map(l => { const k = l.indexOf(":"); return k > 0 ? row(l.slice(0, k), l.slice(k + 1).trim()) : row("", l); }).join("");
  const internal = kind === "interno";
  return `<div class="dc-rep">
  <div class="dc-head"><div><div class="dc-k">FJ Dynamics Italia · Sport &amp; Landscape</div><h1>Rapporto demo ${internal ? "(interno)" : ""}</h1></div><div class="dc-k">${esc(r[D.id])} · ${esc(r[D.data])}</div></div>
  <table>${row("Cliente", cliente)}${row("Sito", [r[D.sito], r[D.comune], r[D.prov]].filter(Boolean).join(", "))}${row("Prodotto", r[D.prod] + (r[D.kit] ? " + " + r[D.kit] : ""))}${row("Condotta da", conductor(r, names))}${row("Referente sul posto", r[D.referente])}</table>
  <h2>Situazione di partenza</h2><p>${p(r[D.partenza] || "—")}</p>
  <h2>Criteri di successo</h2><p>${p(r[D.criteri] || "—")}</p>
  ${rilRows ? `<h2>Rilievi in campo</h2><table>${rilRows}</table>` : ""}
  <h2>Risultati osservati</h2><p>${p(rest || "—")}</p>
  <h2>Esito sui criteri</h2><p><b>${esc(r[D.esito] || "Da valutare")}</b></p>
  ${internal ? `<h2>Note interne</h2><table>${row("Decisore presente", r[D.decisore])}${row("Data decisione concordata", r[D.dataDec])}${row("Opportunità", r[D.opp])}${row("Follow-up entro", r[D.fuEntro])}${row("Follow-up fatto", r[D.fuFatto])}${row("Note", r[D.note])}</table>` : `<p class="dc-k" style="margin-top:18px">Paolo Capelli · Country Manager FJDynamics Italia</p>`}
  </div>`;
}
const REP_CSS = `.dc-rep{font-family:Verdana,Geneva,sans-serif;font-size:12.5px;line-height:1.55;color:#111;background:#fff;padding:22px;border-radius:10px;text-align:justify}
.dc-rep h1{font-size:20px;margin:2px 0 0}.dc-rep h2{font-size:14px;margin:16px 0 4px;color:#143225;border-bottom:1px solid #ddd;padding-bottom:2px}
.dc-rep table{width:100%;border-collapse:collapse;margin:6px 0}.dc-rep th{width:30%;text-align:left;vertical-align:top;color:#555;font-weight:600;padding:4px 8px 4px 0;border-bottom:1px dashed #e3e3e3}
.dc-rep td{padding:4px 0;border-bottom:1px dashed #e3e3e3;vertical-align:top}.dc-head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #143225;padding-bottom:8px}
.dc-k{font-size:11px;color:#666;letter-spacing:.02em}
@media print{body>*:not(#dc-print){display:none!important}#dc-print{display:block!important;position:static!important}#dc-print .dc-bar{display:none!important}}`;

function mountRapporto(view) {
  if ($("dc-repcard")) return;
  const st = el("style", null, REP_CSS); document.head.appendChild(st);
  const card = el("div", { className: "card", id: "dc-repcard" });
  const hr = el("div", { className: "hrow" }); hr.appendChild(el("h2", null, "Rapporto demo")); card.appendChild(hr);
  card.appendChild(el("p", { className: "hint" }, "Dalla demo refertata genera il rapporto: versione interna completa, oppure versione per il cliente senza note interne. Stampa / PDF oppure copia il testo."));
  const row = el("div", { className: "row" });
  const ls = el("label", null, "Demo"); const sel = el("select", { id: "dc-repsel" }); ls.appendChild(sel); row.appendChild(ls);
  const lk = el("label", null, "Versione"); const kind = el("select", { id: "dc-repkind" });
  [["interno", "Interna"], ["cliente", "Per il cliente"]].forEach(([v, t]) => kind.appendChild(el("option", { value: v }, t))); lk.appendChild(kind); row.appendChild(lk);
  card.appendChild(row);
  const acts = el("div", { className: "actions" });
  const bGen = el("button", { type: "button", className: "small" }, "Genera rapporto"); acts.appendChild(bGen); card.appendChild(acts);
  const msg = el("div", { className: "msg" }); card.appendChild(msg);
  view.insertBefore(card, view.children[1] || null);

  const fill = async () => { const rows = await demoRows(); const names = await azNames(); const cur = sel.value; sel.innerHTML = "";
    rows.filter(r => /eseguit|svolt|fatt/i.test(r[D.stato] || "") || r[D.esito]).sort((a, b) => String(b[D.data]).localeCompare(String(a[D.data]))).forEach(r =>
      sel.appendChild(el("option", { value: r[D.id] }, r[D.id] + " · " + (r[D.data] || "") + " · " + (names[r[D.idAz]] || r[D.az] || "") + " · " + (r[D.prod] || ""))));
    if (!sel.options.length) sel.appendChild(el("option", { value: "" }, "Nessuna demo refertata"));
    if (cur) sel.value = cur; };
  card.addEventListener("pointerenter", fill, { once: true }); setTimeout(fill, 1200);

  bGen.addEventListener("click", async () => {
    msg.textContent = ""; const id = sel.value; if (!id) { msg.textContent = "Nessuna demo refertata da riportare."; return; }
    const [rows, names] = await Promise.all([demoRows(), azNames()]); const r = rows.find(x => x[D.id] === id); if (!r) return;
    let ov = $("dc-print"); if (ov) ov.remove();
    ov = el("div", { id: "dc-print" }); ov.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);overflow:auto;padding:24px";
    const wrap = el("div"); wrap.style.cssText = "max-width:820px;margin:0 auto";
    const bar = el("div", { className: "dc-bar actions" }); bar.style.cssText = "display:flex;gap:8px;justify-content:flex-end;margin-bottom:8px";
    const bP = el("button", { type: "button", className: "small" }, "Stampa / PDF"), bC = el("button", { type: "button", className: "small ghost" }, "Copia testo"), bX = el("button", { type: "button", className: "small ghost" }, "Chiudi");
    [bP, bC, bX].forEach(b => bar.appendChild(b)); wrap.appendChild(bar);
    const body = el("div"); body.innerHTML = reportHtml(r, names, kind.value); wrap.appendChild(body); ov.appendChild(wrap); document.body.appendChild(ov);
    bX.onclick = () => ov.remove();
    bP.onclick = () => { try { window.print(); } catch (e) { msg.textContent = "Stampa non disponibile qui: usa «Copia testo»."; } };
    bC.onclick = async () => { try { await navigator.clipboard.writeText(body.innerText); bC.textContent = "Copiato"; } catch (e) { bC.textContent = "Copia non riuscita"; } };
  });
}

// ---------- 3. guida demo ----------
const GUIDE = [
  ["RCM01", "Golf: fairway · Calcio: stadi", "Righe di taglio 700–5000 mm; qualità del cilindro rispetto alla macchina in uso; arresto LiDAR e lavoro sotto gli alberi", "Altezza e qualità approvate dal superintendent; m²/h misurati (dichiarati ≤ 3.000); nessun segno nelle inversioni", "364 kg: niente terreno saturo; oltre 15° non taglia; un club USA ha chiesto la ricarica automatica"],
  ["Rough Ranger", "Golf: rough e campi pratica (ex RM21)", "Rough e deep rough; percorsi su e giù dal pendio; cambio kit davanti al cliente", "Copertura del rough in una giornata rispetto alle ore uomo; tenuta in pendenza e in curva", "USA: fango e terreno saturo hanno fermato 2 demo; segni in curva su rough corto e secco; verificare quale raccoglipalline è disponibile"],
  ["FRX", "Rough a complemento · 1–2 campi", "Lavoro notturno silenzioso; antifurto; gestione multi-zona da app", "Copertura notturna senza presidio; pendenze fino a 25°", "Larghezza 520 mm: non proporlo da solo su grandi superfici"],
  ["Titan", "Golf Essential con FRX", "Taglio e tracciatura con la stessa macchina; ricarica automatica", "m² in 24 h con ricarica automatica (dichiarati 36.000)", "Chiarire il confine con Rough Ranger prima di proporli insieme"],
  ["GM22S", "Green e tee · a spinta, non robot", "Taglio del green rispetto alla macchina in uso; teste flottanti", "Velocità del green (stimpmeter) concordata con il superintendent", "Sulla pagina FJD ci sono due valori di resa diversi: chiedere quello corretto"],
  ["PaintMaster Pro", "Tracciatura: 3 o più campi", "Rilievo con V4e e tracciatura completa; rientro e ricarica vernice automatici", "Tempo per campo rispetto a mano; vernice consumata; misure controllate con la rotella", "Precisione non dichiarata: chiederla a FJD; verificare 4G e RTK sul sito"],
  ["PaintMaster Mini", "Tracciatura: piccoli club", "Trasporto e avvio da una sola persona; arresto davanti agli oggetti", "Campi tracciati con una carica e con 8 L di vernice", "Autonomia di circa 2 h: portare batterie di ricambio"]
];
function mountGuida(view) {
  if ($("dc-guide")) return;
  const card = el("div", { className: "card", id: "dc-guide" });
  const det = el("details"); det.appendChild(el("summary", null, "Guida demo: cosa mostrare, cosa misurare, cosa evitare"));
  const prot = el("div", { className: "hint" }); prot.style.cssText = "margin:10px 0;white-space:pre-line";
  prot.textContent = "Prima (T−7 → T−1): situazione di partenza misurata, criteri scritti con chi decide e data della decisione, go/no-go terreno e pendenze, segnale RTK, accesso e assicurazione, macchina pronta, presenti superintendent, decisore e dealer.\nDurante: mappare il sito davanti al cliente, prima un'area facile e poi quella critica; misurare m²/h, qualità e segni in curva; foto prima/dopo; chiudere con una richiesta di impegno.\nDopo (entro 48 ore): report con esito dei criteri, ticket in inglese per i problemi, rapporto al cliente se lo chiede, offerta in Odoo.";
  det.appendChild(prot);
  const tbl = el("table"); tbl.style.cssText = "width:100%;border-collapse:collapse;font-size:12.5px";
  const head = ["Prodotto", "Ruolo", "Cosa mostrare", "Criteri da concordare", "Rischi da gestire"];
  const tr = el("tr"); head.forEach(h => { const th = el("th", null, h); th.style.cssText = "text-align:left;padding:6px;border-bottom:2px solid var(--line,#ccc);vertical-align:top"; tr.appendChild(th); }); tbl.appendChild(tr);
  GUIDE.forEach(g => { const r = el("tr"); g.forEach((c, i) => { const td = el("td", null, c); td.style.cssText = "padding:6px;border-bottom:1px solid var(--line,#eee);vertical-align:top;" + (i === 0 ? "font-weight:700;white-space:nowrap" : ""); r.appendChild(td); }); tbl.appendChild(r); });
  const sc = el("div"); sc.style.overflowX = "auto"; sc.appendChild(tbl); det.appendChild(sc);
  det.appendChild(el("p", { className: "hint" }, "Specifiche: pagine prodotto ufficiali FJD (landscaping.fjdynamics.com). Le indicazioni per la demo sono un metodo da verificare sul campo."));
  card.appendChild(det);
  view.appendChild(card);
}

export function mountDemoCampo() {
  const view = $("v-demo"); if (!view) return;
  try { mountRilievi(); } catch (e) { console.error(e); }
  try { mountRapporto(view); } catch (e) { console.error(e); }
  try { mountGuida(view); } catch (e) { console.error(e); }
}
