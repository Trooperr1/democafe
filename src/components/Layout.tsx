import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate }) => {
  const { t } = useTranslation();
  const { currentEmployee, logout, currentShift } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'pos', label: t('nav.pos'), icon: '💳' },
    { id: 'products', label: t('nav.products'), icon: '📦' },
    { id: 'inventory', label: t('nav.inventory'), icon: '📊' },
    { id: 'reports', label: t('nav.reports'), icon: '📈' },
    { id: 'employees', label: t('nav.employees'), icon: '👥', adminOnly: true },
    { id: 'settings', label: t('nav.settings'), icon: '⚙️', adminOnly: true },
  ];

  const visibleMenuItems = menuItems.filter(
    (item) => !item.adminOnly || currentEmployee?.role === 'admin'
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top Navigation Bar */}
      <nav className="bg-blue-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            {/* Logo/Title */}
            <div className="flex items-center">
              <button
                className="md:hidden mr-4"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
              <h1 className="text-xl font-bold">Cafe POS</h1>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-2">
              {visibleMenuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    currentPage === item.id
                      ? 'bg-blue-700 font-semibold'
                      : 'hover:bg-blue-500'
                  }`}
                >
                  <span className="mr-2">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>

            {/* User Info & Logout */}
            <div className="flex items-center space-x-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold">{currentEmployee?.name}</p>
                {currentShift && (
                  <p className="text-xs text-blue-200">
                    {t('shifts.currentShift')}
                  </p>
                )}
              </div>
              <button
                onClick={logout}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition-colors"
              >
                {t('auth.logout')}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-blue-700 pb-4">
            {visibleMenuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left px-4 py-3 ${
                  currentPage === item.id ? 'bg-blue-800 font-semibold' : ''
                }`}
              >
                <span className="mr-2">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
};

export default Layout;
