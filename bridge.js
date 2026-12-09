// Caricatore: prepara l'aggancio per l'app e carica i moduli che parlano con la Base.
window.__bridgeReady = new Promise(function (r) { window.__bridgeResolve = r; });
window.claude = { use: function (k) { return window.__bridgeReady.then(function (b) { return k === "mcp" ? b.mcp : null; }); } };
import("./app.js?v=" + Date.now().toString(36).slice(0, 5)).catch(function (e) { console.error(e); var m = document.getElementById("pageMsg"); if (m) m.textContent = "Modulo Base non caricato: " + e.message; });
