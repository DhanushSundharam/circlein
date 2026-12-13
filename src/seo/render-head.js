import { getPageSeo, getStructuredData, serializeJsonLd, SITE_URL } from './site.js';

export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

export function renderSeoHead(pathname, faqs = []) {
  const page = getPageSeo(pathname);
  const meta = (key, value, attribute = 'name') => `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`;
  const graph = getStructuredData(pathname, faqs);
  return [
    `<title>${escapeHtml(page.title)}</title>`,
    meta('description', page.description), meta('robots', page.robots),
    ...(page.canonical ? [`<link rel="canonical" href="${page.canonical}" />`] : []),
    meta('og:site_name', 'CircleInd', 'property'), meta('og:type', page.blog ? 'article' : 'website', 'property'),
    meta('og:locale', 'en_IN', 'property'), meta('og:title', page.title, 'property'),
    meta('og:description', page.description, 'property'), meta('og:url', page.canonical || SITE_URL, 'property'),
    meta('og:image', `${SITE_URL}/circleind-logo.png`, 'property'), meta('og:image:alt', 'CircleInd driver hire and vehicle care logo', 'property'),
    meta('twitter:card', 'summary'), meta('twitter:title', page.title), meta('twitter:description', page.description),
    meta('twitter:url', page.canonical || SITE_URL), meta('twitter:image', `${SITE_URL}/circleind-logo.png`),
    meta('twitter:image:alt', 'CircleInd driver hire and vehicle care logo'),
    ...(graph ? [`<script type="application/ld+json" id="seo-structured-data">${serializeJsonLd(graph)}</script>`] : []),
  ].join('\n    ');
}
