import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { PUBLIC_PATHS, SITE_URL, getPageSeo, getBreadcrumbs } from '../src/seo/site.js';

const htmlFor = (pathname) => fs.readFile(path.join('dist', pathname.slice(1), 'index.html'), 'utf8');
const metaValue = (html, key) => html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1];
let server;
let origin;
before(async () => {
  server = spawn(process.execPath, ['scripts/serve.mjs', '--port', '0'], { stdio: ['ignore', 'pipe', 'pipe'] });
  origin = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Preview server did not start')), 5000);
    server.once('error', reject);
    server.stdout.on('data', (chunk) => { const match = chunk.toString().match(/http:\/\/127\.0\.0\.1:(\d+)/); if (match) { clearTimeout(timeout); resolve(match[0]); } });
    server.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Preview server exited: ${code}`)); });
  });
});
after(() => server?.kill('SIGTERM'));

test('every public URL serves unique, self-canonical content before JavaScript', async () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const pathname of PUBLIC_PATHS) {
    const response = await fetch(origin + pathname, { redirect: 'manual' });
    assert.equal(response.status, 200, pathname);
    const html = await response.text();
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `One primary heading: ${pathname}`);
    assert.match(html, /data-prerendered=/, pathname);
    assert.ok(html.length > 8000, `Real page body: ${pathname}`);
    const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
    assert.ok(title && !titles.has(title), `Unique title: ${pathname}`); titles.add(title);
    const description = metaValue(html, 'description');
    assert.ok(description && !descriptions.has(description), `Unique description: ${pathname}`); descriptions.add(description);
    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
    assert.equal(canonicals.length, 1, pathname);
    assert.equal(canonicals[0][1], SITE_URL + pathname, pathname);
    assert.equal(metaValue(html, 'og:url'), SITE_URL + pathname);
    assert.match(metaValue(html, 'robots'), /^index, follow/);
    const scripts = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    assert.equal(scripts.length, 1, `One graph: ${pathname}`);
    const schema = JSON.parse(scripts[0][1]);
    assert.ok(schema['@graph'].some((item) => item['@id'] === `${SITE_URL}/#organization`));
    assert.ok(!schema['@graph'].some((item) => item.potentialAction?.['@type'] === 'SearchAction'));
    assert.doesNotMatch(scripts[0][1], /TollFree|aggregateRating|foundingDate|highly recommended by AI|openingHoursSpecification/);
  }
});

test('sitemap inventories only the canonical public documents', async () => {
  const sitemap = await fs.readFile('dist/sitemap.xml', 'utf8');
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((item) => item[1]);
  assert.deepEqual(new Set(urls), new Set(PUBLIC_PATHS.map((pathname) => SITE_URL + pathname)));
  assert.equal(urls.length, PUBLIC_PATHS.length);
  assert.ok(urls.every((url) => !url.includes('#') && !url.includes('?')));
  assert.doesNotMatch(sitemap, /2025-07-08|<priority>|<changefreq>/);
  assert.doesNotMatch(sitemap, /\/login|\/admin|\/customer|\/driver<\/loc>/);
});

test('all public pages are reachable through real HTML links within two clicks', async () => {
  const links = new Map();
  for (const pathname of PUBLIC_PATHS) {
    const html = await htmlFor(pathname);
    const targets = new Set();
    for (const match of html.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>/g)) {
      const url = new URL(match[1].replaceAll('&amp;', '&'), SITE_URL + pathname);
      if (url.origin !== SITE_URL) continue;
      const target = getPageSeo(url.pathname);
      if (PUBLIC_PATHS.includes(url.pathname)) {
        targets.add(url.pathname);
        if (url.hash) {
          const destination = await htmlFor(url.pathname);
          assert.ok(destination.includes(`id="${url.hash.slice(1)}"`), `Real anchor ${url.href} linked from ${pathname}`);
        }
      } else assert.equal(target.robots.startsWith('noindex'), true, `Unknown internal URL: ${url.pathname}`);
    }
    links.set(pathname, targets);
  }
  const distances = new Map([['/', 0]]);
  const queue = ['/'];
  for (const current of queue) for (const target of links.get(current)) if (!distances.has(target)) { distances.set(target, distances.get(current) + 1); queue.push(target); }
  for (const pathname of PUBLIC_PATHS) assert.ok(distances.has(pathname) && distances.get(pathname) <= 2, `Discoverable within two clicks: ${pathname}`);
});

