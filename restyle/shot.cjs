// node shot.cjs <file.html> [...]: full-page pictures at phone (390) and laptop (1440) width, saved next to each file.
// Prints sideways overflow, text under 13px and page errors. Uses Playwright from any project in the home folder.
const fs = require('fs'), path = require('path'), os = require('os');
const pw = fs.readdirSync(os.homedir()).map(d => path.join(os.homedir(), d, 'node_modules/playwright')).find(p => fs.existsSync(p));
if (!pw) { console.error('No Playwright found'); process.exit(1); }
const { chromium } = require(pw);
(async () => {
  const browser = await chromium.launch();
  for (const arg of process.argv.slice(2)) {
    const file = path.resolve(arg), base = file.replace(/\.html$/, '');
    for (const [name, width, height, scale] of [['phone', 390, 844, 2], ['laptop', 1440, 900, 1]]) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: 'light' });
      const errors = [];
      page.on('pageerror', e => errors.push(String(e)));
      await page.goto('file://' + file, { waitUntil: 'networkidle' });
      await page.waitForTimeout(800);
      const info = await page.evaluate(() => {
        const small = new Set();
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const el = walk.currentNode.parentElement, text = walk.currentNode.textContent.trim();
          if (text && el.getClientRects().length && parseFloat(getComputedStyle(el).fontSize) < 13) small.add(text.slice(0, 30));
        }
        return { over: document.documentElement.scrollWidth - innerWidth, small: [...small] };
      });
      await page.screenshot({ path: `${base}-${name}.png`, fullPage: true });
      console.log(`${path.basename(base)}-${name}.png`, '| sideways overflow', info.over, '| text under 13px:', info.small.length, info.small.slice(0, 5), errors.length ? '| ERRORS ' + errors.join(' ; ') : '');
      await page.close();
    }
  }
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
