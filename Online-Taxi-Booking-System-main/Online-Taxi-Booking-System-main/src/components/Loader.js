import React from 'react';
import './Loader.css';

const Loader = ({ size = 'medium', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="loader-fullscreen">
        <div className={`loader loader-${size}`}></div>
        <p className="loader-text">Loading...</p>
      </div>
    );
  }

  return <div className={`loader loader-${size}`}></div>;
};

export default Loader;
