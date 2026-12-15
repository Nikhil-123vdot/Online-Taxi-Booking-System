import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { adminAPI } from '../../services/api';
import './Admin.css';

const ManageDrivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    adminAPI.getDrivers()
      .then(res => setDrivers(res.data.drivers))
      .catch(() => toast.error('Failed to load drivers'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = drivers.filter(d =>
    d.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.vehicle?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loader fullScreen />;

  return (
    <div className="admin-page">
      <div className="admin-header"><h1>Manage Drivers 🚗</h1><p>View and manage all registered drivers</p></div>
      <Card>
        <div className="search-bar">
          <input type="text" placeholder="Search drivers..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="search-input" />
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Vehicle</th><th>License</th><th>Rating</th><th>Trips</th><th>Status</th></tr>
            </thead>
            <tbody>
              {filtered.map(driver => (
                <tr key={driver._id}>
                  <td>{driver.user?.name}</td>
                  <td>{driver.user?.email}</td>
                  <td>{driver.vehicle}</td>
                  <td>{driver.license}</td>
                  <td>⭐ {driver.rating}</td>
                  <td>{driver.totalTrips}</td>
                  <td>
                    <span className={`status-badge status-${driver.isOnline ? 'online' : 'offline'}`}>
                      {driver.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="empty-state"><p>No drivers found</p></div>}
      </Card>
    </div>
  );
};

export default ManageDrivers;
