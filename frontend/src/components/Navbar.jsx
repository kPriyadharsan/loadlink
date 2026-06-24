import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from './Button';
import { Truck, Sun, Moon, Menu, X, LogOut, User } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const handleLogoClick = (e) => {
    if (location.pathname === '/') {
      
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navLinks = [
    { name: 'Features', href: '/#features' },
    { name: 'How It Works', href: '/#how-it-works' },
    { name: 'Network', href: '/#network' }
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 pt-4 sticky top-0 z-50 select-none">
      <header className="w-full border border-slate-200/40 dark:border-slate-800/30 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md rounded-full shadow-sm hover:shadow-md transition-all duration-300">
        <div className="px-6 h-14 flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            onClick={handleLogoClick}
            className="flex items-center"
          >
            <img
              src="/Loadlink_logo.png"
              alt="LoadLink Logo"
              className="h-8 w-auto object-contain transition-transform duration-300 hover:scale-102"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {location.pathname === '/' &&
              navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-xs font-medium text-slate-650 dark:text-slate-450 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
                >
                  {link.name}
                </a>
              ))}
            {location.pathname !== '/' && (
              <Link
                to="/"
                className="text-xs font-medium text-slate-650 dark:text-slate-450 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
              >
                Home
              </Link>
            )}
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-450 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <div className="flex items-center gap-4">
                <Link
                  to="/dashboard"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-350 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 flex items-center gap-1.5"
                >
                  <div className="w-7 h-7 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-[10px] border border-blue-500/20">
                    {user.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <span>Dashboard</span>
                </Link>
                <Button variant="outline" size="xs" onClick={handleLogout} icon={LogOut}>
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link to="/login">
                  <Button variant="outline" size="xs" className="px-3.5 py-1.5 text-[11px] rounded-full">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="xs" className="px-3.5 py-1.5 text-[11px] rounded-full">
                    Join Fleet
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu and theme toggle controls */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-500 dark:text-slate-450"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-full text-slate-655 dark:text-slate-355"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer menu absolute dropdown */}
        {isOpen && (
          <div className="absolute top-[68px] left-4 right-4 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border border-slate-200/40 dark:border-slate-800/40 rounded-2xl shadow-xl animate-fadeIn z-[9999]">
            <div className="p-4 space-y-2.5">
              {location.pathname === '/' &&
                navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="block px-3.5 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900/60"
                  >
                    {link.name}
                  </a>
                ))}
              {location.pathname !== '/' && (
                <Link
                  to="/"
                  onClick={() => setIsOpen(false)}
                  className="block px-3.5 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900/60"
                >
                  Home
                </Link>
              )}

              <div className="h-px bg-slate-100 dark:bg-slate-900 my-2" />

              {user ? (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3 px-3 py-1">
                    <div className="w-9 h-9 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-xs border border-blue-500/20">
                      {user.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white">{user.name}</h4>
                      <span className="text-[10px] text-slate-500 dark:text-slate-450 capitalize">
                        {user.role} Account
                      </span>
                    </div>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="block text-center w-full"
                  >
                    <Button variant="outline" className="w-full text-xs py-2 rounded-xl">
                      Go to Dashboard
                    </Button>
                  </Link>
                  <Button variant="danger" className="w-full text-xs py-2 rounded-xl" onClick={handleLogout} icon={LogOut}>
                    Sign Out
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link to="/login" onClick={() => setIsOpen(false)}>
                    <Button variant="outline" className="w-full text-xs py-2 rounded-xl">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setIsOpen(false)}>
                    <Button variant="primary" className="w-full text-xs py-2 rounded-xl">
                      Join Fleet
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
