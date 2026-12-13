import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { PUBLIC_PATHS, SITE_URL, getPageSeo } from '../src/seo/site.js';

const server = spawn(process.execPath, ['scripts/serve.mjs', '--port', '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
let browser;
try {
  const origin = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Preview server did not start')), 5000);
    server.once('error', reject);
    server.stdout.on('data', (chunk) => { const match = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/); if (match) { clearTimeout(timer); resolve(match[0]); } });
  });
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const staticPage = await noJs.newPage();
  for (const pathname of PUBLIC_PATHS) {
    await staticPage.goto(origin + pathname, { waitUntil: 'domcontentloaded' });
    assert.equal(await staticPage.locator('h1').count(), 1);
    assert.ok(await staticPage.locator('h1').isVisible(), `Heading readable without JS: ${pathname}`);
    assert.equal(await staticPage.title(), getPageSeo(pathname).title);
    assert.equal(await staticPage.locator('link[rel="canonical"]').getAttribute('href'), SITE_URL + pathname);
  }
  await noJs.close();
  console.log(`PASS: ${PUBLIC_PATHS.length} public pages readable and correctly identified without JavaScript.`);

  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  // Do not generate analytics or advertising traffic during local regression tests.
  await context.route('**/www.googletagmanager.com/**', (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(origin, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Company', exact: true }).click();
  await page.locator('#navbar-company-links').getByRole('link', { name: /^FAQ/ }).click();
  await page.waitForURL('**/faq');
  await page.waitForFunction(() => document.querySelector('link[rel="canonical"]').href.endsWith('/faq'));
  assert.equal(await page.title(), getPageSeo('/faq').title);
  const question = page.getByRole('button', { name: 'How do I book a driver?', exact: true });
  assert.equal(await question.getAttribute('aria-expanded'), 'true');
  await question.focus(); await question.press('Enter');
  await page.waitForFunction(() => document.querySelector('#faq-question-0').getAttribute('aria-expanded') === 'false');
  await page.getByRole('button', { name: 'Pricing', exact: true }).click();
  assert.equal(await page.locator('.faq-item-row').count(), 3);

  await page.locator('.navbar-links').getByRole('link', { name: 'Services', exact: true }).click();
  await page.waitForURL('**/services');
  await page.waitForFunction(() => document.querySelector('link[rel="canonical"]').href.endsWith('/services'));
  const serviceGraph = await page.locator('#seo-structured-data').textContent();
  assert.equal(JSON.parse(serviceGraph)['@graph'].filter((item) => item['@type'] === 'Service').length, 3);
  assert.ok(!serviceGraph.includes('FAQPage'));
  await page.goBack(); await page.waitForURL('**/faq');
  await page.waitForFunction(() => document.querySelector('link[rel="canonical"]').href.endsWith('/faq'));
  assert.equal(await page.locator('script[type="application/ld+json"]').count(), 1);
  console.log('PASS: client navigation, history, unique metadata, graph replacement, and keyboard FAQ/filter behavior.');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open navigation menu', exact: true }).click();
  await page.locator('#navbar-mobile-links').getByRole('link', { name: 'Services', exact: true }).click();
  await page.waitForURL('**/services');
  assert.equal(await page.getByRole('button', { name: 'Open navigation menu', exact: true }).getAttribute('aria-expanded'), 'false');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  assert.equal(overflow, false, 'Mobile services has no horizontal page overflow');
  await fs.mkdir('/private/tmp/circleind-seo-checks', { recursive: true });
  await page.screenshot({ path: '/private/tmp/circleind-seo-checks/services-mobile.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin + '/team', { waitUntil: 'networkidle' });
  assert.equal(await page.locator('.insta-team-card').count(), 3);
  assert.equal(await page.locator('.brand-illustration').count(), 0);
  assert.equal(await page.locator('.insta-name').filter({ hasText: 'Dhanush S' }).count(), 1);
  await page.screenshot({ path: '/private/tmp/circleind-seo-checks/team-desktop.png', fullPage: true });
  await page.goto(origin + '/missing-page', { waitUntil: 'networkidle' });
  assert.equal(await page.locator('h1').textContent(), 'Page not found');
  await page.waitForFunction(() => document.querySelector('meta[name="robots"]').content.startsWith('noindex'));
  assert.equal(errors.length, 0, errors.join('\n'));
  console.log('PASS: mobile menu and layout, original three Team cards without mascots, missing-page fallback, and no JavaScript page errors.');
  await context.close();
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
