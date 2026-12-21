import { firebaseConfig } from "./config.js";

const V = "13.4.0";
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const QUICK = ["Milch", "Brot", "Eier", "Butter", "Käse", "Äpfel", "Bananen", "Tomaten", "Kaffee", "Joghurt", "Teigwaren", "WC-Papier"];
const APP_URL = location.origin + location.pathname.replace(/index\.html$/, "");

function show(view) {
  for (const v of ["vLoad", "vSetup", "vLogin", "vList"]) $(v).hidden = v !== view;
  const inList = view === "vList";
  $("f").hidden = !inList; $("chips").hidden = !inList; $("famBtn").hidden = !inList;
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
  const [{ initializeApp }, A, F] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
  ]);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  auth.languageCode = "de";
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
    unsubItems = F.onSnapshot(itemsCol(), snap => {
      const m = new Map();
      snap.docs.forEach(d => { const x = d.data(); if (x?.name) m.set(d.id, { ...x, id: d.id }); });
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
      : `<span class="txt" data-edit="${id}">${esc(it.name)}${it.qty ? `<em>${esc(it.qty)}</em>` : ""}${it.by && it.byMail !== me ? `<small>${esc(it.by)}</small>` : ""}</span>`;
    return `<li class="${it.done ? "done" : ""}"><button class="chk" data-t="${id}" aria-label="${it.done ? "Wieder offen" : "Abhaken"}: ${esc(it.name)}"><span>${it.done ? "✓" : ""}</span></button>${txt}<button class="del" data-d="${id}" aria-label="Löschen: ${esc(it.name)}">×</button></li>`;
  }
  function render() {
    const all = [...items.values()];
    const open = all.filter(i => !i.done).sort((a, b) => a.at - b.at);
    const done = all.filter(i => i.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
    $("open").innerHTML = open.map(row).join("");
    $("done").innerHTML = done.map(row).join("");
    $("doneH").hidden = !done.length; $("clear").hidden = !done.length;
    $("empty").hidden = !loaded || all.length > 0;
    $("count").innerHTML = !loaded ? "" : open.length ? `<b>${open.length}</b> Artikel offen` : all.length ? "<b>Alles im Korb!</b>" : "";
    $("sub").textContent = open.length ? "Was brauchen wir noch?" : "Was brauchen wir?";
    const have = new Set(open.map(i => i.name.toLowerCase()));
    $("chips").innerHTML = QUICK.filter(q => !have.has(q.toLowerCase())).map(q => `<button type="button" data-q="${esc(q)}">+ ${esc(q)}</button>`).join("");
    if (editing) { const e = document.getElementById("e-" + editing); if (e && document.activeElement !== e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }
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
    const ex = [...items.values()].find(i => i.name.toLowerCase() === name.toLowerCase());
    if (ex) { put({ ...ex, done: false, doneAt: 0, qty: qty || ex.qty, at: ex.done ? Date.now() : ex.at }); return; }
    put({ id: uid(), name, qty, done: false, doneAt: 0, at: Date.now(), by: meName, byMail: me });
  }
  const split = v => { const m = v.split(/\s*·\s*/); return { name: m[0] || "", qty: m.slice(1).join(" ") }; };
  function toast(msg, l) { lastDel = l; $("tmsg").textContent = msg; $("toast").classList.add("on"); clearTimeout(tt); tt = setTimeout(() => $("toast").classList.remove("on"), 5000); }

  $("f").addEventListener("submit", e => { e.preventDefault(); add($("name").value, $("qty").value); $("name").value = ""; $("qty").value = ""; $("name").focus(); });
  $("chips").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (b) add(b.dataset.q); });
  $("vList").addEventListener("click", e => {
    const t = e.target.closest("[data-t]"), d = e.target.closest("[data-d]"), ed = e.target.closest("[data-edit]");
    if (t) { const it = items.get(t.dataset.t); if (it) put({ ...it, done: !it.done, doneAt: it.done ? 0 : Date.now() }); }
    else if (d) { const it = items.get(d.dataset.d); if (it) { drop(it.id); toast(`«${it.name}» gelöscht`, [it]); } }
    else if (ed) { editing = ed.dataset.edit; render(); }
  });
  function finishEdit(save) {
    const id = editing; if (!id) return; const e = document.getElementById("e-" + id); editing = null;
    const it = items.get(id);
    if (save && e && it) { const { name, qty } = split(e.value); if (name.trim() && (name.trim() !== it.name || qty.trim() !== (it.qty || ""))) { put({ ...it, name: name.trim(), qty: qty.trim() }); return; } }
    render();
  }
  document.addEventListener("keydown", e => { if (e.target.id?.startsWith("e-")) { if (e.key === "Enter") finishEdit(true); if (e.key === "Escape") finishEdit(false); } });
  document.addEventListener("focusout", e => { if (e.target.id?.startsWith("e-")) setTimeout(() => finishEdit(true), 0); });
  $("clear").addEventListener("click", () => { const d = [...items.values()].filter(i => i.done); d.forEach(i => drop(i.id)); toast(`${d.length} erledigte gelöscht`, d); });
  $("undo").addEventListener("click", () => { lastDel.forEach(put); lastDel = []; $("toast").classList.remove("on"); });

  // ---------- Familie ----------
  $("famBtn").addEventListener("click", () => { renderMembers(); $("invMsg").textContent = ""; $("fam").showModal(); });
  $("invForm").addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("inv").value.trim().toLowerCase();
    if (!email.includes("@") || !list) { $("invMsg").textContent = "Bitte eine gültige Mailadresse eingeben."; return; }
    try {
      await F.updateDoc(F.doc(fdb, "lists", list.id), { members: F.arrayUnion(email) });
      $("inv").value = "";
      const text = `Hallo! Ich habe dich zu unserem Einkaufszettel eingeladen. Öffne ${APP_URL} und melde dich mit ${email} an. Tipp: Danach über «Zum Home-Bildschirm» als App ablegen.`;
      $("invMsg").innerHTML = `${esc(email)} ist jetzt dabei. <a class="link" id="share" href="mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Unser Einkaufszettel")}&body=${encodeURIComponent(text)}">Einladung per Mail senden</a>`;
      if (navigator.share) $("share").addEventListener("click", ev => { ev.preventDefault(); navigator.share({ title: "Unser Einkaufszettel", text, url: APP_URL }).catch(() => { location.href = ev.target.href; }); });
    } catch (err) { console.error(err); $("invMsg").textContent = "Einladen hat nicht geklappt. Bitte nochmals versuchen."; }
  });
  $("members").addEventListener("click", async e => {
    const b = e.target.closest("[data-rm]"); if (!b || !list) return;
    try { await F.updateDoc(F.doc(fdb, "lists", list.id), { members: F.arrayRemove(b.dataset.rm) }); if (b.dataset.rm === me) $("fam").close(); }
    catch (err) { console.error(err); $("invMsg").textContent = "Das hat nicht geklappt."; }
  });
}
