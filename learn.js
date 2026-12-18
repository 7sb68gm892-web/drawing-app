/*
 * Learn: counting, letter sounds, patterns and a shape sorter.
 * Everything talks (the device's own voice), is timed, and gets harder
 * for each child as they get better, like the other games.
 */
(function () {
  "use strict";
  const K = window.GAME_KIT;
  const area = K.area;
  const shuffle = K.shuffle;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const PRAISE = ["Yes!", "Great job!", "You got it!", "Super!", "Awesome!", "Well done!", "Amazing!"];
  const ROUNDS = 5;

  // ---------- choosing a level ----------
  function learnMenu(game) {
    K.show();
    area.innerHTML = "";
    const wrap = el("div", "level-pick mazes");
    const mine = K.getLevel("learn-" + game.id, game.levels - 1);
    const go = el("button", "level-btn maze play-mine");
    go.append(el("span", "who", "▶️"), el("span", "num", String(mine + 1)));
    go.addEventListener("click", () => game.play(mine));
    wrap.append(go);
    for (let i = 0; i < game.levels; i++) {
      const b = el("button", "level-btn maze" + (i === mine ? " mine" : ""));
      b.append(el("span", "who", game.levelIcon(i)), el("span", "num", String(i + 1)));
      b.addEventListener("click", () => game.play(i));
      wrap.append(b);
    }
    area.append(wrap);
  }

  // ---------- end of a game: time, records and the next level ----------
  function finishGame(game, level, mistakes, allowedMistakes) {
    const ms = K.stopTimer();
    const info = K.record("learn-" + game.id + "-" + (level + 1), game.icon + " " + (level + 1), ms, mistakes);
    const max = game.levels - 1;
    const mine = K.getLevel("learn-" + game.id, max);
    let next = mine;
    if (level >= mine && mistakes <= allowedMistakes) next = Math.min(level + 1, max);
    else if (level === mine && mistakes > allowedMistakes * 4 + 3) next = Math.max(level - 1, 0);
    K.setLevel("learn-" + game.id, next);
    info.levelUp = next > mine;
    K.celebrate([
      ["🔁", "Play again", () => game.play(level)],
      ["▶️", "Next", () => game.play(next)],
      [game.icon, "Choose a level", () => learnMenu(game)],
    ], info);
    setTimeout(() => K.say(info.levelUp ? "Level up! You are getting so good at this!" : "You did it!"), 400);
  }

  // ---------- question and answer games ----------
  // game.round(level, n) gives { show, speak, choices: [{ content, right, wrong }], after, onRight }
  // or { show, speak, field(box, done) } for "tap the things" rounds.
  function quiz(game, level) {
    K.show();
    area.innerHTML = "";
    const box = el("div", "quiz");
    const dots = el("div", "progress quiz-dots");
    for (let i = 0; i < ROUNDS; i++) dots.append(el("i"));
    const prompt = el("div", "quiz-prompt");
    const again = el("button", "btn quiz-say", "🔊");
    again.setAttribute("aria-label", "Say it again");
    const answers = el("div", "quiz-choices");
    box.append(dots, prompt, answers, again);
    area.append(box);
    let n = 0, mistakes = 0, busy = false, current = null;
    again.addEventListener("click", () => current && K.say(current.speak));
    K.startTimer();

    function right(after, onRight, onPiece) {
      busy = true;
      K.happySound();
      const r = answers.getBoundingClientRect();
      K.burst(r.left + r.width / 2, r.top + r.height / 2, ["⭐", "✨", "💜"], 8);
      if (onRight) onRight();
      K.say(after || pick(PRAISE), () => setTimeout(next, 350), onPiece);
    }
    function next() {
      n++;
      dots.querySelectorAll("i").forEach((d, i) => d.classList.toggle("on", i < n));
      if (n >= ROUNDS) finishGame(game, level, mistakes, 1);
      else round();
    }
    function round() {
      busy = false;
      current = game.round(level, n);
      prompt.innerHTML = "";
      prompt.append(current.show);
      answers.innerHTML = "";
      answers.className = "quiz-choices";
      if (current.field) {
        answers.classList.add("field");
        current.field(answers, (after) => right(after));
      } else {
        for (const c of current.choices) {
          const b = el("button", "choice");
          if (typeof c.content === "string") b.textContent = c.content; else b.append(c.content);
          if (c.right) b.dataset.ok = "1";
          b.addEventListener("click", () => {
            if (busy) return;
            if (c.right) {
              b.classList.add("right");
              right(current.after, current.onRight, current.onPiece);
            } else {
              mistakes++;
              b.classList.remove("nope");
              void b.offsetWidth;
              b.classList.add("nope");
              K.chime([300, 240], 0.12);
              K.say(c.wrong || "Try again!");
            }
          });
          answers.append(b);
        }
      }
      setTimeout(() => K.say(current.speak), 250);
    }
    round();
  }

  // =====================================================================
  // 🔢 Counting
  // =====================================================================
  const THINGS = [
    ["🦄", "unicorn", "unicorns"], ["🐶", "puppy", "puppies"], ["🚗", "car", "cars"], ["🍓", "strawberry", "strawberries"],
    ["⭐", "star", "stars"], ["🦋", "butterfly", "butterflies"], ["🚒", "fire truck", "fire trucks"], ["🐱", "kitty", "kitties"],
    ["🎈", "balloon", "balloons"], ["🐠", "fish", "fish"], ["🧁", "cupcake", "cupcakes"], ["🚂", "train", "trains"],
    ["🐰", "bunny", "bunnies"], ["🦕", "dinosaur", "dinosaurs"], ["🌸", "flower", "flowers"], ["🚀", "rocket", "rockets"],
  ];
  const COUNT_MAX = [3, 4, 5, 6, 8, 10, 12, 15, 20];
  const NUM_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  // "One, two, three cars!": counting along, with the last number said once
  const countLine = (n, one, many) => (n === 1 ? `One ${one}!` :
    cap(NUM_WORDS.slice(1, n).join(", ")) + `, ${NUM_WORDS[n]} ${many}!`);

  function thingsBox(count, emoji) {
    const g = el("div", "count-things" + (count > 10 ? " many" : ""));
    for (let i = 0; i < count; i++) {
      const t = el("span", "thing", emoji);
      t.style.setProperty("--d", (Math.random() * 0.6).toFixed(2) + "s");
      g.append(t);
    }
    return g;
  }

  const COUNT = {
    id: "count", icon: "🔢", levels: COUNT_MAX.length,
    levelIcon: (i) => "1–" + COUNT_MAX[i],
    play: (level) => quiz(COUNT, level),
    round(level, n) {
      const max = COUNT_MAX[level];
      const [emoji, one, many] = pick(THINGS);
      const word = (k) => (k === 1 ? one : many);
      if (n % 2 === 0) {
        // How many are there?
        const count = rand(level < 2 ? 1 : Math.max(2, Math.ceil(max / 3)), max);
        const show = thingsBox(count, emoji);
        const options = new Set([count]);
        const howMany = level >= 4 ? 4 : 3;
        while (options.size < howMany) {
          const v = count + pick([-3, -2, -1, 1, 2, 3]);
          if (v >= 1 && v <= max + 2) options.add(v);
        }
        return {
          show,
          speak: `How many ${many}?`,
          choices: shuffle([...options]).map((v) => ({
            content: String(v),
            right: v === count,
            wrong: `Let's count again!`,
          })),
          after: [countLine(count, one, many), pick(PRAISE)],
          // each thing gets its number as it is said
          onPiece(i) {
            const t = show.querySelectorAll(".thing")[i];
            if (!t) return;
            t.classList.add("counted");
            t.dataset.n = i + 1;
          },
        };
      }
      // Tap this many
      const target = rand(1, max);
      const total = Math.min(target + rand(2, 4), 24);
      const show = el("div", "count-goal");
      show.append(el("b", "", String(target)), el("span", "", emoji));
      return {
        show,
        speak: `Tap ${NUM_WORDS[target]} ${word(target)}!`,
        field(box, done) {
          const g = thingsBox(total, emoji);
          g.classList.add("tap");
          let c = 0;
          g.querySelectorAll(".thing").forEach((t) => {
            t.addEventListener("click", () => {
              if (t.classList.contains("counted") || c >= target) return;
              c++;
              t.classList.add("counted");
              t.dataset.n = c;
              K.chime([520 + c * 40], 0.05);
              if (c === target) done([`${cap(NUM_WORDS[target])} ${word(target)}!`, pick(PRAISE)]);
              else K.say(cap(NUM_WORDS[c]) + "!");
            });
          });
          box.append(g);
        },
      };
    },
  };

  // =====================================================================
  // 🔤 Letter sounds
  // =====================================================================
  const WORDS = {
    A: [["🍎", "apple"], ["🐜", "ant"], ["✈️", "airplane"]], B: [["🦋", "butterfly"], ["🐻", "bear"], ["🎈", "balloon"], ["🍌", "banana"]],
    C: [["🐱", "cat"], ["🚗", "car"], ["🧁", "cupcake"], ["🥕", "carrot"]], D: [["🐶", "dog"], ["🦆", "duck"], ["🦕", "dinosaur"], ["🐬", "dolphin"]],
    E: [["🐘", "elephant"], ["🥚", "egg"]], F: [["🐟", "fish"], ["🐸", "frog"], ["🚒", "fire truck"], ["🌸", "flower"]],
    G: [["🍇", "grapes"], ["🦒", "giraffe"], ["🎁", "gift"]], H: [["🐴", "horse"], ["❤️", "heart"], ["🏠", "house"], ["🚁", "helicopter"]],
    I: [["🍦", "ice cream"], ["🏝️", "island"]], J: [["🧃", "juice"], ["👖", "jeans"]],
    K: [["🪁", "kite"], ["🐨", "koala"], ["🔑", "key"]], L: [["🦁", "lion"], ["🍋", "lemon"], ["🐞", "ladybug"], ["🍭", "lollipop"]],
    M: [["🌙", "moon"], ["🐵", "monkey"], ["🧜‍♀️", "mermaid"], ["🐭", "mouse"]], N: [["👃", "nose"], ["🥜", "nut"]],
    O: [["🐙", "octopus"], ["🦉", "owl"], ["🍊", "orange"]], P: [["🐧", "penguin"], ["🐷", "pig"], ["🍕", "pizza"], ["🦜", "parrot"]],
    Q: [["👸", "queen"]], R: [["🌈", "rainbow"], ["🚀", "rocket"], ["🐰", "rabbit"], ["🤖", "robot"]],
    S: [["⭐", "star"], ["☀️", "sun"], ["🐍", "snake"], ["🍓", "strawberry"]], T: [["🐢", "turtle"], ["🚂", "train"], ["🐯", "tiger"], ["🌳", "tree"]],
    U: [["☂️", "umbrella"], ["🦄", "unicorn"]], V: [["🎻", "violin"], ["🌋", "volcano"]],
    W: [["🐳", "whale"], ["🍉", "watermelon"], ["🐺", "wolf"]], Y: [["🪀", "yo-yo"], ["🧶", "yarn"]], Z: [["🦓", "zebra"]],
  };
  // letter sounds (the voice recordings turn these into the real sounds)
  const SOUNDS = {
    A: "ah", B: "buh", C: "kuh", D: "duh", E: "eh", F: "fff", G: "guh", H: "huh", I: "ih", J: "juh", K: "kuh", L: "lll", M: "mmm",
    N: "nnn", O: "aw", P: "puh", Q: "kwuh", R: "rrr", S: "sss", T: "tuh", U: "uh", V: "vvv", W: "wuh", Y: "yuh", Z: "zzz",
  };
  const letterQuestion = (L) => `${L}. ${L} says, ${SOUNDS[L]}. Which one starts with ${L}?`;
  const startsWith = (L, word) => `${cap(word)}! ${SOUNDS[L]}, ${SOUNDS[L]}, ${cap(word)} starts with ${L}!`;
  const thatsWord = (w) => `That's ${w}. Try again!`;
  const whichLetter = (word) => `${cap(word)}. Which letter does ${word} start with?`;
  const thatsLetter = (x) => `That's ${x}. ${x} says, ${SOUNDS[x]}. Try again!`;
  const SAME_SOUND = { C: "KQ", K: "CQ", Q: "CK" }; // never put these together
  const EASY = "ABCDFHMPST".split("");
  const ALL = Object.keys(WORDS);
  const LETTER_LEVELS = [
    { n: 2, set: EASY }, { n: 3, set: EASY }, { n: 3, set: ALL }, { n: 3, set: ALL, lower: true },
    { n: 4, set: ALL, lower: true }, { n: 3, set: ALL, rev: true }, { n: 4, set: ALL, rev: true, lower: true },
  ];
  function otherLetters(L, count, from) {
    const ok = from.filter((x) => x !== L && !(SAME_SOUND[L] || "").includes(x));
    return shuffle(ok.slice()).slice(0, count);
  }

  const LETTERS = {
    id: "letters", icon: "🔤", levels: LETTER_LEVELS.length,
    levelIcon: (i) => (LETTER_LEVELS[i].rev ? "🍎→" : "") + (LETTER_LEVELS[i].lower ? "a" : "A"),
    play: (level) => quiz(LETTERS, level),
    round(level) {
      const lv = LETTER_LEVELS[level];
      const L = pick(lv.set);
      const [emoji, word] = pick(WORDS[L]);
      const shown = (x) => (lv.lower ? x.toLowerCase() : x);
      if (!lv.rev) {
        const others = otherLetters(L, lv.n - 1, ALL).map((x) => pick(WORDS[x]));
        return {
          show: el("div", "big-letter", shown(L) + (lv.lower ? "" : " " + L.toLowerCase())),
          speak: letterQuestion(L),
          choices: shuffle([[emoji, word, true]].concat(others.map(([e, w]) => [e, w, false]))).map(([e, w, ok]) => ({
            content: e, right: ok, wrong: thatsWord(w),
          })),
          after: startsWith(L, word),
        };
      }
      const others = otherLetters(L, lv.n - 1, lv.set);
      return {
        show: el("div", "big-letter pic", emoji),
        speak: whichLetter(word),
        choices: shuffle([L].concat(others)).map((x) => ({
          content: shown(x), right: x === L, wrong: thatsLetter(x),
        })),
        after: `Yes! ${cap(word)} starts with ${L}!`,
      };
    },
  };

  // =====================================================================
  // 🔁 Patterns
  // =====================================================================
  const PATTERN_SETS = [
    ["🔴", "🟡", "🔵", "🟢", "🟣"], ["🦄", "🌈", "⭐", "💖", "🦋"], ["🚗", "🚒", "🚂", "🚀", "🚁"],
    ["🍓", "🍌", "🍇", "🍊", "🥝"], ["🐶", "🐱", "🐰", "🐸", "🐻"], ["🌸", "🌻", "🌷", "🍀", "🌺"],
  ];
  const PATTERN_LEVELS = [
    { units: ["AB"], n: 2 }, { units: ["AB"], n: 3 }, { units: ["AB", "ABC"], n: 3 },
    { units: ["AAB", "ABB", "ABC"], n: 3 }, { units: ["AABB", "ABC", "AAB", "ABB"], n: 3 },
    { units: ["AB", "ABC", "AAB", "ABB", "AABB"], n: 4, gap: true }, { units: ["ABCD", "AABB", "ABBC", "AABC"], n: 4, gap: true },
  ];
  const PATTERNS = {
    id: "patterns", icon: "🔁", levels: PATTERN_LEVELS.length,
    levelIcon: (i) => ["🔴🔵", "🔴🔵", "🔴🟡🔵", "🔴🔴🔵", "🔴🔴🔵🔵", "🔴❓🔵", "🔴🟡🔵🟢"][i],
    play: (level) => quiz(PATTERNS, level),
    round(level) {
      const lv = PATTERN_LEVELS[level];
      const unit = pick(lv.units);
      const set = shuffle(pick(PATTERN_SETS).slice());
      const map = {};
      "ABCD".split("").forEach((ch, i) => (map[ch] = set[i]));
      const reps = unit.length <= 2 ? 3 : 2;
      const seq = [];
      for (let r = 0; r < reps + 1; r++) for (const ch of unit) seq.push(map[ch]);
      let shownLen, gapAt = -1, answer;
      if (lv.gap && Math.random() < 0.5) {
        shownLen = unit.length * reps;
        gapAt = rand(unit.length, shownLen - 1);
        answer = seq[gapAt];
      } else {
        shownLen = unit.length * reps - rand(0, unit.length - 1);
        answer = seq[shownLen];
      }
      const row = el("div", "pattern-row");
      const slots = [];
      for (let i = 0; i < shownLen + (gapAt < 0 ? 1 : 0); i++) {
        const s = el("span", "pat", i === gapAt || i === shownLen ? "❓" : seq[i]);
        if (i === gapAt || i === shownLen) s.classList.add("ask");
        slots.push(s);
        row.append(s);
      }
      const used = [...new Set(unit.split("").map((ch) => map[ch]))];
      const opts = new Set([answer]);
      for (const x of shuffle(used.concat(set))) if (opts.size < lv.n) opts.add(x);
      return {
        show: row,
        speak: gapAt >= 0 ? "What is missing?" : "What comes next?",
        choices: shuffle([...opts]).map((x) => ({ content: x, right: x === answer, wrong: "Hmm, look at the pattern again!" })),
        onRight() {
          const s = slots.find((x) => x.classList.contains("ask"));
          s.textContent = answer;
          s.classList.remove("ask");
          slots.forEach((x, i) => setTimeout(() => x.classList.add("hop"), i * 120));
        },
      };
    },
  };

  // =====================================================================
  // 🔷 Shape sorter: drag each shape into its hole
  // =====================================================================
  function starPoints(n, R, r) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const rad = i % 2 ? r : R, a = -Math.PI / 2 + (i * Math.PI) / n;
      p.push((50 + rad * Math.cos(a)).toFixed(1) + "," + (52 + rad * Math.sin(a)).toFixed(1));
    }
    return p.join(" ");
  }
  function hexPoints() {
    const p = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      p.push((50 + 46 * Math.cos(a)).toFixed(1) + "," + (50 + 46 * Math.sin(a)).toFixed(1));
    }
    return p.join(" ");
  }
  const SHAPES = {
    circle: { name: "circle", svg: '<circle cx="50" cy="50" r="45"/>' },
    square: { name: "square", svg: '<rect x="8" y="8" width="84" height="84" rx="4"/>' },
    triangle: { name: "triangle", svg: '<polygon points="50,6 95,90 5,90"/>' },
    star: { name: "star", svg: `<polygon points="${starPoints(5, 48, 21)}"/>` },
    heart: { name: "heart", svg: '<path d="M50,90 C8,62 4,36 18,22 C30,10 46,16 50,30 C54,16 70,10 82,22 C96,36 92,62 50,90 Z"/>' },
    rectangle: { name: "rectangle", svg: '<rect x="3" y="25" width="94" height="50" rx="4"/>' },
    oval: { name: "oval", svg: '<ellipse cx="50" cy="50" rx="46" ry="30"/>' },
    diamond: { name: "diamond", svg: '<polygon points="50,3 88,50 50,97 12,50"/>' },
    hexagon: { name: "hexagon", svg: `<polygon points="${hexPoints()}"/>` },
  };
  const SHAPE_COLORS = ["#ff4d6d", "#ff9f1c", "#ffd60a", "#4cd964", "#3b8bff", "#a259ff", "#ff7ac8", "#2ec4b6"];
  const SORT_LEVELS = [
    { kinds: ["circle", "square", "triangle"] },
    { kinds: ["circle", "square", "triangle", "star"] },
    { kinds: ["circle", "square", "triangle", "star", "heart"] },
    { kinds: ["circle", "square", "triangle", "star", "heart", "rectangle"] },
    { kinds: ["circle", "square", "triangle", "star", "heart", "rectangle", "oval"] },
    { kinds: ["circle", "square", "triangle", "star", "heart", "rectangle", "oval", "diamond", "hexagon"].slice(0, 8) },
    { kinds: ["circle", "square", "triangle", "star"], sizes: true },
    { kinds: ["circle", "square", "triangle", "star", "heart", "oval"], sizes: true },
  ];
  const svgShape = (kind, fill, stroke, dashed) =>
    `<svg viewBox="0 0 100 100"><g fill="${fill}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"${dashed ? ' stroke-dasharray="9 7"' : ""}>${SHAPES[kind].svg}</g></svg>`;

  function sorterGame(level) {
    K.show();
    area.innerHTML = "";
    const lv = SORT_LEVELS[level];
    const board = el("div", "sorter");
    area.append(board);
    const r = area.getBoundingClientRect();
    const W = r.width, H = r.height;
    const items = [];
    for (const kind of lv.kinds) {
      if (lv.sizes) { items.push({ kind, big: true }); items.push({ kind, big: false }); } else items.push({ kind, big: true });
    }
    const n = items.length;
    const cols = Math.min(n, n > 8 ? 5 : 4), rows = Math.ceil(n / cols);
    const S = Math.min(((W * 0.94) / cols) * 0.78, ((H * 0.5) / rows) * 0.82, 150);
    const size = (it) => (it.big ? S : S * 0.6);
    // holes in a grid on the top half, in a muddled order
    shuffle(items.slice()).forEach((it, i) => {
      const cx = (W / cols) * ((i % cols) + 0.5) + (Math.floor(i / cols) === rows - 1 ? (W / cols) * (cols - (n - cols * (rows - 1))) / 2 : 0);
      const cy = ((H * 0.52) / rows) * (Math.floor(i / cols) + 0.5);
      const s = size(it);
      const hole = el("div", "hole");
      hole.innerHTML = svgShape(it.kind, "#efe3fb", "#b48be0", true);
      Object.assign(hole.style, { left: cx - s / 2 + "px", top: cy - s / 2 + "px", width: s + "px", height: s + "px" });
      board.append(hole);
      it.hole = { el: hole, cx, cy };
    });
    // pieces scattered along the bottom
    const spots = [];
    const bottom = H * 0.56;
    shuffle(items.slice()).forEach((it, i) => {
      const s = size(it);
      let x, y, tries = 0;
      do {
        x = rand(4, Math.max(5, Math.floor(W - s - 4)));
        y = rand(Math.floor(bottom), Math.max(Math.floor(bottom) + 1, Math.floor(H - s - 4)));
        tries++;
      } while (tries < 60 && spots.some(([a, b, c]) => Math.abs(a - x) < (c + s) / 2 && Math.abs(b - y) < (c + s) / 2));
      spots.push([x, y, s]);
      const color = SHAPE_COLORS[i % SHAPE_COLORS.length];
      const p = el("div", "piece");
      p.innerHTML = svgShape(it.kind, color, "rgba(0,0,0,.25)");
      Object.assign(p.style, { left: x + "px", top: y + "px", width: s + "px", height: s + "px" });
      board.append(p);
      it.piece = p;
      it.home = [x, y];
      drag(it);
    });

    let placed = 0, mistakes = 0, started = false, z = 5;
    function drag(it) {
      const p = it.piece;
      let dx = 0, dy = 0, moving = false;
      p.addEventListener("pointerdown", (e) => {
        if (it.done) return;
        e.preventDefault();
        if (!started) { started = true; K.startTimer(); }
        try { p.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        moving = true;
        p.style.zIndex = ++z;
        p.classList.add("lifted");
        dx = e.clientX - p.offsetLeft;
        dy = e.clientY - p.offsetTop;
        K.say(shapeName(it.kind, !(it.big || !lv.sizes)));
      });
      p.addEventListener("pointermove", (e) => {
        if (!moving) return;
        p.style.left = e.clientX - dx + "px";
        p.style.top = e.clientY - dy + "px";
      });
      const drop = () => {
        if (!moving) return;
        moving = false;
        p.classList.remove("lifted");
        const s = size(it);
        const cx = p.offsetLeft + s / 2, cy = p.offsetTop + s / 2;
        const near = items.find((o) => !o.filled && Math.hypot(o.hole.cx - cx, o.hole.cy - cy) < Math.max(36, size(o) * 0.45));
        if (!near) return;
        if (near.kind === it.kind && near.big === it.big) {
          it.done = true;
          near.filled = true;
          p.classList.add("placed");
          p.style.left = near.hole.cx - s / 2 + "px";
          p.style.top = near.hole.cy - s / 2 + "px";
          near.hole.el.classList.add("filled");
          K.happySound();
          const br = p.getBoundingClientRect();
          K.burst(br.left + br.width / 2, br.top + br.height / 2, ["✨", "⭐"], 6);
          placed++;
          if (placed === n) setTimeout(() => finishGame(SORTER, level, mistakes, 1), 300);
        } else {
          mistakes++;
          K.chime([300, 240], 0.12);
          K.say(oops(near.kind === it.kind ? (it.big ? "too big" : "too small") : "not a " + SHAPES[near.kind].name));
          p.classList.add("back");
          p.style.left = it.home[0] + "px";
          p.style.top = it.home[1] + "px";
          setTimeout(() => p.classList.remove("back"), 350);
        }
      };
      p.addEventListener("pointerup", drop);
      p.addEventListener("pointercancel", drop);
    }
    setTimeout(() => K.say(lv.sizes ? SORT_INTRO_SIZES : SORT_INTRO), 300);
  }
  const shapeName = (kind, little) => cap((little ? "little " : "") + SHAPES[kind].name) + "!";
  const oops = (what) => `Oops, that hole is ${what}. Try another one!`;
  const SORT_INTRO = "Put each shape in its matching hole!";
  const SORT_INTRO_SIZES = "Put each shape in its hole. Big shapes in big holes, little shapes in little holes!";
  const SORTER = {
    id: "shapes", icon: "🔷", levels: SORT_LEVELS.length,
    levelIcon: (i) => (SORT_LEVELS[i].sizes ? "🔷🔹 " : "🔷 ") + SORT_LEVELS[i].kinds.length * (SORT_LEVELS[i].sizes ? 2 : 1),
    play: sorterGame,
  };

  // ---------- everything these games can say (tools/make-voice.py records it) ----------
  function allLines() {
    const out = PRAISE.concat([
      "Try again!", "Let's count again!", "Level up! You are getting so good at this!", "You did it!",
      "What is missing?", "What comes next?", "Hmm, look at the pattern again!", SORT_INTRO, SORT_INTRO_SIZES,
    ]);
    for (const [, one, many] of THINGS) {
      out.push(`How many ${many}?`);
      for (let n = 1; n <= 20; n++) {
        const w = n === 1 ? one : many;
        out.push(`Tap ${NUM_WORDS[n]} ${w}!`, countLine(n, one, many), `${cap(NUM_WORDS[n])} ${w}!`, cap(NUM_WORDS[n]) + "!");
      }
    }
    for (const L of ALL) {
      out.push(letterQuestion(L), thatsLetter(L));
      for (const [, word] of WORDS[L]) out.push(startsWith(L, word), thatsWord(word), whichLetter(word), `Yes! ${cap(word)} starts with ${L}!`);
    }
    for (const kind of Object.keys(SHAPES)) {
      out.push(shapeName(kind, false), shapeName(kind, true), oops("not a " + SHAPES[kind].name));
    }
    out.push(oops("too big"), oops("too small"));
    return out;
  }
  window.VOICE_LINES = (window.VOICE_LINES || []).concat(allLines);

  // ---------- home screen tiles ----------
  const textThumb = (lines) => (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#fff4fb");
    g.addColorStop(1, "#f1e8ff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    lines.forEach(([text, size, y, color]) => {
      ctx.font = `800 ${Math.floor(h * size)}px ${color ? "system-ui, sans-serif" : K.EMOJI_FONT}`;
      ctx.fillStyle = color || "#000";
      ctx.fillText(text, w / 2, h * y);
    });
  };
  window.LEARN = [
    { id: "learn-count", label: "🔢 1 2 3", open: () => learnMenu(COUNT),
      thumb: textThumb([["1 2 3", 0.26, 0.3, "#8a3fd6"], ["🦄🦄🦄", 0.24, 0.68]]) },
    { id: "learn-letters", label: "🔤 A 🍎", open: () => learnMenu(LETTERS),
      thumb: textThumb([["B b", 0.3, 0.3, "#e0559c"], ["🦋 🐻 🎈", 0.22, 0.7]]) },
    { id: "learn-patterns", label: "🔁 🔴🔵", open: () => learnMenu(PATTERNS),
      thumb: textThumb([["🔴🔵🔴🔵❓", 0.17, 0.35], ["🚗🚒🚗🚒❓", 0.17, 0.68]]) },
    { id: "learn-shapes", label: "🔷 ⭐ ❤️", open: () => learnMenu(SORTER),
      thumb(ctx, w, h) {
        textThumb([])(ctx, w, h);
        const draw = (kind, x, y, s, fill, stroke, dash) => {
          ctx.save();
          ctx.translate(x - s / 2, y - s / 2);
          ctx.scale(s / 100, s / 100);
          ctx.lineWidth = 6;
          ctx.fillStyle = fill;
          ctx.strokeStyle = stroke;
          ctx.setLineDash(dash ? [10, 8] : []);
          const d = { circle: "M5,50 a45,45 0 1 0 90,0 a45,45 0 1 0 -90,0 Z", square: "M8,8 L92,8 L92,92 L8,92 Z", triangle: "M50,6 L95,90 L5,90 Z" }[kind];
          const p = new Path2D(d);
          ctx.fill(p);
          ctx.stroke(p);
          ctx.restore();
        };
        const s = h * 0.32;
        ["circle", "square", "triangle"].forEach((k, i) => draw(k, w * (0.25 + i * 0.25), h * 0.3, s, "#efe3fb", "#b48be0", true));
        draw("square", w * 0.3, h * 0.72, s, "#3b8bff", "rgba(0,0,0,.25)");
        draw("triangle", w * 0.52, h * 0.74, s, "#ffd60a", "rgba(0,0,0,.25)");
        draw("circle", w * 0.75, h * 0.3, s, "#ff4d6d", "rgba(0,0,0,.25)");
      } },
  ];
})();
