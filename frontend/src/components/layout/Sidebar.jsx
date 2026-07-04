import React from 'react';
import { Nav } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { FiGrid, FiFolder, FiLock, FiUsers, FiSettings, FiUser } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const Sidebar = ({ show, onHide }) => {
  const { isAdmin } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  const isLinkActive = (path) => {
    return location.pathname === path;
  };

  const navItems = [
    { path: '/dashboard', label: t('navigation.dashboard') || 'Dashboard', icon: <FiGrid /> },
    { path: '/services', label: t('navigation.services') || 'Services', icon: <FiFolder /> },
    { path: '/access-requests', label: t('navigation.accessRequests') || 'Requests', icon: <FiLock /> }
  ];

  if (isAdmin) {
    navItems.push({ path: '/users', label: t('navigation.users') || 'Users', icon: <FiUsers /> });
  }

  navItems.push(
    { path: '/profile', label: t('settings.profileTab'), icon: <FiUser /> },
    { path: '/settings', label: t('navigation.settings') || 'Settings', icon: <FiSettings /> }
  );

  return (
    <div 
      className={`glass-panel sidebar-container fixed-top h-100 ${show ? 'show-sidebar' : ''}`}
      style={{
        width: 'var(--sidebar-width)',
        top: 'var(--navbar-height)',
        zIndex: 1020,
        transition: 'transform 0.3s ease',
        transform: 'translateX(0)',
        borderRight: '1px solid var(--border-color)',
        borderRadius: 0
      }}
    >
      <div className="py-4 px-3">
        <Nav className="flex-column gap-2">
          {navItems.map((item) => {
            const active = isLinkActive(item.path);
            return (
              <Nav.Link
                key={item.path}
                as={Link}
                to={item.path}
                onClick={onHide}
                className={`d-flex align-items-center gap-3 px-3 py-3 rounded hover-elevate ${
                  active 
                    ? 'text-white btn-gradient-primary fw-semibold shadow-sm' 
                    : 'text-secondary'
                }`}
                style={{
                  fontSize: '0.95rem',
                  fontFamily: 'var(--font-heading)',
                  boxShadow: active ? '0 4px 12px rgba(108, 99, 255, 0.25)' : 'none'
                }}
              >
                <span className="fs-5 d-flex align-items-center">{item.icon}</span>
                <span>{item.label}</span>
              </Nav.Link>
            );
          })}
        </Nav>
      </div>

      {/* Embedded VIP decoration tag */}
      <div 
        className="position-absolute bottom-0 start-0 w-100 p-4 text-center border-top border-light-subtle d-none d-lg-block"
        style={{ fontFamily: 'var(--font-heading)' }}
      >
        <span className="small text-muted">Manage Account VIP v1.0</span>
        <div className="text-gradient fw-bold small mt-1">{t('common.vipText')}</div>
      </div>
    </div>
  );
};

export default Sidebar;
