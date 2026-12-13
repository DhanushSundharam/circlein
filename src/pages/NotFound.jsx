import { Link } from 'react-router-dom';

export default function NotFound() {
  return <div className="container" style={{ paddingTop: 120, paddingBottom: 80 }}>
    <h1>Page not found</h1>
    <p style={{ margin: '24px 0' }}>This page could not be found. Explore CircleInd services or contact support for help.</p>
    <Link to="/" className="btn btn-primary">CircleInd home</Link>{' '}
    <Link to="/services" className="btn btn-secondary">Explore services</Link>{' '}
    <Link to="/support" className="btn btn-secondary">Contact support</Link>
  </div>;
}
