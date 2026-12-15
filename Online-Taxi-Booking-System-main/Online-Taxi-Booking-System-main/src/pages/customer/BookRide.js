import React, { useState } from 'react';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Button from '../../components/Button';
import LocationInput from '../../components/LocationInput';
import { rideAPI } from '../../services/api';
import './BookRide.css';

// Haversine formula — straight-line km between two lat/lon points
const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const BookRide = () => {
  const [formData, setFormData] = useState({
    pickup: '',
    dropoff: '',
    rideType: 'standard',
    paymentMethod: 'cash'
  });
  const [coords, setCoords] = useState({ pickup: null, dropoff: null });
  const [distance, setDistance] = useState(null);
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [loading, setLoading] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [bookingStatus, setBookingStatus] = useState(null);

  // Called when a location is selected from the dropdown
  const handleLocationChange = (field, value, lat, lon) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setEstimatedFare(null);
    setDistance(null);

    const newCoords = { ...coords, [field]: lat && lon ? { lat, lon } : null };
    setCoords(newCoords);

    // Auto-calculate distance when both coords are available
    const pickup  = field === 'pickup'  ? (lat && lon ? { lat, lon } : null) : coords.pickup;
    const dropoff = field === 'dropoff' ? (lat && lon ? { lat, lon } : null) : coords.dropoff;

    if (pickup && dropoff) {
      const km = haversineKm(
        parseFloat(pickup.lat), parseFloat(pickup.lon),
        parseFloat(dropoff.lat), parseFloat(dropoff.lon)
      );
      setDistance(parseFloat(km.toFixed(2)));
    }
  };

  const handleEstimate = async () => {
    if (!formData.pickup || !formData.dropoff) {
      toast.error('Please enter both pickup and drop-off locations');
      return;
    }
    if (!distance) {
      toast.error('Please select locations from the suggestions to auto-calculate distance');
      return;
    }
    setEstimating(true);
    try {
      const res = await rideAPI.estimate({ distance });
      setEstimatedFare(res.data.fare);
      toast.success('Fare estimated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Estimation failed');
    } finally {
      setEstimating(false);
    }
  };

  const handleBookRide = async () => {
    if (!estimatedFare) { toast.error('Please estimate fare first'); return; }
    setLoading(true);
    setBookingStatus('searching');
    try {
      await rideAPI.book({
        pickup: formData.pickup,
        dropoff: formData.dropoff,
        distance,
        rideType: formData.rideType,
        paymentMethod: formData.paymentMethod
      });
      setBookingStatus('confirmed');
      toast.success('Ride booked! Driver will be assigned shortly.');
      setTimeout(() => {
        setFormData({ pickup: '', dropoff: '', rideType: 'standard', paymentMethod: 'cash' });
        setCoords({ pickup: null, dropoff: null });
        setEstimatedFare(null);
        setDistance(null);
        setBookingStatus(null);
      }, 3000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
      setBookingStatus(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="book-ride-page">
      <div className="book-ride-container">
        <h1 className="page-title">Book a Ride 🚖</h1>

        <div className="booking-grid">
          {/* ── Left: Ride Details ── */}
          <Card title="Ride Details" className="booking-form-card">
            <LocationInput
              label="Pickup Location"
              value={formData.pickup}
              onChange={(val, lat, lon) => handleLocationChange('pickup', val, lat, lon)}
              placeholder="Search pickup address…"
              icon="📍"
              required
            />

            <LocationInput
              label="Drop-off Location"
              value={formData.dropoff}
              onChange={(val, lat, lon) => handleLocationChange('dropoff', val, lat, lon)}
              placeholder="Search destination…"
              icon="🎯"
              required
            />

            {/* Auto-calculated distance badge */}
            {distance !== null && (
              <div className="distance-badge">
                📏 Distance auto-calculated: <strong>{distance} km</strong>
              </div>
            )}

            <div className="input-group">
              <label className="input-label">Ride Type</label>
              <select
                name="rideType"
                value={formData.rideType}
                onChange={e => setFormData({ ...formData, rideType: e.target.value })}
                className="input-field"
              >
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
                <option value="shared">Shared</option>
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Payment Method</label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={e => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="input-field"
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="wallet">Wallet</option>
              </select>
            </div>

            <Button
              fullWidth
              variant="outline"
              onClick={handleEstimate}
              loading={estimating}
              disabled={loading || !distance}
            >
              Estimate Fare
            </Button>
          </Card>

          {/* ── Right: Fare Estimate ── */}
          <Card title="Fare Estimate" className="fare-card">
            {!estimatedFare ? (
              <div className="fare-placeholder">
                <div className="fare-icon">💰</div>
                <p>
                  {distance
                    ? `Distance: ${distance} km — click "Estimate Fare"`
                    : 'Select pickup & drop-off from suggestions to auto-calculate distance'}
                </p>
              </div>
            ) : (
              <div className="fare-details">
                <div className="fare-breakdown">
                  <div className="fare-row"><span>Base Fare</span><span>$5.00</span></div>
                  <div className="fare-row">
                    <span>Distance ({distance} km × $2.50)</span>
                    <span>${(distance * 2.5).toFixed(2)}</span>
                  </div>
                  <div className="fare-row total">
                    <span>Total Fare</span>
                    <span>${estimatedFare.toFixed(2)}</span>
                  </div>
                </div>

                {bookingStatus && (
                  <div className="booking-status">
                    {bookingStatus === 'searching' && (
                      <div className="status-item">
                        <div className="status-spinner"></div>
                        <p>Booking your ride…</p>
                      </div>
                    )}
                    {bookingStatus === 'confirmed' && (
                      <div className="status-item success">
                        <span className="status-icon">🎉</span>
                        <p>Ride booked! Driver will be assigned shortly.</p>
                      </div>
                    )}
                  </div>
                )}

                <Button fullWidth onClick={handleBookRide} loading={loading} disabled={loading}>
                  {loading ? 'Booking…' : 'Confirm & Book Ride'}
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* ── How it Works ── */}
        <Card title="How it Works" className="info-card">
          <div className="steps-grid">
            <div className="step-item">
              <div className="step-number">1</div>
              <h4>Type Location</h4>
              <p>Start typing and pick from suggestions</p>
            </div>
            <div className="step-item">
              <div className="step-number">2</div>
              <h4>Auto Distance</h4>
              <p>Distance is calculated automatically</p>
            </div>
            <div className="step-item">
              <div className="step-number">3</div>
              <h4>Get Estimate</h4>
              <p>See the fare before booking</p>
            </div>
            <div className="step-item">
              <div className="step-number">4</div>
              <h4>Book & Ride</h4>
              <p>Confirm and a driver gets assigned</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default BookRide;
