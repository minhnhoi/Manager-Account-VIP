import React from 'react';
import { Card } from 'react-bootstrap';
import { FiLogIn, FiLogOut, FiPlus, FiEdit, FiTrash, FiEye, FiLock, FiCheck, FiX, FiActivity } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

const RecentActivity = ({ logs }) => {
  const { t, language } = useLanguage();

  const getActionIcon = (action) => {
    switch (action) {
      case 'LOGIN':
        return <FiLogIn className="text-success" />;
      case 'LOGOUT':
        return <FiLogOut className="text-secondary" />;
      case 'REGISTER':
      case 'CREATE_SERVICE':
      case 'CREATE_ACCOUNT':
        return <FiPlus className="text-primary" />;
      case 'UPDATE_SERVICE':
      case 'UPDATE_ACCOUNT':
      case 'UPDATE_USER':
      case 'CHANGE_PASSWORD':
        return <FiEdit className="text-warning" />;
      case 'DELETE_SERVICE':
      case 'DELETE_ACCOUNT':
      case 'DELETE_USER':
        return <FiTrash className="text-danger" />;
      case 'VIEW_CREDENTIALS':
        return <FiEye className="text-info" />;
      case 'REQUEST_ACCESS':
        return <FiLock className="text-purple" style={{ color: '#8f12fd' }} />;
      case 'APPROVE_REQUEST':
        return <FiCheck className="text-success" />;
      case 'REJECT_REQUEST':
        return <FiX className="text-danger" />;
      default:
        return <FiActivity className="text-secondary" />;
    }
  };

  const getActionText = (action) => {
    return t(`dashboard.actions.${action}`) || action;
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <Card className="glass-panel border-0 shadow-sm">
      <Card.Body className="p-4">
        <h5 className="h6 text-dark fw-bold mb-4 d-flex align-items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
          <FiActivity className="text-primary" /> {t('dashboard.activeLogs')}
        </h5>

        {!logs || logs.length === 0 ? (
          <p className="text-secondary small text-center py-4 mb-0">{t('dashboard.noActivity')}</p>
        ) : (
          <div className="timeline-wrapper" style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '5px' }}>
            <div className="d-flex flex-column gap-3">
              {logs.map((log) => (
                <div key={log._id} className="d-flex gap-3 align-items-start border-bottom border-light-subtle pb-3">
                  <div 
                    className="rounded p-2 d-flex align-items-center justify-content-center border"
                    style={{ 
                      backgroundColor: 'var(--surface-elevated)',
                      width: '38px',
                      height: '38px'
                    }}
                  >
                    {getActionIcon(log.action)}
                  </div>
                  <div className="flex-grow-1 min-w-0">
                    <div className="d-flex align-items-center justify-content-between gap-2">
                      <strong className="text-dark small fw-semibold text-truncate">
                        {log.userId?.displayName || 'System'}
                      </strong>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {formatTime(log.createdAt)}
                      </span>
                    </div>
                    <div className="text-secondary small mt-1">{log.details}</div>
                    <div className="text-muted mt-1" style={{ fontSize: '0.7rem' }}>
                      IP: {log.ipAddress || 'Unknown'} &bull; Action: <span className="badge bg-light text-secondary border">{getActionText(log.action)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default RecentActivity;
