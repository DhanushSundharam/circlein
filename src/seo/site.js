import { services } from '../data/services.js';
import { blogs } from '../data/blogs.js';

export const SITE_URL = 'https://circlein.in';
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PUBLIC_PAGES = {
  '/': { title: 'CircleInd | Driver Hire & Car Care in Gobichettipalayam', label: 'Home', description: 'Hire a driver for your own car or book vehicle washing and mechanic services in Gobichettipalayam. Explore CircleInd services and book through WhatsApp.', type: 'WebPage' },
  '/services': { title: 'Driver Hire, Vehicle Wash & Mechanics | CircleInd', label: 'Services', description: 'Explore CircleInd driver hire, vehicle washing and mechanic services in Gobichettipalayam. Learn how booking works and choose the service your car needs.', type: 'CollectionPage' },
  ...Object.fromEntries(Object.entries(services).map(([path, service]) => [path, {
    title: `${service.heading} | CircleInd`, label: service.label, description: service.description, type: 'WebPage',
  }])),
  '/whyus': { title: 'Why Choose CircleInd | Drivers & Local Car Care', label: 'Why choose CircleInd', description: 'Learn why customers choose CircleInd for drivers, travel in their own car and local vehicle-care partners in Gobichettipalayam, Tamil Nadu.', type: 'AboutPage' },
  '/team': { title: 'Meet the CircleInd Team | Leadership & Technical Development', label: 'Our team', description: 'Meet Thiyaaneswaran Thirumoorthy, Thirumoorthy and Dhanush S, the people behind CircleInd’s driver operations and technical development.', type: 'AboutPage' },
  '/faq': { title: 'Driver Booking & Vehicle Care FAQs | CircleInd', label: 'Frequently asked questions', description: 'Find answers about CircleInd driver bookings, vehicle washing, pricing, payments and service coverage in Gobichettipalayam. Get help before your next trip.', type: 'FAQPage' },
  '/blog': { title: 'CircleInd Blog | Driver Hiring & Company Updates', label: 'Blog', description: 'Read CircleInd company updates and articles about driver hiring, customer trust and local driver services in Gobichettipalayam.', type: 'CollectionPage' },
  '/support': { title: 'CircleInd Support | Booking Help & Contact Details', label: 'Support', description: 'Contact CircleInd support for help with driver bookings, vehicle washing, payments and your account. Find our email, phone and answers to common questions.', type: 'ContactPage' },
  '/privacy': { title: 'Privacy Policy | CircleInd', label: 'Privacy policy', description: 'Read the CircleInd privacy policy to understand how account, location, booking and device information is collected, used and handled.', type: 'WebPage' },
  '/terms': { title: 'Terms of Service | CircleInd', label: 'Terms of service', description: 'Read the terms for using CircleInd, including account eligibility, bookings, payments, cancellations and responsibilities for drivers and customers.', type: 'WebPage' },
  '/delete-account': { title: 'Delete Account & Data | CircleInd', label: 'Delete account', description: 'Request permanent CircleInd account deletion via mobile OTP without installing the app, and review what data is erased and retained.', type: 'WebPage' },
};
export const PUBLIC_PATHS = [...Object.keys(PUBLIC_PAGES), ...blogs.map((blog) => `/blog/${blog.slug}`)];

