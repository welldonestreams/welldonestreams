'use strict';
// Run with NODE_PATH pointing to Playwright and PLAYWRIGHT_BROWSERS_PATH set.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
let browser, server, origin;
before(async () => {
  const root = path.resolve(__dirname, '..');
  server = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, 'http://localhost').pathname;
      const file = path.join(root, pathname.endsWith('/') ? `${pathname}index.html` : pathname);
      const body = await fs.readFile(file);
      res.setHeader('Content-Type', file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'text/javascript' : 'text/html');
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  if (browser) await browser.close();
  if (server) await new Promise(resolve => server.close(resolve));
});
async function open(t, width = 390, reducedMotion = 'no-preference') {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion });
  t.after(() => context.close());
  const page = await context.newPage();
  // Only first-party files: no analytics, remote artwork, or price services.
  await page.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
  await page.goto(`${origin}/onepiece/`);
  await page.locator('#collection-view').waitFor({ state: 'visible' });
  return page;
}
async function targetSize(page, selector) {
  const boxes = await page.locator(selector).evaluateAll(nodes => nodes.filter(n => n.getClientRects().length).map(n => ({ label: n.id || n.textContent.trim(), width: n.getBoundingClientRect().width, height: n.getBoundingClientRect().height })));
  assert.ok(boxes.length, `No visible controls: ${selector}`);
  for (const box of boxes) assert.ok(box.width >= 44 && box.height >= 44, `${box.label}: ${box.width} × ${box.height}, expected at least 44 × 44`);
}
test('keyboard focus remains visible on search and select controls', async t => {
  const page = await open(t);
  for (const selector of ['#collection-search', '#set-filter']) {
    await page.locator(selector).focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    const style = await page.locator(selector).evaluate(n => ({ width: getComputedStyle(n).outlineWidth, style: getComputedStyle(n).outlineStyle }));
    assert.notEqual(style.style, 'none', selector);
    assert.ok(parseFloat(style.width) >= 2, `${selector} needs a visible focus outline`);
  }
});

test('phone controls provide 44px touch targets in collection, deck and dialogs', async t => {
  const page = await open(t);
  await targetSize(page, '.view-tab, .color-chip, #collection-search, #set-filter');
  await page.click('#import-open');
  await targetSize(page, '#import-close');
  await page.click('.custom-card-details summary');
  await targetSize(page, '#custom-card-name, .custom-card-details summary');
  await page.click('#import-close');
  await page.click('[data-view="deck"]');
  await targetSize(page, '.card-add, .leader-pick, #deck-delete, #deck-price-refresh');
  await page.locator('.card-add').first().click();
  await targetSize(page, '.deck-stepper button');
  await page.click('[data-view="converter"]');
  await targetSize(page, '#paste-button, #sample-button');
});

test('prefers-reduced-motion collapses transition duration to ~0', async t => {
  const fast = await open(t, 390, 'no-preference');
  const fastCard = fast.locator('.collection-card').first();
  await fastCard.waitFor({ state: 'visible' });
  const fastDur = await fastCard.evaluate(n => getComputedStyle(n).transitionDuration);
  assert.ok(fastDur.includes('0.16s'), `expected default transition, got ${fastDur}`);

  const slow = await open(t, 390, 'reduce');
  const slowCard = slow.locator('.collection-card').first();
  await slowCard.waitFor({ state: 'visible' });
  const slowDur = await slowCard.evaluate(n => getComputedStyle(n).transitionDuration);
  for (const s of slowDur.split(',')) assert.ok((parseFloat(s) || 0) <= 0.02, `expected ~0s transition under reduced motion, got ${slowDur}`);
});

test('status updates are announced through live regions', async t => {
  const page = await open(t);
  const live = ['#toast', '#results-line', '#deck-price-status', '#deck-export-feedback', '#deck-mass-entry-warning', '#tcgplayer-warning'];
  for (const sel of live) {
    const role = await page.locator(sel).getAttribute('role');
    const ariaLive = await page.locator(sel).getAttribute('aria-live');
    assert.ok(role === 'status' || role === 'alert' || !!ariaLive, `${sel} must be a live region`);
  }
  assert.equal(await page.locator('#deck-status').getAttribute('role'), 'status');
});

test('conversion updates the status announcement region', async t => {
  const page = await open(t);
  await page.click('[data-view="converter"]');
  await page.click('#sample-button');
  const status = page.locator('#deck-status');
  await status.waitFor({ state: 'visible' });
  const text = await status.textContent();
  assert.notEqual(text, 'Ready');
  assert.ok(/cards/i.test(text), `status should report card counts, got "${text}"`);
});
