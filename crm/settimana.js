// Chiusura della settimana: report FJD, obiettivi, temi, report mensile.
import * as B from "./base.js?v=12241352";
import * as K from "./calcoli.js?v=12241352";
const { M, iso, pd } = B, MOD = "https://oa.feishu.cn/report/record/detail?ruleId=7619290441646591183&routeFrom=/record/list", piu = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export function crea(u) {
  const { h, btn, campo, sel, it, dico, lavora, disegna, copia } = u; let W = null, me = null, T = { area: "Supporto FJD", prio: "Media", t: "", d: "" }, ap = {};
  // Settimana da chiudere: la precedente se manca ancora il report, altrimenti quella in corso
  const parte = () => { const r = M.Parametri.find(x => /^Inizio collaborazione/i.test(x.Parametro || "")); return r ? pd(r.Valore) : null; };
  function daInviare() { const l = K.lunedi(new Date()), p = piu(l, -7), s = parte(), out = []; if (!K.inviatoW(p) && (!s || piu(p, 6) >= s)) out.push(p); if (!K.inviatoW(l) && new Date().getDay() % 7 !== 0 && new Date().getDay() >= 4) out.push(l); return out.map(a => ({ a, entro: piu(a, 4), tardi: new Date() > piu(a, 5) })); }
  const prima = () => { const x = daInviare()[0]; return x ? x.a : K.lunedi(new Date()); };
  const nuova = (a, c) => { W = { a, c: c || "", v: K.weekly(a, c) }; };
  const det = (k, t, f) => { const c = h("div", { class: "sez" }), d = h("details", { class: "card", open: !!ap[k] }, h("summary", { class: "som" }, t), c), riempi = () => { if (d.open && !c.firstChild) c.append(...f().flat().filter(Boolean)); }; d.addEventListener("toggle", () => { ap[k] = d.open; riempi(); }); riempi(); return d; };
  const barra = p => h("div", { class: "prog chiara" }, h("i", { style: "width:" + Math.round(Math.max(0, Math.min(1, p)) * 100) + "%" }));
  function vista() {
    if (!W) nuova(prima()); const a = W.a, inv = K.inviatoW(a), en = piu(a, 4), m = K.mese();
    const g = h("input", { type: "date", value: iso(a) }); g.addEventListener("change", () => { const d = pd(g.value); if (d) { nuova(K.lunedi(d), W.c); disegna(); } });
    const cp = h("input", { type: "number", min: 0, value: W.c, placeholder: "0" }); cp.addEventListener("change", () => { nuova(a, cp.value); disegna(); });
    const righe = K.CAMPIW.map(([k, cn, t]) => { const e = h("textarea", { rows: Math.min(10, W.v[k].split("\n").length + 2), value: W.v[k] }); e.addEventListener("input", () => W.v[k] = e.value); return h("div", { class: "sez" }, h("div", { class: "riga c" }, h("span", null, h("b", null, t), h("br"), h("span", { class: "nota" }, cn)), btn("Copia", "", ev => copia(e.value, ev.target))), e); });
    return [h("section", { class: "card giallo" }, h("h2", null, "Report settimanale FJD"), h("div", null, "Settimana " + a.toLocaleDateString("it-IT") + " – " + piu(a, 6).toLocaleDateString("it-IT") + ". " + (inv ? "Inviato il " + it(inv["Data invio"]) + "." : "Da inviare entro venerdì " + en.toLocaleDateString("it-IT") + ".")), h("div", { class: "due" }, campo("Settimana", g), campo("Email da campagne", cp)), h("p", { class: "nota" }, "Traduci in inglese i testi in italiano prima dell'invio." + (K.cambio() ? "" : " Manca il cambio EUR→USD in Parametri."))),
    h("section", { class: "card" }, righe, h("div", { class: "due" }, btn("Copia tutto", "", e => copia(K.CAMPIW.map(c => c[1] + "\n" + W.v[c[0]]).join("\n\n"), e.target)), btn("Ricalcola", "", () => { nuova(a, W.c); disegna(); })), h("a", { class: "b", href: MOD, target: "_blank", rel: "noopener" }, "Apri il modulo in Lark"),
      btn(inv ? "Aggiorna la copia salvata" : "Segna come inviato", "n", e => lavora(e.target, async () => { await B.fresh("Report inviati"); const x = K.inviatoW(a), o = { "Data invio": x ? x["Data invio"] : it(iso(new Date())), "Settimana dal": it(iso(a)), "Settimana al": it(iso(piu(a, 6))), "Cambio EUR→USD": String(K.cambio() || "").replace(".", ","), "Email campagne": String(Number(W.c) || 0) }; K.CAMPIW.forEach(c => o[c[3]] = W.v[c[0]]); if (x) await B.set("Report inviati", x, o); else await B.add("Report inviati", o); W = null; dico("Report settimanale segnato come inviato" + (B.live ? "" : " (prova)")); disegna(); }))),
    det("temi", "Temi per FJD (" + M["Temi Kea"].filter(r => r.Tema && r.Stato !== "Chiuso").length + " aperti)", vTemi), m >= 1 && m <= 6 ? det("ob", "Obiettivi del mese " + m, () => vOb(m)) : null, m >= 1 ? det("me", "Report mensile", vMese) : null];
  }
  function vTemi() {
    const l = M["Temi Kea"].filter(r => r.Tema && r.Stato !== "Chiuso"), ar = sel(["Supporto FJD", "Criticità", "Marketing", "Dealer", "Altro"], T.area), pr = sel(["Alta", "Media", "Bassa"], T.prio), t = h("input", { value: T.t }), d = h("textarea", { rows: 3, value: T.d });
    ar.addEventListener("change", () => T.area = ar.value); pr.addEventListener("change", () => T.prio = pr.value); t.addEventListener("input", () => T.t = t.value); d.addEventListener("input", () => T.d = d.value);
    return [h("p", { class: "nota" }, "«Supporto FJD» e «Criticità» entrano nei report daily, settimanale e mensile."), l.map(r => h("div", { class: "voce riga c" }, h("span", null, h("b", null, r.Tema), h("br"), h("span", { class: "nota" }, [r.Area, r["Priorità"]].filter(Boolean).join(" · "))), btn("Chiudi", "", e => lavora(e.target, async () => { await B.set("Temi Kea", r, { Stato: "Chiuso" }); dico("Tema chiuso"); disegna(); })))),
      h("div", { class: "due" }, campo("Area", ar), campo("Priorità", pr)), campo("Tema, in inglese", t), campo("Dettaglio", d), btn("Aggiungi tema", "n", e => lavora(e.target, async () => { if (!T.t.trim()) throw Error("scrivi il tema"); await B.fresh("Temi Kea"); await B.add("Temi Kea", { ID: B.nextId("Temi Kea", "ID", "T-"), Area: T.area, Tema: T.t.trim(), Dettaglio: T.d.trim(), "Priorità": T.prio, Stato: "Aperto", "Aperto il": iso(new Date()), Owner: "Paolo Capelli" }); T.t = T.d = ""; dico("Tema aggiunto: premi Ricalcola per vederlo nel report"); disegna(); }))];
  }
  function vOb(m) {
    return K.obiettivi(M, m).l.map(({ r, e }) => { const f = {}, st = f.s = sel(["Da fare", "In corso", "Fatto"], r["Stato manuale"] || "Da fare");
      return h("div", { class: "voce sez" }, h("b", null, r.Obiettivo), barra(e.pct), h("span", { class: "nota" }, e.man ? (e.done ? "Fatto" : (r["Stato manuale"] || "Da fare")) + (r["Valore manuale"] ? " · risultato " + r["Valore manuale"] : "") + " · target " + r.Target : e.txt.replace(" weeks", " settimane").replace("avg", "media").replace("/week", " a settimana").replace(" of ", " su ")),
        e.man && h("details", null, h("summary", { class: "som pic" }, "Aggiorna"), h("div", { class: "sez" }, h("div", { class: "due" }, campo("Risultato", f.v = h("input", { value: r["Valore manuale"] })), campo("Stato", st)), campo("Evidenza", f.e = h("input", { value: r["Evidenza / note"] })), btn("Salva", "n", x => lavora(x.target, async () => { await B.set("Obiettivi", r, { "Valore manuale": f.v.value.trim(), "Stato manuale": st.value, "Evidenza / note": f.e.value.trim(), "Data completamento": st.value === "Fatto" ? r["Data completamento"] || it(iso(new Date())) : "", "Aggiornato il": it(iso(new Date())) }); dico("Obiettivo aggiornato"); disegna(); }))))); });
  }
  function vMese() {
    const c = K.mese(); me = me || Math.min(6, c); const x = K.mensile(me), s = sel(["1", "2", "3", "4", "5", "6"], String(me)), t = h("textarea", { rows: 16, value: x.testo }), pc = n => n == null ? "–" : Math.round(n * 100) + "%"; s.addEventListener("change", () => { me = +s.value; disegna(); });
    return [campo("Mese di collaborazione", s), t, btn("Copia", "n", e => copia(t.value, e.target)), h("p", { class: "nota" }, "Solo per te, stima del variabile: risultati " + pc(x.ob.R) + ", processo " + pc(x.ob.P) + ", pesi " + x.ob.w.join("/") + (x.ob.stima == null ? "" : ", circa " + Math.round(x.ob.stima) + " € su 500 €") + ". Pesi e formula sono da confermare con FJD.")];
  }
  return { vista, daInviare, azzera: () => { W = null; } };
}
