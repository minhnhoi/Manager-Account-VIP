import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { FiSliders, FiGlobe, FiSun, FiMoon } from 'react-icons/fi';
import AppLayout from '../components/layout/AppLayout';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import ToastNotification from '../components/common/ToastNotification';
import api from '../api/axios';

const SettingsPage = () => {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [loading, setLoading] = useState(false);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setToast({ show: true, message: 'Đã thay đổi ngôn ngữ thành công!', type: 'success' });
    api.put('/users/profile', { language: lang }).catch(() => {});
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    setToast({ show: true, message: 'Đã cập nhật giao diện hiển thị!', type: 'success' });
    api.put('/users/profile', { theme: newTheme }).catch(() => {});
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
            {t('settings.title')}
          </h2>
          <p className="text-secondary small mb-0">Cấu hình các tùy chọn hiển thị và giao diện hệ thống.</p>
        </div>

        <Row className="g-4">
          <Col md={6}>
            <Card className="glass-panel border-0 shadow-sm h-100">
              <Card.Body className="p-4">
                <h5 className="h6 text-dark fw-bold mb-4 d-flex align-items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
                  <FiSliders className="text-primary" /> {t('settings.appTab')}
                </h5>

                {/* Theme Selector */}
                <div className="mb-4 pb-3 border-bottom">
                  <span className="small text-secondary fw-semibold d-block mb-3">
                    {t('settings.theme')}
                  </span>
                  <div className="d-flex gap-3">
                    <Button
                      variant={theme === 'light' ? 'primary' : 'outline-secondary'}
                      onClick={() => handleThemeChange('light')}
                      className="d-flex align-items-center gap-2 px-4 py-2 border-0 shadow-sm"
                    >
                      <FiSun /> {t('settings.lightMode')}
                    </Button>
                    <Button
                      variant={theme === 'dark' ? 'primary' : 'outline-secondary'}
                      onClick={() => handleThemeChange('dark')}
                      className="d-flex align-items-center gap-2 px-4 py-2 border-0 shadow-sm"
                    >
                      <FiMoon /> {t('settings.darkMode')}
                    </Button>
                  </div>
                </div>

                {/* Language Switcher */}
                <div>
                  <span className="small text-secondary fw-semibold d-block mb-3">
                    {t('settings.lang')}
                  </span>
                  <Form.Select 
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    style={{ maxWidth: '300px' }}
                  >
                    <option value="vi">Tiếng Việt (VI)</option>
                    <option value="en">English (EN)</option>
                    <option value="zh">中文 (ZH)</option>
                    <option value="ko">한국어 (KO)</option>
                  </Form.Select>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </AppLayout>
  );
};

export default SettingsPage;
