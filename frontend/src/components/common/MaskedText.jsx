import React, { useState } from 'react';
import { Button, Tooltip, OverlayTrigger } from 'react-bootstrap';
import { FiCopy } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

const MaskedText = ({ value, isDecrypted, onCopySuccess }) => {
  const { t } = useLanguage();
  const [copySuccess, setCopySuccess] = useState(false);

  const handleCopy = () => {
    if (!value || value === '••••••••' || value.includes('***')) return;
    navigator.clipboard.writeText(value);
    setCopySuccess(true);
    if (onCopySuccess) onCopySuccess(t('common.copied'));
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const renderTooltip = (props) => (
    <Tooltip id="copy-tooltip" {...props}>
      {copySuccess ? t('common.copied') : 'Copy'}
    </Tooltip>
  );

  return (
    <div className="d-flex align-items-center justify-content-between w-100 bg-light py-2 px-3 rounded border border-light-subtle">
      <code className="text-dark fs-6 text-truncate pe-2">
        {value}
      </code>
      {isDecrypted && (
        <OverlayTrigger placement="top" overlay={renderTooltip}>
          <Button 
            variant="link" 
            size="sm" 
            className="p-0 text-secondary hover-glow" 
            onClick={handleCopy}
          >
            <FiCopy />
          </Button>
        </OverlayTrigger>
      )}
    </div>
  );
};

export default MaskedText;
