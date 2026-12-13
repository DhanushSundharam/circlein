import fs from 'node:fs/promises';
import path from 'node:path';
import { renderPage, renderNotFound } from '../.seo-build/entry-prerender.js';
import { PUBLIC_PATHS, SITE_URL } from '../src/seo/site.js';
import { renderSeoHead } from '../src/seo/render-head.js';

const template = await fs.readFile('dist/index.html', 'utf8');
const headPattern = /<!-- seo:head:start -->[\s\S]*?<!-- seo:head:end -->/;
if (!headPattern.test(template) || !template.includes('<div id="root"></div>')) throw new Error('Prerender markers missing from Vite output.');
for (const pathname of PUBLIC_PATHS) {
  const page = renderPage(pathname);
  const html = template.replace(headPattern, `<!-- seo:head:start -->\n    ${page.head}\n    <!-- seo:head:end -->`)
    .replace('<div id="root"></div>', `<div id="root" data-prerendered="${pathname}">${page.html}</div>`);
  const target = pathname === '/' ? 'dist/index.html' : path.join('dist', pathname.slice(1), 'index.html');
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, html);
}
// A fallback shell never incorrectly tells crawlers a missing URL is an indexable homepage.
const fallback = template.replace(headPattern, `<!-- seo:head:start -->\n${renderSeoHead('/404')}\n<!-- seo:head:end -->`);
await fs.writeFile('dist/404.html', fallback.replace('<div id="root"></div>', `<div id="root">${renderNotFound()}</div>`));
// Use this shell for account routes instead of serving homepage content there.
await fs.writeFile('dist/app.html', fallback);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PUBLIC_PATHS.map((pathname) => `  <url><loc>${SITE_URL}${pathname}</loc></url>`).join('\n')}\n</urlset>\n`;
await fs.writeFile('dist/sitemap.xml', sitemap);
await fs.writeFile('public/sitemap.xml', sitemap);
console.log(`Prerendered ${PUBLIC_PATHS.length} public pages with unique metadata and generated sitemap.xml.`);
