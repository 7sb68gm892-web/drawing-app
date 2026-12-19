/*
 * Games: memory match and mazes.
 * Each game fills the #games screen and has a 🏠 button back to the home screen.
 */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const screen = $("games");
  const area = $("gameArea");
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  function stopAll() { (window.GAME_KIT ? window.GAME_KIT.stopTimers.splice(0) : []).forEach((fn) => fn()); }
  function show() {
    hush();
    stopAll();
    hideTimer();
    showPlayerChip();
    $("menu").classList.add("hidden");
    screen.classList.remove("hidden");
  }
  // Little fingers press slowly or slide a bit, and Android then drops the tap
  // (it becomes a long-press or a scroll). So answer buttons, tap-the-thing
  // counting and memory cards react the moment a finger touches them.
  const QUICK = ".choice, .count-things.tap .thing, .cards .card, .mix-pot";
  const quick = (e) => e.target && e.target.closest && e.target.closest(QUICK);
  document.addEventListener("pointerdown", (e) => {
    const t = quick(e);
    if (!t || e.button > 0 || !e.isPrimary) return;
    e.preventDefault();
    t.click();
  }, true);
  // the browser's own tap afterwards would count twice (keyboard Enter/Space still works)
  document.addEventListener("click", (e) => {
    if (e.isTrusted && e.detail > 0 && quick(e)) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  document.addEventListener("contextmenu", (e) => { if (quick(e)) e.preventDefault(); }, true);
  // Safety net for every other button: if a finger taps a button (without scrolling)
  // and the device drops the tap (a slow press, a wobble, or the finger ending just
  // off the edge while the button shrinks), press it for them.
  let down = null;
  let rescuedAt = 0, rescuedBtn = null;
  document.addEventListener("pointerdown", (e) => {
    const b = e.isPrimary && e.button <= 0 && e.target.closest && e.target.closest("button");
    down = b && !quick(e) ? { b, x: e.clientX, y: e.clientY } : null;
  }, true);
  document.addEventListener("pointercancel", () => { down = null; }, true);
  document.addEventListener("pointerup", (e) => {
    const d = down;
    down = null;
    if (!d || !e.isPrimary || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 24) return; // that was a scroll or drag
    let clicked = false;
    const saw = (ev) => { if (ev.isTrusted && ev.target.closest && ev.target.closest("button") === d.b) clicked = true; };
    document.addEventListener("click", saw, true);
    setTimeout(() => {
      document.removeEventListener("click", saw, true);
      if (clicked || !d.b.isConnected || d.b.disabled || d.b.offsetParent === null) return;
      rescuedAt = Date.now();
      rescuedBtn = d.b;
      d.b.click();
    }, 300);
  }, true);
  // if the device's own tap turns up late after all, don't press the button twice
  document.addEventListener("click", (e) => {
    if (e.isTrusted && rescuedBtn && Date.now() - rescuedAt < 800 && e.target.closest && e.target.closest("button") === rescuedBtn) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);
  // iPads only let sound start when a finger lifts, so wake the sound up on every lift
  const wakeSound = () => {
    try {
      const ctx = audioCtx();
      if (ctx.state !== "running") {
        const src = ctx.createBufferSource();
        src.buffer = ctx.createBuffer(1, 1, 22050);
        src.connect(ctx.destination);
        src.start(0);
      }
    } catch (e) { /* no sound on this device */ }
  };
  for (const ev of ["touchend", "pointerup", "click"]) document.addEventListener(ev, wakeSound, true);

  function goHome() {
    hush();
    hideTimer();
    window.removeEventListener("resize", onResize);
    resizeHandler = null;
    area.innerHTML = "";
    screen.classList.add("hidden");
    $("menu").classList.remove("hidden");
  }
  $("gamesHome").addEventListener("click", goHome);

  let resizeHandler = null;
  function onResize() { if (resizeHandler) resizeHandler(); }

  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // ---------- stopwatch shown at the top of a game ----------
  const timerEl = $("gameTimer");
  let timerStart = 0, timerTick = 0;
  const fmt = (ms) => {
    const s = Math.round(ms / 1000);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };
  function startTimer() {
    stopTimer();
    timerStart = performance.now();
    timerEl.textContent = "⏱️ 0:00";
    timerEl.classList.remove("hidden");
    timerTick = setInterval(() => { timerEl.textContent = "⏱️ " + fmt(performance.now() - timerStart); }, 500);
  }
  function stopTimer() {
    clearInterval(timerTick);
    timerTick = 0;
    return timerStart ? performance.now() - timerStart : 0;
  }
  function hideTimer() { stopTimer(); timerStart = 0; timerEl.classList.add("hidden"); }

  // ---------- results kept on this iPad only, to see her get faster ----------
  // stats[key] = { label, runs: [{ ms, tries, d }] } (newest last, up to 40)
  function loadStats() {
    try { return JSON.parse(localStorage.getItem("game-stats") || "{}"); } catch (e) { return {}; }
  }
  // ---------- who is playing ----------
  const DEFAULT_PLAYERS = [{ name: "Rhyan", emoji: "🦄" }, { name: "Alina", emoji: "🧚‍♀️" }, { name: "Ash", emoji: "🚒" }];
  const PLAYER_EMOJI = ["🦄", "🧚‍♀️", "🚒", "🦕", "🐱", "🐶", "🚀", "🌈", "👑", "🦋", "🐰", "🚂", "🧜‍♀️", "🦖", "⭐", "🐻"];
  function players() {
    try {
      const list = JSON.parse(localStorage.getItem("players"));
      if (Array.isArray(list) && list.length) return list;
    } catch (e) { /* fall through */ }
    return DEFAULT_PLAYERS.slice();
  }
  const savePlayers = (list) => localStorage.setItem("players", JSON.stringify(list));
  function currentPlayer() {
    const list = players();
    return list.find((p) => p.name === localStorage.getItem("player")) || list[0];
  }
  const emojiFor = (name) => { const p = players().find((q) => q.name === name); return p ? p.emoji : "🙂"; };
  const playerChip = $("gamePlayer");
  function showPlayerChip() {
    const p = currentPlayer();
    playerChip.textContent = p.emoji + " " + p.name;
  }

  // keeps 60 results per game and level; each result says who played
  function record(key, label, ms, tries) {
    const stats = loadStats();
    const entry = stats[key] || (stats[key] = { label, runs: [] });
    entry.label = label;
    const who = currentPlayer().name;
    const times = (runs) => runs.map((r) => r.ms);
    const best = entry.runs.length ? Math.min(...times(entry.runs)) : Infinity;
    const mine = entry.runs.filter((r) => r.who === who);
    const myBest = mine.length ? Math.min(...times(mine)) : Infinity;
    entry.runs.push({ ms: Math.round(ms), tries: tries || 0, d: Date.now(), who });
    if (entry.runs.length > 60) entry.runs.splice(0, entry.runs.length - 60);
    try { localStorage.setItem("game-stats", JSON.stringify(stats)); } catch (e) { /* storage full */ }
    return {
      ms, who,
      record: entry.runs.length > 1 && ms < best, // fastest of everyone
      newBest: mine.length > 0 && ms < myBest, // fastest for this player
    };
  }
  // the level a game is on for this player, going up as they get better
  const levelKey = (key) => "level-" + key + "-" + currentPlayer().name;
  const getLevel = (key, max) => {
    const v = localStorage.getItem(levelKey(key));
    return Math.min(max, Math.max(0, Number(v != null ? v : localStorage.getItem("level-" + key)) || 0));
  };
  const setLevel = (key, v) => localStorage.setItem(levelKey(key), String(v));

  // "Who's playing?" row, shown at the top of the Games list
  function playerPicker(onChange) {
    const row = document.createElement("div");
    row.className = "players";
    const me = currentPlayer().name;
    for (const p of players()) {
      const b = document.createElement("button");
      b.className = "player" + (p.name === me ? " on" : "");
      b.innerHTML = '<span class="pe"></span><span class="pn"></span>';
      b.querySelector(".pe").textContent = p.emoji;
      b.querySelector(".pn").textContent = p.name;
      b.addEventListener("click", () => {
        localStorage.setItem("player", p.name);
        chime([660, 880]);
        onChange();
      });
      row.append(b);
    }
    const edit = document.createElement("button");
    edit.className = "player edit";
    edit.textContent = "✏️";
    edit.setAttribute("aria-label", "Change names");
    edit.addEventListener("click", () => editPlayers(onChange));
    row.append(edit);
    return row;
  }

  // a grown-up screen to add or remove names
  function editPlayers(onDone) {
    const sheet = document.createElement("div");
    sheet.className = "overlay";
    const box = document.createElement("div");
    box.className = "sheet players-sheet";
    sheet.append(box);
    let pickedEmoji = PLAYER_EMOJI[0];
    function draw() {
      box.innerHTML = "";
      const list = document.createElement("div");
      list.className = "ps-list";
      for (const p of players()) {
        const row = document.createElement("div");
        row.className = "ps-row";
        const n = document.createElement("span");
        n.textContent = p.emoji + " " + p.name;
        const del = document.createElement("button");
        del.className = "btn";
        del.textContent = "🗑️";
        del.setAttribute("aria-label", "Remove " + p.name);
        del.addEventListener("click", () => {
          if (players().length <= 1) return;
          if (!confirm("Remove " + p.name + "? Their times stay in the records.")) return;
          savePlayers(players().filter((q) => q.name !== p.name));
          draw();
        });
        row.append(n, del);
        list.append(row);
      }
      const add = document.createElement("div");
      add.className = "ps-add";
      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = 12;
      input.placeholder = "New name";
      input.autocomplete = "off";
      const emojis = document.createElement("div");
      emojis.className = "ps-emojis";
      for (const e of PLAYER_EMOJI) {
        const b = document.createElement("button");
        b.textContent = e;
        if (e === pickedEmoji) b.className = "on";
        b.addEventListener("click", () => {
          pickedEmoji = e;
          emojis.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
        });
        emojis.append(b);
      }
      const ok = document.createElement("button");
      ok.className = "btn";
      ok.textContent = "➕";
      ok.setAttribute("aria-label", "Add name");
      ok.addEventListener("click", () => {
        const name = input.value.trim();
        if (!name) { input.focus(); return; }
        const list = players();
        const same = list.find((q) => q.name.toLowerCase() === name.toLowerCase());
        if (same) same.emoji = pickedEmoji; else list.push({ name, emoji: pickedEmoji });
        savePlayers(list);
        localStorage.setItem("player", same ? same.name : name);
        draw();
      });
      add.append(input, ok);
      const close = document.createElement("button");
      close.className = "btn close";
      close.textContent = "✅";
      close.setAttribute("aria-label", "Done");
      close.addEventListener("click", () => { sheet.remove(); onDone(); });
      box.append(list, add, emojis, close);
    }
    draw();
    document.body.append(sheet);
  }

  // ---------- little sounds (made by the iPad, no files or internet) ----------
  let audio = null;
  // 🔊 / 🔇: a grown-up can turn all the sounds off (remembered on this device)
  const soundOff = () => localStorage.getItem("sound-off") === "1";
  function showSound() {
    document.querySelectorAll(".sound-toggle").forEach((b) => {
      b.textContent = soundOff() ? "🔇" : "🔊";
      b.classList.toggle("muted", soundOff());
      b.setAttribute("aria-label", soundOff() ? "Sound is off. Turn sound on" : "Sound is on. Turn sound off");
    });
  }
  document.querySelectorAll(".sound-toggle").forEach((b) => b.addEventListener("click", () => {
    localStorage.setItem("sound-off", soundOff() ? "0" : "1");
    if (soundOff()) hush();
    showSound();
    if (!soundOff()) chime([660, 880], 0.08);
  }));
  showSound();
  function chime(notes, length) {
    if (soundOff()) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      notes.forEach((freq, i) => {
        const t = audio.currentTime + i * (length || 0.12);
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.5);
      });
    } catch (e) { /* no sound, no problem */ }
  }
  // ---------- talking ----------
  // A friendly recorded voice (voice/*.mp3, made with tools/make-voice.py) says
  // everything the app knows it will say. Anything without a recording uses
  // the voice built into the device.
  // Text is spoken in short pieces, split after , . ! and ?
  const splitSpeech = (text) => (String(text).match(/[^,.!?]+[,.!?]*/g) || []).map((s) => s.trim()).filter(Boolean);
  const speechKey = (piece) => piece.toLowerCase().replace(/\s+/g, " ").trim();
  let bank = null;
  function voiceBank() {
    if (!bank) bank = fetch("voice/index.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    return bank;
  }
  function audioCtx() {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    return audio;
  }
  const clips = new Map(); // decoded recordings (the most recent 120)
  function clip(id) {
    if (!clips.has(id)) {
      clips.set(id, fetch("voice/" + id + ".mp3")
        .then((r) => r.arrayBuffer())
        .then((buf) => new Promise((resolve, reject) => audioCtx().decodeAudioData(buf, resolve, reject))));
      if (clips.size > 120) clips.delete(clips.keys().next().value);
    }
    return clips.get(id);
  }

  let voice = null;
  function pickVoice() {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    const en = vs.filter((v) => /^en/i.test(v.lang));
    voice = en.find((v) => v.localService && /natural|enhanced|premium|samantha|karen|tessa/i.test(v.name)) ||
      en.find((v) => v.localService && /en.US/i.test(v.lang)) || en.find((v) => v.localService) || en[0] || null;
  }
  if (window.speechSynthesis) {
    pickVoice();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice);
  }

  let sayId = 0;
  let playingSource = null;
  // say("Hello!") or say(["One, two,", "three cars!"], onEnd, onPiece)
  // onPiece(i) is called as each piece starts (for counting along).
  function say(text, onEnd, onPiece) {
    const id = ++sayId;
    stopSpeaking();
    const pieces = [].concat(text).flatMap(splitSpeech);
    let done = false;
    const finish = () => { if (!done && id === sayId) { done = true; if (onEnd) onEnd(); } };
    if (!pieces.length) { finish(); return; }
    if (soundOff()) {
      // sound is off: keep the game moving (and the counting badges popping) without a voice
      let i = 0;
      const quiet = () => {
        if (id !== sayId) return;
        if (i >= pieces.length) { finish(); return; }
        if (onPiece) onPiece(i);
        i++;
        setTimeout(quiet, 350);
      };
      quiet();
      return;
    }
    voiceBank().then((map) => {
      if (id !== sayId) return;
      const ids = pieces.map((p) => map[speechKey(p)]);
      if (ids.every(Boolean)) playPieces(id, pieces, ids, finish, onPiece);
      else speakWithDevice(id, pieces, finish, onPiece);
    });
  }
  function playPieces(id, pieces, ids, finish, onPiece) {
    ids.forEach((x) => clip(x)); // start loading them all
    let i = 0;
    const next = () => {
      if (id !== sayId) return;
      if (i >= ids.length) { finish(); return; }
      const n = i++;
      clip(ids[n]).then((buf) => {
        if (id !== sayId) return;
        const ctx = audioCtx();
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        playingSource = src;
        let moved = false;
        const after = () => {
          if (moved) return;
          moved = true;
          setTimeout(next, /,$/.test(pieces[n]) ? 90 : 220);
        };
        src.onended = after;
        setTimeout(after, buf.duration * 1000 + 400); // in case "ended" never comes
        if (onPiece) onPiece(n);
        src.start();
      }).catch(() => speakWithDevice(id, pieces.slice(n), finish, onPiece ? (k) => onPiece(k + n) : null));
    };
    next();
  }
  function speakWithDevice(id, pieces, finish, onPiece) {
    (window.voiceMisses = window.voiceMisses || []).push(...pieces); // for checking nothing was missed
    const s = window.speechSynthesis;
    let i = 0;
    const next = () => {
      if (id !== sayId) return;
      if (i >= pieces.length) { finish(); return; }
      const n = i++;
      if (onPiece) onPiece(n);
      if (!s) { setTimeout(next, 300 + pieces[n].length * 60); return; }
      let moved = false;
      const after = () => { if (!moved) { moved = true; next(); } };
      try {
        const u = new SpeechSynthesisUtterance(pieces[n]);
        if (voice) u.voice = voice;
        u.lang = voice ? voice.lang : "en-US";
        u.rate = 0.92;
        u.onend = after;
        u.onerror = after;
        s.speak(u);
      } catch (e) { /* fall through to the timer */ }
      setTimeout(after, 2000 + pieces[n].length * 110);
    };
    next();
  }
  function stopSpeaking() {
    if (playingSource) { try { playingSource.stop(); } catch (e) { /* already stopped */ } playingSource = null; }
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function hush() { sayId++; stopSpeaking(); }

  const happySound = () => chime([784, 988, 1175]);
  const winSound = () => chime([523, 659, 784, 1047, 1319], 0.13);

  // sparkles flying out from a point on the screen
  function burst(x, y, emojis, count) {
    for (let i = 0; i < (count || 8); i++) {
      const s = document.createElement("span");
      s.className = "burst";
      s.textContent = emojis[i % emojis.length];
      const a = (i / (count || 8)) * Math.PI * 2 + Math.random() * 0.5;
      const d = 60 + Math.random() * 50;
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.style.position = "fixed";
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", Math.sin(a) * d + "px");
      document.body.append(s);
      setTimeout(() => s.remove(), 750);
    }
  }

  // the "you did it!" message with buttons
  // info (optional): { ms, newBest, first, levelUp }
  function celebrate(buttons, info) {
    const ms = stopTimer();
    winSound();
    const r = area.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, ["🎉", "⭐", "💜", "✨", "🌈"], 14);
    const box = document.createElement("div");
    box.className = "win";
    const big = document.createElement("div");
    big.className = "win-big";
    big.textContent = "🎉 🌟 🎉";
    const row = document.createElement("div");
    row.className = "win-row";
    for (const [emoji, label, fn] of buttons) {
      const b = document.createElement("button");
      b.className = "btn";
      b.textContent = emoji;
      b.setAttribute("aria-label", label);
      b.addEventListener("click", fn);
      row.append(b);
    }
    box.append(big);
    if (info) {
      const t = document.createElement("div");
      t.className = "win-time";
      t.textContent = "⏱️ " + fmt(info.ms != null ? info.ms : ms);
      box.append(t);
      const extra = [];
      const p = emojiFor(info.who) + " " + info.who;
      if (info.record) extra.push("👑 New record! " + p);
      else if (info.newBest) extra.push("🏆 " + p + "'s best!");
      if (info.levelUp) extra.push("⬆️ Level up!");
      if (extra.length) {
        const e = document.createElement("div");
        e.className = "win-best";
        e.textContent = extra.join("  ");
        box.append(e);
      }
    }
    box.append(row);
    setTimeout(() => area.append(box), 500);
  }

  // =====================================================================
  // Memory match
  // =====================================================================
  const CARD_THEMES = {
    cute: ["🦄", "🦋", "🧜‍♀️", "🧚‍♀️", "👑", "🌈", "🐱", "🐶", "🍓", "🧁", "⭐", "💖", "🐰", "🦕", "🌸", "🐠"],
    go: ["🚗", "🚒", "🚂", "🚓", "🚑", "🚌", "🚜", "🚀", "✈️", "🚁", "🏎️", "🚚", "🚕", "⛵", "🚲", "🛻"],
  };
  CARD_THEMES.mix = CARD_THEMES.cute.slice(0, 8).concat(CARD_THEMES.go.slice(0, 8));
  const THEME_ICONS = [["cute", "🦄", "Cute"], ["go", "🚒", "Vehicles"], ["mix", "🦄🚒", "Both"]];
  const theme = () => (CARD_THEMES[localStorage.getItem("memory-theme")] ? localStorage.getItem("memory-theme") : "cute");
  const MEMORY_LEVELS = [
    { cards: 6, cols: 3, colsTall: 2 },
    { cards: 8, cols: 4, colsTall: 2 },
    { cards: 12, cols: 4, colsTall: 3 },
    { cards: 16, cols: 4, colsTall: 4 },
    { cards: 20, cols: 5, colsTall: 4 },
  ];

  // for grown-ups: what a level screen is (the same words as in Learn)
  function levelHead(name, extra) {
    const head = document.createElement("div");
    head.className = "lp-head";
    const who = currentPlayer().name;
    const b = document.createElement("b");
    b.textContent = name + ": choose a level";
    const t = document.createElement("span");
    t.textContent = "▶️ Play starts at " + who + "'s level (gold ring). It goes up by itself as " + who + " gets better." + (extra || "");
    head.append(b, t);
    return head;
  }
  const levelLabel = (btn, who, num, cap) => {
    for (const [cls, text] of [["who", who], ["num", num], ["cap", cap]]) {
      if (text == null) continue;
      const sp = document.createElement("span");
      sp.className = cls;
      sp.textContent = text;
      btn.append(sp);
    }
  };

  function memoryMenu() {
    show();
    area.innerHTML = "";
    resizeHandler = null;
    const wrap = document.createElement("div");
    wrap.className = "level-pick";
    // picture set: cute things, vehicles, or a mix
    const themes = document.createElement("div");
    themes.className = "theme-row";
    const tl = document.createElement("span");
    tl.className = "theme-label";
    tl.textContent = "Card pictures:";
    themes.append(tl);
    for (const [id, icon, name] of THEME_ICONS) {
      const t = document.createElement("button");
      t.className = "theme-btn" + (theme() === id ? " on" : "");
      levelLabel(t, icon, null, name);
      t.setAttribute("aria-label", name + " pictures");
      t.addEventListener("click", () => { localStorage.setItem("memory-theme", id); memoryMenu(); });
      themes.append(t);
    }
    // ▶️ plays at her level, which goes up as she gets better
    const mine = getLevel("memory", MEMORY_LEVELS.length - 1);
    const go = document.createElement("button");
    go.className = "level-btn maze play-mine";
    levelLabel(go, "▶️", "Play", "Level " + (mine + 1));
    go.addEventListener("click", () => memoryGame(mine));
    wrap.append(levelHead("Memory match"), themes, go);
    MEMORY_LEVELS.forEach((lvl, i) => {
      const b = document.createElement("button");
      b.className = "level-btn mem" + (i === mine ? " mine" : "");
      const minis = document.createElement("div");
      minis.className = "minis";
      minis.style.gridTemplateColumns = `repeat(${lvl.cols}, 1fr)`;
      for (let k = 0; k < lvl.cards; k++) minis.append(document.createElement("i"));
      b.append(minis);
      levelLabel(b, null, "Level " + (i + 1), lvl.cards + " cards (" + lvl.cards / 2 + " pairs)");
      b.addEventListener("click", () => memoryGame(i));
      wrap.append(b);
    });
    area.append(wrap);
  }

  function memoryGame(levelIndex) {
    const lvl = MEMORY_LEVELS[levelIndex];
    area.innerHTML = "";
    const pics = shuffle(CARD_THEMES[theme()].slice()).slice(0, lvl.cards / 2);
    let tries = 0;
    startTimer();
    const deck = shuffle(pics.concat(pics));
    const grid = document.createElement("div");
    grid.className = "cards";
    area.append(grid);

    let open = []; // cards turned over but not matched yet
    let matched = 0;
    let busy = false;

    deck.forEach((pic) => {
      const card = document.createElement("button");
      card.className = "card";
      card.innerHTML = '<div class="inner"><div class="face back">✨</div><div class="face front"></div></div>';
      card.querySelector(".front").textContent = pic;
      card.dataset.pic = pic;
      card.addEventListener("click", () => {
        if (busy || card.classList.contains("flipped")) return;
        card.classList.add("flipped");
        open.push(card);
        if (open.length < 2) return;
        const [a, b] = open;
        open = [];
        tries++;
        if (a.dataset.pic === b.dataset.pic) {
          a.classList.add("matched");
          b.classList.add("matched");
          matched += 2;
          happySound();
          for (const c of [a, b]) {
            const r = c.getBoundingClientRect();
            burst(r.left + r.width / 2, r.top + r.height / 2, ["✨", "💜", "⭐"], 6);
          }
          if (matched === deck.length) {
            const ms = stopTimer();
            const pairs = lvl.cards / 2;
            const info = record("memory-" + lvl.cards, "🃏 " + lvl.cards, ms, tries);
            // move her level up when she finds the pairs with few wrong turns,
            // down when it was very hard
            const mine = getLevel("memory", MEMORY_LEVELS.length - 1);
            let level = mine;
            if (levelIndex >= mine && tries <= pairs * 1.5 + 1) level = Math.min(levelIndex + 1, MEMORY_LEVELS.length - 1);
            else if (levelIndex === mine && tries > pairs * 3) level = Math.max(levelIndex - 1, 0);
            setLevel("memory", level);
            info.levelUp = level > mine;
            celebrate([
              ["🔁", "Play again", () => memoryGame(levelIndex)],
              ["▶️", "Next game", () => memoryGame(level)],
              ["🃏", "Choose a game", memoryMenu],
            ], info);
          }
        } else {
          busy = true;
          setTimeout(() => {
            a.classList.remove("flipped");
            b.classList.remove("flipped");
            busy = false;
          }, 1000);
        }
      });
      grid.append(card);
    });

    function layout() {
      const r = area.getBoundingClientRect();
      const tall = r.height > r.width;
      const cols = tall ? lvl.colsTall : lvl.cols;
      const rows = Math.ceil(lvl.cards / cols);
      const gap = 16;
      const cw = Math.min((r.width - gap * (cols + 1)) / cols, ((r.height - gap * (rows + 1)) / rows) * 0.8, 220);
      grid.style.gridTemplateColumns = `repeat(${cols}, ${cw}px)`;
      grid.style.setProperty("--cw", cw + "px");
    }
    resizeHandler = layout;
    window.addEventListener("resize", onResize);
    layout();
  }

  // =====================================================================
  // Mazes
  // =====================================================================
  const MAZES = [
    { cols: 3, rows: 3, who: "🦄", goal: "🌈" },
    { cols: 4, rows: 3, who: "🚗", goal: "🏁" },
    { cols: 4, rows: 4, who: "🧚‍♀️", goal: "🌸" },
    { cols: 5, rows: 4, who: "🚒", goal: "🔥" },
    { cols: 6, rows: 4, who: "🐝", goal: "🌻" },
    { cols: 6, rows: 5, who: "🚂", goal: "🚉" },
    { cols: 7, rows: 5, who: "👸", goal: "🏰" },
    { cols: 8, rows: 6, who: "🚀", goal: "🌙" },
    { cols: 9, rows: 6, who: "🐶", goal: "🦴" },
    { cols: 10, rows: 7, who: "🚓", goal: "🏠" },
    { cols: 11, rows: 7, who: "🧜‍♀️", goal: "🐚" },
    { cols: 12, rows: 8, who: "🦄", goal: "👑" },
  ];
  const done = () => { try { return JSON.parse(localStorage.getItem("mazes-done2") || "[]"); } catch (e) { return []; } };

  function mazeMenu() {
    show();
    area.innerHTML = "";
    resizeHandler = null;
    const wrap = document.createElement("div");
    wrap.className = "level-pick mazes";
    const finished = done();
    const mine = getLevel("maze", MAZES.length - 1);
    const go = document.createElement("button");
    go.className = "level-btn maze play-mine";
    levelLabel(go, "▶️", "Play", "Level " + (mine + 1));
    go.addEventListener("click", () => mazeGame(mine));
    wrap.append(levelHead("Mazes", " ⭐ = finished."), go);
    const SIZE = ["Tiny", "Small", "Small", "Medium", "Medium", "Medium", "Big", "Big", "Big", "Huge", "Huge", "Huge"];
    MAZES.forEach((m, i) => {
      const b = document.createElement("button");
      b.className = "level-btn maze" + (i === mine ? " mine" : "");
      levelLabel(b, m.who + " " + m.goal, "Level " + (i + 1), `${SIZE[i]} maze, ${m.cols}×${m.rows}`);
      const star = document.createElement("span");
      star.className = "star";
      star.textContent = finished.includes(i) ? "⭐" : "";
      b.append(star);
      b.addEventListener("click", () => mazeGame(i));
      wrap.append(b);
    });
    area.append(wrap);
  }

  // Make a maze: every cell starts boxed in, then walls are knocked down
  // along a random walk so there is exactly one way between any two cells.
  function makeMaze(cols, rows) {
    const right = [], down = [], seen = [];
    for (let y = 0; y < rows; y++) {
      right.push(new Array(cols).fill(true));
      down.push(new Array(cols).fill(true));
      seen.push(new Array(cols).fill(false));
    }
    const stack = [[0, 0]];
    seen[0][0] = true;
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const next = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]])
        .map(([dx, dy]) => [x + dx, y + dy])
        .find(([nx, ny]) => nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny][nx]);
      if (!next) { stack.pop(); continue; }
      const [nx, ny] = next;
      if (nx > x) right[y][x] = false;
      if (nx < x) right[y][nx] = false;
      if (ny > y) down[y][x] = false;
      if (ny < y) down[ny][x] = false;
      seen[ny][nx] = true;
      stack.push(next);
    }
    // can you walk from (x, y) to the cell next to it?
    const open = (x, y, nx, ny) => {
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) return false;
      if (Math.abs(nx - x) + Math.abs(ny - y) !== 1) return false;
      if (nx > x) return !right[y][x];
      if (nx < x) return !right[y][nx];
      if (ny > y) return !down[y][x];
      return !down[ny][x];
    };
    return { cols, rows, right, down, open };
  }

  function mazeGame(index) {
    const m = MAZES[index];
    area.innerHTML = "";
    const maze = makeMaze(m.cols, m.rows);
    const canvas = document.createElement("canvas");
    canvas.className = "maze";
    canvas.maze = maze; // handy for testing
    area.append(canvas);
    const ctx = canvas.getContext("2d");
    let path = [[0, 0]]; // cells walked through, start to where she is now
    let won = false;
    let geo = null;
    let started = false; // the stopwatch starts on her first touch

    function layout() {
      const r = area.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(r.width * dpr);
      canvas.height = Math.floor(r.height * dpr);
      canvas.style.width = r.width + "px";
      canvas.style.height = r.height + "px";
      const pad = 24;
      const cell = Math.floor(Math.min((r.width - pad * 2) / m.cols, (r.height - pad * 2) / m.rows));
      geo = {
        dpr,
        cell,
        ox: Math.floor((r.width - cell * m.cols) / 2),
        oy: Math.floor((r.height - cell * m.rows) / 2),
      };
      draw();
    }

    function centre(x, y) {
      return [geo.ox + (x + 0.5) * geo.cell, geo.oy + (y + 0.5) * geo.cell];
    }

    function draw() {
      const { dpr, cell, ox, oy } = geo;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // floor
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(ox - 8, oy - 8, cell * m.cols + 16, cell * m.rows + 16, 22);
      else ctx.rect(ox - 8, oy - 8, cell * m.cols + 16, cell * m.rows + 16);
      ctx.fill();
      // goal glow
      const [gx, gy] = centre(m.cols - 1, m.rows - 1);
      ctx.fillStyle = "#fff3b0";
      ctx.beginPath();
      ctx.arc(gx, gy, cell * 0.42, 0, Math.PI * 2);
      ctx.fill();
      // rainbow trail
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = cell * 0.3;
      for (let i = 1; i < path.length; i++) {
        const [ax, ay] = centre(...path[i - 1]);
        const [bx, by] = centre(...path[i]);
        ctx.strokeStyle = `hsl(${(i * 28) % 360}, 90%, 70%)`;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
      // walls
      ctx.strokeStyle = "#a54df0";
      ctx.lineWidth = Math.max(5, cell * 0.1);
      ctx.beginPath();
      ctx.rect(ox, oy, cell * m.cols, cell * m.rows);
      for (let y = 0; y < m.rows; y++) {
        for (let x = 0; x < m.cols; x++) {
          const px = ox + x * cell, py = oy + y * cell;
          if (x < m.cols - 1 && maze.right[y][x]) { ctx.moveTo(px + cell, py); ctx.lineTo(px + cell, py + cell); }
          if (y < m.rows - 1 && maze.down[y][x]) { ctx.moveTo(px, py + cell); ctx.lineTo(px + cell, py + cell); }
        }
      }
      ctx.stroke();
      // goal and character
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `${Math.floor(cell * 0.6)}px ${EMOJI_FONT}`;
      ctx.fillText(m.goal, gx, gy + cell * 0.03);
      const [cx, cy] = centre(...path[path.length - 1]);
      ctx.font = `${Math.floor(cell * 0.66)}px ${EMOJI_FONT}`;
      ctx.fillText(m.who, cx, cy + cell * 0.03);
    }

    // walk one cell at a time towards the finger, never through a wall
    function moveTowards(tx, ty) {
      for (let steps = 0; steps < 4; steps++) {
        const [x, y] = path[path.length - 1];
        if (x === tx && y === ty) return;
        const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
        const tries = Math.abs(tx - x) >= Math.abs(ty - y) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
        const step = tries.find(([sx, sy]) => (sx || sy) && maze.open(x, y, x + sx, y + sy));
        if (!step) return;
        const nx = x + step[0], ny = y + step[1];
        const prev = path[path.length - 2];
        if (prev && prev[0] === nx && prev[1] === ny) path.pop(); // going back rubs out the trail
        else path.push([nx, ny]);
      }
    }

    function onPointer(e) {
      if (won || !geo) return;
      if (e.type === "pointermove" && e.buttons === 0 && e.pointerType === "mouse") return;
      e.preventDefault();
      if (!started) { started = true; startTimer(); }
      const r = canvas.getBoundingClientRect();
      const tx = Math.floor((e.clientX - r.left - geo.ox) / geo.cell);
      const ty = Math.floor((e.clientY - r.top - geo.oy) / geo.cell);
      if (tx < 0 || ty < 0 || tx >= m.cols || ty >= m.rows) return;
      const before = path.length;
      moveTowards(tx, ty);
      if (path.length !== before) draw();
      const [x, y] = path[path.length - 1];
      if (x === m.cols - 1 && y === m.rows - 1) {
        won = true;
        const ms = stopTimer();
        const list = done();
        if (!list.includes(index)) localStorage.setItem("mazes-done2", JSON.stringify(list.concat(index)));
        const info = record("maze-" + (index + 1), "🌀 " + (index + 1) + " " + m.who, ms);
        // quick finish: jump ahead; steady finish: next maze; very slow: stay
        const cells = m.cols * m.rows, secs = ms / 1000;
        const mine = getLevel("maze", MAZES.length - 1);
        let level = mine;
        if (index >= mine) {
          const step = secs < cells * 0.8 ? 2 : secs < cells * 3 ? 1 : 0;
          level = Math.min(index + step, MAZES.length - 1);
        }
        setLevel("maze", Math.max(level, mine));
        info.levelUp = level > mine;
        const next = Math.min(Math.max(level, index + 1), MAZES.length - 1);
        celebrate([
          ["🔁", "New maze", () => mazeGame(index)],
          ["➡️", "Next maze", () => mazeGame(next)],
          ["🌀", "Choose a maze", mazeMenu],
        ], info);
      }
    }
    canvas.addEventListener("pointerdown", (e) => {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      onPointer(e);
    });
    canvas.addEventListener("pointermove", onPointer);

    resizeHandler = layout;
    window.addEventListener("resize", onResize);
    layout();
  }

  // shared with play.js (bubble pop, dress up)
  window.GAME_KIT = {
    show, burst, celebrate, chime, area, EMOJI_FONT, shuffle,
    startTimer, stopTimer, hideTimer, record, getLevel, setLevel, fmt, loadStats,
    players, currentPlayer, emojiFor, playerPicker, say, hush, happySound, soundOff, splitSpeech, speechKey,
    onResize(fn) { resizeHandler = fn; window.addEventListener("resize", onResize); },
    stopTimers: [], // functions to call when leaving a game
  };
  const _goHome = goHome;
  $("gamesHome").removeEventListener("click", goHome);
  $("gamesHome").addEventListener("click", () => {
    window.GAME_KIT.stopTimers.splice(0).forEach((fn) => fn());
    _goHome();
  });

  // ---------- home screen tiles ----------
  window.GAMES = [
    {
      id: "game-memory",
      label: "🃏 Memory match",
      open: memoryMenu,
      thumb(ctx, w, h) {
        const pics = ["🦄", null, "🧚‍♀️", null, null, "🦄"];
        const cw = w / 3.6, ch = h / 2.6;
        pics.forEach((pic, i) => {
          const x = (w - cw * 3 - 24) / 2 + (i % 3) * (cw + 12);
          const y = (h - ch * 2 - 12) / 2 + Math.floor(i / 3) * (ch + 12);
          ctx.fillStyle = pic ? "#fff" : "#c38bff";
          ctx.strokeStyle = "#a54df0";
          ctx.lineWidth = 4;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(x, y, cw, ch, 14); else ctx.rect(x, y, cw, ch);
          ctx.fill();
          ctx.stroke();
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = `${Math.floor(cw * 0.6)}px ${EMOJI_FONT}`;
          ctx.fillText(pic || "✨", x + cw / 2, y + ch / 2 + 3);
        });
      },
    },
    {
      id: "game-maze",
      label: "🌀 Mazes",
      open: mazeMenu,
      thumb(ctx, w, h) {
        const cols = 5, rows = 4;
        const cell = Math.min((w - 40) / cols, (h - 40) / rows);
        const ox = (w - cell * cols) / 2, oy = (h - cell * rows) / 2;
        const maze = makeMaze(cols, rows);
        ctx.strokeStyle = "#a54df0";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.rect(ox, oy, cell * cols, cell * rows);
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
          const px = ox + x * cell, py = oy + y * cell;
          if (x < cols - 1 && maze.right[y][x]) { ctx.moveTo(px + cell, py); ctx.lineTo(px + cell, py + cell); }
          if (y < rows - 1 && maze.down[y][x]) { ctx.moveTo(px, py + cell); ctx.lineTo(px + cell, py + cell); }
        }
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `${Math.floor(cell * 0.6)}px ${EMOJI_FONT}`;
        ctx.fillText("🦄", ox + cell / 2, oy + cell / 2 + 2);
        ctx.fillText("🌈", ox + cell * (cols - 0.5), oy + cell * (rows - 0.5) + 2);
      },
    },
  ];
})();
