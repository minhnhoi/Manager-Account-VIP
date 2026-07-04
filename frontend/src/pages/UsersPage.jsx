import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Button, Dropdown, ButtonGroup } from 'react-bootstrap';
import { FiUsers, FiEdit, FiTrash, FiShield, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import AppLayout from '../components/layout/AppLayout';
import ToastNotification from '../components/common/ToastNotification';
import ConfirmModal from '../components/common/ConfirmModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import api from '../api/axios';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  
  // Delete confirm modal state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (err) {
      setToast({ show: true, message: 'Lỗi tải danh sách người dùng', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateRole = async (userId, newRole) => {
    try {
      const response = await api.put(`/users/${userId}`, { role: newRole });
      if (response.data.success) {
        setToast({ show: true, message: response.data.message, type: 'success' });
        fetchUsers();
      }
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Lỗi cập nhật phân quyền', type: 'error' });
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      const response = await api.put(`/users/${userId}`, { isActive: !currentStatus });
      if (response.data.success) {
        setToast({ show: true, message: response.data.message, type: 'success' });
        fetchUsers();
      }
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Lỗi cập nhật trạng thái', type: 'error' });
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      const response = await api.delete(`/users/${userToDelete}`);
      if (response.data.success) {
        setToast({ show: true, message: response.data.message, type: 'success' });
        setShowDeleteConfirm(false);
        setUserToDelete(null);
        fetchUsers();
      }
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Không thể xóa người dùng', type: 'error' });
    }
  };

  const openDeleteConfirm = (userId) => {
    setUserToDelete(userId);
    setShowDeleteConfirm(true);
  };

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
            Quản lý người dùng
          </h2>
          <p className="text-secondary small mb-0">Xem danh sách người dùng đăng ký, phân quyền Admin và kích hoạt/vô hiệu hóa tài khoản.</p>
        </div>

        <div className="glass-panel border-0 shadow-sm p-4 overflow-hidden custom-card">
          <div className="d-flex align-items-center gap-2 mb-4">
            <FiUsers className="text-primary fs-5" />
            <h5 className="h6 text-dark fw-bold mb-0" style={{ fontFamily: 'var(--font-heading)' }}>
              Danh sách thành viên
            </h5>
          </div>

          <div className="table-responsive">
            <Table hover className="custom-table mb-0 align-middle">
              <thead>
                <tr>
                  <th>Thành viên</th>
                  <th>Email</th>
                  <th>Phân quyền</th>
                  <th>Trạng thái</th>
                  <th>Đăng nhập cuối</th>
                  <th className="text-end">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {u.avatar ? (
                          <img src={u.avatar} alt={u.displayName} className="rounded-circle border" style={{ width: '32px', height: '32px', objectFit: 'cover' }} />
                        ) : (
                          <div className="rounded-circle bg-primary-subtle text-primary fw-bold d-flex align-items-center justify-content-center border" style={{ width: '32px', height: '32px', fontSize: '0.85rem' }}>
                            {u.displayName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="fw-semibold text-dark">{u.displayName}</span>
                      </div>
                    </td>
                    <td className="text-secondary small">{u.email}</td>
                    <td>
                      <Badge bg={u.role === 'admin' ? 'primary' : 'secondary'}>
                        {u.role === 'admin' ? 'Admin' : 'VIP User'}
                      </Badge>
                    </td>
                    <td>
                      {u.isActive ? (
                        <span className="text-success small d-flex align-items-center gap-1">
                          <FiCheckCircle /> Active
                        </span>
                      ) : (
                        <span className="text-danger small d-flex align-items-center gap-1">
                          <FiXCircle /> Blocked
                        </span>
                      )}
                    </td>
                    <td className="text-secondary small">
                      {u.lastLogin ? new Date(u.lastLogin).toLocaleString('vi-VN') : 'Chưa đăng nhập'}
                    </td>
                    <td className="text-end">
                      <Dropdown as={ButtonGroup}>
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="border"
                          onClick={() => handleToggleStatus(u._id, u.isActive)}
                        >
                          {u.isActive ? 'Khóa' : 'Mở khóa'}
                        </Button>
                        <Dropdown.Toggle split variant="light" className="border-start-0 border" />
                        <Dropdown.Menu className="glass-panel border-0 shadow mt-1">
                          <Dropdown.Item onClick={() => handleUpdateRole(u._id, 'admin')} disabled={u.role === 'admin'}>Set Admin</Dropdown.Item>
                          <Dropdown.Item onClick={() => handleUpdateRole(u._id, 'user')} disabled={u.role === 'user'}>Set VIP User</Dropdown.Item>
                          <Dropdown.Divider className="border-light-subtle" />
                          <Dropdown.Item onClick={() => openDeleteConfirm(u._id)} className="text-danger">Xóa tài khoản</Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </div>
      </Container>

      <ConfirmModal
        show={showDeleteConfirm}
        onHide={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteUser}
        title="Xóa tài khoản này?"
        message="Mọi yêu cầu truy cập và thông tin liên quan của thành viên sẽ bị xóa vĩnh viễn khỏi hệ thống."
      />
    </AppLayout>
  );
};

export default UsersPage;
