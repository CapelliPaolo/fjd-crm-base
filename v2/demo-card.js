// Foto delle demo nella Base e scheda risultati da condividere (Lark e social).
// - «Foto della demo» nel Report demo: dopo il salvataggio le foto vanno nel campo allegato «Foto» della tabella Demo.
// - «Scheda risultati»: immagine PNG pronta (quadrata o verticale) con foto, prodotto, numeri e esito, più il testo del post.
const FB = () => window.__fjdBase;
const $ = id => document.getElementById(id);
const el = (tag, props, txt) => { const e = document.createElement(tag); if (props) Object.assign(e, props); if (txt != null) e.textContent = txt; return e; };
const D = { id: 0, data: 1, idAz: 2, az: 3, sito: 5, prod: 6, kit: 7, dealer: 8, criteri: 10, esito: 14, risultati: 15, comune: 21, prov: 22 };
const MARK = "— Rilievi in campo —", END = "— fine rilievi —";
const MONO = "data:image/png;base64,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";
const GREEN = "#143225", LIME = "#9BD15B", INK = "#0F1A14";

// ---------- dati ----------
async function demoTable() { return FB().loadTable("Demo", true); }
let AZN = null;
async function azNames() { if (AZN) return AZN; const t = await FB().loadTable("Aziende"); AZN = {}; if (t) t.rows.forEach(r => { if (r[0]) AZN[r[0]] = r[2]; }); return AZN; }
function rilievi(txt) {
  const s = String(txt || ""), i = s.indexOf(MARK); if (i < 0) return {};
  const j = s.indexOf(END, i), out = {};
  s.slice(i + MARK.length, j < 0 ? undefined : j).split("\n").forEach(l => { const k = l.indexOf(":"); if (k > 0) out[l.slice(0, k).trim()] = l.slice(k + 1).trim(); });
  return out;
}
function dealerLabel(raw, names) {
  raw = String(raw || ""); if (!raw || /FJD diretto/i.test(raw)) return "";
  const id = (raw.match(/^(IT-\d{3,5})/i) || [])[1]; return id && names[id.toUpperCase()] ? names[id.toUpperCase()] : raw;
}

