import NotFound from './pages/NotFound';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import ServiceDetail from './pages/ServiceDetail';
import { services } from './data/services';
import Services from './pages/Services';
import WhyUs from './pages/WhyUs';
import Team from './pages/Team';
import Faq from './pages/Faq';
import BlogList from './pages/BlogList';
import BlogPost from './pages/BlogPost';
import Support from './pages/Support';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import DeleteAccount from './pages/DeleteAccount';
import { Routes, Route } from 'react-router-dom';
import { T } from './utils/content';
import { renderSeoHead } from './seo/render-head';

const PAGES = { '/': Landing, '/services': Services, '/whyus': WhyUs, '/team': Team, '/faq': Faq, '/blog': BlogList, '/support': Support, '/privacy': Privacy, '/terms': Terms, '/delete-account': DeleteAccount };

export function renderPage(pathname) {
  const Page = Object.hasOwn(services, pathname) ? ServiceDetail : PAGES[pathname];
  const html = renderToString(
    <StaticRouter location={pathname}>
      <div className="app-container">
        <Navbar user={null} setUser={() => {}} />
        <main className="main-content" style={{ padding: 0, height: '100vh' }}>
          {Page ? <Page /> : <Routes><Route path="/blog/:slug" element={<BlogPost />} /></Routes>}
        </main>
      </div>
    </StaticRouter>,
  );
  if (!html.includes('<h1')) throw new Error(`No page heading rendered for ${pathname}`);
  return { html, head: renderSeoHead(pathname, T.en.faqs) };
}

export function renderNotFound() {
  return renderToString(<StaticRouter location="/404"><NotFound /></StaticRouter>);
}
