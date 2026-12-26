/* =====================================================
   site.js - header, menu, library pages, reader, secret code
   Needs: js/stories.js loaded first.
   ===================================================== */
(function () {
  // show just "akirah25.in" instead of ".../index.html" in the address bar
  try { if (/\/index\.html$/.test(location.pathname)) history.replaceState(null, "", location.pathname.replace(/index\.html$/, "") + location.search + location.hash); } catch (e) {}
  // The VIP code is checked on a server (Cloudflare Worker), never in this page.
  // Paste your gate Worker address here, e.g. "https://akirah-gate.yourname.workers.dev"
  const GATE_URL = "https://akirah-gate.vnrh2125.workers.dev/";
  const CHAT_PAGE = "bookmarks.html";   // the hidden chat page

  const body = document.body;
  const page = body.dataset.page;              // home | category | read
  const q = new URLSearchParams(location.search);
  let fs = parseInt(localStorage.getItem("reader_fs") || "19", 10);

  const $ = id => document.getElementById(id);
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  const catById = id => CATEGORIES.find(c => c.id === id);
  const readUrl = (s, c) => "read.html?s=" + encodeURIComponent(s.id) + "&c=" + c;


  /* ---------- favourites + reading progress (saved on this device) ---------- */
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const favs = () => load("lib_favs", []);
  const isFav = id => favs().indexOf(id) !== -1;
  function toggleFav(id) {
    let f = favs(); f = f.indexOf(id) === -1 ? f.concat(id) : f.filter(x => x !== id); save("lib_favs", f);
    document.querySelectorAll('[data-fav="' + id + '"]').forEach(b => { b.classList.toggle("on", isFav(id)); b.textContent = isFav(id) ? "♥" : "♡"; });
    if (page === "home") renderFavs();
  }
  function heart(id, label) {
    const b = el("button", "heart" + (isFav(id) ? " on" : ""), isFav(id) ? "♥" : "♡");
    b.type = "button"; b.dataset.fav = id; b.setAttribute("aria-label", "Save to favourites");
    b.onclick = e => { e.preventDefault(); e.stopPropagation(); toggleFav(id); };
    return b;
  }
  const progress = () => load("lib_prog", {});
  function setProgress(id, ch, p) { const all = progress(); all[id] = { ch: ch, p: Math.round(p * 1000) / 1000, t: Date.now() }; save("lib_prog", all); }

  /* ---------- header + menu ---------- */
  const story = page === "read" ? STORIES.find(s => s.id === q.get("s")) : null;
  const chIdx = story ? Math.max(0, Math.min(story.chapters.length - 1, parseInt(q.get("c") || "0", 10) || 0)) : 0;
  const curCat = page === "category" ? body.dataset.cat : (story ? story.cat : null);

  function buildHeader() {
    const h = el("header", "site-header");
    const left = el("div", "left");
    if (page === "read" && story) {
      const back = el("a", "back", "← " + catById(story.cat).name);
      back.href = catById(story.cat).page;
      left.appendChild(back);
    } else if (page === "category") {
      const back = el("a", "back", "← Library"); back.href = "index.html"; left.appendChild(back);
    } else {
      const brand = el("a", "brand", "📚 Story Library"); brand.href = "index.html"; left.appendChild(brand);
    }
    const btn = el("button"); btn.id = "menuBtn"; btn.textContent = "☰"; btn.setAttribute("aria-label", "Menu");
    btn.onclick = e => { e.stopPropagation(); $("menu").classList.toggle("hidden"); };
    h.append(left, btn);

    const menu = el("div"); menu.id = "menu"; menu.className = "hidden";
    menu.onclick = e => e.stopPropagation();
    const link = (txt, href, cur) => { const a = el("a", "item" + (cur ? " current" : ""), txt); a.href = href; return a; };
    menu.appendChild(link("🏠 Home", "index.html", page === "home"));
    menu.appendChild(el("div", "label", "Shelves"));
    CATEGORIES.forEach(c => menu.appendChild(link(c.icon + " " + c.name, c.page, c.id === curCat && page !== "read")));
    if (story) {
      menu.appendChild(el("hr"));
      menu.appendChild(el("div", "label", "Chapters"));
      story.chapters.forEach((c, i) => menu.appendChild(link((i + 1) + ". " + c.title, readUrl(story, i), i === chIdx)));
    }
    menu.appendChild(el("hr"));
    const bigger = el("button", "item", "A+  Bigger text"); bigger.onclick = () => setFs(2);
    const smaller = el("button", "item", "A-  Smaller text"); smaller.onclick = () => setFs(-2);
    const snowBtn = el("button", "item", "❄  Snow");
    const paintSnow = () => { snowBtn.textContent = "❄  Snow: " + (window.Snow && Snow.isOn() ? "on" : "off"); };
    snowBtn.onclick = () => { if (window.Snow) { Snow.toggle(); paintSnow(); } };
    menu.append(bigger, smaller, snowBtn, el("hr"));
    const sj = document.createElement("script"); sj.src = "js/snow.js"; sj.onload = paintSnow; document.body.appendChild(sj);
    const keyBtn = el("button", "item", "📚 Library code");
    keyBtn.onclick = () => { $("codeBox").classList.toggle("hidden"); $("pass").focus(); };
    const box = el("div"); box.id = "codeBox"; box.className = "hidden";
    box.innerHTML = '<input id="pass" type="password" inputmode="text" placeholder="Library code" autocomplete="off"><button type="button" id="goBtn">Go</button><div id="codeMsg"></div>';
    menu.append(keyBtn, box);

    if (page === "home") {
      body.classList.add("ph");
      const sync = () => h.classList.toggle("solid", window.scrollY > 40);
      window.addEventListener("scroll", sync, { passive: true }); sync();
    }
    $("top").append(h, menu);
    $("goBtn").onclick = unlock;
    if (lockedUntil() > Date.now()) showLock();
    $("pass").addEventListener("keydown", e => { if (e.key === "Enter") unlock(); });
    document.addEventListener("click", () => menu.classList.add("hidden"));
  }

  function setFs(d) {
    fs = Math.max(14, Math.min(30, fs + d));
    localStorage.setItem("reader_fs", fs);
    const a = document.querySelector("article"); if (a) a.style.fontSize = fs + "px";
  }

  /* ---------- secret code ---------- */
  // 3 wrong tries -> locked for 30 minutes (remembered on this device)
  const MAX_TRIES = 3, LOCK_MS = 30 * 60 * 1000;
  const lockedUntil = () => +localStorage.getItem("vip_lock") || 0;
  let lockTimer = null;
  function showLock() {
    const left = lockedUntil() - Date.now();
    const msg = $("codeMsg");
    if (left <= 0) {
      clearInterval(lockTimer); lockTimer = null;
      localStorage.removeItem("vip_lock"); localStorage.removeItem("vip_fail");
      $("pass").disabled = false; $("goBtn").disabled = false; msg.textContent = "";
      return false;
    }
    const m = Math.ceil(left / 60000);
    $("pass").disabled = true; $("goBtn").disabled = true;
    msg.textContent = "Too many wrong tries. Try again in " + m + " min.";
    if (!lockTimer) lockTimer = setInterval(showLock, 15000);
    return true;
  }
  let busy = false;
  async function unlock() {
    if (busy) return;
    if (lockedUntil() > Date.now()) { showLock(); return; }
    const inp = $("pass"), msg = $("codeMsg");
    if (!inp.value) return;
    busy = true; msg.textContent = "Checking…";
    let res = null, data = {};
    try {
      res = await fetch(GATE_URL.replace(/\/+$/, "") + "/unlock", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: inp.value })
      });
      data = await res.json().catch(() => ({}));
    } catch (e) { res = null; }
    busy = false;
    if (res && res.ok && data.token && data.key) {
      localStorage.removeItem("vip_fail");
      try { sessionStorage.setItem("gate", JSON.stringify({ token: data.token, key: data.key, ping: data.ping, url: GATE_URL.replace(/\/+$/, "") })); } catch (e) {}
      sessionStorage.setItem("unlock", "1");      // one-time pass, used (and erased) by the chat page
      location.replace(CHAT_PAGE);
      return;
    }
    inp.value = "";
    if (!res) { msg.textContent = "Can't reach the server. Check your internet and try again."; return; }
    if (res.status === 429) { localStorage.setItem("vip_lock", Date.now() + (data.retry ? data.retry * 1000 : LOCK_MS)); showLock(); return; }
    if (res.status === 401) {
      const n = (+localStorage.getItem("vip_fail") || 0) + 1;
      localStorage.setItem("vip_fail", n);
      if (n >= MAX_TRIES) { localStorage.setItem("vip_lock", Date.now() + LOCK_MS); showLock(); }
      else msg.textContent = "Enter the correct library code to see the premium story";
      return;
    }
    msg.textContent = "Something is not set up yet. Please try later.";
  }

  /* ---------- cards ---------- */
  function card(s) {
    const a = el("a", "card"); a.href = readUrl(s, 0);
    const pic = el("div", "poster"); pic.innerHTML = s.chapters[0].art; a.appendChild(pic);
    const info = el("div", "info");
    info.append(el("b", "", s.title), el("span", "", s.blurb), el("em", "", catById(s.cat).name + " · " + s.chapters.length + " chapters"));
    a.appendChild(info);
    a.appendChild(heart(s.id));
    return a;
  }
  const mins = s => Math.max(2, Math.round(s.chapters.reduce((n, c) => n + c.text.join(" ").split(/\s+/).length, 0) / 200));

  /* ---------- pages ---------- */
  function renderHome() {
    const m = $("main"); m.classList.add("home");

    // billboard: one featured story per shelf, fades from one to the next
    const feat = CATEGORIES.map(c => STORIES.find(s => s.cat === c.id)).filter(Boolean);
    const bb = el("section", "billboard");
    const slides = feat.map((s, i) => {
      const sl = el("div", "bb-slide" + (i === 0 ? " on" : ""));
      const art = el("div", "bb-art"); art.innerHTML = s.chapters[0].art;
      const svg = art.querySelector("svg");
      if (svg) { svg.setAttribute("preserveAspectRatio", "xMidYMid slice"); svg.removeAttribute("width"); svg.removeAttribute("height"); }
      const txt = el("div", "bb-text");
      txt.append(
        el("div", "bb-tag", "FEATURED · " + catById(s.cat).icon + " " + catById(s.cat).name),
        el("h1", "", s.title),
        el("p", "bb-blurb", s.blurb),
        el("div", "bb-meta", s.chapters.length + " chapters · about " + mins(s) + " min read")
      );
      const row = el("div", "bb-actions");
      const play = el("a", "btn play", "▶  Read now"); play.href = readUrl(s, 0);
      const more = el("a", "btn ghost", "More " + catById(s.cat).name); more.href = catById(s.cat).page;
      row.append(play, more, heart(s.id));
      txt.appendChild(row);
      sl.append(art, el("div", "bb-shade"), txt);
      bb.appendChild(sl);
      return sl;
    });
    const dots = el("div", "bb-dots");
    let cur = 0, timer = null;
    const show = i => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((sl, k) => sl.classList.toggle("on", k === cur));
      [...dots.children].forEach((d, k) => d.classList.toggle("on", k === cur));
    };
    const run = () => { clearInterval(timer); timer = setInterval(() => { if (document.visibilityState === "visible") show(cur + 1); }, 7000); };
    slides.forEach((_, i) => { const d = el("button", i === 0 ? "on" : ""); d.type = "button"; d.setAttribute("aria-label", "Show story " + (i + 1)); d.onclick = () => { show(i); run(); }; dots.appendChild(d); });
    bb.appendChild(dots);
    let sx = 0;                                     // swipe to change
    bb.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
    bb.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) { show(cur + (dx < 0 ? 1 : -1)); run(); } }, { passive: true });
    run();
    m.parentNode.insertBefore(bb, m);

    // search + shelf pills
    const bar = el("div", "findbar");
    const box = el("div", "searchbox");
    const inp = el("input"); inp.id = "q"; inp.type = "search"; inp.placeholder = "Search stories"; inp.autocomplete = "off";
    box.append(el("span", "mag", "🔍"), inp);
    const chips = el("div", "chips");
    CATEGORIES.forEach(c => { const a = el("a", "chip", c.icon + " " + c.name); a.href = c.page; chips.appendChild(a); });
    bar.append(box, chips);
    m.appendChild(bar);

    const results = el("div"); results.id = "results"; results.className = "hidden";
    const shelves = el("div"); shelves.id = "shelves";
    const cont = el("div"); cont.id = "continue"; const fav = el("div"); fav.id = "favs";
    shelves.append(cont, fav);
    m.append(results, shelves);
    renderContinue(); renderFavs();
    CATEGORIES.forEach(c => {
      const list = STORIES.filter(s => s.cat === c.id);
      if (!list.length) return;
      const head = el("div", "shelf-head");
      head.append(el("h2", "", c.icon + " " + c.name));
      const more = el("a", "", "See all ›"); more.href = c.page; head.appendChild(more);
      const row = el("div", "row");
      list.forEach(s => row.appendChild(card(s)));
      shelves.append(head, row);
    });

    inp.addEventListener("input", () => {
      const t = inp.value.trim().toLowerCase();
      shelves.classList.toggle("hidden", !!t); results.classList.toggle("hidden", !t);
      if (!t) return;
      const hits = STORIES.filter(s => (s.title + " " + s.blurb + " " + catById(s.cat).name).toLowerCase().indexOf(t) !== -1);
      results.innerHTML = "";
      results.appendChild(el("div", "shelf-head")).appendChild(el("h2", "", hits.length ? hits.length + " result" + (hits.length > 1 ? "s" : "") : "Nothing found"));
      const g = el("div", "shelf"); hits.forEach(s => g.appendChild(card(s))); results.appendChild(g);
    });
  }

  function renderContinue() {
    const box = $("continue"); if (!box) return; box.innerHTML = "";
    const all = progress();
    const last = Object.keys(all).map(id => ({ id: id, d: all[id] })).filter(x => STORIES.some(s => s.id === x.id)).sort((a, b) => b.d.t - a.d.t)[0];
    if (!last) return;
    const st = STORIES.find(s => s.id === last.id), ch = Math.min(last.d.ch, st.chapters.length - 1);
    if (ch === st.chapters.length - 1 && last.d.p > 0.92) return;          // finished
    const a = el("a", "resume"); a.href = readUrl(st, ch) + "&r=1";
    const pic = el("div", "pic"); pic.innerHTML = st.chapters[ch].art;
    const info = el("div", "rinfo");
    const done = Math.round(((ch + last.d.p) / st.chapters.length) * 100);
    const bar = el("div", "rbar"); const fill = el("i"); fill.style.width = Math.max(4, Math.min(100, done)) + "%"; bar.appendChild(fill);
    info.append(el("small", "", "▶ Continue reading"), el("b", "", st.title), el("span", "", "Chapter " + (ch + 1) + " of " + st.chapters.length + " · " + st.chapters[ch].title), bar);
    a.append(pic, info);
    box.appendChild(a);
  }
  function renderFavs() {
    const box = $("favs"); if (!box) return; box.innerHTML = "";
    const list = favs().map(id => STORIES.find(s => s.id === id)).filter(Boolean);
    if (!list.length) return;
    const head = el("div", "shelf-head"); head.append(el("h2", "", "♥ Favourites"));
    const grid = el("div", "row"); list.forEach(st => grid.appendChild(card(st)));
    box.append(head, grid);
  }

  function renderCategory() {
    const c = catById(curCat), m = $("main");
    document.title = c.name + " - Story Library";
    m.append(el("h1", "page-title", c.icon + " " + c.name), el("p", "page-sub", c.desc));
    const grid = el("div", "shelf");
    STORIES.filter(s => s.cat === c.id).forEach(s => grid.appendChild(card(s)));
    m.appendChild(grid);
  }

  function renderReader() {
    const a = $("reader");
    if (!story) { a.innerHTML = '<div class="notfound">That story could not be found.<br><br><a href="index.html" style="color:#d2ac66">← Back to the library</a></div>'; return; }
    const c = story.chapters[chIdx];
    document.title = c.title + " - " + story.title;
    a.style.fontSize = fs + "px";
    const crumbRow = el("div", "crumbrow");
    crumbRow.append(el("div", "crumb", story.title + " - Chapter " + (chIdx + 1) + " of " + story.chapters.length), heart(story.id));
    a.appendChild(crumbRow);
    a.appendChild(el("h1", "", c.title));
    const fig = el("figure", "art"); fig.innerHTML = c.art; fig.appendChild(el("figcaption", "", c.cap || "")); a.appendChild(fig);
    c.text.forEach(t => a.appendChild(el("p", "", t)));
    const pg = el("div", "pager");
    const prev = el("a", chIdx === 0 ? "off" : "", "← Previous"); prev.href = chIdx === 0 ? "#" : readUrl(story, chIdx - 1);
    const last = chIdx === story.chapters.length - 1;
    const next = el("a", "", last ? "Back to " + catById(story.cat).name : "Next →"); next.href = last ? catById(story.cat).page : readUrl(story, chIdx + 1);
    pg.append(prev, next); a.appendChild(pg);
    const dots = el("div", "dots"); story.chapters.forEach((_, i) => dots.appendChild(el("i", i === chIdx ? "on" : ""))); a.appendChild(dots);
    const bar = $("progress");
    const frac = () => { const h = document.documentElement; return h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight); };
    let saveT = null;
    window.addEventListener("scroll", () => {
      bar.style.width = (frac() * 100) + "%";
      clearTimeout(saveT); saveT = setTimeout(() => setProgress(story.id, chIdx, frac()), 400);
    }, { passive: true });
    const saved = progress()[story.id];            // read before we overwrite it
    setProgress(story.id, chIdx, saved && saved.ch === chIdx ? saved.p : 0);
    // coming from "Continue reading": jump back to where you stopped
    if (q.get("r") === "1" && saved && saved.ch === chIdx && saved.p > 0.02) {
      setTimeout(() => { const h = document.documentElement; window.scrollTo(0, saved.p * (h.scrollHeight - h.clientHeight)); }, 80);
    }
  }

  buildHeader();
  if (page === "home") renderHome();
  else if (page === "category") renderCategory();
  else if (page === "read") renderReader();
})();
