import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Heart, Menu, X, LayoutDashboard, Search, LogOut, Users, FileText, Settings, Sun, Moon, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark'; // Default to our elegant dark theme
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const navLinkClass = (path: string) => {
    return `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-150 ${
      isActive(path)
        ? 'border-red-600 text-slate-900'
        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
    }`;
  };

  const mobileNavLinkClass = (path: string) => {
    return `block pl-3 pr-4 py-2 border-l-4 text-base font-medium transition-colors duration-150 ${
      isActive(path)
        ? 'bg-red-50 border-red-500 text-red-700'
        : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-800'
    }`;
  };

  return (
    <nav id="app-navbar" className="bg-white border-b border-slate-100 shadow-xs sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo Brand area */}
          <div className="flex">
            <Link id="nav-brand" to="/" className="flex-shrink-0 flex items-center space-x-2">
              <Heart className="w-8 h-8 text-red-600 fill-red-600 animate-pulse" />
              <span className="font-sans font-bold text-xl tracking-tight text-slate-900">
                Life<span className="text-red-600">Save</span>
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden sm:ml-8 sm:flex sm:space-x-6">
              <Link id="nav-link-home" to="/" className={navLinkClass('/')}>
                Home
              </Link>
              <Link id="nav-link-search" to="/search" className={navLinkClass('/search')}>
                <Search className="w-4 h-4 mr-1.5" />
                Find Donors
              </Link>

              {user && (
                <>
                  <Link id="nav-link-dashboard" to="/dashboard" className={navLinkClass('/dashboard')}>
                    <LayoutDashboard className="w-4 h-4 mr-1.5" />
                    Dashboard
                  </Link>
                  <Link id="nav-link-donors" to="/donors" className={navLinkClass('/donors')}>
                    <Users className="w-4 h-4 mr-1.5" />
                    My Donors
                  </Link>
                  <Link id="nav-link-requests" to="/requests" className={navLinkClass('/requests')}>
                    <FileText className="w-4 h-4 mr-1.5" />
                    Requests
                  </Link>
                  <Link id="nav-link-profile" to="/profile" className={navLinkClass('/profile')}>
                    <UserIcon className="w-4 h-4 mr-1.5" />
                    My Profile
                  </Link>
                </>
              )}

              {user && user.role === 'admin' && (
                <Link id="nav-link-admin" to="/admin" className={navLinkClass('/admin')}>
                  <Settings className="w-4 h-4 mr-1.5 text-red-500" />
                  Admin Panel
                </Link>
              )}
            </div>
          </div>

          {/* Desktop Right items */}
          <div className="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-4">
            <button
              id="theme-toggle-desktop"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-all duration-150 shadow-xs cursor-pointer flex items-center justify-center mr-2"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-accent-gold fill-accent-gold/20 animate-pulse" />
              ) : (
                <Moon className="w-5 h-5 text-slate-600 fill-slate-200" />
              )}
            </button>

            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/profile" className="flex items-center space-x-2.5 hover:opacity-90 group">
                  {user.profile_image ? (
                    <img 
                      src={user.profile_image} 
                      alt={user.name} 
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-red-100 group-hover:ring-red-300 transition duration-150"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 font-bold text-xs flex items-center justify-center ring-2 ring-red-100 group-hover:ring-red-300 transition duration-150">
                      {user.name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()}
                    </div>
                  )}
                  <div className="flex flex-col text-right">
                    <span className="text-base font-extrabold text-slate-900 dark:text-zinc-600 group-hover:text-red-600 transition duration-150">{user.name}</span>
                    <span className="text-xs text-slate-600 font-mono capitalize">{user.role} Account</span>
                  </div>
                </Link>
                <button
                  id="btn-nav-logout"
                  onClick={handleLogout}
                  className="inline-flex items-center px-3 py-2 border border-slate-200 text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 transition cursor-pointer dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <LogOut className="w-4 h-4 mr-1.5" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  id="btn-nav-login"
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition"
                >
                  Login
                </Link>
                <Link
                  id="btn-nav-register"
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-xs transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu */}
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              id="btn-mobile-nav-toggle"
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 focus:outline-hidden"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {isOpen && (
        <div id="mobile-nav-menu" className="sm:hidden border-b border-slate-100 bg-white">
          <div className="pt-2 pb-3 space-y-1">
            <Link
              id="mobile-nav-link-home"
              to="/"
              onClick={() => setIsOpen(false)}
              className={mobileNavLinkClass('/')}
            >
              Home
            </Link>
            <Link
              id="mobile-nav-link-search"
              to="/search"
              onClick={() => setIsOpen(false)}
              className={mobileNavLinkClass('/search')}
            >
              Find Donors
            </Link>

            {user && (
              <>
                <Link
                  id="mobile-nav-link-dashboard"
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className={mobileNavLinkClass('/dashboard')}
                >
                  Dashboard
                </Link>
                <Link
                  id="mobile-nav-link-donors"
                  to="/donors"
                  onClick={() => setIsOpen(false)}
                  className={mobileNavLinkClass('/donors')}
                >
                  My Donors
                </Link>
                <Link
                  id="mobile-nav-link-requests"
                  to="/requests"
                  onClick={() => setIsOpen(false)}
                  className={mobileNavLinkClass('/requests')}
                >
                  Requests
                </Link>
                <Link
                  id="mobile-nav-link-profile"
                  to="/profile"
                  onClick={() => setIsOpen(false)}
                  className={mobileNavLinkClass('/profile')}
                >
                  My Profile
                </Link>
              </>
            )}

            {user && user.role === 'admin' && (
              <Link
                id="mobile-nav-link-admin"
                to="/admin"
                onClick={() => setIsOpen(false)}
                className={mobileNavLinkClass('/admin')}
              >
                Admin Panel
              </Link>
            )}
          </div>

          <div className="pt-4 pb-2 border-t border-slate-200 px-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">App Theme</span>
            <button
              id="theme-toggle-mobile"
              onClick={toggleTheme}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition duration-150 text-sm font-medium flex items-center space-x-1.5 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-accent-gold fill-accent-gold/20 animate-pulse" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-600 fill-slate-200" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>

          <div className="pt-2 pb-4">
            {user ? (
              <div className="px-4 space-y-3">
                <Link to="/profile" onClick={() => setIsOpen(false)} className="flex items-center space-x-3 group">
                  {user.profile_image ? (
                    <img 
                      src={user.profile_image} 
                      alt={user.name} 
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-red-100"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 font-bold text-sm flex items-center justify-center ring-2 ring-red-100">
                      {user.name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="text-lg font-extrabold text-slate-900 dark:text-zinc-100 group-hover:text-red-600 transition">{user.name}</div>
                    <div className="text-sm font-medium text-slate-500">{user.email}</div>
                  </div>
                </Link>
                <button
                  id="btn-mobile-nav-logout"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center px-4 py-2 border border-slate-200 dark:border-zinc-800 rounded-lg text-base font-medium text-slate-700 bg-white hover:bg-slate-50 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <LogOut className="w-4.5 h-4.5 mr-2" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="px-4 space-y-2">
                <Link
                  id="btn-mobile-nav-login"
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center px-4 py-2 border border-slate-200 rounded-lg text-base font-medium text-slate-700 bg-white hover:bg-slate-50"
                >
                  Login
                </Link>
                <Link
                  id="btn-mobile-nav-register"
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center px-4 py-2 rounded-lg text-base font-medium text-white bg-red-600 hover:bg-red-700"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
