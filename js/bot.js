/* =====================================================
   bot.js - Zorblax, the Cosmic Noodle Wizard (AI helper)
   Needs: js/stories.js loaded first.
   Real AI: set WORKER_URL (see worker/worker.js).
   Without it, Zorblax still works as a simple story finder.
   ===================================================== */
(function () {
  // ---- SETTINGS ----
  const BOT_NAME = "Zorblax";
  const BOT_TAG = "Cosmic Noodle Wizard · ask me anything";
  const WORKER_URL = "https://zorblax.vnrh2125.workers.dev";   // paste your Cloudflare Worker address here, e.g. "https://zorblax.yourname.workers.dev"
  const css = `
  #botBtn{position:fixed;right:16px;bottom:16px;z-index:60;width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;font-size:26px;color:#fff;background:linear-gradient(135deg,#d2ac66,#8a6d3b);box-shadow:0 8px 24px rgba(0,0,0,.5);transition:transform .15s}
  #botBtn:hover{transform:scale(1.07)}
  #botPanel{position:fixed;right:14px;bottom:86px;z-index:60;width:min(360px,calc(100vw - 28px));height:min(520px,calc(100vh - 120px));display:flex;flex-direction:column;background:#1b1915;border:1px solid #4a443a;border-radius:18px;box-shadow:0 18px 48px rgba(0,0,0,.6);overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;animation:botPop .16s ease-out}
  @keyframes botPop{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
  #botPanel header{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:#25221c;border-bottom:1px solid rgba(205,185,145,.16);color:#ddd5c4;font-weight:600}
  #botPanel header small{display:block;font-weight:400;font-size:12px;color:#a89f8d}
  #botClose{background:none;border:0;color:#ddd5c4;font-size:20px;cursor:pointer}
  #botMsgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:9px}
  .bm{max-width:86%;padding:9px 13px;border-radius:16px;font-size:14.5px;line-height:1.45;color:#ddd5c4;word-wrap:break-word}
  .bm.bot{align-self:flex-start;background:#2a2620;border-bottom-left-radius:4px}
  .bm.you{align-self:flex-end;background:linear-gradient(135deg,#a47f43,#7a5f2f);color:#fff;border-bottom-right-radius:4px}
  .bm a{display:block;margin-top:7px;padding:8px 11px;border-radius:10px;background:rgba(210,172,102,.14);border:1px solid rgba(210,172,102,.35);color:#e8c98a;text-decoration:none;font-size:14px}
  .bm a:hover{background:rgba(210,172,102,.24)}
  #botChips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px}
  #botChips button{font-size:12.5px;padding:6px 11px;border-radius:999px;border:1px solid #4a443a;background:#25221c;color:#ddd5c4;cursor:pointer}
  #botChips button:hover{border-color:#d2ac66;color:#d2ac66}
  #botForm{display:flex;gap:8px;padding:10px;border-top:1px solid rgba(205,185,145,.16);background:#25221c}
  #botIn{flex:1;min-width:0;padding:10px 14px;border-radius:999px;border:1px solid #4a443a;background:#14130f;color:#fff;font-size:15px;outline:none}
  #botIn:focus{border-color:#d2ac66}
  #botSend{width:42px;border:0;border-radius:50%;background:linear-gradient(135deg,#d2ac66,#8a6d3b);color:#fff;font-size:16px;cursor:pointer}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- data helpers ---------- */
  const catById = id => CATEGORIES.find(c => c.id === id);
  const link = (s, c = 0) => ({ href: "read.html?s=" + encodeURIComponent(s.id) + "&c=" + c, text: "📖 " + s.title + " (" + catById(s.cat).name + ")" });
  const shelfLink = c => ({ href: c.page, text: c.icon + " Open the " + c.name + " shelf" });
  const words = s => s.chapters.reduce((n, c) => n + c.text.join(" ").split(/\s+/).length, 0);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const byId = id => STORIES.find(s => s.id === id);

  const STOP = new Set("a an the i me my you to of for and or is are was be it in on at with about some any want need like please can could would give show tell find recommend suggest read story stories something good best do have there what whats which one that this really very just let lets know".split(" "));
  const tokens = t => t.toLowerCase().replace(/sci-fi|sci fi/g, "scifi").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w && !STOP.has(w));
  const has = (t, list) => list.some(w => t.includes(w));

  const index = STORIES.map(s => ({ s, text: (s.title + " " + s.blurb + " " + s.chapters.map(c => c.title + " " + c.text.join(" ")).join(" ")).toLowerCase() }));
  function search(q) {
    const tk = tokens(q).filter(w => w.length > 2);
    if (!tk.length) return [];
    return index.map(i => ({ s: i.s, score: tk.reduce((n, w) => n + (i.s.title.toLowerCase().includes(w) ? 5 : 0) + (i.s.blurb.toLowerCase().includes(w) ? 3 : 0) + (i.text.includes(w) ? 1 : 0), 0) }))
      .filter(x => x.score > 0).sort((a, b) => b.score - a.score).map(x => x.s);
  }

  /* ---------- the brain ---------- */
  const CAT_WORDS = {
    anime: ["anime", "manga", "shonen", "samurai", "sword", "spirit"],
    comics: ["comic", "superhero", "hero", "heroes", "vigilante", "masked"],
    fantasy: ["fantasy", "dragon", "magic", "kingdom", "wizard"],
    scifi: ["scifi", "space", "robot", "station", "future", "alien", "planet", "android"],
    mystery: ["mystery", "detective", "clue", "crime", "inspector", "whodunit", "sherlock"],
    classic: ["classic", "calm", "cozy", "quiet", "relax", "lighthouse", "slow"]
  };
  const FAMOUS = ["marvel", "avengers", "iron man", "spiderman", "spider-man", "batman", "superman", "dc ", "naruto", "one piece", "dragon ball", "attack on titan", "goku", "pokemon", "harry potter", "star wars"];

  function reply(raw) {
    const t = " " + raw.toLowerCase().replace(/sci-fi|sci fi/g, "scifi") + " ";
    if (!raw.trim()) return { text: "Type anything, like “something with dragons” or “a short mystery”." };

    if (/\b(hi|hello|hey|hii|yo|good (morning|evening|afternoon))\b/.test(t))
      return { text: "Hi! I'm the Library Assistant. Tell me what you feel like reading, or tap a button below.", chips: true };
    if (/\b(thanks|thank you|thx|great|awesome|nice)\b/.test(t))
      return { text: "You're welcome! Happy reading. 📚" };
    if (/(who|what) (are|r) you|are you (an )?(ai|bot|human|real)|your name/.test(t))
      return { text: "I'm a small helper built into this page. I'm not a big AI model: I match your words to the stories here and point you to the right one." };
    if (/\bhelp\b|what can you do/.test(t))
      return { text: "Try: “suggest a story”, “something short”, “a story with a robot”, “anime”, “surprise me”, or “how many stories are there?”", chips: true };

    if (FAMOUS.some(f => t.includes(f)))
      return { text: "I don't have stories about existing characters like that. Every story here is original. These comics and anime come closest:", links: [link(byId("vanguard")), link(byId("hollow-moon"))] };

    if (/how many|count|number of/.test(t)) {
      const lines = CATEGORIES.map(c => c.name + ": " + STORIES.filter(s => s.cat === c.id).length).join(", ");
      return { text: "There are " + STORIES.length + " stories in total. " + lines + "." };
    }
    if (/\b(list|all|everything|what do you have|shelves|categories|genres)\b/.test(t))
      return { text: "Here are all the shelves:", links: CATEGORIES.map(shelfLink) };

    if (/surprise|random|anything|you choose|pick one/.test(t)) { const s = pick(STORIES); return { text: "How about this one?", links: [link(s)] }; }

    if (/\b(short|quick|small|brief)\b/.test(t)) { const s = [...STORIES].sort((a, b) => words(a) - words(b))[0]; return { text: "The shortest story here is “" + s.title + "”, about " + words(s) + " words:", links: [link(s)] }; }
    if (/\b(long|longest|big|biggest)\b/.test(t)) { const s = [...STORIES].sort((a, b) => words(b) - words(a))[0]; return { text: "The longest one is “" + s.title + "”, " + s.chapters.length + " chapters and about " + words(s) + " words:", links: [link(s)] }; }
    if (/\b(new|latest|newest)\b/.test(t)) { const s = STORIES[STORIES.length - 2]; return { text: "One of the newest additions:", links: [link(s)] }; }

    if (/funny|laugh|humou?r|light.?hearted/.test(t)) return { text: "For something light and a little funny:", links: [link(byId("silent-bell")), link(byId("dragon"))] };
    if (/cry|sad|emotional|touching|heart/.test(t)) return { text: "These two are the most heartfelt:", links: [link(byId("kepler")), link(byId("gardener"))] };
    if (/inspir|motivat|brave|courage|fear|scared of/.test(t)) return { text: "A story about finding courage:", links: [link(byId("skyward")), link(byId("hollow-moon"))] };
    if (/scary|horror|dark|creepy/.test(t)) return { text: "Nothing truly scary here, but these are the darkest:", links: [link(byId("hollow-moon")), link(byId("vanguard"))] };
    if (/love|romance|romantic/.test(t)) return { text: "No romance stories yet. For something warm about family and friendship:", links: [link(byId("mapmaker")), link(byId("courier"))] };
    if (/action|fight|battle|exciting|adventure/.test(t)) return { text: "For action and adventure:", links: [link(byId("hollow-moon")), link(byId("vanguard")), link(byId("courier"))] };
    if (/sleep|bedtime|night|relax|calm|cozy|peaceful/.test(t)) return { text: "Something calm for the evening:", links: [link(byId("lantern")), link(byId("gardener"))] };

    // a whole shelf?
    for (const c of CATEGORIES) {
      if (has(t, CAT_WORDS[c.id]) || t.includes(" " + c.name.toLowerCase() + " ")) {
        const list = STORIES.filter(s => s.cat === c.id);
        return { text: c.icon + " " + c.name + " has " + list.length + " " + (list.length === 1 ? "story" : "stories") + ":", links: list.map(s => link(s)).concat([shelfLink(c)]) };
      }
    }

    if (/suggest|recommend|what should i read|what to read|bored/.test(t)) { const s = pick(STORIES); return { text: "Try this one:", links: [link(s)] }; }

    const found = search(raw);
    if (found.length) return { text: found.length === 1 ? "I think this is what you mean:" : "These match best:", links: found.slice(0, 3).map(s => link(s)) };

    return { text: "I couldn't find that. Try words like dragon, robot, detective, anime or comics, or tap a button below.", chips: true };
  }

  /* ---------- UI ---------- */
  const btn = document.createElement("button");
  btn.id = "botBtn"; btn.type = "button"; btn.textContent = "🍜"; btn.setAttribute("aria-label", "Chat with " + BOT_NAME);
  const panel = document.createElement("div");
  panel.id = "botPanel"; panel.className = "hidden";
  panel.innerHTML = '<header><div>' + BOT_NAME + '<small>' + BOT_TAG + '</small></div><button id="botClose" type="button" aria-label="Close">✕</button></header><div id="botMsgs"></div><div id="botChips"></div><form id="botForm" autocomplete="off"><input id="botIn" placeholder="Ask Zorblax anything..."><button id="botSend" type="submit" aria-label="Send">➤</button></form>';
  document.body.append(btn, panel);

  const msgs = panel.querySelector("#botMsgs"), chipsBox = panel.querySelector("#botChips"), input = panel.querySelector("#botIn");
  const LIB = STORIES.map(s => s.title + " (" + catById(s.cat).name + "): " + s.blurb).join("\n");
  const hist = [];
  let busy = false, offlineNoted = false;

  function add(who, text, links) {
    const d = document.createElement("div"); d.className = "bm " + who;
    d.appendChild(document.createTextNode(text));
    (links || []).forEach(l => { const a = document.createElement("a"); a.href = l.href; a.textContent = l.text; d.appendChild(a); });
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
    return d;
  }
  function chips() {
    chipsBox.innerHTML = "";
    (WORKER_URL ? ["Tell me a joke", "Suggest a story", "Fun fact", "Explain black holes", "Surprise me"] : ["Suggest a story", "Something short", "Anime", "Comics", "Mystery", "Surprise me"]).forEach(c => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = c; b.onclick = () => ask(c); chipsBox.appendChild(b);
    });
  }
  // add a link under the answer for every library story the AI mentions
  function mentioned(text) {
    const low = text.toLowerCase();
    return STORIES.filter(s => low.includes(s.title.toLowerCase())).slice(0, 3).map(s => link(s));
  }
  function localAnswer(q, note) {
    const r = reply(q);
    add("bot", (note ? note + " " : "") + r.text, r.links);
    if (r.chips) chips();
  }
  async function ask(q) {
    if (busy) return;
    chipsBox.innerHTML = "";
    add("you", q);
    if (!WORKER_URL) {
      setTimeout(() => localAnswer(q, offlineNoted ? "" : "(My big AI brain isn't plugged in yet, so I'm in story-finder mode.)"), 250);
      offlineNoted = true; return;
    }
    busy = true;
    const think = add("bot", BOT_NAME + " is stirring the noodles... 🍜");
    hist.push({ role: "user", content: q });
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 30000);
      const res = await fetch(WORKER_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: hist.slice(-8), lib: LIB }), signal: ctl.signal });
      clearTimeout(to);
      const data = await res.json();
      if (!res.ok || !data.reply) throw new Error(data.error || "bad reply");
      think.remove();
      hist.push({ role: "assistant", content: data.reply });
      add("bot", data.reply, mentioned(data.reply));
    } catch (e) {
      think.remove(); hist.pop();
      localAnswer(q, "My cosmic brain-noodles got tangled, so here's my backup answer:");
    }
    busy = false;
  }
  function open() {
    panel.classList.toggle("hidden");
    if (!panel.classList.contains("hidden") && !msgs.children.length) {
      add("bot", "BLEEP BLOOP! I am " + BOT_NAME + ", Cosmic Noodle Wizard of this library. Ask me ANYTHING: stories, homework, jokes, space, life. Go on!");
      chips();
    }
    if (!panel.classList.contains("hidden")) input.focus();
  }
  btn.onclick = open;
  panel.querySelector("#botClose").onclick = () => panel.classList.add("hidden");
  panel.querySelector("#botForm").onsubmit = e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ""; ask(v); };
  const hide = document.createElement("style"); hide.textContent = "#botPanel.hidden{display:none!important}"; document.head.appendChild(hide);
})();
