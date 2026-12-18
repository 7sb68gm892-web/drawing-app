(function () {
  "use strict";

  // Pictures are always 1600 x 1200 (4:3, the shape of an iPad screen),
  // whatever the size of the screen or which way the iPad is turned.
  const W = 1600;
  const H = 1200;
  const MAX_UNDO = 10;

  // two columns; lots of purples because purple is Rhyan's favourite
  const COLORS = [
    "#ff3b5c", "#ff9f1c",
    "#ffe14d", "#ffc300",
    "#4cd964", "#2ed3b7",
    "#7fd8ff", "#3b8bff",
    "#ff4fa3", "#ffb3d9",
    "#e040fb", "#f3a6ff", // magenta, orchid
    "#a259ff", "#d4b3ff", // purple, lavender
    "#7b2ff7", "#b98cff", // violet, light violet
    "#4b1c80", "#c77dff", // grape, amethyst
    "#ffd1b3", "#a0522d",
    "#ffffff", "#222222",
  ];

  const STICKERS = [
    "🦄", "🦋", "🌈", "👑", "👸", "🧚‍♀️", "🧜‍♀️", "🪄", "🏰", "💖",
    "💕", "💗", "💜", "⭐", "🌟", "✨", "💫", "🌙", "☀️", "☁️",
    "🌸", "🌺", "🌷", "🌻", "🌼", "🍄", "🎀", "💎", "🎈", "🫧",
    "🐱", "🐶", "🐰", "🐻", "🐼", "🐨", "🦊", "🐷", "🐸", "🐥",
    "🐞", "🐝", "🐢", "🐠", "🐬", "🦩", "🦜", "🍓", "🧁", "🍭",
    "🚗", "🚕", "🚙", "🏎️", "🚓", "🚑", "🚒", "🚌", "🚜", "🚚",
    "🚂", "🚃", "🚝", "🚀", "✈️", "🚁", "⛵", "🚦", "🔥", "🦕",
  ];

  // brush widths in picture pixels: [small, medium, big]
  const WIDTHS = {
    pen: [8, 20, 44],
    rainbow: [10, 24, 50],
    glitter: [24, 46, 84],
    eraser: [24, 56, 110],
  };
  const STICKER_SIZES = [110, 190, 300];

  const state = {
    page: null, // null = blank page, otherwise a coloring page
    pageId: "blank",
    tool: "pen",
    color: "#a259ff",
    step: 0, // which step of a "how to draw" lesson
    size: 1,
    sticker: "🦄",
  };

  // ---------- elements ----------
  const $ = (id) => document.getElementById(id);
  const menu = $("menu");
  const studio = $("studio");
  const stage = $("stage");
  const stageWrap = $("stageWrap");
  const drawCanvas = $("drawCanvas");
  const lineCanvas = $("lineCanvas");
  drawCanvas.width = lineCanvas.width = W;
  drawCanvas.height = lineCanvas.height = H;
  const dctx = drawCanvas.getContext("2d", { willReadFrequently: true });
  const lctx = lineCanvas.getContext("2d", { willReadFrequently: true });
  let lineData = null; // outline pixels of the current coloring page

  // ---------- saving drawings on the iPad (IndexedDB) ----------
  const store = (function () {
    let dbPromise = null;
    function db() {
      if (!dbPromise) {
        dbPromise = new Promise((resolve, reject) => {
          const req = indexedDB.open("sparkle-studio", 1);
          req.onupgradeneeded = () => req.result.createObjectStore("art");
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
      }
      return dbPromise;
    }
    function run(mode, fn) {
      return db().then((d) => new Promise((resolve, reject) => {
        const tx = d.transaction("art", mode);
        const req = fn(tx.objectStore("art"));
        tx.oncomplete = () => resolve(req && req.result);
        tx.onerror = () => reject(tx.error);
      })).catch(() => null);
    }
    return {
      get: (key) => run("readonly", (s) => s.get(key)),
      put: (key, blob) => run("readwrite", (s) => s.put(blob, key)),
      del: (key) => run("readwrite", (s) => s.delete(key)),
      keys: () => run("readonly", (s) => s.getAllKeys()).then((k) => k || []),
    };
  })();

  function blobToImage(blob) {
    return new Promise((resolve) => {
      if (!blob) return resolve(null);
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  let saveTimer = null;
  // when each picture was last changed (for the gallery)
  function touched(id) {
    try {
      const t = JSON.parse(localStorage.getItem("art-times") || "{}");
      t[id] = Date.now();
      localStorage.setItem("art-times", JSON.stringify(t));
    } catch (e) { /* ignore */ }
  }
  function saveSoon(delay) {
    clearTimeout(saveTimer);
    const id = state.pageId;
    touched(id);
    saveTimer = setTimeout(() => {
      drawCanvas.toBlob((blob) => blob && store.put(id, blob), "image/png");
    }, delay == null ? 700 : delay);
  }
  function saveNow() {
    clearTimeout(saveTimer);
    const id = state.pageId;
    return new Promise((resolve) => {
      drawCanvas.toBlob((blob) => {
        if (!blob) return resolve();
        store.put(id, blob).then(resolve);
      }, "image/png");
    });
  }

  // ---------- home screen ----------
  // ✏️ tracing pages a grown-up typed in: [{ id, text }]
  const customTraces = () => {
    try { return JSON.parse(localStorage.getItem("custom-traces")) || []; } catch (e) { return []; }
  };
  const customPages = () => customTraces().map((c) => window.makeTracePage(c.text, c.id)).filter(Boolean);
  // 🖍️ coloring pages a grown-up drew: [{ id, name }], lines kept in the store as "lines-<id>"
  const ownList = () => {
    try { return JSON.parse(localStorage.getItem("own-pages")) || []; } catch (e) { return []; }
  };
  const ownCache = new Map(); // id -> page
  function ownPage(o) {
    let pg = ownCache.get(o.id);
    if (!pg || pg.version !== o.v) {
      pg = { id: o.id, label: o.name || "🖍️", own: true, version: o.v, img: null };
      pg.ready = store.get("lines-" + o.id).then(blobToImage).then((img) => { pg.img = img; });
      pg.draw = (p) => p.image(pg.img);
      ownCache.set(o.id, pg);
    }
    return pg;
  }
  const ownPages = () => ownList().map(ownPage);
  ownPages(); // start loading them now
  const ALL_PAGES = () => window.COLORING_PAGES.concat(ownPages(), window.TRACE_PAGES, customPages(), window.LESSON_PAGES);

  // The home screen shows one big tile per kind of thing (Color, How to draw,
  // Trace, Games). Tapping one shows everything inside it, with a ⬅️ back.
  const item = (pg) => ({ id: pg.id, label: pg.label, page: pg });
  // names under the coloring pages and lessons, so grown-ups know what each one is
  const NAMES = {
    butterfly: "Butterfly", unicorn: "Unicorn", rainbow: "Rainbow", castle: "Castle", crown: "Crown", kitty: "Kitty",
    dog: "Puppy", ocean: "Under the sea", mermaid: "Mermaid", fairy: "Fairy", fairyhouse: "Fairy house",
    seafriends: "Sea friends", car: "Car", train: "Train", firetruck: "Fire truck",
    xmastree: "Christmas tree", snowman: "Snowman", santa: "Santa", reindeer: "Reindeer", gingerbread: "Gingerbread house",
    "draw-flower": "Flower", "draw-kitty": "Kitty", "draw-house": "House", "draw-fish": "Fish", "draw-bunny": "Bunny",
    "draw-ladybug": "Ladybug", "draw-butterfly": "Butterfly", "draw-unicorn": "Unicorn", "draw-dog": "Puppy",
    "draw-dinosaur": "Dinosaur", "draw-star": "Star", "draw-crown": "Crown", "draw-cupcake": "Cupcake", "draw-owl": "Owl",
    "draw-rainbow": "Rainbow", "draw-icecream": "Ice cream", "draw-car": "Car", "draw-train": "Train", "draw-firetruck": "Fire truck",
  };
  const named = (pg) => ({ id: pg.id, label: NAMES[pg.id] ? pg.label + " " + NAMES[pg.id] : pg.label, page: pg });
  // what each tracing tile says (the names pages already say who they are)
  const TRACE_LABELS = {
    "trace-lines": "〰️ Lines", "trace-shapes": "⭐ Shapes", "trace-shapes2": "🌙 More shapes", "trace-shapetrain": "🚂 Shape train",
    "trace-bigsmall": "🐘 Big & small", "trace-bigshapes": "💗 Big shapes", "trace-shapepictures": "🏠 Shape pictures",
    "trace-abc1": "Capital letters A to I", "trace-abc2": "Capital letters J to R", "trace-abc3": "Capital letters S to Z",
    "trace-lower1": "Small letters a to i", "trace-lower2": "Small letters j to r", "trace-lower3": "Small letters s to z",
    "trace-words1": "Words: cat dog sun", "trace-words2": "Words: Mom Dad love",
    "trace-123": "Numbers 1 to 5", "trace-6789": "Numbers 6 to 10",
    "trace-butterfly": "🦋 Butterfly", "trace-kitty": "🐱 Kitty", "trace-rainbow": "🌈 Rainbow", "trace-unicorn": "🦄 Unicorn",
    "trace-castle": "🏰 Castle", "trace-crown": "👑 Crown", "trace-ocean": "🐠 Under the sea", "trace-mermaid": "🧜‍♀️ Mermaid",
    "trace-fairy": "🧚‍♀️ Fairy", "trace-car": "🚗 Car", "trace-train": "🚂 Train", "trace-firetruck": "🚒 Fire truck",
  };
  const traceGroup = (test) => window.TRACE_PAGES.filter((pg) => test(pg.id.replace("trace-", "")))
    .map((pg) => ({ id: pg.id, label: TRACE_LABELS[pg.id] || pg.label, page: pg }));
  const isName = (id) => id.startsWith("name");
  const isShape = (id) => /^(lines|shapes|shapetrain|bigsmall|bigshapes|shapepictures)/.test(id);
  const isLetter = (id) => /^(abc|lower|words|123|6789)/.test(id);
  const CATEGORIES = [
    { id: "color", label: "🎨 Color", cover: () => ({ page: window.COLORING_PAGES.find((p) => p.id === "unicorn") }),
      intro: ["Pick a picture to color", "🪣 The paint bucket fills a whole space in one tap. 📄 Blank page is for drawing anything. Coloring is saved automatically."],
      groups: () => [
        ["🎄 Christmas", window.COLORING_PAGES.filter((pg) => pg.xmas).map(named)],
        ["🖍️ All pictures", [{ id: "blank", label: "📄 Blank page", page: null }].concat(window.COLORING_PAGES.filter((pg) => !pg.xmas).map(named))],
        ["✏️ Drawn by a grown-up", [{ id: "own-make", label: "➕ Grown-up draws", page: null, ownMake: true }].concat(ownPages().map(item))],
      ] },
    { id: "lessons", label: "🖍️ How to draw", cover: () => ({ page: window.LESSON_PAGES.find((p) => p.id === "draw-flower") }),
      intro: ["Pick something to learn to draw", "Each lesson goes one part at a time: trace the big purple dots, starting at the green dot. The next part appears by itself. At 🎉 there are no dots, so she draws it on her own."],
      groups: () => [["", window.LESSON_PAGES.map(named)]] },
    { id: "trace", label: "✏️ Trace", cover: () => ({ page: window.TRACE_PAGES.find((p) => p.id === "trace-name") }),
      intro: ["Pick something to trace", "Start at the green dot and follow the dots. 🔊 on the page reads it out loud. ➕ Type your own turns any letters, numbers or words into a tracing page."],
      groups: () => [
        ["✏️ Make your own", [{ id: "trace-make", label: "➕ Type your own", page: window.makeTracePage("Abc\n123"), make: true }].concat(customPages().map(item))],
        ["✏️ Names", traceGroup(isName)],
        ["🔤 Letters & numbers", traceGroup(isLetter)],
        ["🔷 Lines & shapes", traceGroup(isShape)],
        ["🖼️ Pictures", traceGroup((id) => !isName(id) && !isShape(id) && !isLetter(id))],
      ] },
    { id: "games", label: "🎮 Games", cover: () => ({ game: window.GAMES[0] }), players: true,
      groups: () => [["", window.GAMES.map((g) => ({ id: g.id, label: g.label, game: g }))]] },
    { id: "learn", label: "🧠 Learn", cover: () => ({ game: window.LEARN[0] }), players: true,
      groups: () => [["", window.LEARN.concat(window.GAMES.filter((g) => g.id === "game-progress"))
        .map((g) => ({ id: g.id, label: g.label, game: g }))]] },
    { id: "art", label: "🖼️ My art", cover: () => ({ game: { thumb: (ctx, w, h) => window.ART_KIT.coverThumb(ctx, w, h) } }),
      build: (tiles) => window.ART_KIT.buildGallery(tiles, makeTile) },
  ];
  let menuCat = null; // which category is open (null = the big tiles)

  function makeTile(entry, onClick, extraClass) {
    const btn = document.createElement("button");
    btn.className = "tile" + (entry.page || entry.game ? "" : " blank") + (extraClass || "");
    const c = document.createElement("canvas");
    c.width = 400;
    c.height = 300;
    const label = document.createElement("span");
    label.className = "label";
    label.textContent = entry.label;
    btn.append(c, label);
    btn.addEventListener("click", onClick);
    drawThumb(c, entry);
    return btn;
  }

  function buildMenu() {
    const tiles = $("tiles");
    tiles.innerHTML = "";
    const cat = CATEGORIES.find((c) => c.id === menuCat);
    menu.classList.toggle("in-cat", !!cat);
    if (!cat) {
      for (const c of CATEGORIES) {
        const cover = Object.assign({ id: "cover-" + c.id, label: c.label }, c.cover());
        tiles.append(makeTile(cover, () => openCategory(c.id), " cat"));
      }
      return;
    }
    const bar = document.createElement("div");
    bar.className = "cat-bar";
    const back = document.createElement("button");
    back.className = "btn";
    back.textContent = "⬅️";
    back.setAttribute("aria-label", "Back");
    back.addEventListener("click", () => (history.state && history.state.cat ? history.back() : openCategory(null)));
    const h = document.createElement("h2");
    h.textContent = cat.label;
    bar.append(back, h);
    tiles.append(bar);
    if (cat.intro) {
      const head = document.createElement("div");
      head.className = "lp-head cat-intro";
      const b = document.createElement("b");
      b.textContent = cat.intro[0];
      const t = document.createElement("span");
      t.textContent = cat.intro[1];
      head.append(b, t);
      tiles.append(head);
    }
    if (cat.players) tiles.append(window.GAME_KIT.playerPicker(buildMenu));
    if (cat.build) { cat.build(tiles); return; }
    for (const [heading, entries] of cat.groups()) {
      if (heading) {
        const sh = document.createElement("h3");
        sh.className = "section";
        sh.textContent = heading;
        tiles.append(sh);
      }
      for (const entry of entries) {
        const open = entry.make ? () => makeTraceSheet() : entry.ownMake ? () => ownPagesSheet() : entry.game ? () => entry.game.open() : () => openPage(entry.id);
        tiles.append(makeTile(entry, open, entry.make || entry.ownMake ? " make" : ""));
      }
    }
  }

  // a grown-up screen: type letters, numbers or words, get a tracing page
  function makeTraceSheet() {
    const sheet = document.createElement("div");
    sheet.className = "overlay";
    const box = document.createElement("div");
    box.className = "sheet players-sheet make-sheet";
    sheet.append(box);
    const close = () => { sheet.remove(); buildMenu(); };
    function draw() {
      box.innerHTML = "";
      const h = document.createElement("h3");
      h.textContent = "✏️ Make a tracing page";
      const input = document.createElement("textarea");
      input.rows = 3;
      input.placeholder = "Type a letter, number or word\n(up to 3 lines)";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.setAttribute("autocapitalize", "off");
      const note = document.createElement("p");
      note.className = "mk-note";
      note.textContent = "Letters and numbers only · 14 per line";
      const preview = document.createElement("canvas");
      preview.width = 400;
      preview.height = 300;
      preview.className = "mk-preview";
      const pctx = preview.getContext("2d");
      const show = () => {
        // keep only what can be traced, and at most 3 lines
        const lines = input.value.replace(/[^A-Za-z0-9 \n]/g, "").split("\n").slice(0, 3).map((l) => l.slice(0, 14));
        const clean = lines.join("\n");
        if (clean !== input.value) input.value = clean;
        pctx.fillStyle = "#fff";
        pctx.fillRect(0, 0, 400, 300);
        const pg = window.makeTracePage(clean, "preview");
        if (pg) window.renderPage(pctx, pg, 400, 300);
        make.disabled = !pg;
      };
      input.addEventListener("input", show);
      const row = document.createElement("div");
      row.className = "mk-buttons";
      const make = document.createElement("button");
      make.className = "btn";
      make.textContent = "✅";
      make.setAttribute("aria-label", "Make the page");
      make.addEventListener("click", () => {
        const pg = window.makeTracePage(input.value);
        if (!pg) return;
        localStorage.setItem("custom-traces", JSON.stringify([{ id: pg.id, text: pg.text }].concat(customTraces())));
        sheet.remove();
        buildMenu();
        openPage(pg.id);
      });
      const cancel = document.createElement("button");
      cancel.className = "btn";
      cancel.textContent = "❌";
      cancel.setAttribute("aria-label", "Close");
      cancel.addEventListener("click", close);
      row.append(cancel, make);
      box.append(h, input, note, preview, row);
      // pages made before, with 🗑️
      const saved = customTraces();
      if (saved.length) {
        const list = document.createElement("div");
        list.className = "ps-list";
        for (const c of saved) {
          const r = document.createElement("div");
          r.className = "ps-row";
          const n = document.createElement("span");
          n.textContent = c.text.replace(/\n/g, " · ");
          const del = document.createElement("button");
          del.className = "btn";
          del.textContent = "🗑️";
          del.setAttribute("aria-label", "Delete " + c.text);
          del.addEventListener("click", () => {
            if (!confirm("Delete the page \"" + c.text.replace(/\n/g, " ") + "\"?")) return;
            localStorage.setItem("custom-traces", JSON.stringify(customTraces().filter((x) => x.id !== c.id)));
            store.del(c.id);
            draw();
          });
          r.append(n, del);
          list.append(r);
        }
        box.append(list);
      }
      show();
      setTimeout(() => input.focus(), 50);
    }
    draw();
    document.body.append(sheet);
  }

  function drawOwnMakeThumb(ctx, w, h) {
    ctx.save();
    ctx.strokeStyle = "#2b2b2b";
    ctx.lineWidth = h * 0.025;
    ctx.lineCap = "round";
    ctx.beginPath(); // a little house drawn by hand
    ctx.moveTo(w * 0.3, h * 0.8); ctx.lineTo(w * 0.3, h * 0.45); ctx.lineTo(w * 0.5, h * 0.22);
    ctx.lineTo(w * 0.7, h * 0.45); ctx.lineTo(w * 0.7, h * 0.8); ctx.closePath();
    ctx.stroke();
    ctx.font = `${Math.floor(h * 0.28)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.fillText("✏️", w * 0.66, h * 0.32);
    ctx.restore();
  }

  // the list of a grown-up's pages, with a button to draw a new one
  function ownPagesSheet() {
    if (!ownList().length) { ownEditor(null); return; }
    const sheet = document.createElement("div");
    sheet.className = "overlay";
    const box = document.createElement("div");
    box.className = "sheet players-sheet make-sheet";
    sheet.append(box);
    function draw() {
      box.innerHTML = "";
      const h = document.createElement("h3");
      h.textContent = "🖍️ Your coloring pages";
      const add = document.createElement("button");
      add.className = "own-new";
      add.textContent = "✏️ Draw a new page";
      add.addEventListener("click", () => { sheet.remove(); ownEditor(null); });
      const list = document.createElement("div");
      list.className = "ps-list";
      for (const o of ownList()) {
        const r = document.createElement("div");
        r.className = "ps-row";
        const c = document.createElement("canvas");
        c.width = 120; c.height = 90; c.className = "own-mini";
        const pg = ownPage(o);
        pg.ready.then(() => { const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 120, 90); window.renderPage(x, pg, 120, 90); });
        const n = document.createElement("span");
        n.textContent = o.name || "🖍️";
        const edit = document.createElement("button");
        edit.className = "btn";
        edit.textContent = "✏️";
        edit.setAttribute("aria-label", "Change " + (o.name || "page"));
        edit.addEventListener("click", () => { sheet.remove(); ownEditor(o); });
        const del = document.createElement("button");
        del.className = "btn";
        del.textContent = "🗑️";
        del.setAttribute("aria-label", "Delete " + (o.name || "page"));
        del.addEventListener("click", () => {
          if (!confirm("Delete this coloring page? Coloring done on it is deleted too.")) return;
          localStorage.setItem("own-pages", JSON.stringify(ownList().filter((x) => x.id !== o.id)));
          store.del("lines-" + o.id);
          store.del(o.id);
          ownCache.delete(o.id);
          if (!ownList().length) { sheet.remove(); buildMenu(); return; }
          draw();
        });
        r.append(c, n, edit, del);
        list.append(r);
      }
      const close = document.createElement("button");
      close.className = "btn close";
      close.textContent = "✅";
      close.setAttribute("aria-label", "Done");
      close.addEventListener("click", () => { sheet.remove(); buildMenu(); });
      box.append(h, add, list, close);
    }
    draw();
    document.body.append(sheet);
  }

  // a grown-up draws outlines; they become a coloring page (o = the page to change, or null)
  function ownEditor(o) {
    const ed = document.createElement("div");
    ed.className = "own-editor";
    const bar = document.createElement("div");
    bar.className = "own-bar";
    const mk = (text, label, cls) => {
      const b = document.createElement("button");
      b.className = "btn" + (cls ? " " + cls : "");
      b.textContent = text;
      b.setAttribute("aria-label", label);
      return b;
    };
    const cancel = mk("❌", "Close without saving");
    const name = document.createElement("input");
    name.type = "text";
    name.maxLength = 16;
    name.placeholder = "Name (you can skip this)";
    name.value = o ? o.name || "" : "";
    name.autocomplete = "off";
    const save = mk("✅", "Save the page");
    bar.append(cancel, name, save);
    const tools = document.createElement("div");
    tools.className = "own-tools";
    const thin = mk("✏️", "Thin pen", "on");
    const thick = mk("🖊️", "Thick pen");
    const rub = mk("🧽", "Eraser");
    const undo = mk("↩️", "Undo");
    const clear = mk("🗑️", "Start again");
    const photo = mk("📷", "Trace over a photo");
    const file = document.createElement("input");
    file.type = "file";
    file.accept = "image/*";
    file.hidden = true;
    tools.append(thin, thick, rub, undo, clear, photo, file);
    const stage = document.createElement("div");
    stage.className = "own-stage";
    const under = document.createElement("canvas"); // a photo to trace over (not saved)
    const cv = document.createElement("canvas");
    under.width = cv.width = W;
    under.height = cv.height = H;
    under.className = "own-under";
    cv.className = "own-canvas";
    stage.append(under, cv);
    const tip = document.createElement("p");
    tip.className = "own-tip";
    tip.textContent = "Draw the outlines. Close up each shape so the paint bucket stays inside.";
    const main = document.createElement("div");
    main.className = "own-main";
    main.append(stage, tip);
    ed.append(bar, tools, main);
    document.body.append(ed);
    const x = cv.getContext("2d");
    x.lineCap = x.lineJoin = "round";
    const k = W / 800; // pen sizes are on the 800 x 600 page, like the built-in pages
    let width = 7 * k, erasing = false;
    const undos = [];
    let dirty = false;
    if (o) ownPage(o).ready.then(() => { const img = ownPage(o).img; if (img) x.drawImage(img, 0, 0, W, H); });

    const pick = (b, w, er) => {
      [thin, thick, rub].forEach((t) => t.classList.toggle("on", t === b));
      width = w * k;
      erasing = er;
    };
    thin.addEventListener("click", () => pick(thin, 7, false));
    thick.addEventListener("click", () => pick(thick, 14, false));
    rub.addEventListener("click", () => pick(rub, 36, true));
    undo.addEventListener("click", () => { if (undos.length) x.putImageData(undos.pop(), 0, 0); });
    clear.addEventListener("click", () => {
      undos.push(x.getImageData(0, 0, W, H));
      x.clearRect(0, 0, W, H);
    });
    photo.addEventListener("click", () => file.click());
    file.addEventListener("change", () => {
      const f = file.files && file.files[0];
      if (!f) return;
      blobToImage(f).then((img) => {
        if (!img) return;
        const u = under.getContext("2d");
        u.clearRect(0, 0, W, H);
        const sc = Math.min(W / img.width, H / img.height);
        u.drawImage(img, (W - img.width * sc) / 2, (H - img.height * sc) / 2, img.width * sc, img.height * sc);
        under.classList.add("on");
      });
    });

    let last = null, mid = null;
    const pos = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    const ink = () => {
      x.globalCompositeOperation = erasing ? "destination-out" : "source-over";
      x.strokeStyle = "#2b2b2b";
      x.fillStyle = "#2b2b2b";
      x.lineWidth = width;
    };
    cv.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      cv.setPointerCapture(e.pointerId);
      undos.push(x.getImageData(0, 0, W, H));
      if (undos.length > 25) undos.shift();
      dirty = true;
      last = mid = pos(e);
      ink();
      x.beginPath();
      x.arc(last.x, last.y, width / 2, 0, Math.PI * 2);
      x.fill();
    });
    cv.addEventListener("pointermove", (e) => {
      if (!last) return;
      const p = pos(e);
      const m = { x: (last.x + p.x) / 2, y: (last.y + p.y) / 2 };
      ink();
      x.beginPath();
      x.moveTo(mid.x, mid.y);
      x.quadraticCurveTo(last.x, last.y, m.x, m.y);
      x.stroke();
      last = p;
      mid = m;
    });
    const end = () => {
      if (!last) return;
      ink();
      x.beginPath();
      x.moveTo(mid.x, mid.y);
      x.lineTo(last.x, last.y);
      x.stroke();
      x.globalCompositeOperation = "source-over";
      last = null;
    };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", end);

    const close = () => { ed.remove(); buildMenu(); };
    cancel.addEventListener("click", () => {
      if (dirty && !confirm("Close without saving?")) return;
      close();
    });
    save.addEventListener("click", () => {
      cv.toBlob((blob) => {
        if (!blob) return;
        const id = o ? o.id : "own-" + Date.now();
        store.put("lines-" + id, blob).then(() => {
          const entry = { id, name: name.value.trim(), v: Date.now() };
          const list = ownList().filter((q) => q.id !== id);
          localStorage.setItem("own-pages", JSON.stringify(o ? ownList().map((q) => (q.id === id ? entry : q)) : [entry].concat(list)));
          ed.remove();
          buildMenu();
          openPage(id);
        });
      }, "image/png");
    });
  }

  function openCategory(id) {
    menuCat = id;
    // so the Android back button/gesture goes back to the big tiles
    if (id && !(history.state && history.state.cat === id)) history.pushState({ cat: id }, "");
    buildMenu();
    menu.scrollTop = 0;
  }
  function keepBackStep() {
    if (menuCat && !(history.state && history.state.cat === menuCat)) history.pushState({ cat: menuCat }, "");
  }
  window.addEventListener("popstate", () => {
    if (!studio.classList.contains("hidden")) { showMenu(); return; }
    if (!$("games").classList.contains("hidden")) { $("gamesHome").click(); return; }
    menuCat = history.state && history.state.cat ? history.state.cat : null;
    buildMenu();
  });
  // back from a game: redraw the list (new pictures, stories, records) and keep the back step
  $("gamesHome").addEventListener("click", () => setTimeout(() => { buildMenu(); keepBackStep(); }, 0));

  function drawThumb(c, entry) {
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    if (entry.game) return entry.game.thumb(ctx, c.width, c.height);
    if (entry.ownMake) return drawOwnMakeThumb(ctx, c.width, c.height);
    Promise.all([store.get(entry.id).then(blobToImage), entry.page && entry.page.ready]).then(([img]) => {
      if (img) ctx.drawImage(img, 0, 0, c.width, c.height);
      if (entry.page) window.renderPage(ctx, entry.page, c.width, c.height);
    });
  }

  function showMenu() {
    stopReading();
    saveNow().then(() => {
      if (updateReady) return location.reload();
      studio.classList.add("hidden");
      const back = state.onBack;
      state.onBack = null;
      if (back) { back(); return; }
      menu.classList.remove("hidden");
      buildMenu();
      keepBackStep();
    });
  }

  // ---------- opening a page ----------
  // onBack (optional): what 🏠 does instead of going to the home screen
  function openPage(id, onBack) {
    state.onBack = onBack || null;
    stopReading();
    state.pageId = id;
    state.page = ALL_PAGES().find((p) => p.id === id) || null;
    undoStack.length = 0;

    state.step = 0;
    if (state.page && state.page.lesson) {
      const saved = Number(localStorage.getItem("step-" + id));
      state.step = saved >= 0 && saved <= state.page.steps.length ? saved : 0;
    }
    renderLines();
    if (state.page && state.page.ready) state.page.ready.then(() => { if (state.pageId === id) renderLines(); });
    updateLessonNav();
    dctx.clearRect(0, 0, W, H);
    store.get(id).then(blobToImage).then((img) => {
      if (img && state.pageId === id) dctx.drawImage(img, 0, 0, W, H);
    });

    // coloring pages start with the paint bucket; blank and tracing pages with the crayon
    setTool(state.page && !state.page.trace ? "fill" : "pen");
    menu.classList.add("hidden");
    $("games").classList.add("hidden");
    studio.classList.remove("hidden");
    $("sayBtn").classList.toggle("hidden", !(state.page && state.page.say));
    fitStage();
  }

  // ---------- 🔊 read the tracing page out loud ----------
  // page.say = [{ text, x, y, w, h }] (x, y = middle of the thing, on the 800 x 600 page)
  let reading = 0;
  function stopReading() {
    reading++;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    $("sayGlow").classList.add("hidden");
    $("sayBtn").classList.remove("on");
  }
  function readPage() {
    if ($("sayBtn").classList.contains("on")) { stopReading(); return; }
    const items = (state.page && state.page.say) || [];
    stopReading();
    const run = ++reading;
    $("sayBtn").classList.add("on");
    const glow = $("sayGlow");
    let i = 0;
    const next = () => {
      if (run !== reading) return;
      if (i >= items.length) { stopReading(); return; }
      const it = items[i++];
      if (it.x != null) {
        // the page is drawn in the middle of the stage at this scale
        const r = stage.getBoundingClientRect();
        const k = Math.min(r.width / 800, r.height / 600);
        const ox = (r.width - 800 * k) / 2, oy = (r.height - 600 * k) / 2;
        const w = (it.w || 120) * k, h = (it.h || 120) * k;
        glow.style.left = ox + it.x * k - w / 2 + "px";
        glow.style.top = oy + it.y * k - h / 2 + "px";
        glow.style.width = w + "px";
        glow.style.height = h + "px";
        glow.classList.remove("hidden");
      } else glow.classList.add("hidden");
      window.GAME_KIT.say(it.text, () => setTimeout(next, 250));
    };
    next();
  }
  $("sayBtn").addEventListener("click", readPage);

  function renderLines() {
    lctx.clearRect(0, 0, W, H);
    lineData = null;
    if (!state.page) return;
    window.renderPage(lctx, state.page, W, H, state.page.lesson ? state.step : undefined);
    // outlines are walls for the paint bucket (not the dots on tracing pages)
    if (!state.page.trace) lineData = lctx.getImageData(0, 0, W, H).data;
  }

  // ---------- "how to draw" lessons: one new part at a time ----------
  const lessonNav = $("lessonNav");
  function updateLessonNav() {
    const lesson = state.page && state.page.lesson;
    lessonNav.classList.toggle("hidden", !lesson);
    if (!lesson) return;
    const n = state.page.steps.length;
    const dots = $("stepDots");
    dots.innerHTML = "";
    for (let i = 0; i <= n; i++) {
      const b = document.createElement("button");
      b.textContent = i < n ? String(i + 1) : "🎉";
      if (i === state.step) b.className = "on";
      else if (i < state.step) b.className = "done";
      b.addEventListener("click", () => goStep(i));
      dots.append(b);
    }
    $("stepBack").classList.toggle("off", state.step === 0);
    $("stepNext").classList.toggle("off", state.step === n);
  }
  function goStep(i) {
    const n = state.page.steps.length;
    state.step = Math.max(0, Math.min(n, i));
    localStorage.setItem("step-" + state.pageId, String(state.step));
    renderLines();
    updateLessonNav();
    if (state.step === n) {
      const r = stage.getBoundingClientRect();
      burst({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }, ["🎉", "💜", "⭐", "✨"]);
    }
  }
  // ---------- noticing when a lesson step has been traced ----------
  // The current step's lines are drawn small (1/4 size) as a mask. A step is
  // done when most of those lines have something she drew close by.
  const SMALL_W = W / 4, SMALL_H = H / 4;
  const NEAR = 5; // how close counts, in small pixels (about a finger's width on the line)
  const DONE_AT = 0.8; // 80% of the step traced...
  const EACH_PART_AT = 0.5; // ...and at least half of every part (e.g. every petal)
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = SMALL_W;
  maskCanvas.height = SMALL_H;
  const mctx = maskCanvas.getContext("2d", { willReadFrequently: true });
  let guideCache = { key: "", points: [] };

  // one list of points for each part of the current step
  function guideParts() {
    const key = state.pageId + ":" + state.step;
    if (guideCache.key === key) return guideCache.points;
    const parts = [];
    for (const d of state.page.steps[state.step]) {
      mctx.clearRect(0, 0, SMALL_W, SMALL_H);
      window.renderPage(mctx, { draw: (pp) => pp.s(d) }, SMALL_W, SMALL_H);
      const data = mctx.getImageData(0, 0, SMALL_W, SMALL_H).data;
      const points = [];
      for (let y = 0; y < SMALL_H; y += 2) {
        for (let x = 0; x < SMALL_W; x += 2) {
          if (data[(y * SMALL_W + x) * 4 + 3] > 100) points.push(y * SMALL_W + x);
        }
      }
      if (points.length) parts.push(points);
    }
    guideCache = { key, points: parts };
    return parts;
  }

  // returns true when the step counts as traced
  function stepTraced() {
    const parts = guideParts();
    if (!parts.length) return false;
    mctx.clearRect(0, 0, SMALL_W, SMALL_H);
    mctx.drawImage(drawCanvas, 0, 0, SMALL_W, SMALL_H);
    const data = mctx.getImageData(0, 0, SMALL_W, SMALL_H).data;
    let total = 0, totalHit = 0, everyPart = true;
    for (const points of parts) {
      const hit = countNear(points, data);
      total += points.length;
      totalHit += hit;
      if (hit / points.length < EACH_PART_AT) everyPart = false;
    }
    return everyPart && totalHit / total >= DONE_AT;
  }
  function countNear(points, data) {
    let hit = 0;
    for (const i of points) {
      const x = i % SMALL_W, y = (i - x) / SMALL_W;
      search: for (let dy = -NEAR; dy <= NEAR; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= SMALL_H) continue;
        for (let dx = -NEAR; dx <= NEAR; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= SMALL_W || dx * dx + dy * dy > NEAR * NEAR) continue;
          if (data[(yy * SMALL_W + xx) * 4 + 3] > 20) { hit++; break search; }
        }
      }
    }
    return hit;
  }

  const inLessonStep = () => state.page && state.page.lesson && state.step < state.page.steps.length;
  let tracedBefore = false;
  let advanceTimer = null;
  function checkStepDone() {
    if (!inLessonStep()) return;
    // only move on when this line finished the step (not when going back to a step already done)
    if (!tracedBefore && stepTraced()) {
      const r = stage.getBoundingClientRect();
      burst({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }, ["⭐", "💜", "✨"]);
      const from = state.step;
      clearTimeout(advanceTimer);
      advanceTimer = setTimeout(() => {
        if (inLessonStep() && state.step === from) goStep(from + 1);
      }, 700);
    }
  }

  $("stepBack").addEventListener("click", () => goStep(state.step - 1));
  $("stepNext").addEventListener("click", () => goStep(state.step + 1));

  function fitStage() {
    if (studio.classList.contains("hidden")) return;
    const r = stageWrap.getBoundingClientRect();
    const availW = r.width - 20;
    const availH = r.height - 20 - (lessonNav.classList.contains("hidden") ? 0 : lessonNav.offsetHeight + 8);
    let w = Math.min(availW, (availH * W) / H);
    w = Math.max(100, Math.floor(w));
    stage.style.width = w + "px";
    stage.style.height = Math.floor((w * H) / W) + "px";
  }
  window.addEventListener("resize", fitStage);
  window.addEventListener("orientationchange", () => setTimeout(fitStage, 300));

  // ---------- toolbar ----------
  const toolButtons = document.querySelectorAll(".btn.tool");
  function setTool(tool) {
    state.tool = tool;
    toolButtons.forEach((b) => b.classList.toggle("on", b.dataset.tool === tool));
    updatePreview();
  }
  toolButtons.forEach((b) => {
    b.addEventListener("click", () => {
      if (b.dataset.tool === "sticker") {
        openSheet("stickerSheet");
      } else {
        setTool(b.dataset.tool);
      }
    });
  });

  const colorsEl = $("colors");
  COLORS.forEach((col) => {
    const b = document.createElement("button");
    b.className = "color";
    b.style.background = col;
    b.dataset.color = col;
    b.setAttribute("aria-label", "Color");
    b.addEventListener("click", () => setColor(col));
    colorsEl.append(b);
  });
  function setColor(col) {
    state.color = col;
    colorsEl.querySelectorAll(".color").forEach((b) => b.classList.toggle("on", b.dataset.color === col));
    document.querySelectorAll(".size span").forEach((s) => {
      s.style.background = col;
      s.style.boxShadow = col === "#ffffff" ? "0 0 0 2px #bbb" : "none";
    });
    if (state.tool === "eraser" || state.tool === "sticker") setTool("pen");
    else updatePreview();
  }

  const sizeButtons = document.querySelectorAll(".size");
  function setSize(i) {
    state.size = i;
    sizeButtons.forEach((b) => b.classList.toggle("on", Number(b.dataset.size) === i));
    updatePreview();
  }

  // ---------- preview: show what the brush and colours will look like ----------
  const preview = $("preview");
  const pctx = preview.getContext("2d");
  const glitterSwatches = {};
  function glitterSwatch(col) {
    if (!glitterSwatches[col]) {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d");
      const [r, gg, b] = rgb(col);
      g.fillStyle = `rgb(${r},${gg},${b})`;
      g.fillRect(0, 0, 64, 64);
      for (let y = 6; y < 64; y += 13) glitterOn(g, { x: -4, y }, { x: 68, y: y + 4 }, 16, col);
      glitterSwatches[col] = c.toDataURL();
    }
    return glitterSwatches[col];
  }
  function updatePreview() {
    const tool = state.tool;
    // colour swatches turn glittery for the glitter brush, and fade for the rainbow brush
    colorsEl.querySelectorAll(".color").forEach((b) => {
      const col = b.dataset.color;
      const glit = tool === "glitter";
      b.style.backgroundImage = glit ? `url(${glitterSwatch(col)})` : "none";
      b.classList.toggle("glittery", glit);
      b.classList.toggle("dim", tool === "rainbow");
    });
    // a sample squiggle drawn with the real brush
    const w = preview.width, h = preview.height;
    pctx.clearRect(0, 0, w, h);
    pctx.fillStyle = "#fff";
    pctx.fillRect(0, 0, w, h);
    if (tool === "sticker") {
      pctx.font = `80px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      pctx.textAlign = "center";
      pctx.textBaseline = "middle";
      pctx.fillText(state.sticker, w / 2, h / 2 + 4);
      return;
    }
    if (tool === "fill") {
      pctx.fillStyle = state.color;
      pctx.beginPath();
      if (pctx.roundRect) pctx.roundRect(14, 14, w - 28, h - 28, 16); else pctx.rect(14, 14, w - 28, h - 28);
      pctx.fill();
      return;
    }
    const sizeW = (WIDTHS[tool] || WIDTHS.pen)[state.size] * 0.45;
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      pts.push({ x: 22 + t * (w - 44), y: h / 2 + Math.sin(t * Math.PI * 2) * (h / 2 - 14 - sizeW / 3) });
    }
    pctx.lineCap = "round";
    pctx.lineJoin = "round";
    if (tool === "eraser") {
      pctx.fillStyle = "#e8e8f0";
      pctx.fillRect(0, 0, w, h);
      pctx.globalCompositeOperation = "destination-out";
    }
    for (let i = 1; i < pts.length; i++) {
      if (tool === "glitter") {
        glitterOn(pctx, pts[i - 1], pts[i], sizeW, state.color);
      } else {
        pctx.strokeStyle = tool === "rainbow" ? `hsl(${i * 9}, 95%, 60%)` : tool === "eraser" ? "#000" : state.color;
        pctx.lineWidth = sizeW;
        pctx.beginPath();
        pctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        pctx.lineTo(pts[i].x, pts[i].y);
        pctx.stroke();
      }
    }
    pctx.globalCompositeOperation = "source-over";
    if (state.color === "#ffffff" && tool !== "eraser" && tool !== "rainbow") {
      pctx.strokeStyle = "#ddd"; pctx.lineWidth = 2; pctx.strokeRect(1, 1, w - 2, h - 2);
    }
  }
  sizeButtons.forEach((b) => b.addEventListener("click", () => setSize(Number(b.dataset.size))));

  // stickers
  const stickerGrid = $("stickerGrid");
  STICKERS.forEach((s) => {
    const b = document.createElement("button");
    b.textContent = s;
    b.addEventListener("click", () => {
      state.sticker = s;
      $("stickerBtn").textContent = s;
      setTool("sticker");
      updatePreview();
      closeSheet("stickerSheet");
    });
    stickerGrid.append(b);
  });

  function openSheet(id) { $(id).classList.remove("hidden"); }
  function closeSheet(id) { $(id).classList.add("hidden"); }
  $("stickerClose").addEventListener("click", () => closeSheet("stickerSheet"));
  $("saveClose").addEventListener("click", () => closeSheet("saveSheet"));
  document.querySelectorAll(".overlay").forEach((o) =>
    o.addEventListener("click", (e) => { if (e.target === o) o.classList.add("hidden"); })
  );

  $("homeBtn").addEventListener("click", showMenu);
  $("undoBtn").addEventListener("click", undo);
  $("clearBtn").addEventListener("click", () => openSheet("confirmSheet"));
  $("confirmNo").addEventListener("click", () => closeSheet("confirmSheet"));
  $("confirmYes").addEventListener("click", () => {
    archiveDrawing();
    pushUndo();
    dctx.clearRect(0, 0, W, H);
    saveSoon(0);
    closeSheet("confirmSheet");
  });
  $("saveBtn").addEventListener("click", savePicture);

  // ---------- undo ----------
  const undoStack = [];
  function pushUndo() {
    undoStack.push(dctx.getImageData(0, 0, W, H));
    if (undoStack.length > MAX_UNDO) undoStack.shift();
  }
  function undo() {
    const snap = undoStack.pop();
    if (!snap) return;
    dctx.putImageData(snap, 0, 0);
    saveSoon();
  }

  // ---------- drawing ----------
  let active = null; // the pointer that is drawing right now
  let lastPenTime = 0;

  function toCanvas(e) {
    const r = drawCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * W) / r.width,
      y: ((e.clientY - r.top) * H) / r.height,
      p: e.pointerType === "pen" ? Math.min(1.6, Math.max(0.4, 0.35 + (e.pressure || 0.5) * 1.3)) : 1,
    };
  }

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".say-btn")) return;
    e.preventDefault();
    const isPen = e.pointerType === "pen";
    if (isPen) lastPenTime = Date.now();

    if (active) {
      // Pencil touches down while a hand (palm) is drawing: throw away the palm's line.
      if (isPen && active.type !== "pen") {
        cancelStroke();
      } else {
        return;
      }
    }
    // Palm rejection: ignore fingers while the Pencil is in use.
    if (!isPen && Date.now() - lastPenTime < 1500) return;

    const pt = toCanvas(e);
    if (state.tool === "fill") {
      pushUndo();
      if (floodFill(Math.floor(pt.x), Math.floor(pt.y), state.color)) {
        burst(e, ["✨", "💖", "⭐"]);
        saveSoon();
      } else {
        undoStack.pop();
      }
      return;
    }
    if (state.tool === "sticker") {
      pushUndo();
      stamp(pt);
      burst(e, ["✨", "🌟", "💫"]);
      saveSoon();
      return;
    }

    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    pushUndo();
    if (inLessonStep() && state.tool !== "eraser") tracedBefore = stepTraced();
    active = { id: e.pointerId, type: e.pointerType, last: pt, mid: pt, dist: 0 };
    dot(pt);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!active || e.pointerId !== active.id) return;
    e.preventDefault();
    if (e.pointerType === "pen") lastPenTime = Date.now();
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of events.length ? events : [e]) segment(toCanvas(ev));
  });

  function endStroke(e) {
    if (!active || e.pointerId !== active.id) return;
    finish();
    active = null;
    saveSoon();
    if (state.tool !== "eraser") checkStepDone();
  }
  stage.addEventListener("pointerup", endStroke);
  stage.addEventListener("pointercancel", endStroke);

  function cancelStroke() {
    const snap = undoStack.pop();
    if (snap) dctx.putImageData(snap, 0, 0);
    active = null;
  }

  function width(pt) {
    const base = WIDTHS[state.tool] ? WIDTHS[state.tool][state.size] : 20;
    return base * pt.p;
  }

  function strokeColor() {
    if (state.tool === "rainbow") return `hsl(${(active.dist * 0.35) % 360}, 95%, 60%)`;
    return state.color;
  }

  function prepare() {
    dctx.globalCompositeOperation = state.tool === "eraser" ? "destination-out" : "source-over";
    dctx.lineCap = "round";
    dctx.lineJoin = "round";
  }

  function dot(pt) {
    prepare();
    if (state.tool === "glitter") {
      glitterOn(dctx, pt, pt, width(pt), state.color);
    } else {
      dctx.fillStyle = state.tool === "eraser" ? "#000" : strokeColor();
      dctx.beginPath();
      dctx.arc(pt.x, pt.y, width(pt) / 2, 0, Math.PI * 2);
      dctx.fill();
    }
    dctx.globalCompositeOperation = "source-over";
  }

  function segment(pt) {
    const a = active;
    const mid = { x: (a.last.x + pt.x) / 2, y: (a.last.y + pt.y) / 2, p: (a.last.p + pt.p) / 2 };
    const len = Math.hypot(pt.x - a.last.x, pt.y - a.last.y);
    if (len < 0.5) return;
    prepare();
    if (state.tool === "glitter") {
      glitterOn(dctx, a.mid, mid, width(mid), state.color);
    } else {
      dctx.strokeStyle = state.tool === "eraser" ? "#000" : strokeColor();
      dctx.lineWidth = width(mid);
      dctx.beginPath();
      dctx.moveTo(a.mid.x, a.mid.y);
      dctx.quadraticCurveTo(a.last.x, a.last.y, mid.x, mid.y);
      dctx.stroke();
    }
    dctx.globalCompositeOperation = "source-over";
    a.dist += len;
    a.mid = mid;
    a.last = pt;
  }

  function finish() {
    const a = active;
    if (!a) return;
    if (Math.hypot(a.last.x - a.mid.x, a.last.y - a.mid.y) > 0.5) {
      prepare();
      if (state.tool === "glitter") {
        glitterOn(dctx, a.mid, a.last, width(a.last), state.color);
      } else {
        dctx.strokeStyle = state.tool === "eraser" ? "#000" : strokeColor();
        dctx.lineWidth = width(a.last);
        dctx.beginPath();
        dctx.moveTo(a.mid.x, a.mid.y);
        dctx.lineTo(a.last.x, a.last.y);
        dctx.stroke();
      }
      dctx.globalCompositeOperation = "source-over";
    }
  }

  // Glitter: a soft line of colour covered in twinkly specks and little sparkles.
  const rgbCache = {};
  function rgb(hex) {
    if (!rgbCache[hex]) {
      const n = parseInt(hex.slice(1), 16);
      rgbCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgbCache[hex];
  }
  function glitterOn(ctx, from, to, w, color) {
    const [r, g, b] = rgb(color);
    ctx.lineCap = "round";
    ctx.lineWidth = w * 0.75;
    ctx.strokeStyle = `rgba(${r},${g},${b},0.5)`;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    const len = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(len / (w * 0.2)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = from.x + (to.x - from.x) * t;
      const cy = from.y + (to.y - from.y) * t;
      for (let k = 0; k < 7; k++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * w * 0.55;
        const x = cx + Math.cos(ang) * dist;
        const y = cy + Math.sin(ang) * dist;
        const roll = Math.random();
        let col;
        if (roll < 0.15) col = "rgba(255,255,255,0.95)";
        else if (roll < 0.25) col = "rgba(255,215,90,0.9)";
        else {
          const m = Math.random() * 0.55; // mix with white for shimmer
          col = `rgb(${Math.round(r + (255 - r) * m)},${Math.round(g + (255 - g) * m)},${Math.round(b + (255 - b) * m)})`;
        }
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, 1.5 + Math.random() * w * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
      if (Math.random() < 0.05) twinkle(ctx, cx + (Math.random() - 0.5) * w, cy + (Math.random() - 0.5) * w, w * (0.3 + Math.random() * 0.3));
    }
  }
  function twinkle(ctx, x, y, R) {
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 ? R * 0.22 : R;
      const a = -Math.PI / 2 + (i * Math.PI) / 4;
      const px = x + rad * Math.cos(a);
      const py = y + rad * Math.sin(a);
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // ---------- stickers ----------
  function stamp(pt) {
    const size = STICKER_SIZES[state.size];
    dctx.save();
    dctx.translate(pt.x, pt.y);
    dctx.rotate((Math.random() - 0.5) * 0.4);
    dctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    dctx.textAlign = "center";
    dctx.textBaseline = "middle";
    dctx.fillText(state.sticker, 0, 0);
    dctx.restore();
  }

  // ---------- paint bucket ----------
  // Fills the area under the finger. On coloring pages the black outlines
  // are the walls; on a blank page, the lines she has drawn are.
  function floodFill(x, y, hex) {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    const img = dctx.getImageData(0, 0, W, H);
    const data = img.data;
    const line = lineData;
    const wall = (i) => line && line[i * 4 + 3] > 90;

    let seed = y * W + x;
    if (wall(seed)) {
      // tapped right on an outline: look nearby for a spot to fill
      seed = -1;
      for (let r = 1; r <= 12 && seed < 0; r++) {
        for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && !wall(ny * W + nx)) { seed = ny * W + nx; break; }
        }
      }
      if (seed < 0) return false;
    }

    const s4 = seed * 4;
    const tr = data[s4], tg = data[s4 + 1], tb = data[s4 + 2], ta = data[s4 + 3];
    const [fr, fg, fb] = rgb(hex);
    if (ta > 250 && Math.abs(tr - fr) + Math.abs(tg - fg) + Math.abs(tb - fb) < 10) return false;

    const TOL = 60;
    const mask = new Uint8Array(W * H);
    const same = (i) => {
      if (mask[i] || wall(i)) return false;
      const j = i * 4;
      if (ta < 20 && data[j + 3] < 20) return true; // both see-through
      return Math.abs(data[j] - tr) + Math.abs(data[j + 1] - tg) + Math.abs(data[j + 2] - tb) + Math.abs(data[j + 3] - ta) <= TOL;
    };

    // scanline flood fill
    const stack = [seed];
    while (stack.length) {
      const i = stack.pop();
      if (!same(i)) continue;
      const row = Math.floor(i / W) * W;
      let l = i, r = i;
      while (l > row && same(l - 1)) l--;
      while (r < row + W - 1 && same(r + 1)) r++;
      for (let k = l; k <= r; k++) {
        mask[k] = 1;
        if (k >= W && !mask[k - W]) stack.push(k - W);
        if (k < W * H - W && !mask[k + W]) stack.push(k + W);
      }
    }

    // Grow the filled area a little so no white halo is left along the edges.
    // One step into anything, then a few more steps tucked under the outlines.
    const grow = (onlyUnderLines) => {
      const add = [];
      for (let i = 0; i < W * H; i++) {
        if (mask[i]) continue;
        if (onlyUnderLines && !wall(i)) continue;
        const xx = i % W;
        if ((xx > 0 && mask[i - 1] === 1) || (xx < W - 1 && mask[i + 1] === 1) ||
            (i >= W && mask[i - W] === 1) || (i < W * H - W && mask[i + W] === 1)) add.push(i);
      }
      for (const i of add) mask[i] = 1;
    };
    grow(false);
    if (line) { grow(true); grow(true); grow(true); }

    for (let i = 0; i < W * H; i++) {
      if (!mask[i]) continue;
      const j = i * 4;
      data[j] = fr; data[j + 1] = fg; data[j + 2] = fb; data[j + 3] = 255;
    }
    dctx.putImageData(img, 0, 0);
    return true;
  }

  // ---------- little sparkle burst ----------
  function burst(e, emojis) {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    for (let i = 0; i < 7; i++) {
      const s = document.createElement("span");
      s.className = "burst";
      s.textContent = emojis[i % emojis.length];
      const a = (i / 7) * Math.PI * 2 + Math.random() * 0.5;
      const d = 50 + Math.random() * 40;
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", Math.sin(a) * d + "px");
      stage.append(s);
      setTimeout(() => s.remove(), 750);
    }
  }

  // Before starting over, keep a copy of the picture in the gallery
  function isEmpty(ctx, w, h) {
    const d = ctx.getImageData(0, 0, w, h).data;
    for (let i = 3; i < d.length; i += 16) if (d[i]) return false;
    return true;
  }
  function archiveDrawing() {
    const small = document.createElement("canvas");
    small.width = 400;
    small.height = 300;
    const s = small.getContext("2d");
    s.drawImage(drawCanvas, 0, 0, 400, 300);
    if (isEmpty(s, 400, 300)) return;
    const out = document.createElement("canvas");
    out.width = W / 2;
    out.height = H / 2;
    const o = out.getContext("2d");
    o.fillStyle = "#fff";
    o.fillRect(0, 0, out.width, out.height);
    o.drawImage(drawCanvas, 0, 0, out.width, out.height);
    o.drawImage(lineCanvas, 0, 0, out.width, out.height);
    const key = "archive-" + Date.now() + "-" + state.pageId;
    out.toBlob((blob) => blob && store.put(key, blob), "image/png");
  }

  // ---------- save to Photos ----------
  function savePicture() {
    const out = document.createElement("canvas");
    out.width = W;
    out.height = H;
    const o = out.getContext("2d");
    o.fillStyle = "#fff";
    o.fillRect(0, 0, W, H);
    o.drawImage(drawCanvas, 0, 0);
    o.drawImage(lineCanvas, 0, 0);
    shareImage(out.toDataURL("image/png"));
  }
  function shareImage(url) {

    // Build the file right away (no waiting) so the iPad's share sheet is allowed to open.
    const bin = atob(url.split(",")[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    let file = null;
    try {
      file = new File([bytes], "rhyans-art.png", { type: "image/png" });
    } catch (err) { /* older Safari */ }

    const fallback = () => {
      $("saveImg").src = url;
      openSheet("saveSheet");
    };
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).catch((err) => {
        if (!err || err.name !== "AbortError") fallback();
      });
    } else {
      fallback();
    }
  }

  // ---------- keep the iPad from zooming or scrolling while drawing ----------
  const scrollable = (t) => t.closest && (t.closest("#menu") || t.closest(".sheet"));
  document.addEventListener("touchmove", (e) => { if (!scrollable(e.target)) e.preventDefault(); }, { passive: false });
  document.addEventListener("gesturestart", (e) => e.preventDefault());
  document.addEventListener("dblclick", (e) => e.preventDefault());
  document.addEventListener("contextmenu", (e) => { if (!e.target.closest("#saveSheet")) e.preventDefault(); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !studio.classList.contains("hidden")) saveNow();
  });

  // shared with art.js (gallery, puzzles, stories)
  window.STUDIO = {
    store, blobToImage, openPage, setColor, W, H,
    findPage: (id) => ALL_PAGES().find((p) => p.id === id) || null,
    showMenu: () => { $("games").classList.add("hidden"); studio.classList.add("hidden"); menu.classList.remove("hidden"); buildMenu(); keepBackStep(); },
    saveImage: (dataUrl) => shareImage(dataUrl),
  };

  // ---------- start ----------
  setColor(state.color);
  setSize(1);
  setTool("pen");
  buildMenu();

  // ---------- offline copy and updates ----------
  // When a newer version arrives, switch to it (straight away on the home
  // screen, or the next time she goes back to the home screen).
  let updateReady = false;
  if ("serviceWorker" in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController) return; // very first install: nothing to refresh
      updateReady = true;
      if (studio.classList.contains("hidden")) location.reload();
    });
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
        swReg = reg;
        document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
      }).catch(() => {});
    });
  }

  // 🔄 button on the home screen: look for a newer version right now
  let swReg = null;
  const here = $("versionText").textContent;
  function updateMsg(text) { $("updateMsg").textContent = text; }
  $("updateBtn").addEventListener("click", async () => {
    const btn = $("updateBtn");
    if (!navigator.onLine) { updateMsg("📴 No internet right now. You have " + here + "."); return; }
    if (!swReg) { location.reload(); return; }
    btn.disabled = true;
    updateMsg("🔄 Checking…");
    try {
      await Promise.race([
        swReg.update(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 15000)),
      ]);
      const incoming = swReg.installing || swReg.waiting;
      if (incoming) {
        // the new version switches itself on, and the page reloads when it does
        updateMsg("⬇️ Getting the new version…");
        setTimeout(() => location.reload(), 12000);
      } else {
        updateMsg("✅ You have the newest version (" + here + ").");
        btn.disabled = false;
      }
    } catch (e) {
      updateMsg("📴 Couldn't reach the internet. You have " + here + ".");
      btn.disabled = false;
    }
  });
})();
