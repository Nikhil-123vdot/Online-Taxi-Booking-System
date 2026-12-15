import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { adminAPI } from '../../services/api';
import './Admin.css';

const PricingManagement = () => {
  const [pricing, setPricing] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminAPI.getPricing()
      .then(res => setPricing(res.data.pricing))
      .catch(() => toast.error('Failed to load pricing'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setPricing({ ...pricing, [e.target.name]: parseFloat(e.target.value) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminAPI.updatePricing(pricing);
      setPricing(res.data.pricing);
      setIsEditing(false);
      toast.success('Pricing updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  const sampleFare = (pricing.baseFare || 5) + (pricing.perKm || 2.5) * 10 + (pricing.perMinute || 0.5) * 15;

  return (
    <div className="admin-page">
      <div className="admin-header"><h1>Pricing Management 💰</h1><p>Configure ride pricing and fees</p></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <Card title="Current Pricing">
          <form onSubmit={handleSubmit}>
            <Input label="Base Fare ($)" type="number" name="baseFare" value={pricing.baseFare || ''} onChange={handleChange} disabled={!isEditing} step="0.01" icon="💵" />
            <Input label="Per Kilometer ($)" type="number" name="perKm" value={pricing.perKm || ''} onChange={handleChange} disabled={!isEditing} step="0.01" icon="📏" />
            <Input label="Per Minute ($)" type="number" name="perMinute" value={pricing.perMinute || ''} onChange={handleChange} disabled={!isEditing} step="0.01" icon="⏱️" />
            <Input label="Minimum Fare ($)" type="number" name="minimumFare" value={pricing.minimumFare || ''} onChange={handleChange} disabled={!isEditing} step="0.01" icon="💰" />
            <Input label="Cancellation Fee ($)" type="number" name="cancellationFee" value={pricing.cancellationFee || ''} onChange={handleChange} disabled={!isEditing} step="0.01" icon="❌" />
            <Input label="Surge Multiplier" type="number" name="surgeMultiplier" value={pricing.surgeMultiplier || ''} onChange={handleChange} disabled={!isEditing} step="0.1" icon="⚡" />
            <div className="profile-actions" style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              {!isEditing
                ? <Button fullWidth onClick={() => setIsEditing(true)}>Edit Pricing</Button>
                : <>
                    <Button type="submit" variant="success" loading={saving}>Save Changes</Button>
                    <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                  </>
              }
            </div>
          </form>
        </Card>

        <Card title="Pricing Calculator">
          <div className="pricing-calculator">
            <h3>Sample Fare (10 km, 15 min)</h3>
            <div className="calc-row"><span>Base Fare:</span><span>${(pricing.baseFare || 0).toFixed(2)}</span></div>
            <div className="calc-row"><span>Distance (10 km):</span><span>${((pricing.perKm || 0) * 10).toFixed(2)}</span></div>
            <div className="calc-row"><span>Time (15 min):</span><span>${((pricing.perMinute || 0) * 15).toFixed(2)}</span></div>
            <div className="calc-row"><span>Surge (×{pricing.surgeMultiplier || 1}):</span><span>×{pricing.surgeMultiplier || 1}</span></div>
            <div className="calc-row total"><span>Total Fare:</span><span>${(sampleFare * (pricing.surgeMultiplier || 1)).toFixed(2)}</span></div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PricingManagement;
