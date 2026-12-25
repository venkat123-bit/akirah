/* =====================================================
   stories.js - all stories, drawings and categories
   ===================================================== */

/* ---------- tiny drawing helpers (all drawings are original) ---------- */
let _n = 0;
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const svg = (defs, body) => `<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${body}</svg>`;
const stars = (seed, n, w = 600, h = 200) => { const r = rng(seed); let o = ""; for (let i = 0; i < n; i++) o += `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h).toFixed(0)}" r="${(0.8 + r() * 1.2).toFixed(1)}" fill="#fff" opacity="${(0.45 + r() * 0.5).toFixed(2)}"/>`; return o; };
const cloud = (x, y, s = 1, c = "#fff", o = .9) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="40" ry="11"/><ellipse cx="-18" cy="-8" rx="20" ry="11"/><ellipse cx="14" cy="-11" rx="24" ry="13"/></g>`;
const pine = (x, y, h, c) => `<polygon points="${x},${y - h} ${x - h * .28},${y} ${x + h * .28},${y}" fill="${c}"/><polygon points="${x},${y - h * 1.25} ${x - h * .22},${y - h * .45} ${x + h * .22},${y - h * .45}" fill="${c}"/>`;
const person = (x, y, c, sc = 1, hat = false) => `<g transform="translate(${x} ${y}) scale(${sc})"><circle cx="0" cy="-34" r="8" fill="${c}"/>${hat ? `<path d="M-13 -38 H13 M-8 -38 Q0 -54 8 -38Z" stroke="${c}" stroke-width="3" fill="${c}"/>` : ""}<path d="M-9 -26 H9 L12 8 H-12Z" fill="${c}"/><path d="M-6 8 V34 M6 8 V34" stroke="${c}" stroke-width="7" stroke-linecap="round"/></g>`;
const dragon = (x, y, c, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})" fill="${c}"><ellipse cx="0" cy="0" rx="46" ry="20"/><path d="M-40 4 Q-90 10 -110 -20 Q-80 -6 -40 -8Z"/><path d="M-10 -12 L-30 -70 L16 -18Z"/><path d="M14 -14 L50 -60 L44 -6Z" opacity=".8"/><ellipse cx="50" cy="-6" rx="20" ry="12"/><path d="M62 -16 L70 -32 L56 -18Z"/><circle cx="56" cy="-9" r="2.6" fill="#ffe27a"/></g>`;
const robot = (x, y, c, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-16" y="-34" width="32" height="30" rx="7" fill="${c}"/><rect x="-11" y="-28" width="22" height="12" rx="4" fill="#0e1a22"/><circle cx="-5" cy="-22" r="3" fill="#7ff0ff"/><circle cx="5" cy="-22" r="3" fill="#7ff0ff"/><path d="M0 -34 V-46" stroke="${c}" stroke-width="3"/><circle cx="0" cy="-48" r="4" fill="#ffd66b"/><rect x="-20" y="-2" width="40" height="30" rx="8" fill="${c}"/><path d="M-20 6 L-34 22 M20 6 L34 18" stroke="${c}" stroke-width="6" stroke-linecap="round"/><rect x="-18" y="28" width="12" height="8" rx="3" fill="#4b5766"/><rect x="6" y="28" width="12" height="8" rx="3" fill="#4b5766"/></g>`;
const glow = (x, y, r, c) => { const id = "gl" + (++_n); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`; };

/* ---------- scene builders ---------- */
function sceneSpace(o) {
  const id = "sp" + (++_n), px = o.px || 440, py = o.py || 110, pr = o.pr || 70;
  return svg(grad(id, o.c[0], o.c[1]), `<rect width="600" height="320" fill="url(#${id})"/>${stars(o.seed || 7, 80, 600, 320)}
 <circle cx="${px}" cy="${py}" r="${pr}" fill="${o.planet}"/><circle cx="${px - pr * .3}" cy="${py - pr * .3}" r="${pr * .75}" fill="#000" opacity=".16"/>
 <ellipse cx="${px}" cy="${py}" rx="${pr * 1.7}" ry="${pr * .28}" fill="none" stroke="${o.ring || "#fff"}" stroke-width="5" opacity=".55" transform="rotate(-18 ${px} ${py})"/>
 ${o.station ? `<g transform="translate(150 200)"><circle r="46" fill="none" stroke="#9aa7c0" stroke-width="8"/><rect x="-7" y="-62" width="14" height="124" fill="#7e8aa5"/><circle r="10" fill="#ffd66b"/><circle cx="-34" cy="-8" r="3" fill="#ffd66b"/><circle cx="30" cy="16" r="3" fill="#ffd66b"/><circle cx="8" cy="-36" r="3" fill="#ffd66b"/><rect x="-86" y="-4" width="34" height="8" fill="#5b6a8a"/><rect x="52" y="-4" width="34" height="8" fill="#5b6a8a"/></g>` : ""}
 ${o.ship ? `<g transform="translate(${o.sx || 250} ${o.sy || 230}) rotate(-10)"><path d="M0 0 L70 -14 L100 0 L70 14Z" fill="#cfd6e4"/><path d="M0 0 L-30 -10 L-30 10Z" fill="#ffae42"/><circle cx="62" cy="0" r="5" fill="#8fd3ff"/></g>` : ""}
 ${o.wave ? `<path d="M0 250 Q150 210 300 250 T600 240" stroke="#7ff0ff" stroke-width="3" fill="none" opacity=".7"/><path d="M0 266 Q150 226 300 266 T600 256" stroke="#7ff0ff" stroke-width="2" fill="none" opacity=".4"/>` : ""}`);
}
function sceneSky(o) {
  const id = "sk" + (++_n);
  const isl = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 H60 Q40 14 0 50 Q-40 14 -60 0Z" fill="${o.rock || "#6b5a4a"}"/><path d="M-60 0 Q0 -22 60 0Z" fill="${o.grass || "#5fae6a"}"/><rect x="-10" y="-30" width="20" height="30" fill="#e7dfcf"/><polygon points="-14,-30 14,-30 0,-48" fill="#c8523f"/></g>`;
  const glider = (x, y, s, c, ang = -8) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><path d="M-34 0 L0 -8 L34 0 L0 4Z" fill="${c}"/><circle cx="0" cy="-12" r="4" fill="#2a2a3c"/><path d="M0 -8 V4" stroke="#2a2a3c" stroke-width="3"/></g>`;
  return svg(grad(id, o.c[0], o.c[1]), `<rect width="600" height="320" fill="url(#${id})"/>
 <circle cx="${o.sx || 450}" cy="${o.sy || 90}" r="${o.sr || 44}" fill="${o.sun || "#fff1c1"}"/>
 ${cloud(100, 70, 1.2, o.cl || "#fff")}${cloud(330, 140, 1.5, o.cl || "#fff", .75)}${cloud(520, 220, 1.3, o.cl || "#fff", .8)}${cloud(60, 250, 1.6, o.cl || "#fff", .7)}
 ${isl(170, 190, 1.2)}${isl(430, 150, .7)}
 ${(o.gliders || []).map(g => glider(g[0], g[1], g[2], g[3] || "#ff7a59", g[4])).join("")}
 ${o.storm ? `<g fill="#2b2f45" opacity=".85"><ellipse cx="300" cy="40" rx="210" ry="40"/><ellipse cx="480" cy="60" rx="140" ry="34"/></g><path d="M330 70 L316 110 L340 104 L322 150" stroke="#fff6b0" stroke-width="4" fill="none" stroke-linejoin="round"/>` : ""}`);
}
function sceneCity(o) {
  const id = "ct" + (++_n), r = rng(o.seed || 11);
  let b = "", x = -10;
  while (x < 600) { const w = 40 + r() * 50, h = 70 + r() * 140; b += `<rect x="${x.toFixed(0)}" y="${(290 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${(h + 40).toFixed(0)}" fill="${o.bld || "#0b1226"}"/>`; for (let wy = 290 - h + 12; wy < 280; wy += 20) for (let wx = x + 8; wx < x + w - 8; wx += 14) if (r() > .6) b += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="5" height="8" fill="${o.win || "#ffd966"}" opacity=".85"/>`; x += w + 4; }
  return svg(grad(id, o.c[0], o.c[1]), `<rect width="600" height="320" fill="url(#${id})"/>${stars(o.seed || 11, 30, 600, 120)}<circle cx="${o.mx || 90}" cy="${o.my || 70}" r="34" fill="${o.moon || "#f6f1de"}"/>${b}<rect y="286" width="600" height="34" fill="${o.bld || "#0b1226"}"/>
 ${o.fig ? person(o.fig[0], o.fig[1], o.fig[2] || "#e8e2d0", 1.15) + `<path d="M${o.fig[0] - 12} ${o.fig[1] - 20} Q${o.fig[0] - 60} ${o.fig[1] - 10} ${o.fig[0] - 80} ${o.fig[1] + 6}" stroke="${o.cape || "#ff6a3d"}" stroke-width="6" fill="none" stroke-linecap="round"/>` : ""}
 ${o.drone ? `<g transform="translate(${o.drone[0]} ${o.drone[1]})"><rect x="-14" y="-5" width="28" height="10" rx="4" fill="#3a3f55"/><path d="M-24 -9 H-6 M6 -9 H24" stroke="#7a82a0" stroke-width="3"/><circle cx="0" cy="0" r="3" fill="#ff4d4d"/></g>` : ""}`);
}
function sceneCastle(o) {
  const id = "cs" + (++_n);
  return svg(grad(id, o.c[0], o.c[1]), `<rect width="600" height="320" fill="url(#${id})"/>${o.night ? stars(o.seed || 5, 50, 600, 160) : cloud(120, 70, 1.2, "#fff", .8) + cloud(460, 50, 1.1, "#fff", .7)}
 <circle cx="${o.sx || 90}" cy="${o.sy || 70}" r="30" fill="${o.sun || "#fff1c1"}"/>
 <path d="M0 250 Q150 200 300 240 T600 230 V320 H0Z" fill="${o.h1 || "#2a4a3a"}"/>
 <g fill="${o.cas || "#2b2540"}"><rect x="380" y="130" width="40" height="110"/><rect x="430" y="100" width="50" height="140"/><rect x="490" y="140" width="40" height="100"/><rect x="420" y="180" width="20" height="60"/>
  <polygon points="376,130 424,130 400,96"/><polygon points="426,100 484,100 455,56"/><polygon points="486,140 534,140 510,108"/></g>
 <g fill="#ffd966"><rect x="396" y="150" width="8" height="12"/><rect x="450" y="124" width="8" height="12"/><rect x="506" y="160" width="8" height="12"/></g>
 <path d="M0 270 Q200 240 400 262 T600 258 V320 H0Z" fill="${o.h2 || "#1b3328"}"/>
 ${o.dragon ? dragon(o.dragon[0], o.dragon[1], o.dragonC || "#7a3dbd", o.dragon[2] || 1) : ""}
 ${o.fig ? person(o.fig[0], o.fig[1], "#e8e2d0", 1) : ""}`);
}
function sceneForest(o) {
  const id = "fr" + (++_n), r = rng(o.seed || 3);
  let p = ""; for (let i = 0; i < 22; i++) p += pine(r() * 620, 270 + r() * 40, 50 + r() * 40, o.pine || "#12301f");
  return svg(grad(id, o.c[0], o.c[1]), `<rect width="600" height="320" fill="url(#${id})"/>${o.night ? stars(o.seed || 3, 50, 600, 140) : ""}
 <circle cx="${o.sx || 460}" cy="${o.sy || 80}" r="36" fill="${o.sun || "#fff1c1"}"/>
 <path d="M0 230 Q120 170 240 220 T480 200 T600 215 V320 H0Z" fill="${o.h1 || "#244a35"}"/>${p}
 <path d="M0 290 Q300 262 600 288 V320 H0Z" fill="${o.h2 || "#0e2218"}"/>
 ${o.cabin ? `<g transform="translate(120 262)"><rect x="-26" y="-24" width="52" height="30" fill="#3b2a1f"/><polygon points="-32,-24 32,-24 0,-48" fill="#5a3a28"/><rect x="-6" y="-16" width="12" height="12" fill="#ffd66b"/></g>` : ""}
 ${o.fig ? person(o.fig[0], o.fig[1], "#e8e2d0", 1.1) : ""}${o.dragon ? dragon(o.dragon[0], o.dragon[1], o.dragonC || "#e8884a", o.dragon[2] || 1) : ""}`);
}
function sceneSea(o) {
  const id = "se" + (++_n);
  let w = ""; for (let i = 0; i < 6; i++) w += `<path d="M0 ${215 + i * 18} q25-10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" stroke="${o.wave || "#5d8fb3"}" stroke-width="2.5" fill="none" opacity="${(.8 - i * .1).toFixed(1)}"/>`;
  return svg(grad(id, o.c[0], o.c[1]), `<rect width="600" height="320" fill="url(#${id})"/>${o.night ? stars(o.seed || 9, 50, 600, 190) : cloud(110, 60, 1.2, "#fff", .8) + cloud(420, 95, 1.1, "#fff", .7)}
 <circle cx="${o.sx || 300}" cy="${o.sy || 180}" r="40" fill="${o.sun || "#fff1c1"}"/><rect y="205" width="600" height="115" fill="${o.sea || "#235b7d"}"/>${w}
 ${o.island ? `<g><path d="M440 212 Q500 150 570 212Z" fill="#2f5d3a"/><path d="M430 214 H580" stroke="#e8d39a" stroke-width="8"/><g stroke="#2a1a10" stroke-width="3" fill="#3f8a4c"><path d="M520 180 V150"/><path d="M520 150 q-18-4-26 6 M520 150 q18-4 26 6 M520 150 q0-16 0-22"/></g></g>` : ""}
 <g transform="translate(${o.shipx || 150} ${o.shipy || 232})"><path d="M0 0 H70 Q62 18 48 20 H20 Q6 18 0 0Z" fill="#5b3f27"/><rect x="33" y="-46" width="3" height="46" fill="#d9d2c3"/><path d="M36 -46 L62 -8 H36Z" fill="#f2ecdc"/><path d="M33 -40 L10 -8 H33Z" fill="#e0d8c4"/></g>`);
}
function sceneDesert(o) {
  const id = "de" + (++_n);
  return svg(grad(id, o.c[0], o.c[1]), `<rect width="600" height="320" fill="url(#${id})"/><circle cx="${o.sx || 420}" cy="${o.sy || 110}" r="60" fill="${o.sun || "#ffe9a6"}"/>
 <path d="M0 240 Q150 170 300 235 T600 215 V320 H0Z" fill="${o.d1 || "#d9a45e"}"/><path d="M0 280 Q200 220 400 275 T600 262 V320 H0Z" fill="${o.d2 || "#b97f3f"}"/>
 <polygon points="90,236 150,236 120,170" fill="#c28c4a"/>${o.fig ? person(o.fig[0], o.fig[1], "#3a2a1e", 1) : ""}`);
}
function sceneMystery(o) {
  const id = "my" + (++_n);
  return svg(grad(id, o.c[0], o.c[1]) + glow(0, 0, 0, "#ffe9a0"), `<rect width="600" height="320" fill="url(#${id})"/>
 <g fill="#0e0f18"><rect x="0" y="90" width="120" height="230"/><rect x="460" y="70" width="140" height="250"/><rect x="130" y="140" width="80" height="180"/></g>
 <g fill="#ffd66b" opacity=".75"><rect x="20" y="120" width="12" height="16"/><rect x="60" y="170" width="12" height="16"/><rect x="490" y="110" width="12" height="16"/><rect x="540" y="160" width="12" height="16"/></g>
 <rect y="270" width="600" height="50" fill="#14151f"/>
 <g transform="translate(${o.lx || 300} 0)"><rect x="-3" y="110" width="6" height="170" fill="#1d1f2a"/><circle cx="0" cy="106" r="70" fill="url(#gl${_n})"/><rect x="-9" y="94" width="18" height="22" rx="4" fill="#ffe9a0"/></g>
 <g fill="#9aa3b8" opacity=".25"><ellipse cx="120" cy="268" rx="140" ry="18"/><ellipse cx="420" cy="280" rx="170" ry="20"/><ellipse cx="260" cy="250" rx="110" ry="12"/></g>
 ${person(o.fig ? o.fig[0] : 380, o.fig ? o.fig[1] : 270, "#05060a", 1.2, true)}`);
}
function sceneBelfry(o) {
  const id = "bf" + (++_n);
  return svg(grad(id, o.c[0], o.c[1]), `<rect width="600" height="320" fill="url(#${id})"/>${stars(6, 60, 600, 200)}<circle cx="110" cy="70" r="36" fill="#f6f1de"/>
 <path d="M0 270 Q300 235 600 268 V320 H0Z" fill="#0d1a14"/>
 <g transform="translate(330 0)"><rect x="-44" y="110" width="88" height="170" fill="#262235"/><polygon points="-54,110 54,110 0,40" fill="#3a2f4a"/><rect x="-24" y="126" width="48" height="60" rx="24" fill="#0a0912"/>
  <g transform="translate(0 164)"><path d="M-17 0 Q-17 -26 0 -28 Q17 -26 17 0 Z" fill="#c9a24a"/><circle cx="0" cy="3" r="4" fill="#8c6a22"/></g>
  <rect x="-10" y="215" width="20" height="65" fill="#14121c"/></g>
 <g fill="#0a0912" opacity=".9"><path d="M440 90 q8-8 16 0 q8-8 16 0"/><path d="M480 120 q6-6 12 0 q6-6 12 0"/></g>
 ${o.fig ? person(o.fig[0], o.fig[1], "#05060a", 1, true) : ""}`);
}
function sceneClock(o) {
  const id = "ck" + (++_n);
  const gear = (x, y, r, c) => { let t = ""; for (let i = 0; i < 12; i++) t += `<rect x="${x - 6}" y="${y - r - 8}" width="12" height="16" fill="${c}" transform="rotate(${i * 30} ${x} ${y})"/>`; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>${t}<circle cx="${x}" cy="${y}" r="${r * .45}" fill="${o.c[0]}"/>`; };
  return svg(grad(id, o.c[0], o.c[1]), `<rect width="600" height="320" fill="url(#${id})"/>
 ${gear(110, 90, 46, "#6b5b3e")}${gear(215, 190, 30, "#8a7648")}${gear(70, 245, 34, "#7d6a44")}${gear(520, 240, 48, "#6b5b3e")}
 <circle cx="330" cy="160" r="112" fill="#e9dfc4" stroke="#8c6d2f" stroke-width="10"/>
 <g stroke="#3a2c12" stroke-width="4">${[...Array(12)].map((_, i) => `<path d="M330 ${160 - 100} v14" transform="rotate(${i * 30} 330 160)"/>`).join("")}</g>
 <path d="M330 160 L406 176" stroke="#2a1d08" stroke-width="6" stroke-linecap="round"/>
 <path d="M330 160 L381 168" stroke="#2a1d08" stroke-width="10" stroke-linecap="round"/><circle cx="330" cy="160" r="8" fill="#8c6d2f"/>
 ${o.fig ? person(o.fig[0], o.fig[1], "#0b0a0f", .9, true) : ""}`);
}
function sceneGarden(o) {
  const id = "ga" + (++_n), r = rng(o.seed || 4);
  let f = ""; for (let i = 0; i < (o.flowers || 0); i++) { const x = 40 + r() * 520, y = 262 + r() * 44, c = o.fc[Math.floor(r() * o.fc.length)]; f += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} v-18" stroke="#3f8a4c" stroke-width="3"/><circle cx="${x.toFixed(0)}" cy="${(y - 22).toFixed(0)}" r="7" fill="${c}"/><circle cx="${x.toFixed(0)}" cy="${(y - 22).toFixed(0)}" r="3" fill="#ffe27a"/>`; }
  return svg(grad(id, o.c[0], o.c[1]), `<rect width="600" height="320" fill="url(#${id})"/><circle cx="470" cy="80" r="${o.sr || 40}" fill="${o.sun || "#ffd8a0"}"/>${o.stars ? stars(8, 40, 600, 150) : ""}
 <path d="M0 250 Q200 215 400 245 T600 240 V320 H0Z" fill="${o.g1 || "#7a6a55"}"/><path d="M0 290 Q300 262 600 288 V320 H0Z" fill="${o.g2 || "#5d4f3f"}"/>
 <g transform="translate(470 250)"><rect x="-40" y="-40" width="80" height="40" fill="#cfd6e4" opacity=".7"/><polygon points="-46,-40 46,-40 0,-72" fill="#9aa7c0" opacity=".8"/></g>
 ${f}${o.sprout ? `<g stroke="#4aa35a" stroke-width="4" fill="none" stroke-linecap="round"><path d="M200 290 q-4-14 0-24 M200 276 q-10-8-18-4 M200 270 q10-8 18-4"/></g>` : ""}
 ${robot(o.rx || 300, 270, "#d7dde8", 1.4)}${o.can ? `<g transform="translate(${(o.rx || 300) + 54} 258)"><rect x="-8" y="-8" width="22" height="16" fill="#6e86a8"/><path d="M14 -2 L30 -12" stroke="#6e86a8" stroke-width="4"/><path d="M34 -6 v10 M38 -4 v12 M30 -4 v9" stroke="#7ff0ff" stroke-width="2"/></g>` : ""}`);
}
function sceneMap(o) {
  return svg(`<linearGradient id="mp${++_n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9d6a6"/><stop offset="1" stop-color="#cfb27a"/></linearGradient>`, `<rect width="600" height="320" fill="#3a2a1e"/><rect x="24" y="18" width="552" height="284" rx="8" fill="url(#mp${_n})"/>
 <path d="M60 230 Q90 170 150 190 Q190 140 250 160 Q300 120 340 170 Q400 150 430 200 Q500 190 540 240 Q420 290 300 265 Q180 290 60 230Z" fill="#b8c99a" stroke="#6b5a3a" stroke-width="3"/>
 <path d="M100 220 Q160 200 220 215 T340 210 T450 235" stroke="#b03a2e" stroke-width="3" fill="none" stroke-dasharray="8 8"/>
 <g stroke="#b03a2e" stroke-width="6" stroke-linecap="round"><path d="M${o.x || 450} ${(o.y || 225) - 14} l24 24 M${(o.x || 450) + 24} ${(o.y || 225) - 14} l-24 24"/></g>
 <g transform="translate(90 90)"><circle r="34" fill="none" stroke="#6b5a3a" stroke-width="3"/><path d="M0 -30 L6 0 L0 30 L-6 0Z" fill="#8c3b2a"/><path d="M-30 0 L0 5 L30 0 L0 -5Z" fill="#6b5a3a"/></g>
 <g fill="#6b5a3a" opacity=".5"><path d="M440 60 q10-10 20 0 q10-10 20 0"/><path d="M360 90 q8-8 16 0 q8-8 16 0"/></g>
 ${o.ship ? `<g transform="translate(270 70) scale(.7)"><path d="M0 0 H70 Q62 18 48 20 H20 Q6 18 0 0Z" fill="#5b3f27"/><rect x="33" y="-46" width="3" height="46" fill="#4a3a28"/><path d="M36 -46 L62 -8 H36Z" fill="#f2ecdc" stroke="#6b5a3a"/></g>` : ""}`);
}


/* ---------- original stories ---------- */
  // Little cartoon hero used in the comic illustrations.
  const H = (x, y, c, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-9 -26 Q-34 -6 -24 24 L-9 2Z" fill="${c}" opacity=".65"/><circle cx="0" cy="-34" r="8" fill="${c}"/><path d="M-9 -26 H9 L12 6 H-12Z" fill="${c}"/><path d="M-6 6 V34 M6 6 V34" stroke="${c}" stroke-width="7" stroke-linecap="round"/></g>`;

  const lanternChapters = [
    { title: "The Last Light", cap: "The lighthouse at the edge of Marrow Bay, just before dusk.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="sk1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b3f72"/><stop offset=".55" stop-color="#e9855b"/><stop offset="1" stop-color="#f7c873"/></linearGradient>
 <linearGradient id="sea1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#37506e"/><stop offset="1" stop-color="#1c2b40"/></linearGradient>
 <radialGradient id="gl1"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient></defs>
 <rect width="600" height="320" fill="url(#sk1)"/>
 <circle cx="120" cy="215" r="38" fill="#fde7a0"/>
 <rect y="225" width="600" height="95" fill="url(#sea1)"/>
 <path d="M60 225h120M40 245h160M90 265h90" stroke="#fde7a0" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
 <g fill="#5a5f80" opacity=".8"><ellipse cx="400" cy="70" rx="60" ry="9"/><ellipse cx="450" cy="85" rx="45" ry="7"/><ellipse cx="180" cy="55" rx="40" ry="6"/></g>
 <path d="M330 320 L350 245 Q420 225 480 235 Q560 235 600 255 V320Z" fill="#2a2433"/>
 <path d="M360 262 Q420 248 470 255 Q540 252 600 270 V320 H340Z" fill="#1f1a28"/>
 <polygon points="440,238 458,238 452,140 446,140" fill="#f4efe6"/>
 <polygon points="443,205 455,205 454,185 444,185" fill="#c84b3c"/>
 <polygon points="446,165 452,165 451,148 447,148" fill="#c84b3c"/>
 <rect x="441" y="128" width="20" height="14" fill="#2b2b3a"/>
 <rect x="443" y="130" width="16" height="10" fill="#ffe27a"/>
 <polygon points="438,128 464,128 451,112" fill="#c84b3c"/>
 <circle cx="451" cy="135" r="60" fill="url(#gl1)"/>
 <polygon points="443,133 0,95 0,175" fill="#fff3b0" opacity=".25"/>
 <g stroke="#2a2433" stroke-width="2" fill="none" stroke-linecap="round"><path d="M250 90q8-8 16 0q8-8 16 0"/><path d="M290 120q6-6 12 0q6-6 12 0"/><path d="M215 130q5-5 10 0q5-5 10 0"/></g>
</svg>`, text: [
      "At the far edge of Marrow Bay, where the cliffs gave up and the sea began, there stood a lighthouse that no ship had needed for forty years. Its keeper, an old woman named Odalys Finch, climbed its two hundred and twelve steps every single evening anyway.",
      "Nobody in the village could say why. The harbour had long ago moved south, and the charts no longer listed the rocks beneath the tower. The fishermen laughed about it over their nets. \"She's lighting the way for ghosts,\" they said, and then they spat for luck, because nobody in Marrow Bay was entirely sure that she wasn't.",
      "Yet each dusk, as the sky turned the colour of weak tea and then the colour of a bruised plum, the great lamp woke and swept its pale arm across the water. It touched the cliffs, the empty mooring posts, the wrecked jetty with its rotten teeth, and then it went out over the open sea, further than any eye could follow.",
      "\"A light is a promise,\" Odalys told the children who sometimes dared to climb with her. She said it in the same patient voice she used for everything, as if the words were a coat she had worn so long that it had taken her shape. \"It says: someone is here, and someone is waiting.\"",
      "The children nodded politely, the way children do when they have understood nothing at all. But they came back the next evening, and the one after that, drawn by the warm smell of lamp oil, the tin of ginger biscuits she kept on the third landing, and the strange feeling that the whole sea was leaning in to listen.",
      "On the wall of the lamp room hung a small brass hook, and on the hook hung nothing. Odalys dusted it every week. If you asked her about it she only said that it was keeping a place, and that some places must be kept even when you do not know who is coming to fill them."
    ]},
    { title: "The Stranger", cap: "A small boat comes out of the dark, three days from the northern islands.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="sk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1530"/><stop offset="1" stop-color="#2d4a6b"/></linearGradient>
 <linearGradient id="sea2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d3b57"/><stop offset="1" stop-color="#0b1524"/></linearGradient></defs>
 <rect width="600" height="320" fill="url(#sk2)"/>
 <g fill="#fff"><circle cx="60" cy="40" r="1.6"/><circle cx="140" cy="80" r="1.2"/><circle cx="230" cy="30" r="1.8"/><circle cx="330" cy="60" r="1.2"/><circle cx="420" cy="25" r="1.6"/><circle cx="520" cy="70" r="1.4"/><circle cx="560" cy="30" r="1"/><circle cx="90" cy="120" r="1"/><circle cx="470" cy="120" r="1.2"/></g>
 <circle cx="500" cy="60" r="26" fill="#f3f0dc"/><circle cx="510" cy="54" r="22" fill="#0d1530" opacity=".0"/>
 <rect y="180" width="600" height="140" fill="url(#sea2)"/>
 <path d="M440 180 L452 120 L476 120 L486 180Z" fill="#2c2f45"/>
 <rect x="451" y="108" width="26" height="14" fill="#ffe27a"/>
 <path d="M464 112 L0 150 V80Z" fill="#fff3b0" opacity=".15"/>
 <path d="M430 182 H500" stroke="#ffe27a" stroke-opacity=".35" stroke-width="3"/>
 <path d="M440 195 H490 M450 210 H480" stroke="#ffe27a" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
 <g stroke="#3d6286" stroke-width="2.5" stroke-linecap="round" opacity=".7"><path d="M30 215q20-8 40 0t40 0"/><path d="M300 240q20-8 40 0t40 0"/><path d="M80 275q20-8 40 0t40 0"/><path d="M420 290q20-8 40 0t40 0"/></g>
 <g transform="translate(180 235)">
  <path d="M0 0 H130 Q115 36 85 40 H45 Q15 36 0 0Z" fill="#6b4a2f"/>
  <path d="M0 0 H130" stroke="#8c6642" stroke-width="5"/>
  <circle cx="62" cy="-34" r="11" fill="#e3b58f"/>
  <path d="M50 -50 q12 -14 26 0 l-2 8 h-22Z" fill="#37506e"/>
  <rect x="52" y="-24" width="20" height="26" rx="6" fill="#c6783d"/>
  <path d="M72 -14 L118 12" stroke="#8c6642" stroke-width="4" stroke-linecap="round"/>
  <path d="M52 -14 L8 14" stroke="#8c6642" stroke-width="4" stroke-linecap="round"/>
  <rect x="14" y="-8" width="14" height="14" rx="3" fill="#5a3c25"/>
  <path d="M16 12 q-8 6 -14 6" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none"/>
 </g>
</svg>`, text: [
      "On the first night of autumn, a boy stood at the foot of the tower with a canvas bag on his shoulder and salt dried white across his boots. He had blisters on both hands, and the look of someone who had been very brave for a very long time and was only now beginning to feel tired of it.",
      "He said his name was Tobin and that he had rowed from the northern islands. Odalys did not ask why a boy of twelve would row three days across open water. She simply set another cup on the table and poured the tea. In her experience, the best stories arrived on their own, once the kettle had been on long enough.",
      "\"I was told there was a light here,\" Tobin said at last, wrapping both hands around the cup. \"Everyone back home says it went out years ago. The old men say the coast is dark from Harrow Point all the way to the Reach.\"",
      "\"Everyone back home,\" Odalys replied, \"has never climbed the stairs.\"",
      "Tobin looked up, and for the first time since he had stepped ashore, something in his face unclenched. \"My father fishes the deep banks,\" he said. \"Once, years ago, he got lost in a fog so thick he could not see his own bow. He told me that a light found him. A white light, far off, and he followed it all the way home. Last month the other boats started saying that it must have been a trick of the mind, because there is no light. So I came to see.\"",
      "Odalys said nothing for a while. The kettle ticked as it cooled. Outside, the sea breathed in and out against the rocks.",
      "Then she took a small brass key from her apron pocket and set it on the table between them. \"Two hundred and twelve steps,\" she said. \"Mind the ninth one. It creaks.\""
    ]},
    { title: "Two Hundred and Twelve Steps", cap: "Inside the tower, the spiral stair climbs toward the lamp room.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="bg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2438"/><stop offset="1" stop-color="#4a3a3a"/></linearGradient>
 <radialGradient id="gl3"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient></defs>
 <rect width="600" height="320" fill="url(#bg3)"/>
 <g fill="#3a3040" stroke="#241d2d" stroke-width="2">
  <rect x="150" y="0" width="300" height="320"/>
 </g>
 <g stroke="#241d2d" stroke-width="2" opacity=".7"><path d="M150 40H450M150 80H450M150 120H450M150 160H450M150 200H450M150 240H450M150 280H450"/><path d="M210 0V40M330 0V40M270 40V80M390 40V80M210 80V120M330 80V120M270 120V160M390 120V160M210 160V200M330 160V200M270 200V240M390 200V240M210 240V280M330 240V280M270 280V320M390 280V320"/></g>
 <rect x="275" y="60" width="50" height="90" rx="25" fill="#10172b"/>
 <rect x="283" y="68" width="34" height="74" rx="17" fill="#27406a"/>
 <circle cx="300" cy="90" r="2" fill="#fff"/><circle cx="305" cy="112" r="1.5" fill="#fff"/>
 <g fill="#7a5a3a" stroke="#4a3322" stroke-width="2">
  <path d="M150 300 H280 V288 H150Z"/><path d="M200 262 H330 V250 H200Z"/><path d="M270 224 H400 V212 H270Z"/>
  <path d="M320 186 H450 V174 H320Z"/><path d="M250 148 H380 V136 H250Z"/><path d="M180 110 H310 V98 H180Z"/>
 </g>
 <g transform="translate(205 226)">
  <circle cx="0" cy="-24" r="10" fill="#e3b58f"/>
  <path d="M-8 -36 q8 -12 18 0 l-1 7 h-16Z" fill="#37506e"/>
  <rect x="-9" y="-14" width="18" height="30" rx="6" fill="#c6783d"/>
  <path d="M-6 16 v18 M6 16 v18" stroke="#37506e" stroke-width="6" stroke-linecap="round"/>
  <path d="M9 -6 L26 -14" stroke="#c6783d" stroke-width="5" stroke-linecap="round"/>
  <rect x="24" y="-22" width="12" height="16" rx="2" fill="#6b4a2f"/>
  <circle cx="30" cy="-14" r="34" fill="url(#gl3)"/>
  <rect x="26" y="-18" width="8" height="9" fill="#ffe27a"/>
 </g>
</svg>`, text: [
      "The stairs began as stone and ended as iron. For the first fifty steps Tobin counted aloud, because counting was something his father did when he was nervous. By the eightieth he had given up counting and simply climbed, one hand sliding along a rope rail polished smooth by forty years of Odalys's palm.",
      "The ninth step creaked exactly as promised. It made a sound like a small, offended door.",
      "On every landing there was something. On the first, a shelf of tin boxes, each labelled in careful handwriting: wicks, matches, ginger biscuits (emergency). On the second, a window shaped like a keyhole, through which the whole bay hung in the dusk like a painting someone had forgotten to finish. On the third, a row of logbooks stretching back further than Tobin could imagine, their spines cracked and soft as old gloves.",
      "He pulled one down without meaning to. The last entry was dated only the evening before, and it read, in the same patient hand: Light lit at dusk. Wind from the west. No ships. Waiting.",
      "He turned back through the pages and found the same four words, night after night, year after year, with only the weather changing. Light lit. No ships. Waiting.",
      "\"Forty years of nothing,\" Tobin said quietly when Odalys appeared behind him, carrying the lamp. \"Why do you keep writing it down?\"",
      "She took the book gently from his hands. \"Because on the night I stop,\" she said, \"it will be true that no one was coming. As long as I write it, it is only true that no one has come yet. That is a very different thing.\"",
      "The rest of the climb was quiet. At the top, the iron door opened onto a room made entirely of glass, and in the centre of it sat the great lens, tall as a man, humming faintly as it waited to be woken. Beside it, on the little brass hook, hung nothing at all. \"That,\" Odalys said, following his gaze, \"is for the one who comes back.\""
    ]},
    { title: "Storm Warning", cap: "The beam reaches into the dark, and the fishing fleet answers.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="sk4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10131f"/><stop offset="1" stop-color="#2b3347"/></linearGradient>
 <linearGradient id="sea4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a40"/><stop offset="1" stop-color="#080d16"/></linearGradient>
 <radialGradient id="gl4"><stop offset="0" stop-color="#fff6c0"/><stop offset="1" stop-color="#fff6c0" stop-opacity="0"/></radialGradient></defs>
 <rect width="600" height="320" fill="url(#sk4)"/>
 <g fill="#1a1f30"><ellipse cx="120" cy="50" rx="130" ry="36"/><ellipse cx="330" cy="30" rx="150" ry="34"/><ellipse cx="520" cy="55" rx="120" ry="38"/></g>
 <path d="M300 18 L318 0 L306 26 L324 8" stroke="#fff6c0" stroke-width="3" fill="none" stroke-linejoin="round" opacity=".9"/>
 <rect y="200" width="600" height="120" fill="url(#sea4)"/>
 <path d="M0 215 q25-20 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" stroke="#3a5478" stroke-width="3" fill="none"/>
 <path d="M0 245 q30-24 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#2d4565" stroke-width="3" fill="none"/>
 <path d="M0 280 q35-26 70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0" stroke="#223650" stroke-width="3" fill="none"/>
 <polygon points="500,230 520,230 514,120 506,120" fill="#e7e1d4"/>
 <polygon points="505,190 517,190 516,165 506,165" fill="#b04436"/>
 <rect x="503" y="106" width="20" height="14" fill="#ffe27a"/>
 <polygon points="500,106 526,106 513,90" fill="#b04436"/>
 <circle cx="513" cy="113" r="70" fill="url(#gl4)"/>
 <polygon points="505,112 0,70 0,190" fill="#fff6c0" opacity=".28"/>
 <g stroke="#9db3d1" stroke-width="1.5" opacity=".55"><path d="M20 60l-8 24M70 40l-8 24M130 75l-8 24M190 50l-8 24M250 90l-8 24M310 65l-8 24M370 100l-8 24M430 70l-8 24M60 130l-8 24M160 150l-8 24M280 140l-8 24M390 160l-8 24M450 130l-8 24M540 150l-8 24M580 110l-8 24"/></g>
 <g>
  <g transform="translate(110 215) rotate(-8)"><path d="M0 0H44Q38 14 28 16H14Q4 14 0 0Z" fill="#5b3f27"/><rect x="21" y="-26" width="2" height="26" fill="#d9d2c3"/><path d="M23 -26 L38 -6 H23Z" fill="#e8e2d3"/><circle cx="8" cy="-4" r="3" fill="#ffd45e"/></g>
  <g transform="translate(250 240) rotate(6)"><path d="M0 0H48Q42 15 31 17H15Q4 15 0 0Z" fill="#5b3f27"/><rect x="23" y="-28" width="2" height="28" fill="#d9d2c3"/><path d="M25 -28 L42 -6 H25Z" fill="#e8e2d3"/><circle cx="8" cy="-4" r="3" fill="#ffd45e"/></g>
  <g transform="translate(380 225) rotate(-5)"><path d="M0 0H40Q35 13 26 15H13Q3 13 0 0Z" fill="#5b3f27"/><rect x="19" y="-24" width="2" height="24" fill="#d9d2c3"/><path d="M21 -24 L34 -5 H21Z" fill="#e8e2d3"/><circle cx="7" cy="-4" r="3" fill="#ffd45e"/></g>
 </g>
</svg>`, text: [
      "The barometer in the keeper's room began to fall just before midnight. Odalys tapped the glass twice, frowned at it like an old friend who had said something unwise, and began lighting every spare lantern she owned.",
      "By one o'clock the wind had found the cracks in the old tower and was playing them like a flute. By two, the rain struck the windows sideways, and the sea had stopped breathing and started shouting. Spray leapt from the rocks and rattled against the glass of the lamp room like handfuls of thrown gravel.",
      "Tobin held the ladder steady while Odalys trimmed the great wick with hands that had done it ten thousand times. \"Hold the lens-cloth,\" she said. \"Keep the glass clear. Don't think about anything except the glass.\" So he did, and the glass grew bright, and the beam swung out into the roaring dark.",
      "It was Tobin who saw them first. He was wiping the salt from the north pane when a small yellow spark rose out of the black water, hung there, and sank again. Then another beside it. Then a third.",
      "\"Boats,\" he whispered. And then louder, with his whole chest: \"Boats! Odalys, there are boats!\"",
      "A small fishing fleet, lost and turning in circles ever since the storm had come up from the south, had seen the one light left burning on the whole coast. Odalys put down her cloth. For a moment she did not move at all. The old woman who had climbed two hundred and twelve steps every night for forty years simply stood in the roaring glass room and watched the lanterns drawing closer.",
      "\"Forty years,\" she whispered, and for the first time in all those years she smiled with her entire face, so that every wrinkle seemed to turn upward at once. \"I told you, boy. A promise.\"",
      "Then she took hold of the great lamp and turned it a little higher, and the beam leapt out over the water to bring them home. Tobin pressed his forehead to the cold glass and counted the lanterns. Five. Six. Seven. And then, just at the edge of the light, a battered grey bow he would have known anywhere."
    ]},
    { title: "Morning at Marrow Bay", cap: "The fleet sits safe in the shelter of the cove as the sun comes up.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="sk5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5e8"/><stop offset=".6" stop-color="#fbd7a0"/><stop offset="1" stop-color="#f7a97b"/></linearGradient>
 <linearGradient id="sea5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb1c9"/><stop offset="1" stop-color="#2f6f8f"/></linearGradient></defs>
 <rect width="600" height="320" fill="url(#sk5)"/>
 <circle cx="300" cy="190" r="46" fill="#fff1c1"/>
 <g fill="#fff" opacity=".85"><ellipse cx="110" cy="70" rx="55" ry="12"/><ellipse cx="150" cy="82" rx="38" ry="9"/><ellipse cx="470" cy="50" rx="60" ry="12"/></g>
 <rect y="205" width="600" height="115" fill="url(#sea5)"/>
 <path d="M240 210H360M260 228H340M225 246H375" stroke="#fff1c1" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
 <path d="M0 205 Q60 170 130 195 Q190 215 230 205 V320H0Z" fill="#3b4a3a"/>
 <path d="M0 230 Q70 205 150 225 V320H0Z" fill="#2c382c"/>
 <g>
  <polygon points="46,200 62,200 58,112 50,112" fill="#f4efe6"/>
  <polygon points="49,168 59,168 58,148 50,148" fill="#c84b3c"/>
  <rect x="45" y="100" width="18" height="13" fill="#3a3a4a"/><polygon points="42,100 66,100 54,86" fill="#c84b3c"/>
 </g>
 <g>
  <g transform="translate(330 232)"><path d="M0 0H56Q50 16 38 18H18Q5 16 0 0Z" fill="#5b3f27"/><rect x="26" y="-34" width="2.5" height="34" fill="#d9d2c3"/><path d="M28.5 -34 L48 -6 H28.5Z" fill="#f2ecdc"/></g>
  <g transform="translate(430 244)"><path d="M0 0H60Q54 17 41 19H19Q5 17 0 0Z" fill="#6b4a2f"/><rect x="28" y="-36" width="2.5" height="36" fill="#d9d2c3"/><path d="M30.5 -36 L52 -6 H30.5Z" fill="#f2ecdc"/></g>
  <g transform="translate(520 236)"><path d="M0 0H50Q45 14 34 16H16Q4 14 0 0Z" fill="#5b3f27"/><rect x="23" y="-30" width="2.5" height="30" fill="#d9d2c3"/><path d="M25.5 -30 L42 -5 H25.5Z" fill="#f2ecdc"/></g>
 </g>
 <g transform="translate(200 160)">
  <circle cx="0" cy="-30" r="10" fill="#e3b58f"/><path d="M-9 -42 q9 -13 19 0 l-1 8 h-17Z" fill="#37506e"/>
  <rect x="-10" y="-20" width="20" height="30" rx="6" fill="#c6783d"/>
  <path d="M-6 10 v28 M6 10 v28" stroke="#37506e" stroke-width="6" stroke-linecap="round"/>
 </g>
 <g transform="translate(240 150)">
  <circle cx="0" cy="-26" r="9" fill="#e3b58f"/><path d="M-9 -34 q9 -12 18 0 l-1 6 h-16Z" fill="#8a8a96"/>
  <rect x="-11" y="-17" width="22" height="34" rx="7" fill="#4a6a5a"/>
  <path d="M-6 17 v24 M6 17 v24" stroke="#2f3f4f" stroke-width="6" stroke-linecap="round"/>
  <path d="M-11 -6 L-26 4" stroke="#4a6a5a" stroke-width="5" stroke-linecap="round"/>
 </g>
</svg>`, text: [
      "Morning came up pale and rinsed, as though the sky had been scrubbed clean with a brush. The storm had left the bay wrecked and glittering. Weed lay across the rocks in long dark ropes, and the water was so calm that it held a perfect second sun.",
      "Seven fishing boats lay tied in the shelter of the cove, their crews asleep in the bottoms of their hulls, wrapped in sailcloth and smelling of salt and wet wool. Down at the shore, half the village had gathered in their nightclothes, and not one of them was laughing.",
      "Tobin did not remember running down the two hundred and twelve steps. He remembered only the ninth one creaking, and then the wet sand under his boots, and then his father rising stiffly from the deck of the battered grey boat, thinner than he had been in the spring, and staring at the lighthouse with the face of a man who had just woken from a very long dream.",
      "\"It was real,\" his father said hoarsely, as Tobin crashed into him. \"The light. It was real all along.\"",
      "\"I told them,\" Tobin said into his father's coat. \"I told them someone had to go and look.\"",
      "Odalys watched it all from the gallery rail, high above the bay, with the first of the sun on her face. Beside her stood the mayor of Marrow Bay, who had come out at dawn, hat in hand, to say something he had been working on for forty years. In the end he only managed three words, and they were: \"We were wrong.\"",
      "\"Perhaps,\" said Odalys kindly. \"But you came to see. That is nearly the same as being right.\"",
      "That evening the whole village climbed the stairs. They brought bread and smoked fish and a cask of something that the mayor swore was medicinal, and they crowded into the lamp room, laughing and out of breath, until the old tower creaked like a ship. When the sun touched the horizon, Odalys let Tobin light the lamp himself.",
      "And on the little brass hook, where for forty years there had hung nothing at all, he hung his father's lantern. It swayed there, small and warm and golden, keeping its place. \"Light lit at dusk,\" Odalys wrote in the logbook that night, in her patient hand. \"Wind from the west. Ships home. Everyone here.\" She considered the page for a long while. Then, for the first time, she crossed out the word waiting."
    ]}
  ];

  const animeChapters = [
    { title: "The Moon That Wasn't There", cap: "A second moon hangs over the rooftops of Tsukimori.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="an1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0f2e"/><stop offset="1" stop-color="#3a2f66"/></linearGradient>
 <radialGradient id="an1g"><stop offset="0" stop-color="#bff3ff"/><stop offset="1" stop-color="#bff3ff" stop-opacity="0"/></radialGradient></defs>
 <rect width="600" height="320" fill="url(#an1)"/>
 <g fill="#fff"><circle cx="40" cy="40" r="1.6"/><circle cx="110" cy="90" r="1.2"/><circle cx="520" cy="35" r="1.6"/><circle cx="560" cy="110" r="1.2"/><circle cx="330" cy="30" r="1.4"/><circle cx="200" cy="130" r="1"/></g>
 <circle cx="440" cy="95" r="58" fill="#f6f1de"/><circle cx="420" cy="80" r="9" fill="#e5decb"/><circle cx="465" cy="112" r="6" fill="#e5decb"/>
 <circle cx="230" cy="70" r="46" fill="url(#an1g)"/><circle cx="230" cy="70" r="30" fill="#bff3ff" opacity=".85"/>
 <path d="M216 52 L232 72 L222 92 M232 72 L248 66" stroke="#0a0f2e" stroke-width="2" fill="none"/>
 <path d="M0 250 L90 215 L180 250 L260 222 L360 255 L450 220 L540 252 L600 235 V320 H0Z" fill="#171329"/>
 <path d="M0 250 H600 V320 H0Z" fill="#100d1e"/>
 <path d="M0 262 H600" stroke="#2c2447" stroke-width="3"/>
 <g transform="translate(330 232)">
  <path d="M-10 -30 Q-46 -22 -58 -2 Q-30 -12 -8 -14Z" fill="#c43b4f"/>
  <circle cx="0" cy="-40" r="9" fill="#e8c7a6"/><path d="M-10 -44 Q-8 -58 4 -52 Q12 -58 12 -42 L8 -46 L0 -48 L-6 -44Z" fill="#14122a"/>
  <path d="M-9 -30 H9 L11 6 H-11Z" fill="#26325e"/>
  <path d="M-6 6 V30 M6 6 V30" stroke="#1a2146" stroke-width="7" stroke-linecap="round"/>
  <path d="M9 -22 L30 -48" stroke="#e8c7a6" stroke-width="5" stroke-linecap="round"/>
  <path d="M30 -48 L46 -88" stroke="#bff3ff" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="-88" r="10" fill="#bff3ff" opacity=".35"/>
 </g>
</svg>`, text: [
      "Tsukimori was a village so small that the moon knew every roof by name. For three hundred years it had risen over the same hills, shone on the same paper lanterns, and gone to bed at the same hour as the same sleepy dogs. Nobody in Tsukimori had ever seen it do anything unusual.",
      "So when Ren Aizawa, sixteen years old and the clumsiest sword apprentice in the valley, climbed onto the temple roof one night to escape another lecture, he assumed his eyes were playing tricks on him. There were two moons in the sky.",
      "The first was the old familiar one, round and cream coloured. The second hung just above the eastern ridge, smaller, paler, and faintly blue. It was cracked straight through the middle, like a plate somebody had dropped and glued back together. And it was looking at him. Ren could not have said how he knew that, only that his skin prickled the way it does when someone stands behind you in a quiet room.",
      "\"Master Sera!\" he yelled, nearly falling off the tiles. \"There's a thing in the sky!\"",
      "Master Sera, who was half asleep over her tea, glanced up through the window, went completely white, and dropped the cup. It was the first time in six years of lessons that Ren had seen her afraid.",
      "\"Go to the shrine,\" she said, in a voice he did not recognise. \"The back room. The wooden chest under the floor. Bring me what you find, and do not, under any circumstances, draw it.\"",
      "Naturally, he drew it. The chest held a sword with a blade the colour of the new moon, and a hilt wrapped in grey cloth. The moment his fingers closed around it, the blade sang one long, low note, and the crack in the pale sky above the ridge flared bright, and began to widen."
    ]},
    { title: "The Waterfall Trial", cap: "Master Sera teaches Ren to cut what cannot be cut.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="an2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8e8"/><stop offset="1" stop-color="#e6f5ee"/></linearGradient>
 <linearGradient id="an2w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b8e4f0"/></linearGradient></defs>
 <rect width="600" height="320" fill="url(#an2)"/>
 <path d="M0 0 H190 L170 120 L190 320 H0Z" fill="#3b4a40"/><path d="M410 0 H600 V320 H430 L450 150Z" fill="#33423a"/>
 <path d="M0 40 Q60 20 100 60 T190 50" stroke="#4f7a52" stroke-width="10" fill="none" opacity=".8"/><path d="M430 60 Q500 30 600 70" stroke="#4f7a52" stroke-width="10" fill="none" opacity=".8"/>
 <rect x="215" y="0" width="170" height="236" fill="url(#an2w)"/>
 <g stroke="#9ed3e4" stroke-width="3" opacity=".8"><path d="M240 0V236M265 0V236M292 0V236M318 0V236M345 0V236M368 0V236"/></g>
 <ellipse cx="300" cy="240" rx="150" ry="24" fill="#fff" opacity=".85"/>
 <rect y="248" width="600" height="72" fill="#3f8fb0"/>
 <path d="M40 270 q20-7 40 0 t40 0 M380 285 q20-7 40 0 t40 0 M200 300 q20-7 40 0 t40 0" stroke="#bfe6f2" stroke-width="3" fill="none" stroke-linecap="round"/>
 <path d="M150 256 H450 L430 286 H170Z" fill="#6c6a64"/>
 <g transform="translate(300 232)">
  <circle cx="0" cy="-48" r="9" fill="#e8c7a6"/><path d="M-10 -52 Q-8 -66 4 -60 Q12 -66 12 -50 L8 -54 L0 -56 L-6 -52Z" fill="#14122a"/>
  <path d="M-16 -38 Q0 -46 16 -38 L24 -4 H-24Z" fill="#e8e2d0"/>
  <path d="M-24 -4 Q0 10 24 -4 L30 16 H-30Z" fill="#26325e"/>
  <path d="M-14 -22 L14 -22" stroke="#b9342e" stroke-width="4"/>
  <path d="M-30 -10 Q-4 -34 22 -6" stroke="#e8c7a6" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="-48" y="-12" width="96" height="3" rx="1.5" fill="#bff3ff" transform="rotate(-8 0 -10)"/>
 </g>
</svg>`, text: [
      "\"The blade is not a weapon,\" said Master Sera, as they climbed the mountain path before dawn. \"It is a promise someone made a very long time ago. Until you understand the promise, it will only ever be a heavy piece of metal in an untidy boy's hands.\"",
      "Ren, who had been carrying the Hollow Moon wrapped in cloth like a sleeping baby, thought this was a little unfair. He had not asked to be chosen. He had asked, quite specifically, to be left alone to practise his basic strikes behind the kitchen.",
      "But the cracked moon was still there, a little wider every night, and the dogs of Tsukimori had begun to howl at it. So he followed her up past the cedar line, past the last shrine gate, until the air grew cold and loud with falling water.",
      "The waterfall was taller than the temple and wider than the whole village square. It thundered into a pool the colour of green glass, and the roar of it was so enormous that Ren could not hear his own heartbeat.",
      "\"Stand on the stones,\" said Sera. \"Draw the blade. Your task is simple. Cut the waterfall.\"",
      "\"You can't cut water!\"",
      "\"Everyone says so. That is why nobody has.\"",
      "He tried for three days. He swung until his arms shook, and the falls simply poured around the blade as if it were not there. He shouted at it. He cried a little, where nobody could see. On the evening of the third day, soaked and furious and too tired to be furious any more, he simply sat down on the stone and listened.",
      "Beneath the roar, there was a rhythm. The water was not one thing, but a thousand small things, falling one after another, each in its own moment. When Ren finally rose and drew the Hollow Moon, he did not swing at the waterfall. He swung at a single moment inside it. The blade hummed, silver light ran along the edge, and for one heartbeat, the entire cascade parted like a curtain.",
      "Behind the curtain, on the rock wall, someone had carved a message long ago. It said only: The moon was never hollow. It was waiting to be filled."
    ]},
    { title: "Hollow Moon Rising", cap: "The Hollow breaks out of the cracked moon, and Ren answers it.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="an3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0a2a"/><stop offset=".6" stop-color="#5b1d4a"/><stop offset="1" stop-color="#b3453d"/></linearGradient>
 <radialGradient id="an3g"><stop offset="0" stop-color="#e6fbff"/><stop offset="1" stop-color="#7fe3ff" stop-opacity="0"/></radialGradient></defs>
 <rect width="600" height="320" fill="url(#an3)"/>
 <circle cx="500" cy="70" r="50" fill="#bff3ff" opacity=".6"/><path d="M470 40 L505 75 L490 110" stroke="#1a0a2a" stroke-width="3" fill="none"/>
 <path d="M0 270 L100 250 L200 272 L320 248 L430 270 L600 250 V320 H0Z" fill="#1b0d22"/>
 <g transform="translate(430 190)">
  <path d="M-110 90 Q-120 10 -70 -30 L-80 -90 L-56 -52 Q-30 -70 0 -66 Q30 -70 56 -52 L80 -90 L70 -30 Q120 10 110 90Z" fill="#0b0612"/>
  <circle cx="-26" cy="-26" r="9" fill="#ff5a3c"/><circle cx="26" cy="-26" r="9" fill="#ff5a3c"/>
  <circle cx="-26" cy="-26" r="25" fill="#ff5a3c" opacity=".2"/><circle cx="26" cy="-26" r="25" fill="#ff5a3c" opacity=".2"/>
  <path d="M-26 8 L-14 22 L0 8 L14 22 L26 8" stroke="#ff5a3c" stroke-width="3" fill="none"/>
 </g>
 <path d="M60 265 Q220 40 400 120" stroke="url(#an3g)" stroke-width="30" fill="none" stroke-linecap="round" opacity=".5"/>
 <path d="M70 262 Q220 56 390 126" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>
 <g transform="translate(140 220) rotate(-14)">
  <path d="M-8 -22 Q-36 -14 -48 8 Q-24 -2 -6 -4Z" fill="#c43b4f"/>
  <circle cx="0" cy="-34" r="9" fill="#e8c7a6"/><path d="M-10 -38 Q-8 -52 4 -46 Q12 -52 12 -36 L8 -40 L0 -42 L-6 -38Z" fill="#14122a"/>
  <path d="M-9 -24 H9 L11 10 H-11Z" fill="#26325e"/>
  <path d="M-6 10 L-16 34 M6 10 L22 28" stroke="#1a2146" stroke-width="7" stroke-linecap="round"/>
  <path d="M9 -18 L38 -30" stroke="#e8c7a6" stroke-width="5" stroke-linecap="round"/>
  <path d="M38 -30 L74 -44" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
 </g>
</svg>`, text: [
      "The moon broke on the seventh night.",
      "It did not explode, or fall. It simply opened, the way an egg opens, and out of the crack poured a darkness that was not the absence of light but something that had weight and hunger and a thousand patient eyes. The villagers called it the Hollow because nobody could think of a worse word. It settled on the eastern ridge, taller than the temple, and began to eat the lanterns one by one.",
      "Ren stood at the foot of the mountain steps with the Hollow Moon in his hands and his knees knocking audibly together. Behind him, the whole village had gathered, and every face was turned his way, because there was nobody else.",
      "\"I'm not strong enough,\" he whispered.",
      "\"No,\" agreed Master Sera, at his shoulder. \"Not alone.\"",
      "That was the lesson of the waterfall, he realised. Not that he must cut the impossible, but that he must hear what it was made of. The Hollow was not one monster. It was every lonely, frightened, forgotten thing that Tsukimori had ever swept under its rug, all stitched together in the dark. And you cannot defeat loneliness with a bigger sword. You can only walk into it with a lantern.",
      "So Ren walked up the hill. Baker Ito followed, with his lamp. The twin girls from the tea house followed with theirs. The old dog-keeper came, and the children, and the grumpy schoolteacher, until a river of small gold lights was flowing up the ridge behind him. The Hollow shrieked. The blade in Ren's hand blazed, and the cracked blue moon above them finally filled, round and whole and shining.",
      "He swung once. It was not a mighty blow. It was exactly the size of the promise it was made for. A line of silver light crossed the ridge, the darkness folded in on itself like paper, and a thousand eyes closed, one after another, in the grey light of dawn.",
      "When the sun rose, Tsukimori had one moon again. Ren sat on the temple roof with the sword across his knees, and Master Sera handed him a cup of tea. \"Not bad,\" she said, which was the highest praise she had ever given in her life, and Ren grinned until his face hurt."
    ]}
  ];

  const comicChapters = [
    { title: "Signal in the Sky", cap: "Meridian City goes dark, and a single light answers.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="cm1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060a1c"/><stop offset="1" stop-color="#1b2a55"/></linearGradient>
 <radialGradient id="cm1g"><stop offset="0" stop-color="#fff5b8"/><stop offset="1" stop-color="#fff5b8" stop-opacity="0"/></radialGradient></defs>
 <rect width="600" height="320" fill="url(#cm1)"/>
 <circle cx="300" cy="70" r="120" fill="url(#cm1g)" opacity=".55"/>
 <circle cx="300" cy="70" r="44" fill="none" stroke="#fff5b8" stroke-width="6"/>
 <path d="M280 52 L300 92 L320 52" stroke="#fff5b8" stroke-width="8" fill="none" stroke-linejoin="round"/>
 <polygon points="300,160 230,320 370,320" fill="#fff5b8" opacity=".18"/>
 <g fill="#0b1226"><rect x="0" y="170" width="70" height="150"/><rect x="60" y="130" width="60" height="190"/><rect x="120" y="190" width="80" height="130"/><rect x="200" y="150" width="50" height="170"/><rect x="350" y="140" width="64" height="180"/><rect x="410" y="190" width="70" height="130"/><rect x="480" y="120" width="60" height="200"/><rect x="540" y="180" width="60" height="140"/></g>
 <g fill="#ffd966" opacity=".8"><rect x="72" y="150" width="6" height="8"/><rect x="90" y="190" width="6" height="8"/><rect x="498" y="150" width="6" height="8"/><rect x="516" y="210" width="6" height="8"/><rect x="365" y="170" width="6" height="8"/><rect x="20" y="200" width="6" height="8"/></g>
 <rect x="0" y="262" width="600" height="58" fill="#080d1e"/>
 ${H(230,250,"#06091a",1.05)}${H(275,252,"#06091a",1.0)}${H(325,250,"#06091a",1.1)}${H(372,252,"#06091a",1.0)}
</svg>`, text: [
      "At 9:41 on a Tuesday night, every light in Meridian City went out at once.",
      "It was not a blackout. A blackout has a texture to it: flickers, groans, a few stubborn windows hanging on. This was a clean, total, impossible silence, as if someone had reached into the city and pinched out its wick. Traffic lights died mid-change. Elevators stopped between floors. Seven million people stood in the dark and held their phones up like tiny, useless torches.",
      "Then, high over the river, a single light came on. It was a circle of pale gold, with a bold white V in the middle, burning against the clouds like a signal flare. It did not flicker. It did not fade. And in four different corners of the dark city, four very different people looked up at it, and each of them felt something wake up inside their chest.",
      "Aegis was a night-shift nurse who had discovered, one terrible winter, that she could stop a falling ambulance with her bare hands. Torque was a freight-yard welder who had never met a wall he could not walk through. Echo, a seventeen-year-old busker, could hear a heartbeat from three streets away. And Vector, an engineer who lived in a flat full of unfinished wings, could not quite believe she had only just started to fly.",
      "None of them had ever met. None of them had ever told anyone what they could do. But the same message appeared, in glowing letters, on the nearest dead screen in front of each of them: ROOFTOP. SOUTH TOWER. NOW.",
      "They arrived within a minute of each other, windblown and wary and staring at one another like strangers at a wedding. \"Okay,\" said Torque, looking at the circle of light, \"who here has a plan?\"",
      "Nobody did. Far below them, in the dark streets, something enormous began to move."
    ]},
    { title: "Doctor Null", cap: "A tower of green fire rises where the power station used to be.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="cm2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120a22"/><stop offset="1" stop-color="#1f2c3a"/></linearGradient>
 <radialGradient id="cm2g"><stop offset="0" stop-color="#9dff8a"/><stop offset="1" stop-color="#9dff8a" stop-opacity="0"/></radialGradient></defs>
 <rect width="600" height="320" fill="url(#cm2)"/>
 <circle cx="420" cy="120" r="150" fill="url(#cm2g)" opacity=".55"/>
 <g fill="#070a14"><rect x="0" y="190" width="80" height="130"/><rect x="70" y="160" width="60" height="160"/><rect x="130" y="210" width="90" height="110"/><rect x="520" y="170" width="80" height="150"/></g>
 <polygon points="395,320 405,110 420,40 435,110 445,320" fill="#0a0f1c"/>
 <polygon points="420,40 405,110 435,110" fill="#142b24"/>
 <circle cx="420" cy="96" r="22" fill="#b8ff9c"/><circle cx="420" cy="96" r="10" fill="#fff"/>
 <g stroke="#b8ff9c" stroke-width="3" fill="none" stroke-linecap="round"><path d="M420 96 L330 60 L300 20"/><path d="M420 96 L520 70 L560 30"/><path d="M420 96 L350 150 L300 170"/><path d="M420 96 L500 150 L560 150"/></g>
 <path d="M0 280 H600 V320 H0Z" fill="#070a14"/>
 ${H(120,262,"#e8e2d0",1.0)}${H(165,264,"#e8e2d0",1.0)}${H(205,262,"#e8e2d0",1.05)}${H(248,264,"#e8e2d0",1.0)}
</svg>`, text: [
      "The thing in the streets turned out to be a machine the size of a bus, with legs like surgical scissors and a single green eye. It stepped delicately between the stalled taxis, and wherever its eye passed, the batteries in every phone, car and pacemaker cried out and died.",
      "\"That,\" said Echo, with her hands clamped over her ears, \"is the loudest thing I have ever heard.\"",
      "It took them eleven seconds to realise that nobody had taught them how to work together. Torque charged, because Torque always charged. Aegis threw up a shimmering shield to cover him, and the machine's eye simply folded the light around it, like a hand closing a fist. Vector swooped in from above, and the clatter of her homemade wings dropped out of the sky. Echo shouted a warning, and nobody could hear it, because everyone was shouting at once.",
      "By the time they had scrambled back to the rooftop, bruised, singed and furiously silent, the green light on the horizon had grown into a tower. It was impossibly tall, and it rose from the burned-out ruin of the power station like a thorn. At the top of it stood a figure in a plain grey coat, with a plain grey face, as unremarkable as a clerk.",
      "\"Good evening, Meridian,\" said Doctor Null. His voice poured out of every dead speaker in the city, calm and tired and kind. \"Do not be alarmed. I am simply removing what is unnecessary. Light. Noise. Hope. Heroes. It will be quieter this way.\"",
      "The four of them sat in the dark and did not speak. Aegis had a cut on her forehead. Torque was staring at his scraped knuckles. Vector was trying not to cry.",
      "\"We lost,\" Vector said at last.",
      "\"We lost,\" Echo agreed. \"Because we fought like four people. Not like one team.\"",
      "Nobody argued. And in that silence, Aegis lifted her head, looked at the golden V still burning against the clouds, and began to laugh, quietly, because the answer had been shining over their heads the whole time."
    ]},
    { title: "Together", cap: "Four different powers become one blow.", art: `
<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
 <defs><radialGradient id="cm3" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#fff7b0"/><stop offset=".45" stop-color="#ffb52e"/><stop offset="1" stop-color="#d6402b"/></radialGradient></defs>
 <rect width="600" height="320" fill="url(#cm3)"/>
 <g fill="#fff" opacity=".18"><polygon points="300,160 0,0 60,0"/><polygon points="300,160 160,0 230,0"/><polygon points="300,160 340,0 410,0"/><polygon points="300,160 520,0 600,0"/><polygon points="300,160 600,90 600,150"/><polygon points="300,160 600,230 600,290"/><polygon points="300,160 0,120 0,190"/><polygon points="300,160 0,260 0,320"/><polygon points="300,160 190,320 260,320"/><polygon points="300,160 380,320 450,320"/></g>
 <g fill="#c4351f" opacity=".35"><circle cx="40" cy="40" r="5"/><circle cx="60" cy="40" r="5"/><circle cx="80" cy="40" r="5"/><circle cx="50" cy="56" r="5"/><circle cx="70" cy="56" r="5"/><circle cx="520" cy="270" r="5"/><circle cx="540" cy="270" r="5"/><circle cx="560" cy="270" r="5"/><circle cx="530" cy="286" r="5"/><circle cx="550" cy="286" r="5"/></g>
 <circle cx="300" cy="150" r="64" fill="#fff" opacity=".85"/>
 <circle cx="300" cy="150" r="40" fill="#fff7b0"/>
 <path d="M278 130 L300 172 L322 130" stroke="#d6402b" stroke-width="10" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
 <path d="M210 270 H390" stroke="#1a1020" stroke-width="6"/>
 ${H(130,262,"#1a1020",1.3)}${H(230,252,"#1a1020",1.3)}${H(370,252,"#1a1020",1.3)}${H(470,262,"#1a1020",1.3)}
</svg>`, text: [
      "\"Right,\" said Aegis, in a voice that surprised even her. \"Nobody's attacking alone. Torque, you're the anchor. Vector, you're the eyes. Echo, you're the voice. And I'm the shield. Everything we do goes through me, and I send it back out.\"",
      "\"That's not a plan,\" said Torque. \"That's a sandwich.\"",
      "\"It's the first plan we've had,\" said Aegis, \"and I'm taking it.\"",
      "They went in together this time. Vector flew low and fast, reading the grid of the city from above and shouting directions in a sharp, clear voice. Echo, standing at the centre of the square, caught each shout and bent it into a note that cut through the machine's silence like a bell. Torque, who had never in his life stood still, planted both boots on the cracked asphalt, took the full weight of the machine's blow, and held.",
      "And Aegis, at the heart of it all, opened her arms.",
      "Every blow the machine landed was caught in her shield. Every sound Echo made was folded into the light. Every ounce of strength Torque poured into the ground ran up through her like lightning in a wire. The golden shield grew brighter, and brighter, until it was no longer a shield at all but a sun, and the green eye of the machine flinched for the first time.",
      "\"Now!\" shouted four voices at once.",
      "The blast went straight through the machine, up the tower, and into the pale grey heart of Doctor Null's plan. The green light shattered into ten thousand falling stars. Every lamp, every screen, every window in the city flickered, caught, and blazed back to life at once, and seven million people on seven million balconies let out a cheer that rolled across the river like thunder.",
      "On the rooftop, as the dawn came up, the four of them sat in a row with their legs dangling over the edge and a bag of cold chips between them. High above, the golden V still burned.",
      "\"Does this mean we're a team?\" asked Echo.",
      "\"It means,\" said Aegis, \"we're the Vanguard. Somebody has to be. And tonight, somebody was.\""
    ]}
  ];


/* =====================================================
   NEW STORIES
   ===================================================== */
const skywardChapters = [
  { title: "The Girl Who Wouldn't Jump", cap: "Every morning, forty gliders leave the academy. One student stays behind.", art: sceneSky({ c: ["#7ec8f0", "#fde7c4"], gliders: [[330, 90, 1.2, "#ff7a59", -12], [400, 130, 1, "#59a8ff", -6], [250, 60, .9, "#ffd14d", -14], [510, 100, 1, "#8ad66f", -10]] }), text: [
    "Skyward Academy floated three thousand metres above the clouds, tied to the earth by nothing but wind and stubbornness. Every morning at six, the launch bell rang, forty students ran down the long wooden ramp with their wind-gliders on their backs, and forty bright wings dropped off the edge of the island and caught the air.",
    "Mika Tanabe was always forty-first. She stood at the very end of the ramp with her glider strapped on, her knuckles white, her eyes on the drop, and her feet absolutely refusing to move.",
    "\"Again?\" called Captain Rui from the tower, not unkindly. \"Take your time, Tanabe. The sky isn't going anywhere.\"",
    "Mika was fifteen and the best at theory in her whole year. She could draw you a wind chart from memory. She knew exactly how lift worked. She just could not make herself step into nothing.",
    "That evening, as she sat on the empty ramp with her boots dangling, a small grey cloud drifted up beside her, rolled over twice, and turned into a tiny fox with a tail made of mist. It looked at her, then at the drop, then at her again. \"The wind isn't a cliff,\" it said, in a voice like a whistle through a keyhole. \"It's a hand. You only have to hold it back.\""
  ]},
  { title: "Fuu", cap: "In the quiet of night, a cloud-fox teaches Mika to listen.", art: sceneSky({ c: ["#2a2f6b", "#e9a27a"], sun: "#ffe9b0", sx: 120, sy: 230, sr: 50, cl: "#cfc6e8", gliders: [[300, 140, 1.5, "#ffd14d", -6]] }), text: [
    "The fox was called Fuu, and he claimed to be several hundred years old, though he also claimed to be afraid of pigeons, so Mika took most of what he said with a pinch of salt.",
    "\"Close your eyes,\" he ordered, the next night, on top of the old signal tower. \"What do you hear?\"",
    "\"Nothing. Wind.\"",
    "\"Wind is not nothing. Listen again.\"",
    "She listened. Slowly, the howl came apart into pieces: a high thin whistle round the chimneys, a low slow roll under the island, a warm sigh rising off the clouds like breath. Each one had a direction. Each one pulled a little, as gently as a sleeve.",
    "\"Now step,\" said Fuu.",
    "She stepped. She fell, and screamed, and fell further. Then something warm and enormous slid under her wings and lifted, and for five astonishing seconds Mika Tanabe was flying. When she wobbled and dropped, Fuu, tiny and furious, bounced off her helmet and shouted, \"Five seconds! That's five more than yesterday!\"",
    "She laughed so hard she cried, hanging from the tower rail with her heart hammering. \"Tomorrow,\" she whispered, \"ten.\""
  ]},
  { title: "The Cloudbreak Cup", cap: "A storm cell crosses the course, and the race changes.", art: sceneSky({ c: ["#3a3f6e", "#f2a068"], storm: true, gliders: [[200, 190, 1.4, "#ff7a59", -14], [360, 210, 1.3, "#59a8ff", 6], [470, 180, 1.1, "#8ad66f", -8]] }), text: [
    "The Cloudbreak Cup was the biggest race of the year: three laps around the Thousand Chimneys, through the Needle Gap, and back to the academy. Mika, who had been flying for exactly six weeks, was entered mostly because Fuu had signed her up behind her back.",
    "She started last. She finished the first lap fourth from last, which for her was a miracle. On the second lap, the sky went the colour of a bruise.",
    "A storm cell had broken loose from the western banks, and it was rolling across the course like a wall. Half the field turned back. The rest pushed on, fighting the gusts. In the Needle Gap, Mika saw Dai Hoshino, the proudest and fastest pilot in the school, spin out of control with a torn wing and tumble toward the rocks.",
    "She did not think. She listened. The wind below the rocks was a low, steady roll, and she let it carry her down, down, down until she could grab Dai's harness and haul him onto her own glider. \"You're heavy,\" she gasped, and he, wide-eyed, whispered, \"You're insane.\"",
    "They crossed the line together, last of all, wobbling and soaked, to the loudest cheer the academy had ever heard. Captain Rui hung a small silver bell on Mika's glider that evening, the Skyward Spirit award. Fuu, hiding in her hood, sniffed loudly and claimed that it was only the cold."
  ]}
];

const courierChapters = [
  { title: "Special Delivery", cap: "A letter that has to arrive before midnight.", art: sceneCity({ c: ["#0b1b33", "#31516e"], seed: 21, fig: [330, 252, "#e8e2d0"], cape: "#ff6a3d" }), text: [
    "By day, Nia Okoye delivered pizzas on a rusty bicycle. By night, she delivered the things that nobody else dared to deliver, and the whole of Eastgate called her the Midnight Courier.",
    "The rules were simple. No question was ever asked. No package was ever opened. And every single parcel arrived before the sun came up.",
    "Tonight's job was a thin cream envelope, handwritten, with a name on it and a ward number at St. Aldwyn's hospital. The man at the door, who had a cough and a tremor, pressed it into her hands. \"My brother,\" he said. \"We have not spoken for thirty years. The doctors say he has until morning.\"",
    "It was 11:12. St. Aldwyn's was on the far side of the city, and the roads were gridlocked with a parade. Nia looked down at the tangled streets, then up at the rooftops, where the moon lay on the tiles like spilled milk.",
    "She zipped the envelope into her jacket, tightened her scarf, and ran straight up the fire escape."
  ]},
  { title: "The Rooftop Run", cap: "Mr. Grip's repo-drones never sleep.", art: sceneCity({ c: ["#130a2a", "#5a2a5e"], seed: 33, win: "#ff9ecb", fig: [200, 252, "#e8e2d0"], cape: "#4fe0c0", drone: [380, 150], bld: "#0a0615" }), text: [
    "Rooftops are a country of their own, with their own roads: washing lines, water tanks, bridges of planks left behind by forgotten workmen. Nia knew them all. She leapt a four-metre gap over Maple Lane, rolled across a greenhouse roof, and was halfway down Dyer Street before she heard the buzz.",
    "Mr. Grip's repo-drones were small, grey and mean. Mr. Grip owned half of Eastgate and wanted the rest, and his drones hunted down anything that had not been paid for: bicycles, radios, lanterns, even the old man's porch light on Pell Street.",
    "Two of them swooped from the left, whirring like angry hornets. Nia ducked a laundry line, snatched a bedsheet off a rooftop, and flung it over the nearest one. It spun, tangled, and crashed into a water tank with a very satisfying clang. The second followed her all the way to the clock tower, where she swung from the minute hand, dropped onto a passing delivery truck, and was gone.",
    "11:41. Four streets to go. And then, ahead of her, a wall of grey wings blotted out the moon."
  ]},
  { title: "The Porch Lights of Eastgate", cap: "One by one, the neighbourhood answers.", art: sceneCity({ c: ["#06101f", "#27406a"], seed: 45, win: "#fff1a8", fig: [310, 252, "#e8e2d0"], cape: "#ff6a3d", bld: "#091227" }), text: [
    "There were too many. A dozen drones, then twenty, hung over the rooftops of Pell Street in a hungry cloud, their red eyes sweeping the dark. Nia crouched behind a chimney, the envelope pressed against her chest, and thought: I'm not going to make it.",
    "And then a light came on.",
    "It was a small light, a yellow bulb on a porch, the one the drones had tried to confiscate the week before. Another flicked on beside it. Then a lantern in a window. Then a torch, a candle, a string of fairy lights draped across a balcony. Down the whole street, doors opened and the people of Eastgate stepped out in their slippers and dressing gowns, holding up every light they owned.",
    "The drones, built to hunt in the dark, flinched and veered away from the glow. A path of warm gold ran down the middle of Pell Street, and Nia ran down it as fast as she had ever run.",
    "She reached St. Aldwyn's at 11:58. The envelope was delivered into the hands of a very old man with the same nose as the man at the door, and he read it slowly and began, very quietly, to smile. Outside, the lights stayed on until sunrise."
  ]}
];

const dragonChapters = [
  { title: "Orrin's Secret", cap: "The youngest dragon of Cragmoor has a problem.", art: sceneCastle({ c: ["#ffb26b", "#ffe9c4"], dragon: [250, 120, 1.1], dragonC: "#7a3dbd", night: false }), text: [
    "Every dragon in the kingdom of Cragmoor could breathe fire. Every dragon, that is, except Orrin.",
    "He had tried. He had gone to the highest crag at dawn, taken the biggest breath his lungs could hold, squeezed his eyes shut, and exhaled. What came out was a small, indignant cloud of warm steam, followed by a hiccup. The older dragons had stared. A young one had snorted, and soot had gone up its nose.",
    "Orrin did not tell them the truth, which was that he did not want to breathe fire. Fire was loud and greedy. Fire burned the grass, and singed the nests, and made the sheep run. It gave him a headache and a funny taste in his mouth. He liked cool streams, damp moss, rainy afternoons and the smell of warm bread drifting up from the village in the valley.",
    "The Beacon Festival was in three weeks, the one night of the year when every dragon lit the great signal fires on the mountain peaks, to keep winter at bay. Orrin, small and purple and quietly terrified, hid in the back of the cave and practised breathing out as hard as he could, until the walls dripped."
  ]},
  { title: "The Baker's Daughter", cap: "A girl, a dragon and a very warm loaf.", art: sceneForest({ c: ["#ffd9a0", "#fff0d8"], sun: "#ffb84d", sx: 100, sy: 90, seed: 8, cabin: true, dragon: [380, 190, .8], dragonC: "#7a3dbd", h1: "#4b7a4f", h2: "#2d5238", pine: "#2d5a3a" }), text: [
    "On a grey, drizzly afternoon, Orrin crept down the mountain to peek at the bakery he could smell from his cave. Behind the oven stood a girl of about ten, covered in flour, staring up at him with her mouth open and a rolling pin raised like a sword.",
    "\"Please don't eat me,\" she said. \"I'm mostly crust.\"",
    "\"I'm a vegetarian,\" Orrin said, with great dignity, and then sneezed, and the whole bakery filled with warm white mist.",
    "The girl, whose name was Tess, stopped being afraid very quickly. She was far too curious. \"You can make steam,\" she breathed. \"Steam! Do you know how long my dad spends heating the proving drawer? Can you do that again?\" Orrin, who had never in his life been asked to do something with his breath instead of being told off for it, blew gently across the dough. It rose perfectly.",
    "From then on, Orrin visited at dusk. He steamed the dumplings, warmed the bathwater, and thawed the frozen pump in the square. The village learned to leave a bowl of honey on the wall. And Orrin discovered a secret that no dragon had ever told him: gentle warmth could be a power too."
  ]},
  { title: "The Longest Night", cap: "A blizzard puts out every fire in Cragmoor.", art: sceneCastle({ c: ["#101a3a", "#46607e"], night: true, seed: 14, dragon: [300, 140, 1.2], dragonC: "#8a55d0", cas: "#1a1e33", h1: "#dfe9f2", h2: "#c4d4e2" }), text: [
    "On the night of the Beacon Festival, the worst blizzard in a hundred years rolled down from the north. It howled across the mountain tops and put out every signal fire one by one. The dragons roared and blazed, and the wind simply snuffed them out. By midnight, the whole valley was dark and white and freezing.",
    "In the village, the ovens had gone cold. The pump was iced shut. Children huddled together under blankets as the snow piled up against the doors.",
    "Orrin heard it from his cave. He heard Tess's small voice, too, when she ran out into the storm with a lantern, calling his name.",
    "He did not roar. He did not blaze. He flew down into the village, spread both wings over the rooftops, and breathed out, long and slow and warm. A great soft cloud of steam rolled down the streets. The ice on the windows melted. The snow slid from the roofs. The frozen water ran again, and the cold fled back up the mountain like a scolded cat.",
    "At dawn, the village stood in a dripping, glittering morning. The great dragons circled above, looking sheepish. And the oldest of them, Ashgrave, bowed her immense head to the smallest, and said: \"Fire keeps the winter off. But warmth, young Orrin, is what keeps it away for good.\""
  ]}
];

const mapChapters = [
  { title: "The Blank Chart", cap: "Lina's father left behind a map with nothing on it.", art: sceneMap({ x: 470, y: 232 }), text: [
    "Lina Varga's father had been the best map-maker on the Salt Coast. He could chart a harbour from a single glance and draw every rock beneath a stormy sea. Then, one spring, he sailed out to chart the Far Bay and did not come home.",
    "All that he left behind was a roll of parchment in the back of his workshop. It was perfectly blank, except for a tiny red X in the bottom corner and a note in his handwriting: Draw what you find.",
    "For a year Lina left it on the table. She went on grinding ink and sharpening pens in the shop, and sold charts to captains who asked about her father with careful faces. Then, one grey morning, she unrolled the blank parchment, just to look at it, and a thin line of dark ink began to crawl across the page all by itself.",
    "It drew a coastline. It drew a river. It drew a path, dotted and winding, leading east toward the X. And in the margin, in tiny spidery writing, three words appeared: Follow the line."
  ]},
  { title: "The Sea That Moved", cap: "The chart redraws itself as the ship sails.", art: sceneSea({ c: ["#2a3f7a", "#f0a36a"], sun: "#ffe0a0", sx: 120, sy: 200, sea: "#1d3f66", wave: "#7aa6cf", shipx: 270, shipy: 230 }), text: [
    "Lina bought passage on a small trading boat called the Gull and spread the self-drawing map across the captain's table. The captain, an enormous woman named Bress with a gold tooth, watched the ink creep across the page and muttered that she had sailed these waters for forty years and never seen a chart do that.",
    "The map was never wrong. It marked sandbars before the lookout saw them and storms two days before the sky darkened. Once, it drew a tiny lighthouse where there had never been one, and sure enough, in the dusk, a pale beam blinked on the horizon.",
    "On the ninth night the sea began to behave oddly. The stars came out in the wrong places. The current ran backwards for an hour. The compass needle spun, then settled pointing straight at the page.",
    "\"The sea is moving,\" Bress whispered, gripping the wheel. \"The Far Bay isn't lost, girl. It's hiding. It only shows itself to someone who can draw it.\"",
    "Lina picked up her pen, steadied her hand, and for the first time in her life drew a coastline that nobody had ever charted."
  ]},
  { title: "X Marks Home", cap: "At the far edge of the map, a lamp in a window.", art: sceneSea({ c: ["#ffb877", "#ffe9c8"], sun: "#fff0b8", sx: 300, sy: 190, sea: "#2b7a9a", wave: "#9fd6e8", island: true, shipx: 140, shipy: 236 }), text: [
    "The Far Bay opened up at dawn, a ring of pale beaches and green hills tucked behind a wall of fog that rolled away as if a hand had lifted it. In the middle of the water sat a single island, and on the island, small and bright, a lamp burned in the window of a stone cottage.",
    "Lina did not remember rowing ashore. She remembered the wet sand, and the door opening, and a tall, thin, sunburnt man with ink on his fingers who dropped his pen when he saw her.",
    "\"The bay only appears to those who can draw it,\" her father said, hugging her so hard her ribs creaked. \"I found it, and I couldn't leave. I had to map every inch of it. I'm afraid I got a little carried away.\"",
    "He had been sending her maps all along, he explained, sealed in bottles that never reached her, but that must have fed the ink in that blank roll back home. They laughed, and cried, and ate burnt fish on the beach.",
    "In the end, they sailed home together, and Lina opened the shop again with a new sign over the door: Varga & Daughter, Cartographers. In the corner of the window, in a frame, hung the blank chart, no longer blank, with a small red X in the bottom corner and a name for the bay. She had called it Homecoming."
  ]}
];

const kepplerChapters = [
  { title: "Silence", cap: "Fourteen months alone on a station at the edge of known space.", art: sceneSpace({ c: ["#050818", "#1a1f4a"], planet: "#3f6fa8", ring: "#9fd0ff", station: true, seed: 12 }), text: [
    "Engineer Juno Park had been alone on Kepler Station for fourteen months, three weeks and two days. She knew because she crossed each day off the wall of her cabin with a pen. The station's relay had broken in the first month, and the supply ship was never coming back, and so she kept the lights on, the air clean and the bolts tight, one slow day at a time.",
    "She talked to the plants in the greenhouse. She named the three spiders that had hitched a ride in a crate of seeds. In the evenings, she sat at the big observation window with a cup of reconstituted tea and watched the blue planet turn below her like a slow lamp.",
    "On the four-hundred-and-forty-second day, the radio crackled.",
    "It was not a voice. It was a rhythm: three short tones, a pause, three long. She sat bolt upright, spilling her tea. Nobody had called the station since the relay died. Nobody should have been able to."
  ]},
  { title: "The Echo", cap: "Somebody is out there, and they know her name.", art: sceneSpace({ c: ["#02030c", "#101845"], planet: "#9b5de5", ring: "#e6c8ff", station: true, seed: 22, px: 470, py: 100, wave: false }), text: [
    "For three nights Juno slept in the control room, running the receiver on every frequency she had. The signal returned at the same minute each night: three short, a pause, three long. She wrote it down on the wall until the pattern covered the plaster. It was not noise. It was a message, and the message was repeating.",
    "On the fourth night, she did something foolish and sent one back. Three short tones. A pause. Three long.",
    "Silence. Then the receiver chimed, and a voice came through the speakers, thin and warped by distance.",
    "\"...is anyone... Kepler... can you...\"",
    "She held her breath. The voice was young, hers, almost. She leaned in and listened again. It was, in fact, her own voice: the one she had used in her very first log, fourteen months earlier, when she still believed somebody was listening.",
    "\"It's an echo,\" she whispered, and felt the loneliness land on her chest like a stone. \"I've been talking to myself.\"",
    "But the echo was not an echo. As she watched the screen, the next line scrolled up in text, and it did not match a single word she had ever recorded: Not an echo. We kept your voice. Please keep talking."
  ]},
  { title: "Handshake", cap: "The answer was waiting for a very long time.", art: sceneSpace({ c: ["#050a22", "#2a1b4a"], planet: "#48b6a3", ring: "#baffee", ship: true, sx: 220, sy: 180, seed: 31, px: 450, py: 120, pr: 80 }), text: [
    "They called themselves the Lanterns, and they were not aliens. They were, as best Juno could piece together over three long, laughing days of messages, the grandchildren of the grandchildren of the people who had built Kepler Station.",
    "The signal she had received had travelled for centuries, they explained, bounced from relay to relay, bent by the old star's gravity. They had found her very first log in an archive and played it so many times that all of them knew it by heart. They had been trying to answer for years. Their message, small and clumsy, had finally slipped through the one gap in the noise.",
    "\"We are sending a ship,\" said the voice, now a real one, a woman's, warm and astonished. \"It will take eleven days. Please do not do anything brave.\"",
    "Juno laughed until she cried. Then she went to the wall of her cabin and drew a big, wobbly circle around the number of days she had been alone. She crossed out the word alone, and underneath it wrote, in careful capital letters: NOT ANY MORE.",
    "On the eleventh day, a pale blue light rose over the curve of the planet, and Juno, standing at the window with her three spiders on her shoulder, raised one hand and waved."
  ]}
];

const gardenerChapters = [
  { title: "Dust", cap: "Sprocket-9 has swept the same floor for two hundred years.", art: sceneGarden({ c: ["#8a6a58", "#d9b38f"], sun: "#ffd8a0", g1: "#8a7660", g2: "#6e5c4a", flowers: 0, rx: 280, seed: 2 }), text: [
    "The colony on Dunmere had been abandoned so long ago that nobody remembered the reason. The domes had cracked. The roads had drifted under red sand. But in the central courtyard, every morning at exactly 6:00, a small silver robot named Sprocket-9 rolled out of its shed with a broom, and swept.",
    "Nobody had told Sprocket-9 to stop. So it didn't.",
    "It swept the stone paths. It swept the empty fountain. It polished the dusty windows of the dead school and waved at the empty swings. It was not lonely, because it did not know how to be. It only knew a small, stubborn sense that something, somewhere, was missing.",
    "One windy dawn, a scrap of paper blew across the courtyard and snagged on its broom. It was a seed packet, faded and torn, and on the front there was a picture of an orange flower. Sprocket-9 turned it over and over in its metal fingers. Inside, rattling at the bottom, was a single dry seed."
  ]},
  { title: "The First Green", cap: "Patience is a kind of engineering.", art: sceneGarden({ c: ["#9fc3d0", "#f5dcb3"], sun: "#fff1c1", g1: "#8a7660", g2: "#6e5c4a", flowers: 0, sprout: true, can: true, rx: 280, seed: 3 }), text: [
    "Sprocket-9 searched its memory banks for the word seed, and found a thousand pages of gardening manuals, never opened. It read all of them in four minutes. Then it spent three weeks being very bad at it.",
    "It planted the seed in the wrong place and the wind took it. It planted it in a sandy corner and the sun cooked it. It poured on too much water and drowned it, and then too little. It built a tiny glass shelter out of a broken window, mixed the red dust with old compost from the kitchens, and carried one cup of water a day from the last working tap, six kilometres away.",
    "Nothing happened for forty days. Sprocket-9 kept the broom in the shed and sat beside the pot every dawn. It had never waited for something before. It discovered that waiting felt very much like hoping, and that hoping, in a robot, hums.",
    "On the forty-first morning, a small green curl pushed its way out of the soil, trembling in the cold light. Sprocket-9 turned on every lamp in its chest, and for the first time in two hundred years, the courtyard of Dunmere was bright."
  ]},
  { title: "Bloom", cap: "Visitors find a garden where there should only be dust.", art: sceneGarden({ c: ["#7fd0f0", "#fff1c8"], sun: "#fff3b0", g1: "#6fb57a", g2: "#4a9a5a", flowers: 48, fc: ["#ff9a3c", "#ff6f91", "#ffd23c", "#b48cff"], rx: 270, seed: 5, can: true }), text: [
    "It took five years, but the garden grew. The first orange flower dropped its own seeds and made a hundred more. Sprocket-9 planted them in rows, then in spirals, then, when it felt adventurous, in the shape of a sun. Bees arrived from nowhere. A lizard moved into the old fountain. Green climbed the walls of the dead school and stitched the cracks together.",
    "One bright afternoon, a battered survey ship came down out of the sky and settled in the sand outside the dome. Four tired people climbed out, squinting, in dusty suits, expecting nothing but ruins.",
    "They stopped at the gate. In front of them stretched a meadow of orange and pink and gold, humming with insects, rippling in the wind, and in the middle of it, a small silver robot with a watering can stood up very straight and said, in a slightly rusty voice: \"Welcome to Dunmere. I have been expecting you.\"",
    "\"How long have you been here?\" asked the youngest of the explorers, a girl with a gap in her teeth.",
    "Sprocket-9 considered the question carefully. Then it plucked the biggest, brightest flower in the garden and offered it with both hands. \"Long enough,\" it said, \"to learn that you can sweep the dust forever, or you can plant something. Would you like to stay for tea?\""
  ]}
];

const clockChapters = [
  { title: "The Stopped Clock", cap: "Every night at 3:17, the Hollin Tower clock stops.", art: sceneClock({ c: ["#1a1410", "#3a2c1e"], hx: 372, hy: 196, fig: [520, 300] }), text: [
    "The great clock of Hollin Tower had kept perfect time for two hundred years. And then, a month before the Harvest Fair, it started to stop.",
    "It always stopped at the same moment: 3:17 in the morning. It hung there, hands frozen, until the sun came up, when it would creak back into life as if nothing had happened. The villagers whispered about ghosts. The mayor said it was a loose spring. The clockmaker, old Mr. Eddison, wrung his hands and said it could not be a loose spring, because he had replaced every spring himself.",
    "Inspector Meera Rao arrived on the morning train with a single suitcase, a notebook and a flask of strong tea. She was small, brisk and extremely hard to impress. She climbed the three hundred stairs to the clock room, looked at the great, still hands for a full minute, and said, \"Interesting. That is not a clock that is broken. That is a clock that is being stopped.\"",
    "\"By whom?\" asked the mayor.",
    "\"That,\" said Meera, \"is the question.\""
  ]},
  { title: "The Hidden Gear", cap: "Behind the clock face, a gear that doesn't belong.", art: sceneClock({ c: ["#130f0c", "#2b2118"], hx: 360, hy: 210, fig: [150, 300] }), text: [
    "That night, Meera did not sleep. She sat in the clock room in the dark with her flask and her notebook, and she waited.",
    "At 3:12 she heard footsteps. At 3:15 she heard a key. At 3:17 a hand reached into the mechanism, jammed a small brass wedge between two wheels, and the whole great clock shuddered and went still. Meera, crouched behind the pendulum, waited for the shadow to move on, and then she crept forward and switched on her torch.",
    "Behind the clock face, concealed behind a panel painted to match the wall, was a narrow door. Inside the door was a small iron box. Inside the box were bundles of banknotes wrapped in brown paper, each tagged with the same label: Harvest Fair Fund.",
    "The village had been raising money for a new school for three years. The treasurer, a smiling, pink-faced man called Mr. Pelham, had told everyone that the bank had lost it.",
    "Meera counted slowly to ten. Then she closed the box, replaced the wedge and sat back to wait for dawn, for the clock had one more thing to tell her. The wedge was not Mr. Eddison's. It had initials scratched into the side. They were P.P."
  ]},
  { title: "Three Seventeen", cap: "The thief is caught in the act, and by the clock itself.", art: sceneClock({ c: ["#241a12", "#4a3622"], hx: 372, hy: 196, fig: [470, 300] }), text: [
    "Meera told no one. She asked the baker for a very large cake, the mayor for a small favour, and the whole village to gather in the square on the night of the Harvest Fair.",
    "At 3:10 she stood at the tower door, sipping her tea. At 3:14, a figure slipped into the shadows with a key and a lantern. At 3:17, as a small brass wedge went into the clockwork, the clock, which Meera and the clockmaker had spent the afternoon quietly rewiring, rang its great bell for the first time in a month.",
    "BONG, it went. BONG. BONG. BONG. Every window in Hollin lit up. Every door flew open. The entire village poured into the square in their nightclothes, just in time to see Mr. Pelham, terrified, stuffing banknotes into a sack in the glare of two hundred lanterns.",
    "\"The fund was supposed to be safe,\" he stammered. \"I was only borrowing it. For a little while.\"",
    "\"You stopped the clock so nobody would hear you at three seventeen,\" said Meera, \"every night. A man who cares about time should know that it always runs out.\" The money went back into the fund. The school was built that spring. And the clock of Hollin Tower never stopped again, though Mr. Eddison, to be safe, still winds it every morning at 3:17."
  ]}
];

const bellChapters = [
  { title: "No Bell at Dawn", cap: "On festival morning, the village bell stays silent.", art: sceneBelfry({ c: ["#0a0f24", "#2f2a55"], fig: [150, 275] }), text: [
    "Every morning for four hundred years, the bell of St. Wren's had rung at six o'clock. On the morning of the Lantern Festival, the biggest day of the year, it rang not at all.",
    "Arjun, who was eleven and a half and wanted very much to be a detective, woke up at six and lay in his bed, listening. He heard the rooster, the milk cart and his grandmother's radio. He did not hear the bell.",
    "\"That's odd,\" he said to his best friend Zoya, who had climbed through his window with a notebook, as she did every morning. \"It hasn't missed a day in four hundred years.\"",
    "\"Somebody stole it,\" said Zoya, with relish.",
    "\"You can't steal a bell. It weighs more than a car.\"",
    "They ran all the way to the church. The old bell-ringer, Mr. Fenn, was standing at the bottom of the tower in his slippers, ashen, with the rope in his hand. \"I pulled and pulled,\" he whispered. \"Nothing. It's like the bell has forgotten how to ring.\" Arjun pulled out his own notebook, licked his pencil and wrote, in careful capitals: CASE NUMBER ONE."
  ]},
  { title: "Footprints in the Flour", cap: "Clues are found where nobody thought to look.", art: sceneMystery({ c: ["#0b1020", "#2b3556"], lx: 210, fig: [420, 270] }), text: [
    "They examined the rope first. It was not cut. They examined the door to the tower. It was locked, and the key was in Mr. Fenn's pocket. They examined the stairs, and found a light dusting of white powder on every step.",
    "\"Flour,\" said Zoya, rubbing it between her fingers. \"And there are footprints. Small ones. Lots of them. Going up.\"",
    "\"Too small to be a person,\" said Arjun slowly. \"Too many to be a cat.\"",
    "They followed the prints to the top of the tower, where the great bronze bell hung silent in the dim, dusty air. Arjun put his ear to the metal and heard something he had not expected: a faint, soft, rustling hum, like a kettle that had almost boiled. Zoya shone her torch up into the dark inside the bell. And two hundred small, round, bright, black eyes looked back at her."
  ]},
  { title: "The Case of the Jackdaws", cap: "The culprits, it turns out, have feathers.", art: sceneBelfry({ c: ["#241a3a", "#e08a5a"], fig: [150, 275] }), text: [
    "\"They're jackdaws,\" Arjun announced, to the crowd in the square, with the air of a man who had been solving crimes for a very long time. \"A whole family of them. They built their nests inside the bell. The twigs have jammed the clapper, and the flour came from a split sack in the church kitchen, which they have been carrying upstairs to line their nests.\"",
    "The village was silent. Then someone began to laugh, and then everyone did, and Mr. Fenn sat down on the church steps and wiped his eyes with his sleeve. \"Four hundred years,\" he wheezed, \"and it was a flock of birds.\"",
    "They could not simply throw the jackdaws out, since the chicks were already hatched. So the entire village spent the afternoon building a small, snug nest-box on the roof of the church, with a ramp, a perch and a view of the market. The jackdaws, after a great deal of grumbling, moved in. Arjun and Zoya were given the honour of cleaning out the bell.",
    "That evening, as the lanterns drifted up over the roofs, Mr. Fenn put both hands on the rope and pulled. The great bell rang out across the valley, deep and golden and glad, and somewhere high in the dark the jackdaws, who had decided that they liked it, rang right back."
  ]}
];

/* =====================================================
   CATEGORIES AND STORY REGISTRY
   ===================================================== */
const CATEGORIES = [
  { id: "anime",   name: "Anime",         icon: "⚔️", page: "anime.html",   desc: "Swords, spirits, rivals and big feelings." },
  { id: "comics",  name: "Comics",        icon: "🦸", page: "comics.html",  desc: "Masked heroes, rooftop chases and city-saving teamwork." },
  { id: "fantasy", name: "Fantasy",       icon: "🐉", page: "fantasy.html", desc: "Dragons, magic maps and impossible seas." },
  { id: "scifi",   name: "Sci-Fi",        icon: "🚀", page: "scifi.html",   desc: "Lonely stations, gentle robots and far-off signals." },
  { id: "mystery", name: "Mystery",       icon: "🔎", page: "mystery.html", desc: "Stopped clocks, silent bells and sharp little detectives." },
  { id: "classic", name: "Classic Tales", icon: "📖", page: "classic.html", desc: "Slow, warm stories for a quiet evening." }
];

const STORIES = [
  { id: "hollow-moon", cat: "anime", title: "Blade of the Hollow Moon", blurb: "A clumsy apprentice finds a sword that sings, and a second moon that shouldn't exist.", chapters: animeChapters },
  { id: "skyward", cat: "anime", title: "Skyward Academy", blurb: "A girl who is terrified of heights enrols at a school in the clouds.", chapters: skywardChapters },
  { id: "vanguard", cat: "comics", title: "The Vanguard Initiative", blurb: "When Meridian City goes dark, four strangers with four powers have to become one team.", chapters: comicChapters },
  { id: "courier", cat: "comics", title: "The Midnight Courier", blurb: "A bicycle courier runs the rooftops to deliver one letter before midnight.", chapters: courierChapters },
  { id: "dragon", cat: "fantasy", title: "The Dragon Who Hated Fire", blurb: "Orrin cannot breathe flames. He can only breathe something much better.", chapters: dragonChapters },
  { id: "mapmaker", cat: "fantasy", title: "The Map Maker's Daughter", blurb: "A blank chart begins to draw itself, and it leads to the edge of the sea.", chapters: mapChapters },
  { id: "kepler", cat: "scifi", title: "Last Signal from Kepler Station", blurb: "Fourteen months alone, and then the radio starts to answer.", chapters: kepplerChapters },
  { id: "gardener", cat: "scifi", title: "The Robot Who Learned to Garden", blurb: "On a dead colony world, a small robot finds a single seed.", chapters: gardenerChapters },
  { id: "clockmaker", cat: "mystery", title: "The Clockmaker's Secret", blurb: "The tower clock stops every night at 3:17. Inspector Rao wants to know why.", chapters: clockChapters },
  { id: "silent-bell", cat: "mystery", title: "The Case of the Silent Bell", blurb: "Two young detectives, one missing ring and a lot of flour.", chapters: bellChapters },
  { id: "lantern", cat: "classic", title: "The Lantern Keeper", blurb: "An old lighthouse keeper, a boy from the northern islands, and one very long night.", chapters: lanternChapters }
];

/* =====================================================
   MORE STORIES (added later)
   ===================================================== */
const rainDojoChapters = [
  { title: "The Dojo That Only Opens in Rain", cap: "At the end of Willow Lane, a gate that appears only when the clouds break.", art: sceneForest({ c: ["#101a33", "#2e4a63"], night: true, seed: 41, sx: 90, sy: 70, sun: "#cfe0f2", cabin: true, pine: "#0c1f2a", h1: "#1b3a4a", h2: "#0a1820", fig: [330, 285] }), text: [
    `Haru Minami had lost every single match she had ever fought. Forty-one matches, forty-one defeats, and a drawer full of ribbons that said PARTICIPANT in cheerful gold letters. She was fourteen years old, small for her age, and absolutely sure that she was never going to be good at anything.`,
    `The rumour at school was that there was a dojo at the end of Willow Lane that opened only when it rained. Nobody had seen it on a dry day. The lane simply ended in a bamboo fence, and behind the fence there was nothing but weeds. But on rainy evenings, people said, a lantern glowed there, and the sound of wooden swords drifted over the wall.`,
    `On the first rainy Thursday of autumn, Haru went to look. She told herself she was only curious. She stood at the fence with her umbrella shaking in her hands, and the rain fell harder, and the bamboo slowly swung open like a door that had been waiting for her.`,
    `Inside, a courtyard of dark wet stones led to a long wooden hall. A tiny old man sat on the porch with a cup of tea, watching the downpour as if it were a play. He did not look at her. "You are late," he said. "The rain started twenty minutes ago."`,
    `"I didn't know I was expected," said Haru. The old man smiled into his tea. "Nobody ever does," he said. "Come in out of the wet. Sensei Odo does not teach people who stay dry."`
  ]},
  { title: "Kaito", cap: "Every dojo has a student who is better than you. This one is also kind about it.", art: sceneCity({ c: ["#0f1a30", "#3b5875"], seed: 52, win: "#bfe3ff", fig: [250, 252, "#e8e2d0"], cape: "#6ad0c8", bld: "#0a1424", mx: 480, my: 60 }), text: [
    `There was only one other student, a tall, calm boy named Kaito who moved like water poured from a jug. He had been training with Sensei Odo for three years. His wooden sword never seemed to hurry, and yet it was always exactly where it needed to be.`,
    `On Haru's first night he showed her how to stand. Feet apart, knees soft, shoulders loose. She tried it and promptly slipped on the wet stones and sat down hard in a puddle. Kaito did not laugh. He held out his hand and said, "Everyone does that. The first month, I fell forty times."`,
    `"Forty-one," said Sensei Odo from the porch, without turning around. "He is rounding down." Kaito went red to the tips of his ears, and Haru laughed so suddenly that she forgot to be embarrassed about the puddle.`,
    `For weeks she came every rainy evening. She learned to breathe slowly. She learned that a sword is not swung by the arms but by the legs and the hips and the floor underneath you. She still lost every practice match to Kaito, but something odd was happening. She no longer minded.`,
    `"Why does the dojo only open in the rain?" she asked one night. Sensei Odo finally looked at her. "Because rain is honest," he said. "It falls on the proud and the humble alike. A swordsman who can stay calm in a storm can stay calm anywhere."`
  ]},
  { title: "The Thousandth Cut", cap: "The spring tournament, and an opponent made of nerves.", art: sceneForest({ c: ["#ffd2a1", "#fff1d6"], sun: "#ffb35e", sx: 120, sy: 90, seed: 44, cabin: true, pine: "#1d4a35", fig: [300, 285] }), text: [
    `When spring came and the rains grew rare, Sensei Odo told Haru that the Citywide Junior Tournament was in two weeks. "Enter," he said. Haru nearly dropped her cup. "I haven't won a single match in my whole life," she said. "I know," said the old man. "Enter anyway."`,
    `On the morning of the tournament, it did not rain. The sky was a flat, cheerful blue, and Haru's stomach was a knot of cold wire. She stood in the waiting hall among two hundred confident students with their matching uniforms, and every old fear crowded round her like a flock of crows.`,
    `Then she heard it, faint and far away, rolling across the rooftops: thunder. A single grey cloud had wandered over the stadium. By the time her name was called, a light, steady rain was drumming on the glass roof, and Haru smiled for the first time all day.`,
    `She did not win the tournament. She lost in the quarter-final to a girl twice her size, but it took the judges four minutes to decide, and the crowd stood up when they announced the score. It was the closest anyone had come to beating that girl all year.`,
    `Back at the dojo that evening, Sensei Odo handed her a plain wooden sword with her name carved in the handle. "A participant ribbon says you came," he said. "This says you stayed." Haru held it in both hands, and outside the rain began to fall, soft as applause.`
  ]}
];

const staticChapters = [
  { title: "The Loudest Night of the Year", cap: "Festival night in Brightwater, and every speaker in the city is turned up to eleven.", art: sceneCity({ c: ["#1a0f3a", "#6b2f78"], seed: 61, win: "#ffd36b", bld: "#0d0724", mx: 520, my: 60, fig: [290, 252, "#e8e2d0"], cape: "#4fc3ff" }), text: [
    `Mina Okafor could hear everything. It was not a superpower, at least not at first. It was just a very tiring way to be a person. She could hear the fridge hum three rooms away, the neighbour's clock, the moths bumping softly against the streetlamp. At night she slept with a pillow over each ear and still woke up tired.`,
    `The city of Brightwater was hosting the Festival of Lights, and by seven o'clock it was the loudest it had been all year. Bands on every corner. Fireworks over the river. A hundred thousand people laughing and shouting and clapping all at once. Mina stood on the roof of her apartment block with her hands clamped over her ears, wishing the whole city would just be quiet for one minute.`,
    `And the city went quiet.`,
    `It happened in a ring, spreading outward from her fingertips like a ripple in a pond. The bands kept playing, but no sound came out. The fireworks lit the sky in utter silence. Down in the street, a hundred thousand people stopped and looked at each other, mouths opening and closing, and not one of them could hear a word.`,
    `Mina took her hands away from her ears. The silence stayed. For the first time in her life, she could think. "Oh," she whispered, and she could not even hear herself say it. "Oh, I did that."`
  ]},
  { title: "Static", cap: "A villain who needs the noise, and a girl who has finally learned to switch it off.", art: sceneCity({ c: ["#060b1c", "#233a66"], seed: 63, win: "#8fe8ff", bld: "#070d1d", fig: [180, 252, "#e8e2d0"], cape: "#4fc3ff", drone: [400, 120] }), text: [
    `It took Mina a full day and a very confused night to realise what had happened. By the time she learned to pull the silence back inside herself, the news was already calling it the Great Hush. Nobody knew who had done it. Everybody agreed it was the best thing that had happened to the city in years.`,
    `Everybody except one man. Professor Din, the city's former sound engineer, had spent twenty years building a machine that stole the energy of loud noises and stored it in great glass batteries. The Festival of Lights was supposed to be his harvest. Mina's silence had left his batteries empty.`,
    `On the night after the festival, a tall figure in a coat made of speakers stalked into the city centre, aimed a humming cannon at the clock tower and fired. A wave of raw noise rolled across Brightwater. Windows shivered. Car alarms screamed. People fell to their knees with their hands over their ears.`,
    `Mina felt it hit her like a wall. It was the worst thing she had ever heard. Every instinct told her to curl up and hide. But then she remembered the quiet she had made on the rooftop, and the way a hundred thousand people had smiled at it.`,
    `She stepped out into the street, and she did not cover her ears. "My name is Static," she said quietly, to nobody, to herself. And she walked straight toward the noise.`
  ]},
  { title: "The Quiet Hour", cap: "Silence, it turns out, is also something you can give away.", art: sceneCity({ c: ["#101a3a", "#c9708a"], seed: 65, win: "#fff1a8", bld: "#0a1124", mx: 90, my: 80, fig: [320, 252, "#e8e2d0"], cape: "#4fc3ff" }), text: [
    `Professor Din's cannon was loud enough to crack stone, but loud is only a measurement of how much air is moving. Mina had learned that silence was not the absence of noise. It was something she could hold and shape and push, like a pillow pressed over a bell.`,
    `She walked up the long steps of the clock tower with sound smashing against her in waves. Each step she took, the ring of quiet around her grew a little wider. By the time she reached the top, the cannon's roar had shrunk to a faint whisper, and the professor was staring at her with his mouth wide open.`,
    `"You're not supposed to be able to do that," he said, and she could read it on his lips. She took the cannon gently from his hands. There was nothing to fight. He was an old man in a heavy coat who had spent twenty years being too sad to listen to anything else.`,
    `Mina did something he did not expect. She let the silence drop, just for a moment, and the whole city came flooding back: the traffic, the birds, the children playing in the square, the distant hum of a thousand kitchens. "That's what you were trying to save," she said. "It was never the noise. It was all of them."`,
    `The Mayor declared a new tradition the following week: one Quiet Hour every year, in the middle of the festival, when the whole of Brightwater stops to listen. Mina never told anyone she was Static. But every year, at the stroke of nine, she stood on her rooftop and let the silence spread, and the city held its breath, and smiled.`
  ]}
];

const walkingLibraryChapters = [
  { title: "The Library on Legs", cap: "Every spring, Barnaby's Travelling Library walks into the valley of Pennywick.", art: sceneForest({ c: ["#9ad7f5", "#f7ecc8"], sun: "#ffe28a", sx: 470, sy: 70, seed: 71, pine: "#2e6b3f", h1: "#4f9a5a", h2: "#2f6a3c", cabin: true }), text: [
    `On the first warm morning of spring, the children of Pennywick woke up to a sound like a very large wardrobe falling slowly down a very long staircase. Thump. Thump. Thump. They ran to their windows, and there, wading over the hill on four enormous wooden legs, came the Travelling Library.`,
    `It was three storeys tall. It had a crooked chimney that puffed little clouds shaped like question marks, a round window in the front like an eye, and a thousand books stacked inside its belly. Its owner, Mr Barnaby Quill, sat in a rocking chair on the roof with his spectacles on his forehead, steering with a long wooden oar.`,
    `"Good morning, Pennywick!" he called, as the library knelt down in the village square with a groan and a sigh. "Return your overdue books, and I will pretend I did not notice how overdue they are."`,
    `Nobody had ever seen Mr Quill without a book in his hand. He read while he walked, while he cooked, and once, it was said, while he was being rained on by a particularly angry cloud. He loved stories more than anything else in the world, and he knew exactly where every one of them lived.`,
    `That year, though, there was a new face on the roof beside him: a thin, serious girl called Pip, with ink on her fingers and a pencil behind each ear. Mr Quill had taken on an apprentice. "She asked me for a job," he told the crowd, "and she asked so politely that I had no way to say no."`
  ]},
  { title: "The Book With No Words", cap: "At the very back of the top shelf, a locked book that nobody has ever read.", art: sceneCastle({ c: ["#2a2252", "#d98a6c"], night: false, seed: 72, sx: 100, sy: 80, sun: "#ffd9a0", cas: "#3a2a4a", h1: "#2b4a3a", h2: "#18301f", fig: [200, 270] }), text: [
    `Pip's job was to dust the shelves, and she took it very seriously. She dusted the cookery books and the books about boats, the poetry that smelled of lavender, and the maps that rolled up like sleeping cats. On the highest shelf, behind a curtain of cobwebs, she found a small, fat book bound in green leather and locked with a silver clasp.`,
    `"Ah," said Mr Quill, when she carried it down. "That one." He turned it over in his hands as if it were a hot cup of tea. "It has been in the library longer than I have. Nobody has ever managed to open it. The clasp has no keyhole."`,
    `Pip looked closer. The clasp was in the shape of a tiny open mouth, with a tiny silver tongue sticking out. "Maybe it isn't a lock," she said. "Maybe it's waiting for something." And she did the one thing no-one had ever thought of. She told the book a story.`,
    `It was a short one, about a girl who had always wanted to read every book in the world and had finally been given a job at a library. The silver tongue wiggled. The clasp clicked. The cover swung open, and every page was blank, white as fresh snow.`,
    `"Well," said Mr Quill, after a very long pause. "That is the most interesting thing that has ever happened to me." Pip took out one of her pencils. "I think," she said, "that it wants us to write something."`
  ]},
  { title: "The Last Chapter Is Yours", cap: "Pennywick wakes to find the library walking, and it knows exactly where it is going.", art: sceneCastle({ c: ["#101a3a", "#6a5a8e"], night: true, seed: 74, sx: 500, sy: 70, sun: "#f1ecd2", cas: "#1c1830", h1: "#1d3a2f", h2: "#0e2018", fig: [280, 270] }), text: [
    `Every night that spring, a different person in Pennywick came to the library after dark to write one line in the empty green book. A baker wrote a recipe. A farmer wrote a joke he had never dared to tell. A little boy wrote only the word DRAGON, in huge uneven letters, and underlined it three times.`,
    `By midsummer the pages were full, and the book had begun to glow. The words wriggled out from the paper and floated up through the roof, and the whole library shivered on its four wooden legs. "It is waking up," whispered Mr Quill. "It has never had so many stories at once."`,
    `The next morning the library stood up before dawn, without anyone steering it, and began to walk. It strode out of Pennywick, over the river, across the hills, and Mr Quill and Pip clung to the oar and shouted and laughed all the way. They walked for three days until they came to a valley where no village had ever been built.`,
    `There the library knelt for the last time, and opened its enormous front door, and there was a second library inside it, small and shining, and a third inside that, like a nest of wooden dolls. "It wanted somewhere to put all the new stories," Pip said softly. "It is building more libraries."`,
    `Mr Quill retired that winter, handing Pip the long wooden oar with great ceremony. She drove the library back to Pennywick in the snow. Children ran out to meet it, and the great windows glowed, and somewhere in the belly of the building, a green book turned to its last page, and the last line was already written. It said: AND THEN THEY ALL KEPT READING.`
  ]}
];

const postmasterChapters = [
  { title: "Dust Season", cap: "Mars Colony Nine, where the mail still goes out on foot.", art: sceneDesert({ c: ["#8a3b2a", "#e8a070"], sun: "#ffd9b0", sx: 470, sy: 100, d1: "#b5533a", d2: "#8c3b28", fig: [250, 285] }), text: [
    `On Mars Colony Nine, the radio towers had been broken for six years, and the engineers kept saying they would fix them next month. In the meantime there was Tali Okonkwo, who was twelve years old, wore a bright yellow suit two sizes too big, and was the youngest postmaster in the history of the red planet.`,
    `Her job was simple. Every morning she loaded a sled with envelopes and small parcels, clipped on her helmet, and walked the six kilometres of marked trail between the six domes of the colony. She delivered birthday cards, seed catalogues, tax forms and, once, a very confused chicken.`,
    `She loved it. She loved the way the dust made long pink ribbons in the thin air, the way her boots left tiny craters, the way every door she knocked on opened to a face that was glad to see her. A letter, she liked to say, is a hand reaching across a very long distance.`,
    `But in the third week of dust season, the sky turned the colour of rust, and the wind began to scream. The colony's weather robot, Pebble, rolled up to her door on its single wheel and flashed a warning light. "STORM WARNING," it chirped. "SEVENTY-TWO HOURS. DO NOT GO OUTSIDE."`,
    `"Of course," said Tali, and she put her helmet on. Pebble rolled after her in a flurry of beeping. There was one letter left in the sack. It was addressed, in shaky handwriting, to Dome Six, and the stamp on the corner was very old.`
  ]},
  { title: "Dome Six", cap: "The furthest dome, the oldest resident, and a letter that has taken thirty years to arrive.", art: sceneSpace({ c: ["#1a0a14", "#7a3626"], planet: "#c95a3a", ring: "#ffd0a8", seed: 81, px: 130, py: 100, pr: 58, station: false, ship: false }), text: [
    `The storm swallowed the trail within an hour. Tali could not see her own gloves. She walked by counting the posts, one, two, three, with Pebble's little green light bobbing beside her like a patient firefly. The wind pushed at her like a hand. Her suit's heater whined.`,
    `She reached Dome Six on her hands and knees. The airlock hissed, the inner door slid open, and she tumbled into warm yellow light. At a little table sat the oldest man on Mars, a retired miner named Mr Abernathy Cole, with a blanket over his knees and a mug of something steaming in his hands.`,
    `"You came through that?" he said. "Child, nobody comes through that." She handed him the envelope with both hands. He looked at the handwriting for a very long moment, and his fingers began to tremble.`,
    `"My wife wrote this," he said. "Thirty years ago, on Earth. She was going to come out and join me. The ship was delayed. Then the mail stopped. Then she..." He stopped, and Pebble's light dimmed a little, as robots do when they do not know what to do. "I always wondered what she had said."`,
    `The letter had been caught in a crack in the sorting machine at the old spaceport, and had finally dropped out in a routine cleaning last month. He opened it very slowly. Tali looked politely at her boots. She heard him read three lines, then a pause, then a quiet, wet laugh. "She wants to know," he said, "if the red dust gets in the tea."`
  ]},
  { title: "Return to Sender", cap: "The storm clears, and Mars Colony Nine learns what a postmaster is for.", art: sceneDesert({ c: ["#c9704a", "#ffe0b0"], sun: "#fff0c8", sx: 300, sy: 120, d1: "#c8683f", d2: "#9a4a30", fig: [400, 285] }), text: [
    `Tali waited out the storm in Dome Six, drinking tea so strong it could have repaired a hull. Mr Cole read his wife's letter aloud twice. Then he took out a pad of paper and a pen and began, slowly, to write a reply. "It is thirty years late," he said. "But I would like it to be sent."`,
    `"There is no way to send a letter to Earth," said Pebble, rolling in a slow circle. "The towers are broken." Mr Cole smiled. "Then we shall have to fix the towers," he said. And that, in a way, was where the trouble began.`,
    `When the storm finally broke on the fourth morning, Tali went home and told everyone what she had seen. The farmers listened. The engineers listened. A man named Sorokin, who had been promising to fix the towers for six years, went very quiet and then went to find his toolbox.`,
    `It took the whole colony nine weeks. They climbed the towers in shifts, wiring and welding and rewiring, with Tali bringing hot soup up the ladders in a thermos. On the last day, the main console flickered, and every screen in the six domes turned from grey to blue, and an operator on Earth said, in a crackling, astonished voice: "Colony Nine? Is that really you?"`,
    `Mr Cole's letter went out first, at the head of the queue, in Tali's careful typing. Then came three thousand other messages that had been waiting for years. Tali was given a medal, which she found embarrassing, and a new, correctly fitted yellow suit, which she liked a great deal. And every morning, rain or dust, she still loaded her sled and walked the trail. Some letters, she had decided, are best delivered by hand.`
  ]}
];

const violinChapters = [
  { title: "The Empty Case", cap: "At the Hartwell Conservatory, the most valuable violin in the country has gone.", art: sceneMystery({ c: ["#0b0f20", "#2a2a4a"], lx: 160, fig: [430, 270] }), text: [
    `The Hartwell Conservatory had a rule that every student learned in the first week: nobody touches the Marchetti. It was a violin four hundred years old, with a voice like warm honey, and it lived in a glass case in the great hall under a lamp that was never switched off.`,
    `On the morning of the spring concert, the lamp was still lit, the glass was still locked, and the case was empty.`,
    `Inspector Priya Rao arrived at nine, with her notebook, her thermos of tea and her apprentice Jonah, who was fifteen and had a remarkable memory for small things. The Principal was waiting in a state of near collapse. "It is impossible," he said. "There was only one key, and it was in my pocket all night."`,
    `Priya walked slowly round the case without saying a word. Then she crouched down, tilted her head, and looked at the floor. "Jonah," she said. "What do you see?" Jonah looked. "Dust," he said. "A lot of dust. Except right here." And he pointed to a long clean stripe running from the case towards the stage door.`,
    `"Somebody carried it," said Priya, "and somebody was careful. Somebody who knew exactly where every board in this hall creaks." She closed her notebook and smiled. "Let us find out who in this building knows the floor."`
  ]},
  { title: "Five Suspects, One Rehearsal", cap: "Everyone had a reason to want the Marchetti. Only one had a reason to hide it.", art: sceneMystery({ c: ["#121528", "#3a3358"], lx: 400, fig: [150, 270] }), text: [
    `There were five people who had been in the hall after midnight. The cellist, who practised at all hours and claimed she had heard nothing. The caretaker, who had a ring of keys but swore none of them fitted the case. The piano tuner, who had been paid in advance and left early. A visiting critic, who had written that the Marchetti was overrated. And a shy second-year violinist named Lucia, who had never in her life been seen to break a rule.`,
    `Priya interviewed them one at a time in the empty rehearsal room, while Jonah sat at the back and listened. The cellist was nervous. The caretaker was gruff. The tuner kept looking at his watch. The critic was so pleased with himself that Priya almost arrested him on principle.`,
    `Lucia was last. She sat with her hands folded and her eyes on the floor. "I was at home all evening," she said. "Asleep." Priya asked one gentle question: "Which shoe do you wear to rehearsals?" Lucia blinked. "Soft ones," she said. "So I don't disturb the floor."`,
    `Jonah's pencil stopped moving. The stripe in the dust had been made by someone dragging a cloth, but at the end of it, by the stage door, there had been a single small print. A soft sole. A narrow heel. And a tiny smudge of rosin, the amber powder that violinists rub on their bows.`,
    `"Lucia," said Priya, very kindly. "I do not think you are a thief. I think you are somebody who is frightened of something. Would you like to tell me what?"`
  ]},
  { title: "The Voice of the Marchetti", cap: "The violin was never stolen. It was rescued.", art: sceneMystery({ c: ["#1a1030", "#6a4a7a"], lx: 280, fig: [350, 270] }), text: [
    `Lucia cried for a full minute, and Priya let her, handing over a clean handkerchief and a sweet from her pocket. Then it all came out. She had been practising late one night, six weeks ago, when she had heard a terrible creak from the great hall. The glass case had cracked, a thin crooked line from corner to corner.`,
    `"The humidity," she whispered. "It's been wrong all winter. The wood inside the violin was starting to split. I told the Principal, and he said it was nothing, and then he said it again, louder." She wiped her eyes. "Last night I knew it would be ruined by the concert lights. So I took it. I wrapped it in my coat and carried it to the music room where the air is dry."`,
    `Priya and Jonah followed her down a long corridor to a small room full of old instruments. Behind the cabinets, wrapped in a scarf, in a case lined with silica bags and propped carefully on a shelf, lay the Marchetti, perfectly safe. A little hygrometer beside it read exactly forty-five per cent.`,
    `The Principal was speechless. The cracked case was inspected, the heating in the great hall was finally repaired, and a very nervous Lucia was told that she would not be punished, but that next time she should simply knock on a door and say "I'm worried about something."`,
    `That evening, at the spring concert, the Marchetti sang for the first time in two months. The player was Lucia, chosen by the Principal himself. The sound that filled the great hall was warm as honey and sad as rain. Priya sat in the back row with her thermos, and Jonah, who had a notebook full of questions, did not write down a single one.`
  ]}
];

const caravanChapters = [
  { title: "The Salt Road", cap: "Fifty camels, nine merchants, and a girl who knows the stars by name.", art: sceneDesert({ c: ["#241a4a", "#e08a5a"], sun: "#ffe0a0", sx: 120, sy: 120, d1: "#c9894e", d2: "#8a5a30", fig: [330, 285] }), text: [
    `Zahra was thirteen years old and she had never once been lost. Her grandmother had taught her the desert the way other people are taught their alphabet: every dune had a name, every wind had a mood, and every star in the black sky above the sand was a signpost pointing somewhere.`,
    `That autumn, for the first time, the salt merchants of Qasr al-Reem asked her to guide their caravan. Their old guide had grown too stiff to ride, and the road to the coast was long and dangerous. "She is a child," grumbled the oldest merchant. "She is the only one of us who has never been wrong about the weather," said the youngest.`,
    `They set out at dusk, with the camels' bells ringing like a slow rain and the heavy blocks of salt strapped to their backs. Zahra rode at the front on a grey camel called Cinnamon, and she did not look at the horizon. She looked up.`,
    `"There," she said, pointing. "The Lamp. It never moves. If we keep it a hand to the left of the mountain's shadow, we will reach the well of Umm Saad by sunrise." The merchants murmured doubtfully, but they followed. The sand sang beneath the camels' feet.`,
    `By midnight the desert had grown cold and silent. Nine merchants rode behind a thirteen-year-old girl, trusting a patch of light eight thousand miles away. If any of them felt afraid, nobody said so out loud.`
  ]},
  { title: "The Night the Stars Went Out", cap: "A sandstorm blows up in the dark, and the sky disappears.", art: sceneDesert({ c: ["#1a1428", "#5a3a3a"], sun: "#d8b080", sx: 480, sy: 90, d1: "#8a5a38", d2: "#5a3a24", fig: [200, 285] }), text: [
    `On the third night the wind changed. Zahra felt it first on the back of her neck, a dry, hot breath where there should have been a cold one. Cinnamon flicked her ears and groaned. The horizon, which had been black and sharp, began to blur at its edges, as though somebody had smudged it with a thumb.`,
    `"Sandstorm," said Zahra, and her mouth was suddenly dry. "Cover your faces. Tie the camels nose to tail. Do not let go of the ropes." Within minutes the world turned brown and roaring. Sand needled their cheeks. The camels bellowed. Somebody dropped a lantern and it vanished instantly into the dark.`,
    `And then the stars went out. Every one of them, the Lamp, the Hunter, the Seven Sisters, wiped away by the swirling dust. Zahra had never in her life been without her sky. She sat frozen on Cinnamon's back with the wind howling in her ears and heard her grandmother's voice, as clear as if she were sitting right behind her: "When the sky is gone, little one, listen to the ground."`,
    `She slid down from the saddle. She pressed her bare palm flat against the sand. The desert had a pulse, faint but steady, and it was moving in one direction. The dunes were long and low, and the wind had shaped every one of them to lean the same way for a thousand years. Their slope, she realised, was a compass of its own.`,
    `"This way!" she shouted, and nobody could hear her, so she took the lead rope in both hands and walked. She walked for four hours, with her palm on the sand every few steps and the whole caravan following her, and not once did she doubt it. And when the storm finally thinned and the first pale light crept across the sand, there was the well of Umm Saad, exactly where her grandmother had said it would be.`
  ]},
  { title: "The Sea at the End of the Sand", cap: "The salt is delivered, and the guide discovers what she has become.", art: sceneDesert({ c: ["#ffb87a", "#ffe9c8"], sun: "#fff0b8", sx: 300, sy: 130, d1: "#e4b070", d2: "#c8864a", fig: [440, 285] }), text: [
    `The rest of the journey was easy. Eleven days of clean blue skies, cold nights and hot noons, and a sky so thick with stars that the merchants stopped trying to count them. They told stories round the fire at night, and every story, sooner or later, turned into a story about Zahra.`,
    `On the fourteenth morning they crested a high ridge, and the oldest merchant, the one who had grumbled the loudest, stopped his camel so suddenly that it nearly sat down. Below them, shimmering silver and endless, lay the sea. None of the merchants had seen it in years. Zahra had never seen it at all.`,
    `She stared at it for a long time. "It is the same colour as the sky at dusk," she said finally. "Exactly the same. It is a second sky, lying down." The old merchant took off his turban and held it in both hands. "Child," he said, "I have been wrong about a great many things in my life. I will not be wrong about you again."`,
    `They sold the salt in the harbour town for three times the usual price, because the buyers had heard that the caravan had come through the storm without losing a single camel. The merchants insisted on giving Zahra a full share. She tried to refuse, and they would not hear of it, and so she spent half of it on a brass telescope.`,
    `That night, she lay on the roof of a harbour inn, with the sound of the waves rolling in below her, and looked up at the same old stars through her new glass. The Lamp, the Hunter and the Seven Sisters looked back, perfectly calm. "I did not lose you," she whispered. "I only had to learn the other way home."`
  ]}
];

const orchardChapters = [
  { title: "The Tree That Would Not Bloom", cap: "Old Mr Fennimore and the last apple tree on Larkspur Hill.", art: sceneGarden({ c: ["#d8e8f0", "#f8f2e4"], sun: "#fff3c0", g1: "#9aa58a", g2: "#7a8a6a", flowers: 0, rx: 300, seed: 91 }), text: [
    `Every other orchard on Larkspur Hill had been cut down years ago, to make room for car parks and shops and long grey roads. Only one remained: a crooked little square of twelve apple trees behind the cottage of Mr Eli Fennimore, who was eighty-three and had planted every one of them himself.`,
    `Eleven of the trees were doing splendidly. The twelfth was a small, knobbly thing at the very edge, and in all the thirty years since he planted it, it had never produced a single blossom. It grew leaves, lots of them, and a lot of stubborn, twisty branches, but when spring came it stayed as bare and green as a broom handle.`,
    `"You are an embarrassment," Mr Fennimore told it every April. "The others are showing off, and you are just standing there." The tree said nothing. It never said anything, of course, but he had a feeling it was listening.`,
    `This winter, his granddaughter Nell came to stay. She was nine, owned a very large scarf, and asked questions the way other people breathe. "Why don't you cut it down?" she said, on the first morning, looking out of the kitchen window. "It's no use."`,
    `Mr Fennimore frowned into his tea. "No use?" he said. "Well. It is the only one that has never given me any trouble. It has never dropped a rotten apple on my head. It has never attracted wasps." He paused. "It is, I suppose, very restful." Nell grinned. "That's not a reason," she said. "That's an excuse."`
  ]},
  { title: "A Winter's Work", cap: "Nell decides that if the tree won't bloom, somebody had better find out why.", art: sceneForest({ c: ["#c8d8e8", "#f5f0e8"], sun: "#fff7d0", sx: 150, sy: 80, seed: 93, pine: "#3a5a4a", h1: "#dfe9f0", h2: "#c8d4dc", cabin: true, fig: [380, 285] }), text: [
    `Nell was not a person who left a mystery alone. She borrowed a notebook, a magnifying glass and a pair of her grandfather's wellington boots, and every morning before breakfast she trudged out through the frost to inspect the twelfth tree.`,
    `She measured it. She drew it. She counted its buds, which were fat and tight and, as far as she could tell, perfectly healthy. She pressed her cold ear against the trunk and listened for secrets. She found nothing, except one very small thing, which she wrote down in capital letters: THE OTHER ELEVEN ARE ALL THE SAME KIND.`,
    `That evening she asked her grandfather what kind of apples the twelve trees were. He chuckled. "Eleven are Larkspur Reds," he said. "They are the old kind. The twelfth is a Winter Pearmain, but I never remembered to read the label when I bought it. It must have come from a very odd corner of the nursery."`,
    `Nell found the label two days later, rolled up in a drawer of the garden shed, soft as cloth and nearly unreadable. She carried it into the kitchen in both hands. "Granddad," she said slowly. "It says here that Winter Pearmains need a long, cold period before they bloom. It says they should be kept away from other apple varieties, until they are at least thirty years old."`,
    `Mr Fennimore put down his spoon. "Thirty years old," he repeated. He looked out of the window at the crooked little tree in the snow. "I planted it," he said, in a very odd voice, "thirty years ago this month."`
  ]},
  { title: "Blossom", cap: "Some things are only late. They are never lost.", art: sceneGarden({ c: ["#ffd9e8", "#fff6e0"], sun: "#fff0b0", g1: "#7fb877", g2: "#5a9a58", flowers: 40, fc: ["#ffffff", "#ffd1e0", "#ffe6f0"], rx: 300, seed: 95 }), text: [
    `They waited through the rest of that winter in a state of nervous excitement. Nell wrapped the tree's trunk in an old scarf, in case it felt cold, and Mr Fennimore pretended this was ridiculous and then secretly brought out a second scarf of his own.`,
    `The frost loosened. The snow slid off the roof in long wet slabs. The eleven Larkspur Reds put out their usual pale pink buds, right on schedule, and fussed and primped as they did every year. The twelfth tree stayed shut, silent and green, until the very last week of April.`,
    `Then, one morning, Nell ran into the kitchen with her scarf flying behind her. "Granddad! Granddad, come and see!" He came out in his slippers, which he had been told never to do, and stood at the edge of the orchard with his hand over his mouth.`,
    `The little knobbly tree had burst into bloom overnight. Not pink like its neighbours, but a pure, shining, snow-white, so thick and so bright that it looked like a cloud had come down and snagged itself on the branches. Bees were already humming in it. Petals drifted over the grass like slow confetti.`,
    `"It was never a bad tree," said Mr Fennimore, at last, very softly. "It was only late." Nell took his hand. In October, the Winter Pearmain gave exactly forty-one apples, each of them golden and speckled and tasting faintly of honey. They ate the first one together on the porch, in the thin autumn sun, and agreed it was the best thing either of them had ever tasted. Which, as Nell pointed out, was only fair after thirty years of waiting.`
  ]}
];

/* register the new stories */
STORIES.push(
  { id: "rain-dojo", cat: "anime", title: "The Rain Dojo", blurb: "Haru has never won a match. Then she finds a dojo that only opens when it rains.", chapters: rainDojoChapters },
  { id: "static", cat: "comics", title: "Static and the Quiet Hour", blurb: "A girl who hears too much switches off an entire festival, and a stranger wants the noise back.", chapters: staticChapters },
  { id: "walking-library", cat: "fantasy", title: "The Library on Legs", blurb: "A thousand books, four wooden legs, and one blank green book that wants to be written.", chapters: walkingLibraryChapters },
  { id: "postmaster", cat: "scifi", title: "Postmaster of Colony Nine", blurb: "On a Mars without radio, a twelve-year-old walks through a storm with one very old letter.", chapters: postmasterChapters },
  { id: "violin", cat: "mystery", title: "The Vanishing Violin", blurb: "The conservatory's priceless violin is gone from a locked case. Inspector Rao reads the dust.", chapters: violinChapters },
  { id: "caravan", cat: "classic", title: "The Caravan of Salt and Stars", blurb: "Zahra guides fifty camels across the desert by the sky, until the sky disappears.", chapters: caravanChapters },
  { id: "orchard", cat: "classic", title: "The Winter Orchard", blurb: "One tree has never bloomed. A nine-year-old with a magnifying glass wants to know why.", chapters: orchardChapters }
);
