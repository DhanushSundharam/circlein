import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Mail,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import Footer from '../components/Footer';
import IllustratedHero from '../components/IllustratedHero';
import {
  getOrCreateWebDeviceId,
  normalizeIndianMobile,
  retryDeletionOtp,
  sendDeletionOtp,
  submitAccountDeletion,
  verifyDeletionOtp,
} from '../services/accountDeletionApi';
import './Legal.css';
import './DeleteAccount.css';

const DeleteAccount = () => {
  const [lang, setLang] = useState('en');
  const [phoneInput, setPhoneInput] = useState('');
  const [verifiedPhone, setVerifiedPhone] = useState(null);
  const [challengeId, setChallengeId] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpProof, setOtpProof] = useState('');
  const [proofExpiresAtMs, setProofExpiresAtMs] = useState(0);
  const [deviceInstallId, setDeviceInstallId] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const inFlightRef = useRef(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [deletionResult, setDeletionResult] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setDeviceInstallId(getOrCreateWebDeviceId());
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const activeStep = deletionResult
    ? 4
    : otpProof
      ? 3
      : challengeId
        ? 2
        : 1;

  const ensureDeviceId = () => {
    if (deviceInstallId) return deviceInstallId;
    const created = getOrCreateWebDeviceId();
    setDeviceInstallId(created);
    return created;
  };

  const resetToPhoneStep = () => {
    setChallengeId('');
    setOtpInput('');
    setOtpProof('');
    setProofExpiresAtMs(0);
    setConfirmed(false);
    setResendSeconds(0);
    setErrorMsg('');
    setInfoMsg('');
  };

  const handleSendOtp = async (event) => {
    event.preventDefault();
    if (busy || inFlightRef.current) return;
    setErrorMsg('');
    setInfoMsg('');

    const parsed = normalizeIndianMobile(phoneInput);
    if (!parsed) {
      setErrorMsg('Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    inFlightRef.current = true;
    setBusy(true);
    try {
      const devId = ensureDeviceId();
      const res = await sendDeletionOtp({
        phoneNumber: parsed.e164,
        deviceInstallId: devId,
      });
      setVerifiedPhone(parsed);
      setChallengeId(String(res.challengeId || ''));
      setOtpInput('');
      setOtpProof('');
      setConfirmed(false);
      setResendSeconds(Number(res.resendCooldownSec) || 60);
      setInfoMsg(
        `Verification code sent to ${parsed.masked}. Entering the code only verifies your number—your account will not be deleted until you confirm in the next step.`
      );
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  };

  const handleResendOtp = async () => {
    if (busy || inFlightRef.current || resendSeconds > 0 || !challengeId) return;
    setErrorMsg('');
    setInfoMsg('');
    inFlightRef.current = true;
    setBusy(true);
    try {
      const devId = ensureDeviceId();
      const res = await retryDeletionOtp({
        challengeId,
        deviceInstallId: devId,
      });
      setResendSeconds(Number(res.resendCooldownSec) || 60);
      setOtpInput('');
      setInfoMsg('A new SMS verification code has been sent.');
    } catch (err) {
      if (err.reasonCode === 'SESSION_EXPIRED' || err.reasonCode === 'MAX_RESENDS_EXCEEDED') {
        setChallengeId('');
        setOtpInput('');
      }
      setErrorMsg(err.message);
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    if (busy || inFlightRef.current) return;
    setErrorMsg('');
    setInfoMsg('');

    const code = otpInput.trim();
    if (!/^\d{6}$/.test(code)) {
      setErrorMsg('Enter the complete 6-digit SMS OTP.');
      return;
    }

    inFlightRef.current = true;
    setBusy(true);
    try {
      const devId = ensureDeviceId();
      const res = await verifyDeletionOtp({
        challengeId,
        otp: code,
        deviceInstallId: devId,
      });
      if (!res.otpProof) {
        throw new Error('Verification proof could not be issued. Please request a new OTP.');
      }
      setOtpProof(String(res.otpProof));
      setProofExpiresAtMs(Number(res.proofExpiresAtMs) || Date.now() + 5 * 60 * 1000);
      setConfirmed(false);
      setInfoMsg('Mobile number verified. Review the impact below and explicitly confirm to delete your account.');
    } catch (err) {
      if (
        err.reasonCode === 'SESSION_EXPIRED' ||
        err.reasonCode === 'OTP_LOCKED' ||
        err.reasonCode === 'OTP_ALREADY_USED'
      ) {
        setChallengeId('');
        setOtpInput('');
      }
      setErrorMsg(err.message);
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  };

  const handleConfirmDelete = async (event) => {
    event.preventDefault();
    if (busy || inFlightRef.current || !confirmed || !otpProof || !verifiedPhone) return;

    if (proofExpiresAtMs && Date.now() > proofExpiresAtMs) {
      setOtpProof('');
      setChallengeId('');
      setConfirmed(false);
      setErrorMsg('Your fresh OTP verification window expired. Request a new verification code to continue.');
      return;
    }

    setErrorMsg('');
    setInfoMsg('');
    inFlightRef.current = true;
    setBusy(true);
    try {
      const devId = ensureDeviceId();
      const res = await submitAccountDeletion({
        otpProof,
        deviceInstallId: devId,
        phoneNumber: verifiedPhone.e164,
        confirmDeletion: true,
      });
      setOtpProof('');
      setChallengeId('');
      setOtpInput('');
      setDeletionResult({
        status: res.status || 'COMPLETED',
        phoneMasked: verifiedPhone.masked,
      });
    } catch (err) {
      if (
        err.reasonCode === 'OTP_PROOF_REPLAYED' ||
        err.reasonCode === 'OTP_PROOF_EXPIRED' ||
        err.reasonCode === 'OTP_PROOF_NOT_FOUND' ||
        err.reasonCode === 'RECENT_AUTH_REQUIRED'
      ) {
        setOtpProof('');
        setChallengeId('');
        setConfirmed(false);
      }
      setErrorMsg(err.message);
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="legal-page-wrapper pt-24">
      <main className="legal-container">
        <div className="sub-nav-links">
          <Link to="/support">Support</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/delete-account" className="active">Delete Account</Link>
        </div>

        <IllustratedHero
          title="Delete your CircleInd account and data"
          description="Permanently close your CircleInd account and remove personal profile, passkey, and booking contact records without installing or signing in to the mobile app."
          scene="trust"
          compact
        />

        <p><strong>Applies to:</strong> Customers, Drivers, Car Wash Stations, and Mechanic Workshops registered with CircleInd.</p>

        <section id="request-deletion" className="delete-account-card" aria-labelledby="delete-flow-heading">
          <h2 id="delete-flow-heading" style={{ marginTop: 0, borderBottom: 'none', paddingBottom: 0 }}>
            Request permanent account deletion
          </h2>
          <p>
            Verify your registered Indian mobile number via MSG91 OTP and confirm deletion. Logging out or uninstalling the CircleInd app does not delete your account.
          </p>

          <div className="delete-steps" aria-label="Account deletion progress">
            <div className={`delete-step-pill ${activeStep === 1 ? 'active' : activeStep > 1 ? 'done' : ''}`}>
              <span className="delete-step-num">1</span>
              <span>Mobile number</span>
            </div>
            <div className={`delete-step-pill ${activeStep === 2 ? 'active' : activeStep > 2 ? 'done' : ''}`}>
              <span className="delete-step-num">2</span>
              <span>MSG91 OTP check</span>
            </div>
            <div className={`delete-step-pill ${activeStep === 3 ? 'active' : activeStep > 3 ? 'done' : ''}`}>
              <span className="delete-step-num">3</span>
              <span>Confirm deletion</span>
            </div>
          </div>

          {errorMsg ? (
            <div className="delete-alert error" role="alert" style={{ marginBottom: '16px' }}>
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{errorMsg}</span>
            </div>
          ) : null}

          {infoMsg && !deletionResult ? (
            <div className="delete-alert info" role="status" style={{ marginBottom: '16px' }}>
              <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{infoMsg}</span>
            </div>
          ) : null}

          {deletionResult ? (
            <div className="delete-alert success" role="status">
              <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Account deletion request confirmed</strong>
                <p style={{ margin: '6px 0 8px', color: '#065f46' }}>
                  {deletionResult.status === 'PROCESSING'
                    ? `Your CircleInd account (${deletionResult.phoneMasked}) is locked and queued for automated cleanup retry until every eligible private record is removed.`
                    : `Your CircleInd account (${deletionResult.phoneMasked}) and eligible personal records have been permanently deleted across all linked roles.`}
                </p>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#047857' }}>
                  Mandatory accounting, tax, settlement, dispute, and security/fraud-prevention records remain stored as described below.
                </p>
              </div>
            </div>
          ) : null}

          {!deletionResult && activeStep === 1 ? (
            <form className="delete-form-stack" onSubmit={handleSendOtp} noValidate>
              <div>
                <label htmlFor="delete-phone-input" className="delete-field-label">
                  Registered Mobile Number
                </label>
                <div className="delete-phone-row">
                  <span className="delete-phone-prefix">+91</span>
                  <input
                    id="delete-phone-input"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={14}
                    placeholder="98765 43210"
                    className="delete-input"
                    value={phoneInput}
                    disabled={busy}
                    onChange={(e) => setPhoneInput(e.target.value)}
                  />
                </div>
                <p className="delete-helper">
                  We send a 6-digit SMS code only to verify account ownership. This page does not create new accounts or sign you into the website.
                </p>
              </div>

              <div className="delete-actions">
                <button type="submit" className="delete-btn-primary" disabled={busy}>
                  {busy ? 'Sending code…' : 'Send verification code'}
                </button>
              </div>
            </form>
          ) : null}

          {!deletionResult && activeStep === 2 ? (
            <form className="delete-form-stack" onSubmit={handleVerifyOtp} noValidate>
              <div>
                <label htmlFor="delete-otp-input" className="delete-field-label">
                  6-digit SMS verification code for {verifiedPhone?.masked}
                </label>
                <input
                  id="delete-otp-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  className="delete-input delete-otp-input"
                  value={otpInput}
                  disabled={busy}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
                <p className="delete-helper">
                  OTP verification confirms ownership only—your account stays active until you explicitly confirm in Step 3.
                </p>
              </div>

              <div className="delete-actions">
                <button type="submit" className="delete-btn-primary" disabled={busy}>
                  {busy ? 'Verifying OTP…' : 'Verify OTP'}
                </button>
                <button
                  type="button"
                  className="delete-btn-secondary"
                  disabled={busy || resendSeconds > 0}
                  onClick={handleResendOtp}
                >
                  <RefreshCw size={15} />
                  {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : 'Resend OTP'}
                </button>
                <button
                  type="button"
                  className="delete-btn-secondary"
                  disabled={busy}
                  onClick={resetToPhoneStep}
                >
                  Change number
                </button>
              </div>
            </form>
          ) : null}

          {!deletionResult && activeStep === 3 ? (
            <form className="delete-form-stack" onSubmit={handleConfirmDelete} noValidate>
              <div className="warning-callout" style={{ marginBottom: 0 }}>
                <strong>Final confirmation required for {verifiedPhone?.masked}:</strong>{' '}
                Deleting your CircleInd login permanently closes your entire identity and every linked profile (Customer, Driver, Car Wash Station, or Mechanic) associated with this account. Active bookings must be finished or cancelled and Driver cash dues must be ₹0 first.
              </div>

              <label className="delete-checkbox-row" htmlFor="confirm-deletion-checkbox">
                <input
                  id="confirm-deletion-checkbox"
                  type="checkbox"
                  checked={confirmed}
                  disabled={busy}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                <span>
                  I understand this permanently deletes my CircleInd account and eligible personal data across all linked roles and cannot be undone.
                </span>
              </label>

              <div className="delete-actions">
                <button
                  type="submit"
                  className="delete-btn-danger"
                  disabled={busy || !confirmed}
                >
                  <Trash2 size={16} />
                  {busy ? 'Deleting account…' : 'Permanently delete account'}
                </button>
                <button
                  type="button"
                  className="delete-btn-secondary"
                  disabled={busy}
                  onClick={resetToPhoneStep}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : null}
        </section>

        <h2>1. Supported account roles &amp; prerequisites</h2>
        <p>
          A single CircleInd login may hold one or more operational roles. Deleting your account closes the Firebase Authentication login and every role attached to that UID:
        </p>
        <div className="delete-role-grid">
          <div className="delete-role-box">
            <strong>Customer</strong>
            <p>Requires completing or cancelling active driver, wash, or mechanic bookings before deletion.</p>
          </div>
          <div className="delete-role-box">
            <strong>Driver</strong>
            <p>Requires zero active trips and settling all pending cash platform dues (₹0 balance) first.</p>
          </div>
          <div className="delete-role-box">
            <strong>Car Wash Station &amp; Mechanic</strong>
            <p>Requires finishing or cancelling active center/workshop bookings; disables owned store listings and clears private KYC.</p>
          </div>
          <div className="delete-role-box">
            <strong>Admin accounts</strong>
            <p>Admin-linked accounts are blocked from self-service deletion and must contact support for controlled closure.</p>
          </div>
        </div>
        <p>
          <strong>In-app option:</strong> Customers signed into the mobile app can also go to <strong>Profile → Delete Account</strong> inside the app, which remains available alongside this webpage.
        </p>

        <h2>2. Data that is permanently deleted</h2>
        <p>
          Once verified and confirmed, CircleInd revokes active sessions and deletes or strips the following personal data (with automated background retries if any cleanup step experiences a transient failure):
        </p>
        <ul>
          <li><strong>Authentication &amp; credentials:</strong> Firebase Authentication login record, saved Customer passkey credentials, active refresh tokens, and registered device FCM tokens.</li>
          <li><strong>Profile &amp; contact aliases:</strong> Name, phone numbers, linked phone aliases, email address, profile photo URLs, saved addresses, and saved vehicle entries.</li>
          <li><strong>Partner private KYC &amp; payout details:</strong> Driver licence number/scans, government ID numbers, PAN, police verification reference, bank account holder/number (<code className="delete-code">drivers/{'{uid}'}/private/onboarding</code>), and Station/Mechanic private onboarding records (<code className="delete-code">carWashCenters/{'{centerId}'}/private/onboarding</code>).</li>
          <li><strong>Storage uploads &amp; live location:</strong> Account-owned profile and KYC files in Firebase Storage, live RTDB driver presence/session entries, H3 online index pointers, and personal trajectory segments.</li>
          <li><strong>Personal booking contacts &amp; routes:</strong> Customer/driver phone numbers, pickup/drop addresses, GPS coordinates, and route polylines stripped from historical bookings, along with booking preview, share token, PIN, and notification records.</li>
        </ul>

        <h2>3. Retained data &amp; retention periods</h2>
        <p>
          Certain minimal non-personal or regulated records are retained on our servers after account deletion. <strong>Transparency note:</strong> Fixed numerical retention durations have <strong>not yet been formally approved</strong> for financial, security, or provider diagnostic records; until a fixed schedule is adopted, CircleInd enforces the current backend behavior summarized below:
        </p>

        <div className="delete-table-scroll">
        <table className="legal-table">
          <thead>
            <tr>
              <th>Data Category</th>
              <th>Why Retained</th>
              <th>Current Retention Period</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Minimal booking IDs, timestamps, statuses, fare amounts &amp; financial/tax/commission/cancellation ledgers (and Customer pending cancellation dues)</td>
              <td>Statutory tax, accounting, reconciliation, fee recovery integrity, and keeping other participants&apos; transaction histories accurate.</td>
              <td>No fixed retention duration approved yet; retained as long as needed for tax, accounting, and ledger integrity until scheduled policy review.</td>
            </tr>
            <tr>
              <td>Dispute records, legal holds &amp; policy consent evidence</td>
              <td>Resolving open disputes, refunds, and demonstrating legal agreement acceptance.</td>
              <td>No fixed post-resolution period approved yet; retained while the dispute/legal obligation remains active and pending policy approval.</td>
            </tr>
            <tr>
              <td>Hashed identity keys (<code className="delete-code">driver_identity_keys</code> fraud flags), security logs &amp; OTP quota/rate-limit counters</td>
              <td>Preventing fraud-hold evasion, duplicate KYC abuse, and SMS/OTP quota reset attacks (retained hashes are not guaranteed anonymous).</td>
              <td>No fixed retention duration approved yet; retained on server security/anti-abuse controls pending formal retention-schedule approval.</td>
            </tr>
            <tr>
              <td>Cloud backups, third-party crash diagnostics &amp; SMS logs (Firebase/Google, Sentry, MSG91)</td>
              <td>Disaster recovery, crash debugging, and telecom delivery logs outside instant automated user-namespace deletion.</td>
              <td>No CircleInd-approved fixed period specified yet; governed by the subprocessor&apos;s own platform retention controls and support escalation.</td>
            </tr>
          </tbody>
        </table>
        </div>

        <h2>4. Delete without SMS access or escalate an Admin account</h2>
        <p>
          If you no longer have access to your registered SIM/mobile number or hold an Admin role, email{' '}
          <a href="mailto:circleindrive@gmail.com?subject=CircleInd%20account%20deletion%20request">
            circleindrive@gmail.com
          </a>{' '}
          with the subject <strong>CircleInd account deletion request</strong>, your registered mobile number, and the roles you use.
        </p>
        <p>
          <Mail size={16} style={{ verticalAlign: 'text-bottom', marginRight: '6px' }} />
          Support verifies ownership before processing. <strong>Never send an OTP, password, or passkey in an email.</strong> See also our{' '}
          <Link to="/privacy">Privacy Policy</Link> and <Link to="/support">Support Center</Link>.
        </p>
      </main>
      <Footer lang={lang} setLang={setLang} />
    </div>
  );
};

export default DeleteAccount;
