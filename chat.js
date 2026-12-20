/* =====================================================
   chat.js - private chat (Firebase Realtime Database)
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
    $("nameOverlay").classList.add("hidden");
  }
  $("nameChip").onclick = askName;
  $("nameSave").onclick = saveName;
  $("nameInput").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); saveName(); } });
  if (!myName) askName(); else paintName();

  /* ---------- helpers ---------- */
  const colors = ["#ffb86b", "#7dd3fc", "#f9a8d4", "#c4b5fd", "#86efac", "#fde68a", "#fca5a5"];
  function colorFor(name) { let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0; return colors[Math.abs(h) % colors.length]; }
  const fmtTime = t => new Date(t).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true });
  function dayLabel(t) {
    const d = new Date(t), now = new Date(), y = new Date(); y.setDate(now.getDate() - 1);
    if (d.toDateString() === now.toDateString()) return "Today";
    if (d.toDateString() === y.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }
  const toBottom = () => window.scrollTo(0, document.body.scrollHeight);

  /* ---------- bubbles ---------- */
  let lastDay = "";
  function fill(d, key, m) {
    d.innerHTML = "";
    const mine = m.name === me;
    d.className = "msg " + (mine ? "me" : "other");
    const dots = document.createElement("button");
    dots.className = "dots"; dots.type = "button"; dots.textContent = "⋮"; dots.setAttribute("aria-label", "Message options");
    dots.onclick = () => openSheet(key, m);
    d.appendChild(dots);
    const who = document.createElement("span");
    who.className = "who";
    who.textContent = mine ? "You" : (m.user || "Friend");
    if (!mine) who.style.color = colorFor(m.user || "Friend");
    d.appendChild(who);
    if (m.text) { const t = document.createElement("div"); t.className = "txt"; t.textContent = m.text; d.appendChild(t); }
    if (m.image) {
      const img = document.createElement("img");
      img.className = "pic"; img.alt = "photo"; img.src = m.image;
      img.onclick = () => { $("viewerImg").src = m.image; $("viewer").classList.remove("hidden"); };
      d.appendChild(img);
    }
    const meta = document.createElement("div"); meta.className = "meta";
    if (m.edited) { const e = document.createElement("span"); e.className = "edited"; e.textContent = "edited"; meta.appendChild(e); }
    if (m.time) { const t = document.createElement("span"); t.textContent = fmtTime(m.time); meta.appendChild(t); }
    d.appendChild(meta);
  }
  function addBubble(key, m) {
    const box = $("messages");
    if (m.time) {
      const day = new Date(m.time).toDateString();
      if (day !== lastDay) { lastDay = day; const dv = document.createElement("div"); dv.className = "day"; dv.textContent = dayLabel(m.time); box.appendChild(dv); }
    }
    const d = document.createElement("div");
    d.dataset.key = key;
    fill(d, key, m);
    box.appendChild(d);
    toBottom();
  }
  const find = key => document.querySelector('#messages [data-key="' + key + '"]');

  $("viewer").onclick = () => $("viewer").classList.add("hidden");

  /* ---------- message options ---------- */
  function openSheet(key, m) {
    const box = $("sheetBox"); box.innerHTML = "";
    const add = (label, fn, cls) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; if (cls) b.className = cls; b.onclick = () => { closeSheet(); fn(); }; box.appendChild(b); };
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
  ref.on("child_removed", s => { const d = find(s.key); if (d) d.remove(); });

  /* ---------- sending ---------- */
  $("composer").addEventListener("submit", e => {
    e.preventDefault();
    const text = $("text").value.trim();
    if (!text) return;
    db.ref("messages").push({ name: me, user: myName, text, time: Date.now() });
    $("text").value = "";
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
        db.ref("messages").push({ name: me, user: myName, image: c.toDataURL("image/jpeg", 0.7), time: Date.now() });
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
