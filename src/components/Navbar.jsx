import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CarFront, ChevronDown, LogOut, Menu, User, X } from 'lucide-react';
import Logo from './Logo';
import './Navbar.css';

const PRIMARY_LINKS = [
  { label: 'Home', href: '/#home' },
  { label: 'Services', href: '/services' },
  { label: 'Why us', href: '/whyus' },
];
const COMPANY_LINKS = [
  { label: 'About us', href: '/#about', description: 'Get to know CircleInd' },
  { label: 'Our team', href: '/team', description: 'The people behind the journey' },
  { label: 'FAQ', href: '/faq', description: 'Answers before you book' },
  { label: 'Blog', href: '/blog', description: 'Stories and useful tips' },
  { label: 'Contact', href: '/#contact', description: 'Start a conversation' },
];
const SUPPORT_LINK = { label: 'Support', href: '/support' };
const MOBILE_LINKS = [...PRIMARY_LINKS, ...COMPANY_LINKS, SUPPORT_LINK];
const BOOKING_URL = 'https://wa.me/918838038494?text=Hi!%20I%20want%20to%20book%20a%20driver%20through%20CircleInd.';

const Navbar = ({ user, setUser }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const headerRef = useRef(null);
  const companyButtonRef = useRef(null);
  const mobileButtonRef = useRef(null);
  const [activeSection, setActiveSection] = useState('home');
  const [companyOpen, setCompanyOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollToSection = (hash) => {
    const section = document.getElementById(hash.slice(1));
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY
      - (headerRef.current?.offsetHeight || 72) - 16;
    window.scrollTo({ top: Math.max(0, top), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  useEffect(() => {
    setCompanyOpen(false);
    setMobileOpen(false);
    if (location.pathname !== '/' || !location.hash) return;
    const frame = requestAnimationFrame(() => scrollToSection(location.hash));
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (location.pathname !== '/') return;
    const updateSection = () => {
      const offset = (headerRef.current?.offsetHeight || 72) + 32;
      let current = 'home';
      for (const id of ['home', 'about', 'contact']) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= offset) current = id;
      }
      setActiveSection(current);
    };
    updateSection();
    window.addEventListener('scroll', updateSection, { passive: true });
    return () => window.removeEventListener('scroll', updateSection);
  }, [location.pathname]);

  useEffect(() => {
    const dismiss = (event) => {
      if (!headerRef.current?.contains(event.target)) {
        setCompanyOpen(false);
        setMobileOpen(false);
      }
    };
    const escape = (event) => {
      if (event.key !== 'Escape') return;
      if (companyOpen) companyButtonRef.current?.focus();
      else if (mobileOpen) mobileButtonRef.current?.focus();
      setCompanyOpen(false);
      setMobileOpen(false);
    };
    const breakpoint = window.matchMedia('(min-width: 1024px)');
    const resetMenus = () => { setMobileOpen(false); setCompanyOpen(false); };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    breakpoint.addEventListener('change', resetMenus);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
      breakpoint.removeEventListener('change', resetMenus);
    };
  }, [companyOpen, mobileOpen]);

  const isActive = (href) => href.includes('#')
    ? location.pathname === '/' && activeSection === href.split('#')[1]
    : location.pathname === href || location.pathname.startsWith(`${href}/`);

  const onNavigate = (event, href) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setCompanyOpen(false);
    setMobileOpen(false);
    if (location.pathname === '/' && href.includes('#') && location.hash === href.slice(1)) {
      scrollToSection(location.hash);
    }
  };

  const renderLink = (link, className) => (
    <Link key={link.href} to={link.href} className={`${className}${isActive(link.href) ? ' is-active' : ''}`}
      aria-current={isActive(link.href) ? (link.href.includes('#') ? 'location' : 'page') : undefined}
      onClick={(event) => onNavigate(event, link.href)}>
      {link.label}
    </Link>
  );

  return (
    <header className="navbar" ref={headerRef} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        setCompanyOpen(false);
        setMobileOpen(false);
      }
    }}>
      <div className="navbar-container">
        <Link to="/#home" className="navbar-brand" aria-label="CircleInd home" onClick={(event) => onNavigate(event, '/#home')}>
          <span className="navbar-mark" aria-hidden="true"><Logo size={44} /></span>
          <span className="navbar-wordmark">Circle<span>Ind</span></span>
        </Link>
        {!user && <nav className="navbar-links" aria-label="Main navigation">
          {PRIMARY_LINKS.map((link) => renderLink(link, 'nav-link'))}
          <div className="navbar-company" onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setCompanyOpen(false);
          }}>
            <button ref={companyButtonRef} type="button"
              className={`nav-link navbar-company-toggle${COMPANY_LINKS.some((link) => isActive(link.href)) ? ' is-active' : ''}`}
              aria-expanded={companyOpen} aria-controls="navbar-company-links" onClick={() => setCompanyOpen(!companyOpen)}>
              Company <ChevronDown size={16} aria-hidden="true" />
            </button>
            <div className="navbar-company-panel" id="navbar-company-links" hidden={!companyOpen}>
              {COMPANY_LINKS.map((link) => <Link key={link.href} to={link.href}
                className={`navbar-company-link${isActive(link.href) ? ' is-active' : ''}`}
                aria-current={isActive(link.href) ? (link.href.includes('#') ? 'location' : 'page') : undefined}
                onClick={(event) => onNavigate(event, link.href)}>
                <span>{link.label}</span><span className="navbar-link-description">{link.description}</span>
              </Link>)}
            </div>
          </div>
          {renderLink(SUPPORT_LINK, 'nav-link')}
        </nav>}
        <div className="navbar-actions">
          {user ? <>
            <span className="navbar-user"><User size={18} aria-hidden="true" /><span>{user.name}</span><span className="navbar-role">{user.role}</span></span>
            <button type="button" className="navbar-logout" aria-label="Log out" onClick={() => { setUser(null); navigate('/login'); }}>
              <LogOut size={18} aria-hidden="true" /><span>Log out</span>
            </button>
          </> : <>
            <a className="navbar-book" href={BOOKING_URL}><CarFront size={20} aria-hidden="true" /><span>Book a driver</span></a>
            <button ref={mobileButtonRef} type="button" className="mobile-menu-toggle"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen} aria-controls="navbar-mobile-links" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </>}
        </div>
      </div>
      {!user && mobileOpen && <nav className="navbar-mobile-panel" id="navbar-mobile-links" aria-label="Mobile navigation">
        <div className="navbar-mobile-links">{MOBILE_LINKS.map((link) => renderLink(link, 'mobile-nav-link'))}</div>
        <a className="navbar-book navbar-mobile-book" href={BOOKING_URL}><CarFront size={20} aria-hidden="true" />Book a driver</a>
      </nav>}
    </header>
  );
};

Navbar.propTypes = {
  user: PropTypes.shape({ name: PropTypes.string, role: PropTypes.string }),
  setUser: PropTypes.func.isRequired,
};

export default Navbar;
