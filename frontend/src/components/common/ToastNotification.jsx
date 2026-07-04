import React from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';
import { FiCheckCircle, FiXCircle, FiAlertCircle, FiInfo } from 'react-icons/fi';

const ToastNotification = ({ show, onClose, message, type = 'success' }) => {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <FiCheckCircle className="text-success me-2 fs-5" />;
      case 'error':
        return <FiXCircle className="text-danger me-2 fs-5" />;
      case 'warning':
        return <FiAlertCircle className="text-warning me-2 fs-5" />;
      case 'info':
      default:
        return <FiInfo className="text-info me-2 fs-5" />;
    }
  };

  const getBorderColor = () => {
    switch (type) {
      case 'success':
        return 'border-success';
      case 'error':
        return 'border-danger';
      case 'warning':
        return 'border-warning';
      case 'info':
      default:
        return 'border-info';
    }
  };

  return (
    <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
      <Toast 
        show={show} 
        onClose={onClose} 
        delay={3000} 
        autohide 
        className={`glass-panel border-start border-4 ${getBorderColor()}`}
        style={{ minWidth: '250px' }}
      >
        <Toast.Header className="bg-transparent border-0 pt-3 pb-2 text-dark">
          <div className="d-flex align-items-center me-auto">
            {getIcon()}
            <strong className="text-gradient fw-bold" style={{ fontFamily: 'var(--font-heading)' }}>
              SYSTEM ALERT
            </strong>
          </div>
        </Toast.Header>
        <Toast.Body className="pb-3 text-secondary pt-0">
          {message}
        </Toast.Body>
      </Toast>
    </ToastContainer>
  );
};

export default ToastNotification;
