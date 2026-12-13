import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PropTypes from 'prop-types';
import BrandIllustration from './BrandIllustration';
import './MascotServices.css';

const SERVICES = [
  { scene: 'driver', id: 'driver-service', title: 'A driver for your plans', tamil: 'உங்கள் பயணத்திற்கு ஓட்டுனர்', detail: 'Go in your own car. Let a verified driver take the wheel.', tamilDetail: 'உங்கள் காரில் பயணியுங்கள். சரிபார்க்கப்பட்ட ஓட்டுனர் ஓட்டுவார்.', action: 'Find a driver', tamilAction: 'ஓட்டுனரைத் தேடுங்கள்' },
  { scene: 'wash', id: 'wash-service', title: 'A fresh start for your car', tamil: 'உங்கள் காருக்கு புதிய பொலிவு', detail: 'From a quick wash to a full detail, find the care your vehicle needs.', tamilDetail: 'விரைவான சுத்தம் முதல் முழுமையான பராமரிப்பு வரை.', action: 'Explore vehicle washing', tamilAction: 'வாகன சுத்திகரிப்பு' },
  { scene: 'mechanic', id: 'mechanic-service', title: 'A little expert attention', tamil: 'நிபுணர்களின் கவனிப்பு', detail: 'Connect with local mechanics for repairs and routine maintenance.', tamilDetail: 'பழுதுபார்ப்பு மற்றும் பராமரிப்புக்கு உள்ளூர் மெக்கானிக்குகள்.', action: 'Explore mechanic services', tamilAction: 'மெக்கானிக் சேவைகள்' },
];

export default function MascotServices({ lang = 'en' }) {
  const tamil = lang === 'ta';
  return (
    <section className="mascot-services" aria-labelledby="home-services-title">
      <div className="mascot-services-heading">
        <div><h2 id="home-services-title">{tamil ? 'உங்கள் காருக்கு தேவையான உதவிகள்.' : 'A helping hand for every car day.'}</h2>
          <p>{tamil ? 'உங்கள் பயணம் மற்றும் வாகன பராமரிப்புக்கு CircleInd.' : 'Getting there. Cleaning up. Keeping things running. Find your next helping hand with CircleInd.'}</p></div>
        <Link to="/services" className="mascot-services-all">{tamil ? 'அனைத்து சேவைகள்' : 'All services'}<ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
      <div className="mascot-service-grid">
        {SERVICES.map((service) => <Link to={`/services#${service.id}`} className="mascot-service-card" key={service.scene}>
          <BrandIllustration scene={service.scene} />
          <div className="mascot-service-copy"><h3>{tamil ? service.tamil : service.title}</h3><p>{tamil ? service.tamilDetail : service.detail}</p>
            <span>{tamil ? service.tamilAction : service.action}<ArrowUpRight size={18} aria-hidden="true" /></span></div>
        </Link>)}
      </div>
      <div className="mascot-booking-note">
        <BrandIllustration scene="booking" />
        <div><h3>{tamil ? 'முதல் முறையாக பதிவு செய்கிறீர்களா?' : 'First time with CircleInd?'}</h3>
          <p>{tamil ? 'பதிவு செய்வது எப்படி என்பதை அறியுங்கள்.' : 'Get to know the booking process before your next trip.'}</p></div>
        <Link to="/faq" className="mascot-services-all">{tamil ? 'உங்கள் கேள்விகளுக்கு பதில்கள்' : 'Your questions, answered'}<ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
MascotServices.propTypes = { lang: PropTypes.oneOf(['en', 'ta']) };
