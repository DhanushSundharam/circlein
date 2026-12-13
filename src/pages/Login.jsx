import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MOCK_USERS } from '../services/mockData';
import './Login.css';
import BrandIllustration from '../components/BrandIllustration';

const Login = ({ setUser }) => {
  const [role, setRole] = useState('customer');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    // Simulate login by picking the first mock user of the selected role
    const mockUser = Object.values(MOCK_USERS).find(u => u.role === role);
    if (mockUser) {
      setUser(mockUser);
      navigate(`/${mockUser.role}`);
    }
  };

  return (
    <div className="login-container">
      <div className="glass-card login-card">
        <BrandIllustration scene="trust" className="login-mascot" />
        <h2>Welcome to CircleInd</h2>
        <p className="subtitle">Sign in to book or drive</p>
        
        <form onSubmit={handleLogin} className="login-form">
          <div className="role-selector">
            <button 
              type="button" 
              className={`role-btn ${role === 'customer' ? 'active' : ''}`}
              onClick={() => setRole('customer')}
            >
              Customer
            </button>
            <button 
              type="button" 
              className={`role-btn ${role === 'driver' ? 'active' : ''}`}
              onClick={() => setRole('driver')}
            >
              Driver
            </button>
            <button 
              type="button" 
              className={`role-btn ${role === 'admin' ? 'active' : ''}`}
              onClick={() => setRole('admin')}
            >
              Admin
            </button>
          </div>

          <div className="input-group">
            <label>Email Address</label>
            <input type="email" className="input-field" placeholder={`Enter ${role} email`} required />
          </div>
          
          <div className="input-group">
            <label>Password</label>
            <input type="password" className="input-field" placeholder="Enter password" required />
          </div>

          <button type="submit" className="btn-primary w-full mt-md">
            Sign In as {role.charAt(0).toUpperCase() + role.slice(1)}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
