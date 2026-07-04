import React from 'react';
import AccountCard from './AccountCard';
import EmptyState from '../common/EmptyState';
import { useLanguage } from '../../context/LanguageContext';

const AccountList = ({ accounts, service, onEdit, onDelete, onRequestAccess, onCopySuccess, onAddClick }) => {
  const { t } = useLanguage();

  if (!accounts || accounts.length === 0) {
    return (
      <EmptyState 
        message={t('accounts.noAccounts')} 
        buttonText={onAddClick ? t('accounts.addBtn') : null} 
        onClick={onAddClick} 
      />
    );
  }

  return (
    <div>
      {accounts.map((account) => (
        <AccountCard
          key={account._id}
          account={account}
          service={service}
          onEdit={onEdit}
          onDelete={onDelete}
          onRequestAccess={onRequestAccess}
          onCopySuccess={onCopySuccess}
        />
      ))}
    </div>
  );
};

export default AccountList;
