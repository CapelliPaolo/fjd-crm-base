import {
  bitable as _e,
  FieldType as S,
  dashboard as Ce,
  DashboardState as Ye,
} from "https://cdn.jsdelivr.net/npm/@lark-base-open/js-sdk@1.0.2/+esm";
const IX = await import("./interazioni.js?v=" + Date.now().toString(36));

// ---------- Modalità prova / attiva ----------
// In prova l'app legge la Base ma non la modifica: le scritture restano in memoria fino al ricaricamento.
// Diventa attiva solo se in Parametri la riga «App v2 attiva» vale 1 (la scrive il pannello ⚙ Base).
var LIVE = !1,
  RAW = {},
  SIM = {},
  SIMN = 0;
var MUT =
  /^(add|set|delete|update|insert|remove|clear|batch|move|copy|import|create|duplicate)/i;
var PROVA = () => ({
  code: "tool_error",
  message:
    "Modalit\xE0 prova: questa operazione scrive direttamente nella Base ed \xE8 disattivata.",
});
function guard(t) {
  return new Proxy(t, {
    get(o, k) {
      let v = Reflect.get(o, k, o);
      if (typeof v != "function") return v;
      if (typeof k == "string" && MUT.test(k))
        return async (...a) => {
          if (!LIVE) throw PROVA();
          return v.apply(o, a);
        };
      if (typeof k == "string" && /^getField/.test(k) && !/Meta/.test(k))
        return async (...a) => {
          let f = await v.apply(o, a);
          return f && typeof f == "object" && !Array.isArray(f) ? guard(f) : f;
        };
      return v.bind(o);
    },
  });
}
var GB = {
  get base() {
    return guard(_e.base);
  },
};
async function readLive() {
  let t = await K("Parametri"),
    e = t && t.rows.find((n) => (n[0] || "").trim() === IX.FLAG);
  LIVE = !!(e && /^(1|S\xEC)$/.test(String(e[1]).trim()) && (await Me())[IX.TABLE]);
  return LIVE;
}
// Valore scritto → testo che l'app rileggerebbe dalla Base
function show(f, v) {
  let a = typeof v == "string" ? v.replace(/^'/, "") : v;
  if (a === "" || a == null) return "";
  switch (f.type) {
    case S.Number:
    case S.Currency:
      return se(j(a));
    case S.DateTime:
      return pe(Q(a));
    case S.Checkbox:
      return a === !0 || a === "S\xEC" ? "S\xEC" : "";
    default: {
      let m = String(a).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      return m && f.type === S.Text ? m[3] + "/" + m[2] + "/" + m[1] : String(a);
    }
  }
}
function overlay(t, p) {
  let o = SIM[t];
  if (o)
    for (let [id, ch] of o) {
      let i = p.recIds.indexOf(id);
      i < 0 &&
        ((i = p.recIds.length), p.recIds.push(id), p.rows.push(p.fields.map(() => "")));
      for (let c of Object.keys(ch)) p.rows[i][c] = ch[c];
    }
  return p;
}
async function simWrite(t, e) {
  let n = Ze(t);
  if (n.sheet === "KPI") return { ok: !0 };
  let a = await K(n.sheet, 1);
  if (!a)
    throw {
      code: "tool_error",
      message: "tabella \xAB" + n.sheet + "\xBB non trovata nella Base",
    };
  let o = (SIM[n.sheet] = SIM[n.sheet] || new Map());
  e.forEach((u, k) => {
    let s = n.r0 + k - 2,
      id = a.recIds[s] || "prova-" + ++SIMN,
      ch = o.get(id) || {};
    u.forEach((v, c) => {
      let f = a.fields[n.c0 + c];
      f && v != null && (ch[n.c0 + c] = show(f, v));
    });
    o.set(id, ch);
  });
  overlay(n.sheet, a);
  window.dispatchEvent(new Event("fjd-prova"));
  return { ok: !0 };
}
var R = {},
  oe = null,
  He = [],
  We = {},
  Pe = {},
  re = [];
window.addEventListener("error", (t) =>
  re.push([
    new Date().toLocaleTimeString(),
    "window",
    "ERRORE",
    ((t.error && t.error.stack) || t.message || "").slice(0, 300),
  ]),
);
var $e = (t) => String(t).padStart(2, "0");
function pe(t) {
  if (t == null || t === "") return "";
  let e = new Date(t);
  return isNaN(e)
    ? ""
    : $e(e.getDate()) + "/" + $e(e.getMonth() + 1) + "/" + e.getFullYear();
}
function Q(t) {
  if (t == null || t === "") return null;
  if (typeof t == "number") return t;
  t = String(t).trim();
  let e = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (e) return new Date(+e[1], +e[2] - 1, +e[3]).getTime();
  if (((e = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)), e))
    return new Date(+e[3], +e[2] - 1, +e[1]).getTime();
  let n = new Date(t);
  return isNaN(n) ? null : n.getTime();
}
function j(t) {
  if (t === "" || t == null) return null;
  if (typeof t == "number") return t;
  let e = String(t).replace(/[^\d,.-]/g, "");
  if (!e) return null;
  e.indexOf(",") >= 0
    ? (e = e.replace(/\./g, "").replace(",", "."))
    : /^\d{1,3}(\.\d{3})+$/.test(e) && (e = e.replace(/\./g, ""));
  let n = Number(e);
  return isNaN(n) ? null : n;
}
function se(t) {
  return t == null || t === "" ? "" : String(t).replace(".", ",");
}
function de(t) {
  return t == null
    ? ""
    : Array.isArray(t)
      ? t.map((e) => (e && (e.text != null ? e.text : e.name)) || "").join("")
      : typeof t == "object"
        ? t.text || t.name || ""
        : String(t);
}
function Be(t) {
  let e = 0;
  for (let n of t) e = e * 26 + (n.charCodeAt(0) - 64);
  return e - 1;
}
function Ze(t) {
  let e = String(t).match(/^'?(.+?)'?!([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/);
  if (!e) throw { code: "tool_error", message: "intervallo non valido: " + t };
  return {
    sheet: e[1],
    c0: Be(e[2]),
    r0: +e[3],
    c1: e[4] ? Be(e[4]) : Be(e[2]),
    r1: e[5] ? +e[5] : +e[3],
  };
}
function Ct(t, e) {
  if (e == null) return "";
  switch (t.type) {
    case S.Number:
    case S.Currency:
    case S.Progress:
    case S.Rating:
      return typeof e == "number" ? se(e) : de(e);
    case S.DateTime:
    case S.CreatedTime:
    case S.ModifiedTime:
      return pe(e);
    case S.Checkbox:
      return e ? "S\xEC" : "";
    case S.SingleSelect:
      return e.text || "";
    case S.MultiSelect:
      return (e || []).map((n) => n.text).join(", ");
    case S.Url:
      return Array.isArray(e)
        ? (e[0] && (e[0].link || e[0].text)) || ""
        : de(e);
    case S.SingleLink:
    case S.DuplexLink:
      return e.text || (e.recordIds || []).join(", ");
    case S.Formula:
    case S.Lookup:
      return Array.isArray(e)
        ? e.map((n) => (typeof n == "object" ? de(n) : String(n))).join(", ")
        : typeof e == "number"
          ? se(e)
          : de(e);
    default:
      return typeof e == "number"
        ? se(e)
        : typeof e == "boolean"
          ? e
            ? "S\xEC"
            : ""
          : de(e);
  }
}
function Me() {
  return (
    oe ||
      (oe = (async () => {
        let t = await _e.base.getTableList(),
          e = {};
        for (let n of t) {
          let a = await n.getName();
          ((RAW[a] = n), (e[a] = guard(n)));
        }
        return e;
      })().catch((t) => {
        throw ((oe = null), t);
      })),
    oe
  );
}
var KP = {},
  BW = 0,
  FRC = 0,
  EDT = () => {
    try {
      let x = document.activeElement;
      return (
        !!x &&
        (/^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName) || x.isContentEditable)
      );
    } catch {
      return !1;
    }
  };
async function K(t, e) {
  let n = R[t];
  if (n && e !== 2 && Date.now() - n.ts < (e ? 3e3 : 15e3)) return n;
  if (e !== 2 && KP[t]) return KP[t];
  let q = IX.KINDS[t] ? KV(t, e) : K_(t).then((p) => p && overlay(t, p));
  KP[t] = q;
  try {
    return await q;
  } finally {
    KP[t] === q && delete KP[t];
  }
}
// Le quattro tabelle d'origine: da Interazioni se esiste già ed è popolata, altrimenti dalle tabelle attuali.
async function KV(t, e) {
  let b = (await Me())[IX.TABLE] ? await K(IX.TABLE, e) : null;
  if (!b || !b.rows.some((r) => r[0])) {
    let p = await K_(t);
    return p && overlay(t, p);
  }
  let v = IX.project(t, b),
    k = IX.KINDS[t],
    reg = b.fields.find((f) => f.name === IX.REG),
    tipo = b.fields.find((f) => f.name === "Tipo"),
    order = v.rows
      .map((r, i) => i)
      .sort((x, y) => {
        let f = String(v.rows[x][0] || ""),
          g = String(v.rows[y][0] || "");
        return f && g
          ? f.localeCompare(g, void 0, { numeric: !0 }) || x - y
          : f
            ? -1
            : g
              ? 1
              : x - y;
      }),
    mark = async (r) => {
      let f = { ...r.fields };
      f[reg.id] = await Ve(reg, k.reg, b.table);
      t === "Demo" && (f[tipo.id] = await Ve(tipo, "Demo", b.table));
      return { ...r, fields: f };
    },
    table = new Proxy(b.table, {
      get(o, x) {
        if (x === "addRecord") return async (r) => o.addRecord(await mark(r));
        if (x === "addRecords")
          return async (rs) => {
            let out = [];
            for (let r of rs) out.push(await mark(r));
            return o.addRecords(out);
          };
        return o[x];
      },
    }),
    p = {
      table,
      viewId: b.viewId,
      fields: v.fields,
      recIds: order.map((i) => v.recIds[i]),
      rows: order.map((i) => v.rows[i]),
      ts: b.ts,
      v2: !0,
    };
  return (R[t] = overlay(t, p));
}
async function K_(t, all) {
  let a = await Me(),
    i = a[t];
  if ((i || ((oe = null), (a = await Me()), (i = a[t])), !i)) return null;
  let o = await i.getViewMetaList(),
    l = o.find((h) => h.type === 1) || o[0],
    full = all || t === IX.TABLE,
    u = full
      ? await i.getFieldMetaList()
      : await (await i.getViewById(l.id)).getFieldMetaList(),
    r = [],
    c = [],
    g,
    m = !0;
  for (; m;) {
    let h = await i.getRecordsByPage(
      full
        ? { pageSize: 200, pageToken: g }
        : { pageSize: 200, pageToken: g, viewId: l.id },
    );
    for (let v of h.records)
      (r.push(v.recordId), c.push(u.map((f) => Ct(f, v.fields[f.id]))));
    ((m = h.hasMore), (g = h.pageToken));
  }
  let ix = c.map((h, v) => v),
    ne = c.filter((h) => h[0] !== "" && h[0] != null),
    idr = /^[A-Za-z]{1,8}-?\d+/;
  if (
    ne.length &&
    ne.filter((h) => idr.test(String(h[0]))).length >= 0.8 * ne.length
  ) {
    ix.sort((h, v) => {
      let f = String(c[h][0] ?? ""),
        D = String(c[v][0] ?? "");
      return f && !D
        ? -1
        : !f && D
          ? 1
          : f && D
            ? f.localeCompare(D, void 0, { numeric: !0 }) || h - v
            : h - v;
    });
    r = ix.map((h) => r[h]);
    c = ix.map((h) => c[h]);
  }
  let p = {
    table: i,
    viewId: l.id,
    fields: u,
    recIds: r,
    rows: c,
    ts: Date.now(),
  };
  return (all || (R[t] = p), p);
}
var et = {
  Lead: 0.05,
  Qualificata: 0.15,
  Sopralluogo: 0.25,
  Demo: 0.35,
  Offerta: 0.5,
  Negoziazione: 0.75,
  Vinta: 1,
  Persa: 0,
};
function De() {
  let t = {};
  return (
    ((R.Aziende && R.Aziende.rows) || []).forEach((e) => {
      e[0] && (t[e[0]] = e[2] || "");
    }),
    t
  );
}
function Fe(t, e) {
  let n = R.Parametri;
  if (!n) return e;
  let a = n.rows.find((o) => (o[0] || "").indexOf(t) === 0),
    i = a ? j(a[1]) : null;
  return i ?? e;
}
var ue = () => {
  let t = new Date();
  return (t.setHours(0, 0, 0, 0), t.getTime());
};
function Se(t, e, n) {
  let a = (l) => (l ? (n[l] != null ? n[l] : "ID non trovato") : ""),
    i = e.slice(),
    o = (l, s) => {
      i[l] = s;
    };
  if (t === "Contatti") o(2, a(i[1]));
  else if (t === "Attivit\xE0")
    if ((o(3, a(i[2])), !i[0] || i[13] !== "No")) o(14, "");
    else {
      let l = Q(i[1]);
      o(
        14,
        l == null
          ? ""
          : l < ue()
            ? "Scaduta"
            : l - ue() <= 2 * 864e5
              ? "In scadenza"
              : "Ok",
      );
    }
  else if (t === "Opportunit\xE0") {
    (o(3, a(i[2])), o(10, a(i[9])));
    let l = et[i[14]];
    o(15, l == null ? "" : Math.round(l * 100) + "%");
    let s = j(i[13]);
    o(16, s == null || l == null ? "" : se(Math.round(s * l * 100) / 100));
    let u = Q(i[18]),
      r = u == null ? null : u + Fe("Durata registrazione", 90) * 864e5;
    (o(19, r == null ? "" : pe(r)),
      o(
        20,
        r == null
          ? ""
          : i[14] === "Vinta" || i[14] === "Persa"
            ? "Chiusa"
            : ue() > r
              ? "Scaduta"
              : "Attiva",
      ));
    let c = [29, 30, 31, 32, 33, 34, 35].filter((m) => i[m] === "Noto").length;
    (i[29] || i[30] || i[31] || i[32] || i[33] || i[34] || i[35]) &&
      o(28, (c === 7 ? "Qualificato " : "Parziale ") + c + "/7");
    let g = ((R.Attività && R.Attività.rows) || []).filter(
      (m) => m[0] && m[15] === i[0] && m[13] === "S\xEC",
    );
    if (g.length) {
      o(38, String(g.length));
      let m = g.reduce((h, v) => h + (j(v[17]) || 0) + (j(v[18]) || 0), 0);
      o(39, se(m));
      let p = g
        .map((h) => Q(h[1]))
        .filter((h) => h != null)
        .sort((h, v) => h - v);
      p.length &&
        (o(40, pe(p[p.length - 1])),
        o(41, String(Math.round((ue() - p[0]) / 864e5))));
    }
  } else if (t === "Demo") {
    o(3, a(i[2]));
    let l = Q(i[1]),
      s = l == null ? null : l + Fe("Follow-up demo", 2) * 864e5;
    o(16, s == null ? "" : pe(s));
    let u = Q(i[17]);
    o(18, u == null || s == null ? "" : u <= s ? "S\xEC" : "No");
  } else
    t === "Appuntamenti"
      ? o(5, a(i[4]))
      : (t === "Schede incontro" ||
          t === "Segnalatori" ||
          t === "Richieste demo") &&
        o(3, a(i[2]));
  return i;
}
var Dt = {
    Contatti: 1,
    Attività: 2,
    Opportunità: 2,
    Demo: 2,
    Appuntamenti: 4,
    "Schede incontro": 2,
    "Richieste demo": 2,
    Segnalatori: 2,
  },
  te = {
    Contatti: [2],
    Attività: [3, 14],
    Opportunità: [3, 10, 15, 16, 19, 20, 28, 38, 39, 40, 41],
    Demo: [3, 16, 18],
    Appuntamenti: [5],
    "Schede incontro": [3],
    Segnalatori: [3],
    "Richieste demo": [3],
  };
function St() {
  let t = (R.Aziende && R.Aziende.rows) || [],
    e = (R.Attività && R.Attività.rows) || [],
    n = ((R.Opportunità && R.Opportunità.rows) || []).map((w) =>
      Se("Opportunit\xE0", w, De()),
    ),
    a = (R.Demo && R.Demo.rows) || [],
    i = t.filter((w) => w[0]),
    o = i.filter((w) => w[14] !== "In pausa" && w[14] !== "Scartato"),
    l = ["Da verificare", "Verificato", "Da contattare"],
    s = i.filter((w) => w[40] || w[14] === "Firmato / cliente"),
    u = ue() - 7 * 864e5,
    r = e.filter((w) => w[0] && w[13] === "S\xEC" && (Q(w[1]) || 0) >= u),
    c = e.filter((w) => w[0] && w[13] === "S\xEC"),
    g = c.filter((w) => w[8] === "Impegno ottenuto").length,
    p = n
      .filter((w) => w[0] && w[14] !== "Vinta" && w[14] !== "Persa")
      .reduce((w, z) => w + (j(z[16]) || 0), 0),
    h = n
      .filter((w) => w[0] && w[14] === "Vinta")
      .reduce((w, z) => w + (j(z[13]) || 0), 0),
    v = a.filter((w) => w[0] && w[13] === "Eseguita"),
    f = v.filter((w) => w[11] === "S\xEC").length,
    D = (w) => Math.round(w).toLocaleString("it-IT"),
    J = [
      ["Aziende attive (escluse in pausa e scartate)", String(o.length)],
      ["Dealer / clienti firmati", String(s.length)],
      [
        "Contattate o oltre",
        String(o.filter((w) => w[14] && l.indexOf(w[14]) < 0).length),
      ],
      ["Attivit\xE0 negli ultimi 7 giorni", String(r.length)],
      [
        "Con impegno ottenuto (%)",
        c.length ? Math.round((g / c.length) * 100) + "%" : "\u2013",
      ],
      ["Valore ponderato aperto (\u20AC)", D(p)],
      ["Venduto (\u20AC)", D(h)],
      [
        "Demo con decisore presente (%)",
        v.length ? Math.round((f / v.length) * 100) + "%" : "\u2013",
      ],
    ],
    G = [
      "Distributori nazionali",
      "Dealer territoriali",
      "Operatori territoriali",
      "Operatori e produttori",
      "Golf e campi pratica",
      "Partner chiave",
      "Sviluppi futuri",
    ],
    B = [[], []];
  (G.forEach((w) => {
    let z = o.filter((O) => O[1] === w);
    B.push([
      w,
      String(z.length),
      String(z.filter((O) => O[4] === "A").length),
      String(z.filter((O) => O[14] && l.indexOf(O[14]) < 0).length),
    ]);
  }),
    B.push([], [], ["Fase", "N.", "Valore (\u20AC)"]),
    [
      "Lead",
      "Qualificata",
      "Sopralluogo",
      "Demo",
      "Offerta",
      "Negoziazione",
      "Vinta",
      "Persa",
    ].forEach((w) => {
      let z = n.filter((O) => O[0] && O[14] === w);
      B.push([
        w,
        String(z.length),
        D(z.reduce((O, $) => O + (j($[13]) || 0), 0)),
      ]);
    }));
  let P = (R.Reti && R.Reti.rows) || [],
    x = (w) => {
      let z = P.find(($) => $[2] === w),
        O = z ? j(z[20]) : null;
      return O ?? 99;
    },
    _ = i.filter(
      (w) => w[5] && l.indexOf(w[14]) >= 0 && w[17] !== "Rete da mappare",
    );
  _.sort(
    (w, z) =>
      ("ABC".indexOf(w[4]) < 0 ? 4 : "ABC".indexOf(w[4])) -
        ("ABC".indexOf(z[4]) < 0 ? 4 : "ABC".indexOf(z[4])) ||
      x(w[5]) - x(z[5]) ||
      (j(z[31]) || 0) - (j(w[31]) || 0),
  );
  let Z = _.slice(0, 40).map((w, z) => [
    String(z + 1),
    w[0],
    w[2],
    w[5] ? "rete " + w[5] : "",
    w[4],
    w[31] || "",
    [w[12], w[11]].filter(Boolean).join(", "),
    w[15] || "",
  ]);
  return { "KPI!A4:B36": J, "KPI!D4:G24": B, "KPI!I5:P44": Z };
}
async function Qe(t, f) {
  let e = Ze(t);
  if (e.sheet === "KPI") {
    for (let o of ["Aziende", "Attivit\xE0", "Opportunit\xE0", "Demo", "Reti"])
      await K(o);
    return { values: St()[t] || [] };
  }
  let n = await K(e.sheet, f !== !1);
  if (!n) return { values: [] };
  te[e.sheet] &&
    (await K("Aziende"),
    e.sheet === "Opportunit\xE0" &&
      (await K("Attivit\xE0"), await K("Parametri")),
    e.sheet === "Demo" && (await K("Parametri")));
  let a = De(),
    i = [];
  e.r0 === 1 && i.push(n.fields.map((o) => o.name).slice(e.c0, e.c1 + 1));
  for (let o = Math.max(2, e.r0); o <= e.r1; o++) {
    let l = o - 2;
    if (l >= n.rows.length) break;
    let s = te[e.sheet] ? Se(e.sheet, n.rows[l], a) : n.rows[l];
    i.push(s.slice(e.c0, e.c1 + 1));
  }
  for (; i.length && !i[i.length - 1].some((o) => o !== "" && o != null);)
    i.pop();
  if (Pe[e.sheet])
    try {
      return { values: await Pe[e.sheet](i, e) };
    } catch (o) {
      console.warn(o);
    }
  return { values: i };
}
async function Ve(t, e, n) {
  if (e == null) return;
  let a = typeof e == "string" ? e.replace(/^'/, "") : e;
  if (a === "") return null;
  t.vmap && (a = IX.toNew(t.vmap, a));
  switch (t.type) {
    case S.Number:
    case S.Currency:
    case S.Progress:
    case S.Rating:
      return j(a);
    case S.DateTime:
      return Q(a);
    case S.Checkbox:
      return a === !0 || a === "S\xEC" || a === "TRUE" || a === "true";
    case S.SingleSelect:
    case S.MultiSelect: {
      let i = n.id + "|" + t.id,
        o = We[i];
      if (!o) {
        let u = await n.getField(t.id);
        o = We[i] = { field: u, opts: await u.getOptions() };
      }
      let l =
        t.type === S.MultiSelect
          ? String(a)
              .split(/\s*,\s*/)
              .filter(Boolean)
          : [String(a)];
      for (let u of l)
        o.opts.find((r) => r.name === u) ||
          (await o.field.addOption(u), (o.opts = await o.field.getOptions()));
      let s = l.map((u) => {
        let r = o.opts.find((c) => c.name === u);
        return { id: r.id, text: r.name };
      });
      return t.type === S.MultiSelect ? s : s[0];
    }
    case S.Url:
      return [{ type: "url", text: String(a), link: String(a) }];
    case S.Phone:
      return String(a);
    case S.Formula:
    case S.Lookup:
    case S.AutoNumber:
    case S.CreatedTime:
    case S.ModifiedTime:
      return;
    default: {
      let i = String(a),
        o = i.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      return (
        o && (i = o[3] + "/" + o[2] + "/" + o[1]),
        [{ type: "text", text: i }]
      );
    }
  }
}
async function Ot(t, e) {
  BW++;
  try {
    return LIVE ? await Ot_(t, e) : await simWrite(t, e);
  } finally {
    BW--;
  }
}
async function Ot_(t, e) {
  let n = Ze(t);
  if (n.sheet === "KPI") return { ok: !0 };
  let a = await K(n.sheet, 2);
  if (!a)
    throw {
      code: "tool_error",
      message: "tabella \xAB" + n.sheet + "\xBB non trovata nella Base",
    };
  for (let o = 0; o < e.length; o++) {
    let l = n.r0 + o,
      s = l - 2,
      u = e[o],
      r = {};
    for (let c = 0; c < u.length; c++) {
      let g = a.fields[n.c0 + c];
      if (
        !g ||
        (te[n.sheet] && te[n.sheet].indexOf(n.c0 + c) >= 0 && u[c] === null)
      )
        continue;
      let m = await Ve(g, u[c], a.table);
      m !== void 0 && (r[g.id] = m);
    }
    if (a.v2 && n.sheet === "Attivit\xE0" && typeof u[6 - n.c0] == "string") {
      let c = R[IX.TABLE].fields.find((g) => g.name === "Ora inizio"),
        h = IX.hourOf(u[6 - n.c0]);
      c && (r[c.id] = h ? await Ve(c, h, a.table) : null);
    }
    if (Object.keys(r).length)
      if (s >= 0 && s < a.recIds.length)
        await a.table.setRecord(a.recIds[s], { fields: r });
      else {
        for (; a.recIds.length < s;) {
          let g = await a.table.addRecord({ fields: {} });
          (a.recIds.push(g), a.rows.push(a.fields.map(() => "")));
        }
        let c = await a.table.addRecord({ fields: r });
        (a.recIds.push(c), a.rows.push(a.fields.map(() => "")));
      }
  }
  let i = await K(n.sheet, 2);
  if (te[n.sheet])
    try {
      await K("Aziende");
      let o = De();
      for (let l = 0; l < e.length; l++) {
        let s = n.r0 + l - 2;
        if (s < 0 || s >= i.rows.length) continue;
        let u = Se(n.sheet, i.rows[s], o),
          r = {};
        for (let m of te[n.sheet]) {
          let p = i.fields[m];
          if (!p || u[m] === i.rows[s][m]) continue;
          let h = await Ve(p, u[m] === "" ? "" : u[m], i.table);
          h !== void 0 && (r[p.id] = h);
        }
        let c = Dt[n.sheet],
          g = i.fields.find((m) => m.name === "Azienda (collegamento)");
        if (c != null && g) {
          let m = R.Aziende,
            p = m ? m.rows.findIndex((v) => v[0] === i.rows[s][c]) : -1,
            h = i.rows[s][i.fields.indexOf(g)];
          p >= 0 &&
            h !== i.rows[s][c] &&
            (r[g.id] = {
              recordIds: [m.recIds[p]],
              tableId: m.table.id,
              text: "",
              type: "text",
            });
        }
        Object.keys(r).length &&
          (await i.table.setRecord(i.recIds[s], { fields: r }));
      }
      await K(n.sheet, 2);
    } catch (o) {
      console.warn("campi calcolati non aggiornati", o);
    }
  return { ok: !0 };
}
function Xe(t) {
  return t && t.code
    ? t
    : { code: "tool_error", message: (t && t.message) || String(t) };
}
var tt = {
  async callTool(t, e, n) {
    try {
      if (e === "get_values") return { payload: await Qe(n.range) };
      if (e === "update_values")
        return { payload: await Ot(n.range, n.values) };
      throw { code: "tool_error", message: "operazione non supportata: " + e };
    } catch (a) {
      throw Xe(a);
    }
  },
  watchTool(t, e, n, a, i) {
    let o = { args: n, cb: a };
    He.push(o);
    let l = async () => {
      let u;
      try {
        ((u = await Qe(n.range, !1)),
          re.push([
            new Date().toLocaleTimeString(),
            n.range,
            "righe " + (u.values || []).length,
            JSON.stringify(((u.values || [])[0] || []).slice(0, 3)),
          ]));
      } catch (r) {
        (re.push([
          new Date().toLocaleTimeString(),
          n.range,
          "ERRORE lettura",
          (r && (r.message || r.code)) || String(r),
        ]),
          a({ type: "error", error: Xe(r) }));
        return;
      }
      try {
        let ev = {
          type: "data",
          result: { payload: u, cache: { storedAt: Date.now() } },
        };
        if (EDT() && !FRC && o.got) {
          o.pend = ev;
          if (!o.fw) {
            o.fw = 1;
            let fl = () => {
                if (EDT()) return;
                document.removeEventListener("focusout", fz);
                o.fw = 0;
                let pv = o.pend;
                o.pend = null;
                pv && a(pv);
              },
              fz = () => setTimeout(fl, 800);
            document.addEventListener("focusout", fz);
          }
        } else {
          o.got = 1;
          a(ev);
        }
      } catch (r) {
        re.push([
          new Date().toLocaleTimeString(),
          n.range,
          "ERRORE app",
          ((r && r.stack) || String(r)).slice(0, 300),
        ]);
      }
    };
    ((o.run = l), l());
    let s = Math.max((i && i.refetchInterval) || 0, 6e5);
    return (
      setInterval(() => {
        document.hidden || BW > 0 || l();
      }, s),
      () => {}
    );
  },
  async invalidate() {
    FRC++;
    try {
      for (let t of Object.keys(R)) R[t].ts = 0;
      for (let t of He) await t.run();
    } finally {
      FRC--;
    }
  },
};
// ---------- Migrazione verso Interazioni ----------
// Usa le tabelle senza blocco: scrive solo in Interazioni e nella riga «App v2 attiva» di Parametri.
var MIG = {
  live: () => LIVE,
  async scan() {
    let T = (oe = null, await Me()),
      ix = T[IX.TABLE] ? await K_(IX.TABLE, !0) : null,
      az = await K_("Aziende", !0),
      azn = az.fields.findIndex((f) => f.name === "ID azienda"),
      link = {},
      have = {},
      at = {},
      out = { exists: !!ix, add: [], upd: [], tot: {}, warn: [], ix, azT: az.table.id };
    azn < 0 && (azn = 0);
    az.rows.forEach((r, i) => r[azn] && (link[r[azn]] = az.recIds[i]));
    if (ix) {
      ix.fields.forEach((f, i) => (at[f.name] = i));
      ix.rows.forEach((r, i) => r[at.ID] && (have[r[at[IX.REG]] + "|" + r[at.ID]] = i));
    }
    let types = Object.fromEntries(IX.FIELDS.map(([n, y]) => [n, { type: S[y] }]));
    for (let kind of Object.keys(IX.KINDS)) {
      let l = await K_(kind, !0);
      if (!l) {
        out.warn.push(kind + ": tabella non trovata");
        continue;
      }
      let names = l.fields.map((f) => f.name),
        idc = names.indexOf(IX.KINDS[kind].cols[0][0]),
        seen = {},
        n = 0;
      IX.KINDS[kind].cols.forEach((c) => {
        names.indexOf(c[0]) < 0 &&
          c[0] !== IX.LINK &&
          out.warn.push(kind + ": manca la colonna \xAB" + c[0] + "\xBB");
      });
      for (let row of l.rows) {
        let id = row[idc];
        if (!id) {
          row.some((x) => x !== "" && x != null) &&
            out.warn.push(kind + ": una riga compilata senza ID non viene copiata");
          continue;
        }
        if (seen[id]) {
          out.warn.push(kind + ": ID doppio " + id + ", copio solo il primo");
          continue;
        }
        seen[id] = 1;
        n++;
        let v = IX.convert(kind, names, row);
        // stesso valore, scritto nel formato del nuovo campo
        for (let c of Object.keys(v)) {
          let w = show(types[c], v[c]);
          v[c] && !w && out.warn.push(id + ": \xAB" + c + "\xBB non convertibile (" + String(v[c]).slice(0, 40) + ")");
          v[c] = w;
        }
        let i = have[v[IX.REG] + "|" + id],
          rec = link[v["ID azienda"]] || null;
        rec || out.warn.push(id + ": azienda " + (v["ID azienda"] || "vuota") + " non trovata, resta senza collegamento");
        if (i == null) out.add.push({ v, rec });
        else {
          let ch = {};
          for (let c of Object.keys(v))
            at[c] != null &&
              String(ix.rows[i][at[c]] ?? "").replace(/\s+/g, " ").trim() !== v[c].replace(/\s+/g, " ").trim() &&
              (ch[c] = v[c]);
          Object.keys(ch).length && out.upd.push({ id: ix.recIds[i], v: ch, name: id });
        }
      }
      out.tot[kind] = n;
    }
    return out;
  },
  async run(log) {
    if (LIVE) throw { message: "La v2 \xE8 gi\xE0 attiva: la copia sovrascriverebbe dati nuovi." };
    let s = await MIG.scan(),
      base = _e.base;
    We = {};
    if (!s.exists) {
      await base.addTable({
        name: IX.TABLE,
        fields: IX.FIELDS.slice(0, 1).map(([name, y]) => ({ name, type: S[y] })),
      });
      log("Creata la tabella Interazioni");
      oe = null;
      await Me();
    }
    let raw = RAW[IX.TABLE],
      metas = await raw.getFieldMetaList(),
      n = 0;
    for (let [name, y] of IX.FIELDS)
      metas.some((m) => m.name === name) || (await raw.addField({ name, type: S[y] }), n++);
    metas.some((m) => m.name === IX.LINK) ||
      (await raw.addField({
        name: IX.LINK,
        type: S.SingleLink,
        property: { tableId: s.azT, multiple: !1 },
      }),
      n++);
    n && log("Campi creati: " + n);
    metas = Object.fromEntries((await raw.getFieldMetaList()).map((m) => [m.name, m]));
    let cells = async (v) => {
      let f = {};
      for (let c of Object.keys(v)) {
        if (!metas[c]) continue;
        let x = await Ve(metas[c], v[c], raw);
        x !== void 0 && (f[metas[c].id] = x);
      }
      return f;
    };
    // le tabelle nuove nascono con righe vuote: si tolgono
    let cur = await K_(IX.TABLE, !0),
      empty = cur.recIds.filter((r, i) => !cur.rows[i].some((x) => x !== "" && x != null));
    empty.length && (await raw.deleteRecords(empty));
    let add = [];
    for (let r of s.add) {
      let f = await cells(Object.fromEntries(Object.entries(r.v).filter((x) => x[1] !== "")));
      r.rec && (f[metas[IX.LINK].id] = { recordIds: [r.rec], tableId: s.azT, text: "", type: "text" });
      add.push({ fields: f });
    }
    for (let i = 0; i < add.length; i += 50) {
      await raw.addRecords(add.slice(i, i + 50));
      log("Copiati " + Math.min(i + 50, add.length) + " di " + add.length);
    }
    for (let u of s.upd) await raw.setRecord(u.id, { fields: await cells(u.v) });
    s.upd.length && log("Aggiornati " + s.upd.length + " record gi\xE0 presenti");
    let c = await MIG.scan();
    log(
      c.add.length || c.upd.length
        ? "ATTENZIONE, verifica non superata: mancano " + c.add.length + " record, diversi " + c.upd.length +
          " (" + c.upd.slice(0, 5).map((u) => u.name + ": " + Object.keys(u.v).join(", ")).join("; ") + ")"
        : "Verifica superata: " + Object.values(c.tot).reduce((a, b) => a + b, 0) + " record riletti e uguali agli originali.",
    );
    return c;
  },
  async setLive(on) {
    if (on) {
      let c = await MIG.scan();
      if (!c.exists || c.add.length || c.upd.length)
        throw { message: "Prima esegui la voce 8: Interazioni non \xE8 allineata alle tabelle attuali." };
    }
    let p = await K_("Parametri", !0),
      i = p.rows.findIndex((r) => (r[0] || "").trim() === IX.FLAG),
      raw = RAW.Parametri,
      f = {
        [p.fields[0].id]: await Ve(p.fields[0], IX.FLAG, raw),
        [p.fields[1].id]: await Ve(p.fields[1], on ? "1" : "0", raw),
      };
    i >= 0 ? await raw.setRecord(p.recIds[i], { fields: f }) : await raw.addRecord({ fields: f });
    location.reload();
  },
};
window.__fjdBase = {
  resetTables: () => {
    oe = null;
  },
  DIAG: re,
  mcp: tt,
  loadTable: K,
  T: R,
  bitable: GB,
  migrazione: MIG,
  isLive: () => LIVE,
  FieldType: S,
  tableList: Me,
  parseDate: Q,
  fmtDate: pe,
  parseNum: j,
  fmtNum: se,
  derive: Se,
  azMap: De,
  toCell: Ve,
  DERIVED: te,
  PROB: et,
  param: Fe,
  HOOKS: Pe,
};
window.claude = { use: async (t) => (t === "mcp" ? tt : null) };
window.__fjdBase.ready = !0;
(async () => {
  let t = null;
  try {
    t = Ce && Ce.state;
  } catch {
    return;
  }
  if (!t) return;
  re.push([
    new Date().toLocaleTimeString(),
    "cruscotto-blocco",
    "stato",
    String(t),
  ]);
  try {
    await Ce.setRendered();
  } catch {}
  if (t !== Ye.Create && t !== Ye.Config) return;
  let e = document.createElement("div");
  e.style.cssText =
    "position:fixed;left:0;right:0;bottom:0;z-index:9999;padding:10px 14px;background:#111;color:#fff;display:flex;gap:10px;align-items:center;justify-content:space-between;font:14px system-ui";
  let n = document.createElement("span");
  n.textContent =
    "Anteprima del blocco: premi il pulsante per aggiungere l'app CRM a questo cruscotto.";
  let a = document.createElement("button");
  ((a.type = "button"),
    (a.textContent = "Aggiungi al cruscotto"),
    (a.style.cssText =
      "padding:8px 14px;border-radius:8px;border:0;background:#f5a623;color:#111;font-weight:600;cursor:pointer"),
    a.addEventListener("click", async () => {
      ((a.disabled = !0), (n.textContent = "Salvo\u2026"));
      try {
        let i = await _e.base.getTableList(),
          o = i[0] && i[0].id;
        for (let s of i)
          if ((await s.getName()) === "Aziende") {
            o = s.id;
            break;
          }
        let l = await Ce.saveConfig({
          dataConditions: [{ tableId: o }],
          customConfig: { app: "fjd-crm" },
        });
        n.textContent = l
          ? "Aggiunto. Chiudi questa finestra: il blocco resta nel cruscotto."
          : "Lark non ha confermato il salvataggio.";
      } catch (i) {
        ((n.textContent = "Errore: " + ((i && i.message) || i)),
          (a.disabled = !1));
      }
    }),
    e.appendChild(n),
    e.appendChild(a),
    document.body.appendChild(e));
})();
var Oe = {
  header: [
    "ID",
    "Mese",
    "Area",
    "Obiettivo",
    "Testo originale (proposta FJD)",
    "Misura (auto = calcolata dall'app \xB7 manuale)",
    "Target",
    "Valore manuale",
    "Stato manuale",
    "Evidenza / note",
    "Data completamento",
    "Aggiornato il",
  ],
  rows: [
    [
      "OB-000",
      "0",
      "Vendite",
      "Ordini per 200.000 USD entro i primi 6 mesi (deliverable chiave per il rinnovo)",
      "Securing sales orders amounting to $200,000 within 6 months will be considered the key deliverable for this initial phase.",
      "vendite_cum",
      "200000",
    ],
    [
      "OB-101",
      "1",
      "Vendite",
      "Superare il PPA assessment (test conoscenza prodotto) con punteggio superiore a 70",
      "Pass the PPA assessment with a product knowledge test score above 70.",
      "manuale",
      "70",
      "",
      "Da fare",
    ],
    [
      "OB-102",
      "1",
      "Vendite",
      "Contattare 5 potenziali clienti a settimana, seguirne le esigenze e raccogliere feedback",
      "Contact 5 prospective customers each week, follow up on their needs, and collect feedback.",
      "contatti_sett",
      "5",
    ],
    [
      "OB-103",
      "1",
      "Tecnico",
      "Punteggio 95 o superiore nel test di formazione online",
      "Score 95 or above on the online training assessment.",
      "manuale",
      "95",
      "",
      "Da fare",
    ],
    [
      "OB-104",
      "1",
      "Tecnico",
      "Installazione e calibrazione in autonomia",
      "Independently complete hands-on installation and calibration.",
      "manuale",
      "1",
      "",
      "Da fare",
    ],
    [
      "OB-105",
      "1",
      "Tecnico",
      "Completamento al 90% dei ticket di aggiornamento remoto e troubleshooting di base",
      "Achieve a 90% completion rate for remote upgrade and basic troubleshooting tickets.",
      "manuale",
      "90",
      "",
      "Da fare",
    ],
    [
      "OB-106",
      "1",
      "Tecnico",
      "Configurare Cursor e usare con padronanza Gemini e Claude per trovare informazioni di business e prodotto",
      "Set up Cursor and become proficient in using models such as Gemini and Claude to find relevant business and product information.",
      "manuale",
      "1",
      "",
      "Da fare",
    ],
    [
      "OB-201",
      "2",
      "Vendite",
      "Sviluppare 1 nuovo potenziale cliente",
      "Develop 1 new prospective customer.",
      "nuovi_prospect",
      "1",
    ],
    [
      "OB-202",
      "2",
      "Vendite",
      "Onboarding di 1 nuovo partner",
      "Successfully onboard 1 new customer partner.",
      "partner_onboard",
      "1",
    ],
    [
      "OB-203",
      "2",
      "Vendite",
      "Sell-out: 10.000 USD",
      "Achieve USD 10,000 in sell-out sales.",
      "sellout_usd",
      "10000",
    ],
    [
      "OB-204",
      "2",
      "Tecnico",
      "Chiusura dell'80% dei ticket di troubleshooting",
      "Achieve an 80% closure rate for troubleshooting tickets.",
      "manuale",
      "80",
      "",
      "Da fare",
    ],
    [
      "OB-205",
      "2",
      "Tecnico",
      "Risposta ai casi di supporto online entro 30 minuti, almeno 80 ticket nel mese",
      "Respond to online support cases within 30 minutes and handle at least 80 tickets during the month.",
      "manuale",
      "80",
      "",
      "Da fare",
    ],
    [
      "OB-206",
      "2",
      "Tecnico",
      "Almeno 2 sessioni di formazione online ai distributori in autonomia (pre e post vendita)",
      "Independently deliver at least 2 online distributor training sessions covering pre-sales and after-sales support.",
      "formazione_dist",
      "2",
    ],
    [
      "OB-207",
      "2",
      "Tecnico",
      "Trasformare gli scenari di supporto ricorrenti in prompt strutturati (logica iniziale dell'agente AI)",
      "Convert recurring support scenarios into structured prompt frameworks as the initial logic for an AI agent.",
      "manuale",
      "1",
      "",
      "Da fare",
    ],
    [
      "OB-301",
      "3",
      "Vendite",
      "Sviluppare 1 nuovo potenziale cliente",
      "Develop 1 new prospective customer.",
      "nuovi_prospect",
      "1",
    ],
    [
      "OB-302",
      "3",
      "Vendite",
      "Onboarding di 1 nuovo partner",
      "Successfully onboard 1 new customer partner.",
      "partner_onboard",
      "1",
    ],
    [
      "OB-303",
      "3",
      "Vendite",
      "Sell-out: 40.000 USD",
      "Achieve USD 40,000 in sell-out sales.",
      "sellout_usd",
      "40000",
    ],
    [
      "OB-304",
      "3",
      "Tecnico",
      "Completare il pilot test in campo e dare feedback",
      "Complete on-site pilot testing and provide feedback.",
      "test_campo",
      "1",
    ],
    [
      "OB-305",
      "3",
      "Tecnico",
      "Partecipare in autonomia a fiere presentando i prodotti FJD",
      "Participate in trade shows independently and confidently present FJD products.",
      "fiere",
      "1",
    ],
    [
      "OB-306",
      "3",
      "Tecnico",
      "Costruire almeno 1 agente AI funzionante per i problemi ricorrenti (Cursor e altri strumenti AI)",
      "Use Cursor and other mainstream AI tools to build at least 1 working AI agent that handles repetitive issues.",
      "manuale",
      "1",
      "",
      "Da fare",
    ],
    [
      "OB-307",
      "3",
      "Tecnico",
      "Produrre almeno 1 procedura operativa standard (SOP)",
      "Produce at least 1 standard operating procedure (SOP).",
      "manuale",
      "1",
      "",
      "Da fare",
    ],
    [
      "OB-401",
      "4",
      "Vendite",
      "Sviluppare 2 nuovi potenziali clienti",
      "Develop 2 new prospective customers.",
      "nuovi_prospect",
      "2",
    ],
    [
      "OB-402",
      "4",
      "Vendite",
      "Onboarding di 2 nuovi partner",
      "Successfully onboard 2 new customer partners.",
      "partner_onboard",
      "2",
    ],
    [
      "OB-403",
      "4",
      "Vendite",
      "Sell-out: 50.000 USD",
      "Achieve USD 50,000 in sell-out sales.",
      "sellout_usd",
      "50000",
    ],
    [
      "OB-404",
      "4",
      "Tecnico",
      "Completare il pilot test in campo e dare feedback",
      "Complete on-site pilot testing and provide feedback.",
      "test_campo",
      "1",
    ],
    [
      "OB-405",
      "4",
      "Tecnico",
      "Partecipare in autonomia a fiere presentando i prodotti FJD",
      "Participate in trade shows independently and confidently present FJD products.",
      "fiere",
      "1",
    ],
    [
      "OB-406",
      "4",
      "Tecnico",
      "Almeno 1 agente AI funzionante per i problemi ricorrenti",
      "Build at least 1 working AI agent to handle repetitive issues using Cursor and other mainstream AI tools.",
      "manuale",
      "1",
      "",
      "Da fare",
    ],
    [
      "OB-407",
      "4",
      "Tecnico",
      "Produrre almeno 1 SOP",
      "Produce at least 1 SOP.",
      "manuale",
      "1",
      "",
      "Da fare",
    ],
    [
      "OB-501",
      "5",
      "Vendite",
      "Sviluppare 3 nuovi potenziali clienti",
      "Develop 3 new prospective customers.",
      "nuovi_prospect",
      "3",
    ],
    [
      "OB-502",
      "5",
      "Vendite",
      "Onboarding di 3 nuovi partner",
      "Successfully onboard 3 new customer partners.",
      "partner_onboard",
      "3",
    ],
    [
      "OB-503",
      "5",
      "Vendite",
      "Vendite: 50.000 USD",
      "Achieve USD 50,000 in sales.",
      "sellout_usd",
      "50000",
    ],
    [
      "OB-504",
      "5",
      "Vendite",
      "1 distributore che riordina con continuit\xE0",
      "Maintain 1 distributor that places repeat orders consistently.",
      "dist_riordino",
      "1",
    ],
    [
      "OB-505",
      "5",
      "Tecnico",
      "Almeno 1 test in campo di un nuovo prodotto in autonomia",
      "Independently complete at least 1 field test of a new product.",
      "test_campo",
      "1",
    ],
    [
      "OB-506",
      "5",
      "Tecnico",
      "Supportare R&D su almeno 1 caso complesso di troubleshooting",
      "Assist the R&D team with at least 1 complex troubleshooting case.",
      "manuale",
      "1",
      "",
      "Da fare",
    ],
    [
      "OB-507",
      "5",
      "Tecnico",
      "Affinare l'agente AI sulle esigenze dei clienti locali: almeno 50 iterazioni nel mese",
      "Refine the AI agent and improve its responses based on local customer needs, completing at least 50 training and optimization iterations during the month.",
      "manuale",
      "50",
      "",
      "Da fare",
    ],
    [
      "OB-601",
      "6",
      "Vendite",
      "Sviluppare 3 nuovi potenziali clienti",
      "Develop 3 new prospective customers.",
      "nuovi_prospect",
      "3",
    ],
    [
      "OB-602",
      "6",
      "Vendite",
      "Onboarding di 3 nuovi partner",
      "Successfully onboard 3 new customer partners.",
      "partner_onboard",
      "3",
    ],
    [
      "OB-603",
      "6",
      "Vendite",
      "Vendite: 50.000 USD",
      "Achieve USD 50,000 in sales.",
      "sellout_usd",
      "50000",
    ],
    [
      "OB-604",
      "6",
      "Vendite",
      "6 distributori che riordinano con continuit\xE0",
      "Maintain 6 distributors that place repeat orders consistently.",
      "dist_riordino",
      "6",
    ],
    [
      "OB-605",
      "6",
      "Tecnico",
      "Almeno 1 test in campo di un nuovo prodotto in autonomia",
      "Independently complete at least 1 field test of a new product.",
      "test_campo",
      "1",
    ],
    [
      "OB-606",
      "6",
      "Tecnico",
      "Supportare R&D su almeno 1 caso complesso di troubleshooting",
      "Assist the R&D team with at least 1 complex troubleshooting case.",
      "manuale",
      "1",
      "",
      "Da fare",
    ],
    [
      "OB-607",
      "6",
      "Tecnico",
      "Almeno 50 iterazioni di training e ottimizzazione dell'agente AI (esigenze locali e qualit\xE0 delle risposte)",
      "Complete at least 50 AI agent training and optimization iterations during the month, focusing on local customer needs and response quality.",
      "manuale",
      "50",
      "",
      "Da fare",
    ],
  ],
};
var V = () => window.__fjdBase,
  it = [
    ["Contatti", 1],
    ["Attivit\xE0", 2],
    ["Opportunit\xE0", 2],
    ["Demo", 2],
    ["Appuntamenti", 4],
    ["Schede incontro", 2],
    ["Richieste demo", 2],
    ["Segnalatori", 2],
  ],
  Ae = "Azienda (collegamento)";
function I(t, e, n) {
  let a = document.createElement(t);
  return (Object.assign(a, e || {}), n != null && (a.textContent = n), a);
}
async function At() {
  let { tableList: t, loadTable: e } = V(),
    n = await t(),
    a = [];
  for (let i of Object.keys(n)) {
    if (/[一-鿿]/.test(i)) continue;
    let o = await e(i, !0);
    if (!o) continue;
    let l = o.recIds.filter(
      (s, u) => !o.rows[u].some((r) => r !== "" && r != null),
    );
    l.length && a.push({ name: i, ids: l, total: o.recIds.length });
  }
  return a;
}
async function Tt(t, e) {
  let { loadTable: n } = V();
  for (let a of t) {
    let i = await n(a.name, !0);
    for (let o = 0; o < a.ids.length; o += 200)
      await i.table.deleteRecords(a.ids.slice(o, o + 200));
    e(a.name + ": eliminati " + a.ids.length + " record vuoti");
  }
}
async function zt(t) {
  let { bitable: e, FieldType: n, tableList: a, loadTable: i } = V(),
    o = await a();
  if (o.Obiettivi) t("La tabella Obiettivi esiste gi\xE0");
  else {
    let p = Oe.header.map((h, v) => ({ name: h, type: n.Text }));
    (await e.base.addTable({ name: "Obiettivi", fields: p }),
      t("Creata la tabella Obiettivi"));
  }
  let l = await (async () => {
    let p = await e.base.getTableList(),
      h = {};
    for (let v of p) h[await v.getName()] = v;
    return h;
  })();
  Object.assign(o, l);
  let s = await i("Obiettivi", !0),
    u = new Set(s.rows.map((p) => p[0]).filter(Boolean)),
    r = s.recIds.filter((p, h) => !s.rows[h].some((v) => v));
  r.length && (await s.table.deleteRecords(r));
  let c = {};
  s.fields.forEach((p) => (c[p.name] = p));
  let g = Oe.rows
    .filter((p) => !u.has(p[0]))
    .map((p) => {
      let h = {};
      return (
        Oe.header.forEach((v, f) => {
          let D = c[v];
          D && p[f] && (h[D.id] = [{ type: "text", text: String(p[f]) }]);
        }),
        { fields: h }
      );
    });
  for (let p = 0; p < g.length; p += 100)
    await s.table.addRecords(g.slice(p, p + 100));
  t("Obiettivi: aggiunte " + g.length + " righe");
  let m = await i("Parametri", !0);
  if (m && !m.rows.some((p) => /Inizio collaborazione/i.test(p[0] || ""))) {
    let p = m.fields,
      h = {};
    ((h[p[0].id] = [
      { type: "text", text: "Inizio collaborazione FJD (mese 1)" },
    ]),
      (h[p[1].id] =
        p[1].type === n.Number ? null : [{ type: "text", text: "01/12/2026" }]),
      p[2] &&
        (h[p[2].id] = [
          {
            type: "text",
            text: "Data da cui partono i 6 mesi di obiettivi della proposta FJD. Da correggere con la data del contratto firmato.",
          },
        ]),
      h[p[1].id] === null && delete h[p[1].id],
      await m.table.addRecord({ fields: h }),
      t("Parametri: aggiunta la data di inizio collaborazione (01/12/2026)"));
  }
}
async function Et(t) {
  let { FieldType: e, tableList: n, loadTable: a } = V(),
    i = await n(),
    o = await a("Aziende", !0),
    l = o.table.id,
    s = {};
  o.rows.forEach((u, r) => {
    u[0] && (s[u[0]] = o.recIds[r]);
  });
  for (let [u, r] of it) {
    let c = await a(u, !0);
    if (!c) continue;
    let g = (await c.table.getFieldMetaList()).find((p) => p.name === Ae);
    g ||
      ((g = {
        id: await c.table.addField({
          name: Ae,
          type: e.SingleLink,
          property: { tableId: l, multiple: !1 },
        }),
      }),
      t(u + ": aggiunto il campo \xAB" + Ae + "\xBB"));
    let m = [];
    c.rows.forEach((p, h) => {
      let v = s[p[r]];
      v &&
        m.push({
          recordId: c.recIds[h],
          fields: {
            [g.id]: { recordIds: [v], tableId: l, text: "", type: "text" },
          },
        });
    });
    for (let p = 0; p < m.length; p += 100)
      await c.table.setRecords(m.slice(p, p + 100));
    t(u + ": collegati " + m.length + " record ad Aziende");
  }
}
async function kt(t) {
  let { loadTable: e, derive: n, azMap: a, toCell: i, DERIVED: o } = V();
  (await e("Aziende", !0),
    await e("Attivit\xE0", !0),
    await e("Parametri", !0));
  let l = a();
  for (let s of Object.keys(o)) {
    let u = await e(s, !0);
    if (!u) continue;
    let r = [];
    for (let c = 0; c < u.rows.length; c++) {
      if (!u.rows[c][0]) continue;
      let g = n(s, u.rows[c], l),
        m = {};
      for (let p of o[s]) {
        let h = u.fields[p];
        if (!h || g[p] === u.rows[c][p]) continue;
        let v = await i(h, g[p], u.table);
        v !== void 0 && (m[h.id] = v);
      }
      Object.keys(m).length && r.push({ recordId: u.recIds[c], fields: m });
    }
    for (let c = 0; c < r.length; c += 100)
      await u.table.setRecords(r.slice(c, c + 100));
    t(s + ": ricalcolati " + r.length + " record");
  }
}
var at = [
    "Aziende",
    "Contatti",
    "Attivit\xE0",
    "Reti",
    "Appuntamenti",
    "Schede incontro",
    "Opportunit\xE0",
    "Segnalatori",
    "Demo",
    "Richieste demo",
    "Temi Kea",
    "Report inviati",
    "Daily inviati",
    "Parametri",
    "Ticket",
    "Richieste_Dev",
    "Service dealer",
  ],
  nt = ["Report inviati", "Daily inviati"];
function fe(t) {
  let { fmtDate: e, fmtNum: n } = V();
  return t == null
    ? ""
    : t instanceof Date
      ? e(t.getTime() + t.getTimezoneOffset() * 0)
      : typeof t == "number"
        ? n(Math.round(t * 1e6) / 1e6)
        : typeof t == "boolean"
          ? t
            ? "S\xEC"
            : ""
          : String(t).trim();
}
function It(t, e, n) {
  let { FieldType: a, parseNum: i, parseDate: o } = V();
  if (
    ((e = e == null ? "" : String(e).trim()),
    (n = n == null ? "" : String(n).trim()),
    e === n)
  )
    return !0;
  if (!e || !n) return !1;
  if (t.type === a.Number || t.type === a.Currency) return i(e) === i(n);
  let l = o(e),
    s = o(n);
  return /\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2}/.test(e) &&
    l != null &&
    s != null
    ? Math.abs(l - s) < 864e5 / 2
    : e.replace(/\s+/g, " ") === n.replace(/\s+/g, " ");
}
async function Rt(t) {
  let e = await import("https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm"),
    n = e.read(await t.arrayBuffer(), { cellDates: !0 }),
    a = {};
  for (let i of at) {
    let o = n.Sheets[i];
    o && (a[i] = e.utils.sheet_to_json(o, { header: 1, raw: !0, defval: "" }));
  }
  return xt(a);
}
async function xt(t) {
  let { loadTable: e, DERIVED: n } = V(),
    a = [];
  for (let i of at) {
    let o = t[i];
    if (!o) continue;
    let l = await e(i, !0);
    if (!l) continue;
    let s = (m) => (nt.indexOf(i) >= 0 ? fe(m[0]) + "|" + fe(m[1]) : fe(m[0])),
      u = {};
    l.rows.forEach((m, p) => {
      let h = nt.indexOf(i) >= 0 ? m[0] + "|" + m[1] : m[0];
      m[0] && u[h] == null && (u[h] = p);
    });
    let r = n[i] || [],
      c = [],
      g = [];
    for (let m of o.slice(1)) {
      if (!fe(m[0])) continue;
      let p = l.fields.map((f, D) =>
          D < m.length && m[D] !== null ? fe(m[D]) : null,
        ),
        h = u[s(m)];
      if (h == null) {
        g.push(p);
        continue;
      }
      let v = {};
      (p.forEach((f, D) => {
        f === null ||
          r.indexOf(D) >= 0 ||
          It(l.fields[D], f, l.rows[h][D]) ||
          (v[D] = f);
      }),
        Object.keys(v).length &&
          c.push({ recordId: l.recIds[h], ch: v, id: l.rows[h][0] }));
    }
    (c.length || g.length) &&
      a.push({
        name: i,
        upd: c,
        add: g,
        cells: c.reduce((m, p) => m + Object.keys(p.ch).length, 0),
      });
  }
  return a;
}
async function Nt(t, e) {
  let { loadTable: n, toCell: a } = V();
  for (let i of t) {
    let o = await n(i.name, !0),
      l = [];
    for (let u of i.upd) {
      let r = {};
      for (let c of Object.keys(u.ch)) {
        let g = await a(o.fields[c], u.ch[c], o.table);
        g !== void 0 && (r[o.fields[c].id] = g);
      }
      Object.keys(r).length && l.push({ recordId: u.recordId, fields: r });
    }
    for (let u = 0; u < l.length; u += 100)
      await o.table.setRecords(l.slice(u, u + 100));
    let s = [];
    for (let u of i.add) {
      let r = {};
      for (let c = 0; c < u.length; c++) {
        if (u[c] === null || u[c] === "") continue;
        let g = await a(o.fields[c], u[c], o.table);
        g != null && (r[o.fields[c].id] = g);
      }
      s.push({ fields: r });
    }
    for (let u = 0; u < s.length; u += 100)
      await o.table.addRecords(s.slice(u, u + 100));
    e(
      i.name +
        ": aggiornati " +
        l.length +
        " record (" +
        i.cells +
        " celle), aggiunti " +
        s.length,
    );
  }
}
function ot() {
  let t = I(
    "button",
    { type: "button", className: "small ghost", title: "Manutenzione Base" },
    "\u2699 Base",
  );
  ((t.style.cssText =
    "background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.6);border-radius:999px;padding:3px 10px;font:600 12px inherit;cursor:pointer"),
    t.setAttribute("data-noi18n", ""));
  let e = document.getElementById("langBtn");
  e && e.parentNode.insertBefore(t, e);
  let n = I("section", { className: "card", id: "setupPanel" });
  ((n.style.display = "none"),
    n.appendChild(I("h2", null, "Manutenzione Base")),
    n.appendChild(
      I(
        "p",
        { className: "hint" },
        "Operazioni una tantum per rendere questa Base il file master. Ognuna mostra prima cosa far\xE0 e chiede conferma. Prima di usarle \xE8 stata fatta una copia di sicurezza: \xABFJD Italia \u2013 CRM Master BACKUP 2026-12-09\xBB.",
      ),
    ));
  let a = I("div", { className: "msg" });
  a.style.whiteSpace = "pre-line";
  let i = (s) => {
    a.textContent +=
      (a.textContent
        ? `
`
        : "") + s;
  };
  function o(s, u, r, c) {
    let g = I("div", { className: "item" });
    (g.appendChild(I("strong", null, s)),
      g.appendChild(I("div", { className: "meta" }, u)));
    let m = I("div", { className: "actions" }),
      p = I("button", { type: "button", className: "small" }, "Controlla");
    (m.appendChild(p), g.appendChild(m));
    let h = null,
      v = !1;
    (p.addEventListener("click", async () => {
      p.disabled = !0;
      try {
        if (!v) {
          h = r ? await r() : null;
          let f = h && h.text ? h.text : "Pronto.";
          if ((i(s + " \u2192 " + f), h && h.nothing)) {
            p.textContent = "Niente da fare";
            return;
          }
          ((v = !0), (p.textContent = "Conferma ed esegui"), (p.disabled = !1));
          return;
        }
        ((p.textContent = "In corso\u2026"),
          await c(h, i),
          (p.textContent = "Fatto"),
          i(s + ": completato."),
          await V().mcp.invalidate());
      } catch (f) {
        (i("Errore: " + ((f && f.message) || JSON.stringify(f))),
          (p.textContent = "Riprova"),
          (p.disabled = !1),
          (v = !1));
      }
    }),
      n.appendChild(g));
  }
  (o(
    "1. Elimina i record vuoti",
    "Righe completamente vuote create dall'importazione del Google Sheet (le tabelle in cinese non vengono toccate).",
    async () => {
      let s = await At(),
        u = s.reduce((r, c) => r + c.ids.length, 0);
      return {
        list: s,
        nothing: !u,
        text: u
          ? u +
            " record vuoti in " +
            s.length +
            " tabelle: " +
            s.map((r) => r.name + " " + r.ids.length).join(", ")
          : "nessun record vuoto",
      };
    },
    async (s, u) => Tt(s.list, u),
  ),
    o(
      "2. Tabella Obiettivi e data di inizio",
      "Crea la tabella Obiettivi con i 42 obiettivi della proposta FJD e aggiunge in Parametri la data di inizio collaborazione.",
      async () => ({
        text: "crea o completa la tabella Obiettivi e la riga in Parametri",
      }),
      async (s, u) => zt(u),
    ),
    o(
      "3. Campi calcolati",
      "Ricalcola nella Base i valori che nel Google Sheet erano formule: nome azienda, probabilit\xE0 e valore ponderato, scadenza e stato registrazione, attivit\xE0 e ore per opportunit\xE0, follow-up demo.",
      async () => ({
        text:
          "ricalcola i campi calcolati di " +
          Object.keys(V().DERIVED).join(", "),
      }),
      async (s, u) => kt(u),
    ),
    o(
      "4. Collegamenti ad Aziende",
      "Aggiunge in fondo a Contatti, Attivit\xE0, Opportunit\xE0, Demo, Appuntamenti, Schede incontro, Richieste demo e Segnalatori il campo \xAB" +
        Ae +
        "\xBB, collegato al record in Aziende in base all'ID.",
      async () => ({
        text: "aggiunge il campo collegato in " + it.length + " tabelle",
      }),
      async (s, u) => Et(u),
    ));
  (o(
    "8. Interazioni: crea la tabella e copia i dati",
    "Crea la tabella Interazioni e ci copia Attivit\xE0, Demo, Appuntamenti e Schede incontro. Le tabelle attuali non vengono toccate. Si pu\xF2 ripetere: aggiunge i record nuovi e aggiorna quelli cambiati.",
    async () => {
      if (V().isLive()) return { nothing: !0, text: "la v2 \xE8 gi\xE0 attiva, la copia \xE8 chiusa" };
      let s = await V().migrazione.scan();
      return {
        nothing: s.exists && !s.add.length && !s.upd.length,
        text:
          Object.entries(s.tot).map((x) => x[0] + " " + x[1]).join(", ") +
          ". Da copiare: " + s.add.length + "; da aggiornare: " + s.upd.length + "." +
          (s.warn.length ? "\nDa controllare (" + s.warn.length + "):\n\u2022 " + s.warn.slice(0, 20).join("\n\u2022 ") : ""),
      };
    },
    async (s, u) => V().migrazione.run(u),
  ),
    o(
      V().isLive() ? "9. Torna in modalit\xE0 prova" : "9. Attiva la v2",
      V().isLive()
        ? "La v2 smette di scrivere nella Base. I dati gi\xE0 scritti in Interazioni restano l\xEC."
        : "Da questo momento la v2 scrive nella Base, su Interazioni. Da fare una volta sola, a collaudo finito: dopo non si deve pi\xF9 usare l'app attuale, che scrive nelle vecchie tabelle.",
      async () => ({ text: V().isLive() ? "torna in prova" : "attiva le scritture reali della v2" }),
      async () => V().migrazione.setLive(!V().isLive()),
    ));
  {
    let s = I("div", { className: "item" });
    (s.appendChild(I("strong", null, "5. Riallinea dal Google Sheet")),
      s.appendChild(
        I(
          "div",
          { className: "meta" },
          "Nel Google Sheet: File \u2192 Scarica \u2192 Microsoft Excel (.xlsx). Poi scegli qui il file: per ogni tabella confronto le righe per ID, ti mostro cosa cambia e, se confermi, aggiorno le celle diverse e aggiungo le righe mancanti. Non elimino nulla.",
        ),
      ));
    let u = I("input", { type: "file", accept: ".xlsx" });
    s.appendChild(u);
    let r = I("div", { className: "actions" }),
      c = I("button", { type: "button", className: "small" }, "Confronta");
    (r.appendChild(c), s.appendChild(r));
    let g = null;
    (c.addEventListener("click", async () => {
      c.disabled = !0;
      try {
        if (!g) {
          if (!u.files[0]) {
            (i("Scegli prima il file .xlsx."), (c.disabled = !1));
            return;
          }
          if (((g = await Rt(u.files[0])), !g.length)) {
            (i("5. Riallinea \u2192 nessuna differenza tra file e Base."),
              (c.textContent = "Niente da fare"),
              (g = null),
              (c.disabled = !1));
            return;
          }
          (i(
            "5. Riallinea \u2192 " +
              g
                .map(
                  (m) =>
                    m.name +
                    ": " +
                    m.upd.length +
                    " da aggiornare (" +
                    m.cells +
                    " celle), " +
                    m.add.length +
                    " da aggiungere" +
                    (m.add.length
                      ? " [" +
                        m.add
                          .slice(0, 5)
                          .map((p) => p[0])
                          .join(", ") +
                        (m.add.length > 5 ? "\u2026" : "") +
                        "]"
                      : ""),
                )
                .join("; "),
          ),
            (c.textContent = "Conferma ed esegui"),
            (c.disabled = !1));
          return;
        }
        ((c.textContent = "In corso\u2026"),
          await Nt(g, i),
          i(
            "5. Riallinea: completato. Ora rilancia il passo 3 per ricalcolare i campi calcolati.",
          ),
          (c.textContent = "Fatto"),
          (g = null),
          await V().mcp.invalidate());
      } catch (m) {
        (i("Errore: " + ((m && m.message) || JSON.stringify(m))),
          (c.textContent = "Riprova"),
          (c.disabled = !1),
          (g = null));
      }
    }),
      n.appendChild(s));
  }
  {
    let s = I("div", { className: "item" });
    (s.appendChild(I("strong", null, "0. Diagnostica lettura dati")),
      s.appendChild(
        I(
          "div",
          { className: "meta" },
          "Mostra cosa ha letto l'app da ogni tabella ed eventuali errori.",
        ),
      ));
    let u = I("div", { className: "actions" }),
      r = I("button", { type: "button", className: "small" }, "Mostra");
    (u.appendChild(r), s.appendChild(u));
    let c = I("pre");
    ((c.style.cssText =
      "white-space:pre-wrap;font-size:11px;max-height:320px;overflow:auto"),
      s.appendChild(c),
      r.addEventListener("click", () => {
        let g = V().DIAG || [];
        c.textContent =
          g.slice(-60).map((m) => m.join(" | ")).join(`
`) || "nessuna lettura registrata";
      }),
      n.appendChild(s));
  }
  n.appendChild(a);
  let l = document.querySelector("main");
  (l.insertBefore(n, l.firstChild),
    t.addEventListener("click", () => {
      ((n.style.display = n.style.display === "none" ? "" : "none"),
        n.style.display === "" && n.scrollIntoView({ behavior: "smooth" }));
    }));
}
var U = () => window.__fjdBase;
var ze = (t) => document.getElementById(t);
function b(t, e, n) {
  let a = document.createElement(t);
  return (e && (a.className = e), n != null && (a.textContent = n), a);
}
var N = (t) => "\u20AC" + Math.round(t || 0).toLocaleString("it-IT"),
  me = (t) =>
    String(t.getDate()).padStart(2, "0") +
    "/" +
    String(t.getMonth() + 1).padStart(2, "0"),
  ie = (t) => t.toLocaleDateString("en-GB");
function Ee(t) {
  let e = new Date(t);
  return (
    e.setHours(0, 0, 0, 0),
    e.setDate(e.getDate() - ((e.getDay() + 6) % 7)),
    e
  );
}
var T = (t, e, n) => t != null && t >= e.getTime() && t < n.getTime();
async function ge() {
  let { loadTable: t, derive: e, azMap: n } = U(),
    a = [
      "Aziende",
      "Attivit\xE0",
      "Opportunit\xE0",
      "Demo",
      "Appuntamenti",
      "Temi Kea",
      "Parametri",
      "Obiettivi",
      "Richieste demo",
      "Reti",
    ],
    i = {};
  for (let l of a) {
    let s = await t(l);
    i[l] = s ? s.rows : [];
  }
  let o = n();
  ((i.Opportunità = i.Opportunità.map((l) => e("Opportunit\xE0", l, o))),
    (i.Attività = i.Attività.map((l) => e("Attivit\xE0", l, o))),
    (i.az = o));
  {
    let l = U().T.Aziende;
    ((i.azCol = {}),
      (l ? l.fields : []).forEach((s, u) => (i.azCol[s.name] = u)));
  }
  return i;
}
function ke(t) {
  let e = t.Parametri.find((a) => /EUR.{0,3}USD/i.test(a[0] || "")),
    n = e ? U().parseNum(e[1]) : null;
  return n && n > 0 ? n : null;
}
function ae(t) {
  let e = t.Parametri.find((n) => /Inizio collaborazione/i.test(n[0] || ""));
  return e ? U().parseDate(e[1]) : null;
}
function W(t, e) {
  let n = new Date(ae(t));
  return {
    a: new Date(n.getFullYear(), n.getMonth() + e - 1, n.getDate()),
    b: new Date(n.getFullYear(), n.getMonth() + e, n.getDate()),
  };
}
function Ie(t) {
  let e = ae(t);
  if (e == null) return 0;
  let n = new Date();
  if ((n.setHours(0, 0, 0, 0), n < e)) return 0;
  for (let a = 1; a <= 6; a++) {
    let i = W(t, a);
    if (n >= i.a && n < i.b) return a;
  }
  return 7;
}
var A = (t) => U().parseDate(t),
  E = (t) => U().parseNum(t) || 0,
  Ue = (t, e) => /\(interno\)/i.test(t.az[e] || ""),
  H = (t) => t[0] && t[13] === "S\xEC",
  dt = (t) => t[0] && t[14] !== "Vinta" && t[14] !== "Persa",
  X = (t, e) => t.az[e] || e || "",
  Bt = [
    "vendite_cum",
    "sellout_usd",
    "nuovi_prospect",
    "partner_onboard",
    "dist_riordino",
  ];
function Je(t, e, n, a) {
  let i = n.a,
    o = n.b,
    l = new Date(),
    s = { v: 0, pct: 0, txt: "" },
    u = [];
  if (e === "contatti_sett") {
    let r = Ee(i);
    r < i && r.setDate(r.getDate() + 7);
    let c = 0,
      g = 0,
      m = 0;
    for (; r < o && r <= l; r.setDate(r.getDate() + 7)) {
      let p = new Date(r);
      p.setDate(p.getDate() + 7);
      let h = {};
      t.Attività.forEach((D) => {
        !H(D) ||
          /Formazione|Riunione interna/.test(D[5]) ||
          !D[2] ||
          Ue(t, D[2]) ||
          (T(A(D[1]), r, p) && (h[D[2]] = 1));
      });
      let v = Object.keys(h).length,
        f = p > l;
      (v >= a && c++, (!f || v >= a) && (g++, (m += v)));
    }
    return (
      (s.v = c),
      (s.pct = g ? c / g : 0),
      (s.txt = g
        ? c +
          "/" +
          g +
          " weeks \u2265 " +
          a +
          " (avg " +
          (m / g).toFixed(1) +
          "/week)"
        : "no full week yet"),
      s
    );
  }
  if (e === "sellout_usd" || e === "vendite_cum") {
    let c = t.Opportunità.filter(
      (p) => p[0] && p[14] === "Vinta" && T(A(p[44]), i, o),
    ).reduce((p, h) => p + E(h[13]), 0);
    if (e === "vendite_cum")
      return (
        (s.v = c),
        (s.pct = a ? Math.min(1, c / a) : 0),
        (s.txt =
          "\u20AC" +
          Math.round(c).toLocaleString("it-IT") +
          " of \u20AC" +
          Math.round(a).toLocaleString("it-IT")),
        s
      );
    let g = ke(t),
      m = g && a ? a / g : null;
    return (
      (s.v = c),
      (s.pct = m ? Math.min(1, c / m) : 0),
      (s.txt = m
        ? N(c) + " of " + N(m)
        : N(c) + " won (FJD target in $: EUR/USD rate missing)"),
      s
    );
  }
  if (e === "nuovi_prospect")
    u = t.Opportunità.filter((r) => r[0] && !Ue(t, r[2]) && T(A(r[18]), i, o));
  else if (e === "partner_onboard") {
    let r = {};
    (t.Attività.forEach((c) => {
      H(c) && c[5] === "Onboarding dealer" && T(A(c[1]), i, o) && (r[c[2]] = 1);
    }),
      (u = Object.keys(r)));
  } else if (e === "fiere")
    u = t.Attività.filter(
      (r) => H(r) && r[5] === "Fiera / evento" && T(A(r[1]), i, o),
    ).concat(
      t.Appuntamenti.filter(
        (r) =>
          r[0] &&
          r[6] === "Fiera / evento" &&
          r[7] === "Fatto" &&
          T(A(r[1]), i, o),
      ),
    );
  else if (e === "test_campo")
    u = t.Demo.filter((r) => r[0] && r[13] === "Eseguita" && T(A(r[1]), i, o));
  else if (e === "formazione_dist")
    u = t.Appuntamenti.filter(
      (r) =>
        r[0] &&
        r[6] === "Formazione dealer" &&
        r[7] === "Fatto" &&
        T(A(r[1]), i, o),
    ).concat(
      t.Attività.filter(
        (r) => H(r) && r[5] === "Onboarding dealer" && T(A(r[1]), i, o),
      ),
    );
  else if (e === "dist_riordino") {
    let r = {};
    (t.Opportunità.forEach((c) => {
      if (c[0] && c[14] === "Vinta" && T(A(c[44]), new Date(ae(t)), o)) {
        let g = c[8] === "Dealer" && c[9] ? c[9] : c[2];
        r[g] = (r[g] || 0) + 1;
      }
    }),
      (u = Object.keys(r).filter((c) => r[c] >= 2)));
  }
  return (
    (s.v = u.length),
    (s.pct = a ? Math.min(1, u.length / a) : 0),
    (s.txt = u.length + " of " + a),
    s
  );
}
function ut(t, e, n) {
  let a = W(t, n),
    i = E(e[6]);
  if (e[5] === "manuale") {
    let l = e[8] || "Da fare",
      s = U().parseNum(e[7]);
    return {
      pct: l === "Fatto" ? 1 : s != null && i ? Math.min(1, s / i) : 0,
      txt:
        (e[7] ? "result " + e[7] : "not reported yet") +
        (e[9] ? " \u2013 " + e[9] : ""),
      done: l === "Fatto",
    };
  }
  let o = Je(t, e[5], a, i);
  return { pct: o.pct, txt: o.txt, done: o.pct >= 1 };
}
function Pt(t) {
  return t <= 3 ? [10, 90] : t <= 6 ? [30, 70] : [50, 50];
}
function pt(t, e) {
  let a = t.Obiettivi.filter((r) => String(r[1]) === String(e)).map((r) => ({
      r,
      e: ut(t, r, e),
      res: Bt.indexOf(r[5]) >= 0,
    })),
    i = (r) =>
      r.length ? r.reduce((c, g) => c + g.e.pct, 0) / r.length : null,
    o = i(a.filter((r) => r.res)),
    l = i(a.filter((r) => !r.res)),
    s = Pt(e),
    u = o == null || l == null ? null : (500 * (s[0] * o + s[1] * l)) / 100;
  return { ev: a, R: o, P: l, w: s, est: u };
}
function ft(t, e) {
  let n = t.Obiettivi.find(
    (a) => String(a[1]) === String(e) && a[5] === "sellout_usd",
  );
  return n ? E(n[6]) : null;
}
function mt(t, e) {
  let n = ft(t, e),
    a = ke(t);
  return n && a ? n / a : null;
}
async function Mt(t) {
  let e = t.findIndex((o) => /Target ordini mese/i.test(o[0] || ""));
  if (e < 0 || (t[e][1] && String(t[e][1]).trim())) return t;
  let n = await ge(),
    a = Ie(n),
    i = a >= 1 && a <= 6 ? ft(n, a) : null;
  return (
    i &&
      ((t = t.slice()),
      (t[e] = t[e].slice()),
      (t[e][1] = String(i)),
      (t[e][2] = "Dall'obiettivo contrattuale del mese " + a)),
    t
  );
}
function Ft(t) {
  let e = b("div");
  e.style.cssText =
    "height:8px;border-radius:4px;background:var(--line);overflow:hidden";
  let n = b("div");
  return (
    (n.style.cssText =
      "height:100%;width:" +
      Math.round(Math.max(0, Math.min(1, t)) * 100) +
      "%;background:" +
      (t >= 1 ? "var(--ok)" : "var(--accent)")),
    e.appendChild(n),
    e
  );
}
function Te(t, e) {
  let n = b("div", "tile");
  return (
    n.appendChild(b("b", null, t)),
    n.appendChild(b("small", null, e)),
    n
  );
}
function ne(t, e) {
  let n = b("div", "tablewrap"),
    a = b("table"),
    i = b("thead"),
    o = b("tr");
  (t.forEach((s) => o.appendChild(b("th", null, s))),
    i.appendChild(o),
    a.appendChild(i));
  let l = b("tbody");
  return (
    e.forEach((s) => {
      let u = b("tr");
      (s.forEach((r) => {
        let c = b("td", null, r);
        ((c.style.whiteSpace = "normal"), u.appendChild(c));
      }),
        l.appendChild(u));
    }),
    a.appendChild(l),
    n.appendChild(a),
    n
  );
}
var he = {
    Telefonata: "Call",
    Email: "Email",
    "Call di qualifica": "Qualification call",
    "Visita dealer": "Dealer visit",
    "Visita utilizzatore": "Customer visit",
    Sopralluogo: "Site survey",
    "Demo / prova": "Demo",
    Offerta: "Quote",
    Negoziazione: "Negotiation",
    "Onboarding dealer": "Dealer onboarding",
    "Fiera / evento": "Trade show",
    "Formazione / onboarding": "Training",
    "Riunione interna FJD": "FJD meeting",
    "Visita cliente": "Customer visit",
    Demo: "Demo",
    "Call / video": "Call / video",
    "Riunione FJD": "FJD meeting",
    "Formazione dealer": "Dealer training",
    "Assistenza in campo": "Field service",
  },
  Vt = {
    "Impegno ottenuto": "commitment obtained",
    "Impegno parziale": "partial commitment",
    "Nessun impegno": "no commitment",
  },
  Le = 0;
async function ht() {
  let t = ze("wkBox");
  if (!t) return;
  ((t.textContent = ""), t.appendChild(b("p", "hint", "Loading\u2026")));
  let e;
  try {
    e = await ge();
  } catch (d) {
    t.textContent = "Errore: " + (d.message || d);
    return;
  }
  t.textContent = "";
  let n = Ee(new Date());
  n.setDate(n.getDate() + 7 * Le);
  let a = new Date(n);
  a.setDate(a.getDate() + 7);
  let i = new Date(a);
  i.setDate(i.getDate() + 7);
  let o = ke(e),
    l = e.Opportunità.filter((d) => d[0]),
    s = b("div", "card"),
    u = b("div", "hrow");
  u.appendChild(
    b(
      "h2",
      null,
      "Weekly call \xB7 FJD Italia Sport & Landscape \xB7 week " +
        me(n) +
        "\u2013" +
        me(new Date(a - 864e5)),
    ),
  );
  let r = b("div", "actions");
  ([
    ["\u2039 Previous", -1],
    ["This week", 0],
    ["Next \u203A", 1],
  ].forEach(([d, y]) => {
    let L = b("button", "small ghost", d);
    ((L.type = "button"),
      L.addEventListener("click", () => {
        ((Le = y === 0 ? 0 : Le + y), ht());
      }),
      r.appendChild(L));
  }),
    u.appendChild(r),
    s.appendChild(u),
    s.appendChild(
      b(
        "p",
        "hint",
        "Paolo Capelli \xB7 Sales Engineer \xB7 data from the CRM master (Lark Base), " +
          new Date().toLocaleString("en-GB") +
          (o
            ? " \xB7 rate 1 \u20AC = " + o + " $"
            : " \xB7 EUR\u2192USD rate missing"),
      ),
    ),
    t.appendChild(s));
  let c = l.filter((d) => d[14] === "Vinta" && T(A(d[44]), n, a)),
    g = e.Attività.filter(
      (d) =>
        H(d) && T(A(d[1]), n, a) && !/Formazione|Riunione interna/.test(d[5]),
    ),
    m = (() => {
      let d = {};
      return (
        e.Attività.forEach((y) => {
          if (!H(y) || !y[2]) return;
          let L = A(y[1]);
          L != null && (!d[y[2]] || L < d[y[2]]) && (d[y[2]] = L);
        }),
        Object.keys(d).filter((y) => T(d[y], n, a) && !Ue(e, y))
      );
    })(),
    p = l.filter(
      (d) => T(A(d[18]), n, a) && d[14] !== "Lead" && d[14] !== "Persa",
    ),
    h = e.Demo.filter((d) => d[0] && d[13] === "Eseguita" && T(A(d[1]), n, a)),
    v = l.filter(dt),
    f = v.reduce((d, y) => d + E(y[16]), 0),
    D = v.reduce((d, y) => d + E(y[13]), 0),
    J = b("div", "card");
  J.appendChild(b("h2", null, "1. This week"));
  let G = b("div", "tiles");
  ([
    [N(c.reduce((d, y) => d + E(y[13]), 0)), "Orders won (" + c.length + ")"],
    [
      N(p.reduce((d, y) => d + E(y[13]), 0)),
      "New qualified pipeline (" + p.length + ")",
    ],
    [String(g.length), "Sales activities done"],
    [String(m.length), "New companies contacted"],
    [
      String(
        g.filter((d) => /Visita|Sopralluogo|Demo|Fiera|Onboarding/.test(d[5]))
          .length,
      ),
      "Visits, demos, events",
    ],
    [String(h.length), "Demos carried out"],
    [N(D), "Open pipeline (" + v.length + " opps)"],
    [N(f), "Weighted pipeline"],
  ].forEach(([d, y]) => G.appendChild(Te(d, y))),
    J.appendChild(G));
  let B = {};
  (g.forEach((d) => {
    let y = he[d[5]] || d[5];
    B[y] = (B[y] || 0) + 1;
  }),
    J.appendChild(
      b(
        "p",
        "meta",
        "Activity mix: " +
          (Object.keys(B)
            .map((d) => d + " " + B[d])
            .join(" \xB7 ") || "none"),
      ),
    ));
  let P = g.filter((d) =>
    /Visita|Sopralluogo|Demo|Fiera|Onboarding|Negoziazione|Offerta|Call di qualifica/.test(
      d[5],
    ),
  );
  (P.length &&
    J.appendChild(
      ne(
        ["Date", "Company", "Type", "Outcome", "Notes"],
        P.map((d) => [
          d[1],
          X(e, d[2]),
          he[d[5]] || d[5],
          Vt[d[8]] || d[8] || "",
          d[9] || "",
        ]),
      ),
    ),
    t.appendChild(J));
  {
    let d = (q) => e.azCol[q],
      y = d("Ruolo"),
      L = d("Priorit\xE0 proposta"),
      ee = d("Stato"),
      we = d("Mercato"),
      le = d("Prossima azione"),
      ce = d("Scadenza");
    if (y != null) {
      let q = {},
        k = {};
      e.Attività.forEach((C) => {
        if (!H(C) || !C[2]) return;
        let F = A(C[1]);
        (F != null && (!q[C[2]] || F > q[C[2]]) && (q[C[2]] = F),
          T(F, n, a) && (k[C[2]] = (k[C[2]] || 0) + 1));
      });
      let M = e.Aziende.filter((C) => C[0]),
        Ge = {
          "Da verificare": "to qualify",
          Verificato: "qualified",
          "Da contattare": "to contact",
          Contattato: "contacted",
          "Demo da pianificare": "demo to schedule",
          "Firmato / cliente": "signed",
          "In pausa": "on hold",
          Scartato: "dropped",
        },
        wt = M.filter((C) => C[y] === "Dealer chiave"),
        xe = b("div", "card");
      (xe.appendChild(b("h2", null, "Track 1 \xB7 Key dealers \u2192 orders")),
        xe.appendChild(
          ne(
            [
              "Dealer",
              "Status",
              "Last contact",
              "This week",
              "Open pipeline",
              "Next step",
            ],
            wt.map((C) => {
              let F = v.filter((Y) => Y[2] === C[0] || Y[9] === C[0]);
              return [
                C[2],
                Ge[C[ee]] || C[ee] || "",
                q[C[0]] ? ie(new Date(q[C[0]])) : "\u2013",
                String(k[C[0]] || 0),
                F.length
                  ? N(F.reduce((Y, Ne) => Y + E(Ne[13]), 0)) +
                    " (" +
                    F.length +
                    ")"
                  : "\u2013",
                [C[le], C[ce]].filter(Boolean).join(" \xB7 "),
              ];
            }),
          ),
        ),
        t.appendChild(xe));
      let be = b("div", "card");
      be.appendChild(
        b("h2", null, "Track 2 \xB7 End users and institutions \u2192 demand"),
      );
      let ve = b("div", "tiles"),
        bt = ["Da verificare", "Da contattare", ""];
      [
        ["End user golf", "Golf"],
        ["End user calcio", "Football"],
      ].forEach(([C, F]) => {
        let Y = M.filter((ye) => ye[y] === C && ye[L] === "A"),
          Ne = Y.filter((ye) => bt.indexOf(ye[ee] || "") < 0);
        ve.appendChild(
          Te(Ne.length + " / " + Y.length, F + " priority A engaged"),
        );
      });
      let vt = Object.keys(k).filter((C) => {
        let F = M.find((Y) => Y[0] === C);
        return F && /End user/.test(F[y]);
      }).length;
      (ve.appendChild(Te(String(vt), "End users touched this week")),
        ve.appendChild(
          Te(
            String(
              e.Demo.filter(
                (C) => C[0] && C[13] !== "Annullata" && C[13] !== "Eseguita",
              ).length,
            ),
            "Demos scheduled",
          ),
        ),
        be.appendChild(ve));
      let yt = M.filter((C) => C[y] === "Istituzione");
      (be.appendChild(
        ne(
          ["Institution", "Market", "Status", "Last contact", "Next step"],
          yt.map((C) => [
            C[2],
            C[we] === "Calcio" ? "Football" : C[we] || "",
            Ge[C[ee]] || C[ee] || "",
            q[C[0]] ? ie(new Date(q[C[0]])) : "\u2013",
            [C[le], C[ce]].filter(Boolean).join(" \xB7 "),
          ]),
        ),
      ),
        t.appendChild(be));
    }
  }
  let x = Ie(e),
    _ = b("div", "card");
  if (
    (_.appendChild(
      b(
        "h2",
        null,
        "2. Month " +
          (x >= 1 && x <= 6 ? x + " of 6" : "") +
          " \xB7 targets from the collaboration agreement",
      ),
    ),
    x >= 1 && x <= 6)
  ) {
    let d = W(e, x),
      y = mt(e, x),
      L = l
        .filter((k) => k[14] === "Vinta" && T(A(k[44]), d.a, d.b))
        .reduce((k, M) => k + E(M[13]), 0),
      ee =
        L +
        v
          .filter((k) => {
            let M = A(k[17]);
            return M != null && M < d.b.getTime();
          })
          .reduce((k, M) => k + E(M[16]), 0);
    _.appendChild(
      b(
        "p",
        "meta",
        "Month " +
          x +
          ": " +
          ie(d.a) +
          " \u2013 " +
          ie(new Date(d.b - 864e5)) +
          (y
            ? " \xB7 sales target " +
              N(y) +
              " \xB7 achieved " +
              N(L) +
              " \xB7 forecast " +
              N(ee)
            : " \xB7 no sales target this month (onboarding)"),
      ),
    );
    let we = new Date(ae(e)),
      le = W(e, 6),
      ce = l
        .filter((k) => k[14] === "Vinta" && T(A(k[44]), we, le.b))
        .reduce((k, M) => k + E(M[13]), 0);
    (_.appendChild(
      b(
        "div",
        null,
        "Key deliverable: " +
          N(ce) +
          " of \u20AC200.000 sales orders within 6 months (by " +
          ie(new Date(le.b - 864e5)) +
          ")",
      ),
    ),
      _.appendChild(Ft(ce / 2e5)));
    let q = pt(e, x);
    _.appendChild(
      ne(
        ["Objective", "Status", "Progress"],
        q.ev.map((k) => [
          k.r[4],
          k.e.done ? "\u2713 achieved" : "in progress",
          k.e.txt,
        ]),
      ),
    );
  } else
    _.appendChild(
      b(
        "p",
        "hint",
        "Inizio collaborazione mancante o fuori dai 6 mesi: controlla Parametri.",
      ),
    );
  t.appendChild(_);
  let Z = [
      "Negoziazione",
      "Offerta",
      "Demo",
      "Sopralluogo",
      "Qualificata",
      "Lead",
    ],
    w = b("div", "card");
  w.appendChild(b("h2", null, "3. Orders under negotiation and pipeline"));
  let z = v
    .slice()
    .sort((d, y) => Z.indexOf(d[14]) - Z.indexOf(y[14]) || E(y[13]) - E(d[13]));
  (w.appendChild(
    z.length
      ? ne(
          [
            "Customer",
            "Product",
            "Value",
            "Stage",
            "Prob.",
            "Expected close",
            "Next step",
          ],
          z.map((d) => [
            X(e, d[2]) +
              (d[8] === "Dealer" && d[9] ? " (via " + X(e, d[9]) + ")" : ""),
            (d[11] || d[1]) + (d[12] ? " \xD7" + d[12] : ""),
            E(d[13]) ? N(E(d[13])) : "TBD",
            d[14],
            d[15],
            d[17] || "TBD",
            (d[23] || "") + (d[24] ? " (" + d[24] + ")" : ""),
          ]),
        )
      : b("p", "hint", "No open opportunities."),
  ),
    t.appendChild(w));
  let O = [];
  (e.Appuntamenti.forEach((d) => {
    let y = A(d[1]);
    d[0] &&
      T(y, a, i) &&
      d[7] !== "Annullato" &&
      d[7] !== "Rinviato" &&
      O.push([y, X(e, d[4]), he[d[6]] || d[6], d[15] || ""]);
  }),
    e.Demo.forEach((d) => {
      let y = A(d[1]);
      d[0] &&
        T(y, a, i) &&
        d[13] !== "Annullata" &&
        O.push([y, X(e, d[2]), "Demo " + (d[6] || ""), d[10] || ""]);
    }),
    e.Attività.forEach((d) => {
      let y = A(d[1]);
      d[0] &&
        d[13] === "No" &&
        T(y, a, i) &&
        O.push([y, X(e, d[2]), he[d[5]] || d[5], d[6] || ""]);
    }),
    O.sort((d, y) => d[0] - y[0]));
  let $ = b("div", "card");
  ($.appendChild(
    b(
      "h2",
      null,
      "4. Next week plan (" + me(a) + "\u2013" + me(new Date(i - 864e5)) + ")",
    ),
  ),
    $.appendChild(
      O.length
        ? ne(
            ["Date", "Company", "Action", "Goal"],
            O.map((d) => [
              new Date(d[0]).toLocaleDateString("en-GB", {
                weekday: "short",
                day: "2-digit",
                month: "2-digit",
              }),
              d[1],
              d[2],
              d[3],
            ]),
          )
        : b("p", "hint", "Nothing scheduled yet."),
    ));
  let qe = (e["Richieste demo"] || []).filter(
    (d) => d[0] && d[8] !== "Chiusa" && d[8] !== "Archiviata",
  );
  (qe.length &&
    $.appendChild(
      b(
        "p",
        "meta",
        "Demo requests waiting: " +
          qe.map((d) => X(e, d[2]) + " (" + (d[6] || "") + ")").join(" \xB7 "),
      ),
    ),
    t.appendChild($));
  let Ke = e["Temi Kea"].filter((d) => d[2] && d[5] !== "Chiuso"),
    Re = b("div", "card");
  (Re.appendChild(
    b("h2", null, "5. Topics, issues and support needed from FJD"),
  ),
    Re.appendChild(
      Ke.length
        ? ne(
            ["Area", "Topic", "Context", "Priority"],
            Ke.map((d) => [d[1], d[2], d[3] || "", d[4] || ""]),
          )
        : b("p", "hint", "No open topics."),
    ),
    t.appendChild(Re));
}
async function _t(t) {
  let e = await ge(),
    n = W(e, t),
    a = ke(e),
    i = e.Opportunità.filter((f) => f[0]),
    o = pt(e, t),
    l = [];
  (l.push(
    "FJD Italia \u2013 Paolo Capelli \xB7 Monthly report \xB7 Month " +
      t +
      " (" +
      ie(n.a) +
      " \u2013 " +
      ie(new Date(n.b - 864e5)) +
      ")",
  ),
    l.push(""),
    l.push("RESULTS"));
  let s = i.filter((f) => f[14] === "Vinta" && T(A(f[44]), n.a, n.b)),
    u = mt(e, t);
  l.push(
    "\u2022 Orders won: " +
      N(s.reduce((f, D) => f + E(D[13]), 0)) +
      (u ? " vs target " + N(u) : "") +
      (s.length
        ? " \u2013 " +
          s.map((f) => X(e, f[2]) + " " + (f[11] || f[1])).join("; ")
        : ""),
  );
  let r = new Date(ae(e)),
    c = W(e, 6),
    g = i
      .filter((f) => f[14] === "Vinta" && T(A(f[44]), r, c.b))
      .reduce((f, D) => f + E(D[13]), 0);
  l.push(
    "\u2022 Key deliverable: " + N(g) + " of \u20AC200.000 within 6 months",
  );
  let m = i.filter(dt);
  (l.push(
    "\u2022 Open pipeline: " +
      m.length +
      " opportunities, " +
      N(m.reduce((f, D) => f + E(D[13]), 0)) +
      " (weighted " +
      N(m.reduce((f, D) => f + E(D[16]), 0)) +
      ")",
  ),
    o.ev
      .filter((f) => f.res)
      .forEach((f) =>
        l.push(
          "\u2022 " +
            f.r[4] +
            " \u2192 " +
            (f.e.done ? "ACHIEVED" : "in progress") +
            " \u2013 " +
            f.e.txt,
        ),
      ),
    l.push(""),
    l.push("PROCESS AND EXECUTION"));
  let p = e.Attività.filter((f) => H(f) && T(A(f[1]), n.a, n.b)),
    h = {};
  (p.forEach((f) => {
    let D = he[f[5]] || f[5];
    h[D] = (h[D] || 0) + 1;
  }),
    l.push(
      "\u2022 Activities logged: " +
        p.length +
        (Object.keys(h).length
          ? " (" +
            Object.keys(h)
              .map((f) => f + " " + h[f])
              .join(", ") +
            ")"
          : ""),
    ),
    o.ev
      .filter((f) => !f.res)
      .forEach((f) =>
        l.push(
          "\u2022 " +
            f.r[4] +
            " \u2192 " +
            (f.e.done ? "ACHIEVED" : "in progress") +
            " \u2013 " +
            f.e.txt,
        ),
      ),
    t < 6 &&
      (l.push(""),
      l.push("NEXT MONTH FOCUS (month " + (t + 1) + ")"),
      e.Obiettivi.filter((f) => String(f[1]) === String(t + 1)).forEach((f) =>
        l.push("\u2022 " + f[4]),
      )));
  let v = e["Temi Kea"].filter(
    (f) =>
      f[2] &&
      f[5] !== "Chiuso" &&
      (f[1] === "Supporto FJD" || f[1] === "Criticit\xE0"),
  );
  return (
    l.push(""),
    l.push("SUPPORT NEEDED"),
    l.push(
      v.length
        ? v.map((f) => "\u2022 " + f[2] + (f[3] ? ": " + f[3] : "")).join(`
`)
        : "None",
    ),
    {
      text: l.join(`
`),
      ms: o,
    }
  );
}
function Lt() {
  let t = ze("v-report");
  if (!t || ze("mrCard")) return;
  let e = b("div", "card");
  e.id = "mrCard";
  let n = b("details", "rdbox"),
    a = b("summary");
  ((a.textContent = "Report mensile (obiettivi contrattuali e variabile)"),
    n.appendChild(a));
  let i = b("div");
  ((i.style.cssText = "display:grid;gap:10px;margin-top:10px"),
    i.appendChild(
      b(
        "p",
        "hint",
        "Riepilogo del mese di collaborazione sugli obiettivi della proposta FJD: risultati (vendite, nuovi clienti, partner) e processo (contatti, attivit\xE0, obiettivi tecnici). In inglese, pronto da inviare. Sotto, solo per te, la stima del variabile con i pesi del mese.",
      ),
    ));
  let o = b("select");
  for (let p = 1; p <= 6; p++) {
    let h = b("option", null, "Mese " + p);
    ((h.value = p), o.appendChild(h));
  }
  let l = b("label", null, "Mese di collaborazione");
  (l.appendChild(o), i.appendChild(l));
  let s = b("textarea");
  ((s.rows = 18), s.setAttribute("data-noi18n", ""), i.appendChild(s));
  let u = b("div", "msg");
  i.appendChild(u);
  let r = b("div", "actions"),
    c = b("button", "small", "Aggiorna dai dati");
  c.type = "button";
  let g = b("button", "small ghost", "Copia");
  ((g.type = "button"), r.appendChild(c), r.appendChild(g), i.appendChild(r));
  let m = async () => {
    ((c.disabled = !0), (u.textContent = "Calcolo\u2026"));
    try {
      let { text: p, ms: h } = await _t(+o.value);
      s.value = p;
      let v = (f) => (f == null ? "\u2013" : Math.round(f * 100) + "%");
      u.textContent =
        "Solo per te \xB7 stima variabile del mese " +
        o.value +
        ": risultati " +
        v(h.R) +
        ", processo " +
        v(h.P) +
        ", pesi " +
        h.w[0] +
        "/" +
        h.w[1] +
        " \u2192 " +
        (h.est == null
          ? "\u2013"
          : "circa " + Math.round(h.est) + " \u20AC su 500 \u20AC") +
        ". Pesi e formula da confermare con FJD; la valutazione reale \xE8 di FJD.";
    } catch (p) {
      u.textContent = "Errore: " + (p.message || p);
    }
    c.disabled = !1;
  };
  (c.addEventListener("click", m),
    o.addEventListener("change", m),
    g.addEventListener("click", async () => {
      try {
        (await navigator.clipboard.writeText(s.value),
          (g.textContent = "Copiato"));
      } catch {
        (s.select(), document.execCommand("copy"), (g.textContent = "Copiato"));
      }
      setTimeout(() => (g.textContent = "Copia"), 2e3);
    }),
    n.addEventListener("toggle", async () => {
      if (n.open && !s.value) {
        try {
          let p = await ge(),
            h = Ie(p);
          h >= 1 && h <= 6 && (o.value = h);
        } catch {}
        m();
      }
    }),
    n.appendChild(i),
    e.appendChild(n),
    t.insertBefore(e, t.children[1] || null));
}
var je = !1,
  rt = 0;
async function st(t, e) {
  let n = await t.getFieldMetaList(),
    a = {};
  for (let [i, o] of e) {
    let l = n.find((s) => s.name === i);
    (l ||
      ((l = { id: await t.addField({ name: i, type: o }), name: i, type: o }),
      (n = await t.getFieldMetaList())),
      (a[i] = l.id));
  }
  return a;
}
var lt = (t) => [{ type: "text", text: String(t) }];
function jt(t) {
  let e = t.azCol,
    n = e.Ruolo,
    a = e.Stato;
  return n == null || a == null
    ? null
    : t.Aziende.filter(
        (i) =>
          i[0] && /ealer/i.test(i[n] || "") && i[a] === "Firmato / cliente",
      ).length;
}
async function ct(t) {
  if (!(je || BW > 0 || (!t && Date.now() - rt < 18e5))) {
    je = !0;
    try {
      let { bitable: e, FieldType: n, loadTable: a, tableList: i } = U(),
        o = await ge(),
        l = Ie(o),
        s = await a("Obiettivi", !0);
      if (s) {
        let r = await st(s.table, [
            ["Progresso %", n.Number],
            ["Avanzamento", n.Text],
            ["Mese corrente", n.Checkbox],
            ["Vinto \u20AC", n.Number],
            ["Vinto + ponderato \u20AC", n.Number],
          ]),
          c = new Date(ae(o)),
          g = W(o, 6).b,
          m = o.Opportunità || [],
          p = m
            .filter((f) => f[0] && f[14] === "Vinta" && T(A(f[44]), c, g))
            .reduce((f, D) => f + E(D[13]), 0),
          h = m
            .filter((f) => f[0] && f[14] !== "Vinta" && f[14] !== "Persa")
            .reduce((f, D) => f + E(D[16]), 0),
          v = [];
        s.rows.forEach((f, D) => {
          if (!f[0]) return;
          let J = String(f[1]) === String(l),
            G = { [r["Mese corrente"]]: J },
            B = null;
          if (f[5] === "vendite_cum") {
            let P = { a: new Date(ae(o)), b: W(o, 6).b },
              x = Je(o, "vendite_cum", P, E(f[6]) || 2e5);
            ((B = {
              pct: x.pct,
              txt:
                x.txt +
                " \xB7 won \u20AC" +
                Math.round(p).toLocaleString("it-IT") +
                " + weighted pipeline \u20AC" +
                Math.round(h).toLocaleString("it-IT"),
            }),
              (G[r["Vinto \u20AC"]] = Math.round(p)),
              (G[r["Vinto + ponderato \u20AC"]] = Math.round(p + h)));
          } else if (J && f[5] === "contatti_sett") {
            let P = E(f[6]) || 5,
              x = Ee(new Date()),
              _ = new Date(x.getTime() + 7 * 864e5),
              Z = {};
            o.Attività.forEach((O) => {
              H(O) &&
                O[2] &&
                !/Formazione|Riunione interna/.test(O[5]) &&
                T(A(O[1]), x, _) &&
                (Z[O[2]] = 1);
            });
            let w = Object.keys(Z).length,
              z = Je(o, "contatti_sett", W(o, l), P);
            B = {
              pct: Math.min(1, w / P),
              txt:
                "questa settimana " +
                w +
                "/" +
                P +
                " \xB7 settimane a target " +
                z.txt
                  .replace(" weeks", "")
                  .replace(/\(avg.*$/, "")
                  .trim(),
            };
          } else if (J) {
            let P = ut(o, f, l);
            B = {
              pct: P.pct,
              txt: P.txt
                .replace(" of ", " su ")
                .replace("not reported yet", "da aggiornare"),
            };
          }
          (B &&
            ((G[r["Progresso %"]] = Math.round(B.pct * 100)),
            (G[r.Avanzamento] = lt(B.txt))),
            v.push({ recordId: s.recIds[D], fields: G }));
        });
        for (let f = 0; f < v.length; f += 100)
          await s.table.setRecords(v.slice(f, f + 100));
      }
      let u = jt(o);
      if (u != null) {
        let r = await i();
        r["Storico settimanale"] ||
          (await e.base.addTable({
            name: "Storico settimanale",
            fields: [{ name: "Settimana", type: n.Text }],
          }),
          U().resetTables && U().resetTables(),
          (r = await i()));
        let c = await a("Storico settimanale", !0),
          g = await st(c.table, [
            ["Inizio settimana", n.DateTime],
            ["Dealer firmati", n.Number],
          ]),
          m = Ee(new Date()),
          p = m.getFullYear() + "-W" + me(m),
          h = c.rows.findIndex((f) => f[0] === p),
          v = {
            [c.fields[0].id]: lt(p),
            [g["Inizio settimana"]]: m.getTime(),
            [g["Dealer firmati"]]: u,
          };
        h >= 0
          ? await c.table.setRecord(c.recIds[h], { fields: v })
          : await c.table.addRecord({ fields: v });
      }
      rt = Date.now();
    } catch (e) {
      (console.warn("cruscotto non aggiornato", e),
        (U().DIAG || []).push([
          new Date().toLocaleTimeString(),
          "cruscotto",
          "ERRORE",
          (e && (e.message || e.code)) || String(e),
        ]));
    } finally {
      je = !1;
    }
  }
}
function gt() {
  U().HOOKS.Parametri = Mt;
  let t = ze("nav");
  if (t && !t.querySelector('a[href="#weekly"]')) {
    let o = b("a", null, "Weekly call");
    ((o.href = "#weekly"), t.insertBefore(o, t.children[1] || null));
  }
  let e = document.querySelector("main"),
    n = b("section", "view");
  n.id = "v-weekly";
  let a = b("div");
  ((a.id = "wkBox"),
    (a.style.cssText = "display:grid;gap:18px"),
    n.appendChild(a),
    e.appendChild(n));
  let i = () => {
    location.hash === "#weekly"
      ? (document
          .querySelectorAll("section.view")
          .forEach((l) => l.classList.toggle("on", l.id === "v-weekly")),
        t &&
          Array.prototype.forEach.call(t.children, (l) => {
            l.getAttribute("href") === "#weekly"
              ? l.setAttribute("aria-current", "page")
              : l.removeAttribute("aria-current");
          }),
        ht())
      : n.classList.remove("on");
  };
  (window.addEventListener("hashchange", () => setTimeout(i, 0)),
    setTimeout(i, 0),
    Lt(),
    setTimeout(() => ct(!0), 8e3),
    setInterval(() => ct(!1), 18e5));
}
try {
  await readLive();
} catch (t) {
  console.error("modalit\xE0 non letta, resto in prova", t);
}
{
  let t = document.createElement("div");
  t.id = "v2bar";
  t.setAttribute("data-noi18n", "");
  t.style.cssText =
    "padding:7px 14px;font:600 13px/1.4 inherit;text-align:center;background:" +
    (LIVE ? "#143225;color:#fff" : "#FFAD00;color:#111");
  let e = () => {
    let n = Object.values(SIM).reduce((a, m) => a + m.size, 0),
      src = (R.Attivit\u00E0 && R.Attivit\u00E0.v2) ? "dati da Interazioni" : "dati dalle tabelle attuali";
    t.textContent = LIVE
      ? "App v2 attiva \xB7 salva in Interazioni"
      : "App v2 \xB7 MODALIT\xC0 PROVA: nulla viene salvato nella Base \xB7 " + src +
        (n ? " \xB7 righe modificate solo qui: " + n : "");
  };
  e();
  window.addEventListener("fjd-prova", e);
  setTimeout(e, 6e3);
  document.body.insertBefore(t, document.body.firstChild);
}
try {
  ot();
} catch (t) {
  console.error(t);
}
try {
  gt();
} catch (t) {
  console.error(t);
}
window.__bridgeResolve && window.__bridgeResolve(window.__fjdBase);
