import React from 'react';
import { Spinner } from 'react-bootstrap';

const LoadingSpinner = ({ fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div 
        className="d-flex justify-content-center align-items-center" 
        style={{ minHeight: '100vh', backgroundColor: 'var(--bg-color)', width: '100vw', position: 'fixed', top: 0, left: 0, zIndex: 9999 }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" variant="primary" style={{ width: '3.5rem', height: '3.5rem' }} />
          <div className="mt-3 text-secondary" style={{ fontFamily: 'var(--font-heading)' }}>Đang tải cổng VIP...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex justify-content-center align-items-center py-5">
      <Spinner animation="border" role="status" variant="primary" />
    </div>
  );
};

export default LoadingSpinner;
