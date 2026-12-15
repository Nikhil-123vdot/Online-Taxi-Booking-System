import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { userAPI, rideAPI } from '../../services/api';
import './CustomerDashboard.css';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalRides: 0, completedRides: 0, ongoingRides: 0, totalSpent: 0 });
  const [recentRides, setRecentRides] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ridesRes] = await Promise.all([
          userAPI.getStats(),
          rideAPI.getHistory()
        ]);
        setStats(statsRes.data);
        setRecentRides(ridesRes.data.rides.slice(0, 3));
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader fullScreen />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user?.name}! 👋</h1>
          <p>Here's your ride summary</p>
        </div>
        <Button onClick={() => navigate('/customer/book-ride')}>🚖 Book a Ride</Button>
      </div>

      <div className="stats-grid">
        <Card className="stat-card">
          <div className="stat-icon">🚕</div>
          <div className="stat-info"><h3>{stats.totalRides}</h3><p>Total Rides</p></div>
        </Card>
        <Card className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info"><h3>{stats.completedRides}</h3><p>Completed</p></div>
        </Card>
        <Card className="stat-card">
          <div className="stat-icon">🔄</div>
          <div className="stat-info"><h3>{stats.ongoingRides}</h3><p>Ongoing</p></div>
        </Card>
        <Card className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info"><h3>${(stats.totalSpent || 0).toFixed(2)}</h3><p>Total Spent</p></div>
        </Card>
      </div>

      <Card title="Recent Rides" className="recent-rides-card">
        {recentRides.length === 0 ? (
          <div className="empty-state">
            <p>No rides yet. Book your first ride!</p>
            <Button onClick={() => navigate('/customer/book-ride')}>Book Now</Button>
          </div>
        ) : (
          <div className="rides-list">
            {recentRides.map((ride) => (
              <div key={ride._id} className="ride-item">
                <div className="ride-route">
                  <div className="route-point"><span className="route-icon">📍</span><span>{ride.pickup}</span></div>
                  <div className="route-line"></div>
                  <div className="route-point"><span className="route-icon">🎯</span><span>{ride.dropoff}</span></div>
                  {ride.driver && (
                    <div style={{ marginTop: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                      Driver: {ride.driver.name}
                    </div>
                  )}
                </div>
                <div className="ride-details">
                  <span className={`ride-status status-${ride.status}`}>{ride.status}</span>
                  <span className="ride-fare">${ride.fare.toFixed(2)}</span>
                  <span className="ride-date">{new Date(ride.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="card-footer">
          <Button variant="outline" onClick={() => navigate('/customer/ride-history')}>View All Rides</Button>
        </div>
      </Card>
    </div>
  );
};

export default CustomerDashboard;
