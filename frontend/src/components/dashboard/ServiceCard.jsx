import React from 'react';
import { Card, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import { FiGlobe } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

const ServiceCard = ({ service }) => {
  const { t } = useLanguage();

  // Helper to resolve icon dynamically from FiIcons
  const renderIcon = (iconName) => {
    const IconComponent = FiIcons[iconName];
    if (IconComponent) {
      return <IconComponent />;
    }
    return <FiGlobe />; // Default icon fallback
  };

  return (
    <Card 
      className="glass-panel border-0 hover-elevate h-100 position-relative overflow-hidden"
      style={{ boxShadow: 'var(--glass-shadow)' }}
    >
      {/* Top color bar */}
      <div 
        className="position-absolute top-0 start-0 w-100" 
        style={{ height: '5px', backgroundColor: service.color || '#6c63ff' }}
      />
      
      <Card.Body className="p-4 d-flex flex-column h-100 pt-5">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div 
            className="fs-3 rounded p-2 d-flex align-items-center justify-content-center"
            style={{ 
              backgroundColor: `${service.color || '#6c63ff'}15`, 
              color: service.color || '#6c63ff',
              width: '48px',
              height: '48px'
            }}
          >
            {renderIcon(service.icon)}
          </div>
          <Badge 
            bg="light" 
            className="text-secondary border py-2 px-3 rounded-pill"
            style={{ fontSize: '0.8rem' }}
          >
            {service.accountCount || 0} Accounts
          </Badge>
        </div>

        <Card.Title 
          className="h5 text-dark fw-bold mb-2 text-truncate" 
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {service.name}
        </Card.Title>

        <Card.Text 
          className="text-secondary small flex-grow-1 mb-4" 
          style={{ 
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            height: '60px'
          }}
        >
          {service.description || 'Không có mô tả dịch vụ.'}
        </Card.Text>

        <div className="d-flex gap-2 mt-auto">
          <Button 
            as={Link} 
            to={`/services/${service._id}`} 
            className="w-100 btn-gradient-primary border-0 text-center py-2"
          >
            Open Directory
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default ServiceCard;
