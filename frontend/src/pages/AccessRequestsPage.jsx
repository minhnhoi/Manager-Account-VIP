import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Button, Form, Tab, Tabs } from 'react-bootstrap';
import { FiLock, FiCheck, FiX, FiClock, FiTrash2 } from 'react-icons/fi';
import AppLayout from '../components/layout/AppLayout';
import ToastNotification from '../components/common/ToastNotification';
import ConfirmModal from '../components/common/ConfirmModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../api/axios';

const AccessRequestsPage = () => {
  const { isAdmin } = useAuth();
  const { t, language } = useLanguage();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [durationHours, setDurationHours] = useState(2); // Default 2 hours duration
  
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [cancelModal, setCancelModal] = useState({ show: false, id: null });

  const fetchRequests = async () => {
    try {
      const response = await api.get('/access-requests');
      if (response.data.success) {
        setRequests(response.data.requests);
      }
    } catch (err) {
      setToast({ show: true, message: 'Lỗi tải danh sách yêu cầu', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleReviewRequest = async (requestId, status) => {
    try {
      const response = await api.put(`/access-requests/${requestId}`, {
        status,
        durationHours: status === 'approved' ? durationHours : 0
      });
      if (response.data.success) {
        setToast({ 
          show: true, 
          message: status === 'approved' ? t('requests.approveSuccess') : t('requests.rejectSuccess'), 
          type: 'success' 
        });
        fetchRequests();
      }
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Lỗi xử lý yêu cầu', type: 'error' });
    }
  };

  const handleCancelRequest = async () => {
    if (!cancelModal.id) return;
    try {
      const response = await api.delete(`/access-requests/${cancelModal.id}`);
      if (response.data.success) {
        setToast({ show: true, message: 'Hủy yêu cầu thành công', type: 'success' });
        setCancelModal({ show: false, id: null });
        fetchRequests();
      }
    } catch (err) {
      setToast({ show: true, message: 'Không thể hủy yêu cầu', type: 'error' });
    }
  };

  const getStatusBadge = (status, expiresAt) => {
    switch (status) {
      case 'pending':
        return <Badge bg="warning-subtle" className="text-warning border border-warning-subtle">{t('accounts.pendingApproval')}</Badge>;
      case 'approved':
        const isExpired = expiresAt && new Date(expiresAt) < new Date();
        return isExpired ? (
          <Badge bg="secondary-subtle" className="text-secondary border border-secondary-subtle">Hết hạn</Badge>
        ) : (
          <Badge bg="success-subtle" className="text-success border border-success-subtle">{t('accounts.approved')}</Badge>
        );
      case 'rejected':
        return <Badge bg="danger-subtle" className="text-danger border border-danger-subtle">{t('accounts.rejected')}</Badge>;
      default:
        return null;
    }
  };

  const formatExpires = (expiresAt) => {
    if (!expiresAt) return '-';
    const exp = new Date(expiresAt);
    if (exp < new Date()) return 'Đã hết hạn';
    return exp.toLocaleTimeString(language === 'vi' ? 'vi-VN' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit'
    });
  };

  // Filter requests based on tab
  const filteredRequests = requests.filter((r) => {
    if (activeTab === 'pending') return r.status === 'pending';
    if (activeTab === 'approved') return r.status === 'approved' && new Date(r.expiresAt) > new Date();
    return r.status === 'rejected' || (r.status === 'approved' && new Date(r.expiresAt) < new Date());
  });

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
        <div className="mb-4">
          <h2 className="h4 fw-extrabold text-dark mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
            {t('requests.title')}
          </h2>
          <p className="text-secondary small mb-0">Quản lý quyền xem thông tin tài khoản ẩn. VIP User xin quyền, Admin phê duyệt.</p>
        </div>

        <div className="glass-panel border-0 shadow-sm p-4 overflow-hidden custom-card">
          <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
            <div className="d-flex align-items-center gap-2">
              <FiLock className="text-primary fs-5" />
              <h5 className="h6 text-dark fw-bold mb-0" style={{ fontFamily: 'var(--font-heading)' }}>
                Yêu cầu truy cập
              </h5>
            </div>
            
            {isAdmin && activeTab === 'pending' && (
              <div className="d-flex align-items-center gap-2">
                <span className="small text-secondary fw-semibold">Thời lượng cấp quyền:</span>
                <Form.Select 
                  size="sm" 
                  value={durationHours} 
                  onChange={(e) => setDurationHours(parseInt(e.target.value))}
                  style={{ width: '120px' }}
                >
                  <option value={1}>1 Giờ</option>
                  <option value={2}>2 Giờ</option>
                  <option value={4}>4 Giờ</option>
                  <option value={8}>8 Giờ</option>
                  <option value={24}>24 Giờ</option>
                </Form.Select>
              </div>
            )}
          </div>

          <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="custom-tabs border-0 mb-3">
            <Tab eventKey="pending" title="Đang chờ duyệt" />
            <Tab eventKey="approved" title="Đang được duyệt" />
            <Tab eventKey="history" title="Lịch sử từ chối/Hết hạn" />
          </Tabs>

          <div className="table-responsive">
            <Table hover className="custom-table mb-0 align-middle">
              <thead>
                <tr>
                  {isAdmin && <th>Thành viên</th>}
                  <th>Dịch vụ</th>
                  <th>Tài khoản</th>
                  <th>Trường yêu cầu</th>
                  <th>Lý do</th>
                  <th>Trạng thái</th>
                  {activeTab === 'approved' && <th>Hạn xem</th>}
                  <th className="text-end">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 8 : 7} className="text-center py-5 text-secondary">
                      {t('requests.noRequests')}
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((r) => (
                    <tr key={r._id}>
                      {isAdmin && (
                        <td>
                          <div className="fw-semibold text-dark">{r.requesterId?.displayName}</div>
                          <div className="text-muted small" style={{ fontSize: '0.75rem' }}>{r.requesterId?.email}</div>
                        </td>
                      )}
                      <td>
                        <Badge 
                          style={{ backgroundColor: `${r.serviceId?.color || '#6c63ff'}15`, color: r.serviceId?.color || '#6c63ff' }}
                          className="border px-3 py-2 rounded-pill"
                        >
                          {r.serviceId?.name}
                        </Badge>
                      </td>
                      <td className="text-dark fw-semibold small">{r.accountId?.label}</td>
                      <td>
                        <Badge bg="light" className="text-secondary border">
                          {r.fieldKey}
                        </Badge>
                      </td>
                      <td className="text-secondary small text-truncate" style={{ maxWidth: '200px' }} title={r.reason}>
                        {r.reason}
                      </td>
                      <td>{getStatusBadge(r.status, r.expiresAt)}</td>
                      {activeTab === 'approved' && (
                        <td className="text-secondary small d-flex align-items-center gap-1 mt-3">
                          <FiClock /> {formatExpires(r.expiresAt)}
                        </td>
                      )}
                      <td className="text-end">
                        {isAdmin && r.status === 'pending' ? (
                          <div className="d-flex gap-2 justify-content-end">
                            <Button 
                              variant="success" 
                              size="sm" 
                              onClick={() => handleReviewRequest(r._id, 'approved')}
                              className="d-flex align-items-center gap-1"
                            >
                              <FiCheck /> {t('requests.approveBtn')}
                            </Button>
                            <Button 
                              variant="outline-danger" 
                              size="sm" 
                              onClick={() => handleReviewRequest(r._id, 'rejected')}
                              className="d-flex align-items-center gap-1"
                            >
                              <FiX /> {t('requests.rejectBtn')}
                            </Button>
                          </div>
                        ) : !isAdmin && r.status === 'pending' ? (
                          <Button 
                            variant="outline-danger" 
                            size="sm" 
                            onClick={() => setCancelModal({ show: true, id: r._id })}
                            className="d-flex align-items-center gap-1"
                          >
                            <FiTrash2 /> Hủy
                          </Button>
                        ) : (
                          <span className="text-muted small">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </div>
      </Container>

      <ConfirmModal
        show={cancelModal.show}
        onHide={() => setCancelModal({ show: false, id: null })}
        onConfirm={handleCancelRequest}
        title="Hủy yêu cầu xin quyền?"
        message="Hành động này sẽ hủy yêu cầu đang chờ duyệt của bạn."
      />
    </AppLayout>
  );
};

export default AccessRequestsPage;
