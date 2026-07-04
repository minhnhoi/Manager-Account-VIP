import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { useLanguage } from '../../context/LanguageContext';

const EditAccountModal = ({ show, onHide, service, account, onSubmit }) => {
  const { t } = useLanguage();
  const [label, setLabel] = useState('');
  const [notes, setNotes] = useState('');
  const [fieldsData, setFieldsData] = useState({});

  useEffect(() => {
    if (account && service) {
      setLabel(account.label || '');
      setNotes(account.notes || '');

      const initialData = {};
      service.fields.forEach(field => {
        if (field.isEnabled && field.fieldKey !== 'notes') {
          // Find matching value in account.data
          const accField = account.data.find(d => d.fieldKey === field.fieldKey);
          initialData[field.fieldKey] = accField ? accField.value : '';
        }
      });
      setFieldsData(initialData);
    }
  }, [account, service, show]);

  const handleFieldChange = (key, value) => {
    setFieldsData(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!label) return;

    const formattedData = Object.keys(fieldsData).map(key => ({
      fieldKey: key,
      value: fieldsData[key]
    }));

    onSubmit(account._id, {
      label,
      data: formattedData,
      notes
    });
  };

  const getEnabledFields = () => {
    if (!service || !service.fields) return [];
    return service.fields.filter(f => f.isEnabled && f.fieldKey !== 'notes');
  };

  return (
    <Modal show={show} onHide={onHide} centered className="glass-panel" contentClassName="bg-transparent border-0">
      <div className="custom-card p-4">
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="h5 fw-bold text-gradient" style={{ fontFamily: 'var(--font-heading)' }}>
            {t('accounts.editTitle')} ({service?.name})
          </Modal.Title>
        </Modal.Header>
        
        <Form onSubmit={handleSubmit}>
          <Modal.Body className="py-3">
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold text-secondary">{t('accounts.label')}</Form.Label>
              <Form.Control 
                type="text" 
                required 
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </Form.Group>

            {getEnabledFields().map((field) => (
              <Form.Group className="mb-3" key={field.fieldKey}>
                <Form.Label className="small fw-semibold text-secondary">{field.fieldLabel}</Form.Label>
                {field.fieldType === 'textarea' ? (
                  <Form.Control 
                    as="textarea"
                    rows={2}
                    value={fieldsData[field.fieldKey] || ''}
                    onChange={(e) => handleFieldChange(field.fieldKey, e.target.value)}
                  />
                ) : (
                  <Form.Control 
                    type={field.fieldType}
                    value={fieldsData[field.fieldKey] || ''}
                    onChange={(e) => handleFieldChange(field.fieldKey, e.target.value)}
                  />
                )}
              </Form.Group>
            ))}

            {service?.fields?.find(f => f.fieldKey === 'notes')?.isEnabled && (
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold text-secondary">{t('accounts.notes')}</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={2} 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Form.Group>
            )}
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

export default EditAccountModal;
