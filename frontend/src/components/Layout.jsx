import React from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto bg-gradient-to-br from-gray-50 to-gray-100">
        {children}
      </div>
    </div>
  );
};

export default Layout;