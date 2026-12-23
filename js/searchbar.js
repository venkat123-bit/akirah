/* =====================================================
   searchbar.js - search bar with a snow cap on top
   Load it AFTER snow.js.
   ===================================================== */
(function () {
  // Change these to match your page
  const PLACE_AFTER = "h1 + p";          // the subtitle under "Story Library"
  const CARDS = ".story-card";           // one story card
  const SECTIONS = "section";            // one shelf (Anime, Comics, ...)

  const css = document.createElement("style");
  css.textContent = `
    .snowsearch{position:relative;max-width:820px;margin:52px 0 24px}
    .snowsearch input{box-sizing:border-box;width:100%;height:64px;padding:8px 24px 0;
      font:inherit;font-size:18px;color:#ece7da;background:#2b2a27;
      border:1px solid #45433d;border-radius:20px;outline:none}
    .snowsearch input::placeholder{color:#9d998d}
    .snowsearch input:focus{border-color:#e0a84e}
    .snowsearch svg{position:absolute;left:-4px;top:-26px;width:calc(100% + 8px);height:44px;
      pointer-events:none;filter:drop-shadow(0 3px 2px rgba(0,0,0,.35))}
    .snowsearch.bare svg{display:none}
    .snowsearch p{margin:10px 4px 0;color:#a8a396}
  `;
  document.head.appendChild(css);

  const box = document.createElement("div");
  box.className = "snowsearch";
  box.innerHTML = `
    <input type="search" placeholder="Search stories" aria-label="Search stories">
    <svg viewBox="0 0 800 44" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#e9e9e7" d="M2 36 C0 20 20 10 48 9 C80 6 100 13 140 11 C210 7 250 3 330 6
        C400 9 440 12 520 7 C600 2 660 9 720 8 C770 7 798 18 798 34 C798 44 780 43 762 40
        C730 34 700 37 660 39 C600 42 560 33 490 34 C430 35 400 41 330 38 C270 35 230 33 170 37
        C120 40 90 33 50 36 C28 38 4 46 2 36 Z"/>
    </svg>
    <p role="status" hidden>No stories match. Try a shorter word.</p>`;

  const anchor = document.querySelector(PLACE_AFTER);
  if (anchor) anchor.after(box); else document.body.prepend(box);

  const input = box.querySelector("input");
  const empty = box.querySelector("p");

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    const cards = document.querySelectorAll(CARDS);
    let found = 0;
    cards.forEach(c => {
      const hit = c.textContent.toLowerCase().includes(q);
      c.style.display = hit ? "" : "none";
      if (hit) found++;
    });
    document.querySelectorAll(SECTIONS).forEach(s => {
      if (!s.querySelector(CARDS)) return;
      s.style.display = [...s.querySelectorAll(CARDS)].some(c => c.style.display !== "none") ? "" : "none";
    });
    empty.hidden = !(q && cards.length && !found);
  });

  // the snow cap follows the snow on/off switch in the ☰ menu
  const sync = () => box.classList.toggle("bare", localStorage.getItem("snow") === "off");
  if (window.Snow) {
    const toggle = window.Snow.toggle;
    window.Snow.toggle = () => { const on = toggle(); sync(); return on; };
  }
  sync();
})();
