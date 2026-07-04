import React, { useState } from 'react';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';
import { useLanguage } from '../../context/LanguageContext';

const CreateServiceModal = ({ show, onHide, onSubmit }) => {
  const { t } = useLanguage();
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('FiGlobe');
  const [color, setColor] = useState('#6C63FF');
  
  // Available fields options
  const [selectedFields, setSelectedFields] = useState({
    username: { label: 'Tài khoản', isEnabled: true, type: 'text' },
    password: { label: 'Mật khẩu', isEnabled: true, type: 'password' },
    notes: { label: 'Ghi chú', isEnabled: true, type: 'textarea' },
    email_otp: { label: 'Mail to get OTP', isEnabled: false, type: 'email' },
    email_all: { label: 'Mail to get toàn bộ thư', isEnabled: false, type: 'email' }
  });

  const handleCheckboxChange = (key) => {
    setSelectedFields(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        isEnabled: !prev[key].isEnabled
      }
    }));
  };

  const handleCustomLabelChange = (key, newLabel) => {
    setSelectedFields(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        label: newLabel
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name) return;

    // Convert fields object to formatted array for backend
    const formattedFields = Object.keys(selectedFields).map((key, index) => ({
      fieldKey: key,
      fieldLabel: selectedFields[key].label,
      fieldType: selectedFields[key].type,
      isEnabled: selectedFields[key].isEnabled,
      order: index
    }));

    onSubmit({
      name,
      description,
      icon,
      color,
      fields: formattedFields
    });

    // Reset form
    setName('');
    setDescription('');
    setIcon('FiGlobe');
    setColor('#6C63FF');
  };

  const iconsList = ['FiGlobe', 'FiMail', 'FiLock', 'FiDatabase', 'FiServer', 'FiShield', 'FiCpu', 'FiKey', 'FiUsers', 'FiCommand'];

  return (
    <Modal show={show} onHide={onHide} centered size="lg" className="glass-panel" contentClassName="bg-transparent border-0">
      <div className="custom-card p-4">
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="h5 fw-bold text-gradient" style={{ fontFamily: 'var(--font-heading)' }}>
            {t('services.createTitle')}
          </Modal.Title>
        </Modal.Header>
        
        <Form onSubmit={handleSubmit}>
          <Modal.Body className="py-3">
            <Row className="g-3">
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold text-secondary">{t('services.name')}</Form.Label>
                  <Form.Control 
                    type="text" 
                    required 
                    placeholder="e.g. Google VIP, Facebook Admin" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold text-secondary">{t('services.color')}</Form.Label>
                  <div className="d-flex gap-2 align-items-center">
                    <Form.Control 
                      type="color" 
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      style={{ width: '50px', height: '42px', padding: '5px' }}
                    />
                    <Form.Control 
                      type="text" 
                      value={color} 
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="#HEX"
                    />
                  </div>
                </Form.Group>
              </Col>

              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold text-secondary">{t('services.description')}</Form.Label>
                  <Form.Control 
                    as="textarea" 
                    rows={2} 
                    placeholder="Mô tả công dụng và thông tin liên quan..." 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </Form.Group>
              </Col>

              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold text-secondary">{t('services.icon')}</Form.Label>
                  <div className="d-flex gap-2 flex-wrap bg-light p-3 rounded border border-light-subtle">
                    {iconsList.map((ic) => (
                      <Button
                        key={ic}
                        type="button"
                        variant={icon === ic ? 'primary' : 'outline-secondary'}
                        size="sm"
                        onClick={() => setIcon(ic)}
                        className="d-flex align-items-center justify-content-center p-2 rounded"
                        style={{ width: '40px', height: '40px' }}
                      >
                        {React.createElement(require('react-icons/fi')[ic])}
                      </Button>
                    ))}
                  </div>
                </Form.Group>
              </Col>

              {/* Checklist fields section */}
              <Col md={12}>
                <div className="border border-light-subtle rounded p-3 bg-light">
                  <h6 className="small fw-bold text-dark mb-3 uppercase" style={{ fontFamily: 'var(--font-heading)' }}>
                    {t('services.checkboxTitle')}
                  </h6>
                  
                  <Row className="g-3">
                    {Object.keys(selectedFields).map((key) => (
                      <Col xs={12} md={6} key={key}>
                        <div className="d-flex align-items-center justify-content-between p-2 rounded border bg-white">
                          <Form.Check 
                            type="checkbox"
                            id={`check-${key}`}
                            label=""
                            checked={selectedFields[key].isEnabled}
                            onChange={() => handleCheckboxChange(key)}
                            className="me-2"
                          />
                          <Form.Control
                            type="text"
                            size="sm"
                            value={selectedFields[key].label}
                            onChange={(e) => handleCustomLabelChange(key, e.target.value)}
                            className="border-0 bg-transparent shadow-none fw-semibold"
                            style={{ padding: 0 }}
                          />
                          <span className="badge bg-light border text-muted small">{selectedFields[key].type}</span>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </div>
              </Col>
            </Row>
          </Modal.Body>
          
          <Modal.Footer className="border-0 pt-0">
            <Button variant="light" onClick={onHide} className="px-4 py-2 border">
              {t('common.cancel')}
            </Button>
            <Button type="submit" className="btn-gradient-primary border-0 px-4 py-2">
              {t('common.save')}
            </Button>
          </Modal.Footer>
        </Form>
      </div>
    </Modal>
  );
};

export default CreateServiceModal;
