import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { FiUser, FiLock } from 'react-icons/fi';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import ToastNotification from '../components/common/ToastNotification';
import api from '../api/axios';

const ProfilePage = () => {
  const { user, updateUserProfile } = useAuth();
  const { t } = useLanguage();

  // Profile data state
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPass, setLoadingPass] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);

    try {
      const response = await api.put('/users/profile', { displayName, avatar });
      if (response.data.success) {
        setToast({ show: true, message: response.data.message, type: 'success' });
        updateUserProfile(response.data.user);
      }
    } catch (err) {
      setToast({ show: true, message: 'Cập nhật hồ sơ thất bại', type: 'error' });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setToast({ show: true, message: 'Mật khẩu mới không khớp', type: 'error' });
      return;
    }

    setLoadingPass(true);
    try {
      const response = await api.put('/users/change-password', { currentPassword, newPassword });
      if (response.data.success) {
        setToast({ show: true, message: response.data.message, type: 'success' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Đổi mật khẩu thất bại', type: 'error' });
    } finally {
      setLoadingPass(false);
    }
  };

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
            Hồ sơ cá nhân
          </h2>
          <p className="text-secondary small mb-0">Cập nhật thông tin tài khoản VIP và thay đổi mật khẩu bảo mật.</p>
        </div>

        <Row className="g-4">
          {/* Profile form */}
          <Col lg={6}>
            <Card className="glass-panel border-0 shadow-sm h-100">
              <Card.Body className="p-4">
                <h5 className="h6 text-dark fw-bold mb-4 d-flex align-items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
                  <FiUser className="text-primary" /> {t('settings.profileTab')}
                </h5>

                <Form onSubmit={handleUpdateProfile}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold text-secondary">{t('auth.email')}</Form.Label>
                    <Form.Control type="email" disabled value={user?.email || ''} />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold text-secondary">{t('auth.displayName')}</Form.Label>
                    <Form.Control 
                      type="text" 
                      required 
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label className="small fw-semibold text-secondary">Avatar URL</Form.Label>
                    <Form.Control 
                      type="url" 
                      placeholder="https://example.com/avatar.jpg"
                      value={avatar}
                      onChange={(e) => setAvatar(e.target.value)}
                    />
                  </Form.Group>

                  <Button type="submit" disabled={loadingProfile} className="btn-gradient-primary border-0 px-4">
                    {loadingProfile ? t('common.loading') : 'Cập nhật thông tin'}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          {/* Password update form */}
          <Col lg={6}>
            <Card className="glass-panel border-0 shadow-sm h-100">
              <Card.Body className="p-4">
                <h5 className="h6 text-dark fw-bold mb-4 d-flex align-items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
                  <FiLock className="text-primary" /> {t('settings.securityTab')}
                </h5>

                <Form onSubmit={handleChangePassword}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold text-secondary">{t('settings.currentPassword')}</Form.Label>
                    <Form.Control 
                      type="password" 
                      required 
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold text-secondary">{t('settings.newPassword')}</Form.Label>
                    <Form.Control 
                      type="password" 
                      required 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label className="small fw-semibold text-secondary">{t('settings.confirmNewPassword')}</Form.Label>
                    <Form.Control 
                      type="password" 
                      required 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </Form.Group>

                  <Button type="submit" disabled={loadingPass} className="btn-gradient-primary border-0 px-4">
                    {loadingPass ? t('common.loading') : 'Đổi mật khẩu'}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </AppLayout>
  );
};

export default ProfilePage;
