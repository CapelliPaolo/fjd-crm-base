// Caricatore: prepara l'aggancio per l'app e carica i moduli che parlano con la Base.
window.__bridgeReady = new Promise(function (r) { window.__bridgeResolve = r; });
window.claude = { use: function (k) { return window.__bridgeReady.then(function (b) { return k === "mcp" ? b.mcp : null; }); } };
var __v = Date.now().toString(36).slice(0, 5);
import("./app.js?v=" + __v).then(function () { return import("./riclass.js?v=" + __v); }).then(function (m) { m.mountRiclass(); return import("./export.js?v=" + __v); }).then(function (m) { m.mountExport(); return import("./demo-campo.js?v=" + __v); }).then(function (m) { m.mountDemoCampo(); return import("./demo-card.js?v=" + __v); }).then(function (m) { m.mountDemoCard(); return import("./primi-contatti.js?v=" + __v); }).then(function (m) { m.mountPrimiContatti(); }).catch(function (e) { console.error(e); var m = document.getElementById("pageMsg"); if (m) m.textContent = "Modulo Base non caricato: " + e.message; });
