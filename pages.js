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
  function paw(p, x, y) {
    p.f(ellipse(x, y + 8, 24, 20));
    p.f(circle(x - 26, y - 18, 10));
    p.f(circle(x - 9, y - 30, 10));
    p.f(circle(x + 9, y - 30, 10));
    p.f(circle(x + 26, y - 18, 10));
  }
  // mirror an x coordinate across the middle of the page
  const mx = (x) => 800 - x;

  // ---------- the pages ----------
  const PAGES = [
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
