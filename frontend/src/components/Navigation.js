import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navigation = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', name: 'Dashboard', icon: '📊' },
    { path: '/jobs', name: 'Trabalhos', icon: '📋' },
    { path: '/profiles', name: 'Perfis', icon: '📝' },
    { path: '/control', name: 'Controle Manual', icon: '🎮' },
    { path: '/settings', name: 'Configurações', icon: '⚙️' },
  ];

  return (
    <nav className="fixed left-0 top-0 h-full w-64 bg-white shadow-lg border-r border-gray-200 z-40">
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xl">✂️</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Wire Cutter</h2>
            <p className="text-sm text-gray-500">v1.0.0</p>
          </div>
        </div>

        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`nav-link ${
                  location.pathname === item.path ? 'active' : ''
                }`}
              >
                <span className="text-xl mr-3">{item.icon}</span>
                <span className="font-medium">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          <p>ESP32-CYD Controller</p>
          <p>TB6600 + Servo 13kg</p>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;