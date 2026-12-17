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
  const { heart, star, rect } = window.SHAPES;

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
    // lowercase letters for the name
    h: { w: 50, d: "M0,0 L0,100 M0,75 C0,45 50,45 50,75 L50,100" },
    y: { w: 52, d: "M0,50 L27,100 M52,50 L18,145" },
    a: { w: 48, d: "M45,62 C38,46 2,46 2,75 C2,104 38,104 45,88 M47,50 L47,100" },
    n: { w: 48, d: "M0,50 L0,100 M0,74 C0,44 48,44 48,74 L48,100" },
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
          p.emoji(ABC_PICTURES[ch], cx + 92, base - cap / 2, 54);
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
    { id: "trace-abc1", label: "A B C", trace: true, draw: abcPage("ABCDEFGHI") },
    { id: "trace-abc2", label: "J K L", trace: true, draw: abcPage("JKLMNOPQR") },
    { id: "trace-abc3", label: "S T U", trace: true, draw: abcPage("STUVWXYZ") },
    { id: "trace-123", label: "1 2 3", trace: true, draw: numberPage(1, "🍓", 130) },
    { id: "trace-6789", label: "6 7 8", trace: true, draw: numberPage(6, "⭐", 115) },
    { id: "trace-butterfly", label: "✏️🦋", trace: true, draw: picturePage("butterfly") },
    { id: "trace-kitty", label: "✏️🐱", trace: true, draw: picturePage("kitty") },
    { id: "trace-rainbow", label: "✏️🌈", trace: true, draw: picturePage("rainbow") },
  ];

  window.TRACE_PAGES = TRACE_PAGES;
  window.GLYPHS = GLYPHS;
})();