// ---------- 1. foto nel report demo ----------
async function photoField(t, create) {
  const { FieldType } = FB();
  const metas = await t.table.getFieldMetaList();
  let f = metas.find(m => m.name === "Foto");
  if (!f && create) { await t.table.addField({ name: "Foto", type: FieldType.Attachment }); return (await t.table.getFieldMetaList()).find(m => m.name === "Foto"); }
  return f;
}
// Riduce le foto prima del caricamento: lato lungo max 1600 px, JPEG qualità 0,8 (circa 200–400 KB l'una).
async function shrink(file) {
  if (!/^image\//.test(file.type) || file.size < 450 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
    const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", 0.8));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg", lastModified: Date.now() });
  } catch (e) { return file; }
}
async function savePhotos(demoId, files) {
  files = await Promise.all([...files].map(shrink));
  let t = await demoTable(); const idx = t.rows.findIndex(r => r[D.id] === demoId); if (idx < 0) throw new Error("demo non trovata");
  const meta = await photoField(t, true); t = await demoTable();
  const field = await t.table.getField(meta.id);
  const recId = t.recIds[idx];
  let prev = []; try { prev = (await field.getValue(recId)) || []; } catch (e) {}
  if (prev.length) {
    const tokens = await FB().bitable.base.batchUploadFile([...files]);
    const add = [...files].map((f, i) => ({ name: f.name, size: f.size, type: f.type, token: tokens[i], timeStamp: Date.now() }));
    await t.table.setCellValue(meta.id, recId, prev.concat(add));
  } else {
    await field.setValue(recId, [...files]);
  }
}
function mountFoto() {
  const form = $("fRep"), anchor = $("dm-note"); if (!form || !anchor || $("dc-foto")) return;
  const lab = el("label", { htmlFor: "dc-foto" }, "Foto della demo (fino a 6: prima/dopo dallo stesso punto, curve, cliente al lavoro)");
  const inp = el("input", { type: "file", id: "dc-foto", accept: "image/*", multiple: true }); lab.appendChild(inp);
  const prev = el("div", { id: "dc-fotoprev" }); prev.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin-top:6px";
  lab.appendChild(prev);
  const msg = el("div", { className: "hint", id: "dc-fotomsg" }); lab.appendChild(msg);
  anchor.closest("label").before(lab);
  inp.addEventListener("change", () => { prev.innerHTML = ""; [...inp.files].slice(0, 6).forEach(f => { const i = el("img"); i.src = URL.createObjectURL(f); i.style.cssText = "width:72px;height:72px;object-fit:cover;border-radius:6px"; prev.appendChild(i); });
    if (inp.files.length > 6) msg.textContent = "Tengo le prime 6."; else msg.textContent = ""; });
  let pending = null;
  document.addEventListener("submit", ev => { if (ev.target === form && inp.files.length) pending = { id: $("dm-demo").value, files: [...inp.files].slice(0, 6) }; }, true);
  const dmMsg = $("dm-msg");
  if (dmMsg) new MutationObserver(async () => {
    if (!pending || !/Report salvato/.test(dmMsg.textContent)) return;
    const job = pending; pending = null; msg.textContent = "Carico le foto nella Base…";
    try { await savePhotos(job.id, job.files); msg.textContent = job.files.length + " foto salvate nella demo " + job.id + "."; LAST_FILES[job.id] = job.files; inp.value = ""; prev.innerHTML = ""; }
    catch (e) { msg.textContent = "Foto non salvate: " + (e && e.message || e) + ". Il report è salvato comunque."; }
  }).observe(dmMsg, { childList: true, characterData: true, subtree: true });
}
const LAST_FILES = {};

