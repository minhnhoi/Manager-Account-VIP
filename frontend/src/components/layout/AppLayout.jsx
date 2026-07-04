import React, { useState } from 'react';
import TopNavbar from './TopNavbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import '../../styles/sidebar.css';

const AppLayout = ({ children }) => {
  const [showSidebar, setShowSidebar] = useState(false);

  const toggleSidebar = () => {
    setShowSidebar(!showSidebar);
  };

  const hideSidebar = () => {
    setShowSidebar(false);
  };

  return (
    <div className="app-container d-flex flex-column min-vh-100">
      <TopNavbar onToggleSidebar={toggleSidebar} />
      
      <div className="d-flex flex-grow-1 position-relative">
        <Sidebar show={showSidebar} onHide={hideSidebar} />
        
        {/* Backdrop for mobile */}
        {showSidebar && (
          <div 
            className="sidebar-backdrop position-fixed w-100 h-100 d-lg-none"
            onClick={hideSidebar}
            style={{
              top: 'var(--navbar-height)',
              left: 0,
              backgroundColor: 'rgba(0,0,0,0.4)',
              zIndex: 1010
            }}
          />
        )}

        <main className="main-content d-flex flex-column">
          <div className="flex-grow-1 animate-slide-up">
            {children}
          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
