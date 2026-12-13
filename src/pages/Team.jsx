import { useState } from 'react';
import { User, MoreHorizontal, Heart, MessageCircle, Send, Bookmark } from 'lucide-react';
import Footer from '../components/Footer';
import { T } from '../utils/content';
import './Team.css';

const Team = () => {
  const [lang, setLang] = useState('en');
  const t = T[lang];

  return (
    <div className="team-page pt-24">
      <div className="team-main-content">
        {/* ── HERO SECTION ────────────── */}
        <section className="team-hero">
          <h1>Meet our beautiful team</h1>
          <p>Our philosophy is simple; hire great people and give them the resources and support to do their best work.</p>
          <div className="team-hero-actions">
            {/* Keeping it clean, as per Untitled UI */}
            {/* You can add buttons here if needed later */}
          </div>
        </section>

        {/* ── TEAM CARDS ────────────── */}
        <section className="team-grid-container">
          <div className="insta-team-grid">
            {t.teamMembers.map((member, i) => (
              <article key={i} className={`insta-team-card ${i % 2 === 0 ? 'bg-blue' : 'bg-black'}`}>
                
                <div className="insta-header">
                  <div className="insta-user">
                    <div className="insta-avatar">
                      <User size={14} color="#fff" />
                    </div>
                    <span className="insta-username">circleind</span>
                  </div>
                  <MoreHorizontal size={20} color="#111" />
                </div>
                
                <div className="insta-body">
                  <h3 className="insta-name">{member.name}</h3>
                  <p className="insta-role">{member.role}</p>
                  
                  {i % 2 === 0 ? (
                    <div className="insta-graphic-blue">
                      <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="50" cy="50" r="45" stroke="#111" strokeWidth="4" />
                        <path d="M 20 50 Q 50 10 80 50 T 20 50" fill="none" stroke="#111" strokeWidth="4" />
                      </svg>
                    </div>
                  ) : (
                    <div className="insta-graphic-black">
                      <div className="blue-blot b1"></div>
                      <div className="blue-blot b2"></div>
                      <div className="blue-blot b3"></div>
                    </div>
                  )}
                </div>
                
                <div className="insta-footer">
                  <div className="insta-actions-left">
                    <Heart size={22} color="#111" />
                    <MessageCircle size={22} color="#111" />
                    <Send size={22} color="#111" />
                  </div>
                  <div className="insta-actions-right">
                    <Bookmark size={22} color="#111" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <Footer lang={lang} setLang={setLang} />
    </div>
);
};

export default Team;