/* =====================================================
   New Year theme for the chat: lights + glowing 2027.
   Switches on by itself at 11:59 PM on 31 Dec 2026 (IST)
   and switches off again at 11:59 PM on 1 Jan 2027. Nothing to do by hand.
   (Add ?ny=1 to the address to preview it any time.)
   ===================================================== */
(function () {
  const START = Date.parse("2026-12-31T23:59:00+05:30");
  const END = Date.parse("2027-01-01T23:59:00+05:30");
  const now = Date.now();
  let preview = false;
  try { preview = /[?&]ny=1\b/.test(location.search); } catch (e) {}
  if (!preview && (now < START || now >= END)) return;

  const root = document.documentElement;
  root.classList.add("ny");

  function build() {
    const body = document.body;
    if (!body || document.getElementById("nyLights")) return;

    // string of lights across the top
    const lights = document.createElement("div");
    lights.id = "nyLights";
    const COLORS = ["#ff5c7a", "#ffd166", "#5eead4", "#7aa2ff", "#c084fc", "#ff9f43"];
    const W = Math.min(window.innerWidth, 720), step = 34, n = Math.ceil(W / step) + 1;
    let html = '<svg class="wire" viewBox="0 0 ' + W + ' 30" preserveAspectRatio="none"><path d="M0 4 ';
    for (let i = 0; i < n; i++) html += "Q " + (i * step + step / 2) + " 15 " + ((i + 1) * step) + " 4 ";
    html += '" fill="none" stroke="#3b3a48" stroke-width="1.6"/></svg>';
    for (let i = 0; i < n; i++) {
      const c = COLORS[i % COLORS.length];
      const x = i * step + step / 2;
      html += '<i class="bulb" style="left:' + (x - 5) + 'px;--c:' + c + ';animation-delay:' + ((i % 6) * 0.35).toFixed(2) + 's"></i>';
    }
    lights.innerHTML = html;
    body.appendChild(lights);

    // glowing 2027 behind the messages
    const mark = document.createElement("div");
    mark.id = "nyMark"; mark.textContent = "2027";
    body.appendChild(mark);

    // greeting that shows for a few seconds
    const hi = document.createElement("div");
    hi.id = "nyHi"; hi.textContent = "✨ Happy New Year 2027 ✨";
    body.appendChild(hi);
    setTimeout(() => hi.classList.add("gone"), 6500);

    // soft sparkles
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = document.createElement("canvas");
    cv.id = "nySpark"; body.appendChild(cv);
    const ctx = cv.getContext("2d");
    let w = 0, h = 0;
    const fit = () => { w = cv.width = window.innerWidth; h = cv.height = window.innerHeight; };
    fit(); window.addEventListener("resize", fit);
    const P = [];
    for (let i = 0; i < 46; i++) P.push({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2, s: 0.015 + Math.random() * 0.05, t: Math.random() * 6.28, c: COLORS[i % COLORS.length], gold: Math.random() < 0.55 });
    let last = 0;
    function tick(ts) {
      requestAnimationFrame(tick);
      if (document.visibilityState !== "visible" || ts - last < 40) return;
      last = ts;
      ctx.clearRect(0, 0, w, h);
      P.forEach(p => {
        p.t += 0.06; p.y += p.s / 60; if (p.y > 1.02) { p.y = -0.02; p.x = Math.random(); }
        const a = 0.25 + 0.55 * Math.abs(Math.sin(p.t));
        ctx.globalAlpha = a; ctx.fillStyle = p.gold ? "#ffd98a" : p.c;
        const x = p.x * w + Math.sin(p.t * 0.5) * 6, y = p.y * h;
        ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
        if (p.r > 1.9) { ctx.globalAlpha = a * 0.6; ctx.fillRect(x - p.r * 2.4, y - 0.4, p.r * 4.8, 0.8); ctx.fillRect(x - 0.4, y - p.r * 2.4, 0.8, p.r * 4.8); }
      });
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(tick);
  }
  if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
})();
