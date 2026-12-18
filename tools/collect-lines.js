// Lists every piece of speech the app can say, into tools/lines.json.
// Run from the repo folder while it is being served on port 8765:
//   python3 -m http.server 8765 &   node tools/collect-lines.js
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("http://localhost:8765/");
  await page.waitForTimeout(800);
  const lines = await page.evaluate(() => {
    const K = window.GAME_KIT;
    const texts = [];
    for (const x of window.VOICE_LINES || []) texts.push(...(typeof x === "function" ? x() : [x]));
    for (const pg of window.TRACE_PAGES) for (const it of pg.say || []) texts.push(it.text);
    const out = {};
    for (const t of texts) for (const piece of K.splitSpeech(t)) {
      const key = K.speechKey(piece);
      if (!(key in out)) out[key] = piece;
    }
    return out;
  });
  fs.writeFileSync(path.join(__dirname, "lines.json"), JSON.stringify(lines, null, 1));
  console.log(Object.keys(lines).length, "pieces of speech");
  await browser.close();
})();
