import BrandIllustration from '../components/BrandIllustration';
import IllustratedHero from '../components/IllustratedHero';
import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import './WhyUs.css'; 
import { T } from '../utils/content';

const WhyUs = () => {
  const [lang, setLang] = useState('en');
  const t = T[lang];

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal-up');
    revealElements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="why-us-page pt-24">
      
      {/* ── HERO SECTION ── */}
      <IllustratedHero title="A familiar car. A little more peace of mind."
        description="Travel in your own car with a verified driver. CircleInd brings local services, clear booking, and a helping hand together."
        scene="trust" />

      <main>
        
        {/* ── CUSTOMER SECTION ── */}
        <section className="wu-feature reveal-up">
          <div className="wu-feature-text">
            <h2>Your journey.<br />Your time back.</h2>
            <p>
              A meeting to prepare for, a family trip to enjoy, or simply a moment to relax. Travel in the comfort of your own car while a verified driver takes the wheel.
            </p>
            <Link to="/services#driver-service" className="wu-link">
              Book a Ride <ArrowRight size={16} />
            </Link>
          </div>
          <div className="wu-feature-img">
            <BrandIllustration scene="relax" />
          </div>
        </section>

        {/* ── DRIVER SECTION ── */}
        <section className="wu-feature reverse reveal-up">
          <div className="wu-feature-text">
            <h2>Local people.<br />A helping hand.</h2>
            <p>
              CircleInd connects you with local drivers and vehicle-care partners in Gobichettipalayam. From your next journey to regular car care, choose the service that fits your plans.
            </p>
            <Link to="/services" className="wu-link">
              Explore our services <ArrowRight size={16} />
            </Link>
          </div>
          <div className="wu-feature-img">
            <BrandIllustration scene="partner" />
          </div>
        </section>

        {/* ── BENEFITS LIST SECTION ── */}
        <section className="wu-list-section reveal-up">
          <h2>What we <span className="highlight-pill" style={{backgroundColor: '#fce7f3'}}>offer</span> you!</h2>
          <div className="wu-list">
            
            {/* Combining top benefits to match the list style */}
            <div className="wu-list-item">
              <div className="wu-list-icon">
                {t.customerBenefitsCards[0].icon}
              </div>
              <div className="wu-list-content">
                <div className="wu-list-title">{t.customerBenefitsCards[0].title}</div>
                <div className="wu-list-desc">All our drivers undergo strict verification.</div>
              </div>
              <div className="wu-list-arrow"><ArrowRight size={20} /></div>
            </div>

            <div className="wu-list-item">
              <div className="wu-list-icon">
                {t.customerBenefitsCards[2].icon}
              </div>
              <div className="wu-list-content">
                <div className="wu-list-title">{t.customerBenefitsCards[2].title}</div>
                <div className="wu-list-desc">No hidden fees, no surge pricing, ever.</div>
              </div>
              <div className="wu-list-arrow"><ArrowRight size={20} /></div>
            </div>

            <div className="wu-list-item">
              <div className="wu-list-icon">
                {t.driverBenefitsCards[0].icon}
              </div>
              <div className="wu-list-content">
                <div className="wu-list-title">{t.driverBenefitsCards[0].title}</div>
                <div className="wu-list-desc">Keep 100% of what you earn on every ride.</div>
              </div>
              <div className="wu-list-arrow"><ArrowRight size={20} /></div>
            </div>

            <div className="wu-list-item">
              <div className="wu-list-icon">
                {t.driverBenefitsCards[1].icon}
              </div>
              <div className="wu-list-content">
                <div className="wu-list-title">{t.driverBenefitsCards[1].title}</div>
                <div className="wu-list-desc">Be your own boss and drive when you want.</div>
              </div>
              <div className="wu-list-arrow"><ArrowRight size={20} /></div>
            </div>

          </div>
        </section>

      </main>

      <Footer lang={lang} setLang={setLang} />
    </div>
  );
};

export default WhyUs;
