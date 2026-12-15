import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { adminAPI } from '../../services/api';
import '../customer/CustomerDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});

  useEffect(() => {
    adminAPI.getStats()
      .then(res => setStats(res.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullScreen />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div><h1>Admin Dashboard 📊</h1><p>System overview and management</p></div>
      </div>

      <div className="stats-grid">
        <Card className="stat-card" hoverable onClick={() => navigate('/admin/users')}>
          <div className="stat-icon">👥</div>
          <div className="stat-info"><h3>{stats.totalUsers || 0}</h3><p>Total Users</p></div>
        </Card>
        <Card className="stat-card" hoverable onClick={() => navigate('/admin/drivers')}>
          <div className="stat-icon">🚗</div>
          <div className="stat-info"><h3>{stats.totalDrivers || 0}</h3><p>Total Drivers</p></div>
        </Card>
        <Card className="stat-card">
          <div className="stat-icon">🔄</div>
          <div className="stat-info"><h3>{stats.activeRides || 0}</h3><p>Active Rides</p></div>
        </Card>
        <Card className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info"><h3>${(stats.totalRevenue || 0).toLocaleString()}</h3><p>Total Revenue</p></div>
        </Card>
        <Card className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-info"><h3>{stats.todayRides || 0}</h3><p>Today's Rides</p></div>
        </Card>
        <Card className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info"><h3>{stats.completedRides || 0}</h3><p>Completed Rides</p></div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <Card title="Quick Actions">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Button fullWidth onClick={() => navigate('/admin/users')}>👥 Manage Users</Button>
            <Button fullWidth onClick={() => navigate('/admin/drivers')}>🚗 Manage Drivers</Button>
            <Button fullWidth onClick={() => navigate('/admin/pricing')}>💰 Update Pricing</Button>
            <Button fullWidth onClick={() => navigate('/admin/reports')}>📈 View Reports</Button>
          </div>
        </Card>

        <Card title="System Status">
          <div className="stats-list">
            <div className="stat-row"><span className="stat-label">Server Status</span><span className="stat-value" style={{ color: 'var(--success-color)' }}>🟢 Online</span></div>
            <div className="stat-row"><span className="stat-label">Database</span><span className="stat-value" style={{ color: 'var(--success-color)' }}>🟢 Connected</span></div>
            <div className="stat-row"><span className="stat-label">Active Rides</span><span className="stat-value">{stats.activeRides || 0}</span></div>
            <div className="stat-row"><span className="stat-label">Total Revenue</span><span className="stat-value">${(stats.totalRevenue || 0).toFixed(2)}</span></div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
