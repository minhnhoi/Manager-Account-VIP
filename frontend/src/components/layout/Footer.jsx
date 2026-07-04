import React from 'react';

const Footer = () => {
  return (
    <footer className="text-center py-4 mt-auto border-top border-light-subtle text-secondary small">
      <div>
        &copy; {new Date().getFullYear()} <strong>Manage Account VIP</strong>. Designed with premium security standard.
      </div>
    </footer>
  );
};

export default Footer;
