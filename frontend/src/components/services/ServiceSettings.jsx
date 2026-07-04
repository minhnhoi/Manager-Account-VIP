import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Card } from 'react-bootstrap';
import { FiPlus, FiTrash, FiShield, FiMail, FiLayers } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../api/axios';

const ServiceSettings = ({ service, onUpdateSuccess, onToast }) => {
  const { t } = useLanguage();
  const [smtpHost, setSmtpHost] = useState('');
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPass, setSmtpPass] = useState('');
  
  // Custom secure settings fields list
  const [customFields, setCustomFields] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (service && service.settings) {
      setSmtpHost(service.settings.smtpHost || '');
      setSmtpPort(service.settings.smtpPort || 587);
      setSmtpUser(service.settings.smtpUser || '');
      setSmtpPass(service.settings.smtpPass || '');
      setCustomFields(service.settings.customFields || []);
    }
  }, [service]);

  const handleAddField = () => {
    setCustomFields([...customFields, { key: `field_${Date.now()}`, label: '', value: '' }]);
  };

  const handleRemoveField = (index) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const handleCustomFieldChange = (index, key, val) => {
    const updated = [...customFields];
    updated[index][key] = val;
    setCustomFields(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.put(`/services/${service._id}/settings`, {
        smtpHost,
        smtpPort,
        smtpUser,
        smtpPass,
        customFields
      });

      if (response.data.success) {
        onToast(response.data.message, 'success');
        if (onUpdateSuccess) onUpdateSuccess();
      }
    } catch (err) {
      onToast(err.response?.data?.message || 'Đã xảy ra lỗi khi lưu cấu hình', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit} className="animate-fade-in">
      <Row className="g-4">
        {/* SMTP settings section */}
        <Col lg={6}>
          <Card className="glass-panel border-0 h-100">
            <Card.Body className="p-4">
              <h5 className="h6 text-dark fw-bold mb-4 d-flex align-items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
                <FiMail className="text-primary" /> {t('services.smtpSettings')}
              </h5>
              
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold text-secondary">{t('services.smtpHost')}</Form.Label>
                <Form.Control 
                  type="text" 
                  placeholder="smtp.gmail.com" 
                  value={smtpHost} 
                  onChange={(e) => setSmtpHost(e.target.value)} 
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold text-secondary">{t('services.smtpPort')}</Form.Label>
                <Form.Control 
                  type="number" 
                  placeholder="587" 
                  value={smtpPort} 
                  onChange={(e) => setSmtpPort(parseInt(e.target.value))} 
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold text-secondary">{t('services.smtpUser')}</Form.Label>
                <Form.Control 
                  type="text" 
                  placeholder="your-email@gmail.com" 
                  value={smtpUser} 
                  onChange={(e) => setSmtpUser(e.target.value)} 
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold text-secondary">{t('services.smtpPass')}</Form.Label>
                <Form.Control 
                  type="password" 
                  placeholder="••••••••" 
                  value={smtpPass} 
                  onChange={(e) => setSmtpPass(e.target.value)} 
                />
              </Form.Group>
            </Card.Body>
          </Card>
        </Col>

        {/* Custom credentials fields section */}
        <Col lg={6}>
          <Card className="glass-panel border-0 h-100">
            <Card.Body className="p-4 d-flex flex-column h-100">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <h5 className="h6 text-dark fw-bold mb-0 d-flex align-items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
                  <FiShield className="text-primary" /> {t('services.customFields')}
                </h5>
                <Button 
                  type="button" 
                  variant="outline-primary" 
                  size="sm" 
                  onClick={handleAddField}
                  className="d-flex align-items-center gap-1 py-1"
                >
                  <FiPlus /> {t('services.addField')}
                </Button>
              </div>

              <div className="flex-grow-1 overflow-auto pe-1 mb-3" style={{ maxHeight: '350px' }}>
                {customFields.length === 0 ? (
                  <p className="text-secondary small text-center py-5">Chưa cấu hình trường bảo mật tùy chỉnh nào.</p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {customFields.map((field, index) => (
                      <Row key={index} className="g-2 align-items-end border-bottom pb-3">
                        <Col sm={5}>
                          <Form.Group>
                            <Form.Label className="small fw-semibold text-secondary">Tên trường (Nhãn)</Form.Label>
                            <Form.Control 
                              type="text" 
                              required 
                              placeholder="e.g. App Password, Access Key" 
                              value={field.label} 
                              onChange={(e) => handleCustomFieldChange(index, 'label', e.target.value)} 
                            />
                          </Form.Group>
                        </Col>
                        <Col sm={5}>
                          <Form.Group>
                            <Form.Label className="small fw-semibold text-secondary">Giá trị bí mật</Form.Label>
                            <Form.Control 
                              type="password" 
                              required 
                              placeholder="••••••••" 
                              value={field.value} 
                              onChange={(e) => handleCustomFieldChange(index, 'value', e.target.value)} 
                            />
                          </Form.Group>
                        </Col>
                        <Col sm={2} className="text-end">
                          <Button 
                            type="button" 
                            variant="outline-danger" 
                            onClick={() => handleRemoveField(index)}
                            className="p-2"
                            style={{ height: '42px', width: '42px' }}
                          >
                            <FiTrash />
                          </Button>
                        </Col>
                      </Row>
                    ))}
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} className="text-end mt-4">
          <Button 
            type="submit" 
            disabled={loading}
            className="btn-gradient-primary border-0 px-5 py-3 shadow"
          >
            {loading ? t('common.loading') : t('settings.saveBtn')}
          </Button>
        </Col>
      </Row>
    </Form>
  );
};

export default ServiceSettings;
