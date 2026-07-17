import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { logout, isGuestMode, getUserName } from '../utils/auth';

const Navbar = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const guestMode = isGuestMode();
  const username = getUserName();

  const linkClass = ({ isActive }) =>
    `px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center gap-2 ${
      isActive
        ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400 dark:bg-blue-500/10 border border-blue-500/20'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-500/5 hover:text-slate-900 dark:hover:text-white'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav className="glass sticky top-0 z-50 border-b border-slate-200/50 dark:border-slate-800/30 transition-all duration-300">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between min-h-16 py-2 gap-4">
          
          {/* Logo / Brand */}
          <NavLink to="/" className="flex flex-col items-start gap-0 transition-transform active:scale-95">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl shadow-md shadow-blue-500/10 dark:shadow-none text-white">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                Salary Manager
              </span>
            </div>
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 ml-10 -mt-1 tracking-wider uppercase">
              Sky Info Group
            </span>
          </NavLink>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="sm:hidden p-2.5 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-500/5 active:scale-90 transition-all"
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>

          {/* Desktop Navigation */}
          <div className="hidden sm:flex items-center gap-2">
            <NavLink to="/" className={linkClass} end>
              Dashboard
            </NavLink>
            <NavLink to="/workers" className={linkClass}>
              Workers
            </NavLink>
            <NavLink to="/salaries" className={linkClass}>
              Salaries
            </NavLink>
            <NavLink to="/attendance" className={linkClass}>
              Attendance
            </NavLink>
            <NavLink to="/reports" className={linkClass}>
              Reports
            </NavLink>
            <NavLink to="/settings" className={linkClass}>
              Settings
            </NavLink>
            
            <div className="w-px h-6 bg-slate-200 dark:bg-slate-800 mx-2" />

            {/* Profile Avatar / Mode Info */}
            <div className="flex items-center gap-3 pl-1">
              <div className="flex flex-col items-end">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {username}
                </span>
                {guestMode ? (
                  <span className="text-[10px] px-1.5 py-0.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold rounded-md">
                    Demo
                  </span>
                ) : (
                  <span className="text-[10px] px-1.5 py-0.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold rounded-md">
                    Admin
                  </span>
                )}
              </div>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-blue-500/10">
                {username.charAt(0).toUpperCase()}
              </div>

              {!guestMode && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2.5 text-red-500 hover:bg-red-500/10 rounded-xl transition-all active:scale-95 ml-2"
                  title="Logout"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <div className="sm:hidden border-t border-slate-200/50 dark:border-slate-800/30 py-3 space-y-1 animate-scale-in">
            <div className="space-y-1 px-1">
              <NavLink to="/" className={linkClass} end onClick={() => setMobileMenuOpen(false)}>
                Dashboard
              </NavLink>
              <NavLink to="/workers" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
                Workers
              </NavLink>
              <NavLink to="/salaries" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
                Salaries
              </NavLink>
              <NavLink to="/attendance" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
                Attendance
              </NavLink>
              <NavLink to="/reports" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
                Reports
              </NavLink>
              <NavLink to="/settings" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
                Settings
              </NavLink>
            </div>
            
            <div className="border-t border-slate-100 dark:border-slate-800 my-2 pt-2 px-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                  {username.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{username}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-red-600 bg-red-500/5 hover:bg-red-500/10 transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
