/*
 * Coloring pages.
 *
 * Every page is drawn on an 800 x 600 grid using SVG path strings.
 *   p.s(path)  draws a plain outline.
 *   p.f(path)  draws a "front" shape: it hides any lines behind it, then
 *              draws its outline. Pages are drawn back to front, so shapes
 *              can overlap without leaving stray lines inside each other.
 */
(function () {
  "use strict";

  // ---------- shape helpers (all return SVG path strings) ----------
  function circle(cx, cy, r) {
    return `M${cx - r},${cy} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z`;
  }
  function ellipse(cx, cy, rx, ry) {
    return `M${cx - rx},${cy} a${rx},${ry} 0 1 0 ${2 * rx},0 a${rx},${ry} 0 1 0 ${-2 * rx},0 Z`;
  }
  function rect(x, y, w, h) {
    return `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
  }
  function heart(x, y, s) {
    return `M${x},${y + 0.6 * s} C${x - 1.1 * s},${y - 0.1 * s} ${x - 0.5 * s},${y - 0.9 * s} ${x},${y - 0.35 * s}` +
      ` C${x + 0.5 * s},${y - 0.9 * s} ${x + 1.1 * s},${y - 0.1 * s} ${x},${y + 0.6 * s} Z`;
  }
  function star(x, y, R, r, n) {
    r = r || R * 0.45;
    n = n || 5;
    let d = "";
    for (let i = 0; i < n * 2; i++) {
      const rad = i % 2 ? r : R;
      const a = -Math.PI / 2 + (i * Math.PI) / n;
      d += (i ? "L" : "M") + (x + rad * Math.cos(a)).toFixed(1) + "," + (y + rad * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }
  function sparkle(x, y, R) {
    return star(x, y, R, R * 0.28, 4);
  }
  function cloud(cx, cy, s) {
    const S = (v) => (v * s).toFixed(1);
    return `M${cx - s},${cy + 0.35 * s}` +
      ` a${S(0.3)},${S(0.3)} 0 0 1 ${S(0.15)},${S(-0.55)}` +
      ` a${S(0.4)},${S(0.4)} 0 0 1 ${S(0.7)},${S(-0.3)}` +
      ` a${S(0.45)},${S(0.45)} 0 0 1 ${S(0.85)},${S(0.1)}` +
      ` a${S(0.42)},${S(0.42)} 0 0 1 ${S(0.3)},${S(0.75)} Z`;
  }
  function flower(p, x, y, r) {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      p.f(circle(x + r * 0.95 * Math.cos(a), y + r * 0.95 * Math.sin(a), r * 0.62));
    }
    p.f(circle(x, y, r * 0.5));
  }
  // a dog bone centred on cx, cy
  function bone(cx, cy) {
    const pts = "M-55,-12 L55,-12 C55,-35 90,-35 88,-15 C105,-13 105,15 86,15 C88,33 55,33 55,12 L-55,12 C-55,33 -88,33 -86,15 C-105,15 -105,-13 -88,-15 C-90,-35 -55,-35 -55,-12 Z";
    return pts.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, x, y) => `${cx + Number(x)},${cy + Number(y)}`);
  }
  function paw(p, x, y) {
    p.f(ellipse(x, y + 8, 24, 20));
    p.f(circle(x - 26, y - 18, 10));
    p.f(circle(x - 9, y - 30, 10));
    p.f(circle(x + 9, y - 30, 10));
    p.f(circle(x + 26, y - 18, 10));
  }
  // mirror an x coordinate across the middle of the page
  const mx = (x) => 800 - x;
  // mirror a path (made only of M, L, Q and C) from the left side to the right
  const fl = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, x, y) => `${800 - Number(x)},${y}`);
  // a smiling face: eyes, rosy cheeks and a smile
  function face(p, cx, cy) {
    p.s(`M${cx - 16},${cy - 5} L${cx - 16},${cy + 5}`);
    p.s(`M${cx + 16},${cy - 5} L${cx + 16},${cy + 5}`);
    p.f(circle(cx - 31, cy + 20, 7));
    p.f(circle(cx + 31, cy + 20, 7));
    p.s(`M${cx - 11},${cy + 18} Q${cx},${cy + 28} ${cx + 11},${cy + 18}`);
  }

  // ---------- the pages ----------
  const PAGES = [
    // ---------- 🎄 Christmas ----------
    {
      id: "xmastree",
      label: "🎄",
      xmas: true,
      draw(p) {
        p.f(sparkle(110, 120, 26));
        p.f(sparkle(690, 130, 26));
        p.f(sparkle(150, 300, 18));
        p.f(sparkle(660, 300, 18));
        p.s("M40,540 L760,540");
        // trunk, then the tree from the bottom up
        p.f(rect(368, 462, 64, 70));
        p.f("M180,470 L400,250 L620,470 Q400,500 180,470 Z");
        p.f("M235,360 L400,180 L565,360 Q400,390 235,360 Z");
        p.f("M290,250 L400,110 L510,250 Q400,275 290,250 Z");
        p.s("M250,400 Q400,450 550,400");
        p.f(star(400, 92, 46));
        // baubles
        for (const [x, y, r] of [[310, 445, 16], [490, 448, 16], [400, 465, 14], [330, 335, 15], [470, 330, 15], [400, 310, 13], [365, 225, 13], [435, 222, 13]]) p.f(circle(x, y, r));
        // presents
        p.f(rect(110, 450, 100, 90));
        p.s("M160,450 L160,540 M110,492 L210,492");
        p.f("M160,450 C130,420 115,440 130,452 C140,458 152,455 160,450 Z");
        p.f("M160,450 C190,420 205,440 190,452 C180,458 168,455 160,450 Z");
        p.f(rect(600, 470, 90, 70));
        p.s("M645,470 L645,540 M600,505 L690,505");
        p.f(heart(645, 455, 22));
      },
    },
    {
      id: "snowman",
      label: "⛄",
      xmas: true,
      draw(p) {
        for (const [x, y, r] of [[110, 110, 22], [690, 90, 26], [160, 300, 16], [650, 260, 18], [700, 420, 14]]) p.f(sparkle(x, y, r));
        p.s("M0,525 Q200,495 400,520 Q600,545 800,510");
        // three snowballs, bottom first
        p.f(circle(400, 420, 105));
        p.f(circle(400, 265, 78));
        p.f(circle(400, 150, 58));
        // hat
        p.f(rect(362, 22, 76, 72));
        p.f(rect(362, 66, 76, 14));
        p.f(rect(330, 92, 140, 16));
        // face
        p.f(circle(380, 140, 8));
        p.f(circle(420, 140, 8));
        p.f("M400,156 L458,168 L400,176 Z");
        for (const x of [380, 400, 420]) p.f(circle(x, x === 400 ? 192 : 186, 4));
        // scarf
        p.f("M343,200 Q400,228 457,200 L462,224 Q400,252 338,224 Z");
        p.f("M425,232 L440,305 L470,300 L452,226 Z");
        // buttons
        p.f(circle(400, 262, 10));
        p.f(circle(400, 300, 10));
        p.f(circle(400, 400, 11));
        // stick arms
        p.s("M326,255 L232,195 M262,214 L246,178");
        p.s(fl("M326,255 L232,195 M262,214 L246,178"));
      },
    },
    {
      id: "santa",
      label: "🎅",
      xmas: true,
      draw(p) {
        for (const [x, y, r] of [[100, 110, 24], [110, 470, 22], [700, 470, 24], [180, 290, 16], [640, 330, 16]]) p.f(sparkle(x, y, r));
        p.f(star(700, 80, 30));
        // face, then hat, pompom and fur trim
        p.f(ellipse(400, 345, 130, 112));
        p.f("M255,235 Q320,70 510,85 Q600,95 645,190 L605,210 Q575,150 520,148 L548,235 Z");
        p.f(circle(632, 208, 32));
        p.f("M232,222 Q400,190 568,222 Q584,252 568,284 Q400,254 232,284 Q216,252 232,222 Z");
        // eyes, eyebrows and rosy cheeks
        p.f(ellipse(355, 322, 11, 15));
        p.f(ellipse(445, 322, 11, 15));
        p.s("M330,298 Q355,286 378,298");
        p.s(fl("M330,298 Q355,286 378,298"));
        p.f(circle(318, 352, 17));
        p.f(circle(482, 352, 17));
        // fluffy beard
        p.f("M272,368 C250,440 300,540 400,562 C500,540 550,440 528,368 C500,402 468,414 400,414 C332,414 300,402 272,368 Z");
        p.s("M380,440 Q400,456 420,440");
        // moustache and nose
        p.f("M400,398 C370,372 322,376 312,402 C330,424 376,422 400,402 Z");
        p.f(fl("M400,398 C370,372 322,376 312,402 C330,424 376,422 400,402 Z"));
        p.f(circle(400, 376, 22));
      },
    },
    {
      id: "reindeer",
      label: "🦌",
      xmas: true,
      draw(p) {
        for (const [x, y, r] of [[110, 120, 24], [690, 120, 24], [120, 450, 18], [690, 460, 18]]) p.f(sparkle(x, y, r));
        // antlers
        const antler = "M352,196 C330,150 310,112 282,84 L296,74 C318,96 330,114 340,134 C338,108 342,88 356,68 L370,76 C358,100 356,130 366,190 Z";
        p.f(antler);
        p.f(fl(antler));
        // ears
        p.f("M312,238 C250,205 222,240 236,262 C262,272 292,262 318,252 Z");
        p.f(fl("M312,238 C250,205 222,240 236,262 C262,272 292,262 318,252 Z"));
        // collar and bell, then the head
        p.f("M300,402 Q400,462 500,402 L506,434 Q400,500 294,434 Z");
        p.f(circle(400, 486, 24));
        p.s("M388,494 L412,494");
        p.f(ellipse(400, 300, 108, 120));
        // eyes and cheeks
        p.f(ellipse(360, 280, 13, 17));
        p.f(ellipse(440, 280, 13, 17));
        p.f(circle(355, 272, 5));
        p.f(circle(435, 272, 5));
        // muzzle, nose and smile
        p.f(ellipse(400, 372, 72, 52));
        p.f(ellipse(400, 345, 30, 20));
        p.s("M376,394 Q400,414 424,394");
        p.f(heart(170, 300, 30));
        p.f(heart(630, 300, 30));
      },
    },
    {
      id: "gingerbread",
      label: "🍪",
      xmas: true,
      draw(p) {
        for (const [x, y, r] of [[90, 100, 24], [700, 90, 24], [710, 300, 16]]) p.f(sparkle(x, y, r));
        p.s("M30,515 Q400,490 770,515");
        // chimney, walls, roof with icing
        p.f(rect(495, 138, 52, 90));
        p.f(rect(220, 280, 360, 230));
        p.f("M190,292 L400,118 L610,292 Z");
        let icing = "M190,292";
        for (let x = 190; x < 610; x += 42) icing += ` Q${x + 21},318 ${x + 42},292`;
        p.s(icing);
        p.f(circle(400, 215, 26));
        // door and windows
        p.f("M355,510 L355,425 Q400,380 445,425 L445,510 Z");
        p.f(circle(430, 468, 6));
        for (const x of [250, 480]) {
          p.f(rect(x, 340, 70, 62));
          p.s(`M${x + 35},340 L${x + 35},402 M${x},371 L${x + 70},371`);
        }
        // peppermints on the walls
        p.f(circle(275, 455, 20));
        p.f(circle(525, 455, 20));
        // candy canes
        const cane = "M130,512 L130,340 C130,296 194,296 194,340 L194,358 L174,358 L174,340 C174,322 150,322 150,340 L150,512 Z";
        p.f(cane);
        p.f(fl(cane));
        for (const y of [370, 410, 450, 490]) { p.s(`M130,${y} L150,${y - 14}`); p.s(fl(`M130,${y} L150,${y - 14}`)); }
      },
    },
    {
      id: "butterfly",
      label: "🦋",
      draw(p) {
        p.f(star(90, 520, 36));
        p.f(star(710, 520, 36));
        p.f(heart(110, 90, 32));
        p.f(heart(690, 90, 32));
        p.f(sparkle(720, 300, 26));
        p.f(sparkle(80, 300, 26));
        // antennae
        p.s("M395,170 C385,120 360,95 335,88");
        p.s("M405,170 C415,120 440,95 465,88");
        p.f(circle(330, 84, 12));
        p.f(circle(470, 84, 12));
        // wings
        p.f("M400,240 C320,60 110,50 130,210 C140,290 300,310 400,290 Z");
        p.f("M400,240 C480,60 690,50 670,210 C660,290 500,310 400,290 Z");
        p.f("M400,300 C310,300 170,360 210,470 C250,560 370,450 400,360 Z");
        p.f("M400,300 C490,300 630,360 590,470 C550,560 430,450 400,360 Z");
        // wing decorations
        p.f(circle(235, 185, 40));
        p.f(circle(565, 185, 40));
        p.f(circle(320, 255, 18));
        p.f(circle(480, 255, 18));
        p.f(circle(190, 240, 14));
        p.f(circle(610, 240, 14));
        p.f(heart(285, 430, 36));
        p.f(heart(515, 430, 36));
        // body and head
        p.f(ellipse(400, 320, 20, 125));
        p.f(circle(400, 180, 30));
        p.f(circle(390, 175, 4));
        p.f(circle(410, 175, 4));
        p.s("M388,190 Q400,200 412,190");
      },
    },
    {
      id: "unicorn",
      label: "🦄",
      draw(p) {
        p.f(star(120, 110, 42));
        p.f(star(680, 110, 42));
        p.f(heart(120, 480, 36));
        p.f(heart(680, 480, 36));
        p.f(sparkle(80, 300, 26));
        p.f(sparkle(720, 300, 26));
        // mane
        p.f("M330,190 Q240,165 250,250 Q185,290 240,330 Q185,380 250,410 Q235,475 315,462 L345,330 Z");
        p.f("M470,190 Q560,165 550,250 Q615,290 560,330 Q615,380 550,410 Q565,475 485,462 L455,330 Z");
        // ears
        p.f("M300,240 L270,110 L360,190 Z");
        p.f("M500,240 L530,110 L440,190 Z");
        p.s("M302,212 L284,140 L338,188");
        p.s("M498,212 L516,140 L462,188");
        // head
        p.f(ellipse(400, 330, 150, 170));
        // horn
        p.f("M372,190 L400,40 L428,190 Z");
        p.s("M377.6,160 L418.7,140");
        p.s("M385,120 L411.2,100");
        p.s("M392.5,80 L404.5,64");
        // forelock
        p.f("M335,205 Q345,150 400,168 Q455,150 465,205 Q432,186 417,218 Q400,190 383,218 Q368,186 335,205 Z");
        // eyes (closed, happy) with lashes
        p.s("M315,320 Q340,345 365,320");
        p.s("M435,320 Q460,345 485,320");
        p.s("M322,328 L311,341"); p.s("M340,333 L339,348"); p.s("M358,328 L368,341");
        p.s("M442,328 L432,341"); p.s("M460,333 L461,348"); p.s("M478,328 L489,341");
        // cheeks
        p.f(circle(300, 372, 18));
        p.f(circle(500, 372, 18));
        // muzzle
        p.f(ellipse(400, 430, 105, 62));
        p.f(ellipse(370, 422, 10, 7));
        p.f(ellipse(430, 422, 10, 7));
        p.s("M376,460 Q400,478 424,460");
      },
    },
    {
      id: "rainbow",
      label: "🌈",
      draw(p) {
        // sun
        p.f(circle(690, 100, 48));
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          p.s(`M${690 + 62 * Math.cos(a)},${100 + 62 * Math.sin(a)} L${690 + 86 * Math.cos(a)},${100 + 86 * Math.sin(a)}`);
        }
        p.f(star(110, 100, 34));
        p.f(heart(240, 70, 28));
        p.f(sparkle(560, 60, 22));
        // ground
        p.s("M0,525 Q200,495 400,525 T800,525");
        // rainbow
        for (const r of [320, 270, 220, 170, 120]) {
          p.s(`M${400 - r},430 A${r},${r} 0 0 1 ${400 + r},430`);
        }
        // clouds hide the rainbow's ends
        p.f(cloud(180, 432, 150));
        p.f(cloud(620, 432, 150));
        // flowers
        flower(p, 90, 560, 22);
        flower(p, 400, 565, 22);
        flower(p, 710, 560, 22);
      },
    },
    {
      id: "castle",
      label: "🏰",
      draw(p) {
        p.f(cloud(120, 120, 70));
        p.f(cloud(680, 110, 80));
        p.f(star(80, 260, 26));
        p.f(star(720, 260, 26));
        p.f(heart(260, 60, 22));
        p.f(heart(540, 60, 22));
        // ground
        p.s("M20,530 L780,530");
        // main wall with battlements
        p.f(rect(262, 262, 30, 30));
        p.f(rect(508, 262, 30, 30));
        p.f(rect(250, 290, 300, 240));
        // side towers
        for (const x of [140, 540]) {
          p.s(`M${x + 60},88 L${x + 60},40`);
          p.f(`M${x + 60},40 L${x + 105},52 L${x + 60},64 Z`);
          p.f(rect(x, 210, 120, 320));
          p.f(`M${x - 20},215 L${x + 60},85 L${x + 140},215 Z`);
          p.f(`M${x + 40},330 L${x + 40},290 A20,20 0 0 1 ${x + 80},290 L${x + 80},330 Z`);
          p.f(`M${x + 40},440 L${x + 40},410 A20,20 0 0 1 ${x + 80},410 L${x + 80},440 Z`);
        }
        // small wall windows
        p.f("M282,400 L282,370 A14,14 0 0 1 310,370 L310,400 Z");
        p.f("M490,400 L490,370 A14,14 0 0 1 518,370 L518,400 Z");
        // centre tower
        p.s("M400,48 L400,12");
        p.f("M400,12 L442,24 L400,36 Z");
        p.f(rect(330, 170, 140, 360));
        p.f("M310,175 L400,45 L490,175 Z");
        p.f(heart(400, 235, 34));
        // door
        p.f("M355,530 L355,450 A45,45 0 0 1 445,450 L445,530 Z");
        p.s("M400,405 L400,530");
        p.f(circle(385, 490, 5));
        p.f(circle(415, 490, 5));
        // flowers in front
        flower(p, 70, 565, 20);
        flower(p, 200, 568, 20);
        flower(p, 600, 568, 20);
        flower(p, 730, 565, 20);
      },
    },
    {
      id: "crown",
      label: "👑",
      draw(p) {
        p.f(star(90, 120, 36));
        p.f(star(710, 110, 36));
        p.f(sparkle(100, 520, 32));
        p.f(sparkle(700, 520, 32));
        p.f(heart(90, 330, 30));
        p.f(heart(710, 330, 30));
        p.f(sparkle(250, 90, 22));
        p.f(sparkle(560, 80, 22));
        // crown
        p.f("M180,430 L160,195 L280,310 L400,145 L520,310 L640,195 L620,430 Z");
        p.f(circle(160, 182, 20));
        p.f(circle(400, 130, 22));
        p.f(circle(640, 182, 20));
        p.f(heart(280, 375, 34));
        p.f(heart(520, 375, 34));
        p.f(star(400, 320, 50));
        // band and jewels
        p.f(rect(170, 430, 460, 80));
        p.f(ellipse(400, 470, 34, 24));
        p.f("M255,470 L282,444 L309,470 L282,496 Z");
        p.f("M491,470 L518,444 L545,470 L518,496 Z");
        p.f(circle(200, 470, 10));
        p.f(circle(600, 470, 10));
      },
    },
    {
      id: "kitty",
      label: "🐱",
      draw(p) {
        p.f(heart(100, 100, 32));
        p.f(star(700, 90, 36));
        p.f(sparkle(70, 300, 24));
        p.f(sparkle(730, 300, 24));
        paw(p, 110, 510);
        paw(p, 690, 510);
        // ears
        p.f("M262,245 L250,90 L372,182 Z");
        p.f("M538,245 L550,90 L428,182 Z");
        p.s("M276,205 L268,128 L336,180");
        p.s("M524,205 L532,128 L464,180");
        // head
        p.f(ellipse(400, 335, 178, 150));
        // bow
        p.f("M520,150 L462,112 L468,192 Z");
        p.f("M520,150 L578,108 L586,184 Z");
        p.f(circle(520, 150, 17));
        // eyes
        p.f(ellipse(330, 320, 32, 40));
        p.f(ellipse(470, 320, 32, 40));
        p.f(ellipse(336, 328, 15, 22));
        p.f(ellipse(476, 328, 15, 22));
        p.f(circle(324, 306, 7));
        p.f(circle(464, 306, 7));
        // nose, mouth, whiskers
        p.f("M384,378 L416,378 L400,395 Z");
        p.s("M400,395 Q388,418 366,408");
        p.s("M400,395 Q412,418 434,408");
        p.s("M300,385 L196,368");
        p.s("M300,402 L192,410");
        p.s("M500,385 L604,368");
        p.s("M500,402 L608,410");
      },
    },
    {
      id: "dog",
      label: "🐶",
      draw(p) {
        p.f(heart(100, 100, 32));
        p.f(star(700, 90, 36));
        p.f(sparkle(730, 300, 24));
        paw(p, 690, 510);
        // a bone
        p.f(bone(125, 535));
        // floppy ears
        p.f("M300,215 C205,185 150,300 178,410 C192,470 258,465 272,405 L305,300 Z");
        p.f("M500,215 C595,185 650,300 622,410 C608,470 542,465 528,405 L495,300 Z");
        // collar and tag
        p.f("M290,440 Q400,505 510,440 L518,468 Q400,535 282,468 Z");
        p.f(circle(400, 520, 18));
        // head
        p.f(ellipse(400, 320, 165, 150));
        // a patch round one eye
        p.f(ellipse(468, 296, 58, 50));
        // eyes
        p.f(ellipse(335, 300, 26, 32));
        p.f(ellipse(465, 300, 26, 32));
        p.f(ellipse(340, 308, 12, 17));
        p.f(ellipse(470, 308, 12, 17));
        p.f(circle(330, 290, 6));
        p.f(circle(460, 290, 6));
        // muzzle, nose, mouth and tongue
        p.f(ellipse(400, 390, 82, 58));
        p.f("M372,362 C372,343 428,343 428,362 C428,378 400,390 400,390 C400,390 372,378 372,362 Z");
        p.f("M384,420 Q384,452 400,452 Q416,452 416,420 Z");
        p.s("M400,390 L400,412");
        p.s("M400,412 Q380,432 356,416");
        p.s("M400,412 Q420,432 444,416");
      },
    },
    {
      id: "ocean",
      label: "🐠",
      draw(p) {
        // waves and sand
        p.s("M0,60 Q50,35 100,60 T200,60 T300,60 T400,60 T500,60 T600,60 T700,60 T800,60");
        p.s("M0,560 Q200,530 400,560 T800,560");
        // seaweed
        p.f("M90,600 C60,520 120,480 90,390 C82,370 106,368 112,388 C140,480 82,520 118,600 Z");
        p.f("M700,600 C670,520 730,480 700,410 C692,390 716,388 722,408 C750,480 692,520 728,600 Z");
        p.f("M745,600 C725,540 765,500 745,460 C740,445 758,444 762,458 C782,500 752,540 770,600 Z");
        p.f(star(580, 565, 40, 18));
        p.f("M300,575 C300,545 360,545 360,575 Z");
        // bubbles
        p.f(circle(220, 205, 14));
        p.f(circle(200, 165, 10));
        p.f(circle(214, 128, 7));
        p.f(circle(560, 120, 12));
        p.f(circle(580, 90, 8));
        // little fish
        p.f("M180,450 L215,425 L215,475 Z");
        p.f(ellipse(150, 450, 42, 26));
        p.f(circle(130, 444, 5));
        p.f("M690,165 L725,145 L725,185 Z");
        p.f(ellipse(660, 165, 38, 24));
        p.f(circle(641, 160, 5));
        // big fish
        p.f("M330,205 Q400,120 470,205 Z");
        p.f("M370,395 Q410,460 455,390 Z");
        p.f("M520,300 L640,215 L620,300 L640,385 Z");
        p.f(ellipse(400, 300, 160, 110));
        p.s("M340,235 Q366,300 340,365");
        p.s("M425,196 Q446,300 425,404");
        p.s("M485,212 Q503,300 485,388");
        p.f(circle(295, 280, 24));
        p.f(circle(290, 283, 10));
        p.s("M255,330 Q275,346 300,336");
      },
    },
    {
      id: "mermaid",
      label: "🧜‍♀️",
      draw(p) {
        // sea floor and plants
        p.s("M0,560 Q200,535 400,560 T800,560");
        p.f("M90,600 C60,520 120,480 90,390 C82,370 106,368 112,388 C140,480 82,520 118,600 Z");
        p.f("M700,600 C670,520 730,480 700,410 C692,390 716,388 722,408 C750,480 692,520 728,600 Z");
        p.f(star(620, 570, 30, 13));
        p.f("M170,580 C170,545 230,545 230,580 Z");
        p.s("M185,580 L192,552 M200,580 L200,548 M215,580 L208,552");
        // bubbles and a little fish
        p.f(circle(200, 220, 16));
        p.f(circle(175, 175, 11));
        p.f(circle(195, 140, 7));
        p.f(circle(610, 200, 13));
        p.f(circle(630, 165, 8));
        p.f("M690,300 L722,280 L722,320 Z");
        p.f(ellipse(662, 300, 36, 22));
        p.f(circle(645, 295, 5));
        // long hair behind
        p.f("M400,80 C318,80 298,140 303,200 C298,262 276,305 262,348 C295,360 322,338 335,312 L465,312 C478,338 505,360 538,348 C524,305 502,262 497,200 C502,140 482,80 400,80 Z");
        // tail
        p.f("M362,330 C348,420 372,480 392,522 C340,515 300,555 318,588 C350,580 380,565 400,548 C420,565 450,580 482,588 C500,555 460,515 408,522 C428,480 452,420 438,330 Z");
        p.s("M372,372 Q386,388 400,372 Q414,388 428,372");
        p.s("M376,412 Q388,426 400,412 Q412,426 424,412");
        p.s("M382,450 Q391,462 400,450 Q409,462 418,450");
        p.s("M400,548 L395,575 M400,548 L405,575");
        // arms
        p.f("M370,246 C346,268 332,300 340,332 C348,338 358,334 359,326 C354,302 362,280 378,264 Z");
        p.f(fl("M370,246 C346,268 332,300 340,332 C348,338 358,334 359,326 C354,302 362,280 378,264 Z"));
        // neck, body, shell top, waist band
        p.f(rect(390, 210, 20, 30));
        p.f("M358,256 C360,240 380,234 400,234 C420,234 440,240 442,256 C442,292 437,314 438,334 L362,334 C363,314 358,292 358,256 Z");
        p.f("M366,282 Q382,252 398,282 Z");
        p.f("M402,282 Q418,252 434,282 Z");
        p.s("M382,282 L382,266 M418,282 L418,266");
        p.f("M360,330 Q400,350 440,330 L441,345 Q400,365 359,345 Z");
        // head
        p.f(circle(400, 175, 52));
        p.f("M350,170 C348,120 380,112 400,124 C420,112 452,120 450,170 C436,152 420,142 400,152 C380,142 364,152 350,170 Z");
        face(p, 400, 180);
        // starfish in her hair
        p.f(star(440, 128, 18, 8));
      },
    },
    {
      id: "fairy",
      label: "🧚‍♀️",
      draw(p) {
        // ground, flowers, mushrooms, sparkles
        p.s("M0,545 Q200,525 400,545 T800,545");
        flower(p, 90, 560, 20);
        flower(p, 710, 565, 20);
        p.f(rect(610, 510, 22, 40));
        p.f("M585,515 C585,470 657,470 657,515 Z");
        p.f(circle(608, 495, 7));
        p.f(circle(632, 490, 6));
        p.f(sparkle(120, 120, 28));
        p.f(sparkle(680, 110, 30));
        p.f(star(700, 300, 22));
        p.f(heart(110, 330, 26));
        p.f(sparkle(160, 450, 18));
        // wings
        const upper = "M392,262 C330,150 205,140 218,230 C226,282 320,292 392,282 Z";
        const lower = "M392,296 C330,300 258,350 285,392 C315,425 370,362 394,316 Z";
        p.f(upper); p.f(fl(upper));
        p.f(lower); p.f(fl(lower));
        p.f(circle(272, 222, 20)); p.f(circle(528, 222, 20));
        p.f(circle(318, 362, 12)); p.f(circle(482, 362, 12));
        // hair behind
        p.f("M400,95 C335,95 322,150 333,205 C338,232 356,238 366,232 L434,232 C444,238 462,232 467,205 C478,150 465,95 400,95 Z");
        // legs and shoes
        p.f("M383,430 L381,505 L395,505 L397,430 Z");
        p.f("M403,430 L405,505 L419,505 L417,430 Z");
        p.f(ellipse(384, 510, 15, 8));
        p.f(ellipse(416, 510, 15, 8));
        // wand arm (up) and other arm (down)
        p.s("M318,232 L292,170");
        p.f(star(286, 152, 28));
        p.f("M376,276 C356,264 336,250 324,234 C318,238 318,244 322,248 C336,266 352,282 372,294 Z");
        p.f("M424,276 C440,300 450,330 452,355 C446,360 440,358 440,352 C438,330 430,305 420,290 Z");
        p.f(circle(320, 238, 10));
        p.f(circle(447, 360, 10));
        // dress with a petal hem
        p.f("M374,262 L426,262 L434,330 L472,420 C452,442 432,420 420,442 C406,426 394,426 380,442 C368,420 348,442 328,420 L366,330 Z");
        p.s("M368,320 Q400,332 432,320");
        // neck, head, fringe, flower crown
        p.f(rect(392, 232, 16, 32));
        p.f(circle(400, 192, 48));
        p.f("M354,186 C352,142 380,134 400,145 C420,134 448,142 446,186 C432,170 418,162 400,170 C382,162 368,170 354,186 Z");
        flower(p, 366, 146, 12);
        flower(p, 400, 134, 13);
        flower(p, 434, 146, 12);
        face(p, 400, 198);
      },
    },
    {
      id: "fairyhouse",
      label: "🍄",
      draw(p) {
        // sky
        p.f(circle(690, 90, 42));
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          p.s(`M${690 + 54 * Math.cos(a)},${90 + 54 * Math.sin(a)} L${690 + 74 * Math.cos(a)},${90 + 74 * Math.sin(a)}`);
        }
        p.f(cloud(130, 100, 70));
        p.f(sparkle(560, 70, 22));
        p.f(sparkle(250, 200, 18));
        // little butterflies
        for (const [x, y] of [[120, 260], [680, 250]]) {
          p.f(`M${x},${y - 4} C${x - 50},${y - 55} ${x - 70},${y + 10} ${x},${y + 4} Z`);
          p.f(`M${x},${y - 4} C${x + 50},${y - 55} ${x + 70},${y + 10} ${x},${y + 4} Z`);
          p.f(`M${x},${y + 2} C${x - 40},${y + 10} ${x - 35},${y + 45} ${x},${y + 10} Z`);
          p.f(`M${x},${y + 2} C${x + 40},${y + 10} ${x + 35},${y + 45} ${x},${y + 10} Z`);
          p.f(ellipse(x, y + 2, 5, 18));
        }
        // ground
        p.s("M0,525 Q200,505 400,525 T800,525");
        // mushroom house
        p.f("M292,300 C285,380 285,470 290,525 L510,525 C515,470 515,380 508,300 Z");
        p.f("M210,310 C210,140 590,140 590,310 C540,325 260,325 210,310 Z");
        p.f(circle(300, 245, 24));
        p.f(circle(400, 205, 30));
        p.f(circle(500, 245, 24));
        p.f(circle(370, 280, 14));
        p.f(circle(445, 282, 16));
        // windows and door
        p.f(circle(338, 390, 26));
        p.s("M338,364 L338,416 M312,390 L364,390");
        p.f(circle(462, 390, 26));
        p.s("M462,364 L462,416 M436,390 L488,390");
        p.f("M368,525 L368,450 A32,32 0 0 1 432,450 L432,525 Z");
        p.f(circle(420, 488, 5));
        p.f(heart(400, 445, 14));
        // stepping stones, little mushrooms, flowers
        p.f(ellipse(400, 548, 34, 10));
        p.f(ellipse(395, 575, 38, 11));
        p.f(rect(118, 500, 18, 34));
        p.f("M98,505 C98,468 156,468 156,505 Z");
        p.f(circle(118, 490, 6));
        p.f(rect(668, 505, 16, 30));
        p.f("M650,510 C650,478 702,478 702,510 Z");
        flower(p, 230, 560, 18);
        flower(p, 575, 560, 18);
        flower(p, 740, 565, 16);
      },
    },
    {
      id: "seafriends",
      label: "🐚",
      draw(p) {
        p.s("M0,60 Q50,35 100,60 T200,60 T300,60 T400,60 T500,60 T600,60 T700,60 T800,60");
        p.s("M0,545 Q200,520 400,545 T800,545");
        // jellyfish
        for (const d of ["M150,250 Q135,290 152,320 T150,380", "M175,255 Q160,300 178,335 T175,400", "M200,255 Q215,300 198,335 T200,400", "M225,250 Q240,290 222,320 T225,380"]) p.s(d);
        p.f("M120,255 C120,160 255,160 255,255 C230,265 145,265 120,255 Z");
        p.f(ellipse(165, 220, 6, 8));
        p.f(ellipse(210, 220, 6, 8));
        p.s("M178,238 Q188,246 198,238");
        // octopus
        for (const d of [
          "M565,300 C540,350 510,360 520,400 C528,420 548,410 540,395",
          "M595,310 C590,360 570,390 585,420 C595,435 612,422 600,410",
          "M635,310 C640,360 660,390 645,420 C635,435 618,422 630,410",
          "M665,300 C690,350 720,360 710,400 C702,420 682,410 690,395",
        ]) p.s(d);
        p.f("M550,300 C540,200 690,200 680,300 C660,320 570,320 550,300 Z");
        face(p, 615, 265);
        // clam with a pearl
        p.f("M300,500 C300,420 500,420 500,500 Z");
        p.s("M340,498 L334,466 M370,498 L368,455 M400,498 L400,452 M430,498 L432,455 M460,498 L466,466");
        p.f("M300,500 C320,545 480,545 500,500 Z");
        p.f(circle(400, 505, 22));
        // starfish, shells, bubbles, little fish
        p.f(star(120, 520, 38, 17));
        p.f(star(700, 515, 32, 14));
        p.f("M590,560 C590,525 640,525 640,560 Z");
        p.s("M603,560 L608,534 M615,560 L615,530 M627,560 L622,534");
        p.f(circle(330, 150, 15));
        p.f(circle(355, 115, 10));
        p.f(circle(340, 88, 6));
        p.f("M470,160 L500,142 L500,178 Z");
        p.f(ellipse(445, 160, 34, 21));
        p.f(circle(430, 155, 5));
        p.f(heart(620, 140, 24));
      },
    },
    {
      id: "car",
      label: "🚗",
      draw(p) {
        p.f(circle(690, 90, 42));
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a);
          p.s(`M${(690 + 58 * c).toFixed(1)},${(90 + 58 * s).toFixed(1)} L${(690 + 78 * c).toFixed(1)},${(90 + 78 * s).toFixed(1)}`);
        }
        p.f(cloud(150, 110, 70));
        p.f(cloud(430, 80, 50));
        // road
        p.s("M0,508 L800,508");
        for (let x = 30; x < 800; x += 160) p.s(`M${x},560 L${x + 80},560`);
        // car body and windows
        p.f("M150,420 C150,380 170,360 210,355 L280,350 L330,270 C340,255 355,250 375,250 L520,250 C545,250 560,262 575,280 L620,345 L650,352 C680,358 690,380 690,420 L690,440 C690,452 680,460 668,460 L172,460 C160,460 150,452 150,440 Z");
        p.f("M345,345 L380,275 L440,275 L440,345 Z");
        p.f("M460,345 L460,275 L520,275 C535,275 545,282 552,292 L590,345 Z");
        p.s("M450,355 L450,455");
        p.f(rect(470, 375, 28, 8));
        p.f(rect(395, 375, 28, 8));
        p.f(ellipse(668, 392, 12, 16));
        p.f(rect(152, 385, 14, 26));
        // wheels
        for (const x of [270, 570]) {
          p.f(circle(x, 460, 48));
          p.f(circle(x, 460, 20));
        }
        p.f(heart(250, 300, 26));
        p.f(star(560, 190, 22));
      },
    },
    {
      id: "train",
      label: "🚂",
      draw(p) {
        p.f(circle(700, 80, 40));
        p.f(cloud(600, 140, 55));
        // smoke
        p.f(cloud(190, 175, 42));
        p.f(cloud(270, 115, 58));
        p.f(cloud(390, 70, 68));
        // track
        p.s("M0,500 L800,500");
        for (let x = 10; x < 800; x += 70) p.f(rect(x, 506, 36, 16));
        // carriage
        p.f(rect(470, 300, 230, 140));
        p.f("M455,300 L715,300 L700,272 L470,272 Z");
        p.f(rect(495, 325, 70, 55));
        p.f(rect(605, 325, 70, 55));
        p.f(heart(585, 412, 18));
        p.f(rect(430, 412, 40, 14));
        // engine: chimney, cab, boiler
        p.f("M160,320 L160,252 L140,215 L220,215 L200,252 L200,320 Z");
        p.f(rect(300, 240, 130, 200));
        p.f("M285,240 L445,240 L445,220 L285,220 Z");
        p.f(rect(330, 268, 70, 60));
        p.f("M300,320 L150,320 C122,320 110,345 110,380 C110,415 122,440 150,440 L300,440 Z");
        p.s("M200,320 L200,440");
        p.s("M255,320 L255,440");
        p.f(circle(128, 380, 13));
        p.f("M125,440 L82,496 L150,496 L150,440 Z");
        // wheels
        for (const [x, r, y] of [[178, 38, 460], [262, 38, 460], [370, 38, 460], [525, 30, 468], [645, 30, 468]]) {
          p.f(circle(x, y, r));
          p.f(circle(x, y, r * 0.3));
        }
        p.f(rect(172, 456, 204, 10));
      },
    },
    {
      id: "firetruck",
      label: "🚒",
      draw(p) {
        p.f(cloud(130, 110, 70));
        p.f(cloud(620, 90, 60));
        p.f(star(380, 80, 26));
        p.s("M0,512 L800,512");
        // box and cab
        p.f("M100,460 L100,320 L470,320 L470,460 Z");
        p.f("M540,260 L540,238 C540,224 570,224 570,238 L570,260 Z");
        p.f("M470,460 L470,260 L600,260 L670,350 L700,360 L700,460 Z");
        p.f("M490,280 L590,280 L640,345 L490,345 Z");
        p.s("M555,360 L555,455");
        p.f(rect(570, 375, 26, 8));
        p.f(ellipse(688, 388, 9, 15));
        p.f(rect(680, 432, 40, 24));
        // compartments, hose reel, stripe
        p.f(rect(122, 342, 120, 85));
        p.f(rect(262, 342, 90, 85));
        p.f(circle(410, 385, 38));
        p.f(circle(410, 385, 14));
        p.s("M100,445 L470,445");
        // ladder
        p.f(rect(110, 282, 380, 30));
        for (let x = 145; x < 480; x += 42) p.s(`M${x},282 L${x},312`);
        // wheels
        for (const x of [210, 590]) {
          p.f(circle(x, 465, 45));
          p.f(circle(x, 465, 18));
        }
        // fire hydrant
        p.f("M742,446 C742,418 778,418 778,446 Z");
        p.f(rect(745, 446, 30, 66));
        p.f(rect(775, 466, 12, 16));
      },
    },
  ];

  // Draw a page's outlines onto a 2D canvas context of any size.
  // Tracing pages (page.trace) are drawn as grey dotted guides instead.
  const DOT = 15; // gap between dots on tracing guides
  function renderPage(ctx, page, width, height, step) {
    const scale = Math.min(width / 800, height / 600);
    ctx.save();
    ctx.translate((width - 800 * scale) / 2, (height - 600 * scale) / 2);
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // How lines look:
    //   solid  black outlines (coloring pages)
    //   trace  grey dots to trace
    //   now    big purple dots: the part to trace in this step of a lesson
    //   faint  pale dots: parts of a lesson already done
    //   soft   thin grey lines: the finished picture of a lesson
    let mode = page.trace ? "trace" : "solid";
    let baseK = 1;
    const STYLES = {
      solid: { color: "#2b2b2b", width: 7, gap: 0 },
      trace: { color: "#a3a7bd", width: 8, gap: DOT },
      now: { color: "#b44dff", width: 11, gap: 17 },
      faint: { color: "#d6d8e4", width: 6, gap: DOT },
      soft: { color: "#8d90a6", width: 6, gap: 0 },
    };

    function line(path, k) {
      k = (k || 1) * baseK; // k = how much the drawing is scaled at this moment
      const st = STYLES[mode];
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.width / k;
      ctx.setLineDash(st.gap ? [0.01, st.gap / k] : []);
      ctx.stroke(path);
      ctx.setLineDash([]);
    }
    function startDots(d, k) {
      k = (k || 1) * baseK;
      const re = /M\s*(-?[\d.]+)[,\s]+(-?[\d.]+)/g;
      let m;
      while ((m = re.exec(d))) {
        ctx.beginPath();
        ctx.arc(Number(m[1]), Number(m[2]), 10 / k, 0, Math.PI * 2);
        ctx.fillStyle = "#38c96b";
        ctx.fill();
        ctx.lineWidth = 3 / k;
        ctx.strokeStyle = "#fff";
        ctx.stroke();
      }
    }

    const p = {
      // outline only
      s(d, opts) {
        line(new Path2D(d));
        if ((opts && opts.start) || mode === "now") startDots(d);
      },
      mode(m) {
        mode = m;
      },
      // a small "this is what you're drawing" picture in the top corner
      goal(drawAll) {
        const x = 632, y = 14, w = 156, h = 117, k = w / 800;
        ctx.save();
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, 14); else ctx.rect(x, y, w, h);
        ctx.fillStyle = "#fff";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#e6b3ff";
        ctx.stroke();
        ctx.translate(x, y);
        ctx.scale(k, k);
        const saved = mode;
        baseK = k * 2.2;
        mode = "soft";
        drawAll();
        mode = saved;
        baseK = 1;
        ctx.restore();
      },
      // front shape: hide what is behind it, then outline it
      f(d, opts) {
        const path = new Path2D(d);
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "#000";
        ctx.fill(path);
        ctx.restore();
        line(path);
        if (opts && opts.start) startDots(d);
      },
      // a picture emoji (tracing pages only)
      // a grown-up's own drawing (its lines are the outlines)
      image(img) {
        if (img) ctx.drawImage(img, 0, 0, 800, 600);
      },
      emoji(e, x, y, size) {
        ctx.save();
        ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(e, x, y);
        ctx.restore();
      },
      // handwriting lines: top line, dashed middle line, baseline
      lines(baseline, cap, x0, x1) {
        x0 = x0 == null ? 30 : x0;
        x1 = x1 == null ? 770 : x1;
        ctx.save();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#9fc8f5";
        ctx.beginPath(); ctx.moveTo(x0, baseline - cap); ctx.lineTo(x1, baseline - cap); ctx.stroke();
        ctx.setLineDash([12, 10]);
        ctx.beginPath(); ctx.moveTo(x0, baseline - cap / 2); ctx.lineTo(x1, baseline - cap / 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#f59fc4";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x0, baseline); ctx.lineTo(x1, baseline); ctx.stroke();
        ctx.restore();
      },
      // dotted letters to trace, centred on cx, sitting on the baseline
      write(text, cx, baseline, cap, glyphs) {
        const k = cap / 100;
        const gap = 22;
        const chars = Array.from(text);
        const total = chars.reduce((t, ch) => t + (glyphs[ch] ? glyphs[ch].w : 40), 0) + gap * (chars.length - 1);
        let x = cx - (total * k) / 2;
        for (const ch of chars) {
          const g = glyphs[ch];
          if (g) {
            ctx.save();
            ctx.translate(x, baseline - cap);
            ctx.scale(k, k);
            line(new Path2D(g.d), k);
            startDots(g.d, k);
            ctx.restore();
          }
          x += ((g ? g.w : 40) + gap) * k;
        }
      },
    };
    page.draw(p, step);
    ctx.restore();
  }

  window.SHAPES = { circle, ellipse, rect, heart, star, sparkle, cloud };
  window.COLORING_PAGES = PAGES;
  window.renderPage = renderPage;
})();
