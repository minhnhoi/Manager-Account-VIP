import React from 'react';
import { Card, Row, Col, Badge, Button } from 'react-bootstrap';
import { FiEdit, FiTrash, FiShield, FiFileText } from 'react-icons/fi';
import FieldValue from './FieldValue';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const AccountCard = ({ account, service, onEdit, onDelete, onRequestAccess, onCopySuccess }) => {
  const { isAdmin } = useAuth();
  const { t } = useLanguage();

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <Badge bg="success-subtle" className="text-success border border-success-subtle">{t('accounts.active')}</Badge>;
      case 'inactive':
        return <Badge bg="secondary-subtle" className="text-secondary border border-secondary-subtle">{t('accounts.inactive')}</Badge>;
      case 'suspended':
        return <Badge bg="danger-subtle" className="text-danger border border-danger-subtle">{t('accounts.suspended')}</Badge>;
      default:
        return null;
    }
  };

  const getFieldLabel = (key) => {
    const field = service?.fields?.find(f => f.fieldKey === key);
    return field ? field.fieldLabel : key;
  };

  // Check if a field is currently pending approval for regular user
  const isFieldPending = (key) => {
    return account.pendingRequestFields?.includes(key);
  };

  // Check if a field is already approved (decrypted) on initial load
  const isFieldApproved = (key) => {
    return account.approvedFields?.includes(key);
  };

  return (
    <Card className="glass-panel border-0 shadow-sm hover-elevate mb-4">
      <Card.Body className="p-4">
        {/* Header section */}
        <div className="d-flex align-items-center justify-content-between mb-4 border-bottom pb-3">
          <div className="d-flex align-items-center gap-2">
            <FiShield className="text-primary fs-5" />
            <h6 className="mb-0 text-dark fw-bold" style={{ fontFamily: 'var(--font-heading)' }}>
              {account.label}
            </h6>
          </div>
          <div className="d-flex align-items-center gap-2">
            {getStatusBadge(account.status)}
            {isAdmin && (
              <div className="d-flex gap-1">
                <Button 
                  variant="link" 
                  size="sm" 
                  onClick={() => onEdit(account)} 
                  className="p-1 text-warning hover-glow"
                >
                  <FiEdit />
                </Button>
                <Button 
                  variant="link" 
                  size="sm" 
                  onClick={() => onDelete(account._id)} 
                  className="p-1 text-danger hover-glow"
                >
                  <FiTrash />
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic fields credentials section */}
        <Row className="g-3">
          {account.data.map((field) => (
            <Col xs={12} md={6} key={field.fieldKey}>
              <div className="mb-2">
                <span className="small text-secondary fw-semibold d-block mb-1">
                  {getFieldLabel(field.fieldKey)}
                </span>
                <FieldValue
                  accountId={account._id}
                  fieldKey={field.fieldKey}
                  fieldLabel={getFieldLabel(field.fieldKey)}
                  initialValue={field.value}
                  isDecrypted={isAdmin || isFieldApproved(field.fieldKey)}
                  isPending={isFieldPending(field.fieldKey)}
                  onRequestAccess={onRequestAccess}
                  onCopySuccess={onCopySuccess}
                />
              </div>
            </Col>
          ))}

          {/* Secure Notes section */}
          {service?.fields?.find(f => f.fieldKey === 'notes')?.isEnabled && (
            <Col xs={12}>
              <div className="border-top pt-3 mt-2">
                <span className="small text-secondary fw-semibold d-flex align-items-center gap-1 mb-1">
                  <FiFileText /> {t('accounts.notes')}
                </span>
                <FieldValue
                  accountId={account._id}
                  fieldKey="notes"
                  fieldLabel={t('accounts.notes')}
                  initialValue={account.notes || (isAdmin ? '' : '••••••••')}
                  isDecrypted={isAdmin || isFieldApproved('notes')}
                  isPending={isFieldPending('notes')}
                  onRequestAccess={onRequestAccess}
                  onCopySuccess={onCopySuccess}
                />
              </div>
            </Col>
          )}
        </Row>
      </Card.Body>
    </Card>
  );
};

export default AccountCard;
