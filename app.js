import { firebaseConfig, appCheckSiteKey } from "./config.js?v=31";

const V = "13.4.0";
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const QUICK = ["Milch", "Brot", "Eier", "Butter", "Käse", "Äpfel", "Bananen", "Tomaten", "Kaffee", "Joghurt", "Teigwaren", "WC-Papier"];
// Kategorien in der Reihenfolge, wie man meist durch den Laden geht
const CATS = [
  ["obst", "Obst & Gemüse", "apfel äpfel banane birne orange mandarin zitrone limette traube beere erdbeer himbeer heidelbeer kiwi mango ananas melone pfirsich aprikose zwetschg pflaume kirsche avocado tomate gurke salat rüebli karotte kartoffel zwiebel knoblauch lauch peperoni paprika zucchetti zucchini aubergine broccoli brokkoli blumenkohl kohl spinat pilz champignon fenchel sellerie radiesch kürbis mais ingwer kräuter petersilie basilikum schnittlauch rucola nüsslisalat obst gemüse"],
  ["brot", "Brot & Backwaren", "brot zopf gipfeli croissant brötchen weggli bürli toast baguette knäcke zwieback kuchen wähe"],
  ["milch", "Milch, Käse & Eier", "milch joghurt jogurt quark rahm sahne butter käse mozzarella parmesan gruyère emmentaler raclette mascarpone frischkäse hüttenkäse ei eier kefir margarine"],
  ["fleisch", "Fleisch & Fisch", "fleisch poulet huhn hähnchen rind schwein kalb lamm hack gehacktes wurst cervelat salami schinken speck aufschnitt fisch lachs thon thunfisch crevetten garnelen geschnetzeltes plätzli steak bratwurst tofu"],
  ["vorrat", "Vorrat & Gewürze", "teigwaren pasta spaghetti nudeln penne reis risotto couscous mehl zucker salz pfeffer öl essig gewürz bouillon brühe konserve tomatensauce passata senf ketchup mayonnaise honig konfitüre marmelade müesli müsli cornflakes haferflocken linsen bohnen kichererbsen kaffee tee kakao backpulver hefe nüsse mandeln"],
  ["tk", "Tiefkühl", "tiefkühl tk glace eis pizza pommes frites spinat tiefgefroren"],
  ["getraenke", "Getränke", "wasser mineral sprudel saft orangensaft apfelsaft cola fanta sprite eistee limonade bier wein prosecco champagner red bull energy sirup getränk"],
  ["suess", "Süsses & Snacks", "schokolade schoggi chips snack guetzli kekse biscuit bonbon gummibär riegel popcorn nuss cracker apéro"],
  ["haushalt", "Haushalt & Drogerie", "wc-papier toilettenpapier klopapier haushaltpapier küchenpapier taschentücher abwasch spülmittel tabs geschirr waschmittel weichspüler putzmittel reiniger schwamm abfallsack kehrichtsack müllbeutel alufolie frischhaltefolie backpapier batterie zahnpasta zahnbürste shampoo duschgel seife deo windeln binden tampons rasier creme sonnencreme medikament"],
  ["sonst", "Sonstiges", ""],
];
const CAT_IDS = CATS.map(c => c[0]);
// Kleine gezeichnete Symbole für die Regale
const ICON = {
  obst: '<circle cx="12" cy="14" r="7" fill="#e0402c"/><path d="M12 7c0-2 1-3 3-4" stroke="#7a4a22" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M12 7c2-2 5-2 6 0-2 2-4 2-6 0z" fill="#4caf50"/>',
  brot: '<path d="M3 13c0-4 4-6 9-6s9 2 9 6v4H3z" fill="#e2a24a"/><path d="M8 10l1 3M12 9.5v3.5M16 10l-1 3" stroke="#a96a22" stroke-width="1.6" stroke-linecap="round"/>',
  milch: '<path d="M9 3h6v3l2 3v12H7V9l2-3z" fill="#fff" stroke="#3a6fd8" stroke-width="1.6"/><rect x="7" y="12" width="10" height="5" fill="#3a6fd8"/>',
  fleisch: '<path d="M4 12c0-4 4-7 9-7 4 0 7 3 7 6 0 5-5 8-10 8-4 0-6-3-6-7z" fill="#e86b6b"/><circle cx="14" cy="11" r="2.5" fill="#fff"/>',
  vorrat: '<rect x="6" y="5" width="12" height="3" rx="1" fill="#7a4a22"/><path d="M6 8h12v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="#f2c94c"/><rect x="8" y="12" width="8" height="4" rx="1" fill="#fff"/>',
  tk: '<path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9" stroke="#3aa0d8" stroke-width="2" stroke-linecap="round"/>',
  getraenke: '<path d="M10 3h4v4l2 3v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10l2-3z" fill="#4caf50"/><rect x="8" y="12" width="8" height="4" fill="#fff"/>',
  suess: '<rect x="7" y="8" width="10" height="8" rx="2" fill="#a0522d"/><path d="M7 12H3l2-2-2-2h4M17 12h4l-2 2 2 2h-4" fill="#e0402c"/>',
  haushalt: '<rect x="8" y="9" width="8" height="12" rx="2" fill="#5bb0e6"/><path d="M10 9V6h4v3M14 6h3v2" stroke="#2b1d14" stroke-width="1.6" fill="none"/>',
  sonst: '<circle cx="6" cy="12" r="2" fill="#7a6656"/><circle cx="12" cy="12" r="2" fill="#7a6656"/><circle cx="18" cy="12" r="2" fill="#7a6656"/>',
};
const catIcon = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id] || ICON.sonst}</svg>`;
const catName = id => (CATS.find(c => c[0] === id) || CATS[CATS.length - 1])[1];
function catOf(name) {
  // Der längste passende Begriff gewinnt (z.B. «Zahnpasta» vor «Pasta»); kurze Wörter nur als ganzes Wort
  const n = " " + name.toLowerCase().replace(/[^a-zäöüéèàç0-9-]+/g, " ") + " ";
  let best = "", len = 0;
  for (const [id, , words] of CATS) for (const w of words.split(" ")) {
    if (!w || w.length <= len) continue;
    if (w.length <= 3 ? n.includes(" " + w + " ") : n.includes(w)) { best = id; len = w.length; }
  }
  return best;
}
const keyOf = n => n.toLowerCase().trim().replace(/[^a-z0-9äöüéèàç]+/g, "_").slice(0, 60);
const chf = v => "CHF " + (Math.round(v * 100) / 100).toFixed(2);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const APP_URL = location.origin + location.pathname.replace(/index\.html$/, "");

function show(view) {
  for (const v of ["vLoad", "vSetup", "vLogin", "vList"]) $(v).hidden = v !== view;
  const inList = view === "vList";
  $("f").hidden = !inList; $("chips").hidden = !inList; $("famBtn").hidden = !inList;
}

// Testdatum (nur dieses Gerät, nur Bild oben): localStorage ez-testdate = JJJJ-MM-TT
const heroNow = () => { const t = localStorage.getItem("ez-testdate"); if (t && /^\d{4}-\d{2}-\d{2}$/.test(t)) { const [y, m, d] = t.split("-").map(Number); return new Date(y, m - 1, d, 12); } return new Date(); };
{
  const t = localStorage.getItem("ez-testdate");
  if (t) { const [y, m, d] = t.split("-"); $("tdTxt").textContent = `Aktiv: Testdatum ${+d}.${+m}.${y}`; $("tdTxt").hidden = false; $("tdDate").value = t; $("tdBox").open = true; }
  $("tdAuto").addEventListener("click", () => { localStorage.removeItem("ez-testdate"); location.reload(); });
  $("tdSet").addEventListener("click", () => { const v = $("tdDate").value; if (!v) return; localStorage.setItem("ez-testdate", v); location.reload(); });
}
// Jahreszeit: Dekoration ums Familienbild, wechselt automatisch mit dem Datum.
// Liegt ein eigenes Bild logo-winter.jpg / logo-fruehling.jpg / logo-sommer.jpg / logo-herbst.jpg im Ordner, wird es genommen.
{
  const m = heroNow().getMonth() + 1;
  const pick = new URLSearchParams(location.search).get("jahreszeit");
  const season = ["winter", "fruehling", "sommer", "herbst"].includes(pick) ? pick : m <= 2 || m === 12 ? "winter" : m <= 5 ? "fruehling" : m <= 8 ? "sommer" : "herbst";
  document.body.dataset.season = season;
  const img = $("logo"), base = img.getAttribute("src"), v = base.split("?")[1] || "";
  const own = new Image();
  own.onload = () => { if (!document.body.dataset.festimg) { window.ezHeroSrc = own.src; if (!document.body.dataset.bdimg) img.src = own.src; } };
  own.src = `logo-${season}.jpg?${v}`;
}
// Festtage: An Festen wechselt das ganze Bild oben
{
  const now = heroNow(), y = now.getFullYear(), md = (now.getMonth() + 1) * 100 + now.getDate();
  const easterOf = Y => { const a = Y % 19, b = Math.floor(Y / 100), c = Y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(Y, mo - 1, da); };
  const motherOf = Y => { const d = new Date(Y, 4, 1); return new Date(Y, 4, 1 + ((7 - d.getDay()) % 7) + 7); };
  const today = new Date(y, now.getMonth(), now.getDate());
  const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  // Jedes Fest erscheint 20 Tage vorher. Dezember fest: ab 1.12. Samichlaus, ab 7.12. Weihnachten, ab 26.12. Silvester
  const list = [];
  for (const Y of [y - 1, y, y + 1]) {
    list.push(["samichlaus", new Date(Y, 11, 6), 0, 5], ["weihnachten", new Date(Y, 11, 25), 0, 18], ["neujahr", new Date(Y + 1, 0, 1), 1, 6],
      ["valentin", new Date(Y, 1, 14), 0], ["ostern", easterOf(Y), 1], ["muttertag", motherOf(Y), 0], ["halloween", new Date(Y, 9, 31), 0]);
  }
  const hit = list.filter(([, d, after, before = 20]) => today >= addD(d, -before) && today <= addD(d, after)).sort((a, b) => a[1] - b[1])[0];
  const pick = new URLSearchParams(location.search).get("fest");
  const fest = pick || (hit ? hit[0] : "");
  // An Festtagen wechselt das ganze Bild: logo-fest-<name>.jpg (z.B. logo-fest-weihnachten.jpg).
  // Fehlt das Bild, bleibt das Jahreszeiten-Bild.
  if (fest) {
    const img = $("logo"), v = (img.getAttribute("src").split("?")[1] || "");
    const fi = new Image();
    fi.onload = () => { document.body.dataset.festimg = fest; window.ezHeroSrc = fi.src; if (!document.body.dataset.bdimg) img.src = fi.src; };
    fi.src = `logo-fest-${fest}.jpg?${v}`;
    document.body.dataset.fest = fest;
  }
}
// Bewegung über dem Bild: je nach Fest oder Jahreszeit
{
  const season = document.body.dataset.season, fest = document.body.dataset.fest || "";
  const HEART = c => `<path d="M12 21C5 16 2 12.5 2 8.5 2 5.4 4.4 3 7.3 3c1.9 0 3.6 1 4.7 2.6C13.1 4 14.8 3 16.7 3 19.6 3 22 5.4 22 8.5c0 4-3 7.5-10 12.5z" fill="${c}" stroke="#7a0f2a" stroke-width="1.2"/>`;
  const FX = {
    winter: ["fall", 10, () => '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9 3.5l3 2 3-2M9 20.5l3-2 3 2" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/>'],
    fruehling: ["fall", 10, () => '<g fill="#ffc1d9" stroke="#c2577f" stroke-width="1"><circle cx="12" cy="6" r="4.5"/><circle cx="17.7" cy="10.2" r="4.5"/><circle cx="15.5" cy="17" r="4.5"/><circle cx="8.5" cy="17" r="4.5"/><circle cx="6.3" cy="10.2" r="4.5"/></g><circle cx="12" cy="12" r="2.6" fill="#ffd54a"/>'],
    herbst: ["fall", 10, () => `<path d="M12 2l2 5 4-2-1 5 5 1-4 4 2 4-5-1-1 5-2-4-2 4-1-5-5 1 2-4-4-4 5-1-1-5 4 2z" fill="${["#e8742c", "#d8452a", "#f2b233"][Math.floor(Math.random() * 3)]}" stroke="#7a3410" stroke-width="1"/>`],
    sommer: ["fly", 4, () => { const c = ["#ff7aa2", "#ffd23f", "#7ad0ff", "#b388ff"][Math.floor(Math.random() * 4)]; return `<g class="wing"><ellipse cx="7" cy="9" rx="6" ry="7" fill="${c}" stroke="#2a1a10" stroke-width="1.2"/><ellipse cx="17" cy="9" rx="6" ry="7" fill="${c}" stroke="#2a1a10" stroke-width="1.2"/><ellipse cx="8" cy="17" rx="4" ry="4.5" fill="${c}" stroke="#2a1a10" stroke-width="1.2"/><ellipse cx="16" cy="17" rx="4" ry="4.5" fill="${c}" stroke="#2a1a10" stroke-width="1.2"/></g><path d="M12 5v15" stroke="#2a1a10" stroke-width="2.2" stroke-linecap="round"/>`; }],
    halloween: ["fly", 5, () => '<path d="M12 9c-1.2-2-2-2.6-2-2.6l.6 2C8 7 5 6.5 1 8c2.5 1 3.5 3 3.2 5 1.5-1.4 3.4-1.4 4.6.4.8-1 1.8-1.4 3.2-1.4s2.4.4 3.2 1.4c1.2-1.8 3.1-1.8 4.6-.4-.3-2 .7-4 3.2-5-4-1.5-7-1-9.6 1.4l.6-2S13.2 7 12 9z" fill="#1b1022" stroke="#000" stroke-width=".8"/><circle cx="11" cy="10.5" r=".6" fill="#ffd23f"/><circle cx="13" cy="10.5" r=".6" fill="#ffd23f"/>'],
    valentin: ["rise", 9, () => HEART(["#e8243c", "#ff6b8b", "#ff9db4"][Math.floor(Math.random() * 3)])],
    muttertag: ["rise", 9, () => HEART(["#ff6b8b", "#ff9db4", "#ffc1d9"][Math.floor(Math.random() * 3)])],
    ostern: ["fall", 9, () => { const c = ["#ff6b8b", "#ffd23f", "#7ad0ff", "#8be36a", "#b388ff"][Math.floor(Math.random() * 5)]; return `<ellipse cx="12" cy="13" rx="7.5" ry="9.5" fill="${c}" stroke="#3a2a20" stroke-width="1.4"/><path d="M5 12q3.5-2.5 7 0t7 0" stroke="#fff" stroke-width="1.8" fill="none"/><circle cx="9" cy="16.5" r="1.2" fill="#fff"/><circle cx="15" cy="16.5" r="1.2" fill="#fff"/>`; }],
    geburtstag: ["fall", 16, () => { const c = ["#ff6b8b", "#ffd23f", "#7ad0ff", "#8be36a", "#b388ff", "#ff9f43"][Math.floor(Math.random() * 6)]; return Math.random() < .5 ? `<rect x="8" y="5" width="8" height="14" rx="1.5" fill="${c}" stroke="#2a1a10" stroke-width="1"/>` : `<path d="M4 14q4-8 8 0t8 0" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`; }],
    neujahr: ["burst", 6, () => { const c = ["#ffd23f", "#ff6b8b", "#7ad0ff", "#8be36a", "#fff"][Math.floor(Math.random() * 5)]; return Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${(12 + Math.cos(a) * 3).toFixed(1)} ${(12 + Math.sin(a) * 3).toFixed(1)}L${(12 + Math.cos(a) * 11).toFixed(1)} ${(12 + Math.sin(a) * 11).toFixed(1)}" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`; }).join("") + `<circle cx="12" cy="12" r="1.6" fill="#fff"/>`; }],
  };
  window.ezFx = k => {
  const kind = FX[k] ? k : FX[fest] ? fest : season;
  const [type, n, shape] = FX[kind] || FX.herbst;
  const box = $("season"); box.querySelectorAll(".fx,.sun").forEach(e => e.remove()); box.dataset.fx = type;
  if (kind === "sommer") box.insertAdjacentHTML("beforeend", '<span class="sun"></span>');
  for (let i = 0; i < n; i++) {
    const big = type === "burst" ? 40 + Math.random() * 35 : type === "fly" ? 26 + Math.random() * 14 : 14 + Math.random() * 14;
    const dur = type === "burst" ? 2.2 + Math.random() * 1.6 : type === "fly" ? 9 + Math.random() * 6 : 7 + Math.random() * 7;
    const pos = type === "burst" ? `left:${(3 + Math.random() * 85).toFixed(1)}%;top:${(1 + Math.random() * 16).toFixed(1)}%` : type === "fly" ? `top:${(4 + Math.random() * 55).toFixed(1)}%` : `left:${(Math.random() * 96).toFixed(1)}%`;
    box.insertAdjacentHTML("beforeend", `<svg class="fx ${type}" viewBox="0 0 24 24" style="${pos};width:${big.toFixed(0)}px;height:${big.toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:-${(Math.random() * dur).toFixed(1)}s">${shape()}</svg>`);
  }
  };
  window.ezFx("");
}
// Logo scrollt weg, die Eingabe bleibt oben; dann erscheint der Name klein in der Leiste
{
  const hero = $("hero"), setCompact = () => document.body.classList.toggle("compact", hero.getBoundingClientRect().bottom <= 0);
  addEventListener("scroll", setCompact, { passive: true }); addEventListener("resize", setCompact); setCompact();
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("HIER")) {
  show("vSetup");
} else {
  start().catch(err => {
    console.error(err);
    $("vLoad").innerHTML = '<p class="center">Die App konnte nicht starten. Bitte Internetverbindung prüfen und neu laden.</p>';
  });
}

