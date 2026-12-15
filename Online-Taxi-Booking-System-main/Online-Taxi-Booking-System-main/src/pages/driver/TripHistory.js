import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Loader from '../../components/Loader';
import { driverAPI } from '../../services/api';
import '../customer/CustomerDashboard.css';

const TripHistory = () => {
  const [trips, setTrips] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    driverAPI.getTripHistory()
      .then(res => { setTrips(res.data.trips); setStats(res.data.stats); })
      .catch(() => toast.error('Failed to load trip history'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullScreen />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div><h1>Trip History 📜</h1><p>View all your completed trips</p></div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '32px' }}>
        <Card className="stat-card"><div className="stat-icon">🚕</div><div className="stat-info"><h3>{stats.totalTrips || 0}</h3><p>Total Trips</p></div></Card>
        <Card className="stat-card"><div className="stat-icon">💰</div><div className="stat-info"><h3>${(stats.totalEarnings || 0).toFixed(2)}</h3><p>Total Earnings</p></div></Card>
        <Card className="stat-card"><div className="stat-icon">⭐</div><div className="stat-info"><h3>{stats.rating || 0}</h3><p>Average Rating</p></div></Card>
      </div>

      <Card title="Completed Trips">
        {trips.length === 0 ? (
          <div className="empty-state"><p>No completed trips yet</p></div>
        ) : (
          <div className="rides-list">
            {trips.map((trip) => (
              <div key={trip._id} className="ride-item">
                <div className="ride-route">
                  <div className="route-point"><span className="route-icon">📍</span><span>{trip.pickup}</span></div>
                  <div className="route-line"></div>
                  <div className="route-point"><span className="route-icon">🎯</span><span>{trip.dropoff}</span></div>
                  <div style={{ marginTop: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    👤 {trip.customer?.name} &nbsp;|&nbsp; 📅 {new Date(trip.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="ride-details">
                  <span className="ride-fare">${trip.fare.toFixed(2)}</span>
                  {trip.rating && <span style={{ color: 'var(--primary-color)', fontSize: '18px' }}>{'⭐'.repeat(trip.rating)}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default TripHistory;
