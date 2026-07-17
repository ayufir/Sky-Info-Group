import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { logout, isGuestMode } from '../utils/auth';

const BottomNav = () => {
  const navigate = useNavigate();
  const [showMore, setShowMore] = useState(false);
  const guestMode = isGuestMode();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navItems = [
    { path: '/', icon: 'home', label: 'Home' },
    { path: '/workers', icon: 'workers', label: 'Workers' },
    { path: '/attendance', icon: 'attendance', label: 'Attendance' },
    { path: '/reports', icon: 'reports', label: 'Reports' },
  ];

  const moreItems = [
    { path: '/settings', icon: 'settings', label: 'Settings', show: true },
    { path: '/trash', icon: 'trash', label: 'Trash', show: !guestMode },
    { action: 'backup', icon: 'backup', label: 'Backup', show: !guestMode },
    { action: 'restore', icon: 'restore', label: 'Restore', show: !guestMode },
  ];

  const getIcon = (icon, className = 'w-5.5 h-5.5') => {
    const icons = {
      home: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />,
      workers: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />,
      attendance: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />,
      reports: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />,
      settings: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />,
      trash: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />,
      backup: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />,
      restore: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />,
      more: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />,
    };
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        {icons[icon]}
      </svg>
    );
  };

  return (
    <>
      {/* Floating Bottom Nav Container for Mobile Only */}
      <div className="sm:hidden fixed bottom-4 left-4 right-4 z-40">
        <div className="glass shadow-premium rounded-2xl p-2 flex items-center justify-around border border-slate-200/50 dark:border-slate-800/30">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-300 min-w-[62px] active:scale-90 ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-600/10 border border-blue-500/10'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`
              }
            >
              {getIcon(item.icon)}
              <span className="text-[10px] font-bold tracking-wide">{item.label}</span>
            </NavLink>
          ))}
          
          <button
            onClick={() => setShowMore(!showMore)}
            className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-300 min-w-[62px] active:scale-90 ${
              showMore
                ? 'text-blue-600 dark:text-blue-400 bg-blue-600/10 border border-blue-500/10'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {getIcon('more')}
            <span className="text-[10px] font-bold tracking-wide">More</span>
          </button>
        </div>

        {/* More Menu Backdrop */}
        {showMore && (
          <div
            className="fixed inset-0 -z-10 bg-slate-950/40 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setShowMore(false)}
          />
        )}

        {/* More Menu Slide-up Drawer */}
        <div className={`absolute bottom-[76px] left-0 right-0 glass shadow-premium rounded-2xl p-4 border border-slate-200/50 dark:border-slate-800/30 transition-all duration-300 origin-bottom ${
          showMore ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-95 pointer-events-none'
        }`}>
          <div className="w-12 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4" />
          <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center mb-2">
            More Options
          </h3>
          <div className="grid grid-cols-4 gap-2 mb-2">
            {moreItems.map((item, index) => {
              if (item.show === false) return null;
              if (item.action) {
                return (
                  <button
                    key={index}
                    onClick={() => {
                      setShowMore(false);
                      if (item.action === 'backup') {
                        import('../utils/storage').then(({ backupData }) => backupData());
                      } else if (item.action === 'restore') {
                        import('../utils/storage').then(({ restoreData }) => restoreData().then(() => window.location.reload()));
                      }
                    }}
                    className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-blue-500/5 hover:text-blue-600 dark:hover:text-blue-400 transition-all active:scale-95 border border-transparent hover:border-slate-200/40 dark:hover:border-slate-800/40"
                  >
                    <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-700 dark:text-slate-300">
                      {getIcon(item.icon, 'w-5 h-5')}
                    </div>
                    <span className="text-[10px] font-bold text-center leading-tight">{item.label}</span>
                  </button>
                );
              }
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setShowMore(false)}
                  className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-blue-500/5 hover:text-blue-600 dark:hover:text-blue-400 transition-all active:scale-95 border border-transparent hover:border-slate-200/40 dark:hover:border-slate-800/40"
                >
                  <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-700 dark:text-slate-300">
                    {getIcon(item.icon, 'w-5 h-5')}
                  </div>
                  <span className="text-[10px] font-bold text-center leading-tight">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
          {!guestMode && (
            <div className="border-t border-slate-100 dark:border-slate-800/50 mt-3 pt-3">
              <button
                onClick={() => {
                  setShowMore(false);
                  handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-red-600 dark:text-red-400 bg-red-500/5 hover:bg-red-500/10 transition-all font-semibold text-sm active:scale-95"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Spacer for fixed bottom nav on mobile */}
      <div className="sm:hidden h-24" />
    </>
  );
};

export default BottomNav;