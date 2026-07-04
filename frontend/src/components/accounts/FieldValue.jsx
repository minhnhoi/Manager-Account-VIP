import React, { useState } from 'react';
import { Button, Spinner } from 'react-bootstrap';
import { FiEye, FiEyeOff, FiLock } from 'react-icons/fi';
import MaskedText from '../common/MaskedText';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../api/axios';

const FieldValue = ({ accountId, fieldKey, fieldLabel, initialValue, isDecrypted, isPending, onRequestAccess, onCopySuccess }) => {
  const { t } = useLanguage();
  
  const [value, setValue] = useState(initialValue);
  const [decrypted, setDecrypted] = useState(isDecrypted);
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    // If already decrypted on client side, just toggle visibility
    if (decrypted) {
      setDecrypted(false);
      setValue('••••••••');
      return;
    }

    setLoading(true);
    try {
      const response = await api.get(`/accounts/${accountId}/field/${fieldKey}`);
      if (response.data.success) {
        setValue(response.data.value);
        setDecrypted(true);
      }
    } catch (err) {
      // Permission denied or expired
      if (err.response?.status === 403) {
        onRequestAccess(fieldKey, fieldLabel);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center gap-2 mb-2">
      <div className="flex-grow-1 min-w-0">
        <MaskedText 
          value={value} 
          isDecrypted={decrypted} 
          onCopySuccess={onCopySuccess}
        />
      </div>
      
      {loading ? (
        <Button variant="light" disabled size="sm" className="p-2 border" style={{ width: '40px', height: '40px' }}>
          <Spinner animation="border" size="sm" variant="primary" />
        </Button>
      ) : decrypted ? (
        <Button 
          variant="light" 
          size="sm" 
          onClick={handleToggle}
          className="p-2 border text-secondary hover-glow"
          style={{ width: '40px', height: '40px' }}
        >
          <FiEyeOff />
        </Button>
      ) : isPending ? (
        <Button 
          variant="warning" 
          size="sm" 
          disabled
          className="p-2 text-white border-0"
          style={{ width: '40px', height: '40px' }}
          title={t('accounts.pendingApproval')}
        >
          <FiLock />
        </Button>
      ) : (
        <Button 
          variant="light" 
          size="sm" 
          onClick={handleToggle}
          className="p-2 border text-primary hover-glow"
          style={{ width: '40px', height: '40px' }}
          title={t('accounts.requestAccess')}
        >
          <FiEye />
        </Button>
      )}
    </div>
  );
};

export default FieldValue;