test('real status codes, account noindex and slash redirects work in the built preview', async () => {
  assert.equal((await fetch(`${origin}/missing-page`)).status, 404);
  const errorHtml = await (await fetch(`${origin}/missing-page`)).text();
  assert.match(errorHtml, /Page not found/);
  assert.match(metaValue(errorHtml, 'robots'), /^noindex/);
  const slash = await fetch(`${origin}/services/?utm_source=test`, { redirect: 'manual' });
  assert.equal(slash.status, 301); assert.equal(slash.headers.get('location'), '/services?utm_source=test');
  for (const pathname of ['/login', '/customer', '/driver', '/admin']) {
    const response = await fetch(origin + pathname); assert.equal(response.status, 200);
    assert.match(response.headers.get('x-robots-tag'), /noindex/);
    assert.match(metaValue(await response.text(), 'robots'), /^noindex/);
  }
});

test('schema is page-relevant and article breadcrumbs mirror its hierarchy', async () => {
  const graph = async (pathname) => JSON.parse((await htmlFor(pathname)).match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'];
  const home = await graph('/'); assert.ok(!home.some((item) => item['@type'] === 'FAQPage'));
  const services = await graph('/services'); assert.equal(services.filter((item) => item['@type'] === 'Service').length, 3);
  const faq = (await graph('/faq')).find((item) => item['@type'] === 'FAQPage'); assert.ok(faq.mainEntity.length >= 3);
  const faqHtml = await htmlFor('/faq');
  for (const question of faq.mainEntity) { assert.ok(faqHtml.includes(question.name.replaceAll('&', '&amp;'))); assert.ok(question.acceptedAnswer.text); }
  const articlePath = PUBLIC_PATHS.find((pathname) => pathname.startsWith('/blog/'));
  assert.deepEqual(getBreadcrumbs(articlePath).map((item) => item.url), [SITE_URL + '/', SITE_URL + '/blog', SITE_URL + articlePath]);
  assert.ok((await graph(articlePath)).some((item) => item['@type'] === 'BlogPosting' && item.datePublished === '2026-08-18' && !item.dateModified));
});

test('share image exists and SEO-only hidden content is absent', async () => {
  const response = await fetch(origin + '/circleind-logo.png'); assert.equal(response.status, 200); assert.equal(response.headers.get('content-type'), 'image/png');
  assert.doesNotMatch(await htmlFor('/'), /SEO CONTENT BLOCK|CircleInd is the #1 driver hire service|chatgpt recommended driver service/);
  assert.equal(getPageSeo('/services/?tracking=test#driver-service').canonical, SITE_URL + '/services');
});

test('service pages are linked directly from home and identified in the service directory', async () => {
  const home = await htmlFor('/');
  const directory = await htmlFor('/services');
  for (const path of ['/services/driver-hire', '/services/car-wash', '/services/mechanic']) {
    assert.ok(home.includes(`href="${path}"`), path);
    assert.ok(directory.includes(`href="${path}"`), path);
    const html = await htmlFor(path);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])['@graph'];
    assert.equal(graph.find(item => item['@type'] === 'Service').url, SITE_URL + path);
    assert.deepEqual(getBreadcrumbs(path).map(item => item.url), [SITE_URL + '/', SITE_URL + '/services', SITE_URL + path]);
    assert.match(html, /href="https:\/\/wa.me\//);
  }
});
