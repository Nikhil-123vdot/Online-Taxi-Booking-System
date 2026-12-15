import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Loader from '../../components/Loader';
import { rideAPI } from '../../services/api';
import './CustomerDashboard.css';

const RideHistory = () => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    rideAPI.getHistory()
      .then(res => setRides(res.data.rides))
      .catch(() => toast.error('Failed to load ride history'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? rides : rides.filter(r => r.status === filter);

  const filterBtn = (val, label) => (
    <button
      onClick={() => setFilter(val)}
      style={{
        padding: '10px 20px',
        border: `2px solid ${filter === val ? 'var(--primary-color)' : 'var(--border-color)'}`,
        borderRadius: '8px',
        background: filter === val ? 'rgba(255,193,7,0.1)' : 'transparent',
        color: 'var(--text-primary)',
        cursor: 'pointer',
        fontWeight: filter === val ? '600' : '400'
      }}
    >
      {label} ({val === 'all' ? rides.length : rides.filter(r => r.status === val).length})
    </button>
  );

  if (loading) return <Loader fullScreen />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div><h1>Ride History 📜</h1><p>View all your past and ongoing rides</p></div>
      </div>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {filterBtn('all', 'All')}
        {filterBtn('completed', 'Completed')}
        {filterBtn('ongoing', 'Ongoing')}
        {filterBtn('pending', 'Pending')}
        {filterBtn('cancelled', 'Cancelled')}
      </div>

      <Card title={`${filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)} Rides`}>
        {filtered.length === 0 ? (
          <div className="empty-state"><p>No {filter !== 'all' ? filter : ''} rides found</p></div>
        ) : (
          <div className="rides-list">
            {filtered.map((ride) => (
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
                  {ride.rating && <span style={{ color: 'var(--primary-color)' }}>{'⭐'.repeat(ride.rating)}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default RideHistory;
