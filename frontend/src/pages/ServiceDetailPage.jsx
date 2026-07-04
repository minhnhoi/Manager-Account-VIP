import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Tab, Tabs, Button, Row, Col, Badge } from 'react-bootstrap';
import { FiPlus, FiSettings, FiShield, FiArrowLeft, FiTrash, FiFileText } from 'react-icons/fi';
import AppLayout from '../components/layout/AppLayout';
import AccountList from '../components/accounts/AccountList';
import AddAccountModal from '../components/accounts/AddAccountModal';
import EditAccountModal from '../components/accounts/EditAccountModal';
import RequestAccessModal from '../components/access/RequestAccessModal';
import ServiceSettings from '../components/services/ServiceSettings';
import SearchBar from '../components/common/SearchBar';
import ToastNotification from '../components/common/ToastNotification';
import ConfirmModal from '../components/common/ConfirmModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../api/axios';

const ServiceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { t } = useLanguage();

  const [service, setService] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('accounts');
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAccDeleteConfirm, setShowAccDeleteConfirm] = useState(false);

  // Selected records for action
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [selectedFieldKey, setSelectedFieldKey] = useState('');
  const [selectedFieldLabel, setSelectedFieldLabel] = useState('');
  const [accountToDelete, setAccountToDelete] = useState(null);

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const fetchServiceData = async () => {
    try {
      const serviceRes = await api.get(`/services/${id}`);
      if (serviceRes.data.success) {
        setService(serviceRes.data.service);
        
        // Fetch accounts
        const accountsRes = await api.get(`/accounts/service/${id}`);
        if (accountsRes.data.success) {
          setAccounts(accountsRes.data.accounts);
        }
      }
    } catch (err) {
      setToast({ show: true, message: 'Lỗi tải dữ liệu dịch vụ', type: 'error' });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServiceData();
  }, [id]);

  const handleAddAccount = async (accountData) => {
    try {
      const response = await api.post('/accounts', accountData);
      if (response.data.success) {
        setToast({ show: true, message: response.data.message, type: 'success' });
        setShowAddModal(false);
        fetchServiceData(); // Refresh list
      }
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Không thể thêm tài khoản', type: 'error' });
    }
  };

  const handleEditAccount = async (accId, accountData) => {
    try {
      const response = await api.put(`/accounts/${accId}`, accountData);
      if (response.data.success) {
        setToast({ show: true, message: response.data.message, type: 'success' });
        setShowEditModal(false);
        fetchServiceData(); // Refresh list
      }
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Không thể cập nhật tài khoản', type: 'error' });
    }
  };

  const handleOpenEdit = (account) => {
    setSelectedAccount(account);
    setShowEditModal(true);
  };

  const handleOpenRequest = (fieldKey, fieldLabel) => {
    setSelectedFieldKey(fieldKey);
    setSelectedFieldLabel(fieldLabel);
    setShowRequestModal(true);
  };

  const handleRequestAccessSubmit = async (requestData) => {
    try {
      const response = await api.post('/access-requests', requestData);
      if (response.data.success) {
        setToast({ show: true, message: response.data.message, type: 'success' });
        setShowRequestModal(false);
        fetchServiceData(); // Refresh indicators
      }
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Gửi yêu cầu thất bại', type: 'error' });
    }
  };

  const handleDeleteService = async () => {
    try {
      const response = await api.delete(`/services/${id}`);
      if (response.data.success) {
        navigate('/dashboard');
      }
    } catch (err) {
      setToast({ show: true, message: 'Xóa dịch vụ thất bại', type: 'error' });
    }
  };

  const handleDeleteAccount = async () => {
    if (!accountToDelete) return;
    try {
      const response = await api.delete(`/accounts/${accountToDelete}`);
      if (response.data.success) {
        setToast({ show: true, message: response.data.message, type: 'success' });
        setShowAccDeleteConfirm(false);
        setAccountToDelete(null);
        fetchServiceData();
      }
    } catch (err) {
      setToast({ show: true, message: 'Xóa tài khoản thất bại', type: 'error' });
    }
  };

  const handleOpenDeleteAccount = (accId) => {
    setAccountToDelete(accId);
    setShowAccDeleteConfirm(true);
  };

  const handleCopyAlert = (msg) => {
    setToast({ show: true, message: msg, type: 'success' });
  };

  const handleToastAlert = (msg, type) => {
    setToast({ show: true, message: msg, type });
  };

  // Filter accounts by search keyword
  const filteredAccounts = accounts.filter(acc => 
    acc.label.toLowerCase().includes(searchTerm.toLowerCase()) || 
    acc.data.some(d => d.value.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <AppLayout>
      <ToastNotification 
        show={toast.show} 
        onClose={() => setToast({ ...toast, show: false })}
        message={toast.message}
        type={toast.type}
      />

      <Container fluid className="px-0">
        {/* Navigation Breadcrumb */}
        <div className="mb-4 d-flex align-items-center justify-content-between">
          <Button 
            variant="link" 
            className="text-secondary p-0 d-flex align-items-center gap-2 text-decoration-none"
            onClick={() => navigate('/dashboard')}
          >
            <FiArrowLeft /> Quay lại Dashboard
          </Button>
          
          {isAdmin && (
            <Button 
              variant="outline-danger" 
              size="sm" 
              onClick={() => setShowDeleteConfirm(true)}
              className="d-flex align-items-center gap-1"
            >
              <FiTrash /> Xóa dịch vụ này
            </Button>
          )}
        </div>

        {/* Dynamic header cards */}
        <div 
          className="glass-panel p-4 mb-5 position-relative overflow-hidden custom-card border-0 shadow"
          style={{ borderLeft: `6px solid ${service?.color || '#6c63ff'}` }}
        >
          <div className="d-flex align-items-center gap-3">
            <div 
              className="fs-3 rounded p-2 d-flex align-items-center justify-content-center"
              style={{ 
                backgroundColor: `${service?.color || '#6c63ff'}15`, 
                color: service?.color || '#6c63ff',
                width: '56px',
                height: '56px'
              }}
            >
              {React.createElement(require('react-icons/fi')[service?.icon || 'FiGlobe'])}
            </div>
            <div>
              <h2 className="h4 fw-extrabold text-dark mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                {service?.name}
              </h2>
              <p className="text-secondary small mb-0">{service?.description}</p>
            </div>
          </div>
        </div>

        <Tabs 
          activeKey={activeTab} 
          onSelect={(k) => setActiveTab(k)} 
          className="custom-tabs mb-4 border-0"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          <Tab 
            eventKey="accounts" 
            title={
              <span className="d-flex align-items-center gap-2 px-3 py-2">
                <FiShield /> {t('accounts.title')} <Badge bg="light" className="text-dark border">{accounts.length}</Badge>
              </span>
            }
          >
            <Row className="g-4 mt-2">
              <Col lg={8}>
                <div className="d-flex justify-content-between align-items-center mb-4 gap-3">
                  <div className="flex-grow-1">
                    <SearchBar value={searchTerm} onChange={setSearchTerm} />
                  </div>
                  {isAdmin && (
                    <Button 
                      className="btn-gradient-primary border-0 d-flex align-items-center gap-2 py-2 px-3 flex-shrink-0"
                      onClick={() => setShowAddModal(true)}
                    >
                      <FiPlus /> {t('accounts.addBtn')}
                    </Button>
                  )}
                </div>

                <AccountList
                  accounts={filteredAccounts}
                  service={service}
                  onEdit={handleOpenEdit}
                  onDelete={handleOpenDeleteAccount}
                  onRequestAccess={handleOpenRequest}
                  onCopySuccess={handleCopyAlert}
                  onAddClick={isAdmin ? () => setShowAddModal(true) : null}
                />
              </Col>
            </Row>
          </Tab>

          {isAdmin && (
            <Tab 
              eventKey="settings" 
              title={
                <span className="d-flex align-items-center gap-2 px-3 py-2">
                  <FiSettings /> Cấu hình thẻ
                </span>
              }
            >
              <div className="mt-4">
                <ServiceSettings 
                  service={service} 
                  onUpdateSuccess={fetchServiceData} 
                  onToast={handleToastAlert}
                />
              </div>
            </Tab>
          )}
        </Tabs>
      </Container>

      {/* Dynamic modals configurations */}
      {service && (
        <AddAccountModal
          show={showAddModal}
          onHide={() => setShowAddModal(false)}
          service={service}
          onSubmit={handleAddAccount}
        />
      )}

      {service && selectedAccount && (
        <EditAccountModal
          show={showEditModal}
          onHide={() => {
            setShowEditModal(false);
            setSelectedAccount(null);
          }}
          service={service}
          account={selectedAccount}
          onSubmit={handleEditAccount}
        />
      )}

      {selectedAccount && (
        <RequestAccessModal
          show={showRequestModal}
          onHide={() => setShowRequestModal(false)}
          account={selectedAccount}
          fieldKey={selectedFieldKey}
          fieldLabel={selectedFieldLabel}
          onSubmit={handleRequestAccessSubmit}
        />
      )}

      {/* Delete service confirm */}
      <ConfirmModal
        show={showDeleteConfirm}
        onHide={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteService}
        title="Xóa thẻ dịch vụ này?"
        message="Hành động này sẽ xóa thẻ và toàn bộ tài khoản bên trong. Không thể phục hồi."
      />

      {/* Delete account confirm */}
      <ConfirmModal
        show={showAccDeleteConfirm}
        onHide={() => setShowAccDeleteConfirm(false)}
        onConfirm={handleDeleteAccount}
        title="Xóa tài khoản này?"
        message="Hành động này sẽ xóa tài khoản vĩnh viễn khỏi hệ thống."
      />
    </AppLayout>
  );
};

export default ServiceDetailPage;
