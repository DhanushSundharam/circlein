import IllustratedHero from '../components/IllustratedHero';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import './Support.css';

const Support = () => {
  const [lang, setLang] = useState('en');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="support-page-wrapper pt-24">
      <main className="support-container">
        <div className="sub-nav-links">
          <Link to="/support" className="active">Support</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/delete-account">Delete Account</Link>
        </div>
        <IllustratedHero title="A helping hand, right here."
          description="Questions about a booking, your account, or our services? Let’s find the next step together."
          scene="support" compact />

        <div className="support-callout">
          The fastest way to reach us is email — <a href="mailto:circleindrive@gmail.com">circleindrive@gmail.com</a>. We typically reply within 1–2 business days.
        </div>

        <section className="support-faq-section">
          <h2>Frequently asked questions</h2>

          <div className="support-faq-item">
            <h3>How do I book a service?</h3>
            <p>
              You can book a driver or a car wash station directly from the CircleInd app home screen. Once requested, your booking remains pending until a driver or station accepts it. 
            </p>
          </div>

          <div className="support-faq-item">
            <h3>What is the cancellation policy?</h3>
            <p>
              You may cancel a booking before the service begins. Depending on when you cancel, charges may apply. If a driver or station cancels the booking, you will be offered an alternative provider or a full refund if applicable.
            </p>
          </div>

          <div className="support-faq-item">
            <h3>How do I make payments?</h3>
            <p>
              CircleInd supports CASH, UPI, and CARD payments. For UPI payments, you will pay directly to the service provider's UPI ID. CircleInd does not collect payments on behalf of third parties.
            </p>
          </div>

          <div className="support-faq-item" id="account-deletion">
            <h3>Delete your CircleInd account and associated data</h3>
            <p>You can delete your CircleInd account directly without installing or opening the app at <Link to="/delete-account">circlein.in/delete-account</Link> using MSG91 SMS OTP verification, or inside the updated Customer app via <strong>Profile → Delete Account</strong>. Complete/cancel active bookings and settle pending partner cash first.</p>
            <p>You can also request deletion without the app: email <a href="mailto:circleindrive@gmail.com?subject=CircleInd%20account%20deletion%20request">circleindrive@gmail.com</a> with subject <strong>CircleInd account deletion request</strong>, your registered number and the roles you use. Support verifies ownership before acting. No reinstall is required. Partners and Admins can use this support route too. <strong>Never send your OTP, password or passkey.</strong></p>
            <p>Deletion removes account/profile/contact data, saved credentials, owned profile/KYC uploads and private onboarding details. Financial/tax, settlement, cancellation, dispute, consent and fraud/security records may be retained for the applicable legal requirement or unresolved purpose. Interrupted cleanup is retried; provider diagnostics, backups and data outside automated namespaces are handled through support/provider retention controls. See the <a href="/privacy#account-deletion">retention and deletion policy</a>. Logging out or uninstalling does not delete your account.</p>
          </div>

          <div className="support-faq-item">
            <h3>Is my data private?</h3>
            <p>
              Yes. We collect necessary data (such as phone numbers for OTP login and location for routing) solely to facilitate bookings. We don't sell your data to third parties. See our <a href="/privacy">Privacy Policy</a> for full details.
            </p>
          </div>
        </section>

        <div className="support-callout" style={{ marginTop: '32px' }}>
          Still stuck? Email <a href="mailto:circleindrive@gmail.com">circleindrive@gmail.com</a> and we'll sort it out.
        </div>
      </main>

      <Footer lang={lang} setLang={setLang} />
    </div>
  );
};

export default Support;
