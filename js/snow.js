/* =====================================================
   snow.js - gentle falling snow that reacts to your finger / mouse
   Turn it on or off from the ☰ menu (the choice is remembered).
   ===================================================== */
(function () {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const cv = document.createElement("canvas");
  cv.id = "snow";
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:15";
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");

  let W = 0, H = 0, flakes = [], raf = 0, wind = 0, target = 0, last = 0;
  let on = localStorage.getItem("snow") !== "off";

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(170, Math.max(50, Math.floor(W / 7)));
    flakes = Array.from({ length: n }, () => flake(true));
  }
  function flake(init) {
    const depth = Math.random();                       // 0 = far, 1 = near
    return { x: Math.random() * W, y: init ? Math.random() * H : -12, r: 1 + depth * 3.4, vy: 0.35 + depth * 1.5, ph: Math.random() * 6.28, sw: 0.3 + Math.random() * 0.9, o: 0.35 + depth * 0.6 };
  }

  function frame(t) {
    const dt = Math.min(2, (t - last) / 16.7 || 1); last = t;
    ctx.clearRect(0, 0, W, H);
    wind += (target - wind) * 0.04; target *= 0.97;     // wind slowly settles
    for (const f of flakes) {
      f.ph += 0.012 * dt;
      f.x += (Math.sin(f.ph) * f.sw + wind * (0.4 + f.r / 4)) * dt;
      f.y += f.vy * dt;
      if (f.y > H + 12) Object.assign(f, flake(false), { x: Math.random() * W });
      if (f.x > W + 12) f.x = -12; else if (f.x < -12) f.x = W + 12;
      ctx.globalAlpha = f.o;
      if (f.r > 2.6) { const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.2); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 2.2, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }

  // wind from finger / mouse movement, and a little from scrolling
  let px = null;
  addEventListener("pointermove", e => { if (px !== null) target = Math.max(-6, Math.min(6, target + (e.clientX - px) * 0.08)); px = e.clientX; }, { passive: true });
  addEventListener("pointerup", () => { px = null; }, { passive: true });
  addEventListener("scroll", () => { target += (Math.random() - .5) * 0.6; }, { passive: true });
  addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (on) start(); });

  window.Snow = {
    isOn: () => on,
    toggle() { on = !on; localStorage.setItem("snow", on ? "on" : "off"); on ? start() : stop(); dispatchEvent(new Event("snowchange")); return on; }
  };
  size(); if (on) start();
})();
