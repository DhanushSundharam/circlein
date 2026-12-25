import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const displayYear = currentYear > 2026 ? `2026–${currentYear}` : '2026';

  return (
    <footer className="circle-footer" role="contentinfo">
      <div className="circle-footer-inner">
        <div className="circle-footer-row">
          <div className="circle-footer-brand">
            <div className="circle-footer-logo">CircleInd</div>
            <a className="circle-footer-store" href="#" target="_blank" rel="noopener noreferrer">
              <img src="/playstore.svg" alt="Get it on Google Play" width={135} height={40} />
            </a>
          </div>
          <nav className="circle-footer-links" aria-label="Footer navigation">
            <Link to="/services">Services</Link>
            <Link to="/whyus">Why Us</Link>
            <Link to="/team">Our Team</Link>
            <Link to="/blog">Blog</Link>
            <Link to="/faq">FAQs</Link>
            <Link to="/support">Support</Link>
            <Link to="/terms">Terms of Use</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/delete-account">Delete Account</Link>
          </nav>
          <div className="circle-footer-contact">
            <strong>Contact us</strong>
            <a href="tel:+918838038494">+91 8838038494</a>
            <a href="mailto:circleindrive@gmail.com">circleindrive@gmail.com</a>
          </div>
        </div>
        <p className="circle-footer-copy">© {displayYear} CircleInd</p>
      </div>
    </footer>
  );
};

export default Footer;
