/* =====================================================
   chat.js - private chat (Firebase Realtime Database)
   Features: live messages, photos, edit/delete, reply,
   emoji reactions, sent/seen ticks.
   ===================================================== */
(function () {
  document.documentElement.style.visibility = "visible";
  const LEAVE_TO = "index.html";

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
  const me = deviceId();
  let myName = localStorage.getItem("chat_name") || "";
  const store = new Map();            // key -> message data
  const EMOJIS = ["❤️", "😂", "👍", "😮", "😢", "🙏"];

  /* ---------- leave ---------- */
  const leave = () => location.replace(LEAVE_TO);
  $("hideBtn").onclick = leave;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && $("nameOverlay").classList.contains("hidden")) leave(); });

  /* ---------- name ---------- */
  function paintName() { $("nameText").textContent = myName; $("meAvatar").textContent = (myName[0] || "?").toUpperCase(); }
  function askName() { $("nameInput").value = myName; $("nameOverlay").classList.remove("hidden"); $("nameInput").focus(); }
  function saveName() {
    const v = $("nameInput").value.trim();
    if (!v) return;
    myName = v; localStorage.setItem("chat_name", v); paintName();
    if (typeof setPresence === "function") setPresence({});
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
  const authorOf = m => m.name === me ? (myName || "You") : (m.user || "Friend");
  const snippetOf = m => m.text ? m.text.slice(0, 70) : "📷 Photo";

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
    const mine = m.name === me;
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
    if (m.image) {
      const img = el("img", "pic"); img.alt = "photo"; img.src = m.image;
      img.onclick = () => { $("viewerImg").src = m.image; $("viewer").classList.remove("hidden"); };
      d.appendChild(img);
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
    if (m.name !== me && !m.seen) { unseen.add(key); flushSeen(); }
  }
  const find = key => document.querySelector('#messages [data-key="' + key + '"]');

  $("viewer").onclick = () => $("viewer").classList.add("hidden");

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
    if (m.name === me) {
      box.appendChild(el("div", "seeninfo", m.seen
        ? "👁 Seen" + (m.seenAt ? " · " + fmtTime(m.seenAt) : "")
        : "✓ Sent · not seen yet"));
    }

    const add = (label, fn, cls) => { const b = el("button", cls || "", label); b.type = "button"; b.onclick = () => { closeSheet(); fn(); }; box.appendChild(b); };
    add("↩️  Reply", () => startReply(key));
    if (m.text) add("📋  Copy", () => navigator.clipboard && navigator.clipboard.writeText(m.text));
    if (m.name === me) {
      if (m.text) add("✏️  Edit", () => {
        const t = prompt("Edit message", m.text);
        if (t !== null && t.trim() && t.trim() !== m.text) db.ref("messages/" + key).update({ text: t.trim(), edited: true });
      });
      add("🗑️  Delete for everyone", () => { if (confirm("Delete this message for everyone?")) db.ref("messages/" + key).remove(); }, "danger");
    }
    add("Cancel", () => {});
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
  const myPres = db.ref("presence/" + me);
  let typingTimer = null, isTyping = false;
  function setPresence(extra) { myPres.update(Object.assign({ name: myName || "Friend" }, extra)); }
  const goOnline = () => setPresence({ online: document.visibilityState === "visible", typing: false, last: Date.now() });
  db.ref(".info/connected").on("value", s => {
    if (!s.val()) return;
    myPres.onDisconnect().update({ online: false, typing: false, last: firebase.database.ServerValue.TIMESTAMP });
    goOnline();
  });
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
  function paintStatus() {
    const list = Object.keys(others).filter(k => k !== me).map(k => others[k]);
    if (!list.length) { statusEl.className = ""; statusEl.innerHTML = ""; return; }
    list.sort((a, b) => (b.last || 0) - (a.last || 0));
    const typing = list.find(p => p.online && p.typing);
    const online = list.find(p => p.online);
    const p = typing || online || list[0];
    const nm = p.name || "Friend";
    if (typing) { statusEl.className = "typing"; statusEl.textContent = nm + " is typing…"; }
    else if (online) { statusEl.className = "online"; statusEl.textContent = nm + " · online"; }
    else { statusEl.className = "off"; statusEl.textContent = nm + " · last seen " + (p.last ? fmtTime(p.last) : "a while ago"); }
  }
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

  // Photos are shrunk (max 800px, JPEG) so they fit in the free database.
  $("attachBtn").onclick = () => $("file").click();
  $("file").onchange = function () {
    const f = this.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, 800 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        send({ image: c.toDataURL("image/jpeg", 0.7) });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(f);
    this.value = "";
  };

  // Keep the top bar pinned to the visible screen when the phone keyboard opens.
  if (window.visualViewport) {
    const bar = document.querySelector(".bar");
    const pin = () => { bar.style.top = window.visualViewport.offsetTop + "px"; };
    window.visualViewport.addEventListener("resize", pin);
    window.visualViewport.addEventListener("scroll", pin);
  }
})();
