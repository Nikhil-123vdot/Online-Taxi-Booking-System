import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { driverAPI } from '../../services/api';
import '../customer/CustomerDashboard.css';

const DriverDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [stats, setStats] = useState({});
  const [pendingRequests, setPendingRequests] = useState([]);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    driverAPI.getDashboard()
      .then(res => {
        setStats(res.data.stats);
        setIsOnline(res.data.stats.isOnline);
        setPendingRequests(res.data.pendingRequests);
      })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleStatus = async () => {
    setToggling(true);
    try {
      const res = await driverAPI.updateStatus({ isOnline: !isOnline });
      setIsOnline(res.data.isOnline);
      toast.success(res.data.message);
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setToggling(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await driverAPI.acceptRide(id);
      setPendingRequests(pendingRequests.filter(r => r._id !== id));
      toast.success('Ride accepted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept ride');
    }
  };

  const handleReject = async (id) => {
    try {
      await driverAPI.rejectRide(id);
      setPendingRequests(pendingRequests.filter(r => r._id !== id));
      toast.info('Ride rejected');
    } catch (err) {
      toast.error('Failed to reject ride');
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div><h1>Welcome, {user?.name}! 🚗</h1><p>Manage your rides and earnings</p></div>
        <Button variant={isOnline ? 'danger' : 'success'} onClick={handleToggleStatus} loading={toggling}>
          {isOnline ? '🔴 Go Offline' : '🟢 Go Online'}
        </Button>
      </div>

      <div className="stats-grid">
        <Card className="stat-card"><div className="stat-icon">🚕</div><div className="stat-info"><h3>{stats.todayTrips || 0}</h3><p>Today's Trips</p></div></Card>
        <Card className="stat-card"><div className="stat-icon">💰</div><div className="stat-info"><h3>${(stats.todayEarnings || 0).toFixed(2)}</h3><p>Today's Earnings</p></div></Card>
        <Card className="stat-card"><div className="stat-icon">📊</div><div className="stat-info"><h3>{stats.totalTrips || 0}</h3><p>Total Trips</p></div></Card>
        <Card className="stat-card"><div className="stat-icon">⭐</div><div className="stat-info"><h3>{stats.rating || 0}</h3><p>Rating</p></div></Card>
      </div>

      <Card title="Pending Ride Requests" className="recent-rides-card">
        {!isOnline ? (
          <div className="empty-state"><p>Go online to start receiving ride requests</p><Button onClick={handleToggleStatus}>Go Online</Button></div>
        ) : pendingRequests.length === 0 ? (
          <div className="empty-state"><p>No pending requests at the moment</p></div>
        ) : (
          <div className="rides-list">
            {pendingRequests.map((req) => (
              <div key={req._id} className="ride-item">
                <div className="ride-route">
                  <div style={{ fontWeight: '600', marginBottom: '8px', color: 'var(--text-primary)' }}>
                    Customer: {req.customer?.name}
                  </div>
                  <div className="route-point"><span className="route-icon">📍</span><span>{req.pickup}</span></div>
                  <div className="route-line"></div>
                  <div className="route-point"><span className="route-icon">🎯</span><span>{req.dropoff}</span></div>
                  <div style={{ marginTop: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {req.distance} km
                  </div>
                </div>
                <div className="ride-details">
                  <span className="ride-fare">${req.fare.toFixed(2)}</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Button size="small" variant="success" onClick={() => handleAccept(req._id)}>Accept</Button>
                    <Button size="small" variant="danger" onClick={() => handleReject(req._id)}>Reject</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="card-footer">
          <Button variant="outline" onClick={() => navigate('/driver/requests')}>View All Requests</Button>
        </div>
      </Card>
    </div>
  );
};

export default DriverDashboard;
