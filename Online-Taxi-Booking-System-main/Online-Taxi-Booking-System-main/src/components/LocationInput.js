import React, { useState, useEffect, useRef } from 'react';
import './LocationInput.css';

const LocationInput = ({ label, value, onChange, placeholder, icon, required }) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef(null);
  const wrapperRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync if parent resets value
  useEffect(() => {
    if (value === '') setQuery('');
  }, [value]);

  const fetchSuggestions = async (searchText) => {
    if (searchText.length < 3) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchText)}&format=json&addressdetails=1&limit=6`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      setSuggestions(data);
      setShowDropdown(data.length > 0);
    } catch {
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val); // keep parent in sync while typing

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 400);
  };

  const handleSelect = (place) => {
    const name = place.display_name;
    setQuery(name);
    onChange(name, place.lat, place.lon);
    setSuggestions([]);
    setShowDropdown(false);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${coords.latitude}&lon=${coords.longitude}&format=json`
          );
          const data = await res.json();
          const name = data.display_name;
          setQuery(name);
          onChange(name, coords.latitude, coords.longitude);
        } catch {
          // fallback to raw coords
          const fallback = `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
          setQuery(fallback);
          onChange(fallback, coords.latitude, coords.longitude);
        } finally {
          setLoading(false);
        }
      },
      () => setLoading(false)
    );
  };

  const getPlaceIcon = (type) => {
    if (!type) return '📍';
    if (type.includes('restaurant') || type.includes('food')) return '🍽️';
    if (type.includes('hospital') || type.includes('clinic')) return '🏥';
    if (type.includes('school') || type.includes('university')) return '🎓';
    if (type.includes('airport')) return '✈️';
    if (type.includes('hotel')) return '🏨';
    if (type.includes('park')) return '🌳';
    if (type.includes('station') || type.includes('railway')) return '🚉';
    if (type.includes('mall') || type.includes('shop')) return '🛍️';
    return '📍';
  };

  return (
    <div className="location-input-group" ref={wrapperRef}>
      {label && (
        <label className="location-label">
          {label} {required && <span className="required">*</span>}
        </label>
      )}
      <div className="location-input-wrapper">
        <span className="location-prefix-icon">{icon || '📍'}</span>
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
          placeholder={placeholder}
          className="location-input"
          autoComplete="off"
        />
        {loading && <span className="location-spinner"></span>}
        <button
          type="button"
          className="my-location-btn"
          onClick={handleUseMyLocation}
          title="Use my current location"
        >
          🎯
        </button>
      </div>

      {showDropdown && suggestions.length > 0 && (
        <ul className="location-dropdown">
          {suggestions.map((place) => (
            <li
              key={place.place_id}
              className="location-suggestion"
              onMouseDown={() => handleSelect(place)}
            >
              <span className="suggestion-icon">
                {getPlaceIcon(place.type)}
              </span>
              <div className="suggestion-text">
                <span className="suggestion-main">
                  {place.address?.road || place.address?.suburb || place.name || place.display_name.split(',')[0]}
                </span>
                <span className="suggestion-sub">
                  {place.display_name.split(',').slice(1, 3).join(',')}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LocationInput;
