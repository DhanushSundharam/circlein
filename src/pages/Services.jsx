import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import BrandIllustration from '../components/BrandIllustration';
import IllustratedHero from '../components/IllustratedHero';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Footer from '../components/Footer';
import { T } from '../utils/content';
import './Services.css';

const WA_NUMBER = '918838038494'; // +91 88380 38494
const WA_MESSAGE = encodeURIComponent('Hi! I want to book a driver through CircleInd.');
const WA_LINK = `https://wa.me/${WA_NUMBER}?text=${WA_MESSAGE}`;

const WA_WASH_MESSAGE = encodeURIComponent('Hi! I want to book a vehicle wash through CircleInd.');
const WA_WASH_LINK = `https://wa.me/${WA_NUMBER}?text=${WA_WASH_MESSAGE}`;

const WA_MECHANIC_MESSAGE = encodeURIComponent('Hi! I need mechanic services through CircleInd.');
const WA_MECHANIC_LINK = `https://wa.me/${WA_NUMBER}?text=${WA_MECHANIC_MESSAGE}`;

const Services = () => {
  const [lang, setLang] = useState('en');
  const t = T[lang];
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <div className="services-page pt-24">
      {/* ── HERO SECTION ────────────── */}
      <IllustratedHero title="Driver hire and car care"
        description="A driver for your next trip. A fresh wash for your car. A mechanic when you need one. Explore CircleInd services in Gobichettipalayam."
        scene="journey">
        <div className="illustrated-hero-actions"><a className="illustrated-action" href="#driver-service">Explore our services</a></div>
      </IllustratedHero>

      <main className="lp-main">
        
        {/* ── FEATURE 1: HOW IT WORKS (DRIVER) ────────────── */}
        <section id="driver-service" className="feature-split-section reveal-on-scroll">
          <div className="feature-text-content">
            <h2>Hire a driver</h2>
            <p>Tell us where your car is and how long you need a driver. We will connect you with a <Link to="/whyus">verified professional</Link> for your journey.</p>
            <p>Our philosophy is simple: provide safe, stress-free rides in the comfort of your own vehicle.</p>
            <ol className="service-booking-steps">{t.steps.map((step, index) => <li key={index}><strong>{step.title}</strong><span>{step.desc}</span></li>)}</ol>
            <Link className="service-detail-link" to="/services/driver-hire">Driver hire and pickup details</Link>
            <a className="illustrated-action" href={WA_LINK} target="_blank" rel="noopener noreferrer">Book a driver</a>
          </div>
          
          <div className="service-illustration"><BrandIllustration scene="driver" /></div>
        </section>

        {/* ── FEATURE 2: PREMIUM CAR WASH ────────────── */}
        <section id="wash-service" className="feature-split-section reverse reveal-on-scroll">
          <div className="feature-text-content">
            <h2>Car wash</h2>
            <p>{t.washSub}</p>
            <ul className="service-details">{t.washCards.map((card, index) => <li key={index}><strong>{card.title}</strong><span>{card.desc}</span></li>)}</ul>
            <div className="services-cta-wrap feature-cta-wrap">
              <Link className="service-detail-link" to="/services/car-wash">Compare car wash options</Link>
              <a
                href={WA_WASH_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="services-cta-btn"
                title="Book a vehicle wash via WhatsApp — CircleInd Gobichettipalayam"
                aria-label="Book All Vehicle Washing via WhatsApp"
              >
                {t.washCta} <ArrowRight size={20} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="service-illustration"><BrandIllustration scene="wash" /></div>
        </section>

        {/* ── FEATURE 3: MECHANIC SERVICES ────────────── */}
        <section id="mechanic-service" className="feature-split-section reveal-on-scroll">
          <div className="feature-text-content">
            <h2>Mechanic services</h2>
            <p>{t.mechanicSub}</p>
            <ul className="service-details">{t.mechanicCards.map((card, index) => <li key={index}><strong>{card.title}</strong><span>{card.desc}</span></li>)}</ul>
            <div className="services-cta-wrap feature-cta-wrap">
              <Link className="service-detail-link" to="/services/mechanic">How to request a mechanic</Link>
              <a
                href={WA_MECHANIC_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="services-cta-btn"
                title="Book a mechanic via WhatsApp — CircleInd Gobichettipalayam"
                aria-label="Book Mechanic Service via WhatsApp"
              >
                {t.mechanicCta} <ArrowRight size={20} aria-hidden="true" />
              </a>
            </div>
          </div>
          
          <div className="service-illustration"><BrandIllustration scene="mechanic" /></div>
        </section>

      </main>

      <Footer lang={lang} setLang={setLang} />
    </div>
);
};

export default Services;
