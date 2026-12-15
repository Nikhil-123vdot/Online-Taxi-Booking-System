import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'customer'
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authAPI.login({ email: formData.email, password: formData.password, role: formData.role });
      login(response.data.user, response.data.token);
      
      toast.success('Login successful!');
      
      if (response.data.user.role === 'customer') {
        navigate('/customer/dashboard');
      } else if (response.data.user.role === 'driver') {
        navigate('/driver/dashboard');
      } else if (response.data.user.role === 'admin') {
        navigate('/admin/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modern-auth-page">
      <div className="modern-auth-container">
        <div className="modern-auth-card">
          <div className="auth-icon">
            <div className="icon-circle">
              🚕
            </div>
          </div>

          <h1 className="modern-auth-title">Cab Booking</h1>
          <p className="modern-auth-subtitle">Login to your account</p>

          <form onSubmit={handleSubmit} className="modern-auth-form">
            <div className="modern-input-group">
              <label className="modern-label">Email Address</label>
              <div className="modern-input-wrapper">
                <span className="input-prefix-icon">📧</span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className="modern-input"
                />
              </div>
            </div>

            <div className="modern-input-group">
              <label className="modern-label">Password</label>
              <div className="modern-input-wrapper">
                <span className="input-prefix-icon">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="modern-input"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <div className="modern-input-group">
              <label className="modern-label">Login As</label>
              <div className="modern-select-wrapper">
                <span className="input-prefix-icon">👤</span>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="modern-select"
                >
                  <option value="customer">Customer</option>
                  <option value="driver">Driver</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="auth-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember Me</span>
              </label>
              <Link to="/forgot-password" className="forgot-link">
                Forgot Password?
              </Link>
            </div>

            <button type="submit" className="modern-login-btn" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="modern-auth-footer">
            <p>
              Don't have an account? <Link to="/register" className="register-link">Register Now</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
