/* =====================================================
   chat.js - private chat (Firebase Realtime Database)
   Features: live messages, photos, edit/delete, reply,
   emoji reactions, sent/seen ticks.
   ===================================================== */
(function () {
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

  const $ = id => document.getElementById(id);
  function deviceId() {
    let id = localStorage.getItem("device_id");
    if (!id) { id = Math.random().toString(36).slice(2); localStorage.setItem("device_id", id); }
    return id;
  }
  const legacy = deviceId();                       // this phone/browser
  let myName = localStorage.getItem("chat_name") || "";
  // Who you are = your name, not your device. The same name on two devices is the same person.
  const idFor = n => { const k = (n || "").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, ""); return k ? "n_" + k : legacy; };
  let me = idFor(myName);
  const isMine = m => m.name === me || m.name === legacy;
  const store = new Map();            // key -> message data
  const EMOJIS = ["❤️", "😂", "👍", "😮", "😢", "🙏"];

  /* ---------- leave ---------- */
  const leave = () => location.replace(LEAVE_TO);
  $("hideBtn").onclick = leave;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && $("nameOverlay").classList.contains("hidden") && $("sv").classList.contains("hidden") && $("sc").classList.contains("hidden")) leave(); });

  /* ---------- name ---------- */
  function paintName() { $("nameText").textContent = myName; $("meAvatar").textContent = (myName[0] || "?").toUpperCase(); }
  function askName() { $("nameInput").value = myName; $("nameOverlay").classList.remove("hidden"); $("nameInput").focus(); }
  function saveName() {
    const v = $("nameInput").value.trim();
    if (!v) return;
    myName = v; localStorage.setItem("chat_name", v); paintName();
    const nid = idFor(v);
    if (nid !== me) { me = nid; if (typeof switchIdentity === "function") switchIdentity(); }
    else if (typeof setPresence === "function") setPresence({});
    $("nameOverlay").classList.add("hidden");
  }
  $("nameChip").onclick = askName;
  $("nameSave").onclick = saveName;
  $("nameInput").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); saveName(); } });
  if (!myName) askName(); else paintName();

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

  /* ---------- reactions ---------- */
  function react(key, emoji) {
    const m = store.get(key); if (!m) return;
    const ref = db.ref("messages/" + key + "/reactions/" + me);
    if (m.reactions && m.reactions[me] === emoji) ref.remove(); else ref.set(emoji);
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
      else { o.classList.add("open"); o.appendChild(el("span", "ic", "👁")); const i = el("span"); i.appendChild(el("b", "", "Photo")); i.appendChild(el("small", "", "Tap to view · once only")); o.appendChild(i); o.onclick = () => openOnce(key, m); }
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
    d.ontouchstart = e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; };
    d.ontouchmove = e => { const t = e.touches[0]; dx = t.clientX - sx; if (Math.abs(t.clientY - sy) > Math.abs(dx)) return; if (dx > 0 && dx < 90) d.style.transform = "translateX(" + dx + "px)"; };
    d.ontouchend = () => { if (dx > 60) startReply(key); d.style.transform = ""; dx = 0; };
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
    box.appendChild(d);
    toBottom();
    if (!isMine(m) && !m.seen) { unseen.add(key); flushSeen(); }
  }
  const find = key => document.querySelector('#messages [data-key="' + key + '"]');

  $("viewer").onclick = () => { $("viewer").classList.add("hidden"); $("viewerNote").classList.add("hidden"); $("viewerImg").src = ""; };
  $("viewerImg").addEventListener("contextmenu", e => e.preventDefault());
  $("viewerImg").draggable = false;
  // view-once: show it from memory, and delete the picture from the database straight away
  function openOnce(key, m) {
    const data = m.image;
    if (!data) return;
    db.ref("messages/" + key).update({ image: null, onceOpened: true, openedAt: Date.now() });
    $("viewerImg").src = data;
    $("viewerNote").classList.remove("hidden");
    $("viewer").classList.remove("hidden");
  }

  /* ---------- message options ---------- */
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
        if (t !== null && t.trim() && t.trim() !== m.text) db.ref("messages/" + key).update({ text: t.trim(), edited: true });
      });
      add("🗑️  Delete for everyone", () => { if (confirm("Delete this message for everyone?")) db.ref("messages/" + key).remove(); }, "danger");
    }
    $("sheet").classList.remove("hidden");
  }
  function closeSheet() { $("sheet").classList.add("hidden"); }
  $("sheet").onclick = closeSheet;
  $("sheetBox").onclick = e => e.stopPropagation();

  /* ---------- live messages ---------- */
  const ref = db.ref("messages").limitToLast(50);
  ref.on("child_added", s => addBubble(s.key, s.val()));
  ref.on("child_changed", s => { const d = find(s.key); if (d) fill(d, s.key, s.val()); });
  ref.on("child_removed", s => { const d = find(s.key); store.delete(s.key); if (d) d.remove(); });

  /* ---------- online / typing ---------- */
  // presence/<person>/<device> so two devices of the same person never clash
  let myPres = db.ref("presence/" + me + "/" + legacy);
  let typingTimer = null, isTyping = false;
  function setPresence(extra) { myPres.update(Object.assign({ name: myName || "Friend" }, extra)); }
  const goOnline = () => setPresence({ online: document.visibilityState === "visible", typing: false, last: Date.now() });
  function armPresence() {
    myPres.onDisconnect().update({ online: false, typing: false, last: firebase.database.ServerValue.TIMESTAMP });
    goOnline();
    // tidy up the old one-per-device entry from earlier versions
    if (legacy !== me) db.ref("presence/" + legacy).remove();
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
    else setPresence({ online: false, typing: false, last: Date.now() });
  });
  window.addEventListener("pagehide", () => setPresence({ online: false, typing: false, last: Date.now() }));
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
      if (o.online) p.online = true;
      if (o.online && o.typing) p.typing = true;
      if ((o.last || 0) > p.last) p.last = o.last;
      if (fromPresence) p.seen = true;
    };
    Object.keys(others).forEach(id => {
      if (id === me || id === legacy) return;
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
    statusEl.textContent = p.name + " · " + lastText(p) + (list.length > 1 ? "  ▾ +" + (list.length - 1) : "  ▾");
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
  db.ref("presence").on("value", s => { others = s.val() || {}; paintStatus(); });

  /* ---------- sending ---------- */
  function send(extra) {
    const msg = Object.assign({ name: me, user: myName, time: Date.now() }, extra);
    if (replyTo) { msg.replyTo = replyTo; cancelReply(); }
    db.ref("messages").push(msg);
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
    [["📄  Document", "docFile"], ["🖼️  Photo", "file"], ["📷  Camera", "camFile"], ["👁  View-once photo", "onceF