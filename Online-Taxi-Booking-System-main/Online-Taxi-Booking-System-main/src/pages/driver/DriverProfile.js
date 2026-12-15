import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { userAPI } from '../../services/api';
import '../customer/Profile.css';

const DriverProfile = () => {
  const { updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({});
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', vehicle: '', license: '' });

  useEffect(() => {
    userAPI.getProfile()
      .then(res => {
        const u = res.data.user;
        setProfile(u);
        setFormData({ name: u.name, email: u.email, phone: u.phone, vehicle: u.vehicle || '', license: u.license || '' });
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userAPI.updateProfile(formData);
      updateUser({ name: formData.name, phone: formData.phone });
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
      <h1 className="page-title">Driver Profile 🚗</h1>
      <div className="profile-grid">
        <Card title="Personal Information">
          <form onSubmit={handleSubmit}>
            <Input label="Full Name" name="name" value={formData.name} onChange={handleChange} disabled={!isEditing} icon="👤" />
            <Input label="Email Address" type="email" name="email" value={formData.email} onChange={handleChange} disabled={!isEditing} icon="📧" />
            <Input label="Phone Number" type="tel" name="phone" value={formData.phone} onChange={handleChange} disabled={!isEditing} icon="📱" />
            <Input label="Vehicle Model" name="vehicle" value={formData.vehicle} onChange={handleChange} disabled={!isEditing} icon="🚗" />
            <Input label="License Number" name="license" value={formData.license} onChange={handleChange} disabled={!isEditing} icon="🪪" />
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

        <Card title="Driver Statistics">
          <div className="stats-list">
            <div className="stat-row"><span className="stat-label">Total Trips</span><span className="stat-value">{profile.totalTrips || 0}</span></div>
            <div className="stat-row"><span className="stat-label">Total Earnings</span><span className="stat-value">${(profile.totalEarnings || 0).toFixed(2)}</span></div>
            <div className="stat-row"><span className="stat-label">Average Rating</span><span className="stat-value">⭐ {profile.rating || 0}</span></div>
            <div className="stat-row"><span className="stat-label">Vehicle</span><span className="stat-value">{profile.vehicle || 'N/A'}</span></div>
            <div className="stat-row"><span className="stat-label">License</span><span className="stat-value">{profile.license || 'N/A'}</span></div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DriverProfile;
