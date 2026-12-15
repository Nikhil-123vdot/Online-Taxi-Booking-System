import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import './Home.css';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      if (user?.role === 'customer') navigate('/customer/dashboard');
      else if (user?.role === 'driver') navigate('/driver/dashboard');
      else if (user?.role === 'admin') navigate('/admin/dashboard');
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Your Ride, <span className="highlight">Anytime, Anywhere</span>
          </h1>
          <p className="hero-subtitle">
            Book a cab in seconds. Safe, reliable, and affordable rides at your fingertips.
          </p>
          <div className="hero-buttons">
            <Button size="large" onClick={handleGetStarted}>
              Get Started
            </Button>
            {!isAuthenticated && (
              <Button size="large" variant="outline" onClick={() => navigate('/login')}>
                Sign In
              </Button>
            )}
          </div>
        </div>
        <div className="hero-image">
          <div className="cab-illustration">🚕</div>
        </div>
      </section>

      <section className="features-section">
        <h2 className="section-title">Why Choose CabGo?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Quick Booking</h3>
            <p>Book your ride in just a few taps. Fast and hassle-free.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💰</div>
            <h3>Affordable Rates</h3>
            <p>Transparent pricing with no hidden charges. Pay what you see.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🛡️</div>
            <h3>Safe & Secure</h3>
            <p>Verified drivers and 24/7 support for your safety.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📍</div>
            <h3>Real-time Tracking</h3>
            <p>Track your driver in real-time and know exactly when they'll arrive.</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to Ride?</h2>
        <p>Join thousands of satisfied customers using CabGo every day</p>
        <Button size="large" onClick={handleGetStarted}>
          Book Your First Ride
        </Button>
      </section>

      <footer className="home-footer">
        <p>&copy; 2024 CabGo. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;
