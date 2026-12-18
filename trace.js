/*
 * Tracing pages: dotted letters, numbers, lines, shapes and pictures.
 * A green dot shows where to start each line.
 *
 * Letters are drawn on a grid 100 tall: 0 is the top line, 50 the middle
 * line and 100 the baseline (tails like the one on "y" go below 100).
 * Each path's "M" is where that stroke starts, in the order to write it.
 */
(function () {
  "use strict";
  const { circle, ellipse, heart, star, rect, sparkle, cloud } = window.SHAPES;

  const P_BOWL = "M0,100 L0,0 L35,0 Q65,0 65,27 Q65,54 35,54 L0,54";
  const GLYPHS = {
    A: { w: 70, d: "M35,0 L0,100 M35,0 L70,100 M14,62 L56,62" },
    B: { w: 65, d: "M0,0 L0,100 M0,0 L35,0 Q60,0 60,25 Q60,48 35,48 L0,48 M35,48 Q65,48 65,74 Q65,100 35,100 L0,100" },
    C: { w: 70, d: "M70,18 C55,-6 0,-6 0,50 C0,106 55,106 70,82" },
    D: { w: 65, d: "M0,0 L0,100 M0,0 L25,0 C82,0 82,100 25,100 L0,100" },
    E: { w: 60, d: "M0,0 L0,100 M0,0 L60,0 M0,50 L45,50 M0,100 L60,100" },
    F: { w: 60, d: "M0,0 L0,100 M0,0 L60,0 M0,50 L45,50" },
    G: { w: 72, d: "M70,18 C55,-6 0,-6 0,50 C0,106 72,106 72,60 L40,60" },
    H: { w: 65, d: "M0,0 L0,100 M65,0 L65,100 M0,50 L65,50" },
    I: { w: 40, d: "M20,0 L20,100 M0,0 L40,0 M0,100 L40,100" },
    J: { w: 55, d: "M55,0 L55,70 C55,105 5,105 0,75" },
    K: { w: 62, d: "M0,0 L0,100 M60,0 L0,58 M18,42 L62,100" },
    L: { w: 55, d: "M0,0 L0,100 L55,100" },
    M: { w: 80, d: "M0,100 L0,0 L40,70 L80,0 L80,100" },
    N: { w: 65, d: "M0,100 L0,0 L65,100 L65,0" },
    O: { w: 80, d: "M40,0 A40,50 0 1 0 40,100 A40,50 0 1 0 40,0" },
    P: { w: 65, d: P_BOWL },
    Q: { w: 80, d: "M40,0 A40,50 0 1 0 40,100 A40,50 0 1 0 40,0 M48,72 L80,105" },
    R: { w: 65, d: P_BOWL + " M30,54 L65,100" },
    S: { w: 65, d: "M63,15 C50,-5 2,-5 2,25 C2,50 65,45 65,75 C65,105 10,105 0,85" },
    T: { w: 70, d: "M0,0 L70,0 M35,0 L35,100" },
    U: { w: 65, d: "M0,0 L0,65 C0,108 65,108 65,65 L65,0" },
    V: { w: 70, d: "M0,0 L35,100 L70,0" },
    W: { w: 90, d: "M0,0 L22,100 L45,30 L68,100 L90,0" },
    X: { w: 65, d: "M0,0 L65,100 M65,0 L0,100" },
    Y: { w: 70, d: "M0,0 L35,50 L70,0 M35,50 L35,100" },
    Z: { w: 65, d: "M0,0 L65,0 L0,100 L65,100" },
    // lowercase letters (the middle line is 50; tails go down to about 145)
    a: { w: 48, d: "M45,62 C38,46 2,46 2,75 C2,104 38,104 45,88 M47,50 L47,100" },
    b: { w: 48, d: "M0,0 L0,100 M2,72 C10,45 48,45 48,75 C48,105 8,105 2,85" },
    c: { w: 44, d: "M44,58 C34,44 0,46 0,75 C0,104 34,106 44,92" },
    d: { w: 48, d: "M45,62 C38,46 2,46 2,75 C2,104 38,104 45,88 M47,0 L47,100" },
    e: { w: 46, d: "M2,76 L46,76 C46,46 2,44 2,75 C2,104 36,106 46,92" },
    f: { w: 42, d: "M42,8 C34,-4 14,0 14,20 L14,100 M0,52 L36,52" },
    g: { w: 48, d: "M45,62 C38,46 2,46 2,75 C2,104 38,104 45,88 M47,50 L47,128 C47,150 8,150 2,135" },
    h: { w: 50, d: "M0,0 L0,100 M0,75 C0,45 50,45 50,75 L50,100" },
    i: { w: 20, d: "M10,50 L10,100 M10,28 L10,29" },
    j: { w: 32, d: "M30,50 L30,128 C30,150 2,148 -4,135 M30,28 L30,29" },
    k: { w: 42, d: "M0,0 L0,100 M40,50 L0,80 M14,70 L42,100" },
    l: { w: 16, d: "M8,0 L8,100" },
    m: { w: 68, d: "M0,50 L0,100 M0,72 C0,44 34,44 34,72 L34,100 M34,72 C34,44 68,44 68,72 L68,100" },
    n: { w: 48, d: "M0,50 L0,100 M0,74 C0,44 48,44 48,74 L48,100" },
    o: { w: 48, d: "M24,50 A23,25 0 1 0 24,100 A23,25 0 1 0 24,50" },
    p: { w: 48, d: "M0,50 L0,145 M2,72 C10,45 48,45 48,75 C48,105 8,105 2,85" },
    q: { w: 48, d: "M45,62 C38,46 2,46 2,75 C2,104 38,104 45,88 M47,50 L47,145" },
    r: { w: 42, d: "M0,50 L0,100 M0,74 C2,50 30,44 42,56" },
    s: { w: 42, d: "M40,56 C30,44 2,46 4,62 C6,76 42,72 42,88 C42,104 6,106 0,92" },
    t: { w: 38, d: "M18,10 L18,100 M0,46 L38,46" },
    u: { w: 46, d: "M0,50 L0,80 C0,105 46,105 46,80 M46,50 L46,100" },
    v: { w: 48, d: "M0,50 L24,100 L48,50" },
    w: { w: 68, d: "M0,50 L16,100 L34,62 L52,100 L68,50" },
    x: { w: 44, d: "M0,50 L44,100 M44,50 L0,100" },
    y: { w: 52, d: "M0,50 L27,100 M52,50 L18,145" },
    z: { w: 44, d: "M0,50 L44,50 L0,100 L44,100" },
    // numbers
    1: { w: 40, d: "M6,22 L32,0 L32,100" },
    2: { w: 62, d: "M2,25 C5,-8 60,-8 60,28 C60,55 20,70 0,100 L62,100" },
    3: { w: 64, d: "M2,12 C20,-8 60,0 60,25 C60,45 40,50 25,50 C45,50 64,58 64,77 C64,105 15,108 0,88" },
    4: { w: 65, d: "M45,100 L45,0 L0,68 L65,68" },
    5: { w: 62, d: "M58,0 L8,0 L4,45 C25,30 62,38 62,70 C62,105 15,108 0,88" },
    6: { w: 60, d: "M55,8 C30,-8 0,10 0,62 C0,105 60,105 60,68 C60,35 10,35 2,62" },
    7: { w: 62, d: "M0,0 L62,0 L20,100" },
    8: { w: 64, d: "M32,50 C-5,42 2,0 32,0 C62,0 68,42 32,50 C-8,58 0,100 32,100 C64,100 72,58 32,50" },
    9: { w: 60, d: "M58,40 C50,62 0,62 0,30 C0,-8 58,-8 58,30 L58,100" },
    0: { w: 60, d: "M30,0 A30,50 0 1 0 30,100 A30,50 0 1 0 30,0" },
  };

  const ABC_PICTURES = {
    A: "🍎", B: "🦋", C: "🐱", D: "🐶", E: "🐘", F: "🐟", G: "🍇", H: "🐴", I: "🍦",
    J: "🧃", K: "🪁", L: "🦁", M: "🌙", N: "🪺", O: "🐙", P: "🐧", Q: "👸", R: "🌈",
    S: "⭐", T: "🐢", U: "☂️", V: "🎻", W: "🐳", X: "🦊", Y: "🪀", Z: "🦓",
  };

  // 3 rows of 3 letters, each with its picture
  function abcPage(letters) {
    return function (p) {
      const cap = 110;
      [175, 370, 565].forEach((base, row) => {
        p.lines(base, cap);
        for (let col = 0; col < 3; col++) {
          const ch = letters[row * 3 + col];
          if (!ch) continue;
          const cx = 135 + col * 265;
          p.write(ch, cx, base, cap, GLYPHS);
          p.emoji(ABC_PICTURES[ch.toUpperCase()], cx + 92, base - cap / 2, 54);
        }
      });
    };
  }

  // numbers with that many things to count underneath
  function numberPage(from, emoji, cap) {
    return function (p) {
      p.lines(200, cap);
      for (let i = 0; i < 5; i++) {
        const n = from + i;
        const cx = 95 + i * 152;
        p.write(String(n), cx, 200, cap, GLYPHS);
        for (let j = 0; j < n; j++) {
          const col = n > 5 ? (j < 5 ? -1 : 1) : 0;
          const r = j % 5;
          p.emoji(emoji, cx + col * 26, 260 + r * 66, n > 5 ? 44 : 52);
        }
      }
    };
  }

  // a shape with n equal sides, starting at the top
  function poly(cx, cy, r, n) {
    let d = "";
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      d += (i ? "L" : "M") + (cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }
  const S = { start: true };

  // words to trace, each with a picture
  function wordsPage(rows) {
    return function (p) {
      const cap = 110;
      [175, 370, 565].forEach((base, i) => {
        const [word, pic] = rows[i];
        p.lines(base, cap);
        p.write(word, 350, base, cap, GLYPHS);
        p.emoji(pic, 640, base - cap / 2, 84);
      });
    };
  }

  // a coloring page drawn as dots to trace
  function picturePage(id) {
    const src = window.COLORING_PAGES.find((pg) => pg.id === id);
    return (p) => src.draw(p);
  }

  const TRACE_PAGES = [
    {
      id: "trace-name",
      label: "Rhyan 💖",
      trace: true,
      draw(p) {
        p.emoji("👑", 60, 60, 60);
        p.emoji("🦄", 740, 60, 60);
        p.emoji("💖", 60, 540, 50);
        p.emoji("🦋", 740, 540, 50);
        // trace it
        p.lines(260, 160, 110, 690);
        p.write("Rhyan", 400, 260, 160, GLYPHS);
        // now try on your own
        p.lines(500, 130, 110, 690);
        p.emoji("✏️", 75, 440, 44);
      },
    },
    {
      id: "trace-name-alina",
      label: "Alina 🌸",
      trace: true,
      draw(p) {
        p.emoji("🧚‍♀️", 60, 60, 60);
        p.emoji("🌈", 740, 60, 60);
        p.emoji("🌸", 60, 540, 50);
        p.emoji("⭐", 740, 540, 50);
        // trace it
        p.lines(260, 160, 110, 690);
        p.write("Alina", 400, 260, 160, GLYPHS);
        // now try on your own
        p.lines(500, 130, 110, 690);
        p.emoji("✏️", 75, 440, 44);
      },
    },
    {
      id: "trace-name-ash",
      label: "Ash ⭐",
      trace: true,
      draw(p) {
        p.emoji("🦕", 60, 60, 60);
        p.emoji("🌟", 740, 60, 60);
        p.emoji("🐶", 60, 540, 50);
        p.emoji("🚀", 740, 540, 50);
        // trace it
        p.lines(260, 160, 110, 690);
        p.write("Ash", 400, 260, 160, GLYPHS);
        // now try on your own
        p.lines(500, 130, 110, 690);
        p.emoji("✏️", 75, 440, 44);
      },
    },
    {
      id: "trace-lines",
      label: "〰️",
      trace: true,
      draw(p) {
        const rows = [
          ["🐝", "🌸", "M120,80 L680,80"],
          ["🐠", "🫧", "M120,215 Q148,165 176,215 T232,215 T288,215 T344,215 T400,215 T456,215 T512,215 T568,215 T624,215 T680,215"],
          ["🦋", "🌺", "M120,385 L155,325 L190,385 L225,325 L260,385 L295,325 L330,385 L365,325 L400,385 L435,325 L470,385 L505,325 L540,385 L575,325 L610,385 L645,325 L680,385"],
          ["🐰", "🥕", "M120,530 A35,35 0 0 1 190,530 A35,35 0 0 1 260,530 A35,35 0 0 1 330,530 A35,35 0 0 1 400,530 A35,35 0 0 1 470,530 A35,35 0 0 1 540,530 A35,35 0 0 1 610,530 A35,35 0 0 1 680,530"],
        ];
        for (const [a, b, d] of rows) {
          const y = Number(d.split(",")[1].split(" ")[0]);
          p.emoji(a, 70, y, 56);
          p.emoji(b, 730, y, 56);
          p.s(d, { start: true });
        }
      },
    },
    {
      id: "trace-shapes",
      label: "⭐ ❤️ ⚪",
      trace: true,
      draw(p) {
        p.s("M165,70 A85,85 0 1 0 165,240 A85,85 0 1 0 165,70", { start: true }); // circle
        p.s(rect(320, 75, 160, 160), { start: true });
        p.s("M635,65 L545,240 L725,240 Z", { start: true }); // triangle
        p.s(heart(165, 440, 115), { start: true });
        p.s(star(400, 445, 115), { start: true });
        p.s("M635,330 L725,445 L635,560 L545,445 Z", { start: true }); // diamond
      },
    },
    {
      id: "trace-shapes2",
      label: "🥚 ⬡ 🌙",
      trace: true,
      draw(p) {
        p.s("M140,70 A65,95 0 1 0 140,260 A65,95 0 1 0 140,70", S); // oval
        p.s(rect(300, 105, 200, 115), S); // rectangle
        p.s(poly(660, 170, 100, 5), S); // pentagon
        p.s(poly(140, 450, 100, 6), S); // hexagon
        p.s("M430,355 A95,95 0 0 0 430,545 A120,120 0 0 1 430,355 Z", S); // moon
        p.s("M555,500 A105,105 0 0 1 765,500 Z", S); // half circle
      },
    },
    {
      id: "trace-shapetrain",
      label: "🚂",
      trace: true,
      draw(p) {
        for (let i = 0; i < 5; i++) {
          const x = 130 + i * 135;
          p.s(`M${x},42 A45,45 0 1 0 ${x},132 A45,45 0 1 0 ${x},42`, S);
          p.s(rect(x - 42, 178, 84, 84), S);
          p.s(`M${x},302 L${x - 50},390 L${x + 50},390 Z`, S);
          p.s(heart(x, 490, 62), S);
        }
      },
    },
    {
      id: "trace-bigsmall",
      label: "🐜 🐘",
      trace: true,
      draw(p) {
        const sizes = [0.6, 0.85, 1.1, 1.35];
        const xs = [100, 230, 400, 620];
        sizes.forEach((k, i) => {
          const r = 50 * k;
          p.s(`M${xs[i]},${110 - r} A${r},${r} 0 1 0 ${xs[i]},${110 + r} A${r},${r} 0 1 0 ${xs[i]},${110 - r}`, S);
          p.s(star(xs[i], 310, 58 * k), S);
          p.s(heart(xs[i], 500, 72 * k), S);
        });
      },
    },
    {
      id: "trace-bigshapes",
      label: "💗 ⭐",
      trace: true,
      draw(p) {
        p.s(heart(215, 345, 210), S);
        p.s(star(590, 320, 195), S);
      },
    },
    {
      id: "trace-shapepictures",
      label: "🏠 🍦 🚀",
      trace: true,
      draw(p) {
        // house: a square and a triangle
        p.s(rect(95, 160, 150, 120), S);
        p.s("M170,60 L75,165 L265,165 Z", S);
        p.s(rect(150, 210, 40, 70), S);
        p.emoji("🏠", 330, 80, 44);
        // ice cream: a circle and a triangle
        p.s("M630,55 A58,58 0 1 0 630,171 A58,58 0 1 0 630,55", S);
        p.s("M572,175 L630,290 L688,175 Z", S);
        p.emoji("🍦", 740, 80, 44);
        // snowman: circles and a triangle nose
        p.s("M170,325 A38,38 0 1 0 170,401 A38,38 0 1 0 170,325", S);
        p.s("M170,405 A60,60 0 1 0 170,525 A60,60 0 1 0 170,405", S);
        p.s("M158,358 L130,370 L158,374 Z", S);
        p.emoji("⛄", 330, 360, 44);
        // rocket: a rectangle, triangles and a circle
        p.s("M630,315 L585,395 L675,395 Z", S);
        p.s(rect(590, 400, 80, 135), S);
        p.s("M630,432 A20,20 0 1 0 630,472 A20,20 0 1 0 630,432", S);
        p.s("M585,480 L548,540 L585,540 Z", S);
        p.s("M675,480 L712,540 L675,540 Z", S);
        p.emoji("🚀", 740, 360, 44);
      },
    },
    { id: "trace-abc1", label: "A B C", trace: true, draw: abcPage("ABCDEFGHI") },
    { id: "trace-abc2", label: "J K L", trace: true, draw: abcPage("JKLMNOPQR") },
    { id: "trace-abc3", label: "S T U", trace: true, draw: abcPage("STUVWXYZ") },
    { id: "trace-lower1", label: "a b c", trace: true, draw: abcPage("abcdefghi") },
    { id: "trace-lower2", label: "j k l", trace: true, draw: abcPage("jklmnopqr") },
    { id: "trace-lower3", label: "s t u", trace: true, draw: abcPage("stuvwxyz") },
    { id: "trace-words1", label: "cat dog", trace: true, draw: wordsPage([["cat", "🐱"], ["dog", "🐶"], ["sun", "☀️"]]) },
    { id: "trace-words2", label: "Mom Dad", trace: true, draw: wordsPage([["Mom", "💕"], ["Dad", "💙"], ["love", "💜"]]) },
    { id: "trace-123", label: "1 2 3", trace: true, draw: numberPage(1, "🍓", 130) },
    { id: "trace-6789", label: "6 7 8", trace: true, draw: numberPage(6, "⭐", 115) },
    { id: "trace-butterfly", label: "✏️🦋", trace: true, draw: picturePage("butterfly") },
    { id: "trace-kitty", label: "✏️🐱", trace: true, draw: picturePage("kitty") },
    { id: "trace-rainbow", label: "✏️🌈", trace: true, draw: picturePage("rainbow") },
    { id: "trace-unicorn", label: "✏️🦄", trace: true, draw: picturePage("unicorn") },
    { id: "trace-castle", label: "✏️🏰", trace: true, draw: picturePage("castle") },
    { id: "trace-crown", label: "✏️👑", trace: true, draw: picturePage("crown") },
    { id: "trace-ocean", label: "✏️🐠", trace: true, draw: picturePage("ocean") },
    { id: "trace-mermaid", label: "✏️🧜‍♀️", trace: true, draw: picturePage("mermaid") },
    { id: "trace-fairy", label: "✏️🧚‍♀️", trace: true, draw: picturePage("fairy") },
    { id: "trace-car", label: "✏️🚗", trace: true, draw: picturePage("car") },
    { id: "trace-train", label: "✏️🚂", trace: true, draw: picturePage("train") },
    { id: "trace-firetruck", label: "✏️🚒", trace: true, draw: picturePage("firetruck") },
  ];

  // ---------- "How to draw" lessons ----------
  // Each lesson is a list of steps; each step is the new lines to trace.
  // Earlier steps stay as pale dots; the last step (🎉) has no guides at all.
  function lesson(id, label, steps) {
    return {
      id, label, steps, trace: true, lesson: true,
      draw(p, step) {
        const all = () => steps.forEach((part) => part.forEach((d) => p.s(d)));
        if (step == null) { // picture on the home screen
          p.mode("soft");
          all();
          return;
        }
        p.mode("faint");
        for (let i = 0; i < Math.min(step, steps.length); i++) steps[i].forEach((d) => p.s(d));
        if (step < steps.length) {
          p.mode("now");
          steps[step].forEach((d) => p.s(d));
        }
        p.goal(all);
      },
    };
  }
  // flip a path (made only of M, L, Q and C) from the left side to the right
  const flip = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, x, y) => `${800 - Number(x)},${y}`);

  function petal(cx, cy, r, angle) {
    const pt = (rad, a) => `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
    return `M${pt(r, angle - 0.42)} C${pt(r * 3.4, angle - 0.5)} ${pt(r * 3.4, angle + 0.5)} ${pt(r, angle + 0.42)}`;
  }

  const LESSON_PAGES = [
    lesson("draw-flower", "🌸", [
      [circle(400, 205, 50)],
      [0, 1, 2, 3, 4, 5].map((i) => petal(400, 205, 50, -Math.PI / 2 + (i * Math.PI) / 3)),
      ["M400,362 C392,420 408,470 400,540"],
      ["M400,470 C360,410 300,415 285,440 C315,480 365,485 400,470", "M400,420 C440,360 500,365 515,390 C485,430 435,435 400,420"],
      ["M200,545 L600,545", "M240,545 L230,515 M250,545 L262,512 M550,545 L540,515 M560,545 L572,512"],
    ]),
    lesson("draw-kitty", "🐱", [
      [circle(400, 310, 130)],
      ["M300,227 L290,130 L361,186", flip("M300,227 L290,130 L361,186")],
      [circle(350, 290, 18), circle(450, 290, 18)],
      ["M388,338 L412,338 L400,352 Z", "M400,352 Q390,375 372,368", "M400,352 Q410,375 428,368"],
      ["M330,345 L250,330", "M330,360 L250,368", flip("M330,345 L250,330"), flip("M330,360 L250,368")],
    ]),
    lesson("draw-house", "🏠", [
      [rect(250, 290, 300, 230)],
      ["M230,295 L400,150 L570,295 Z"],
      ["M370,520 L370,425 L430,425 L430,520"],
      [rect(280, 340, 60, 55), "M310,340 L310,395 M280,367 L340,367", rect(460, 340, 60, 55), "M490,340 L490,395 M460,367 L520,367"],
      ["M470,210 L470,160 L510,160 L510,244"],
      [circle(140, 120, 45), "M140,50 L140,30 M140,190 L140,210 M70,120 L50,120 M210,120 L230,120 M90,70 L76,56 M190,70 L204,56 M90,170 L76,184 M190,170 L204,184"],
    ]),
    lesson("draw-fish", "🐟", [
      [ellipse(380, 320, 150, 95)],
      ["M528,310 L640,240 L620,320 L640,400 L528,330"],
      [circle(290, 300, 18), circle(286, 302, 6)],
      ["M240,350 Q260,365 285,355", "M330,250 Q355,320 330,390"],
      ["M350,230 Q400,160 450,232", "M370,413 Q400,460 440,410"],
      [circle(190, 230, 14), circle(170, 190, 10), circle(185, 155, 7)],
    ]),
    lesson("draw-bunny", "🐰", [
      [circle(400, 360, 110)],
      ["M368,256 C335,150 345,80 372,80 C400,80 402,160 392,251", flip("M368,256 C335,150 345,80 372,80 C400,80 402,160 392,251")],
      ["M376,230 C362,165 365,110 373,108", flip("M376,230 C362,165 365,110 373,108")],
      [circle(360, 340, 14), circle(440, 340, 14)],
      [ellipse(400, 382, 14, 10), "M400,392 L400,410", "M400,410 Q385,425 370,415", "M400,410 Q415,425 430,415"],
      ["M350,395 L280,385", "M350,408 L282,418", flip("M350,395 L280,385"), flip("M350,408 L282,418")],
    ]),
    lesson("draw-ladybug", "🐞", [
      [circle(400, 340, 150)],
      ["M340,202.5 A60,60 0 1 1 460,202.5"],
      ["M400,190 L400,490"],
      [circle(340, 290, 25), circle(460, 290, 25), circle(320, 380, 22), circle(480, 380, 22), circle(360, 450, 18), circle(440, 450, 18)],
      ["M380,148 Q370,110 345,98", flip("M380,148 Q370,110 345,98"), circle(343, 95, 8), circle(457, 95, 8)],
      ["M255,300 L212,285", "M251,350 L208,355", "M266,405 L226,425", flip("M255,300 L212,285"), flip("M251,350 L208,355"), flip("M266,405 L226,425")],
    ]),
    lesson("draw-butterfly", "🦋", [
      [ellipse(400, 330, 18, 100)],
      [circle(400, 208, 24)],
      ["M392,290 C320,150 180,170 210,270 C230,320 330,320 392,310", flip("M392,290 C320,150 180,170 210,270 C230,320 330,320 392,310")],
      ["M392,330 C320,330 250,390 280,440 C310,480 370,430 395,370", flip("M392,330 C320,330 250,390 280,440 C310,480 370,430 395,370")],
      [circle(270, 250, 22), circle(530, 250, 22), circle(320, 410, 15), circle(480, 410, 15)],
      ["M392,188 Q375,148 355,136", flip("M392,188 Q375,148 355,136"), circle(352, 133, 7), circle(448, 133, 7)],
    ]),
    lesson("draw-unicorn", "🦄", [
      [circle(400, 330, 120)],
      ["M318,248 L300,170 L365,218", flip("M318,248 L300,170 L365,218")],
      ["M378,214 L400,100 L422,214", "M385,182 L416,166", "M392,146 L410,136"],
      ["M350,226 Q360,190 400,206 Q440,190 450,226", "M292,262 Q250,282 270,320 Q240,350 275,380 Q255,412 300,420", flip("M292,262 Q250,282 270,320 Q240,350 275,380 Q255,412 300,420")],
      [ellipse(400, 395, 70, 45), "M360,318 L360,338", "M440,318 L440,338", circle(380, 392, 6), circle(420, 392, 6)],
      ["M385,418 Q400,430 415,418", circle(316, 352, 12), circle(484, 352, 12)],
    ]),
    lesson("draw-dog", "🐶", [
      [ellipse(400, 320, 120, 110)],
      ["M300,250 C240,250 230,340 255,390 C275,420 305,380 300,330", flip("M300,250 C240,250 230,340 255,390 C275,420 305,380 300,330")],
      [circle(358, 298, 14), circle(442, 298, 14)],
      [ellipse(400, 368, 55, 40), "M384,346 L416,346 Q400,368 384,346 Z"],
      ["M400,360 L400,380", "M400,380 Q385,395 370,385", "M400,380 Q415,395 430,385", "M390,392 Q400,420 410,392"],
      ["M300,415 Q400,455 500,415", circle(400, 455, 14)],
    ]),
    lesson("draw-dinosaur", "🦕", [
      [ellipse(450, 400, 150, 85)],
      ["M318,380 C290,320 262,260 268,215", "M372,330 C350,290 335,250 330,218", ellipse(285, 185, 60, 38)],
      ["M340,470 L340,530 L372,530 L372,476", "M410,483 L410,530 L442,530 L442,484", "M490,483 L490,530 L522,530 L522,478", "M555,456 L555,530 L587,530 L587,438"],
      ["M596,378 C660,370 700,330 722,298 C712,350 672,420 592,432"],
      ["M380,326 L394,296 L410,318 L429,288 L448,315 L468,286 L488,318 L507,292 L525,326 L540,302 L555,339"],
      ["M300,172 L300,188", "M240,200 Q255,212 272,205", circle(244, 178, 4), circle(450, 400, 18), circle(512, 420, 14), circle(398, 432, 12)],
    ]),
    lesson("draw-star", "⭐", [
      [star(400, 330, 190, 85)],
      ["M370,305 L370,328", "M430,305 L430,328"],
      ["M380,352 Q400,370 420,352", circle(348, 350, 10), circle(452, 350, 10)],
      [sparkle(170, 170, 32), sparkle(190, 480, 26), sparkle(630, 470, 30)],
    ]),
    lesson("draw-crown", "👑", [
      [rect(250, 400, 300, 70)],
      ["M250,400 L230,220 L320,320 L400,180 L480,320 L570,220 L550,400"],
      [circle(230, 206, 14), circle(400, 164, 16), circle(570, 206, 14)],
      [heart(400, 330, 34), circle(300, 435, 14), circle(400, 435, 14), circle(500, 435, 14)],
      [sparkle(160, 300, 28), sparkle(640, 300, 28), sparkle(400, 540, 22)],
    ]),
    lesson("draw-cupcake", "🧁", [
      ["M290,385 L320,520 L480,520 L510,385 Z"],
      ["M340,385 L355,520", "M460,385 L445,520"],
      ["M280,385 C250,385 250,330 290,330 C280,280 340,270 355,300 C365,250 435,250 445,300 C460,270 520,280 510,330 C550,330 550,385 520,385 Z"],
      [circle(400, 232, 24), "M400,208 Q405,188 425,178"],
      ["M330,352 L340,343", "M380,330 L392,335", "M432,345 L442,335", "M470,357 L482,350", "M360,367 L352,357", "M415,366 L426,371"],
      ["M375,432 L375,448", "M425,432 L425,448", "M388,462 Q400,472 412,462"],
    ]),
    lesson("draw-owl", "🦉", [
      ["M400,170 C290,170 270,300 280,400 C290,500 510,500 520,400 C530,300 510,170 400,170 Z"],
      ["M312,214 L300,150 L352,186", flip("M312,214 L300,150 L352,186")],
      [circle(355, 280, 42), circle(445, 280, 42), circle(360, 286, 14), circle(440, 286, 14)],
      ["M385,322 L415,322 L400,346 Z"],
      ["M285,330 C250,360 255,430 296,450", flip("M285,330 C250,360 255,430 296,450")],
      ["M360,392 Q375,407 390,392 Q405,407 420,392 Q435,407 450,392", "M375,426 Q390,441 405,426 Q420,441 435,426", "M370,480 L365,502 M380,482 L380,504 M420,482 L420,504 M430,480 L435,502"],
    ]),
    lesson("draw-rainbow", "🌈", [
      ["M120,450 A280,280 0 0 1 680,450"],
      ["M190,450 A210,210 0 0 1 610,450"],
      ["M260,450 A140,140 0 0 1 540,450"],
      [cloud(165, 455, 115), cloud(635, 455, 115)],
      [heart(400, 405, 40), sparkle(110, 160, 30), sparkle(400, 90, 24)],
    ]),
    lesson("draw-icecream", "🍦", [
      ["M330,330 L400,540 L470,330 Z"],
      ["M347,380 L463,350", "M360,420 L449,393", "M375,465 L431,447", "M337,350 L453,380", "M351,393 L440,420", "M369,447 L425,465"],
      ["M320,335 C300,300 330,255 370,262 C380,225 440,225 450,264 C490,258 505,305 480,335", "M320,335 Q330,355 345,340 Q360,360 375,338 Q395,360 410,338 Q428,360 445,338 Q465,358 480,335"],
      [circle(400, 190, 52)],
      [circle(400, 118, 20), "M400,98 Q406,78 425,71"],
      ["M380,174 L380,188", "M420,174 L420,188", "M390,202 Q400,211 410,202"],
    ]),
    lesson("draw-car", "🚗", [
      ["M170,420 L170,350 L280,340 L340,250 L520,250 L600,340 L650,350 L650,420 Z"],
      ["M355,330 L385,275 L445,275 L445,330 Z", "M470,330 L470,275 L515,275 L565,330 Z"],
      [circle(280, 425, 50), circle(540, 425, 50)],
      [circle(280, 425, 18), circle(540, 425, 18)],
      ["M458,345 L458,410", circle(630, 375, 12)],
      ["M100,478 L720,478"],
    ]),
    lesson("draw-train", "🚂", [
      [rect(400, 220, 120, 190)],
      ["M400,290 L240,290 C215,290 205,320 205,350 C205,380 215,410 240,410 L400,410"],
      ["M255,290 L255,220 L235,190 L315,190 L295,220 L295,290"],
      [rect(425, 250, 70, 60), rect(385, 200, 150, 20)],
      [circle(270, 430, 36), circle(350, 430, 36), circle(460, 425, 42)],
      [cloud(310, 140, 45), cloud(420, 85, 55), "M150,475 L620,475"],
    ]),
    lesson("draw-firetruck", "🚒", [
      [rect(170, 300, 300, 130)],
      ["M470,430 L470,240 L570,240 L630,320 L630,430 L470,430"],
      ["M490,260 L560,260 L605,320 L490,320 Z"],
      [rect(180, 265, 300, 26), "M230,265 L230,291", "M280,265 L280,291", "M330,265 L330,291", "M380,265 L380,291", "M430,265 L430,291"],
      [circle(250, 435, 45), circle(560, 435, 45)],
      ["M500,240 L500,222 C500,206 530,206 530,222 L530,240", circle(390, 365, 30)],
    ]),
  ];

  // ---------- 🔊 what each tracing page says, and what lights up ----------
  const ABC_WORDS = {
    A: "apple", B: "butterfly", C: "cat", D: "dog", E: "elephant", F: "fish", G: "grapes", H: "horse",
    I: "ice cream", J: "juice", K: "kite", L: "lion", M: "moon", N: "nest", O: "octopus", P: "penguin",
    Q: "queen", R: "rainbow", S: "star", T: "turtle", U: "umbrella", V: "violin", W: "whale", X: "fox",
    Y: "yo-yo", Z: "zebra",
  };
  const ROWS = [175, 370, 565];
  const spell = (word) => word.toUpperCase().split("").join(", ") + ". " + word + "!";
  function abcSay(letters) {
    return letters.split("").map((ch, i) => {
      const U = ch.toUpperCase();
      const little = ch !== U ? "Little " : "";
      const text = U === "X" ? little + "X. Fox ends with X." : `${little}${U}. ${U} is for ${ABC_WORDS[U]}.`;
      return { text, x: 135 + (i % 3) * 265 + 40, y: ROWS[Math.floor(i / 3)] - 55, w: 240, h: 150 };
    });
  }
  const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  function numberSay(from, one, many) {
    const out = [];
    for (let i = 0; i < 5; i++) {
      const n = from + i;
      const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
      // "Three. One, two, three strawberries!"
      const count = n === 1 ? `One ${one}!` : cap(NUMBER_WORDS.slice(1, n).join(", ")) + `, ${NUMBER_WORDS[n]} ${many}!`;
      out.push({ text: `${cap(NUMBER_WORDS[n])}. ${count}`, x: 95 + i * 152, y: 320, w: 140, h: 560 });
    }
    return out;
  }
  const PICTURE_NAMES = {
    butterfly: "butterfly", kitty: "kitty", rainbow: "rainbow", unicorn: "unicorn", castle: "castle", crown: "crown",
    ocean: "fish", mermaid: "mermaid", fairy: "fairy", car: "car", train: "train", firetruck: "fire truck",
  };
  const SAY = {
    "trace-abc1": abcSay("ABCDEFGHI"), "trace-abc2": abcSay("JKLMNOPQR"), "trace-abc3": abcSay("STUVWXYZ"),
    "trace-lower1": abcSay("abcdefghi"), "trace-lower2": abcSay("jklmnopqr"), "trace-lower3": abcSay("stuvwxyz"),
    "trace-123": numberSay(1, "strawberry", "strawberries"),
    "trace-6789": numberSay(6, "star", "stars"),
    "trace-words1": [["cat", "Cat"], ["dog", "Dog"], ["sun", "Sun"]].map(([w, W], i) => ({ text: spell(W), x: 470, y: ROWS[i] - 55, w: 620, h: 150 })),
    "trace-words2": [["Mom", "Mom"], ["Dad", "Dad"], ["love", "Love"]].map(([w, W], i) => ({ text: spell(W), x: 470, y: ROWS[i] - 55, w: 620, h: 150 })),
  };
  for (const pg of TRACE_PAGES) {
    const name = pg.id.startsWith("trace-name") && { "trace-name": "Rhyan", "trace-name-alina": "Alina", "trace-name-ash": "Ash" }[pg.id];
    const pic = PICTURE_NAMES[pg.id.replace("trace-", "")];
    if (SAY[pg.id]) pg.say = SAY[pg.id];
    else if (name) pg.say = [
      { text: spell(name), x: 400, y: 190, w: 640, h: 200 },
      { text: "Now you try! Write " + name + " on your own.", x: 400, y: 440, w: 640, h: 170 },
    ];
    else if (pic) pg.say = [{ text: `Let's trace the ${pic}! Start at the green dots, and follow the dots.` }];
    else pg.say = [{ text: "Start at the green dot, and follow the dots!" }];
  }

  // ---------- ✏️ make your own: a grown-up types it, it becomes a tracing page ----------
  const cleanTrace = (text) => String(text || "").split(/\n/)
    .map((l) => l.replace(/[^A-Za-z0-9 ]/g, "").replace(/\s+/g, " ").trim().slice(0, 14))
    .filter(Boolean).slice(0, 3);
  const units = (t) => Array.from(t).reduce((n, ch) => n + (GLYPHS[ch] ? GLYPHS[ch].w : 40), 0) + 22 * (t.length - 1);
  const fitCap = (t) => Math.min(120, Math.floor(70000 / units(t)));
  function traceRows(lines) {
    if (lines.length === 1 && lines[0].length <= 2) {
      // one letter or number: say "A A A A" across the row
      let row = lines[0];
      while (row.length < 20 && fitCap(row + " " + lines[0]) >= 100) row += " " + lines[0];
      return [row, row, ""];
    }
    if (lines.length === 1) return [lines[0], lines[0], ""];
    if (lines.length === 2) return [lines[0], lines[1], ""];
    return lines;
  }
  function sayFor(word) {
    if (/^[A-Za-z]$/.test(word)) {
      const U = word.toUpperCase();
      const little = word !== U ? "Little " : "";
      return U === "X" ? little + "X. Fox ends with X." : `${little}${U}. ${U} is for ${ABC_WORDS[U]}.`;
    }
    if (/^[0-9]$/.test(word)) return NUMBER_WORDS[+word].charAt(0).toUpperCase() + NUMBER_WORDS[+word].slice(1) + ".";
    if (/^[0-9]+$/.test(word)) return word.split("").join(", ") + ". " + word + "!";
    return spell(word);
  }
  function makeTracePage(text, id) {
    const lines = cleanTrace(text);
    if (!lines.length) return null;
    const rows = traceRows(lines);
    const caps = rows.map((r, i) => (r ? fitCap(r) : fitCap(rows[i - 1] || lines[0])));
    const say = [];
    rows.forEach((r, i) => {
      if (r && (i === 0 || r !== rows[i - 1])) {
        const words = lines.length === 1 ? [lines[0]] : r.split(" ");
        say.push({ text: words.map(sayFor).join(" "), x: 400, y: ROWS[i] - caps[i] / 2, w: 760, h: caps[i] + 50 });
      }
    });
    if (!rows[2]) say.push({ text: "Now you try! Write " + lines[0] + " on your own.", x: 400, y: ROWS[2] - caps[2] / 2, w: 760, h: caps[2] + 50 });
    return {
      id: id || "trace-custom-" + Date.now(),
      text: lines.join("\n"),
      label: "✏️ " + lines.join(" "),
      trace: true,
      custom: true,
      say,
      draw(p) {
        rows.forEach((r, i) => {
          if (r) { p.lines(ROWS[i], caps[i]); p.write(r, 400, ROWS[i], caps[i], GLYPHS); }
          else { p.lines(ROWS[i], caps[i], 100, 770); p.emoji("✏️", 55, ROWS[i] - caps[i] / 2, 44); }
        });
      },
    };
  }
  window.makeTracePage = makeTracePage;
  window.cleanTrace = cleanTrace;

  window.TRACE_PAGES = TRACE_PAGES;
  window.LESSON_PAGES = LESSON_PAGES;
  window.GLYPHS = GLYPHS;
})();
