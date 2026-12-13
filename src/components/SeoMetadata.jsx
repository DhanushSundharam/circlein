import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageSeo, getStructuredData, serializeJsonLd, SITE_URL } from '../seo/site';
import { T } from '../utils/content';

export default function SeoMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = getPageSeo(pathname);
    document.title = page.title;
    const meta = (attribute, key, content) => {
      let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
      if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, key); document.head.appendChild(element); }
      element.content = content;
    };
    meta('name', 'description', page.description);
    meta('name', 'robots', page.robots);
    for (const platform of ['og', 'twitter']) {
      const attribute = platform === 'og' ? 'property' : 'name';
      meta(attribute, `${platform}:title`, page.title);
      meta(attribute, `${platform}:description`, page.description);
      meta(attribute, `${platform}:url`, page.canonical || SITE_URL);
      meta(attribute, `${platform}:image`, `${SITE_URL}/circleind-logo.png`);
    }
    meta('property', 'og:type', page.blog ? 'article' : 'website');
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (page.canonical) {
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
      canonical.href = page.canonical;
    } else canonical?.remove();
    // One authoritative graph replaces the previous route's data during SPA navigation.
    document.querySelectorAll('script[type="application/ld+json"]').forEach((node) => node.remove());
    const structuredData = getStructuredData(pathname, T.en.faqs);
    if (structuredData) {
      const script = document.createElement('script'); script.type = 'application/ld+json'; script.id = 'seo-structured-data';
      script.textContent = serializeJsonLd(structuredData); document.head.appendChild(script);
    }
  }, [pathname]);
  return null;
}
