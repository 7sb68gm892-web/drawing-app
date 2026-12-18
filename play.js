/*
 * More games: bubble pop, and dress up & decorate
 * (princess, cupcake, unicorn). Uses the helpers in games.js (GAME_KIT).
 */
(function () {
  "use strict";
  const K = window.GAME_KIT;
  const area = K.area;
  const shuffle = K.shuffle;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // head = [title, explanation] for grown-ups; items = [picture, onClick, name, description]
  function levelButtons(items, head) {
    const wrap = document.createElement("div");
    wrap.className = "level-pick";
    if (head) {
      const h = document.createElement("div");
      h.className = "lp-head";
      const b = document.createElement("b");
      b.textContent = head[0];
      const t = document.createElement("span");
      t.textContent = head[1];
      h.append(b, t);
      wrap.append(h);
    }
    for (const [content, fn, name, cap] of items) {
      const b = document.createElement("button");
      b.className = "level-btn big-choice" + (name ? " named" : "");
      const pic = document.createElement("span");
      pic.className = "pic";
      if (typeof content === "string") pic.textContent = content; else pic.append(content);
      b.append(pic);
      for (const [cls, text] of [["num", name], ["cap", cap]]) {
        if (!text) continue;
        const sp = document.createElement("span");
        sp.className = cls;
        sp.textContent = text;
        b.append(sp);
      }
      if (name) b.setAttribute("aria-label", name);
      b.addEventListener("click", fn);
      wrap.append(b);
    }
    area.innerHTML = "";
    area.append(wrap);
  }

  // =====================================================================
  // Bubble pop
  // =====================================================================
  const BUBBLE_COLORS = [
    ["#ff4d6d"], ["#ff9f1c"], ["#ffd60a"], ["#4cd964"], ["#3b8bff"], ["#a259ff"], ["#ff7ac8"],
  ].map((c) => c[0]);
  const BUBBLE_PICS = ["🦄", "🦋", "⭐", "💖", "🌸", "🐠", "🐱", "🐰", "🍓", "🌈", "🧁", "👑", "🐶", "🦕", "🚗", "🚒", "🚂", "🚀", "🚓", "🚁", ""];
  const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  function bubbleMenu() {
    K.show();
    const colors = document.createElement("span");
    colors.className = "dots";
    ["#ff4d6d", "#ffd60a", "#3b8bff", "#a259ff"].forEach((c) => {
      const i = document.createElement("i");
      i.style.background = c;
      colors.append(i);
    });
    const who = K.currentPlayer().name;
    const lvl = (mode) => who + "'s level: " + (K.getLevel("bubbles-" + mode, 8) + 1) + " of 9";
    levelButtons([
      ["🫧", () => bubbleGame("free"), "Free play", "Pop any bubble. No timer, just for fun"],
      [colors, () => bubbleGame("color"), "Colors", "Pop the color shown at the top. " + lvl("color")],
      ["A B C", () => bubbleGame("letter"), "Letters", "Pop the letter shown at the top. " + lvl("letter")],
    ], ["Bubble pop: choose a game", "Colors and Letters are timed, and get faster as " + who + " gets better."]);
  }

  function bubbleStyle(el, color) {
    el.style.background =
      `radial-gradient(circle at 32% 28%, rgba(255,255,255,.95) 0 9%, rgba(255,255,255,0) 10%),` +
      `radial-gradient(circle at 50% 50%, ${color}66 0 45%, ${color}bb 75%, ${color} 100%)`;
    el.style.borderColor = color;
  }

  function bubbleGame(mode) {
    K.show();
    area.innerHTML = "";
    const field = document.createElement("div");
    field.className = "bubble-field";
    const top = document.createElement("div");
    top.className = "bubble-top";
    area.append(field, top);

    let target = null;
    let found = 0; // correct pops for the current target
    let rounds = 0;
    let popped = 0;
    let running = true;
    const bubbles = [];
    // her level for this kind of game: faster bubbles, more of them,
    // and fewer of the right one as she gets better
    const MAX_LEVEL = 8;
    const levelKey = "bubbles-" + mode;
    const level = mode === "free" ? 0 : K.getLevel(levelKey, MAX_LEVEL);
    const maxBubbles = 9 + Math.floor(level / 2);
    const rightChance = Math.max(0.3, 0.45 - level * 0.02);
    const speedK = () => (1 + level * 0.12) * (mode === "free" ? 1 + Math.min(popped / 60, 0.8) : Math.pow(1.08, rounds));
    if (mode !== "free") K.startTimer();

    function newTarget() {
      if (mode === "color") target = pick(BUBBLE_COLORS.filter((c) => c !== target));
      if (mode === "letter") target = pick(LETTERS.filter((c) => c !== target));
      found = 0;
      top.innerHTML = "";
      if (mode === "free") {
        top.textContent = "🫧 0";
        return;
      }
      const t = document.createElement("div");
      t.className = "bubble target";
      if (mode === "color") bubbleStyle(t, target);
      else { bubbleStyle(t, "#c77dff"); t.textContent = target; }
      const dots = document.createElement("div");
      dots.className = "progress";
      for (let i = 0; i < 5; i++) dots.append(document.createElement("i"));
      top.append(t, dots);
    }
    function markProgress() {
      top.querySelectorAll(".progress i").forEach((d, i) => d.classList.toggle("on", i < found));
    }

    function spawn() {
      if (!running || bubbles.length >= maxBubbles) return;
      const r = field.getBoundingClientRect();
      const size = 90 - level * 3 + Math.random() * 60;
      const el = document.createElement("button");
      el.className = "bubble";
      el.style.width = el.style.height = size + "px";
      let value;
      if (mode === "free") {
        bubbleStyle(el, pick(BUBBLE_COLORS));
        el.textContent = pick(BUBBLE_PICS);
        el.style.fontSize = size * 0.45 + "px";
      } else if (mode === "color") {
        value = Math.random() < rightChance ? target : pick(BUBBLE_COLORS);
        bubbleStyle(el, value);
      } else {
        value = Math.random() < rightChance ? target : pick(LETTERS);
        bubbleStyle(el, pick(BUBBLE_COLORS));
        el.textContent = value;
        el.style.fontSize = size * 0.45 + "px";
      }
      const b = {
        el, value, size,
        x: Math.random() * Math.max(10, r.width - size),
        y: r.height + 10,
        speed: (55 + Math.random() * 45) * speedK(), // pixels per second
        phase: Math.random() * 6,
      };
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(b); });
      bubbles.push(b);
      field.append(el);
    }

    function remove(b) {
      const i = bubbles.indexOf(b);
      if (i >= 0) bubbles.splice(i, 1);
    }

    function tap(b) {
      if (b.popping) return;
      const ok = mode === "free" || b.value === target;
      if (!ok) {
        b.el.classList.remove("nope");
        void b.el.offsetWidth;
        b.el.classList.add("nope");
        return;
      }
      b.popping = true;
      const r = b.el.getBoundingClientRect();
      K.burst(r.left + r.width / 2, r.top + r.height / 2, ["✨", "💧", "💜"], 6);
      K.chime([700 + Math.random() * 500], 0.05);
      b.el.classList.add("pop");
      setTimeout(() => { b.el.remove(); remove(b); }, 250);
      popped++;
      if (mode === "free") {
        top.textContent = "🫧 " + popped;
        if (popped % 20 === 0) K.chime([523, 659, 784, 1047], 0.1);
        return;
      }
      found++;
      markProgress();
      if (found >= 5) {
        rounds++;
        if (rounds >= 3) {
          running = false;
          const ms = K.stopTimer();
          const info = K.record(levelKey + "-" + (level + 1), (mode === "color" ? "🫧 🎨 " : "🫧 ABC ") + (level + 1), ms);
          const next = ms < 40000 ? Math.min(level + 1, MAX_LEVEL) : ms > 90000 ? Math.max(level - 1, 0) : level;
          K.setLevel(levelKey, next);
          info.levelUp = next > level;
          K.celebrate([
            ["🔁", "Play again", () => bubbleGame(mode)],
            ["🫧", "Choose a game", bubbleMenu],
          ], info);
        } else {
          K.chime([523, 659, 784, 1047], 0.1);
          setTimeout(newTarget, 400);
        }
      }
    }

    let last = performance.now();
    let raf = 0;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (const b of bubbles.slice()) {
        if (b.popping) continue;
        b.y -= b.speed * dt;
        b.phase += dt * 1.5;
        const x = b.x + Math.sin(b.phase) * 14;
        b.el.style.transform = `translate(${x}px, ${b.y}px)`;
        if (b.y < -b.size - 10) { b.el.remove(); remove(b); }
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    const spawner = setInterval(spawn, 750 - level * 35);
    K.stopTimers.push(() => { cancelAnimationFrame(raf); clearInterval(spawner); running = false; });
    newTarget();
    spawn();
  }

  // =====================================================================
  // Dress up & decorate
  // =====================================================================
  const OUT = "#6b4a7a"; // outline colour
  const RAINBOW = `<linearGradient id="rb" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ff5a7a"/><stop offset=".2" stop-color="#ffa53b"/><stop offset=".4" stop-color="#ffe14d"/>
    <stop offset=".6" stop-color="#5fd97a"/><stop offset=".8" stop-color="#5aa9ff"/><stop offset="1" stop-color="#b06bff"/></linearGradient>
    <linearGradient id="rbx" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ff5a7a"/><stop offset=".2" stop-color="#ffa53b"/><stop offset=".4" stop-color="#ffe14d"/>
    <stop offset=".6" stop-color="#5fd97a"/><stop offset=".8" stop-color="#5aa9ff"/><stop offset="1" stop-color="#b06bff"/></linearGradient>`;
  const paint = (c) => (c === "rainbow" ? "url(#rb)" : c);
  const swatchCss = (c) => (c === "rainbow"
    ? "linear-gradient(180deg,#ff5a7a,#ffa53b,#ffe14d,#5fd97a,#5aa9ff,#b06bff)" : c);
  function darker(hex, k) {
    if (hex === "rainbow") return "#9a5bd6";
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.max(0, Math.round(v * (k || 0.75)));
    return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }
  const emo = (e, x, y, size) =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" font-family='${K.EMOJI_FONT.replace(/"/g, "")}'>${e}</text>`;
  const flowerSvg = (x, y, r, col) => {
    let s = "";
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      s += `<circle cx="${x + r * Math.cos(a)}" cy="${y + r * Math.sin(a)}" r="${r * 0.7}" fill="${col}" stroke="${OUT}" stroke-width="1.5"/>`;
    }
    return s + `<circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="#ffe14d" stroke="${OUT}" stroke-width="1.5"/>`;
  };
  const starPts = (x, y, R, r) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r : R;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push((x + rad * Math.cos(a)).toFixed(1) + "," + (y + rad * Math.sin(a)).toFixed(1));
    }
    return pts.join(" ");
  };

  const CLOTH = ["#ff7ac8", "#ffb3d9", "#a259ff", "#d4b3ff", "#5aa9ff", "#7fe0c4", "#ffe14d", "#ff4d6d", "rainbow"];

  // ---------- princess ----------
  const PRINCESS = {
    id: "princess",
    icon: "👸",
    name: "Princess",
    cap: "Dress, hair, crown and wings",
    defaults: { dress: "gown", dressColor: "#a259ff", hair: "long", hairColor: "#6b3e26", head: "crown", wings: "none", hold: "wand", skin: "#ffe0c8" },
    categories: [
      { tab: "👗", key: "dress", thumbs: ["gown", "tutu", "mermaid", "petals"], colorKey: "dressColor", colors: CLOTH },
      { tab: "💇‍♀️", key: "hair", thumbs: ["long", "bun", "pigtails", "curly"], colorKey: "hairColor",
        colors: ["#6b3e26", "#2b2b2b", "#f2c94c", "#c0532b", "#ff8cc6", "#a259ff", "#5aa9ff", "rainbow"] },
      { tab: "👑", key: "head", thumbs: ["crown", "tiara", "flowers", "bow", "none"] },
      { tab: "🦋", key: "wings", thumbs: ["none", "fairy", "butterfly"] },
      { tab: "🪄", key: "hold", thumbs: ["wand", "flower", "balloon", "kitty", "none"] },
      { tab: "🙂", key: "skin", colors: ["#ffe0c8", "#f3c29b", "#d49a6a", "#8d5a3b"], colorOnly: true },
    ],
    render(s) {
      const dc = paint(s.dressColor), dd = darker(s.dressColor);
      const hc = paint(s.hairColor), hd = darker(s.hairColor, 0.7);
      const sk = s.skin, skd = darker(s.skin, 0.8);
      let g = "";
      // wings
      if (s.wings === "fairy") {
        g += `<g fill="rgba(190,235,255,.75)" stroke="#7fc8f0" stroke-width="3">
          <ellipse cx="135" cy="215" rx="62" ry="34" transform="rotate(-28 135 215)"/><ellipse cx="265" cy="215" rx="62" ry="34" transform="rotate(28 265 215)"/>
          <ellipse cx="148" cy="275" rx="44" ry="24" transform="rotate(25 148 275)"/><ellipse cx="252" cy="275" rx="44" ry="24" transform="rotate(-25 252 275)"/></g>`;
      } else if (s.wings === "butterfly") {
        g += `<g fill="${dc}" stroke="${OUT}" stroke-width="3" opacity=".9">
          <path d="M200,215 C150,120 60,130 75,205 C85,250 160,255 200,240 Z"/><path d="M200,215 C250,120 340,130 325,205 C315,250 240,255 200,240 Z"/>
          <path d="M200,245 C150,250 95,290 115,320 C140,350 185,300 200,262 Z"/><path d="M200,245 C250,250 305,290 285,320 C260,350 215,300 200,262 Z"/></g>
          <g fill="#fff" stroke="${OUT}" stroke-width="2"><circle cx="118" cy="195" r="14"/><circle cx="282" cy="195" r="14"/><circle cx="142" cy="300" r="9"/><circle cx="258" cy="300" r="9"/></g>`;
      }
      // hair (back)
      const hairBack = {
        long: `<path d="M142,112 C136,38 264,38 258,112 L276,280 C240,296 160,296 124,280 Z"/>`,
        bun: `<circle cx="200" cy="46" r="30"/><path d="M144,118 C138,50 262,50 256,118 L258,150 L142,150 Z"/>`,
        pigtails: `<circle cx="126" cy="150" r="32"/><circle cx="274" cy="150" r="32"/><path d="M144,118 C138,50 262,50 256,118 L258,140 L142,140 Z"/>`,
        curly: [-200, -170, -140, -110, -80, -50, -20, 10].map((d) => {
          const a = (d * Math.PI) / 180;
          return `<circle cx="${200 + 62 * Math.cos(a)}" cy="${112 + 62 * Math.sin(a)}" r="26"/>`;
        }).join("") + `<circle cx="140" cy="170" r="22"/><circle cx="260" cy="170" r="22"/>`,
      }[s.hair];
      g += `<g fill="${hc}" stroke="${hd}" stroke-width="3">${hairBack}</g>`;
      if (s.hair === "pigtails") g += `<g fill="#ff7ac8" stroke="${OUT}" stroke-width="2"><circle cx="150" cy="132" r="8"/><circle cx="250" cy="132" r="8"/></g>`;
      // legs and shoes
      if (s.dress !== "mermaid") {
        g += `<g fill="${sk}" stroke="${skd}" stroke-width="2"><rect x="181" y="370" width="16" height="92" rx="6"/><rect x="203" y="370" width="16" height="92" rx="6"/></g>
          <g fill="${dc}" stroke="${OUT}" stroke-width="3"><ellipse cx="186" cy="466" rx="17" ry="10"/><ellipse cx="214" cy="466" rx="17" ry="10"/></g>`;
      }
      // arms
      g += `<g fill="none" stroke="${sk}" stroke-width="18" stroke-linecap="round"><path d="M174,192 Q146,245 152,300"/><path d="M226,192 Q254,245 250,300"/></g>
        <g fill="${sk}" stroke="${skd}" stroke-width="2"><circle cx="152" cy="303" r="11"/><circle cx="250" cy="303" r="11"/></g>
        <rect x="190" y="150" width="20" height="32" fill="${sk}" stroke="${skd}" stroke-width="2"/>`;
      // dress
      const bodice = `<path d="M172,176 L228,176 L233,250 L167,250 Z"/>`;
      const dress = {
        gown: `<path d="M172,176 L228,176 L236,240 L306,455 Q200,482 94,455 L164,240 Z"/>`,
        tutu: bodice + `<path d="M148,246 L252,246 L294,330 Q272,346 250,333 Q225,352 200,336 Q175,352 150,333 Q128,346 106,330 Z"/>`,
        mermaid: bodice + `<path d="M168,248 L232,248 C243,320 232,380 212,425 L260,470 C230,474 212,460 200,446 C188,460 170,474 140,470 L188,425 C168,380 157,320 168,248 Z"/>`,
        petals: bodice + `<path d="M162,246 L238,246 L284,346 L251,330 L228,362 L200,336 L172,362 L149,330 L116,346 Z"/>`,
      }[s.dress];
      g += `<g fill="${dc}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round">${dress}</g>`;
      g += `<path d="M166,244 L234,244" stroke="${dd}" stroke-width="8" stroke-linecap="round"/>`;
      if (s.dress === "mermaid") {
        g += `<g fill="none" stroke="${dd}" stroke-width="3">${[290, 325, 360, 395].map((y) =>
          `<path d="M${185},${y} q8,10 15,0 q8,10 15,0"/>`).join("")}</g>`;
      }
      // head and face
      g += `<circle cx="200" cy="112" r="52" fill="${sk}" stroke="${skd}" stroke-width="3"/>
        <ellipse cx="182" cy="116" rx="6" ry="8" fill="#3a2a40"/><ellipse cx="218" cy="116" rx="6" ry="8" fill="#3a2a40"/>
        <circle cx="184" cy="113" r="2" fill="#fff"/><circle cx="220" cy="113" r="2" fill="#fff"/>
        <circle cx="168" cy="134" r="8" fill="#ff9ec4" opacity=".7"/><circle cx="232" cy="134" r="8" fill="#ff9ec4" opacity=".7"/>
        <path d="M188,136 Q200,148 212,136" fill="none" stroke="#c0446e" stroke-width="3.5" stroke-linecap="round"/>`;
      // hair (front)
      const fringe = s.hair === "curly"
        ? `<circle cx="170" cy="72" r="20"/><circle cx="200" cy="64" r="22"/><circle cx="230" cy="72" r="20"/>`
        : `<path d="M148,108 C150,60 250,60 252,108 C238,88 222,80 200,84 C178,80 162,88 148,108 Z"/>`;
      g += `<g fill="${hc}" stroke="${hd}" stroke-width="3">${fringe}</g>`;
      // on her head
      if (s.head === "crown") {
        g += `<polygon points="166,66 160,30 182,47 200,20 218,47 240,30 234,66" fill="#ffd34d" stroke="#c99a00" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="200" cy="52" r="6" fill="#ff4d6d"/><circle cx="178" cy="57" r="4" fill="#5aa9ff"/><circle cx="222" cy="57" r="4" fill="#5aa9ff"/>`;
      } else if (s.head === "tiara") {
        g += `<path d="M158,74 Q200,44 242,74" fill="none" stroke="#cfd6e6" stroke-width="7" stroke-linecap="round"/>
          <polygon points="200,34 210,48 200,62 190,48" fill="#c8a8ff" stroke="#8d70c9" stroke-width="2"/>
          <circle cx="174" cy="60" r="5" fill="#ff9ec4"/><circle cx="226" cy="60" r="5" fill="#ff9ec4"/>`;
      } else if (s.head === "flowers") {
        g += [[160, 78, "#ff7ac8"], [178, 62, "#d4b3ff"], [200, 56, "#ffb3d9"], [222, 62, "#d4b3ff"], [240, 78, "#ff7ac8"]]
          .map(([x, y, c]) => flowerSvg(x, y, 8, c)).join("");
      } else if (s.head === "bow") {
        g += `<g fill="#ff7ac8" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"><path d="M244,70 L214,50 L216,90 Z"/><path d="M244,70 L274,50 L272,90 Z"/><circle cx="244" cy="70" r="9"/></g>`;
      }
      // in her hand
      if (s.hold === "wand") {
        g += `<line x1="252" y1="300" x2="290" y2="232" stroke="#c9a0ff" stroke-width="6" stroke-linecap="round"/>
          <polygon points="${starPts(293, 224, 22, 10)}" fill="#ffd34d" stroke="#c99a00" stroke-width="3" stroke-linejoin="round"/>`;
      } else if (s.hold === "balloon") {
        g += `<path d="M252,300 Q275,260 288,210" fill="none" stroke="#888" stroke-width="2"/>` + emo("🎈", 292, 182, 56);
      } else if (s.hold === "flower") {
        g += emo("🌷", 262, 282, 46);
      } else if (s.hold === "kitty") {
        g += emo("🐱", 268, 290, 46);
      }
      return g;
    },
  };

  // ---------- cupcake ----------
  const SWEET = ["#ffb3d9", "#ff7ac8", "#d4b3ff", "#a259ff", "#7fd8ff", "#7fe0c4", "#fff3b0", "#ffffff", "#8b5a3c", "rainbow"];
  const CUPCAKE = {
    id: "cupcake",
    icon: "🧁",
    name: "Cupcake",
    cap: "Frosting, sprinkles and toppers",
    defaults: { wrapper: "#a259ff", frosting: "swirl", frostColor: "#ffb3d9", sprinkles: "rainbow", topper: "cherry", stickers: [] },
    categories: [
      { tab: "🧁", key: "wrapper", colors: ["#a259ff", "#ff7ac8", "#5aa9ff", "#7fe0c4", "#ffe14d", "#ff4d6d", "#ffffff", "rainbow"], colorOnly: true },
      { tab: "🍦", key: "frosting", thumbs: ["swirl", "cloud", "drip"], colorKey: "frostColor", colors: SWEET },
      { tab: "✨", key: "sprinkles", thumbs: ["rainbow", "stars", "hearts", "none"] },
      { tab: "🍒", key: "topper", thumbs: ["cherry", "strawberry", "candle", "horn", "star", "none"] },
      { tab: "🍭", place: ["🍓", "🫐", "🍒", "🍭", "🍬", "🍫", "🌸", "💖", "⭐", "🦋", "🌈", "🦄"] },
    ],
    render(s) {
      const fc = paint(s.frostColor), fd = darker(s.frostColor, 0.8);
      const wc = s.wrapper === "rainbow" ? "url(#rbx)" : s.wrapper;
      const TOP = { swirl: 158, cloud: 190, drip: 228 }[s.frosting];
      let g = `<ellipse cx="200" cy="458" rx="135" ry="16" fill="#fff" stroke="#e3c4f5" stroke-width="3"/>`;
      g += `<path d="M108,300 L140,452 L260,452 L292,300 Z" fill="${wc}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
        <g stroke="${darker(s.wrapper === "rainbow" ? "#b06bff" : s.wrapper, 0.8)}" stroke-width="4" opacity=".6">
        <line x1="140" y1="305" x2="160" y2="448"/><line x1="175" y1="305" x2="183" y2="448"/><line x1="225" y1="305" x2="217" y2="448"/><line x1="260" y1="305" x2="240" y2="448"/></g>`;
      const frost = {
        swirl: `<ellipse cx="200" cy="296" rx="108" ry="38"/><ellipse cx="200" cy="254" rx="84" ry="34"/><ellipse cx="200" cy="216" rx="58" ry="30"/><path d="M182,196 Q200,150 218,196 Z"/>`,
        cloud: `<path d="M94,310 C66,304 76,250 118,258 C112,214 164,198 186,222 C190,178 246,180 246,222 C266,198 314,216 292,258 C328,254 338,306 306,310 Z"/>`,
        drip: `<path d="M98,300 C98,214 302,214 302,300 L302,312 Q292,342 281,312 Q263,332 251,312 Q233,352 219,312 Q201,332 187,312 Q171,347 157,312 Q139,337 126,312 Q113,332 98,312 Z"/>`,
      }[s.frosting];
      g += `<g fill="${fc}" stroke="${fd === "#9a5bd6" ? OUT : fd}" stroke-width="3" stroke-linejoin="round">${frost}</g>`;
      // sprinkles in fixed spots (the same every time)
      if (s.sprinkles !== "none") {
        let seed = 7;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const cy = (TOP + 30 + 300) / 2, ry = (300 - TOP - 30) / 2;
        const cols = ["#ff4d6d", "#ffa53b", "#ffe14d", "#4cd964", "#3b8bff", "#a259ff", "#fff"];
        for (let i = 0, n = 0; i < 200 && n < 16; i++) {
          const x = 110 + rnd() * 180, y = TOP + 30 + rnd() * (270 - TOP);
          if (((x - 200) / 85) ** 2 + ((y - cy) / ry) ** 2 > 1) continue;
          n++;
          const c = cols[n % cols.length];
          if (s.sprinkles === "rainbow") g += `<rect x="${x - 7}" y="${y - 2.5}" width="14" height="5" rx="2.5" fill="${c}" transform="rotate(${rnd() * 180} ${x} ${y})"/>`;
          if (s.sprinkles === "stars") g += `<polygon points="${starPts(x, y, 8, 3.5)}" fill="${n % 2 ? "#ffd34d" : "#fff"}" stroke="#c99a00" stroke-width="1"/>`;
          if (s.sprinkles === "hearts") g += `<text x="${x}" y="${y}" font-size="16" fill="${n % 2 ? "#ff4d6d" : "#ff9ec4"}" text-anchor="middle" dominant-baseline="central">♥</text>`;
        }
      }
      // topper
      const t = TOP;
      if (s.topper === "cherry") {
        g += `<path d="M200,${t - 18} Q206,${t - 48} 228,${t - 58}" fill="none" stroke="#5a8a3a" stroke-width="4" stroke-linecap="round"/>
          <circle cx="200" cy="${t - 8}" r="18" fill="#e8304f" stroke="${OUT}" stroke-width="3"/><circle cx="194" cy="${t - 14}" r="5" fill="#fff" opacity=".7"/>`;
      } else if (s.topper === "strawberry") {
        g += emo("🍓", 200, t - 14, 50);
      } else if (s.topper === "candle") {
        g += `<rect x="191" y="${t - 66}" width="18" height="66" rx="4" fill="#9fd4ff" stroke="${OUT}" stroke-width="3"/>
          <path d="M193,${t - 54} L207,${t - 62} M193,${t - 36} L207,${t - 44} M193,${t - 18} L207,${t - 26}" stroke="#fff" stroke-width="4"/>
          <path d="M200,${t - 96} C188,${t - 80} 192,${t - 68} 200,${t - 68} C208,${t - 68} 212,${t - 80} 200,${t - 96} Z" fill="#ffb02e" stroke="#e0701a" stroke-width="2"/>`;
      } else if (s.topper === "horn") {
        g += `<polygon points="184,${t + 2} 200,${t - 82} 216,${t + 2}" fill="#ffd34d" stroke="#c99a00" stroke-width="3" stroke-linejoin="round"/>
          <path d="M188,${t - 16} L213,${t - 30} M193,${t - 44} L209,${t - 54}" stroke="#c99a00" stroke-width="3"/>`;
      } else if (s.topper === "star") {
        g += `<polygon points="${starPts(200, t - 22, 32, 14)}" fill="#ffd34d" stroke="#c99a00" stroke-width="3" stroke-linejoin="round"/>`;
      }
      return g;
    },
  };

  // ---------- unicorn ----------
  const UNICORN = {
    id: "unicorn",
    icon: "🦄",
    name: "Unicorn",
    cap: "Mane, horn and accessories",
    defaults: { body: "#ffffff", mane: "rainbow", horn: "#ffd34d", eyes: "open", extra: "flowers", stickers: [] },
    categories: [
      { tab: "🦄", key: "body", colors: ["#ffffff", "#ffd6ec", "#e6d4ff", "#d4f5ea", "#d6ecff", "#fff3c4", "#ffd8c2"], colorOnly: true },
      { tab: "💇‍♀️", key: "mane", colors: ["rainbow", "#ff7ac8", "#a259ff", "#5aa9ff", "#ffd34d", "#7fe0c4", "#ff4d6d"], colorOnly: true },
      { tab: "✨", key: "horn", colors: ["#ffd34d", "#d8dde8", "rainbow", "#ff9ec4", "#c8a8ff"], colorOnly: true },
      { tab: "👀", key: "eyes", thumbs: ["open", "happy", "wink"] },
      { tab: "🎀", key: "extra", thumbs: ["flowers", "bow", "crown", "glasses", "none"] },
      { tab: "💖", place: ["✨", "💖", "⭐", "🌟", "🌸", "🦋", "🌈", "☁️", "🍭", "🧁", "🎀", "💎"] },
    ],
    render(s) {
      const b = s.body, bd = darker(s.body, 0.78);
      const m = paint(s.mane), md = darker(s.mane === "rainbow" ? "#b06bff" : s.mane, 0.7);
      const h = paint(s.horn), hd = darker(s.horn === "rainbow" ? "#b06bff" : s.horn, 0.75);
      let g = "";
      // neck and mane behind
      g += `<path d="M140,380 C140,430 130,470 120,500 L290,500 C278,470 262,430 262,380 Z" fill="${b}" stroke="${bd}" stroke-width="3"/>`;
      g += `<g fill="${m}" stroke="${md}" stroke-width="3" stroke-linejoin="round">
        <path d="M118,200 C70,210 62,260 92,290 C58,320 70,370 110,382 C92,420 120,470 160,470 L170,330 Z"/>
        <path d="M282,200 C330,210 338,260 308,290 C342,320 330,370 290,382 C308,420 280,470 240,470 L230,330 Z"/></g>`;
      // ears
      g += `<g fill="${b}" stroke="${bd}" stroke-width="3" stroke-linejoin="round"><path d="M122,180 L104,80 L178,140 Z"/><path d="M278,180 L296,80 L222,140 Z"/></g>
        <g fill="#ffc2dc"><path d="M126,160 L116,104 L160,140 Z"/><path d="M274,160 L284,104 L240,140 Z"/></g>`;
      // head
      g += `<ellipse cx="200" cy="262" rx="118" ry="132" fill="${b}" stroke="${bd}" stroke-width="3"/>`;
      // horn
      g += `<polygon points="176,146 200,14 224,146" fill="${h}" stroke="${hd}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M181,120 L221,100 M187,84 L214,70 M193,50 L207,42" stroke="${hd}" stroke-width="3" stroke-linecap="round"/>`;
      // forelock
      g += `<path d="M138,168 C150,122 196,120 200,148 C206,118 256,124 262,168 C238,152 222,158 214,180 C206,160 194,160 186,180 C178,158 160,152 138,168 Z" fill="${m}" stroke="${md}" stroke-width="3" stroke-linejoin="round"/>`;
      // eyes
      const eye = (x, kind) => kind === "open"
        ? `<ellipse cx="${x}" cy="252" rx="15" ry="19" fill="#3a2a40"/><circle cx="${x + 5}" cy="245" r="5" fill="#fff"/>
           <path d="M${x - 15},240 L${x - 25},230 M${x - 8},235 L${x - 14},223" stroke="#3a2a40" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M${x - 18},252 Q${x},270 ${x + 18},252" fill="none" stroke="#3a2a40" stroke-width="5" stroke-linecap="round"/>
           <path d="M${x - 16},256 L${x - 26},264 M${x - 6},262 L${x - 10},274" stroke="#3a2a40" stroke-width="3" stroke-linecap="round"/>`;
      g += eye(150, s.eyes === "happy" ? "closed" : "open") + eye(250, s.eyes === "open" ? "open" : "closed");
      // cheeks, muzzle, smile
      g += `<circle cx="122" cy="300" r="16" fill="#ff9ec4" opacity=".6"/><circle cx="278" cy="300" r="16" fill="#ff9ec4" opacity=".6"/>
        <ellipse cx="200" cy="330" rx="78" ry="52" fill="#ffe4ef" stroke="${bd}" stroke-width="3"/>
        <ellipse cx="176" cy="320" rx="8" ry="6" fill="#d07a9a"/><ellipse cx="224" cy="320" rx="8" ry="6" fill="#d07a9a"/>
        <path d="M180,350 Q200,366 220,350" fill="none" stroke="#c0446e" stroke-width="4" stroke-linecap="round"/>`;
      // extras
      if (s.extra === "flowers") {
        g += [[128, 166, "#ff7ac8"], [154, 142, "#d4b3ff"], [246, 142, "#ffb3d9"], [272, 166, "#ff7ac8"]].map(([x, y, c]) => flowerSvg(x, y, 11, c)).join("");
      } else if (s.extra === "bow") {
        g += `<g fill="#ff7ac8" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"><path d="M270,170 L236,146 L240,196 Z"/><path d="M270,170 L304,146 L300,196 Z"/><circle cx="270" cy="170" r="11"/></g>`;
      } else if (s.extra === "crown") {
        g += `<polygon points="160,152 154,112 178,130 200,104 222,130 246,112 240,152" fill="#ffd34d" stroke="#c99a00" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="200" cy="138" r="7" fill="#ff4d6d"/>`;
      } else if (s.extra === "glasses") {
        g += `<g fill="rgba(255,182,222,.35)" stroke="#ff4fa3" stroke-width="6">
          <path d="M150,226 C120,220 118,286 150,282 C182,286 180,220 150,226 Z"/><path d="M250,226 C220,220 218,286 250,282 C282,286 280,220 250,226 Z"/></g>
          <path d="M172,246 Q200,232 228,246" fill="none" stroke="#ff4fa3" stroke-width="6"/>`;
      }
      return g;
    },
  };

  const DRESSUPS = [PRINCESS, CUPCAKE, UNICORN];

  function dressMenu() {
    K.show();
    levelButtons(DRESSUPS.map((d) => [d.icon, () => dressGame(d), d.name, d.cap]),
      ["Dress & decorate: choose one", "Pick colors, clothes and stickers. It's saved, so you can come back to it later."]);
    area.querySelectorAll(".big-choice").forEach((b) => b.classList.add("huge"));
  }

  function svgDoc(d, s, w, h) {
    let stickers = "";
    for (const st of s.stickers || []) stickers += emo(st.e, st.x, st.y, st.s);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="${w || 400}" height="${h || 500}"><defs>${RAINBOW}</defs>${d.render(s)}${stickers}</svg>`;
  }

  function dressGame(d) {
    K.show();
    area.innerHTML = "";
    const saved = JSON.parse(localStorage.getItem("dress-" + d.id) || "null");
    let s = Object.assign({}, d.defaults, saved || {});
    let tab = 0;
    let placing = null; // the sticker chosen for tapping onto the picture

    const wrap = document.createElement("div");
    wrap.className = "dress";
    const stage = document.createElement("div");
    stage.className = "dress-stage";
    const panel = document.createElement("div");
    panel.className = "dress-panel";
    const tabs = document.createElement("div");
    tabs.className = "dress-tabs";
    const opts = document.createElement("div");
    opts.className = "dress-opts";
    const actions = document.createElement("div");
    actions.className = "dress-actions";
    panel.append(tabs, opts, actions);
    wrap.append(stage, panel);
    area.append(wrap);

    let pngUrl = null;
    let pngTimer = null;
    function update() {
      stage.innerHTML = svgDoc(d, s, "100%", "100%");
      localStorage.setItem("dress-" + d.id, JSON.stringify(s));
      // keep a picture ready so saving to Photos can happen straight away
      clearTimeout(pngTimer);
      pngTimer = setTimeout(() => {
        const img = new Image();
        img.onload = () => {
          try {
            const c = document.createElement("canvas");
            c.width = 800; c.height = 1000;
            const x = c.getContext("2d");
            x.fillStyle = "#fff"; x.fillRect(0, 0, 800, 1000);
            x.drawImage(img, 0, 0, 800, 1000);
            pngUrl = c.toDataURL("image/png");
          } catch (e) { pngUrl = null; }
        };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgDoc(d, s, 800, 1000));
      }, 300);
    }

    function drawTabs() {
      tabs.innerHTML = "";
      d.categories.forEach((c, i) => {
        const b = document.createElement("button");
        b.className = "dress-tab" + (i === tab ? " on" : "");
        b.textContent = c.tab;
        b.addEventListener("click", () => { tab = i; placing = null; drawTabs(); drawOpts(); });
        tabs.append(b);
      });
    }

    function drawOpts() {
      opts.innerHTML = "";
      const c = d.categories[tab];
      stage.classList.toggle("placing", !!c.place);
      if (c.place) {
        for (const e of c.place) {
          const b = document.createElement("button");
          b.className = "opt emoji" + (placing === e ? " on" : "");
          b.textContent = e;
          b.addEventListener("click", () => { placing = e; drawOpts(); });
          opts.append(b);
        }
        const clear = document.createElement("button");
        clear.className = "opt emoji";
        clear.textContent = "🧽";
        clear.addEventListener("click", () => { s.stickers = []; update(); });
        opts.append(clear);
        if (!placing) placing = c.place[0], opts.firstChild.classList.add("on");
        return;
      }
      if (c.thumbs) {
        for (const v of c.thumbs) {
          const b = document.createElement("button");
          b.className = "opt thumb" + (s[c.key] === v ? " on" : "");
          const t = Object.assign({}, s, { [c.key]: v, stickers: [] });
          b.innerHTML = v === "none" ? "<span>🚫</span>" : svgDoc(d, t, "100%", "100%");
          b.addEventListener("click", () => { s[c.key] = v; update(); drawOpts(); });
          opts.append(b);
        }
      }
      if (c.colors) {
        const key = c.colorOnly ? c.key : c.colorKey;
        if (c.thumbs) opts.append(Object.assign(document.createElement("div"), { className: "opt-break" }));
        for (const col of c.colors) {
          const b = document.createElement("button");
          b.className = "opt swatch" + (s[key] === col ? " on" : "");
          b.style.background = swatchCss(col);
          b.addEventListener("click", () => {
            s[key] = col;
            update();
            drawOpts();
          });
          opts.append(b);
        }
      }
    }

    // tap the picture to place a sticker
    stage.addEventListener("pointerdown", (e) => {
      const c = d.categories[tab];
      if (!c.place || !placing) return;
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      const k = Math.min(r.width / 400, r.height / 500);
      const x = (e.clientX - r.left - (r.width - 400 * k) / 2) / k;
      const y = (e.clientY - r.top - (r.height - 500 * k) / 2) / k;
      if (x < 0 || y < 0 || x > 400 || y > 500) return;
      s.stickers = (s.stickers || []).concat({ e: placing, x: Math.round(x), y: Math.round(y), s: 46 });
      update();
      K.burst(e.clientX, e.clientY, ["✨", "💜"], 5);
      K.chime([900 + Math.random() * 300], 0.05);
    });

    // 🎲 surprise me, 📷 save
    const dice = document.createElement("button");
    dice.className = "btn";
    dice.textContent = "🎲";
    dice.setAttribute("aria-label", "Surprise me");
    dice.addEventListener("click", () => {
      for (const c of d.categories) {
        if (c.place) continue;
        if (c.thumbs) s[c.key] = pick(c.thumbs.filter((v) => v !== "none"));
        if (c.colors) s[c.colorOnly ? c.key : c.colorKey] = pick(c.colors);
      }
      update();
      drawOpts();
      const r = stage.getBoundingClientRect();
      K.burst(r.left + r.width / 2, r.top + r.height / 2, ["✨", "🌟", "💖"], 10);
      K.chime([659, 784, 988], 0.08);
    });
    const cam = document.createElement("button");
    cam.className = "btn";
    cam.textContent = "📷";
    cam.setAttribute("aria-label", "Save picture");
    cam.addEventListener("click", () => {
      if (!pngUrl) return;
      const bin = atob(pngUrl.split(",")[1]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      let file = null;
      try { file = new File([bytes], "rhyans-" + d.id + ".png", { type: "image/png" }); } catch (e) { /* older Safari */ }
      const fallback = () => {
        document.getElementById("saveImg").src = pngUrl;
        document.getElementById("saveSheet").classList.remove("hidden");
      };
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch((err) => { if (!err || err.name !== "AbortError") fallback(); });
      } else fallback();
    });
    actions.append(dice, cam);

    drawTabs();
    drawOpts();
    update();
  }

  // =====================================================================
  // Progress: best times and recent times for each game and level
  // =====================================================================
  let progressWho = ""; // "" = everyone
  function progressView() {
    K.show();
    area.innerHTML = "";
    const stats = K.loadStats();
    const order = (k) => (k.startsWith("memory") ? 0 : k.startsWith("maze") ? 1 : 2);
    const mine = (runs) => (progressWho ? runs.filter((r) => r.who === progressWho) : runs);
    const keys = Object.keys(stats).filter((k) => stats[k].runs && mine(stats[k].runs).length)
      .sort((a, b) => order(a) - order(b) || a.localeCompare(b, undefined, { numeric: true }));
    const box = document.createElement("div");
    box.className = "progress-view";
    // whose times to show
    const filter = document.createElement("div");
    filter.className = "pv-filter";
    const names = [["", "👨‍👩‍👧 All"]].concat(K.players().map((p) => [p.name, p.emoji + " " + p.name]));
    for (const [who, text] of names) {
      const f = document.createElement("button");
      f.className = "player" + (who === progressWho ? " on" : "");
      f.textContent = text;
      f.addEventListener("click", () => { progressWho = who; progressView(); });
      filter.append(f);
    }
    box.append(filter);
    if (!keys.length) {
      const e = document.createElement("div");
      e.className = "pv-empty";
      e.textContent = "⏱️ 🃏 🌀 🫧";
      box.append(e);
      area.append(box);
      return;
    }
    const head = document.createElement("div");
    head.className = "pv-row pv-head";
    head.innerHTML = "<span></span><span>🏆 best</span><span>plays</span><span>last times (shorter bar = faster)</span>";
    box.append(head);
    for (const k of keys) {
      const label = stats[k].label;
      const runs = mine(stats[k].runs);
      const bestRun = runs.reduce((x, y) => (y.ms < x.ms ? y : x));
      const recent = runs.slice(-12);
      const top = Math.max(...recent.map((r) => r.ms));
      const row = document.createElement("div");
      row.className = "pv-row";
      const name = document.createElement("span");
      name.className = "pv-name";
      name.textContent = label;
      const best = document.createElement("span");
      best.className = "pv-best";
      best.textContent = K.fmt(bestRun.ms);
      if (bestRun.who) {
        const who = document.createElement("small");
        who.textContent = K.emojiFor(bestRun.who) + " " + bestRun.who;
        best.append(who);
      }
      const n = document.createElement("span");
      n.className = "pv-n";
      n.textContent = runs.length;
      const bars = document.createElement("span");
      bars.className = "pv-bars";
      for (const r of recent) {
        const col = document.createElement("span");
        col.className = "pv-col";
        const bar = document.createElement("i");
        bar.style.height = Math.max(8, (r.ms / top) * 100) + "%";
        if (r === bestRun) bar.className = "best";
        const who = document.createElement("em");
        who.textContent = r.who && !progressWho ? K.emojiFor(r.who) : "";
        col.title = K.fmt(r.ms) + (r.who ? " · " + r.who : "") + " · " + new Date(r.d).toLocaleDateString();
        col.append(bar, who);
        bars.append(col);
      }
      const last = document.createElement("b");
      last.textContent = K.fmt(recent[recent.length - 1].ms);
      bars.append(last);
      row.append(name, best, n, bars);
      box.append(row);
    }
    area.append(box);
  }

  // ---------- home screen tiles ----------
  window.GAMES.push(
    {
      id: "game-bubbles",
      label: "🫧 Bubble pop",
      open: bubbleMenu,
      thumb(ctx, w, h) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#e9f6ff");
        g.addColorStop(1, "#f3e6ff");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        [[90, 200, 52, "#ff7ac8", "🦄"], [200, 120, 64, "#a259ff", "⭐"], [310, 190, 48, "#3b8bff", "🐠"], [250, 250, 30, "#ffd60a", ""], [140, 80, 26, "#4cd964", ""]]
          .forEach(([x, y, r, c, e]) => {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = c + "33";
            ctx.fill();
            ctx.lineWidth = 4;
            ctx.strokeStyle = c + "aa";
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.16, 0, Math.PI * 2);
            ctx.fillStyle = "#fff";
            ctx.fill();
            if (e) {
              ctx.font = `${Math.floor(r * 0.9)}px ${K.EMOJI_FONT}`;
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(e, x, y + 3);
            }
          });
      },
    },
    {
      id: "game-dressup",
      label: "👗 Dress & decorate",
      open: dressMenu,
      thumb(ctx, w, h) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, (w - h * 0.8) / 2, 0, h * 0.8, h);
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgDoc(PRINCESS, Object.assign({}, PRINCESS.defaults, { wings: "fairy" }), 400, 500));
      },
    },
    {
      id: "game-progress",
      label: "📈 Progress",
      open: progressView,
      thumb(ctx, w, h) {
        const hs = [0.85, 0.7, 0.75, 0.55, 0.5, 0.38, 0.3];
        const bw = w / (hs.length * 1.6), base = h * 0.82;
        hs.forEach((v, i) => {
          const x = (w - hs.length * bw * 1.6) / 2 + i * bw * 1.6 + bw * 0.3;
          ctx.fillStyle = `hsl(${280 - i * 30}, 85%, 68%)`;
          ctx.beginPath();
          const bh = v * h * 0.62;
          if (ctx.roundRect) ctx.roundRect(x, base - bh, bw, bh, 10); else ctx.rect(x, base - bh, bw, bh);
          ctx.fill();
        });
        ctx.font = `${Math.floor(h * 0.22)}px ${K.EMOJI_FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🏆", w * 0.82, h * 0.2);
      },
    }
  );
})();