// ---------- 2. scheda risultati ----------
function loadImg(src, cors) { return new Promise((res, rej) => { const i = new Image(); if (cors) i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
async function basePhotos(demoId) {
  try {
    const t = await demoTable(); const idx = t.rows.findIndex(r => r[D.id] === demoId); if (idx < 0) return [];
    const meta = await photoField(t, false); if (!meta) return [];
    const field = await t.table.getField(meta.id);
    const urls = await field.getAttachmentUrls(t.recIds[idx]);
    const out = []; for (const u of (urls || []).slice(0, 3)) { try { out.push(await loadImg(u, true)); } catch (e) {} } return out;
  } catch (e) { return []; }
}
function cover(ctx, img, x, y, w, h, r) {
  ctx.save(); rr(ctx, x, y, w, h, r); ctx.clip();
  const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); ctx.restore();
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function wrap(ctx, text, maxW) { const words = String(text).split(/\s+/), lines = []; let l = "";
  words.forEach(w => { const t = l ? l + " " + w : w; if (ctx.measureText(t).width > maxW && l) { lines.push(l); l = w; } else l = t; }); if (l) lines.push(l); return lines; }
const F = (w, s) => `${w} ${s}px "Helvetica Neue", Helvetica, Arial, sans-serif`;

async function drawCard(canvas, o) {
  const W = 1080, H = o.format === "v" ? 1350 : 1080; canvas.width = W; canvas.height = H;
  const c = canvas.getContext("2d"), P = 56;
  c.fillStyle = GREEN; c.fillRect(0, 0, W, H);
  // testata
  try { const m = await loadImg(MONO); c.drawImage(m, P, P - 6, 64, 64); } catch (e) {}
  c.fillStyle = "#fff"; c.font = F(700, 30); c.fillText("FJDynamics Italia", P + 82, P + 22);
  c.fillStyle = LIME; c.font = F(600, 22); c.fillText(o.lang === "en" ? "FIELD DEMO RESULTS" : "RISULTATI DEMO IN CAMPO", P + 82, P + 54);
  c.fillStyle = "rgba(255,255,255,.75)"; c.font = F(500, 24); c.textAlign = "right"; c.fillText(o.date, W - P, P + 22); c.textAlign = "left";
  // foto
  const top = P + 96, ph = o.format === "v" ? 560 : 372, pw = W - 2 * P;
  const imgs = o.images;
  if (!imgs.length) { c.fillStyle = "rgba(255,255,255,.08)"; rr(c, P, top, pw, ph, 22); c.fill(); c.fillStyle = "rgba(255,255,255,.5)"; c.font = F(600, 30); c.textAlign = "center"; c.fillText(o.product, W / 2, top + ph / 2); c.textAlign = "left"; }
  else if (imgs.length === 1) cover(c, imgs[0], P, top, pw, ph, 22);
  else { const mw = Math.round(pw * 0.64), sw = pw - mw - 12; cover(c, imgs[0], P, top, mw, ph, 22);
    if (imgs.length === 2) cover(c, imgs[1], P + mw + 12, top, sw, ph, 22);
    else { const sh = (ph - 12) / 2; cover(c, imgs[1], P + mw + 12, top, sw, sh, 22); cover(c, imgs[2], P + mw + 12, top + sh + 12, sw, sh, 22); } }
  // prodotto e luogo
  let y = top + ph + 70;
  c.fillStyle = "#fff"; c.font = F(800, 58); c.fillText(o.product, P, y);
  y += 44; c.fillStyle = "rgba(255,255,255,.8)"; c.font = F(500, 28); c.fillText(o.place, P, y);
  // numeri
  y += 40; const tiles = o.tiles.slice(0, 4), gap = 14, tw = (pw - gap * (tiles.length - 1)) / Math.max(1, tiles.length), th = 150;
  tiles.forEach((t, i) => { const x = P + i * (tw + gap); c.fillStyle = t.hl ? LIME : "rgba(255,255,255,.09)"; rr(c, x, y, tw, th, 18); c.fill();
    c.fillStyle = t.hl ? INK : "#fff"; c.font = F(800, t.v.length > 7 ? 42 : 52); c.fillText(t.v, x + 22, y + 72);
    c.fillStyle = t.hl ? "rgba(15,26,20,.75)" : "rgba(255,255,255,.7)"; c.font = F(600, 22); c.fillText(t.k, x + 22, y + 118); });
  y += th + 52;
  // obiettivo
  if (o.goal) { c.fillStyle = LIME; c.font = F(700, 22); c.fillText(o.lang === "en" ? "TARGET" : "OBIETTIVO", P, y);
    c.fillStyle = "#fff"; c.font = F(500, 28); wrap(c, o.goal, pw).slice(0, o.format === "v" ? 3 : 2).forEach((l, i) => c.fillText(l, P, y + 40 + i * 38)); }
  // piede
  c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(P, H - P - 52, pw, 2);
  c.fillStyle = "rgba(255,255,255,.85)"; c.font = F(600, 24); c.fillText(o.by, P, H - P - 10);
  c.textAlign = "right"; c.fillStyle = LIME; c.fillText("fjdynamics.com", W - P, H - P - 10); c.textAlign = "left";
}

function cardData(r, names, rl, opt) {
  const en = opt.lang === "en";
  const num = s => parseFloat(String(s || "").replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, ""));
  const resa = num(rl["Resa"]), sup = num(rl["Superficie"]), tempo = num(rl["Tempo"]), hoc = num(rl["Altezza di taglio"]);
  const fmt = n => { const [i, d] = (Math.round(n * 10) / 10).toFixed(1).split("."); const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, en ? "," : "."); return d === "0" ? g : g + (en ? "." : ",") + d; };
  const tiles = [];
  if (resa) tiles.push({ v: fmt(resa), k: en ? "m²/h measured" : "m²/h misurati" });
  if (sup) tiles.push({ v: fmt(sup), k: en ? "m² covered" : "m² lavorati" });
  if (tempo) tiles.push({ v: fmt(tempo) + " h", k: en ? "working time" : "tempo di lavoro" });
  if (hoc && tiles.length < 3) tiles.push({ v: fmt(hoc) + " mm", k: en ? "height of cut" : "altezza di taglio" });
  const esito = String(r[D.esito] || "");
  const EN = { "Superati": "Targets met", "Parziali": "Partly met", "Non superati": "Not met", "Da valutare": "Under review" };
  if (esito) tiles.push({ v: /superati/i.test(esito) && !/non/i.test(esito) ? "✓" : esito === "Parziali" ? "≈" : "–", k: en ? (EN[esito] || esito) : (esito === "Superati" ? "criteri superati" : esito.toLowerCase()), hl: /^superati$/i.test(esito) });
  const cli = names[r[D.idAz]] || r[D.az] || "";
  const loc = [r[D.comune], r[D.prov] ? "(" + r[D.prov] + ")" : ""].filter(Boolean).join(" ");
  const place = opt.showClient && cli ? cli + (loc ? " · " + loc : "") : (loc || (en ? "Italy" : "Italia"));
  const dealer = dealerLabel(r[D.dealer], names);
  const by = dealer ? (en ? "Demo with dealer " : "Demo con il dealer ") + dealer : (en ? "Demo by FJDynamics Italia" : "Demo FJDynamics Italia");
  return { product: (r[D.prod] || "FJD") + (r[D.kit] ? " + " + r[D.kit] : ""), place, tiles, goal: r[D.criteri] || "", by, date: r[D.data] || "" };
}
function postText(d, opt) {
  const en = opt.lang === "en";
  const nums = d.tiles.filter(t => !/^[✓≈–]$/.test(t.v)).map(t => t.v + " " + t.k).join(" · ");
  const ok = d.tiles.find(t => t.hl);
  return en
    ? `${d.product} on the field in ${d.place}. ${nums ? "Measured: " + nums + ". " : ""}${ok ? "Agreed targets met. " : ""}${d.by}.\n\n#FJDynamics #RoboticMowing #TurfManagement`
    : `${d.product} in campo a ${d.place}. ${nums ? "Misurato: " + nums + ". " : ""}${ok ? "Criteri concordati superati. " : ""}${d.by}.\n\n#FJDynamics #robotica #manutenzionedelverde`;
}

function mountCard() {
  const host = $("dc-repcard"); if (!host || $("dc-cardbox")) return;
  const box = el("div", { id: "dc-cardbox" }); box.style.cssText = "border-top:1px solid var(--line,#ddd);margin-top:12px;padding-top:12px;display:grid;gap:10px";
  box.appendChild(el("strong", null, "Scheda risultati da condividere (Lark e social)"));
  box.appendChild(el("p", { className: "hint" }, "Usa le foto salvate nella demo, oppure scegline altre qui. Il nome del cliente è nascosto se non lo attivi: per i social serve il suo consenso."));
  const row = el("div", { className: "row" });
  const fmtL = el("label", null, "Formato"); const fmt = el("select", { id: "dc-cfmt" }); [["q", "Quadrato 1080×1080 · LinkedIn, Lark"], ["v", "Verticale 1080×1350 · Instagram"]].forEach(([v, t]) => fmt.appendChild(el("option", { value: v }, t))); fmtL.appendChild(fmt); row.appendChild(fmtL);
  const lnL = el("label", null, "Lingua"); const ln = el("select", { id: "dc-clang" }); [["it", "Italiano"], ["en", "English"]].forEach(([v, t]) => ln.appendChild(el("option", { value: v }, t))); lnL.appendChild(ln); row.appendChild(lnL);
  box.appendChild(row);
  const row2 = el("div", { className: "row" });
  const clL = el("label"); clL.style.cssText = "display:flex;gap:8px;align-items:center;font-weight:500"; const cl = el("input", { type: "checkbox", id: "dc-ccli" }); cl.style.width = "auto"; clL.appendChild(cl); clL.appendChild(document.createTextNode("Mostra il nome del cliente")); row2.appendChild(clL);
  const fL = el("label", null, "Altre foto (facoltative, max 3)"); const fi = el("input", { type: "file", id: "dc-cfiles", accept: "image/*", multiple: true }); fL.appendChild(fi); row2.appendChild(fL);
  box.appendChild(row2);
  const acts = el("div", { className: "actions" });
  const bMk = el("button", { type: "button", className: "small" }, "Crea scheda"); acts.appendChild(bMk);
  const bDl = el("button", { type: "button", className: "small ghost" }, "Scarica PNG"), bCp = el("button", { type: "button", className: "small ghost" }, "Copia immagine"), bTx = el("button", { type: "button", className: "small ghost" }, "Copia testo del post");
  [bDl, bCp, bTx].forEach(b => { b.disabled = true; acts.appendChild(b); }); box.appendChild(acts);
  const msg = el("div", { className: "hint" }); box.appendChild(msg);
  const cv = el("canvas", { id: "dc-canvas" }); cv.style.cssText = "width:100%;max-width:420px;border-radius:12px;display:none;box-shadow:0 4px 18px rgba(0,0,0,.25)"; box.appendChild(cv);
  host.appendChild(box);
  let post = "", demoId = "";

  bMk.addEventListener("click", async () => {
    msg.textContent = "Preparo la scheda…"; demoId = $("dc-repsel") && $("dc-repsel").value;
    if (!demoId) { msg.textContent = "Scegli una demo refertata qui sopra."; return; }
    const [t, names] = await Promise.all([demoTable(), azNames()]); const r = t.rows.find(x => x[D.id] === demoId); if (!r) { msg.textContent = "Demo non trovata."; return; }
    let images = [];
    const picked = fi.files.length ? [...fi.files] : (LAST_FILES[demoId] || []);
    for (const f of picked.slice(0, 3)) { try { images.push(await loadImg(URL.createObjectURL(f))); } catch (e) {} }
    let note = "";
    if (!images.length) { images = await basePhotos(demoId); if (!images.length) note = " Nessuna foto usabile dalla Base: sceglile in «Altre foto»."; }
    const opt = { format: fmt.value, lang: ln.value, showClient: cl.checked };
    const d = cardData(r, names, rilievi(r[D.risultati]), opt);
    await drawCard(cv, Object.assign({}, d, { images, format: opt.format, lang: opt.lang }));
    cv.style.display = "block"; post = postText(d, opt);
    let tainted = false; try { cv.toDataURL(); } catch (e) { tainted = true; }
    [bDl, bCp].forEach(b => b.disabled = tainted); bTx.disabled = false;
    msg.textContent = tainted ? "Le foto prese dalla Base non si possono esportare: sceglile in «Altre foto» e ricrea la scheda." : "Scheda pronta." + note;
  });
  bDl.addEventListener("click", () => { const a = el("a"); a.download = "Demo_" + demoId + "_" + (fmt.value === "v" ? "1080x1350" : "1080x1080") + ".png"; a.href = cv.toDataURL("image/png"); document.body.appendChild(a); a.click(); a.remove(); msg.textContent = "Se il download non parte dentro Lark, usa «Copia immagine» e incollala in chat."; });
  bCp.addEventListener("click", async () => { try { const blob = await new Promise(r => cv.toBlob(r, "image/png")); await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); msg.textContent = "Immagine copiata: incollala in Lark o nel post."; } catch (e) { msg.textContent = "Copia non riuscita qui: usa «Scarica PNG»."; } });
  bTx.addEventListener("click", async () => { try { await navigator.clipboard.writeText(post); msg.textContent = "Testo del post copiato."; } catch (e) { msg.textContent = post; } });
}

export function mountDemoCard() {
  try { mountFoto(); } catch (e) { console.error(e); }
  const tryCard = (n) => { if ($("dc-repcard")) { try { mountCard(); } catch (e) { console.error(e); } } else if (n > 0) setTimeout(() => tryCard(n - 1), 300); };
  tryCard(20);
}
