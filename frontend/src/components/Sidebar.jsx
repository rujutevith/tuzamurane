import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  HomeIcon, 
  UsersIcon, 
  CubeIcon, 
  TruckIcon, 
  ShoppingCartIcon,
  ChartBarIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { path: '/dashboard', name: 'Dashboard', icon: HomeIcon },
    { path: '/customers', name: 'Customers', icon: UsersIcon },
    { path: '/products', name: 'Products', icon: CubeIcon },
    { path: '/suppliers', name: 'Suppliers', icon: TruckIcon },
    { path: '/sales', name: 'Sales', icon: ShoppingCartIcon },
    { path: '/reports', name: 'Reports', icon: ChartBarIcon },
  ];

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b border-green-900/50">
        <h1 className="text-2xl font-bold text-white">
          Tuzamurane SIMS
        </h1>
        <p className="text-sm text-green-300 mt-1">Sales Information System</p>
      </div>
      
      <nav className="mt-8 flex-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setIsMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center px-6 py-3 text-green-100 transition-all duration-300 group ${
                isActive 
                  ? 'bg-black-green text-white border-r-4 border-amber-500' 
                  : 'hover:bg-black-green hover:text-white'
              }`
            }
          >
            <item.icon className="h-5 w-5 mr-3 group-hover:scale-110 transition-transform" />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-green-700 text-white rounded-lg shadow-lg hover:bg-black-green transition-all duration-300"
      >
        {isMobileMenuOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
      </button>

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 shadow-2xl flex-col z-30">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="relative w-64 bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 h-full shadow-2xl flex flex-col">
            <SidebarContent />
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;