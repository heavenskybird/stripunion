import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

// Local built HTML only: no production or partner requests.
const route = '/guides/premium-adult-video-subscription-value-privacy-guide';
const html = fs.readFileSync('dist' + route + '/index.html', 'utf8');
const output = process.env.VISUAL_OUTPUT_DIR || 'artifacts/visual-qa';
const browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {}) });
const results = [];
try {
  for (const width of [320, 360, 375, 390, 412, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.route('**/*', request => {
      const url = new URL(request.request().url());
      if (url.origin !== 'https://local.example') return request.abort();
      if (url.pathname.startsWith('/_astro/')) return request.fulfill({ contentType: url.pathname.endsWith('.css') ? 'text/css' : 'application/javascript', body: fs.readFileSync('dist' + url.pathname) });
      return request.fulfill({ contentType: 'text/html', body: html });
    });
    await page.goto('https://local.example' + route, { waitUntil: 'load' });
    for (const font of ['sans-serif', 'DejaVu Sans', 'monospace']) {
      const geometry = await page.evaluate(font => {
        const heading = document.querySelector('h1');
        heading.style.fontFamily = font;
        const range = document.createRange();
        range.selectNodeContents(heading);
        const rects = [...range.getClientRects()];
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          textLeft: Math.min(...rects.map(rect => rect.left)),
          textRight: Math.max(...rects.map(rect => rect.right))
        };
      }, font);
      results.push({ width, font, ...geometry });
      if (geometry.overflow > 2 || geometry.textLeft < -2 || geometry.textRight > width + 2) {
        fs.mkdirSync(output, { recursive: true });
        await page.screenshot({ path: path.join(output, 'guide-hero-overflow.png'), fullPage: true });
      }
      assert.ok(geometry.overflow <= 2 && geometry.textLeft >= -2 && geometry.textRight <= width + 2,
        'Guide hero text overflows: ' + JSON.stringify({ width, font, ...geometry }));
    }
    await page.close();
  }
  console.log('GUIDE_HERO_BROWSER_PASS cases=' + results.length);
} finally {
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(path.join(output, 'guide-hero-report.json'), JSON.stringify(results, null, 2) + '\n');
  await browser.close();
}
