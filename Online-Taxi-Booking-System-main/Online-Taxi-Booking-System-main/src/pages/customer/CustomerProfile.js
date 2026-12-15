import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { userAPI } from '../../services/api';
import './Profile.css';

const CustomerProfile = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({});
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' });

  useEffect(() => {
    Promise.all([userAPI.getProfile(), userAPI.getStats()])
      .then(([profileRes, statsRes]) => {
        const u = profileRes.data.user;
        setFormData({ name: u.name, email: u.email, phone: u.phone, address: u.address || '' });
        setStats(statsRes.data);
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userAPI.updateProfile(formData);
      updateUser(formData);
      setIsEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="profile-page">
      <h1 className="page-title">My Profile 👤</h1>
      <div className="profile-grid">
        <Card title="Personal Information">
          <form onSubmit={handleSubmit}>
            <Input label="Full Name" name="name" value={formData.name} onChange={handleChange} disabled={!isEditing} icon="👤" />
            <Input label="Email Address" type="email" name="email" value={formData.email} onChange={handleChange} disabled={!isEditing} icon="📧" />
            <Input label="Phone Number" type="tel" name="phone" value={formData.phone} onChange={handleChange} disabled={!isEditing} icon="📱" />
            <Input label="Address" name="address" value={formData.address} onChange={handleChange} disabled={!isEditing} icon="📍" placeholder="Enter your address" />
            <div className="profile-actions">
              {!isEditing ? (
                <Button fullWidth onClick={() => setIsEditing(true)}>Edit Profile</Button>
              ) : (
                <>
                  <Button type="submit" variant="success" loading={saving}>Save Changes</Button>
                  <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                </>
              )}
            </div>
          </form>
        </Card>

        <Card title="Account Statistics">
          <div className="stats-list">
            <div className="stat-row"><span className="stat-label">Total Rides</span><span className="stat-value">{stats.totalRides || 0}</span></div>
            <div className="stat-row"><span className="stat-label">Completed</span><span className="stat-value">{stats.completedRides || 0}</span></div>
            <div className="stat-row"><span className="stat-label">Cancelled</span><span className="stat-value">{stats.cancelledRides || 0}</span></div>
            <div className="stat-row"><span className="stat-label">Total Spent</span><span className="stat-value">${(stats.totalSpent || 0).toFixed(2)}</span></div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CustomerProfile;
