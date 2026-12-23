// «Primi contatti di oggi»: pulsante «✓ Email inviata» su ogni azienda.
// Un clic registra in Attività l'email di presentazione (svolta) e un richiamo telefonico tra 3 giorni lavorativi (da fare):
// l'azienda esce subito dall'elenco e il richiamo compare in «Adesso» / «Prossimi 7 giorni».
const FB = () => window.__fjdBase;
const SID = "1TKoLEj5gZ_Ahe4-xT20fnaEhmJov-XGtCQQLnULD_7Q", SRV = "Google Sheets";
const GAP = 3;
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const HOL = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26"]; // festività fisse italiane
const isWd = x => x.getDay() !== 0 && x.getDay() !== 6 && !HOL.includes(String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"));
const addWd = (d, n) => { const x = new Date(d); x.setHours(0, 0, 0, 0); while (n > 0) { x.setDate(x.getDate() + 1); if (isWd(x)) n--; } return x; };
const rowsOf = p => (p && (p.values || (p.content && p.content.values))) || [];

async function getRows(range) { const r = await FB().mcp.callTool(SRV, "get_values", { spreadsheetId: SID, range }, { cache: false }); return rowsOf(r.payload); }
async function write(range, row) { return FB().mcp.callTool(SRV, "update_values", { spreadsheetId: SID, range, values: [row] }, { cache: false }); }
async function nextIdRow() {
  const rows = await getRows("Attività!A2:A3000"); let max = 0, last = -1;
  rows.forEach((r, i) => { const v = r && r[0]; if (v) { last = i; const m = String(v).match(/(\d+)$/); if (m) max = Math.max(max, +m[1]); } });
  return { n: max + 1, row: last + 3 };
}
const owner = () => "Paolo Capelli";

async function logEmail(azId, azName, btn) {
  btn.disabled = true; btn.textContent = "Salvo…";
  try {
    const t = new Date(), due = addWd(t, GAP);
    const a = await nextIdRow(); const id1 = "A-" + String(a.n).padStart(4, "0"), id2 = "A-" + String(a.n + 1).padStart(4, "0");
    // colonne Attività A:R = ID, Data, ID azienda, Azienda, Contatto, Tipo, Obiettivo, Impegno, Esito, Risultato, Pross. azione, Data pross., Responsabile, Fatta, Stato scad., ID opp., Note, ID scheda
    await write("Attività!A" + a.row + ":R" + a.row, [id1, iso(t), azId, null, "", "Email", "Primo contatto", "", "", "Email di presentazione inviata", "", "", owner(), "Sì", null, "", "Registrata da «Primi contatti»", ""]);
    await write("Attività!A" + (a.row + 1) + ":R" + (a.row + 1), [id2, iso(due), azId, null, "", "Telefonata", "Richiamo dopo l'email di presentazione", "", "", "", "", "", owner(), "No", null, "", "Da " + id1, ""]);
    const check = await getRows("Attività!A" + a.row + ":A" + (a.row + 1));
    if (!check[0] || check[0][0] !== id1) throw new Error("la Base non mostra la riga appena scritta");
    try { await FB().mcp.invalidate(); } catch (e) {}
    const item = btn.closest(".item"); if (item) { item.style.opacity = ".45"; item.querySelectorAll("button,a").forEach(b => b.style.pointerEvents = "none"); }
    btn.textContent = "✓ Registrata · richiamo il " + due.toLocaleDateString("it-IT");
  } catch (e) { btn.disabled = false; btn.textContent = "✓ Email inviata"; alertMsg(btn, "Non salvato: " + (e && e.message || e.code || e)); }
}
function alertMsg(btn, txt) { const m = document.createElement("div"); m.className = "meta"; m.style.color = "var(--crit,#b8472a)"; m.textContent = txt; btn.closest(".actions").after(m); }

function decorate(box) {
  box.querySelectorAll(".item").forEach(it => {
    if (it.querySelector(".pc-mail")) return;
    const meta = it.querySelector(".meta"); const name = (it.querySelector(".h strong") || {}).textContent || "";
    const azId = ((meta && meta.textContent) || "").match(/^(IT-\d{3,5})/); if (!azId) return;
    const acts = it.querySelector(".actions"); if (!acts) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "small pc-mail"; b.textContent = "✓ Email inviata";
    b.title = "Registra l'email di presentazione e un richiamo tra " + GAP + " giorni lavorativi";
    b.addEventListener("click", () => logEmail(azId[1], name.replace(/^\d+\.\s*/, ""), b));
    acts.insertBefore(b, acts.firstChild);
  });
}

export function mountPrimiContatti() {
  const tryMount = n => { const box = document.getElementById("pcList");
    if (!box) { if (n > 0) setTimeout(() => tryMount(n - 1), 400); return; }
    decorate(box); new MutationObserver(() => decorate(box)).observe(box, { childList: true }); };
  tryMount(25);
}
