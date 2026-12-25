import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { ArrowUpRight, BriefcaseBusiness, Droplets, Mountain, Plane, RotateCcw } from 'lucide-react';
import './BookingPreview.css';

const BookingRouteMap = lazy(() => import('./BookingRouteMap'));

const EXAMPLES = [
  { id: 'airport', label: 'Airport drop', icon: Plane, from: 'Gobi Bus Stand', to: 'Coimbatore Airport', time: 'Tomorrow at 5:00 am', message: 'Hi! I’d like to book a driver for an airport drop. Can you help me plan the pickup?' },
  { id: 'ooty', label: 'Family trip', icon: Mountain, from: 'Gobi Bus Stand', to: 'Ooty Botanical Garden', time: 'Saturday morning', message: 'Hi! I’d like to book a driver for a family trip to Ooty. Can you help me plan it?' },
  { id: 'office', label: 'Office commute', icon: BriefcaseBusiness, from: 'Gobi Bus Stand', to: 'Erode Collectorate', time: 'Monday at 8:30 am', message: 'Hi! I’d like to arrange a driver for my office commute. Can you help me with the details?' },
  { id: 'wash', label: 'Car wash', icon: Droplets, from: 'Gobi Bus Stand', to: 'Sathy Main Road', time: 'Next week', message: 'Hi! I’d like to arrange a car wash through CircleInd. Can you help me pick a service?' },
];
const PLAYBACK_MS = 2200;

export default function BookingPreview({ whatsappBase, onRequestVisibilityChange }) {
  const [selected, setSelected] = useState(0);
  const [run, setRun] = useState(0);
  const [showMap, setShowMap] = useState(false);
  const mapFrameRef = useRef(null);
  const requestRef = useRef(null);
  const hasPlayed = useRef(false);
  const example = EXAMPLES[selected];

  function play(index) {
    hasPlayed.current = true;
    setSelected(index);
    setShowMap(true);
    setRun((previous) => previous + 1);
  }

  useEffect(() => {
    if (!mapFrameRef.current) return;
    if (!('IntersectionObserver' in window)) {
      setShowMap(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!hasPlayed.current) play(0);
    }, { threshold: 0.25 });
    observer.observe(mapFrameRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!requestRef.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      onRequestVisibilityChange(entry.intersectionRatio >= 0.2);
    }, { threshold: 0.2 });
    observer.observe(requestRef.current);
    return () => observer.disconnect();
  }, [onRequestVisibilityChange]);

  return (
    <section className="booking-preview" id="booking-preview" aria-labelledby="booking-preview-title">
      <header className="booking-preview-intro">
        <h2 id="booking-preview-title">Explore your route</h2>
        <p>Choose a sample trip to see the roads and distance before booking.</p>
      </header>

      <div className="booking-preview-options" role="group" aria-label="Choose a booking example">
        {EXAMPLES.map(({ id, label, icon: Icon }, index) => (
          <button key={id} type="button" aria-pressed={selected === index} onClick={() => play(index)}>
            <Icon size={17} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div className="booking-preview-demo">
        <div className="booking-preview-map-frame" ref={mapFrameRef}>
          <Suspense fallback={<div className="booking-route-placeholder">Loading street map…</div>}>
            {showMap ? (
              <BookingRouteMap
                exampleId={example.id}
                label={`Road route from ${example.from} to ${example.to}`}
                run={run}
                duration={PLAYBACK_MS}
              />
            ) : <div className="booking-route-placeholder" aria-hidden="true" />}
          </Suspense>
        </div>

        <div className="booking-preview-itinerary">
          <div className="booking-preview-itinerary-heading">
            <h3 aria-live="polite">{example.label}</h3>
            <button type="button" className="booking-preview-replay" aria-label="Replay route animation" title="Replay route animation" onClick={() => play(selected)}>
              <RotateCcw size={18} aria-hidden="true" />
            </button>
          </div>
          <dl className="booking-preview-stops">
            <div><dt>From</dt><dd>{example.from}</dd></div>
            <div><dt>To</dt><dd>{example.to}</dd></div>
          </dl>
          <dl className="booking-preview-pickup">
            <div><dt>Example time</dt><dd>{example.time}</dd></div>
          </dl>
          <a ref={requestRef} className="booking-preview-request" href={`${whatsappBase}?text=${encodeURIComponent(example.message)}`} target="_blank" rel="noopener noreferrer">
            Request on WhatsApp <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

BookingPreview.propTypes = {
  whatsappBase: PropTypes.string.isRequired,
  onRequestVisibilityChange: PropTypes.func.isRequired,
};
