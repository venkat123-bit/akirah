/* =====================================================
   chat.js - private chat (Firebase Realtime Database)
   Features: live messages, photos, edit/delete, reply,
   emoji reactions, sent/seen ticks.
   ===================================================== */
(async function () {
  document.documentElement.style.visibility = "visible";
  const LEAVE_TO = "./";
  // disguise the address: show a random-looking code instead of "bookmarks.html".
  // (reloading that address goes through 404.html, which sends you back to the stories)
  try {
    const rnd = Array.from(crypto.getRandomValues(new Uint8Array(6))).map(b => b.toString(16).padStart(2, "0")).join("");
    history.replaceState(null, "", "./" + rnd);
  } catch (e) {}

  const firebaseConfig = {
    apiKey: "AIzaSyCKi-pjT--QKFxRwtK4VMCwdJw03lqXezw",
    authDomain: "akirah-8079c.firebaseapp.com",
    databaseURL: "https://akirah-8079c-default-rtdb.firebaseio.com",
    projectId: "akirah-8079c",
    appId: "1:142976003482:web:d215d3e4e540c162251e23"
  };
  firebase.initializeApp(firebaseConfig);
  const db = firebase.database();

  /* ---------- login + secret chat key (handed over by the unlock page, kept in memory only) ---------- */
  let gate = null;
  try { gate = JSON.parse(sessionStorage.getItem("gate") || "null"); } catch (e) {}
  sessionStorage.removeItem("gate");
  if (!gate || !gate.token || !gate.key) { location.replace(LEAVE_TO); return; }
  try {
    await firebase.auth().setPersistence(firebase.auth.Auth.Persistence.NONE);
    await firebase.auth().signInWithCustomToken(gate.token);
  } catch (e) { throw new Error("Login failed: " + (e && (e.code || e.message))); }
  await Secure.setKey(gate.key);
  const notify = { url: gate.url, ping: gate.ping };
  gate = null;

  // small cache so a big photo is not decrypted again on every tiny update (seen ticks, reactions…)
  const decCache = new Map();
  async function dec1(c) {
    if (decCache.has(c)) return decCache.get(c);
    const x = await Secure.dec(c);
    decCache.set(c, x);
    if (decCache.size > 300) decCache.delete(decCache.keys().next().value);
    return x;
  }
  const PKEYS = ["name", "user", "text", "image", "file", "once", "replyTo", "edited"];   // these live inside the encrypted part

  const $ = id => document.getElementById(id);
  function deviceId() {
    let id = localStorage.getItem("device_id");
    if (!id) { id = Math.random().toString(36).slice(2); localStorage.setItem("device_id", id); }
    return id;
  }
  const legacy = deviceId();                       // this phone/browser
  let myName = localStorage.getItem("chat_name") || "";
  // Who you are = your name, not your device. The same name on two devices is the same person.
  // In the database that name is only a scrambled id (keyed hash), never the name itself.
  const oldId = n => { const k = (n || "").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, ""); return k ? "n_" + k : legacy; };   // ids from older versions
  let me = myName ? await Secure.hid(myName) : legacy;
  let oldMe = oldId(myName);
  let myNameEnc = myName ? await Secure.enc({ n: myName }) : null;
  const isMine = m => m.name === me || m.name === legacy || m.name === oldMe;
  const isMeId = n => n === me || n === legacy || n === oldMe;
  const store = new Map();            // key -> message data
  const EMOJIS = ["❤️", "😂", "👍", "😮", "😢", "🙏"];

  /* ---------- leave ---------- */
  let leaving = false;
  const leave = () => {
    if (leaving) return; leaving = true;
    const go = () => { try { firebase.auth().signOut(); } catch (e) {} location.replace(LEAVE_TO); };
    // say "offline" while we are still logged in, then go
    try { Promise.race([myPres.update({ n: myNameEnc, online: false, typing: false, last: firebase.database.ServerValue.TIMESTAMP }), new Promise(r => setTimeout(r, 900))]).then(go, go); } catch (e) { go(); }
  };
  $("hideBtn").onclick = leave;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && $("nameOverlay").classList.contains("hidden") && $("sv").classList.contains("hidden") && $("sc").classList.contains("hidden")) leave(); });

  /* ---------- name ---------- */
  function paintName() { $("nameText").textContent = myName; $("meAvatar").textContent = (myName[0] || "?").toUpperCase(); }
  function askName() { $("nameInput").value = myName; $("nameOverlay").classList.remove("hidden"); $("nameInput").focus(); }
  // tell the owner (a push notification) that someone opened the chat - once per visit, once a name is known
  let announced = false;
  function announce() {
    if (announced || !myName || !notify.url || !notify.ping) return;
    announced = true;
    try { fetch(notify.url + "/opened", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ping: notify.ping, name: myName }) }).catch(() => {}); } catch (e) {}
  }
  async function saveName() {
    const v = $("nameInput").value.trim();
    if (!v) return;
    myName = v; localStorage.setItem("chat_name", v); paintName();
    $("nameOverlay").classList.add("hidden");
    announce();
    const nid = await Secure.hid(v);
    myNameEnc = await Secure.enc({ n: v }); oldMe = oldId(v);
    if (nid !== me) { me = nid; if (typeof switchIdentity === "function") switchIdentity(); }
    else if (typeof setPresence === "function") setPresence({});
  }
  $("nameChip").onclick = askName;
  $("nameSave").onclick = saveName;
  $("nameInput").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); saveName(); } });
  if (!myName) askName(); else { paintName(); announce(); }

  /* ---------- helpers ---------- */
  const colors = ["#ffb86b", "#7dd3fc", "#f9a8d4", "#c4b5fd", "#86efac", "#fde68a", "#fca5a5"];
  function colorFor(name) { let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0; return colors[Math.abs(h) % colors.length]; }
  const fmtTime = t => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
  function dayLabel(t) {
    const d = new Date(t), now = new Date(), y = new Date(); y.setDate(now.getDate() - 1);
    if (d.toDateString() === now.toDateString()) return "Today";
    if (d.toDateString() === y.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }
  const toBottom = () => window.scrollTo(0, document.body.scrollHeight);
  const authorOf = m => isMine(m) ? (myName || "You") : (m.user || "Friend");
  const snippetOf = m => m.text ? m.text.slice(0, 70) : m.file ? "📄 " + m.file.name : m.once ? "👁 Photo" : "📷 Photo";

  // keep the last message clear of the bottom bar (it grows when a reply is shown)
  if (window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty("--dock", $("dock").offsetHeight + "px")).observe($("dock"));

  /* ---------- 3D touches ---------- */
  let booted = false; setTimeout(() => { booted = true; }, 2500);       // only new messages animate in, not the whole history
  // an emoji that rises from a message while spinning in 3D
  function fly(emoji, anchor) {
    const r = (anchor || $("messages")).getBoundingClientRect();
    const n = emoji === "❤️" ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const e = el("div", "fly", emoji);
      e.style.left = (r.left + r.width * (0.3 + Math.random() * 0.4)) + "px";
      e.style.top = (r.top + r.height / 2) + "px";
      e.style.animationDelay = (i * 0.13) + "s";
      e.style.setProperty("--dx", (Math.random() * 90 - 45) + "px");
      e.style.setProperty("--spin", (540 + Math.random() * 540) + "deg");
      document.body.appendChild(e);
      setTimeout(() => e.remove(), 2000);
    }
  }

  /* ---------- reactions ---------- */
  function react(key, emoji) {
    const m = store.get(key); if (!m) return;
    const ref = db.ref("messages/" + key + "/reactions/" + me);
    if (m.reactions && m.reactions[me] === emoji) ref.remove(); else { ref.set(emoji); fly(emoji, find(key)); }
  }

  /* ---------- reply ---------- */
  let replyTo = null;
  function startReply(key) {
    const m = store.get(key); if (!m) return;
    replyTo = { key, user: authorOf(m), text: snippetOf(m) };
    $("replyName").textContent = "Replying to " + replyTo.user;
    $("replySnip").textContent = replyTo.text;
    $("replyBar").classList.remove("hidden");
    $("text").focus();
  }
  function cancelReply() { replyTo = null; $("replyBar").classList.add("hidden"); }
  $("replyCancel").onclick = cancelReply;
  function jumpTo(key) {
    const d = find(key); if (!d) return;
    d.scrollIntoView({ block: "center", behavior: "smooth" });
    d.classList.add("flash"); setTimeout(() => d.classList.remove("flash"), 1100);
  }

  /* ---------- seen ticks ---------- */
  const unseen = new Set();
  function flushSeen() {
    if (document.visibilityState !== "visible") return;
    unseen.forEach(k => db.ref("messages/" + k).update({ seen: true, seenAt: Date.now() }));
    unseen.clear();
  }
  document.addEventListener("visibilitychange", flushSeen);

  /* ---------- bubbles ---------- */
  let lastDay = "";
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function fill(d, key, m) {
    store.set(key, m);
    d.innerHTML = "";
    const mine = isMine(m);
    d.className = "msg " + (mine ? "me" : "other");

    const dots = el("button", "dots", "⋮"); dots.type = "button"; dots.setAttribute("aria-label", "Message options");
    dots.onclick = () => openSheet(key);
    d.appendChild(dots);

    if (m.replyTo) {
      const q = el("div", "quote");
      q.append(el("b", "", m.replyTo.user || "Friend"), el("span", "", m.replyTo.text || ""));
      q.onclick = () => jumpTo(m.replyTo.key);
      d.appendChild(q);
    }
    if (!mine) { const who = el("span", "who", m.user || "Friend"); who.style.color = colorFor(m.user || "Friend"); d.appendChild(who); }
    if (m.text) d.appendChild(el("div", "txt", m.text));
    if (m.once) {
      const o = el("div", "once");
      if (m.onceOpened) { o.classList.add("done"); o.appendChild(el("span", "ic", "👁")); const i = el("span"); i.appendChild(el("b", "", "Photo")); i.appendChild(el("small", "", "Opened" + (m.openedAt ? " · " + fmtTime(m.openedAt) : ""))); o.appendChild(i); }
      else if (mine) { o.classList.add("wait"); o.appendChild(el("span", "ic", "👁")); const i = el("span"); i.appendChild(el("b", "", "View-once photo")); i.appendChild(el("small", "", "Not opened yet")); o.appendChild(i); }
      else { o.classList.add("open"); o.appendChild(el("span", "ic", "👁")); const i = el("span"); i.appendChild(el("b", "", "Photo")); i.appendChild(el("small", "", "Tap to view · once only")); o.appendChild(i); o.onclick = () => { if (o.classList.contains("flipout")) return; o.classList.add("flipout"); setTimeout(() => openOnce(key, m), 260); }; }
      d.appendChild(o);
    } else if (m.image) {
      const img = el("img", "pic"); img.alt = "photo"; img.src = m.image;
      img.onclick = () => { $("viewerImg").src = m.image; $("viewer").classList.remove("hidden"); };
      d.appendChild(img);
    }
    if (m.file) {
      const a = el("a", "doc"); a.href = m.file.data; a.download = m.file.name;
      const ic = /pdf/i.test(m.file.name) ? "📕" : /xls|csv/i.test(m.file.name) ? "📗" : /ppt/i.test(m.file.name) ? "📙" : /zip/i.test(m.file.name) ? "🗜️" : "📄";
      a.appendChild(el("span", "ic", ic));
      const info = el("span"); info.appendChild(el("span", "nm", m.file.name)); info.appendChild(el("small", "", fmtSize(m.file.size) + " · tap to download"));
      a.appendChild(info); d.appendChild(a);
    }

    // reactions, grouped like "❤️ 2"
    if (m.reactions) {
      const counts = {};
      Object.values(m.reactions).forEach(e => counts[e] = (counts[e] || 0) + 1);
      const row = el("div", "rx");
      Object.keys(counts).forEach(e => {
        const p = el("button", "rpill" + (m.reactions[me] === e ? " mine" : ""), e + (counts[e] > 1 ? " " + counts[e] : ""));
        p.type = "button"; p.onclick = () => react(key, e); row.appendChild(p);
      });
      d.appendChild(row);
    }

    const meta = el("div", "meta");
    if (m.edited) meta.appendChild(el("span", "edited", "edited"));
    if (m.time) meta.appendChild(el("span", "", fmtTime(m.time)));
    if (mine) meta.appendChild(el("span", "tick" + (m.seen ? " seen" : ""), m.seen ? "✓✓" : "✓"));
    d.appendChild(meta);

    // double-tap = ❤️
    d.onclick = e => {
      if (e.target.closest("button, img, .quote")) return;
      const now = Date.now();
      if (now - (d._t || 0) < 320) { react(key, "❤️"); d._t = 0; } else d._t = now;
    };
    // swipe right = reply
    let sx = 0, sy = 0, dx = 0;
    let lp = null, lpDone = false;                     // long-press -> just the emoji bar
    const lpCancel = () => { if (lp) { clearTimeout(lp); lp = null; } };
    d.ontouchstart = e => {
      const t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; lpDone = false; lpCancel();
      if (e.target.closest("button, a")) return;
      lp = setTimeout(() => { lp = null; lpDone = true; d._t = 0; if (navigator.vibrate) { try { navigator.vibrate(15); } catch (x) {} } showReactBar(key, d); }, 420);
    };
    d.oncontextmenu = e => { e.preventDefault(); if (!lpDone) showReactBar(key, d); };      // right-click on a laptop
    d.ontouchmove = e => { const t = e.touches[0]; dx = t.clientX - sx; if (Math.abs(dx) > 8 || Math.abs(t.clientY - sy) > 8) lpCancel(); if (lpDone) return; if (Math.abs(t.clientY - sy) > Math.abs(dx)) return; if (dx > 0 && dx < 90) d.style.transform = "perspective(700px) translateX(" + dx + "px) rotateY(" + (-dx / 4) + "deg)"; };
    d.ontouchend = e => { lpCancel(); if (lpDone) { if (e.cancelable) e.preventDefault(); d.style.transform = ""; dx = 0; return; } if (dx > 60) startReply(key); d.style.transform = ""; dx = 0; };
  }

  function addBubble(key, m) {
    const box = $("messages");
    if (m.time) {
      const day = new Date(m.time).toDateString();
      if (day !== lastDay) { lastDay = day; box.appendChild(el("div", "day", dayLabel(m.time))); }
    }
    const d = document.createElement("div");
    d.dataset.key = key;
    fill(d, key, m);
    if (booted) d.classList.add("fresh");
    box.appendChild(d);
    toBottom();
    if (!isMine(m) && !m.seen) { unseen.add(key); flushSeen(); }
  }
  const find = key => document.querySelector('#messages [data-key="' + key + '"]');

  let viewerOnce = false;
  const closeViewer = () => { viewerOnce = false; $("viewer").classList.add("hidden"); $("viewerNote").classList.add("hidden"); $("viewerImg").classList.remove("flipin", "flipbk"); $("viewerImg").src = ""; };
  $("viewer").onclick = () => {
    if (!viewerOnce) return closeViewer();
    $("viewerImg").classList.remove("flipin"); $("viewerImg").classList.add("flipbk");      // flips back like a card
    setTimeout(closeViewer, 280);
  };
  $("viewerImg").addEventListener("contextmenu", e => e.preventDefault());
  $("viewerImg").draggable = false;
  // view-once: show it from memory, and delete the picture from the database straight away
  async function rewrite(key, patch, meta) {          // re-encrypt a message with some changes
    const m = store.get(key); if (!m) return;
    const p = {};
    PKEYS.forEach(k => { if (m[k] !== undefined) p[k] = m[k]; });
    Object.assign(p, patch);
    Object.keys(p).forEach(k => { if (p[k] === null || p[k] === undefined) delete p[k]; });
    const upd = Object.assign({ c: await Secure.enc(p) }, meta || {});
    PKEYS.forEach(k => { upd[k] = null; });             // wipe any old readable copies
    await db.ref("messages/" + key).update(upd);
  }
  function openOnce(key, m) {
    const data = m.image;
    if (!data) return;
    rewrite(key, { image: null }, { onceOpened: true, openedAt: Date.now() });
    viewerOnce = true;
    $("viewerImg").classList.remove("flipbk", "flipin"); void $("viewerImg").offsetWidth; $("viewerImg").classList.add("flipin");
    $("viewerImg").src = data;
    $("viewerNote").classList.remove("hidden");
    $("viewer").classList.remove("hidden");
  }

  /* ---------- message options ---------- */
  /* ---------- press and hold: only the emojis pop up ---------- */
  let rbar = null;
  function closeReactBar() { if (rbar) { rbar.remove(); rbar = null; } }
  function showReactBar(key, bubble) {
    const m = store.get(key); if (!m) return;
    closeReactBar();
    const wrap = el("div", "rbar-bg");
    const bar = el("div", "rbar");
    EMOJIS.forEach((e, i) => {
      const b = el("button", m.reactions && m.reactions[me] === e ? "on" : "", e); b.type = "button";
      b.style.animationDelay = (i * 0.035) + "s";
      b.onclick = ev => { ev.stopPropagation(); closeReactBar(); react(key, e); };
      bar.appendChild(b);
    });
    const more = el("button", "more", "⋯"); more.type = "button"; more.setAttribute("aria-label", "More options");
    more.onclick = ev => { ev.stopPropagation(); closeReactBar(); openSheet(key); };
    bar.appendChild(more);
    wrap.appendChild(bar);
    const born = Date.now();
    wrap.onclick = () => { if (Date.now() - born > 450) closeReactBar(); };      // ignore the tap that ends the long-press
    wrap.addEventListener("touchmove", closeReactBar, { passive: true });
    document.body.appendChild(wrap);
    rbar = wrap;
    const r = bubble.getBoundingClientRect(), bw = bar.offsetWidth, bh = bar.offsetHeight;
    let left = r.left + r.width / 2 - bw / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - bw - 8));
    let top = r.top - bh - 10;
    if (top < 70) top = Math.min(r.bottom + 10, window.innerHeight - bh - 70);
    bar.style.left = left + "px"; bar.style.top = top + "px";
    bubble.classList.add("flash"); setTimeout(() => bubble.classList.remove("flash"), 700);
  }
  window.addEventListener("scroll", closeReactBar, { passive: true });

  function openSheet(key) {
    const m = store.get(key); if (!m) return;
    const box = $("sheetBox"); box.innerHTML = "";

    const row = el("div", "emojis");
    EMOJIS.forEach(e => {
      const b = el("button", m.reactions && m.reactions[me] === e ? "on" : "", e); b.type = "button";
      b.onclick = () => { closeSheet(); react(key, e); };
      row.appendChild(b);
    });
    box.appendChild(row);

    // only the sender sees who has seen the message, and when
    if (isMine(m)) {
      box.appendChild(el("div", "seeninfo", m.seen
        ? "👁 Seen" + (m.seenAt ? " · " + fmtTime(m.seenAt) : "")
        : "✓ Sent · not seen yet"));
    }

    const add = (label, fn, cls) => { const b = el("button", cls || "", label); b.type = "button"; b.onclick = () => { closeSheet(); fn(); }; box.appendChild(b); };
    add("↩️  Reply", () => startReply(key));
    if (m.text) add("📋  Copy", () => navigator.clipboard && navigator.clipboard.writeText(m.text));
    if (isMine(m)) {
      if (m.text) add("✏️  Edit", () => {
        const t = prompt("Edit message", m.text);
        if (t !== null && t.trim() && t.trim() !== m.text) rewrite(key, { text: t.trim(), edited: true });
      });
      add("🗑️  Delete for everyone", () => { if (confirm("Delete this message for everyone?")) db.ref("messages/" + key).remove(); }, "danger");
    }
    $("sheet").classList.remove("hidden");
  }
  function closeSheet() { $("sheet").classList.add("hidden"); }
  $("sheet").onclick = closeSheet;
  $("sheetBox").onclick = e => e.stopPropagation();

  /* ---------- live messages ---------- */
  // decrypt one at a time so messages always appear in the right order
  let chain = Promise.resolve();
  const queue = fn => { chain = chain.then(fn).catch(e => console.error(e)); };
  async function decodeMsg(v) {
    if (!v || !v.c) return v;                         // older plain message (gets encrypted below)
    const p = await dec1(v.c), o = Object.assign({}, v); delete o.c;
    if (!p) { o.text = "🔒 Can't unlock this message"; o.name = "?"; o.user = "?"; return o; }
    return Object.assign(o, p);
  }
  async function migrate(key, v) {                    // old plain message -> encrypted
    try {
      const p = { name: v.user ? await Secure.hid(v.user) : v.name, user: v.user, text: v.text, image: v.image, file: v.file, once: v.once, replyTo: v.replyTo, edited: v.edited };
      const upd = { c: await Secure.enc(p) };
      PKEYS.forEach(k => { upd[k] = null; });
      await db.ref("messages/" + key).update(upd);
    } catch (e) {}
  }
  const isPlain = v => v && !v.c && (v.text || v.image || v.file || v.user);
  const ref = db.ref("messages").limitToLast(50);
  ref.on("child_added", s => { const k = s.key, v = s.val(); queue(async () => { addBubble(k, await decodeMsg(v)); if (isPlain(v)) migrate(k, v); }); });
  ref.on("child_changed", s => { const k = s.key, v = s.val(); queue(async () => {
    const d = find(k); if (!d) return;
    const before = (store.get(k) || {}).reactions || {}, nm = await decodeMsg(v);
    fill(d, k, nm);
    Object.keys(nm.reactions || {}).forEach(id => { if (!isMeId(id) && before[id] !== nm.reactions[id]) fly(nm.reactions[id], d); });
  }); });
  ref.on("child_removed", s => { const k = s.key; queue(async () => { const d = find(k); store.delete(k); if (d) d.remove(); }); });
  // one-time: encrypt any older plain messages beyond the 50 shown
  if (!localStorage.getItem("mig_e2e")) {
    setTimeout(() => db.ref("messages").once("value").then(async s => {
      const all = s.val() || [];
      for (const k of Object.keys(all)) if (isPlain(all[k])) await migrate(k, all[k]);
      localStorage.setItem("mig_e2e", "1");
    }).catch(() => {}), 4000);
  }

  /* ---------- online / typing ---------- */
  // presence/<person>/<device> so two devices of the same person never clash
  let myPres = db.ref("presence/" + me + "/" + legacy);
  let typingTimer = null, isTyping = false;
  function setPresence(extra) { myPres.update(Object.assign({ n: myNameEnc, name: null }, extra)); }
  const NOW = () => firebase.database.ServerValue.TIMESTAMP;
  const goOnline = () => setPresence({ online: document.visibilityState === "visible", typing: false, last: NOW() });
  function armPresence() {
    myPres.onDisconnect().update({ online: false, typing: false, last: firebase.database.ServerValue.TIMESTAMP });
    goOnline();
    // tidy up the old one-per-device entry from earlier versions
    if (legacy !== me) db.ref("presence/" + legacy).remove();
    if (oldMe !== me && oldMe !== legacy) db.ref("presence/" + oldMe).remove();
  }
  db.ref(".info/connected").on("value", s => { if (s.val()) armPresence(); });
  function switchIdentity() {
    myPres.onDisconnect().cancel(); myPres.remove();
    myPres = db.ref("presence/" + me + "/" + legacy);
    armPresence();
    store.forEach((m, k) => { const d = find(k); if (d) fill(d, k, m); });   // re-colour my bubbles
    paintStories();
    paintStatus();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") goOnline();
    else setPresence({ online: false, typing: false, last: NOW() });
  });
  window.addEventListener("pagehide", () => setPresence({ online: false, typing: false, last: NOW() }));
  // heartbeat: while the chat is open and visible, say "still here" every 30 s (so a crashed/closed tab quickly shows offline)
  setInterval(() => { if (document.visibilityState === "visible" && !leaving) setPresence({ online: true, last: NOW() }); }, 30000);
  let skew = 0; db.ref(".info/serverTimeOffset").on("value", v => { skew = v.val() || 0; });
  const STALE = 100 * 1000;                           // no heartbeat for this long = offline
  const fresh = o => (Date.now() + skew) - (o.last || 0) < STALE;
  function setTyping(v) { if (isTyping !== v) { isTyping = v; setPresence({ typing: v, online: true }); } }
  $("text").addEventListener("input", () => {
    if (!$("text").value) { clearTimeout(typingTimer); setTyping(false); return; }
    setTyping(true);
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => setTyping(false), 2500);
  });

  const statusEl = $("status");
  let others = {};
  // everyone except me: people who have been online and/or sent messages (devices merged by name)
  function people() {
    const map = {}, mineName = (myName || "").trim().toLowerCase();
    const put = (name, o, fromPresence) => {
      name = (name || "").trim(); if (!name) return;
      const k = name.toLowerCase(); if (k === mineName) return;          // that's me on another device
      const p = map[k] || (map[k] = { name: name, online: false, typing: false, last: 0, seen: false });
      const on = o.online && (!fromPresence || fresh(o));
      if (on) p.online = true;
      if (on && o.typing) p.typing = true;
      if ((o.last || 0) > p.last) p.last = o.last;
      if (fromPresence) p.seen = true;
    };
    Object.keys(others).forEach(id => {
      if (isMeId(id)) return;
      const v = others[id] || {};
      const nested = v.online === undefined && v.last === undefined && v.name === undefined;
      (nested ? Object.values(v) : [v]).forEach(d => { if (d && typeof d === "object") put(d.name, d, true); });
    });
    store.forEach(m => { if (!isMine(m)) put(m.user, { last: m.time }, false); });
    let list = Object.keys(map).map(k => map[k]);
    // an unnamed placeholder is only shown when nobody else is known
    const named = list.filter(p => p.name.toLowerCase() !== "friend");
    if (named.length) list = named;
    return list.sort((a, b) => (b.typing - a.typing) || (b.online - a.online) || (b.last - a.last));
  }
  const lastText = p => p.typing ? "typing…" : p.online ? "online" : p.last ? (p.seen ? "last seen " : "last message ") + fmtTime(p.last) : "not seen yet";
  function paintStatus() {
    const list = people();
    if (!list.length) { statusEl.className = ""; statusEl.innerHTML = ""; return; }
    const p = list[0];
    statusEl.className = (p.typing ? "typing" : p.online ? "online" : "off") + " tap";
    statusEl.textContent = "";
    statusEl.appendChild(el("span", "orb"));
    statusEl.appendChild(document.createTextNode(p.name + " · " + lastText(p) + (list.length > 1 ? "  ▾ +" + (list.length - 1) : "  ▾")));
  }
  // tap the status line: everyone and when they were last seen
  statusEl.onclick = () => {
    const list = people(); if (!list.length) return;
    const box = $("sheetBox"); box.innerHTML = "";
    const w = el("div", "people");
    w.appendChild(el("div", "ph", "People in this chat"));
    list.forEach(p => {
      const r = el("div", "prow");
      const av = el("span", "pav", p.name[0].toUpperCase()); av.style.background = colorFor(p.name);
      if (p.online) av.classList.add("on");
      const info = el("span", "pinfo"); info.appendChild(el("b", "", p.name));
      const st = el("small", p.typing ? "typing" : p.online ? "online" : "", lastText(p)); info.appendChild(st);
      r.append(av, info); w.appendChild(r);
    });
    box.appendChild(w);
    $("sheet").classList.remove("hidden");
  };
  setInterval(paintStatus, 5000);
  async function decDev(d) {
    if (!d || typeof d !== "object") return d;
    const o = Object.assign({}, d);
    if (d.n) { const x = await dec1(d.n); o.name = x && x.n || undefined; }
    delete o.n; return o;
  }
  async function decPres(val) {
    const out = {};
    for (const id of Object.keys(val)) {
      const v = val[id] || {};
      if (v.online !== undefined || v.last !== undefined || v.name !== undefined || v.n !== undefined) out[id] = await decDev(v);
      else { const o = {}; for (const k of Object.keys(v)) o[k] = await decDev(v[k]); out[id] = o; }
    }
    return out;
  }
  let pchain = Promise.resolve();
  db.ref("presence").on("value", s => { const val = s.val() || {}; pchain = pchain.then(async () => { others = await decPres(val); paintStatus(); }).catch(e => console.error(e)); });

  /* ---------- sending ---------- */
  async function send(extra) {
    const p = Object.assign({ name: me, user: myName }, extra);
    if (replyTo) { p.replyTo = replyTo; cancelReply(); }
    db.ref("messages").push({ time: Date.now(), c: await Secure.enc(p) });
  }
  $("composer").addEventListener("submit", e => {
    e.preventDefault();
    const text = $("text").value.trim();
    if (!text) return;
    send({ text });
    $("text").value = "";
    clearTimeout(typingTimer); setTyping(false);
  });

  const fmtSize = n => n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
  // Photos are shrunk (max 800px, JPEG) so they fit in the free database.
  function sendPhoto(f, once) {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, 800 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        send(once ? { image: c.toDataURL("image/jpeg", 0.7), once: true } : { image: c.toDataURL("image/jpeg", 0.7) });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(f);
  }
  // Documents are stored as-is, so keep them small (max 1 MB) to protect the free database.
  const DOC_MAX = 1024 * 1024;
  function sendDoc(f) {
    if (!f) return;
    if (f.size > DOC_MAX) { alert("That file is " + fmtSize(f.size) + ". Please send files under 1 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => send({ file: { name: f.name.slice(0, 60), size: f.size, data: reader.result } });
    reader.readAsDataURL(f);
  }
  $("file").onchange = function () { sendPhoto(this.files[0], false); this.value = ""; };
  $("onceFile").onchange = function () { sendPhoto(this.files[0], true); this.value = ""; };
  $("camFile").onchange = function () { sendPhoto(this.files[0], false); this.value = ""; };
  $("docFile").onchange = function () { sendDoc(this.files[0]); this.value = ""; };

  // the "+" button opens: Document / Photo / Camera
  $("attachBtn").onclick = () => {
    const box = $("sheetBox"); box.innerHTML = "";
    const wrap = el("div", "attach");
    [["📄  Document", "docFile"], ["🖼️  Photo", "file"], ["📷  Camera", "camFile"], ["👁  View-once photo", "onceFile"]].forEach(([label, id]) => {
      const b = el("button", "", label); b.type = "button";
      b.onclick = () => { closeSheet(); $(id).click(); };
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
    $("sheet").classList.remove("hidden");
  };


  /* ---------- status (disappears after 24 hours) ---------- */
  const DAY = 24 * 60 * 60 * 1000, SHOW_MS = 5000;
  const BGS = ["#128c7e", "#7b2ff7", "#e5405e", "#2b6cb0", "#d97706", "#0f766e", "#334155", "#be185d"];
  let statuses = {};
  const live = () => Object.keys(statuses).map(k => Object.assign({ key: k }, statuses[k])).filter(x => Date.now() - x.time < DAY).sort((a, b) => a.time - b.time);
  const grouped = () => { const g = {}; live().forEach(x => (g[x.name] = g[x.name] || []).push(x)); return g; };
  const viewed = x => !!(x.views && (x.views[me] || x.views[oldMe]));

  function paintStories() {
    const box = $("stories"); box.innerHTML = "";
    const g = grouped();
    const mine = (g[me] || []).concat(legacy !== me ? (g[legacy] || []) : [], oldMe !== me && oldMe !== legacy ? (g[oldMe] || []) : []).sort((a, b) => a.time - b.time);
    const mk = (label, ring, faceTxt, faceBg, onTap) => {
      const b = el("button", "st"); b.type = "button";
      const r = el("div", "ring " + ring), f = el("div", "face", faceTxt);
      f.style.background = faceBg; r.appendChild(f); b.appendChild(r);
      b.appendChild(el("span", "lbl", label)); b.onclick = onTap; return b;
    };
    const myLast = mine[mine.length - 1];
    const me1 = mk("My status", mine.length ? "mine" : "none", (myName[0] || "?").toUpperCase(), "linear-gradient(135deg,#1fa1a1,#2a6fd6)", () => mine.length ? openStatus("__mine") : openCompose());
    if (myLast && myLast.image) { const f = me1.querySelector(".face"); f.textContent = ""; f.style.background = "url(" + myLast.image + ") center/cover"; }
    const plus = el("span", "plus", "+"); plus.onclick = e => { e.stopPropagation(); openCompose(); }; me1.appendChild(plus);
    box.appendChild(me1);
    Object.keys(g).filter(k => !isMeId(k))
      .sort((a, b) => g[b][g[b].length - 1].time - g[a][g[a].length - 1].time)
      .forEach(k => {
        const list = g[k], last = list[list.length - 1], nm = last.user || "Friend";
        const b = mk(nm, list.every(viewed) ? "seen" : "new", nm[0].toUpperCase(), colorFor(nm), () => openStatus(k));
        if (last.image) { const f = b.querySelector(".face"); f.textContent = ""; f.style.background = "url(" + last.image + ") center/cover"; }
        box.appendChild(b);
      });
    keepBarHeight();
  }
  function keepBarHeight() {
    const bar = document.querySelector(".bar");
    document.documentElement.style.setProperty("--bartop", bar.offsetHeight + "px");
  }
  if (window.ResizeObserver) new ResizeObserver(keepBarHeight).observe(document.querySelector(".bar"));

  async function decStatuses(all) {
    const out = {};
    for (const k of Object.keys(all)) {
      const v = all[k] || {}, o = Object.assign({}, v);
      if (v.c) { const p = await dec1(v.c); delete o.c; if (p) Object.assign(o, p); else { o.text = "🔒"; o.user = "?"; } }
      if (v.views) {
        const vs = {};
        for (const id of Object.keys(v.views)) {
          const w = v.views[id] || {}; let u = w.u;
          if (w.c) { const x = await dec1(w.c); u = x && x.u; }
          vs[id] = { t: w.t, u };
        }
        o.views = vs;
      }
      out[k] = o;
    }
    return out;
  }
  let schain = Promise.resolve();
  db.ref("status").on("value", s => {
    const raw = s.val() || {};
    // clean up anything older than 24 hours
    Object.keys(raw).forEach(k => { if (Date.now() - ((raw[k] || {}).time || 0) >= DAY) db.ref("status/" + k).remove(); });
    schain = schain.then(async () => { statuses = await decStatuses(raw); paintStories(); if (svOpen) svRefreshFoot(); }).catch(e => console.error(e));
  });
  setInterval(paintStories, 60000);

  /* --- viewer --- */
  let svOpen = false, svList = [], svIdx = 0, svTimer = null, svOwner = null;
  function openStatus(owner) {
    const gg = grouped(); svList = owner === "__mine" ? (gg[me] || []).concat(legacy !== me ? (gg[legacy] || []) : [], oldMe !== me && oldMe !== legacy ? (gg[oldMe] || []) : []).sort((a, b) => a.time - b.time) : (gg[owner] || []); if (!svList.length) return;
    svOwner = owner; svOpen = true;
    // start at the first one I haven't seen
    svIdx = owner === "__mine" ? 0 : Math.max(0, svList.findIndex(x => !viewed(x)));
    $("sv").classList.remove("hidden");
    svShow();
  }
  function svClose() { svOpen = false; clearTimeout(svTimer); $("sv").classList.add("hidden"); $("svViews").classList.add("hidden"); $("svStage").innerHTML = ""; }
  function svShow() {
    clearTimeout(svTimer);
    const x = svList[svIdx]; if (!x) return svClose();
    const bars = $("svBars"); bars.innerHTML = "";
    svList.forEach((_, i) => { const t = el("i"); t.appendChild(el("b")); if (i < svIdx) t.className = "done"; bars.appendChild(t); });
    const cur = bars.children[svIdx]; void cur.offsetWidth; cur.style.setProperty("--dur", SHOW_MS + "ms"); cur.className = "run";
    const nm = x.user || "Friend";
    $("svName").textContent = isMeId(x.name) ? "My status" : nm;
    $("svTime").textContent = fmtTime(x.time);
    const av = $("svAv"); av.textContent = nm[0].toUpperCase(); av.style.background = colorFor(nm);
    const st = $("svStage"); st.innerHTML = "";
    if (x.image) {
      st.style.background = "#000";
      const im = el("img"); im.src = x.image; st.appendChild(im);
      if (x.text) st.appendChild(el("div", "cap", x.text));
    } else {
      st.style.background = x.bg || BGS[0];
      st.appendChild(el("div", "txt", x.text || ""));
    }
    svRefreshFoot();
    if (!isMeId(x.name) && !viewed(x)) { const vt = Date.now(); Secure.enc({ u: myName || "Friend" }).then(c => db.ref("status/" + x.key + "/views/" + me).set({ t: vt, c })); }
    svTimer = setTimeout(svNext, SHOW_MS);
  }
  function svNext() { if (svIdx < svList.length - 1) { svIdx++; svShow(); } else svClose(); }
  function svPrev() { if (svIdx > 0) svIdx--; svShow(); }
  function svRefreshFoot() {
    const x = svList[svIdx]; const foot = $("svFoot");
    if (!x || !isMeId(x.name)) { foot.classList.add("hidden"); return; }
    const fresh = statuses[x.key]; if (fresh) x.views = fresh.views;
    foot.classList.remove("hidden");
    $("svCount").textContent = x.views ? Object.keys(x.views).length : 0;
  }
  $("svClose").onclick = svClose;
  $("svTapR").onclick = svNext;
  $("svTapL").onclick = svPrev;
  $("svViewsBtn").onclick = () => {
    const x = svList[svIdx]; clearTimeout(svTimer);
    const box = $("svViewsBox"); box.innerHTML = "";
    const v = x.views ? Object.values(x.views).sort((a, b) => b.t - a.t) : [];
    box.appendChild(el("h4", "", v.length ? "Seen by " + v.length : "No views yet"));
    v.forEach(i => { const r = el("div", "v"); r.appendChild(el("span", "", i.u || "Friend")); r.appendChild(el("small", "", fmtTime(i.t))); box.appendChild(r); });
    $("svViews").classList.remove("hidden");
  };
  $("svViews").onclick = () => { $("svViews").classList.add("hidden"); svTimer = setTimeout(svNext, SHOW_MS); };
  $("svDel").onclick = () => {
    clearTimeout(svTimer);
    if (!confirm("Delete this status?")) { svTimer = setTimeout(svNext, SHOW_MS); return; }
    const x = svList[svIdx]; db.ref("status/" + x.key).remove();
    svList.splice(svIdx, 1);
    if (!svList.length) svClose(); else { if (svIdx >= svList.length) svIdx = svList.length - 1; svShow(); }
  };

  /* --- create --- */
  let scBg = 0, scImage = null;
  function scPaint() {
    $("scBox").style.background = scImage ? "#000" : BGS[scBg];
    $("scBox").classList.toggle("photo", !!scImage);
    $("scImg").classList.toggle("hidden", !scImage);
    if (scImage) $("scImg").src = scImage;
    $("scText").placeholder = scImage ? "Add a caption" : "Type a status";
    $("scBg").classList.toggle("hidden", !!scImage);
  }
  function openCompose() { scBg = Math.floor(Math.random() * BGS.length); scImage = null; $("scText").value = ""; scPaint(); $("sc").classList.remove("hidden"); setTimeout(() => $("scText").focus(), 50); }
  function closeCompose() { $("sc").classList.add("hidden"); }
  $("scCancel").onclick = closeCompose;
  $("scBg").onclick = () => { scBg = (scBg + 1) % BGS.length; scPaint(); };
  $("scPhoto").onclick = () => $("scFile").click();
  $("scFile").onchange = function () {
    const f = this.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, 720 / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        scImage = c.toDataURL("image/jpeg", 0.7); scPaint();
      };
      img.src = r.result;
    };
    r.readAsDataURL(f); this.value = "";
  };
  $("scPost").onclick = async () => {
    const text = $("scText").value.trim();
    if (!text && !scImage) return;
    const d = { user: myName || "Friend" };
    if (text) d.text = text;
    if (scImage) d.image = scImage; else d.bg = BGS[scBg];
    const t = Date.now();
    closeCompose();
    db.ref("status").push({ name: me, time: t, c: await Secure.enc(d) });
  };
  document.addEventListener("keydown", e => { if (e.key === "Escape") { if (svOpen) svClose(); } });

  /* ---------- auto-lock: 30 seconds without touching the chat, or away from it for 30 seconds -> back to the stories ---------- */
  const IDLE_MS = 20 * 1000;
  let lastTouch = Date.now(), hiddenAt = 0;
  const poke = () => { lastTouch = Date.now(); };
  ["touchstart", "touchmove", "pointerdown", "keydown", "input", "scroll", "wheel", "mousemove", "click"].forEach(ev => document.addEventListener(ev, poke, { passive: true, capture: true }));
  setInterval(() => {
    const busy = !$("sv").classList.contains("hidden") && Date.now() - lastTouch < IDLE_MS * 3;   // a status playing counts as activity for a while
    if (!busy && Date.now() - lastTouch >= IDLE_MS) leave();
  }, 5000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt >= IDLE_MS) leave();
    else { hiddenAt = 0; poke(); }
  });

  // Keep the top bar pinned to the visible screen when the phone keyboard opens.
  if (window.visualViewport) {
    const bar = document.querySelector(".bar");
    const pin = () => { bar.style.top = window.visualViewport.offsetTop + "px"; };
    window.visualViewport.addEventListener("resize", pin);
    window.visualViewport.addEventListener("scroll", pin);
  }
})().catch(e => {
  console.error(e);
  const b = document.createElement("div");
  b.style.cssText = "position:fixed;left:8px;right:8px;top:8px;z-index:99999;background:#7f1d1d;color:#fff;padding:12px 14px;border-radius:10px;font:14px/1.4 system-ui,sans-serif;white-space:pre-wrap";
  const missing = [];
  if (typeof Secure === "undefined") missing.push("js/secure.js did not load (upload it into the js folder)");
  if (typeof firebase !== "undefined" && !firebase.auth) missing.push("bookmarks.html is the old version (it must include firebase-auth-compat.js)");
  b.textContent = "Chat could not start.\n" + (missing.length ? missing.join("\n") + "\n" : "") + "Error: " + (e && (e.message || e));
  document.body.appendChild(b);
});
