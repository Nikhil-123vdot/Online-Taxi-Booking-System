import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { driverAPI } from '../../services/api';
import '../customer/CustomerDashboard.css';

const IncomingRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = () => {
    driverAPI.getRequests()
      .then(res => setRequests(res.data.requests))
      .catch(() => toast.error('Failed to load requests'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleAccept = async (id) => {
    try {
      await driverAPI.acceptRide(id);
      setRequests(requests.filter(r => r._id !== id));
      toast.success('Ride accepted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept');
    }
  };

  const handleReject = async (id) => {
    try {
      await driverAPI.rejectRide(id);
      setRequests(requests.filter(r => r._id !== id));
      toast.info('Ride rejected');
    } catch (err) {
      toast.error('Failed to reject');
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div><h1>Incoming Ride Requests 📥</h1><p>Accept or reject ride requests</p></div>
        <Button variant="outline" onClick={fetchRequests}>🔄 Refresh</Button>
      </div>

      <Card title={`Pending Requests (${requests.length})`}>
        {requests.length === 0 ? (
          <div className="empty-state">
            <p>No pending ride requests at the moment</p>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
              Make sure you are online to receive requests
            </p>
          </div>
        ) : (
          <div className="rides-list">
            {requests.map((req) => (
              <div key={req._id} className="ride-item">
                <div className="ride-route">
                  <div style={{ fontWeight: '600', marginBottom: '12px', color: 'var(--text-primary)', fontSize: '16px' }}>
                    👤 {req.customer?.name} — {req.customer?.phone}
                  </div>
                  <div className="route-point"><span className="route-icon">📍</span><span>{req.pickup}</span></div>
                  <div className="route-line"></div>
                  <div className="route-point"><span className="route-icon">🎯</span><span>{req.dropoff}</span></div>
                  <div style={{ marginTop: '12px', display: 'flex', gap: '16px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                    <span>📏 {req.distance} km</span>
                    <span>🚗 {req.rideType}</span>
                    <span>💳 {req.paymentMethod}</span>
                  </div>
                </div>
                <div className="ride-details">
                  <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary-color)' }}>${req.fare.toFixed(2)}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Estimated Fare</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '120px' }}>
                    <Button size="small" variant="success" fullWidth onClick={() => handleAccept(req._id)}>✓ Accept</Button>
                    <Button size="small" variant="danger" fullWidth onClick={() => handleReject(req._id)}>✗ Reject</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default IncomingRequests;
