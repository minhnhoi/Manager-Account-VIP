import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, InputGroup } from 'react-bootstrap';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate, Link } from 'react-router-dom';
import ToastNotification from '../components/common/ToastNotification';
import '../styles/auth.css';

const LoginPage = () => {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setToast({ show: true, message: result.message, type: 'error' });
    }
  };

  return (
    <div className="auth-wrapper d-flex align-items-center min-vh-100 py-5">
      <ToastNotification 
        show={toast.show} 
        onClose={() => setToast({ ...toast, show: false })}
        message={toast.message}
        type={toast.type}
      />
      <Container>
        <Row className="justify-content-center">
          <Col md={8} lg={5} className="animate-fade-in">
            <div className="glass-panel p-4 p-md-5 custom-card border-0 shadow-lg text-center">
              {/* Logo / Badge */}
              <div className="auth-logo mb-4 fs-1 animate-glow rounded-circle d-inline-flex align-items-center justify-content-center bg-white shadow-sm" style={{ width: '80px', height: '80px' }}>
                🔐
              </div>
              <h1 className="h3 mb-2 fw-extrabold text-dark" style={{ fontFamily: 'var(--font-heading)' }}>
                {t('auth.loginTitle')}
              </h1>
              <p className="text-secondary mb-5 small">
                {t('auth.loginSub')}
              </p>

              <Form onSubmit={handleLogin} className="text-start">
                <Form.Group className="mb-4">
                  <Form.Label className="text-secondary small fw-semibold">
                    {t('auth.email')}
                  </Form.Label>
                  <InputGroup>
                    <InputGroup.Text className="bg-light border-end-0 border-light-subtle text-secondary pe-2">
                      <FiMail />
                    </InputGroup.Text>
                    <Form.Control
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border-start-0 border-light-subtle bg-light shadow-none"
                      style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
                    />
                  </InputGroup>
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label className="text-secondary small fw-semibold">
                    {t('auth.password')}
                  </Form.Label>
                  <InputGroup>
                    <InputGroup.Text className="bg-light border-end-0 border-light-subtle text-secondary pe-2">
                      <FiLock />
                    </InputGroup.Text>
                    <Form.Control
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="border-start-0 border-light-subtle bg-light shadow-none"
                      style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
                    />
                    <InputGroup.Text 
                      className="bg-light border-start-0 border-light-subtle text-secondary cursor-pointer"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ cursor: 'pointer' }}
                    >
                      {showPassword ? <FiEyeOff /> : <FiEye />}
                    </InputGroup.Text>
                  </InputGroup>
                </Form.Group>

                <div className="d-flex justify-content-between align-items-center mb-4">
                  <Form.Check 
                    type="checkbox" 
                    id="remember-me" 
                    label={t('auth.rememberMe')} 
                    className="text-secondary small"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-100 py-3 btn-gradient-primary border-0 fs-6 fw-bold shadow mt-2"
                >
                  {loading ? t('common.loading') : t('auth.loginBtn')}
                </Button>
              </Form>

              <div className="mt-5 text-secondary small">
                {t('auth.noAccount')}{' '}
                <Link to="/register" className="text-primary fw-bold text-decoration-none">
                  {t('auth.registerBtn')}
                </Link>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default LoginPage;
