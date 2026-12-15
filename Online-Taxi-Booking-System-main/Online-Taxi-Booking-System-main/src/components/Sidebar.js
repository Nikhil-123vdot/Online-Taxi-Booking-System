import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const { user } = useAuth();

  const getMenuItems = () => {
    if (user?.role === 'customer') {
      return [
        { path: '/customer/dashboard', icon: '📊', label: 'Dashboard' },
        { path: '/customer/book-ride', icon: '🚖', label: 'Book Ride' },
        { path: '/customer/ride-history', icon: '📜', label: 'Ride History' },
        { path: '/customer/payment', icon: '💳', label: 'Payment' },
        { path: '/customer/profile', icon: '👤', label: 'Profile' },
      ];
    } else if (user?.role === 'driver') {
      return [
        { path: '/driver/dashboard', icon: '📊', label: 'Dashboard' },
        { path: '/driver/requests', icon: '📥', label: 'Ride Requests' },
        { path: '/driver/trip-history', icon: '📜', label: 'Trip History' },
        { path: '/driver/profile', icon: '👤', label: 'Profile' },
      ];
    } else if (user?.role === 'admin') {
      return [
        { path: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
        { path: '/admin/users', icon: '👥', label: 'Manage Users' },
        { path: '/admin/drivers', icon: '🚗', label: 'Manage Drivers' },
        { path: '/admin/pricing', icon: '💰', label: 'Pricing' },
        { path: '/admin/reports', icon: '📈', label: 'Reports' },
      ];
    }
    return [];
  };

  const menuItems = getMenuItems();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h3 className="sidebar-title">
          {user?.role === 'customer' && 'Customer Portal'}
          {user?.role === 'driver' && 'Driver Portal'}
          {user?.role === 'admin' && 'Admin Portal'}
        </h3>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