async function start() {
  const [{ initializeApp }, A, F, AI, AC] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-ai.js`).catch(() => null),
    appCheckSiteKey && !appCheckSiteKey.startsWith("HIER") ? import(`https://www.gstatic.com/firebasejs/${V}/firebase-app-check.js`).catch(() => null) : null,
  ]);
  const app = initializeApp(firebaseConfig);
  // App Check schützt die KI vor Missbrauch (Firebase verlangt das für AI Logic)
  try { if (AC) AC.initializeAppCheck(app, { provider: new AC.ReCaptchaEnterpriseProvider(appCheckSiteKey), isTokenAutoRefreshEnabled: true }); } catch (e) { console.error(e); }
  const auth = A.getAuth(app);
  auth.languageCode = "de";
  // Mehrere Modelle: ist eines überlastet, wird das nächste versucht
  const MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
  let models = [];
  try { if (AI) { const ai = AI.getAI(app, { backend: new AI.GoogleAIBackend() }); models = MODELS.map(m => AI.getGenerativeModel(ai, { model: m, generationConfig: { responseMimeType: "application/json" } })); } } catch (e) { console.error(e); }
  async function askAI(parts) {
    let last;
    for (const m of models) {
      try { return await m.generateContent(parts); }
      catch (e) { last = e; if (!/429|503|500|404|overload|unavailable|not found|RESOURCE_EXHAUSTED/i.test(String(e))) throw e; }
    }
    throw last;
  }
  async function askJSON(prompt) {
    const r = await askAI([prompt]);
    try { return JSON.parse(r.response.text()); } catch { return null; }
  }
  let fdb;
  try { fdb = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
  catch { fdb = F.initializeFirestore(app, {}); }

  // ---------- Anmeldung ----------
  const mailMsg = t => { $("mailMsg").textContent = t; };
  const finishLink = async link => {
    let email = "";
    try { email = localStorage.getItem("ez-mail") || ""; } catch {}
    if (!email) email = ($("mail").value || "").trim();
    if (!email) { mailMsg("Bitte zuerst oben deine Mailadresse eintragen, dann den Link erneut einfügen."); return; }
    try {
      await A.signInWithEmailLink(auth, email, link);
      try { localStorage.removeItem("ez-mail"); } catch {}
      if (location.search) history.replaceState(null, "", location.pathname);
    } catch (e) { console.error(e); mailMsg("Dieser Link funktioniert nicht mehr. Bitte einen neuen Anmelde-Link anfordern."); }
  };
  if (A.isSignInWithEmailLink(auth, location.href)) finishLink(location.href);

  $("google").addEventListener("click", async () => {
    const p = new A.GoogleAuthProvider();
    p.setCustomParameters({ prompt: "select_account" });
    try { await A.signInWithPopup(auth, p); }
    catch (e) {
      if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") await A.signInWithRedirect(auth, p);
      else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") mailMsg("Anmeldung mit Google hat nicht geklappt. Versuch es per Mail-Link.");
    }
  });
  A.getRedirectResult(auth).catch(() => {});

  $("mailForm").addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("mail").value.trim().toLowerCase();
    if (!email.includes("@")) { mailMsg("Bitte eine gültige Mailadresse eingeben."); return; }
    mailMsg("Wird gesendet …");
    try {
      await A.sendSignInLinkToEmail(auth, email, { url: APP_URL, handleCodeInApp: true });
      try { localStorage.setItem("ez-mail", email); } catch {}
      mailMsg(`Wir haben dir einen Link an ${email} geschickt. Öffne ihn auf diesem Gerät (auch im Spam-Ordner nachsehen).`);
    } catch (e2) { console.error(e2); mailMsg("Senden hat nicht geklappt. Bitte später nochmals versuchen."); }
  });
  $("pasteForm").addEventListener("submit", e => {
    e.preventDefault();
    const link = $("paste").value.trim();
    if (!A.isSignInWithEmailLink(auth, link)) { mailMsg("Das ist kein gültiger Anmelde-Link aus der Mail."); return; }
    finishLink(link);
  });
  $("logout").addEventListener("click", () => { $("fam").close(); A.signOut(auth); });

  // ---------- Daten ----------
  let me = "", meName = "", list = null, items = new Map(), unsubItems = null, unsubLists = null, editing = null, lastDel = [], tt, loaded = false;
  let meta = { tabs: ["Einkauf"], freq: {}, spent: [] }, firstSnap = true, unseen = 0, expanded = null, popId = null, renTab = null;
  let curTab = ""; try { curTab = localStorage.getItem("ez-tab") || ""; } catch {}
  const tabs = () => (Array.isArray(meta.tabs) && meta.tabs.length ? meta.tabs : ["Einkauf"]);
  const tabOf = it => (it.tab && tabs().includes(it.tab) ? it.tab : tabs()[0]);
  const activeTab = () => (tabs().includes(curTab) ? curTab : tabs()[0]);
  const metaRef = () => F.doc(itemsCol(), "_meta");
  const saveMeta = data => F.setDoc(metaRef(), data, { merge: true }).catch(fail);
  const itemsCol = () => F.collection(fdb, "lists", list.id, "items");
  const fail = () => { $("note").textContent = "Speichern hat nicht geklappt. Bitte Verbindung prüfen."; };
  const put = it => { items.set(it.id, it); render(); F.setDoc(F.doc(itemsCol(), it.id), it).catch(fail); };
  const drop = id => { items.delete(id); render(); F.deleteDoc(F.doc(itemsCol(), id)).catch(fail); };

  A.onAuthStateChanged(auth, user => {
    unsubItems?.(); unsubLists?.(); unsubItems = unsubLists = null; list = null; items = new Map(); loaded = false;
    if (!user) { show("vLogin"); return; }
    me = (user.email || "").toLowerCase();
    meName = (user.displayName || me.split("@")[0]).split(" ")[0];
    $("meTxt").textContent = "Angemeldet als " + me;
    show("vList"); render();
    $("note").textContent = "Wird geladen …";
    const q = F.query(F.collection(fdb, "lists"), F.where("members", "array-contains", me));
    let created = false;
    unsubLists = F.onSnapshot(q, async snap => {
      if (snap.empty) {
        if (snap.metadata.fromCache || created) return;
        created = true;
        await F.addDoc(F.collection(fdb, "lists"), { name: "Familie", owner: me, members: [me], created: Date.now() }).catch(err => { console.error(err); fail(); });
        return;
      }
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.created || 0) - (b.created || 0));
      const prev = list?.id;
      list = docs.find(d => d.owner !== me) || docs[0]; // eine Einladung hat Vorrang vor der eigenen Liste
      renderMembers();
      if (prev !== list.id) subscribeItems();
    }, err => { console.error(err); $("note").textContent = "Kein Zugriff auf die Liste. Bitte neu anmelden."; });
  });

  function subscribeItems() {
    unsubItems?.();
    firstSnap = true;
    unsubItems = F.onSnapshot(itemsCol(), snap => {
      const m = new Map();
      snap.docs.forEach(d => {
        const x = d.data();
        if (d.id === "_meta") { meta = { tabs: ["Einkauf"], freq: {}, spent: [], ...x }; queueMicrotask(renderMenu); queueMicrotask(renderBdays); return; }
        if (x?.name) m.set(d.id, { ...x, id: d.id });
      });
      if (!firstSnap && !snap.metadata.hasPendingWrites) {
        for (const ch of snap.docChanges()) {
          const x = ch.doc.data();
          if (ch.type === "added" && ch.doc.id !== "_meta" && x?.name && x.byMail && x.byMail !== me) notify(`${x.by || "Jemand"} hat «${x.name}» eingetragen`);
        }
      }
      if (!snap.metadata.fromCache) firstSnap = false;
      items = m; loaded = true;
      $("note").textContent = "Wird live mit der Familie geteilt" + (snap.metadata.fromCache ? " (gerade offline, wird nachgeholt)." : ".");
      render();
    }, err => { console.error(err); fail(); });
  }

  // ---------- Anzeige ----------
  function row(it) {
    const id = esc(it.id);
    const txt = editing === it.id
      ? `<span class="txt"><input id="e-${id}" value="${esc(it.name)}${it.qty ? " · " + esc(it.qty) : ""}" aria-label="Artikel bearbeiten"></span>`
      : `<span class="txt" data-x="${id}">${esc(it.name)}${it.qty ? `<em>${esc(it.qty)}</em>` : ""}${it.by && it.byMail !== me ? `<small>${esc(it.by)}</small>` : ""}${expanded === it.id ? `<span class="more">${it.done ? "" : shops(it.name)}<button type="button" class="edit" data-edit="${id}">Bearbeiten</button></span>` : ""}</span>`;
    const price = it.done ? `<input class="price" id="p-${id}" data-p="${id}" inputmode="decimal" placeholder="CHF" aria-label="Preis für ${esc(it.name)}" value="${it.price ? esc(Number(it.price).toFixed(2)) : ""}">` : "";
    return `<li class="${it.done ? "done" : ""}${expanded === it.id ? " open-item" : ""}"><button class="chk${popId === it.id ? " pop" : ""}" data-t="${id}" aria-label="${it.done ? "Wieder offen" : "Abhaken"}: ${esc(it.name)}"><span>${it.done ? "✓" : ""}</span></button>${txt}${price}<button class="del" data-d="${id}" aria-label="Löschen: ${esc(it.name)}">×</button></li>`;
  }
  function shops(name) {
    const q = encodeURIComponent(name);
    return `<a class="shop coop" href="https://www.coop.ch/de/search/?text=${q}" target="_blank" rel="noopener" aria-label="${esc(name)} bei Coop suchen">Coop</a><a class="shop migros" href="https://www.migros.ch/de/search?query=${q}" target="_blank" rel="noopener" aria-label="${esc(name)} bei Migros suchen">Migros</a>`;
  }
  function render() {
    const tab = activeTab();
    const allTabs = [...items.values()];
    const all = allTabs.filter(i => tabOf(i) === tab);
    const open = all.filter(i => !i.done);
    const done = all.filter(i => i.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
    // Reiter
    const tb = tabs();
    $("tabs").innerHTML = tb.length > 1 ? tb.map(t => { const n = allTabs.filter(i => !i.done && tabOf(i) === t).length; return `<button type="button" role="tab" data-tab="${esc(t)}" aria-selected="${t === tab}">${esc(t)}${n ? `<span class="n">${n}</span>` : ""}</button>`; }).join("") : "";
    // Offene Artikel nach Kategorie
    const groups = CAT_IDS.map(c => [c, open.filter(i => (i.cat || catOf(i.name) || "sonst") === c).sort((a, b) => a.at - b.at)]).filter(g => g[1].length);
    $("open").innerHTML = groups.map(([c, list]) => (groups.length >= 1 ? `<li class="cath"><h3 class="cat">${catIcon(c)}${esc(catName(c))}</h3></li>` : "") + list.map(row).join("")).join("");
    $("done").innerHTML = done.map(row).join("");
    const sum = done.reduce((a, i) => a + (Number(i.price) || 0), 0);
    $("sum").textContent = sum ? "· " + chf(sum) : "";
    $("doneH").hidden = !done.length; $("clear").hidden = !done.length;
    $("empty").hidden = !loaded || all.length > 0;
    $("count").innerHTML = !loaded ? "" : open.length ? `<b>${open.length}</b> Artikel offen` : all.length ? "<b>Alles im Korb!</b>" : "";
    $("sub").textContent = open.length ? "Was bruchemer no?" : "Was bruchemer?";
    // Häufige Artikel als Schnellauswahl
    const have = new Set(open.map(i => i.name.toLowerCase()));
    const fav = Object.values(meta.freq || {}).filter(f => f && f.name && f.n > 0).sort((a, b) => b.n - a.n).map(f => f.name);
    const pick = [...new Set([...fav, ...(fav.length < 6 ? QUICK : [])])].filter(q => !have.has(q.toLowerCase())).slice(0, 14);
    $("chips").innerHTML = pick.map(q => `<button type="button" data-q="${esc(q)}">+ ${esc(q)}</button>`).join("");
    // Ausgaben
    const sp = (Array.isArray(meta.spent) ? meta.spent : []).filter(x => x && x.total > 0).sort((a, b) => (b.at || 0) - (a.at || 0));
    $("spentBox").hidden = !sp.length;
    const month = today().slice(0, 7);
    const mt = sp.filter(x => (x.d || "").startsWith(month)).reduce((a, x) => a + x.total, 0);
    $("spentMonth").textContent = mt ? `· diesen Monat ${chf(mt)}` : "";
    $("spent").innerHTML = sp.slice(0, 12).map(x => `<li><span>${esc((x.d || "").split("-").reverse().join("."))} · ${esc(x.tab || "")}${x.n ? ` · ${esc(x.n)} Artikel` : ""}</span><b>${esc(chf(x.total))}</b></li>`).join("");
    if (editing) { const e = document.getElementById("e-" + editing); if (e && document.activeElement !== e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }
    renderTabList();
  }
  function renderTabList() {
    $("tabList").innerHTML = tabs().map((t, i) => renTab === t
      ? `<li><form class="renf" data-old="${esc(t)}"><input name="n" value="${esc(t)}" maxlength="30" aria-label="Neuer Name für ${esc(t)}" enterkeyhint="done"><button type="submit" class="link">OK</button></form></li>`
      : `<li><span>${esc(t)}${i === 0 ? ' <span class="tag">· Hauptliste</span>' : ""}</span><span class="tabbtns"><button class="link" type="button" data-rentab="${esc(t)}">Umbenennen</button>${i > 0 ? `<button class="link" type="button" data-rmtab="${esc(t)}">Entfernen</button>` : ""}</span></li>`).join("");
    if (renTab) { const inp = $("tabList").querySelector(".renf input"); inp?.focus(); inp?.select(); }
  }
  function renderMembers() {
    if (!list) return;
    const isOwner = list.owner === me;
    $("members").innerHTML = (list.members || []).map(m => `<li><span>${esc(m)}${m === list.owner ? ' <span class="tag">· hat die Liste erstellt</span>' : ""}${m === me ? ' <span class="tag">· du</span>' : ""}</span>${(isOwner && m !== me) || (!isOwner && m === me) ? `<button class="link" type="button" data-rm="${esc(m)}">${m === me ? "Verlassen" : "Entfernen"}</button>` : ""}</li>`).join("");
  }

  // ---------- Aktionen ----------
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  function add(name, qty) {
    name = name.trim(); qty = (qty || "").trim(); if (!name || !list) return;
    const tab = activeTab();
    const ex = [...items.values()].find(i => i.name.toLowerCase() === name.toLowerCase() && tabOf(i) === tab);
    if (ex) { put({ ...ex, done: false, doneAt: 0, price: 0, qty: qty || ex.qty, at: ex.done ? Date.now() : ex.at }); return; }
    const it = { id: uid(), name, qty, done: false, doneAt: 0, at: Date.now(), by: meName, byMail: me, tab, cat: catOf(name) };
    put(it);
    if (!it.cat) guessCat(it.id, name);
  }
  // Unbekannte Artikel lässt die KI einer Kategorie zuordnen
  async function guessCat(id, name) {
    if (!models.length) return;
    try {
      const j = await askJSON(`Ordne den Einkaufsartikel «${name}» einer dieser Kategorien zu: ${CATS.map(c => c[0] + " = " + c[1]).join("; ")}. Antworte nur mit JSON {"cat": "<id>"}.`);
      const c = j && CAT_IDS.includes(j.cat) ? j.cat : "sonst";
      const it = items.get(id); if (it && !it.cat) put({ ...it, cat: c });
    } catch (e) { console.error(e); }
  }
  const split = v => { const m = v.split(/\s*·\s*/); return { name: m[0] || "", qty: m.slice(1).join(" ") }; };
  function toast(msg, l) { lastDel = l; $("undo").hidden = !l.length; $("tmsg").textContent = msg; $("toast").classList.add("on"); clearTimeout(tt); tt = setTimeout(() => $("toast").classList.remove("on"), 5000); }

  $("f").addEventListener("submit", e => { e.preventDefault(); add($("name").value, $("qty").value); $("name").value = ""; $("qty").value = ""; $("name").focus(); });
  $("chips").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (b) add(b.dataset.q); });
  $("vList").addEventListener("click", e => {
    if (e.target.closest("a")) return;
    const t = e.target.closest("[data-t]"), d = e.target.closest("[data-d]"), ed = e.target.closest("[data-edit]"), x = e.target.closest("[data-x]");
    const tb = e.target.closest("[data-tab]");
    if (tb) { curTab = tb.dataset.tab; try { localStorage.setItem("ez-tab", curTab); } catch {} render(); return; }
    if (e.target.closest("[data-p]")) return;
    if (t) {
      const it = items.get(t.dataset.t); if (!it) return;
      popId = it.done ? null : it.id; expanded = null;
      put({ ...it, done: !it.done, doneAt: it.done ? 0 : Date.now() });
      popId = null;
      if (!it.done) {
        saveMeta({ freq: { [keyOf(it.name)]: { n: F.increment(1), name: it.name } } });
        const tab = activeTab();
        if (![...items.values()].some(i => !i.done && tabOf(i) === tab)) party();
      }
    }
    else if (d) { const it = items.get(d.dataset.d); if (it) { drop(it.id); toast(`«${it.name}» gelöscht`, [it]); } }
    else if (ed) { editing = ed.dataset.edit; expanded = null; render(); }
    else if (x && !editing) { expanded = expanded === x.dataset.x ? null : x.dataset.x; render(); }
  });
  function finishEdit(save) {
    const id = editing; if (!id) return; const e = document.getElementById("e-" + id); editing = null;
    const it = items.get(id);
    if (save && e && it) { const { name, qty } = split(e.value); if (name.trim() && (name.trim() !== it.name || qty.trim() !== (it.qty || ""))) { put({ ...it, name: name.trim(), qty: qty.trim() }); return; } }
    render();
  }
  document.addEventListener("change", e => {
    const p = e.target.closest?.("[data-p]"); if (!p) return;
    const it = items.get(p.dataset.p); if (!it) return;
    const v = parseFloat(String(p.value).replace(",", ".").replace(/[^0-9.]/g, ""));
    put({ ...it, price: isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : 0 });
  });
  document.addEventListener("keydown", e => { if (e.target.dataset?.p && e.key === "Enter") e.target.blur(); });
  document.addEventListener("keydown", e => { if (e.target.id?.startsWith("e-")) { if (e.key === "Enter") finishEdit(true); if (e.key === "Escape") finishEdit(false); } });
  document.addEventListener("focusout", e => { if (e.target.id?.startsWith("e-")) setTimeout(() => finishEdit(true), 0); });
  $("clear").addEventListener("click", () => {
    const tab = activeTab();
    const d = [...items.values()].filter(i => i.done && tabOf(i) === tab);
    const total = Math.round(d.reduce((a, i) => a + (Number(i.price) || 0), 0) * 100) / 100;
    if (total > 0) {
      const sp = (Array.isArray(meta.spent) ? meta.spent : []).slice(-59);
      sp.push({ d: today(), at: Date.now(), tab, total, n: d.length, by: meName });
      meta.spent = sp; saveMeta({ spent: sp });
    }
    d.forEach(i => drop(i.id));
    toast(`${d.length} erledigte gelöscht${total ? ", Einkauf über " + chf(total) + " gespeichert" : ""}`, d);
  });
  $("undo").addEventListener("click", () => { lastDel.forEach(put); lastDel = []; $("toast").classList.remove("on"); });

  // ---------- Strichcode scannen ----------
  let stream = null, scanTimer = null, detector = null, scanDet = null;
  async function tickScan() {
    clearTimeout(scanTimer);
    if (!stream || !$("still").hidden) return;
    try {
      const codes = scanDet ? await scanDet.detect($("vid")) : [];
      if (codes.length) { found(codes[0].rawValue); return; }
    } catch {}
    scanTimer = setTimeout(tickScan, 250);
  }
  const scanMsg = t => { $("scanMsg").textContent = t; };
  async function getDetector() {
    if (detector) return detector;
    const { BarcodeDetector } = await import("https://cdn.jsdelivr.net/npm/barcode-detector@3.2.4/dist/es/ponyfill.min.js");
    detector = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
    return detector;
  }
  function stopScan() {
    clearTimeout(scanTimer); scanTimer = null;
    stream?.getTracks().forEach(t => t.stop()); stream = null;
    $("vid").srcObject = null;
  }
  async function lookup(code) {
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name_de,product_name,generic_name_de,brands,quantity`);
      const j = await r.json();
      const p = j.status === 1 ? j.product : null;
      if (!p) return null;
      const name = (p.product_name_de || p.product_name || p.generic_name_de || "").trim();
      if (!name) return null;
      const brand = (p.brands || "").split(",")[0].trim();
      return { name: brand && !name.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${name}` : name, qty: (p.quantity || "").trim() };
    } catch { return null; }
  }
  const PROMPT = "Du hilfst bei einem Schweizer Einkaufszettel. Lies den Text auf den Verpackungen im Foto genau (Marke, Produktname, Sorte/Geschmack/Variante, Füllmenge) und benenne jedes erkennbare Produkt so exakt wie möglich, z.B. \"Red Bull Sugarfree 250 ml\", \"Emmi Caffè Latte Macchiato 230 ml\", \"M-Classic Vollmilch 1 l\". Rate nichts, was nicht sichtbar ist: Fehlt die Sorte oder Menge, lass sie weg. Bei unverpackter Ware (Obst, Gemüse) nimm den deutschen Namen, z.B. \"Bananen\". Antworte nur mit JSON: ein Array von höchstens 5 Objekten {\"name\": string, \"marke\": string, \"sorte\": string, \"menge\": string}. name ist der vollständige genaue Name inklusive Marke, Sorte und Menge. Wenn nichts erkennbar ist: [].";
  function frameBlob() {
    const v = $("vid"), c = document.createElement("canvas");
    const w = v.videoWidth, h = v.videoHeight, k = Math.min(1, 1600 / Math.max(w, h));
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
    const url = c.toDataURL("image/jpeg", 0.88);
    $("still").src = url; $("still").hidden = false;
    return url.split(",")[1];
  }
  function fileB64(file, quiet) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); const d = c.toDataURL("image/jpeg", 0.88); if (!quiet) { $("still").src = d; $("still").hidden = false; } res(d.split(",")[1]); };
      img.onerror = rej; img.src = url;
    });
  }
  async function recognize(b64) {
    if (!models.length) { scanMsg("Die Foto-Erkennung ist noch nicht eingeschaltet (Firebase AI Logic)."); return; }
    clearTimeout(scanTimer); scanTimer = null; $("vid").pause?.();
    $("picks").innerHTML = ""; scanMsg("Foto wird erkannt …"); $("snap").disabled = true; $("scan").classList.add("busy");
    try {
      const r = await askAI([PROMPT, { inlineData: { data: b64, mimeType: "image/jpeg" } }]);
      let list = []; try { list = JSON.parse(r.response.text()); } catch {}
      list = (Array.isArray(list) ? list : []).filter(x => x && typeof x.name === "string" && x.name.trim()).slice(0, 5);
      if (!list.length) { scanMsg("Ich erkenne darauf kein Produkt. Versuch es näher oder mit mehr Licht."); return; }
      scanMsg("Tippe an, was auf den Zettel soll:");
      $("picks").innerHTML = list.map((x, i) => `<button type="button" data-pick="${i}">+ ${esc(x.name.trim())}</button>`).join("");
      $("picks").onclick = e => { const b = e.target.closest("[data-pick]"); if (!b) return; const x = list[+b.dataset.pick]; add(x.name.trim()); b.remove(); toast(`«${x.name.trim()}» hinzugefügt`, []); if (!$("picks").children.length) $("scan").close(); };
    } catch (err) {
      console.error(err);
      scanMsg(/overload/i.test(String(err)) ? "Die KI von Google ist gerade überlastet. Bitte in einer Minute nochmals versuchen." : /quota|429|RESOURCE_EXHAUSTED/i.test(String(err)) ? "Die Gratis-Erkennungen sind gerade aufgebraucht. Bitte später nochmals." : /app.?check|401|403/i.test(String(err)) ? "Die Foto-Erkennung ist noch nicht freigeschaltet (App Check)." : "Die Erkennung hat nicht geklappt. Bitte nochmals versuchen.");
    } finally { $("snap").disabled = false; $("scan").classList.remove("busy"); }
  }
  $("snap").addEventListener("click", () => {
    if (!$("still").hidden) { $("still").hidden = true; $("picks").innerHTML = ""; scanMsg("Produkt in den Rahmen halten und auslösen."); if (stream) { $("vid").play?.().catch(() => {}); tickScan(); return; } }
    if (!stream || !$("vid").videoWidth) { scanMsg("Die Kamera läuft nicht. Wähle stattdessen ein Bild aus der Galerie."); return; }
    recognize(frameBlob());
  });
  $("pick").addEventListener("change", async e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) recognize(await fileB64(f)); });
  async function found(code) {
    stopScan();
    scanMsg(`Strichcode ${code} erkannt, Produkt wird gesucht …`);
    const p = await lookup(code);
    if (p) {
      $("name").value = p.name; $("qty").value = "";
      $("scan").close();
      $("name").focus();
      toast(`Erkannt: ${p.name}. Mit «Dazu» übernehmen.`, []);
    } else {
      scanMsg("Dieses Produkt kenne ich leider nicht. Bitte den Namen von Hand eintippen.");
      setTimeout(() => { if ($("scan").open) { $("scan").close(); $("name").focus(); } }, 2500);
    }
  }
  $("scanBtn").addEventListener("click", async () => {
    scanMsg("Kamera wird gestartet …"); $("picks").innerHTML = ""; $("still").hidden = true;
    $("scan").showModal();
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("nocam");
      const [det, st] = await Promise.all([getDetector().catch(() => null), navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })]);
      if (!$("scan").open) { st.getTracks().forEach(t => t.stop()); return; }
      stream = st; $("vid").srcObject = st; await $("vid").play();
      scanMsg("Produkt in den Rahmen halten und auslösen. Strichcodes werden automatisch erkannt.");
      scanDet = det; tickScan();
    } catch (err) {
      console.error(err);
      stopScan();
      scanMsg(err?.name === "NotAllowedError" ? "Kein Zugriff auf die Kamera. Erlaube ihn in den Handy-Einstellungen oder wähle ein Bild." : "Die Kamera konnte nicht gestartet werden. Wähle stattdessen ein Bild.");
    }
  });
  $("scan").addEventListener("close", stopScan);

  // ---------- Feier, wenn alles im Korb ist ----------
  let partyT;
  function party() {
    $("party").hidden = false; clearTimeout(partyT);
    partyT = setTimeout(() => { $("party").hidden = true; }, 2600);
  }
  $("party").addEventListener("click", () => { $("party").hidden = true; });

  // ---------- Listen verwalten ----------
  $("tabForm").addEventListener("submit", e => {
    e.preventDefault();
    const n = $("tabName").value.trim().slice(0, 30); if (!n) return;
    if (tabs().some(t => t.toLowerCase() === n.toLowerCase())) { $("tabName").value = ""; return; }
    meta.tabs = [...tabs(), n]; saveMeta({ tabs: meta.tabs });
    $("tabName").value = ""; curTab = n; try { localStorage.setItem("ez-tab", n); } catch {} render();
  });
  $("tabList").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target.closest(".renf"); if (!f) return;
    const old = f.dataset.old, n = f.elements.n.value.trim().slice(0, 30);
    renTab = null;
    if (!n || n === old || tabs().some(t => t !== old && t.toLowerCase() === n.toLowerCase())) { renderTabList(); return; }
    const main = tabs()[0];
    // Artikel und Ausgaben ziehen mit um
    [...items.values()].filter(i => i.tab === old || (old === main && !tabs().includes(i.tab))).forEach(i => put({ ...i, tab: n }));
    meta.tabs = tabs().map(t => (t === old ? n : t));
    const sp = (Array.isArray(meta.spent) ? meta.spent : []).map(x => (x && x.tab === old ? { ...x, tab: n } : x));
    meta.spent = sp; saveMeta({ tabs: meta.tabs, spent: sp });
    if (activeTab() === old || curTab === old) { curTab = n; try { localStorage.setItem("ez-tab", n); } catch {} }
    renderTabList(); render();
  });
  $("tabList").addEventListener("click", e => {
    const r = e.target.closest("[data-rentab]"); if (r) { renTab = r.dataset.rentab; renderTabList(); return; }
    const b = e.target.closest("[data-rmtab]"); if (!b) return;
    const t = b.dataset.rmtab, main = tabs()[0];
    // Artikel der entfernten Liste wandern in die Hauptliste
    [...items.values()].filter(i => i.tab === t).forEach(i => put({ ...i, tab: main }));
    meta.tabs = tabs().filter(x => x !== t); saveMeta({ tabs: meta.tabs }); render();
  });

  // ---------- Hinweise, wenn jemand etwas einträgt ----------
  function notify(text) {
    toast(text, []);
    if (document.hidden) {
      unseen++; navigator.setAppBadge?.(unseen).catch?.(() => {});
      try { if ("Notification" in window && Notification.permission === "granted") navigator.serviceWorker?.ready.then(r => r.showNotification("Frässzettu", { body: text, icon: "icon-192.png?v=12", tag: "ez" })).catch(() => {}); } catch {}
    }
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && unseen) { unseen = 0; navigator.clearAppBadge?.().catch?.(() => {}); } });
  if ("Notification" in window && Notification.permission === "default") $("notifBtn").hidden = false;
  $("notifBtn").addEventListener("click", async () => {
    try { const p = await Notification.requestPermission(); $("notifBtn").hidden = true; $("invMsg").textContent = p === "granted" ? "Hinweise sind erlaubt." : "Hinweise wurden nicht erlaubt."; } catch {}
  });

  // ---------- Spracheingabe ----------
  // Aufnahme mit dem Mikrofon, die KI schreibt mit und macht daraus Artikel mit Mengen.
  // Ohne KI: Spracherkennung des Browsers als Notlösung.
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canRec = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  let recorder = null, recStop = null;
  const micOn = on => { $("micBtn").classList.toggle("on", on); $("name").placeholder = on ? "Ich höre zu … zum Beenden nochmals tippen" : "Artikel, z.B. Milch"; };
  const blobB64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onloadend = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(b); });
  function addSpoken(list) {
    const ok = (Array.isArray(list) ? list : []).filter(x => x && typeof x.name === "string" && x.name.trim()).slice(0, 20);
    ok.forEach(x => add(x.name.trim(), String(x.menge || "").trim()));
    toast(ok.length ? (ok.length === 1 ? `«${ok[0].name.trim()}» hinzugefügt` : `${ok.length} Artikel hinzugefügt: ${ok.map(x => x.name.trim()).join(", ")}`) : "Ich habe keinen Artikel verstanden. Bitte nochmals.", []);
  }
  const SPEECH_PROMPT = "Du hilfst bei einem Schweizer Einkaufszettel. In der Aufnahme sagt jemand auf Deutsch oder Schweizerdeutsch, was gekauft werden soll. Mache daraus Artikel: name ist der Artikel auf Hochdeutsch mit grossem Anfangsbuchstaben (z.B. \"Rüebli\" bleibt \"Rüebli\", \"Anke\" wird \"Butter\"), menge die genannte Menge kurz geschrieben (z.B. \"2 l\", \"500 g\", \"3 Stück\") oder leer. Füllwörter wie \"wir brauchen noch\" ignorieren. Antworte nur mit JSON: Array von {\"name\": string, \"menge\": string}. Wenn nichts verständlich ist: [].";
  if ((models.length && canRec) || SR) $("micBtn").hidden = false;
  $("micBtn").addEventListener("click", async () => {
    if (recStop) { recStop(); return; }
    if (models.length && canRec) {
      let st;
      try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch { toast("Kein Zugriff aufs Mikrofon. Bitte in den Einstellungen des Handys erlauben.", []); return; }
      const type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg"].find(t => MediaRecorder.isTypeSupported?.(t)) || "";
      const chunks = [];
      try { recorder = type ? new MediaRecorder(st, { mimeType: type }) : new MediaRecorder(st); } catch { st.getTracks().forEach(t => t.stop()); toast("Aufnahme wird hier nicht unterstützt.", []); return; }
      recorder.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); };
      const limit = setTimeout(() => recStop?.(), 15000);
      recStop = () => { clearTimeout(limit); recStop = null; try { recorder.stop(); } catch {} };
      recorder.onstop = async () => {
        st.getTracks().forEach(t => t.stop()); micOn(false);
        const mime = (recorder.mimeType || type || "audio/mp4").split(";")[0];
        recorder = null;
        const blob = new Blob(chunks, { type: mime });
        if (blob.size < 2000) { toast("Die Aufnahme war zu kurz. Tippe aufs Mikrofon, sprich und tippe dann nochmals.", []); return; }
        $("name").placeholder = "Wird verstanden …";
        try {
          const r = await askAI([SPEECH_PROMPT, { inlineData: { data: await blobB64(blob), mimeType: mime } }]);
          let j = null; try { j = JSON.parse(r.response.text()); } catch {}
          addSpoken(j);
        } catch (err) {
          console.error(err);
          toast(/overload/i.test(String(err)) ? "Die KI ist gerade überlastet. Bitte gleich nochmals." : "Das hat nicht geklappt. Bitte nochmals versuchen.", []);
        } finally { $("name").placeholder = "Artikel, z.B. Milch"; }
      };
      recorder.start(); micOn(true);
      return;
    }
    // Notlösung ohne KI
    const rec = new SR(); rec.lang = "de-CH"; rec.interimResults = false; rec.maxAlternatives = 1;
    recStop = () => { recStop = null; try { rec.stop(); } catch {} };
    micOn(true);
    rec.onresult = ev => {
      const said = ev.results[0][0].transcript || "";
      addSpoken(said.split(/,|\bund\b|\bsowie\b/i).map(x => x.trim()).filter(Boolean).map(x => ({ name: x.charAt(0).toUpperCase() + x.slice(1), menge: "" })));
    };
    rec.onerror = ev => { if (ev.error === "not-allowed") toast("Kein Zugriff aufs Mikrofon. Bitte in den Einstellungen erlauben.", []); };
    rec.onend = () => { recStop = null; micOn(false); };
    try { rec.start(); } catch { recStop = null; micOn(false); }
  });

  // ---------- Rezept-Zutaten übernehmen ----------
  let recItems = [], recFrom = [];
  function showRecItems() {
    $("recMsg").textContent = "Wähle, was du noch kaufen musst:";
    $("recList").innerHTML = recItems.map((x, i) => `<li><label><input type="checkbox" data-ri="${i}" ${x.basis ? "" : "checked"}> ${esc(x.name.trim())} <em>${esc(String(x.menge || "").trim())}</em></label></li>`).join("");
    $("recAdd").hidden = false;
  }
  const openRec = (fromMenu, photo) => { $("rec").classList.toggle("photo", !!photo); $("recMsg").textContent = ""; $("recList").innerHTML = ""; $("recAdd").hidden = true; if (!fromMenu) $("smHint").hidden = true; $("rec").showModal(); };
  $("recBtn").addEventListener("click", () => { recFrom = []; openRec(); });
  $("recPaste").addEventListener("click", async () => {
    try { const t = await navigator.clipboard.readText(); if (t.trim()) $("recTxt").value = t.trim(); else $("recMsg").textContent = "In der Zwischenablage ist kein Text."; }
    catch { $("recMsg").textContent = "Einfügen ging nicht. Tipp ins Feld und wähle «Einsetzen»."; }
  });
  $("recForm").addEventListener("submit", async e => {
    e.preventDefault();
    const txt = $("recTxt").value.trim(), n = Math.max(1, Math.min(20, parseInt($("recN").value) || 4)), img = $("recImg").files?.[0];
    if (!txt && !img) { $("recMsg").textContent = "Bitte ein Gericht eingeben, die Zutaten einfügen oder ein Bild wählen."; return; }
    if (!models.length) { $("recMsg").textContent = "Die KI ist noch nicht eingeschaltet."; return; }
    $("recMsg").textContent = "Zutaten werden gesucht …"; $("recGo").disabled = true; $("recList").innerHTML = ""; $("recAdd").hidden = true;
    try {
      const prompt = `Du hilfst bei einem Schweizer Einkaufszettel. Erstelle die Einkaufsliste für folgendes Gericht, Rezept oder diese Gerichte für ${n} Personen. Fasse gleiche Zutaten zusammen, verwende Schweizer Begriffe (z.B. Rahm, Rüebli, Poulet) und metrische Mengen. Grundzutaten wie Salz, Pfeffer, Öl und Wasser setze ans Ende mit "basis": true. Steht bei einem Gericht eine eigene Personenzahl, gilt diese. Antworte nur mit JSON: Array von {"name": string, "menge": string, "basis": boolean}. Steht im Rezept eine andere Portionenzahl, rechne die Mengen auf ${n} Personen um.${img ? " Das Rezept ist auf dem Bild (z.B. Screenshot aus Cookidoo), lies die Zutatenliste davon ab." : ""}\n\n${txt.slice(0, 6000)}`;
      const parts = img ? [prompt, { inlineData: { data: await fileB64(img, true), mimeType: "image/jpeg" } }] : [prompt];
      const r = await askAI(parts);
      let j = null; try { j = JSON.parse(r.response.text()); } catch {}
      recItems = (Array.isArray(j) ? j : []).filter(x => x && typeof x.name === "string" && x.name.trim()).slice(0, 40);
      if (!recItems.length) { $("recMsg").textContent = "Dazu habe ich keine Zutaten gefunden. Versuch es mit einem anderen Namen."; return; }
      showRecItems();
    } catch (err) {
      console.error(err);
      $("recMsg").textContent = /overload/i.test(String(err)) ? "Die KI ist gerade überlastet. Bitte gleich nochmals versuchen." : "Das hat nicht geklappt. Bitte nochmals versuchen.";
    } finally { $("recGo").disabled = false; }
  });
  $("recAdd").addEventListener("click", () => {
    const sel = [...$("recList").querySelectorAll("[data-ri]:checked")].map(c => recItems[+c.dataset.ri]);
    sel.forEach(x => add(x.name.trim(), String(x.menge || "").trim()));
    if (recFrom.length) { const mm = {}; recFrom.forEach(d => { mm[d] = { ...(menuOf()[d] || {}), list: true }; }); meta.menu = { ...menuOf(), ...mm }; saveMeta({ menu: mm }); recFrom = []; renderMenu(); }
    $("rec").close(); $("recTxt").value = ""; $("recImg").value = "";
    toast(`${sel.length} Zutaten hinzugefügt`, []);
  });

  // ---------- Menüplan ----------
  const CART = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.4L20 8H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg>';
  const CAM = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  const DISHES = ["Älplermagronen", "Apfelstrudel", "Bircher Müesli", "Blumenkohlgratin", "Bratwurst mit Zwiebelsauce und Rösti", "Brätchügeli", "Cervelat mit Kartoffelsalat", "Chäschüechli", "Chili con Carne", "Chicken Curry", "Chnöpfli mit Rahmsauce", "Cordon bleu mit Pommes", "Couscous mit Gemüse", "Crêpes", "Fajitas", "Fischstäbli mit Kartoffelstock", "Flammkuchen", "Fondue", "Fondue chinoise", "Fotzelschnitten", "Frühlingsrollen", "Gemüsecurry", "Gemüsesuppe", "Gemüsewähe", "Geschnetzeltes mit Nudeln", "Gerstensuppe", "Gnocchi mit Tomatensauce", "Griessbrei", "Gschwellti mit Käse", "Hackbraten mit Kartoffelstock", "Hörnli mit Ghackets", "Hamburger", "Kartoffelgratin", "Kartoffelstock mit Hackfleischsauce", "Kürbissuppe", "Käseschnitte", "Käsewähe", "Lachs mit Reis und Gemüse", "Lasagne", "Linsensuppe", "Maluns", "Minestrone", "Moussaka", "Nudelsuppe", "Omelette", "Ofengemüse mit Feta", "Ofenkartoffeln mit Quark", "Pasta Carbonara", "Pasta mit Pesto", "Penne all'arrabbiata", "Pizza", "Polenta mit Ragout", "Poulet aus dem Ofen", "Pouletbrüstli mit Reis", "Pouletgeschnetzeltes", "Quiche Lorraine", "Raclette", "Ratatouille", "Ravioli", "Rindsvoressen", "Risotto", "Pilzrisotto", "Rösti mit Spiegelei", "Rüeblisuppe", "Salat mit Pouletstreifen", "Schnitzel mit Pommes", "Spaghetti Bolognese", "Spaghetti mit Tomatensauce", "Spargeln mit Schinken", "Spinatwähe", "Suppe und Brot", "Tacos", "Tomatensuppe", "Tortellini in Rahmsauce", "Wienerli mit Kartoffelsalat", "Wok-Gemüse mit Nudeln", "Zürcher Geschnetzeltes", "Zucchetti-Gratin", "Zwiebelwähe", "Apfelwähe", "Capuns", "Pizokel", "Hackplätzli mit Teigwaren", "Fleischkäse mit Kartoffelsalat", "Saucisson mit Lauch", "Papet vaudois", "Fischknusperli mit Salat", "Pasta al Forno", "Gefüllte Peperoni", "Kartoffelsuppe", "Lauchwähe", "Cannelloni", "Sushi", "Pad Thai", "Burrito", "Shakshuka", "Schinkengipfeli", "Ghackets und Hörnli", "Bündner Gerstensuppe", "Rösti-Pfanne", "Käsespätzli", "Rahmschnitzel mit Nudeln"];
  const norm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
  const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const menuOf = () => (meta.menu && typeof meta.menu === "object" ? meta.menu : {});
  const swissmilkUrl = name => "https://www.swissmilk.ch/de/suche/?q=" + encodeURIComponent(name);
  let lastP = 4; try { lastP = Math.max(1, Math.min(20, parseInt(localStorage.getItem("ez-port")) || 4)); } catch {}
  let wOff = 0;
  function weekDays() {
    const t = new Date(); t.setHours(12, 0, 0, 0);
    t.setDate(t.getDate() - ((t.getDay() + 6) % 7) + wOff * 7);
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(t); d.setDate(t.getDate() + i); return d; });
  }
  const portOf = e => Math.max(1, Math.min(20, parseInt(e?.p) || lastP));
  function renderMenu() {
    if (!$("menu").open) return;
    const days = weekDays(), m = menuOf(), now = dkey(new Date());
    const f = x => `${x.getDate()}.${x.getMonth() + 1}.`;
    $("wLbl").textContent = wOff === 0 ? "Diese Woche" : wOff === 1 ? "Nächste Woche" : wOff === -1 ? "Letzte Woche" : `${f(days[0])} – ${f(days[6])}`;
    const focused = document.activeElement?.dataset?.day;
    $("days").innerHTML = days.map(d => {
      const k = dkey(d), e = m[k] || {}, name = e.name || "", p = portOf(e);
      const val = k === focused ? document.activeElement.value : name;
      return `<li class="${k === now ? "today" : ""}"><span class="dlbl"><b>${WD[d.getDay()]}</b>${f(d)}</span>
        <div class="dmain"><div class="drow"><div class="acw"><input data-day="${k}" value="${esc(val)}" placeholder="Was gibt es?" autocomplete="off" aria-label="Gericht am ${WD[d.getDay()]} ${f(d)}" enterkeyhint="done"><ul class="ac" hidden></ul></div><button type="button" class="pb" data-photo="${k}" aria-label="Rezept fotografieren, z.B. am Thermomix" title="Rezept fotografieren">${CAM}</button></div>
        ${name ? `<div class="dtools"><span class="stp"><button type="button" data-pm="${k}" data-v="-1" aria-label="Weniger Portionen">−</button><b title="Portionen"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>${p}<span class="vh"> Portionen</span></b><button type="button" data-pm="${k}" data-v="1" aria-label="Mehr Portionen">+</button></span>
          <a class="sm" href="${esc(swissmilkUrl(name))}" target="_blank" rel="noopener">Swissmilk</a>
          <button type="button" class="zb${e.list ? " ok" : ""}" data-shop="${k}" aria-label="${e.list ? "Zutaten sind auf dem Zettel, nochmals übernehmen" : "Zutaten auf den Zettel"}" title="Zutaten auf den Zettel">${e.list ? "✓" : CART}</button></div>` : ""}</div></li>`;
    }).join("");
    if (focused) { const el = $("days").querySelector(`[data-day="${focused}"]`); el?.focus(); }
  }
  function setDish(k, name) {
    name = name.trim().slice(0, 80);
    const old = menuOf()[k] || {};
    if ((old.name || "") === name) return;
    const v = { name, by: meName, list: false, p: portOf(old) };
    meta.menu = { ...menuOf(), [k]: v }; saveMeta({ menu: { [k]: v } });
  }
  // Vorschläge beim Tippen: eigene frühere Menüs zuerst, dann bekannte Gerichte
  function suggest(inp) {
    const box = inp.nextElementSibling, q = norm(inp.value.trim());
    if (!q) { box.hidden = true; return; }
    const own = [...new Set(Object.values(menuOf()).map(x => x && x.name).filter(Boolean))].reverse();
    const all = [...new Set([...own, ...DISHES])];
    const starts = all.filter(n => norm(n).startsWith(q)), words = all.filter(n => !norm(n).startsWith(q) && norm(n).split(/[\s-]+/).some(w => w.startsWith(q))), inside = all.filter(n => !starts.includes(n) && !words.includes(n) && norm(n).includes(q));
    const res = [...starts, ...words, ...inside].filter(n => norm(n) !== q).slice(0, 6);
    box.innerHTML = res.map(n => `<li><button type="button" data-pick="${esc(n)}">${esc(n)}</button></li>`).join("");
    box.hidden = !res.length;
  }
  function shopDishes(keys) {
    const m = menuOf(), ds = keys.filter(k => m[k]?.name);
    if (!ds.length) { $("menuMsg").textContent = "Trag zuerst ein Gericht ein."; return; }
    recFrom = ds;
    if (ds.length === 1) {
      $("recTxt").value = m[ds[0]].name; $("recN").value = portOf(m[ds[0]]);
      $("smLink").href = swissmilkUrl(m[ds[0]].name); $("smHint").hidden = false;
    } else {
      $("recTxt").value = "Mehrere Gerichte, alle Zutaten zusammen einkaufen:\n" + ds.map(k => `- ${m[k].name} (für ${portOf(m[k])} Personen)`).join("\n");
      $("recN").value = lastP; $("smHint").hidden = true;
    }
    $("recImg").value = "";
    $("menu").close(); openRec(ds.length === 1);
    if (ds.length > 1) $("recForm").requestSubmit();
  }
  $("menuBtn").addEventListener("click", () => { wOff = 0; $("menuMsg").textContent = ""; $("menu").showModal(); renderMenu(); });
  $("wPrev").addEventListener("click", () => { wOff--; $("menuMsg").textContent = ""; renderMenu(); });
  $("wNext").addEventListener("click", () => { wOff++; $("menuMsg").textContent = ""; renderMenu(); });
  $("days").addEventListener("input", e => { if (e.target.dataset?.day) suggest(e.target); });
  $("days").addEventListener("change", e => { const k = e.target.dataset?.day; if (k) { setDish(k, e.target.value); setTimeout(renderMenu, 0); } });
  $("days").addEventListener("focusout", e => { if (e.target.dataset?.day) setTimeout(() => { const b = e.target.nextElementSibling; if (b) b.hidden = true; }, 150); });
  $("days").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset?.day) { e.preventDefault(); e.target.blur(); } });
  $("days").addEventListener("pointerdown", e => { if (e.target.closest("[data-pick]")) e.preventDefault(); });
  $("days").addEventListener("click", e => {
    const pk = e.target.closest("[data-pick]");
    if (pk) { const inp = pk.closest(".acw").querySelector("input"); inp.value = pk.dataset.pick; setDish(inp.dataset.day, inp.value); inp.blur(); renderMenu(); return; }
    const pm = e.target.closest("[data-pm]");
    if (pm) {
      const k = pm.dataset.pm, e0 = menuOf()[k] || {}, p = Math.max(1, Math.min(20, portOf(e0) + (+pm.dataset.v)));
      lastP = p; try { localStorage.setItem("ez-port", p); } catch {}
      const v = { ...e0, p }; meta.menu = { ...menuOf(), [k]: v }; saveMeta({ menu: { [k]: { p } } }); renderMenu(); return;
    }
    const ph = e.target.closest("[data-photo]"); if (ph) { photoDay = ph.dataset.photo; $("dayPhoto").click(); return; }
    const b = e.target.closest("[data-shop]"); if (b) shopDishes([b.dataset.shop]);
  });
  // Rezept fotografieren (z.B. Cookidoo am Thermomix): Gericht eintragen und Zutaten vorbereiten
  let photoDay = null;
  $("dayPhoto").addEventListener("change", async e => {
    const files = [...(e.target.files || [])].slice(0, 4); e.target.value = "";
    const k = photoDay; if (!files.length || !k) return;
    if (!models.length) { $("menuMsg").textContent = "Die KI ist noch nicht eingeschaltet."; return; }
    const p = portOf(menuOf()[k]);
    recFrom = [k]; $("recTxt").value = ""; $("recImg").value = ""; $("recN").value = p; $("smHint").hidden = true;
    $("menu").close(); openRec(true, true);
    $("recMsg").textContent = files.length > 1 ? `${files.length} Fotos werden gelesen …` : "Foto wird gelesen …"; $("recGo").disabled = true;
    try {
      const imgs = [];
      for (const f of files) imgs.push({ inlineData: { data: await fileB64(f, true), mimeType: "image/jpeg" } });
      const prompt = `Auf ${imgs.length > 1 ? "den Fotos" : "dem Foto"} ist ein Rezept, oft ein Cookidoo-Rezept auf dem Bildschirm eines Thermomix oder Handys, eventuell schräg fotografiert oder mit Spiegelungen. Lies den Namen des Gerichts, die Portionenzahl des Rezepts und die Zutatenliste genau ab. Erfinde nichts, was nicht zu sehen ist. Rechne die Mengen von der Portionenzahl des Rezepts auf ${p} Personen um. Verwende Schweizer Begriffe (z.B. Rahm, Rüebli, Poulet). Grundzutaten wie Salz, Pfeffer, Öl und Wasser markiere mit "basis": true. Antworte nur mit JSON: {"titel": string, "portionen": number, "zutaten": [{"name": string, "menge": string, "basis": boolean}]}`;
      const r = await askAI([prompt, ...imgs]);
      let j = null; try { j = JSON.parse(r.response.text()); } catch {}
      const titel = String(j?.titel || "").trim();
      recItems = (Array.isArray(j?.zutaten) ? j.zutaten : []).filter(x => x && typeof x.name === "string" && x.name.trim()).slice(0, 40);
      if (titel) { setDish(k, titel); $("recTxt").value = titel; }
      if (!recItems.length) { $("recMsg").textContent = titel ? `«${titel}» eingetragen, aber keine Zutaten gefunden. Fotografiere die Zutatenliste nochmals näher.` : "Auf dem Foto habe ich kein Rezept gefunden. Versuch es nochmals näher und ohne Spiegelung."; return; }
      // Zutaten direkt auf den Zettel, Grundzutaten (Salz, Öl …) nur auf Wunsch
      const main = recItems.filter(x => !x.basis), basis = recItems.filter(x => x.basis);
      main.forEach(x => add(x.name.trim(), String(x.menge || "").trim()));
      const mm = { [k]: { ...(menuOf()[k] || {}), list: true } }; meta.menu = { ...menuOf(), ...mm }; saveMeta({ menu: mm });
      const info = `${titel ? `«${titel}» ist im Menüplan. ` : ""}${main.length} Zutaten für ${p} Personen sind auf dem Zettel${j?.portionen && +j.portionen !== p ? ` (Rezept war für ${+j.portionen}, umgerechnet)` : ""}.`;
      recFrom = [];
      if (!basis.length) { $("rec").close(); toast(info, []); return; }
      recItems = basis; showRecItems();
      $("recMsg").textContent = info + " Brauchst du davon auch etwas?";
    } catch (err) {
      console.error(err);
      $("recMsg").textContent = /overload/i.test(String(err)) ? "Die KI ist gerade überlastet. Bitte gleich nochmals versuchen." : "Das hat nicht geklappt. Bitte nochmals versuchen.";
    } finally { $("recGo").disabled = false; }
  });
  $("weekShop").addEventListener("click", () => shopDishes(weekDays().map(dkey).filter(k => !menuOf()[k]?.list)));
  $("ideas").addEventListener("click", async () => {
    const days = weekDays().map(dkey), m = menuOf(), empty = days.filter(k => !m[k]?.name);
    if (!empty.length) { $("menuMsg").textContent = "Diese Woche ist schon voll geplant."; return; }
    if (!models.length) { $("menuMsg").textContent = "Die KI ist noch nicht eingeschaltet."; return; }
    const had = [...new Set(Object.values(m).map(x => x && x.name).filter(Boolean))].slice(-30);
    $("menuMsg").textContent = "Ideen werden gesucht …"; $("ideas").disabled = true;
    try {
      const mon = new Date().toLocaleString("de-CH", { month: "long" });
      const prompt = `Schlage ${empty.length} verschiedene Abendessen für eine Schweizer Familie mit Kindern vor, passend zur Jahreszeit (${mon}). Abwechslungsreich (Fleisch, Vegi, Pasta, Fisch), einfach zu kochen, kurze Namen auf Deutsch mit Schweizer Begriffen, so wie man sie auf swissmilk.ch findet. ${had.length ? "Diese Gerichte gab es schon, wiederhole sie nicht: " + had.join(", ") + ". " : ""}Antworte nur mit JSON: Array von Strings.`;
      const r = await askAI([prompt]);
      let j = null; try { j = JSON.parse(r.response.text()); } catch {}
      const ideas = (Array.isArray(j) ? j : []).filter(x => typeof x === "string" && x.trim());
      if (!ideas.length) throw new Error("leer");
      empty.forEach((k, i) => { if (ideas[i]) setDish(k, ideas[i]); });
      $("menuMsg").textContent = "Ideen eingetragen. Tipp aufs Feld, um etwas zu ändern.";
      renderMenu();
    } catch (err) {
      console.error(err);
      $("menuMsg").textContent = /overload/i.test(String(err)) ? "Die KI ist gerade überlastet. Bitte gleich nochmals versuchen." : "Das hat nicht geklappt. Bitte nochmals versuchen.";
    } finally { $("ideas").disabled = false; }
  });

  // ---------- Geburtstage ----------
  // Gespeichert nur in der geschützten Familienliste (Firestore), nie im öffentlichen Code.
  // Kopfpositionen auf dem Familienbild (Prozent), Platz 1–8 von links wie in der Liste des Nutzers.
  const HEADS = [[20.8, 21], [34.1, 20], [44.9, 20], [50.8, 4.5], [60.2, 7], [55.3, 26], [65.5, 35], [73.2, 35]];
  const bdOf = () => (Array.isArray(meta.bdays) ? meta.bdays : []).filter(b => b && b.name && /^\d{4}-\d{2}-\d{2}$/.test(b.date || ""));
  const bdNext = b => { const t = heroNow(); t.setHours(0, 0, 0, 0); const [y, m, d] = b.date.split("-").map(Number); let n = new Date(t.getFullYear(), m - 1, d); if (n < t) n = new Date(t.getFullYear() + 1, m - 1, d); return { days: Math.round((n - t) / 864e5), age: n.getFullYear() - y }; };
  const names = a => a.length === 1 ? a[0] : a.slice(0, -1).join(", ") + " und " + a[a.length - 1];
  let bdShown = "", bdSlot = null;
  // Neuer Tag (App über Mitternacht offen oder wieder geöffnet): Seite neu laden, damit Bild und Zeichen stimmen
  const dayNow = () => new Date().toDateString(); let dayLoaded = dayNow();
  const dayCheck = () => { if (dayNow() !== dayLoaded) { dayLoaded = dayNow(); location.reload(); } };
  setInterval(dayCheck, 60000); document.addEventListener("visibilitychange", () => { if (!document.hidden) dayCheck(); });
  function renderBdays() {
    const list = bdOf();
    $("bdList").innerHTML = list.length ? list.map((b, i) => { const [y, m, d] = b.date.split("-"); return `<li><span>${esc(b.name)} <span class="tag">· ${+d}.${+m}.${y}${b.pos ? ` · ${b.pos}. von links` : ""}</span></span><button class="link" type="button" data-rmbd="${i}">Entfernen</button></li>`; }).join("") : '<li class="muted">Noch keine Geburtstage eingetragen.</li>';
    // Keine Namen auf der Startseite: Zeichen direkt bei der Person auf dem Bild
    const withPos = list.filter(b => b.pos >= 1 && b.pos <= 8).map(b => ({ b, ...bdNext(b) }));
    const today = withPos.filter(x => x.days === 0).map(x => x.b), soon = withPos.filter(x => x.days > 0 && x.days <= 5);
    const HAT = '<path d="M20 4L34 40H6z" fill="#ff6b8b" stroke="#2a1a10" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 24h16M9 32h22" stroke="#ffd23f" stroke-width="3.5"/><circle cx="20" cy="5" r="4.5" fill="#ffd23f" stroke="#2a1a10" stroke-width="2"/><path d="M4 41q16 6 32 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>';
    const GIFT = n => `<path d="M8 18h24v24H8z" fill="#7ad0ff" stroke="#2a1a10" stroke-width="2.5"/><path d="M6 12h28v8H6z" fill="#4da3ff" stroke="#2a1a10" stroke-width="2.5"/><path d="M20 12v30" stroke="#ff4d6d" stroke-width="5"/><path d="M20 12c-4-8-12-6-9-1 2 2 6 1 9 1zm0 0c4-8 12-6 9-1-2 2-6 1-9 1z" fill="#ff4d6d" stroke="#2a1a10" stroke-width="2"/><circle cx="33" cy="34" r="9" fill="#fff" stroke="#2a1a10" stroke-width="2.5"/><text x="33" y="38.5" text-anchor="middle" font-size="13" font-weight="800" font-family="system-ui,sans-serif" fill="#e1251b">${n}</text>`;
    let hatHtml = today.map(b => { const [x, y] = HEADS[b.pos - 1]; return `<svg class="hat" viewBox="0 0 40 48" style="left:${x}%;top:${y}%" aria-label="Hat heute Geburtstag">${HAT}</svg>`; }).join("")
      + soon.map(({ b, days }) => { const [x, y] = HEADS[b.pos - 1]; return `<svg class="gift" viewBox="0 0 44 48" style="left:${x}%;top:${y}%" aria-label="Hat in ${days} Tagen Geburtstag">${GIFT(days)}</svg>`; }).join("");
    $("bdNote").innerHTML = today.length ? '<div class="bdcard"><b>Hurra, heute ist Geburtstag!</b><span>Alles Gueti!</span></div>' : "";
    // Eigene Geburtstagsbilder (logo-bd-<platz>-<tage>.jpg, 0 = am Geburtstag) ersetzen das ganze Bild.
    // Platz 7 und 8 teilen sich ein Bild. Fehlt ein Bild, bleiben Partyhut und Geschenk.
    const first = today.length ? { b: today[0], days: 0 } : soon.slice().sort((a, b) => a.days - b.days)[0];
    const slot = first ? (first.b.pos >= 7 ? "78" : String(first.b.pos)) + "-" + first.days : "";
    const body = document.body, img = $("logo");
    if (slot !== bdSlot) {
      bdSlot = slot;
      if (!slot) { delete body.dataset.bdimg; if (window.ezHeroSrc) img.src = window.ezHeroSrc; }
      else { const bi = new Image(), v = img.getAttribute("src").split("?")[1] || ""; bi.onload = () => { if (bdSlot !== slot) return; body.dataset.bdimg = slot; if (!window.ezHeroSrc) window.ezHeroSrc = img.src; img.src = bi.src; renderBdays(); }; bi.src = `logo-bd-${slot}.jpg?${v}`; }
    }
    if (body.dataset.bdimg) hatHtml = "";
    if ($("hats").dataset.h !== hatHtml) { $("hats").innerHTML = hatHtml; $("hats").dataset.h = hatHtml; }
    $("hero").classList.toggle("bdtop", !!hatHtml && today.some(b => b.pos === 4 || b.pos === 5));
    const key = today.map(b => b.name).join("|");
    if (key !== bdShown) { bdShown = key; window.ezFx?.(today.length ? "geburtstag" : ""); }
  }
  $("bdForm").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("bdName").value.trim().slice(0, 30), date = $("bdDate").value, pos = +$("bdPos").value || 0;
    if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { $("bdMsg").textContent = "Bitte Name und Datum eingeben."; return; }
    meta.bdays = [...bdOf(), { name, date, pos }]; saveMeta({ bdays: meta.bdays });
    $("bdName").value = ""; $("bdDate").value = ""; $("bdPos").value = "0"; $("bdMsg").textContent = `${name} ist eingetragen.`; renderBdays();
  });
  $("bdList").addEventListener("click", e => {
    const b = e.target.closest("[data-rmbd]"); if (!b) return;
    const l = bdOf(); l.splice(+b.dataset.rmbd, 1); meta.bdays = l; saveMeta({ bdays: l }); renderBdays();
  });
  // Ganze Liste einfügen: pro Zeile Name und Datum (TT.MM.JJJJ), Reihenfolge = Platz von links auf dem Bild
  $("bdPasteGo").addEventListener("click", () => {
    const lines = $("bdPaste").value.split(/\n+/).map(l => l.trim()).filter(Boolean);
    const out = [];
    lines.forEach(l => {
      const m = l.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/); if (!m) return;
      const name = l.replace(m[0], "").replace(/^(kind\s*\d+|vatt?er|mutter|mami|papi)\s*/i, "").replace(/[-:,;]/g, " ").trim().split(/\s+/).slice(-1)[0];
      if (!name) return;
      out.push({ name, date: `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`, pos: out.length + 1 <= 8 ? out.length + 1 : 0 });
    });
    if (!out.length) { $("bdMsg").textContent = "Ich habe keine Zeile mit Name und Datum gefunden."; return; }
    meta.bdays = out; saveMeta({ bdays: out }); $("bdPaste").value = "";
    $("bdMsg").textContent = `${out.length} Geburtstage gespeichert, in dieser Reihenfolge von links auf dem Bild.`; renderBdays();
  });

  // ---------- Familie ----------
  $("famBtn").addEventListener("click", () => { renderMembers(); $("invMsg").textContent = ""; $("fam").showModal(); });
  $("invForm").addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("inv").value.trim().toLowerCase();
    if (!email.includes("@") || !list) { $("invMsg").textContent = "Bitte eine gültige Mailadresse eingeben."; return; }
    try {
      await F.updateDoc(F.doc(fdb, "lists", list.id), { members: F.arrayUnion(email) });
      $("inv").value = "";
      const text = `Hallo! Ich habe dich zu unserem Frässzettu (Einkaufszettel) eingeladen. Öffne ${APP_URL} und melde dich mit ${email} an. Tipp: Danach über «Zum Home-Bildschirm» als App ablegen.`;
      $("invMsg").innerHTML = `${esc(email)} ist jetzt dabei. <a class="link" id="share" href="mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Unser Frässzettu")}&body=${encodeURIComponent(text)}">Einladung per Mail senden</a>`;
      if (navigator.share) $("share").addEventListener("click", ev => { ev.preventDefault(); navigator.share({ title: "Unser Frässzettu", text, url: APP_URL }).catch(() => { location.href = ev.target.href; }); });
    } catch (err) { console.error(err); $("invMsg").textContent = "Einladen hat nicht geklappt. Bitte nochmals versuchen."; }
  });
  $("members").addEventListener("click", async e => {
    const b = e.target.closest("[data-rm]"); if (!b || !list) return;
    try { await F.updateDoc(F.doc(fdb, "lists", list.id), { members: F.arrayRemove(b.dataset.rm) }); if (b.dataset.rm === me) $("fam").close(); }
    catch (err) { console.error(err); $("invMsg").textContent = "Das hat nicht geklappt."; }
  });
}
