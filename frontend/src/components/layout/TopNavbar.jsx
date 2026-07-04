import React, { useState, useEffect } from 'react';
import { Navbar, Container, Nav, Dropdown, Badge, Button } from 'react-bootstrap';
import { FiSun, FiMoon, FiGlobe, FiBell, FiUser, FiSettings, FiLogOut, FiMenu } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';

const TopNavbar = ({ onToggleSidebar }) => {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);

  const fetchPendingCount = async () => {
    if (isAdmin) {
      try {
        const response = await api.get('/access-requests/pending/count');
        if (response.data.success) {
          setPendingCount(response.data.count);
        }
      } catch (err) {
        console.error('Error fetching pending requests count:', err);
      }
    }
  };

  useEffect(() => {
    fetchPendingCount();
    // Poll count every 30 seconds
    const interval = setInterval(fetchPendingCount, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    // Sync language option with user profile if possible
    api.put('/users/profile', { language: lang }).catch(() => {});
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <Navbar expand="lg" className="glass-panel py-2 px-3 fixed-top" style={{ height: 'var(--navbar-height)', zIndex: 1030 }}>
      <Container fluid className="px-0 d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <Button 
            variant="link" 
            className="text-secondary p-0 me-3 d-lg-none" 
            onClick={onToggleSidebar}
          >
            <FiMenu className="fs-3" />
          </Button>
          <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
            <span className="fs-4">🔐</span>
            <span className="fw-extrabold text-gradient" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', letterSpacing: '0.5px' }}>
              Manage Account VIP
            </span>
          </Navbar.Brand>
        </div>

        <Nav className="flex-row align-items-center gap-2 gap-md-3">
          {/* Theme Toggle */}
          <Button 
            variant="link" 
            className="text-secondary p-2 hover-glow rounded-circle d-flex align-items-center justify-content-center"
            onClick={toggleTheme}
            style={{ width: '40px', height: '40px' }}
          >
            {theme === 'light' ? <FiMoon className="fs-5" /> : <FiSun className="fs-5" />}
          </Button>

          {/* Language Switcher */}
          <Dropdown align="end">
            <Dropdown.Toggle 
              variant="link" 
              className="text-secondary p-2 hover-glow rounded-circle d-flex align-items-center justify-content-center border-0 shadow-none dropdown-no-caret"
              style={{ width: '40px', height: '40px' }}
            >
              <FiGlobe className="fs-5" />
            </Dropdown.Toggle>
            <Dropdown.Menu className="glass-panel border-0 shadow-sm mt-2">
              <Dropdown.Item onClick={() => handleLanguageChange('vi')} active={language === 'vi'}>Tiếng Việt (VI)</Dropdown.Item>
              <Dropdown.Item onClick={() => handleLanguageChange('en')} active={language === 'en'}>English (EN)</Dropdown.Item>
              <Dropdown.Item onClick={() => handleLanguageChange('zh')} active={language === 'zh'}>中文 (ZH)</Dropdown.Item>
              <Dropdown.Item onClick={() => handleLanguageChange('ko')} active={language === 'ko'}>한국어 (KO)</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>

          {/* Pending requests count (Admin only) */}
          {isAdmin && (
            <Nav.Link 
              as={Link} 
              to="/access-requests" 
              className="position-relative p-2 hover-glow rounded-circle d-flex align-items-center justify-content-center text-secondary"
              style={{ width: '40px', height: '40px' }}
            >
              <FiBell className="fs-5" />
              {pendingCount > 0 && (
                <Badge 
                  bg="danger" 
                  pill 
                  className="position-absolute top-0 end-0 mt-1 me-1 d-flex align-items-center justify-content-center"
                  style={{ fontSize: '0.65rem', width: '18px', height: '18px', padding: 0 }}
                >
                  {pendingCount}
                </Badge>
              )}
            </Nav.Link>
          )}

          {/* User Profile Dropdown */}
          <Dropdown align="end">
            <Dropdown.Toggle 
              variant="link" 
              className="d-flex align-items-center gap-2 p-1 border-0 shadow-none text-decoration-none dropdown-no-caret"
            >
              {user?.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.displayName} 
                  className="rounded-circle border" 
                  style={{ width: '36px', height: '36px', objectFit: 'cover' }}
                />
              ) : (
                <div 
                  className="rounded-circle bg-primary-subtle text-primary fw-bold d-flex align-items-center justify-content-center border"
                  style={{ width: '36px', height: '36px', fontFamily: 'var(--font-heading)' }}
                >
                  {user?.displayName?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
              <span className="text-secondary fw-semibold d-none d-md-inline" style={{ fontSize: '0.9rem' }}>
                {user?.displayName}
              </span>
            </Dropdown.Toggle>
            <Dropdown.Menu className="glass-panel border-0 shadow-sm mt-2" style={{ width: '200px' }}>
              <div className="px-3 py-2 border-bottom border-light-subtle">
                <div className="fw-bold text-dark text-truncate">{user?.displayName}</div>
                <div className="text-muted small text-truncate">{user?.email}</div>
                <Badge bg={isAdmin ? 'primary' : 'secondary'} className="mt-1">
                  {isAdmin ? 'Admin' : 'VIP User'}
                </Badge>
              </div>
              <Dropdown.Item as={Link} to="/profile" className="d-flex align-items-center gap-2 py-2 text-secondary">
                <FiUser /> {t('settings.profileTab')}
              </Dropdown.Item>
              <Dropdown.Item as={Link} to="/settings" className="d-flex align-items-center gap-2 py-2 text-secondary">
                <FiSettings /> {t('settings.title')}
              </Dropdown.Item>
              <Dropdown.Divider className="border-light-subtle" />
              <Dropdown.Item onClick={handleLogout} className="d-flex align-items-center gap-2 py-2 text-danger">
                <FiLogOut /> {t('auth.logoutSuccess').split(' ')[0]}
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </Nav>
      </Container>
    </Navbar>
  );
};

export default TopNavbar;