export function normalizePath(pathname) {
  const path = pathname.split(/[?#]/)[0];
  return path === '/' ? '/' : path.replace(/\/+$/, '') || '/';
}

export function getPageSeo(pathname) {
  const path = normalizePath(pathname);
  const blog = blogs.find((item) => path === `/blog/${item.slug}`);
  const page = PUBLIC_PAGES[path] || (blog && {
    title: blog.seoTitle || `${blog.title} | CircleInd Blog`, label: blog.title,
    description: 'Read about CircleInd’s approach to driver hiring, background checks and customer trust in Gobichettipalayam.',
    type: 'BlogPosting', blog,
  });
  return page ? { ...page, path, canonical: `${SITE_URL}${path}`, robots: 'index, follow, max-image-preview:large' }
    : { path, title: path === '/login' ? 'Sign In | CircleInd' : 'Page Not Found | CircleInd', description: 'CircleInd account access and navigation.', robots: 'noindex, follow', canonical: null, type: null };
}

export function getBreadcrumbs(pathname) {
  const page = getPageSeo(pathname);
  if (!page.canonical || page.path === '/') return [];
  return [{ name: 'Home', url: `${SITE_URL}/` },
    ...(services[page.path] ? [{ name: 'Services', url: `${SITE_URL}/services` }] : []),
    ...(page.blog ? [{ name: 'Blog', url: `${SITE_URL}/blog` }] : []),
    { name: page.label, url: page.canonical }];
}

export function getStructuredData(pathname, faqs = []) {
  const page = getPageSeo(pathname);
  if (!page.canonical) return null;
  const organization = {
    '@type': 'Organization', '@id': ORGANIZATION_ID, name: 'CircleInd', alternateName: 'Circle Ind',
    url: `${SITE_URL}/`, logo: `${SITE_URL}/circleind-logo.png`,
    description: 'CircleInd connects customers with drivers for their own cars and vehicle-care partners in Gobichettipalayam, Tamil Nadu, India.',
    email: 'circleindrive@gmail.com', telephone: '+918838038494',
    areaServed: { '@type': 'City', name: 'Gobichettipalayam' },
    contactPoint: { '@type': 'ContactPoint', telephone: '+918838038494', email: 'circleindrive@gmail.com', contactType: 'customer support', availableLanguage: ['English', 'Tamil'] },
  };
  const website = { '@type': 'WebSite', '@id': WEBSITE_ID, name: 'CircleInd', alternateName: 'Circle Ind', url: `${SITE_URL}/`, publisher: { '@id': ORGANIZATION_ID }, inLanguage: 'en-IN' };
  const breadcrumb = getBreadcrumbs(pathname);
  const webpage = { '@type': page.blog ? 'WebPage' : page.type, '@id': `${page.canonical}#webpage`, url: page.canonical, name: page.title, description: page.description, isPartOf: { '@id': WEBSITE_ID }, about: { '@id': ORGANIZATION_ID }, inLanguage: 'en-IN', ...(breadcrumb.length ? { breadcrumb: { '@id': `${page.canonical}#breadcrumb` } } : {}) };
  if (page.path === '/faq') {
    // Policy/coverage and numerical claims remain out of markup pending owner verification.
    webpage.mainEntity = faqs.filter((_, index) => [0, 4, 5, 6, 7, 9].includes(index)).map((faq) => ({ '@type': 'Question', name: faq.q, acceptedAnswer: { '@type': 'Answer', text: faq.a } }));
  }
  const graph = [organization, website, webpage];
  if (breadcrumb.length) graph.push({ '@type': 'BreadcrumbList', '@id': `${page.canonical}#breadcrumb`, itemListElement: breadcrumb.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.url })) });
  if (page.path === '/services' || services[page.path]) {
    const entries = services[page.path] ? [[page.path, services[page.path]]] : Object.entries(services);
    const items = entries.map(([path, service]) => ({
      '@type': 'Service', '@id': `${SITE_URL}${path}#service`, name: service.label,
      description: service.description, url: SITE_URL + path, provider: { '@id': ORGANIZATION_ID },
      areaServed: { '@type': 'City', name: 'Gobichettipalayam' },
    }));
    graph.push(...items);
    if (services[page.path]) webpage.mainEntity = { '@id': items[0]['@id'] };
  }
  if (page.path === '/team') {
    graph.push(...[
      ['thiyaaneswaran-thirumoorthy', 'Thiyaaneswaran Thirumoorthy', 'Founder & CEO'],
      ['thirumoorthy', 'Thirumoorthy', 'Co-founder & Head of Driver Operation'],
      ['dhanush-s', 'Dhanush S', 'Backend & Technical Development'],
    ].map(([id, name, jobTitle]) => ({ '@type': 'Person', '@id': `${SITE_URL}/team#${id}`, name, jobTitle, worksFor: { '@id': ORGANIZATION_ID } })));
  }
  if (page.path === '/blog') graph.push({ '@type': 'Blog', '@id': `${SITE_URL}/blog#blog`, url: page.canonical, name: 'CircleInd Blog', publisher: { '@id': ORGANIZATION_ID }, blogPost: blogs.map((blog) => ({ '@id': `${SITE_URL}/blog/${blog.slug}#article` })) });
  if (page.blog) graph.push({ '@type': 'BlogPosting', '@id': `${page.canonical}#article`, headline: page.blog.title, description: page.description, datePublished: page.blog.publishedDate, author: { '@id': ORGANIZATION_ID }, publisher: { '@id': ORGANIZATION_ID }, mainEntityOfPage: { '@id': webpage['@id'] }, isPartOf: { '@id': `${SITE_URL}/blog#blog` }, inLanguage: 'en-IN' });
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
