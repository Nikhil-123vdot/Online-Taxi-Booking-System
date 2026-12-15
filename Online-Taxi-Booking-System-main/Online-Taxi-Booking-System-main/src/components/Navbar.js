import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (user?.role === 'customer') return '/customer/dashboard';
    if (user?.role === 'driver') return '/driver/dashboard';
    if (user?.role === 'admin') return '/admin/dashboard';
    return '/';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🚕</span>
          <span className="logo-text">CabGo</span>
        </Link>

        <div className="navbar-menu">
          {!isAuthenticated ? (
            <>
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link nav-link-highlight">Sign Up</Link>
            </>
          ) : (
            <>
              <Link to={getDashboardLink()} className="nav-link">Dashboard</Link>
              
              <button 
                className="theme-toggle" 
                onClick={toggleTheme}
                title={darkMode ? 'Light Mode' : 'Dark Mode'}
              >
                {darkMode ? '☀️' : '🌙'}
              </button>

              <div className="user-menu">
                <button 
                  className="user-button"
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  <span className="user-avatar">{user?.name?.charAt(0) || 'U'}</span>
                  <span className="user-name">{user?.name}</span>
                  <span className="dropdown-arrow">▼</span>
                </button>

                {showDropdown && (
                  <div className="dropdown-menu">
                    <Link 
                      to={`/${user?.role}/profile`} 
                      className="dropdown-item"
                      onClick={() => setShowDropdown(false)}
                    >
                      👤 Profile
                    </Link>
                    <button 
                      className="dropdown-item logout-btn"
                      onClick={handleLogout}
                    >
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
