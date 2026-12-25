import NotFound from './pages/NotFound';
import SeoMetadata from './components/SeoMetadata';
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import CustomerDashboard from './pages/CustomerDashboard';
import DriverDashboard from './pages/DriverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Landing from './pages/Landing';
import ServiceDetail from './pages/ServiceDetail';
import { services } from './data/services';
import Services from './pages/Services';
import Team from './pages/Team';
import WhyUs from './pages/WhyUs';
import Faq from './pages/Faq';
import BlogList from './pages/BlogList';
import BlogPost from './pages/BlogPost';
import Support from './pages/Support';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import DeleteAccount from './pages/DeleteAccount';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <div style={{padding: '20px', color: 'red'}}><h1>Error:</h1><pre>{this.state.error?.toString()}</pre><pre>{this.state.error?.stack}</pre></div>;
    }
    return this.props.children; 
  }
}

function AppContent({ user, setUser }) {
  const location = useLocation();
  // Show navbar ONLY on the marketing pages
  const showNavbar = location.pathname.startsWith('/services/') || ['/', '/services', '/team', '/whyus', '/faq', '/blog', '/support', '/privacy', '/terms', '/delete-account'].includes(location.pathname) || location.pathname.startsWith('/blog/');

  return (
    <div className="app-container">
      <SeoMetadata />
      {showNavbar && <Navbar user={user} setUser={setUser} />}
      <main className="main-content" style={{ padding: 0, height: '100vh' }}>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={user ? <Navigate to={`/${user.role}`} /> : <Landing />} />
            <Route path="/services" element={<Services />} />
            {Object.keys(services).map(path => <Route key={path} path={path} element={<ServiceDetail />} />)}
            <Route path="/team" element={<Team />} />
            <Route path="/whyus" element={<WhyUs />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/blog" element={<BlogList />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/support" element={<Support />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/delete-account" element={<DeleteAccount />} />
            <Route path="/login" element={user ? <Navigate to={`/${user.role}`} /> : <Login setUser={setUser} />} />
            
            <Route path="*" element={<NotFound />} />

            {/* Role-based Routes */}
            <Route path="/customer" element={user?.role === 'customer' ? <CustomerDashboard user={user} setUser={setUser} /> : <Navigate to="/login" />} />
            <Route path="/driver" element={user?.role === 'driver' ? <DriverDashboard user={user} /> : <Navigate to="/login" />} />
            <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboard user={user} /> : <Navigate to="/login" />} />
          </Routes>
        </ErrorBoundary>
      </main>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null); // { id, name, role }

  return (
    <Router>
      <AppContent user={user} setUser={setUser} />
    </Router>
  );
}

export default App;
