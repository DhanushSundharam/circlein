import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Footer from '../components/Footer';
import IllustratedHero from '../components/IllustratedHero';
import { services } from '../data/services';
import './Services.css';

export default function ServiceDetail() {
  const { pathname } = useLocation();
  const service = services[pathname.replace(/\/+$/, '')];
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="services-page">
      <IllustratedHero title={service.heading} description={service.description} scene={service.scene}>
        <div className="illustrated-hero-actions">
          <a className="illustrated-action" target="_blank" rel="noopener noreferrer"
            href={`https://wa.me/918838038494?text=${encodeURIComponent(service.message)}`}>
            {service.action} on WhatsApp
          </a>
        </div>
      </IllustratedHero>
      <section className="service-guide">
        <h2>{service.guide}</h2>
        <ul className="service-details">
          {service.details.map(([title, description]) => (
            <li key={title}><h3>{title}</h3><p>{description}</p></li>
          ))}
        </ul>
        <nav aria-label="Related services">
          <Link to="/services">All services</Link>
          {Object.entries(services).filter(([path]) => path !== pathname.replace(/\/+$/, '')).map(([path, item]) => (
            <Link key={path} to={path}>{item.label}</Link>
          ))}
          <Link to="/faq">Booking FAQs</Link>
          <Link to="/support">Contact support</Link>
        </nav>
      </section>
      <Footer />
    </div>
  );
}
