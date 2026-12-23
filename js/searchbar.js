/* =====================================================
   searchbar.js - story search with a snow cap on top
   Needs js/stories.js and js/site.js loaded first.
   ===================================================== */
(function () {
  const page = document.body.dataset.page;
  const anchor = document.querySelector(page === "home" ? ".hero p" : ".page-sub");
  if (!anchor) return;

  const css = document.createElement("style");
  css.textContent = `
    .snowsearch{position:relative;margin:44px 0 16px}
    .snowsearch input{width:100%;height:62px;padding:8px 24px 0;font-family:var(--sans);font-size:17px;
      color:var(--text);background:#2b2a27;border:1px solid #45433d;border-radius:20px;outline:none}
    .snowsearch input:focus{border-color:var(--gold)}
    .snowsearch svg{position:absolute;left:-4px;top:-26px;width:calc(100% + 8px);height:44px;
      pointer-events:none;filter:drop-shadow(0 3px 2px rgba(0,0,0,.35))}
    .snowsearch.bare svg{display:none}
    .noresult{color:var(--muted);font-family:var(--sans);margin:10px 4px}
    #results{margin:18px 0}
  `;
  document.head.appendChild(css);

  const box = document.createElement("div");
  box.className = "snowsearch";
  box.innerHTML = `
    <input type="search" placeholder="Search stories" aria-label="Search stories">
    <svg viewBox="0 0 800 44" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#e9e9e7" d="M2 36C0 20 20 10 48 9C80 6 100 13 140 11C210 7 250 3 330 6C400 9 440 12 520 7C600 2 660 9 720 8C770 7 798 18 798 34C798 44 780 43 762 40C730 34 700 37 660 39C600 42 560 33 490 34C430 35 400 41 330 38C270 35 230 33 170 37C120 40 90 33 50 36C28 38 4 46 2 36Z"/>
    </svg>`;
  const empty = document.createElement("p");
  empty.className = "noresult hidden";
  empty.setAttribute("role", "status");
  empty.textContent = "No stories match. Try a shorter word.";
  const results = document.createElement("div");
  results.id = "results";
  results.className = "shelf hidden";
  anchor.after(box, empty, results);

  const list = page === "category" ? STORIES.filter(s => s.cat === document.body.dataset.cat) : STORIES;
  const normal = () => document.querySelectorAll("main > .shelf-head, main > .shelf, .chips");

  function card(s) {
    const a = document.createElement("a");
    a.className = "card";
    a.href = "read.html?s=" + encodeURIComponent(s.id) + "&c=0";
    a.innerHTML = s.chapters[0].art + '<div class="info"><b></b><span></span><em></em></div>';
    a.querySelector("b").textContent = s.title;
    a.querySelector("span").textContent = s.blurb;
    a.querySelector("em").textContent = s.chapters.length + " chapters";
    return a;
  }

  box.querySelector("input").addEventListener("input", e => {
    const q = e.target.value.trim().toLowerCase();
    const found = q ? list.filter(s => (s.title + " " + s.blurb + " " + s.cat).toLowerCase().includes(q)) : [];
    results.replaceChildren(...found.map(card));
    results.classList.toggle("hidden", !found.length);
    empty.classList.toggle("hidden", !q || found.length > 0);
    normal().forEach(n => n.classList.toggle("hidden", !!q));
  });

  // the snow cap follows the snow switch in the ☰ menu
  const sync = () => box.classList.toggle("bare", localStorage.getItem("snow") === "off");
  addEventListener("snowchange", sync);
  sync();
})();
