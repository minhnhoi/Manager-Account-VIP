import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { FiFolder, FiLock, FiShield, FiClock } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

const StatsCards = ({ stats }) => {
  const { t } = useLanguage();

  const cardsData = [
    {
      title: t('dashboard.totalServices'),
      value: stats?.totalServices || 0,
      icon: <FiFolder />,
      color: '#6c63ff',
      gradient: 'linear-gradient(135deg, rgba(108, 99, 255, 0.15) 0%, rgba(108, 99, 255, 0.02) 100%)'
    },
    {
      title: t('dashboard.totalAccounts'),
      value: stats?.totalAccounts || 0,
      icon: <FiShield />,
      color: '#00d9ff',
      gradient: 'linear-gradient(135deg, rgba(0, 217, 255, 0.15) 0%, rgba(0, 217, 255, 0.02) 100%)'
    },
    {
      title: t('dashboard.pendingRequests'),
      value: stats?.pendingRequests || 0,
      icon: <FiClock />,
      color: '#ff6b6b',
      gradient: 'linear-gradient(135deg, rgba(255, 107, 107, 0.15) 0%, rgba(255, 107, 107, 0.02) 100%)'
    }
  ];

  return (
    <Row className="g-4 mb-5">
      {cardsData.map((card, i) => (
        <Col key={i} xs={12} md={4}>
          <Card 
            className="glass-panel border-0 hover-elevate h-100" 
            style={{ 
              background: card.gradient,
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.03)'
            }}
          >
            <Card.Body className="d-flex align-items-center justify-content-between p-4">
              <div>
                <h6 className="text-secondary mb-1 small uppercase fw-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                  {card.title}
                </h6>
                <h3 className="mb-0 fw-extrabold text-dark" style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>
                  {card.value}
                </h3>
              </div>
              <div 
                className="fs-3 rounded-circle d-flex align-items-center justify-content-center"
                style={{ 
                  width: '56px', 
                  height: '56px', 
                  backgroundColor: 'var(--surface-color)', 
                  color: card.color,
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)'
                }}
              >
                {card.icon}
              </div>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default StatsCards;
