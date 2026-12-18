/*
 * My art: every picture in one place (also ones that were cleared with 🗑️),
 * and from any picture: keep drawing, make a jigsaw puzzle, make it come
 * alive, or save it. Plus stories: three pictures, each with her voice.
 * Everything stays on this device.
 */
(function () {
  "use strict";
  const K = window.GAME_KIT;
  const S = new Proxy({}, { get: (_, k) => window.STUDIO[k] }); // set up by app.js
  const area = K.area;
  const shuffle = K.shuffle;
  const rand = (a, b) => a + Math.random() * (b - a);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const button = (emoji, label, fn, cls) => {
    const b = el("button", "btn" + (cls ? " " + cls : ""), emoji);
    b.setAttribute("aria-label", label);
    b.addEventListener("click", fn);
    return b;
  };

  // ---------- finding the pictures ----------
  const times = () => { try { return JSON.parse(localStorage.getItem("art-times") || "{}"); } catch (e) { return {}; } };
  const isSpecial = (k) => /^(archive-|story-|audio-)/.test(k);

  function hasInk(img) {
    const c = document.createElement("canvas");
    c.width = 80;
    c.height = 60;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0, 80, 60);
    const d = x.getImageData(0, 0, 80, 60).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 20) return true;
    return false;
  }

  // all pictures with something drawn on them, newest first
  async function listArt() {
    const keys = await S.store.keys();
    const t = times();
    const out = [];
    for (const key of keys) {
      if (typeof key !== "string" || key.startsWith("story-") || key.startsWith("audio-") || key.startsWith("lines-")) continue;
      if (key.startsWith("archive-")) {
        const [, ts, ...rest] = key.split("-");
        out.push({ key, archived: true, pageId: rest.join("-"), t: Number(ts) || 0 });
      } else out.push({ key, archived: false, pageId: key, t: t[key] || 0 });
    }
    out.sort((a, b) => b.t - a.t);
    return out;
  }

  // the picture with its outlines, on white (or see-through, for making it come alive)
  async function render(item, w, h, seeThrough) {
    const blob = await S.store.get(item.key);
    const img = await S.blobToImage(blob);
    if (!img) return null;
    if (!item.archived && !hasInk(img)) return null;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (!seeThrough) {
      x.fillStyle = "#fff";
      x.fillRect(0, 0, w, h);
    }
    x.drawImage(img, 0, 0, w, h);
    if (!item.archived) {
      const page = S.findPage(item.pageId);
      if (page && page.ready) await page.ready;
      if (page) {
        const step = page.lesson ? Number(localStorage.getItem("step-" + page.id)) || 0 : undefined;
        window.renderPage(x, page, w, h, step);
      }
    }
    if (seeThrough) {
      // make the white paper see-through so only her drawing is left
      const d = x.getImageData(0, 0, w, h);
      const p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        if (p[i] > 238 && p[i + 1] > 238 && p[i + 2] > 238) p[i + 3] = 0;
      }
      x.putImageData(d, 0, 0);
    }
    return c;
  }

  function dateLabel(t) {
    if (!t) return "";
    const d = new Date(t), now = new Date();
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(now) - day(d)) / 86400000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }
  const pageEmoji = (id) => {
    if (id === "blank") return "🖍️";
    const p = S.findPage(id);
    return p ? p.label.replace(/^✏️/, "") : "🖍️";
  };

  function artTile(onClick) {
    const b = el("button", "tile");
    const c = document.createElement("canvas");
    c.width = 400;
    c.height = 300;
    const label = el("span", "label");
    b.append(c, label);
    b.addEventListener("click", onClick);
    return { b, c, label };
  }

  // ---------- the My art screen ----------
  async function buildGallery(tiles) {
    // stories first
    const sh = el("h3", "section", "📖 Stories");
    tiles.append(sh);
    const nt = artTile(() => storyEditor(newStory()));
    nt.label.textContent = "➕ 📖";
    drawNewStoryThumb(nt.c);
    tiles.append(nt.b);
    for (const st of stories().slice().reverse()) {
      const t = artTile(() => storyEditor(st.id));
      t.label.textContent = "📖 " + dateLabel(st.t);
      tiles.append(t.b);
      storyThumb(st.id, t.c);
    }
    const h = el("h3", "section", "🖼️ My pictures");
    tiles.append(h);
    const list = await listArt();
    let shown = 0;
    for (const item of list) {
      const t = artTile(() => viewer(item));
      t.label.textContent = pageEmoji(item.pageId) + " " + dateLabel(item.t);
      tiles.append(t.b);
      render(item, 400, 300).then((pic) => {
        if (!pic) { t.b.remove(); return; }
        t.c.getContext("2d").drawImage(pic, 0, 0);
      });
      shown++;
    }
    if (!shown) {
      const e = el("div", "art-empty", "🎨 ➡️ 🖼️");
      tiles.append(e);
    }
  }

  function coverThumb(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#fff0f8");
    g.addColorStop(1, "#ece2ff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${Math.floor(h * 0.4)}px ${K.EMOJI_FONT}`;
    ctx.fillText("🖼️", w / 2, h / 2);
    // show her newest picture in a frame
    listArt().then(async (list) => {
      for (const item of list.slice(0, 6)) {
        const pic = await render(item, 400, 300);
        if (!pic) continue;
        ctx.fillStyle = "#f6c56b";
        ctx.fillRect(w * 0.1, h * 0.08, w * 0.8, h * 0.84);
        ctx.fillStyle = "#fff";
        ctx.fillRect(w * 0.14, h * 0.13, w * 0.72, h * 0.74);
        ctx.drawImage(pic, w * 0.15, h * 0.14, w * 0.7, h * 0.72);
        return;
      }
    });
  }

  // ---------- one picture, big, with things to do ----------
  async function viewer(item) {
    K.show();
    area.innerHTML = "";
    const pic = await render(item, 800, 600);
    if (!pic) { S.showMenu(); return; }
    const box = el("div", "viewer");
    const img = el("img", "viewer-img");
    const url = pic.toDataURL("image/png");
    img.src = url;
    const row = el("div", "viewer-actions");
    if (!item.archived) row.append(button("✏️", "Keep drawing", () => S.openPage(item.pageId)));
    row.append(
      button("🧩", "Make a puzzle", () => puzzleGame(item, pic, null)),
      button("💃", "Make it come alive", () => animate(item)),
      button("📷", "Save picture", () => S.saveImage(url)),
      button("🗑️", "Throw away", () => askSure(() => {
        S.store.del(item.key).then(() => {
          if (!item.archived) {
            const t = times();
            delete t[item.key];
            localStorage.setItem("art-times", JSON.stringify(t));
          }
          S.showMenu();
        });
      }))
    );
    box.append(img, row);
    area.append(box);
  }

  function askSure(onYes) {
    const o = el("div", "win");
    o.append(el("div", "win-big", "🗑️❓"));
    const row = el("div", "win-row");
    row.append(button("✅", "Yes", () => { o.remove(); onYes(); }), button("❌", "No", () => o.remove()));
    o.append(row);
    area.append(o);
  }

  // =====================================================================
  // 🧩 Jigsaw puzzle from a picture
  // =====================================================================
  const PUZZLE_LEVELS = [[2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [6, 4], [6, 5]];

  // one side of a piece: flat, or with a knob going out (s = 1) or in (s = -1)
  function side(ctx, x0, y0, x1, y1, s, tab) {
    if (!s) { ctx.lineTo(x1, y1); return; }
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    const nx = (dy / len) * s, ny = (-dx / len) * s; // pointing out of the piece
    const P = (t, n) => [x0 + dx * t + nx * n, y0 + dy * t + ny * n];
    ctx.lineTo(...P(0.36, 0));
    ctx.bezierCurveTo(...P(0.44, 0), ...P(0.3, tab), ...P(0.5, tab));
    ctx.bezierCurveTo(...P(0.7, tab), ...P(0.56, 0), ...P(0.64, 0));
    ctx.lineTo(x1, y1);
  }

  function puzzleGame(item, pic, levelArg) {
    K.show();
    area.innerHTML = "";
    const max = PUZZLE_LEVELS.length - 1;
    const level = levelArg == null ? K.getLevel("puzzle", max) : levelArg;
    const [cols, rows] = PUZZLE_LEVELS[level];
    const r = area.getBoundingClientRect();
    const W = r.width, H = r.height;
    const wide = W / H > 1.15;
    const bw = wide ? Math.min(W * 0.56, H * 0.92 * (4 / 3)) : Math.min(W * 0.94, H * 0.55 * (4 / 3));
    const bh = bw * 0.75;
    const bx = (W - bw) / 2, by = wide ? (H - bh) / 2 : 6;
    const cw = bw / cols, ch = bh / rows;
    const tab = Math.min(cw, ch) * 0.2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const wrap = el("div", "pz");
    const board = el("canvas", "pz-board");
    board.width = bw * dpr;
    board.height = bh * dpr;
    Object.assign(board.style, { left: bx + "px", top: by + "px", width: bw + "px", height: bh + "px" });
    const bctx = board.getContext("2d");
    bctx.globalAlpha = 0.22;
    bctx.drawImage(pic, 0, 0, board.width, board.height);
    wrap.append(board);
    area.append(wrap);

    // which way each knob goes
    const across = [], down = [];
    for (let y = 0; y < rows; y++) {
      across.push([]);
      down.push([]);
      for (let x = 0; x < cols; x++) {
        across[y].push(Math.random() < 0.5 ? 1 : -1); // right side of (x, y)
        down[y].push(Math.random() < 0.5 ? 1 : -1); // bottom side of (x, y)
      }
    }
    const piecePath = (ctx, x, y) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      side(ctx, 0, 0, cw, 0, y === 0 ? 0 : -down[y - 1][x], tab);
      side(ctx, cw, 0, cw, ch, x === cols - 1 ? 0 : across[y][x], tab);
      side(ctx, cw, ch, 0, ch, y === rows - 1 ? 0 : down[y][x], tab);
      side(ctx, 0, ch, 0, 0, x === 0 ? 0 : -across[y][x - 1], tab);
      ctx.closePath();
    };

    const pw = cw + tab * 2, ph = ch + tab * 2;
    const pieces = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const c = el("canvas", "pz-piece");
        c.width = Math.ceil(pw * dpr);
        c.height = Math.ceil(ph * dpr);
        c.style.width = pw + "px";
        c.style.height = ph + "px";
        const ctx = c.getContext("2d", { willReadFrequently: true });
        ctx.scale(dpr, dpr);
        ctx.translate(tab, tab);
        piecePath(ctx, x, y);
        ctx.save();
        ctx.clip();
        ctx.drawImage(pic, 0, 0, pic.width, pic.height, -x * cw, -y * ch, bw, bh);
        ctx.restore();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "rgba(255,255,255,.9)";
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(120,60,160,.45)";
        ctx.stroke();
        const p = { c, ctx, tx: bx + x * cw - tab, ty: by + y * ch - tab, done: false };
        c.dataset.cell = x + "," + y;
        // scatter around the board
        if (wide) {
          const left = Math.random() < 0.5;
          const room = Math.max(0, bx - pw);
          p.x = left ? rand(0, room + pw * 0.15) : W - pw - rand(0, room + pw * 0.15);
          p.y = rand(0, H - ph);
        } else {
          p.x = rand(0, W - pw);
          p.y = rand(Math.min(by + bh + 4, H - ph), H - ph);
        }
        c.style.left = p.x + "px";
        c.style.top = p.y + "px";
        wrap.append(c);
        pieces.push(p);
      }
    }
    shuffle(pieces).forEach((p, i) => (p.c.style.zIndex = 10 + i));

    let held = null, offX = 0, offY = 0, z = 100, placed = 0, started = false;
    const hit = (p, cx, cy) => {
      const lx = cx - p.x, ly = cy - p.y;
      if (lx < 0 || ly < 0 || lx >= pw || ly >= ph) return false;
      return p.ctx.getImageData(Math.floor(lx * dpr), Math.floor(ly * dpr), 1, 1).data[3] > 10;
    };
    wrap.addEventListener("pointerdown", (e) => {
      const rr = wrap.getBoundingClientRect();
      const cx = e.clientX - rr.left, cy = e.clientY - rr.top;
      const loose = pieces.filter((p) => !p.done).sort((a, b) => Number(b.c.style.zIndex) - Number(a.c.style.zIndex));
      held = loose.find((p) => hit(p, cx, cy)) || null;
      if (!held) return;
      e.preventDefault();
      if (!started) { started = true; K.startTimer(); }
      try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      offX = cx - held.x;
      offY = cy - held.y;
      held.c.style.zIndex = ++z;
      held.c.classList.add("lifted");
    });
    wrap.addEventListener("pointermove", (e) => {
      if (!held) return;
      const rr = wrap.getBoundingClientRect();
      held.x = e.clientX - rr.left - offX;
      held.y = e.clientY - rr.top - offY;
      held.c.style.left = held.x + "px";
      held.c.style.top = held.y + "px";
    });
    const drop = () => {
      if (!held) return;
      const p = held;
      held = null;
      p.c.classList.remove("lifted");
      if (Math.hypot(p.x - p.tx, p.y - p.ty) < Math.max(cw, ch) * 0.3) {
        p.done = true;
        p.x = p.tx;
        p.y = p.ty;
        p.c.style.left = p.x + "px";
        p.c.style.top = p.y + "px";
        p.c.style.zIndex = 2;
        p.c.classList.add("placed");
        K.chime([660 + placed * 25], 0.06);
        placed++;
        if (placed === pieces.length) win();
      }
    };
    wrap.addEventListener("pointerup", drop);
    wrap.addEventListener("pointercancel", drop);

    function win() {
      bctx.globalAlpha = 1;
      bctx.drawImage(pic, 0, 0, board.width, board.height);
      board.style.zIndex = 50;
      const ms = K.stopTimer();
      const n = cols * rows;
      const info = K.record("puzzle-" + n, "🧩 " + n, ms);
      const mine = K.getLevel("puzzle", max);
      let next = mine;
      // a puzzle done in under about 12 seconds a piece moves her up
      if (level >= mine && ms < n * 12000) next = Math.min(level + 1, max);
      K.setLevel("puzzle", next);
      info.levelUp = next > mine;
      setTimeout(() => {
        K.celebrate([
          ["🔁", "Again", () => puzzleGame(item, pic, level)],
          ["➕", "More pieces", () => puzzleGame(item, pic, Math.min(Math.max(next, level + 1), max))],
          ["🖼️", "Back to the picture", () => viewer(item)],
        ], info);
        K.say("You did it!");
      }, 600);
    }
    K.say("Put the puzzle together!");
  }

  // =====================================================================
  // 💃 Make a picture come alive
  // =====================================================================
  const MOVES = [["🌀", "wiggle"], ["🎈", "float"], ["🦘", "bounce"], ["🔄", "spin"], ["💓", "beat"], ["🌈", "rainbow"], ["🎉", "party"]];
  const SCENES = ["sky", "night", "sea", "candy", "space"];
  async function animate(item) {
    K.show();
    area.innerHTML = "";
    const pic = await render(item, 800, 600, true);
    if (!pic) return;
    let scene = 0;
    const box = el("div", "alive scene-" + SCENES[0]);
    const actor = el("img", "actor wiggle");
    actor.src = pic.toDataURL("image/png");
    const sparkles = el("div", "sparkle-layer");
    box.append(actor, sparkles);
    const row = el("div", "alive-actions");
    for (const [emoji, move] of MOVES) {
      row.append(button(emoji, move, () => {
        actor.className = "actor " + move;
        K.chime([600 + Math.random() * 500, 900], 0.08);
      }));
    }
    row.append(button("✨", "sparkles", () => { sparkling = !sparkling; }));
    row.append(button("🏞️", "change background", () => {
      box.classList.remove("scene-" + SCENES[scene]);
      scene = (scene + 1) % SCENES.length;
      box.classList.add("scene-" + SCENES[scene]);
    }));
    row.append(button("🖼️", "Back to the picture", () => viewer(item)));
    area.append(box, row);
    let sparkling = true;
    const timer = setInterval(() => {
      if (!sparkling) return;
      const s = el("span", "sparkle", ["✨", "⭐", "💖", "🌟", "💫"][Math.floor(Math.random() * 5)]);
      s.style.left = rand(5, 95) + "%";
      s.style.top = rand(5, 90) + "%";
      s.style.fontSize = rand(18, 42) + "px";
      sparkles.append(s);
      setTimeout(() => s.remove(), 1400);
    }, 220);
    K.stopTimers.push(() => clearInterval(timer));
  }

  // =====================================================================
  // 📖 Stories: three pictures, each with her voice
  // =====================================================================
  const stories = () => { try { return JSON.parse(localStorage.getItem("stories") || "[]"); } catch (e) { return []; } };
  const saveStories = (list) => localStorage.setItem("stories", JSON.stringify(list));
  function newStory() {
    const id = String(Date.now());
    saveStories(stories().concat({ id, t: Date.now() }));
    return id;
  }
  const framePage = (id, n) => "story-" + id + "-" + n;
  const audioKey = (id, n) => "audio-" + id + "-" + n;
  const FRAME_WORDS = ["First…", "Then…", "The end!"];

  function drawNewStoryThumb(c) {
    const x = c.getContext("2d");
    x.fillStyle = "#fff6fb";
    x.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 3; i++) {
      x.fillStyle = "#fff";
      x.strokeStyle = "#d6a8ff";
      x.lineWidth = 6;
      x.beginPath();
      if (x.roundRect) x.roundRect(20 + i * 125, 80, 110, 140, 14); else x.rect(20 + i * 125, 80, 110, 140);
      x.fill();
      x.stroke();
      x.font = `48px ${K.EMOJI_FONT}`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(["1️⃣", "2️⃣", "3️⃣"][i], 75 + i * 125, 150);
    }
  }
  async function frameImage(id, n, w, h) {
    return render({ key: framePage(id, n), pageId: framePage(id, n), archived: false }, w, h);
  }
  async function storyThumb(id, c) {
    const x = c.getContext("2d");
    x.fillStyle = "#fff6fb";
    x.fillRect(0, 0, c.width, c.height);
    for (let n = 0; n < 3; n++) {
      x.fillStyle = "#fff";
      x.fillRect(12 + n * 128, 80, 120, 90);
      const pic = await frameImage(id, n, 240, 180);
      if (pic) x.drawImage(pic, 12 + n * 128, 80, 120, 90);
      x.strokeStyle = "#d6a8ff";
      x.lineWidth = 4;
      x.strokeRect(12 + n * 128, 80, 120, 90);
    }
  }

  const canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  let recorder = null;
  function stopRecording() {
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }

  async function storyEditor(id) {
    K.show();
    area.innerHTML = "";
    K.stopTimers.push(stopRecording);
    const box = el("div", "story");
    const top = el("div", "story-top");
    top.append(
      button("▶️", "Play the story", () => playStory(id), "story-play"),
      button("🗑️", "Throw away the story", () => askSure(async () => {
        for (let n = 0; n < 3; n++) { await S.store.del(framePage(id, n)); await S.store.del(audioKey(id, n)); }
        saveStories(stories().filter((s) => s.id !== id));
        S.showMenu();
      }))
    );
    const frames = el("div", "story-frames");
    box.append(top, frames);
    area.append(box);
    for (let n = 0; n < 3; n++) {
      const card = el("div", "story-card");
      const head = el("div", "story-num", ["1️⃣", "2️⃣", "3️⃣"][n] + " " + FRAME_WORDS[n]);
      const pic = el("button", "story-pic");
      const c = document.createElement("canvas");
      c.width = 400;
      c.height = 300;
      pic.append(c);
      pic.setAttribute("aria-label", "Draw picture " + (n + 1));
      pic.addEventListener("click", () => S.openPage(framePage(id, n), () => storyEditor(id)));
      const x = c.getContext("2d");
      x.fillStyle = "#fff";
      x.fillRect(0, 0, 400, 300);
      x.font = `90px ${K.EMOJI_FONT}`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText("🖍️", 200, 150);
      frameImage(id, n, 400, 300).then((img) => img && x.drawImage(img, 0, 0));
      const actions = el("div", "story-actions");
      const play = button("▶️", "Play voice", () => playVoice(id, n));
      play.classList.add("off");
      S.store.get(audioKey(id, n)).then((b) => b && play.classList.remove("off"));
      if (canRecord) {
        const rec = button("🎤", "Record your voice", () => toggleRecord(id, n, rec, play));
        actions.append(rec);
      }
      actions.append(play);
      card.append(head, pic, actions);
      frames.append(card);
    }
    K.say("Draw your story in three pictures, then tell it with the microphone!");
  }

  async function toggleRecord(id, n, btn, playBtn) {
    if (recorder && recorder.state === "recording") { stopRecording(); return; }
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      K.say("The microphone is not allowed.");
      return;
    }
    K.hush();
    const chunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => e.data && e.data.size && chunks.push(e.data);
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      btn.textContent = "🎤";
      btn.classList.remove("recording");
      clearTimeout(limit);
      const blob = new Blob(chunks, { type: (chunks[0] && chunks[0].type) || "audio/webm" });
      if (blob.size) S.store.put(audioKey(id, n), blob).then(() => playBtn.classList.remove("off"));
    };
    recorder.start();
    btn.textContent = "⏹️";
    btn.classList.add("recording");
    const limit = setTimeout(stopRecording, 30000); // 30 seconds at most
  }

  let playing = null;
  function stopVoice() { if (playing) { playing.pause(); playing = null; } }
  async function playVoice(id, n, onEnd) {
    stopVoice();
    const blob = await S.store.get(audioKey(id, n));
    if (!blob) { if (onEnd) setTimeout(onEnd, 3000); return; }
    const url = URL.createObjectURL(blob);
    const a = new Audio(url);
    a.muted = window.GAME_KIT.soundOff();
    playing = a;
    const done = () => { URL.revokeObjectURL(url); if (playing === a) playing = null; if (onEnd) onEnd(); };
    a.onended = done;
    a.onerror = done;
    a.play().catch(done);
  }

  async function playStory(id) {
    stopRecording();
    const show = el("div", "story-show");
    const img = el("img");
    const words = el("div", "story-words");
    const close = button("✖️", "Stop", () => { stopVoice(); run++; show.remove(); }, "story-close");
    show.append(img, words, close);
    area.append(show);
    let run = 0;
    const mine = ++run;
    K.stopTimers.push(stopVoice);
    for (let n = 0; n < 3; n++) {
      if (mine !== run) return;
      const pic = await frameImage(id, n, 800, 600);
      img.src = pic ? pic.toDataURL("image/png") : "";
      img.style.visibility = pic ? "visible" : "hidden";
      words.textContent = ["1️⃣", "2️⃣", "3️⃣"][n] + " " + FRAME_WORDS[n];
      show.classList.remove("turn");
      void show.offsetWidth;
      show.classList.add("turn");
      await new Promise((resolve) => playVoice(id, n, resolve));
      await new Promise((r) => setTimeout(r, 500));
    }
    if (mine !== run) return;
    words.textContent = "🎉 The end! 🎉";
    K.chime([523, 659, 784, 1047], 0.12);
    setTimeout(() => { if (mine === run) show.remove(); }, 2500);
  }

  // everything said here (tools/make-voice.py records it)
  window.VOICE_LINES = (window.VOICE_LINES || []).concat([
    "Put the puzzle together!", "You did it!", "The microphone is not allowed.",
    "Draw your story in three pictures, then tell it with the microphone!",
  ]);

  window.ART_KIT = { buildGallery, coverThumb };
})();
