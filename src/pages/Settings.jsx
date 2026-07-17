import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout, isGuestMode } from '../utils/auth';
import { backupData, restoreData } from '../utils/storage';

const Settings = () => {
  const navigate = useNavigate();
  const guestMode = isGuestMode();
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('salary_manager_theme') === 'dark';
  });
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [backupSuccess, setBackupSuccess] = useState(false);
  const [restoreSuccess, setRestoreSuccess] = useState(false);

  const toggleDarkMode = () => {
    const nextVal = !darkMode;
    setDarkMode(nextVal);
    localStorage.setItem('salary_manager_theme', nextVal ? 'dark' : 'light');
    window.dispatchEvent(new Event('theme-changed'));
  };

  const handleBackup = () => {
    if (guestMode) return;
    try {
      backupData();
      setBackupSuccess(true);
      setTimeout(() => setBackupSuccess(false), 3000);
    } catch (error) {
      console.error('Backup failed:', error);
    }
  };

  const handleRestore = async () => {
    if (guestMode) return;
    try {
      await restoreData();
      setRestoreSuccess(true);
      setTimeout(() => {
        setRestoreSuccess(false);
        window.location.reload();
      }, 1500);
    } catch (error) {
      console.error('Restore failed:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const settingsGroups = [
    {
      title: 'Data Management',
      items: [
        {
          icon: 'backup',
          label: 'Backup Database',
          description: 'Download all employee profiles & logs as JSON.',
          action: handleBackup,
          show: !guestMode,
          color: 'blue',
          iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
        },
        {
          icon: 'restore',
          label: 'Restore Database',
          description: 'Import database backup logs from JSON file.',
          action: handleRestore,
          show: !guestMode,
          color: 'green',
          iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        },
      ],
    },
    {
      title: 'Appearance',
      items: [
        {
          icon: 'theme',
          label: 'Default Corporate Mode',
          description: 'Optimized clean light mode is locked.',
          action: () => {},
          show: true,
          color: 'purple',
          iconBg: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
          hasToggle: false,
        },
      ],
    },
    {
      title: 'Account Control',
      items: [
        {
          icon: 'logout',
          label: 'Sign Out',
          description: 'Securely terminate session on this device.',
          action: () => setShowLogoutConfirm(true),
          show: true,
          color: 'red',
          iconBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-450',
        },
      ],
    },
  ];

  const getIcon = (icon, className = 'w-5.5 h-5.5') => {
    const icons = {
      backup: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />,
      restore: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />,
      theme: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />,
      logout: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />,
      warning: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />,
    };
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        {icons[icon]}
      </svg>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 sm:pb-12 animate-fade-in-up space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/30 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure data storage, theme appearance, and sessions.
          </p>
        </div>
      </div>

      {/* Backup and Restore Alert Overlays */}
      {backupSuccess && (
        <div className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 px-4 py-3 rounded-2xl flex items-center gap-2 text-sm font-semibold animate-scale-in">
          <svg className="w-5 h-5 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          <span>Backup JSON export generated & downloaded successfully!</span>
        </div>
      )}
      {restoreSuccess && (
        <div className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 px-4 py-3 rounded-2xl flex items-center gap-2 text-sm font-semibold animate-scale-in">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          <span>Database state restored. Reloading application...</span>
        </div>
      )}

      {/* Settings Options Groups */}
      <div className="space-y-6">
        {settingsGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="space-y-2">
            <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">
              {group.title}
            </h2>
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/35 shadow-premium rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/40">
              {group.items.map((item, itemIndex) => {
                if (item.show === false) return null;
                return (
                  <div
                    key={itemIndex}
                    onClick={item.action}
                    className="w-full flex items-center gap-4 p-4 hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors cursor-pointer select-none"
                  >
                    <div className={`${item.iconBg} p-2.5 rounded-xl flex items-center justify-center`}>
                      {getIcon(item.icon)}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-bold text-slate-800 dark:text-white text-sm sm:text-base leading-tight">
                        {item.label}
                      </p>
                      <p className="text-xs text-slate-550 dark:text-slate-400 mt-1 leading-normal">
                        {item.description}
                      </p>
                    </div>
                    
                    {item.hasToggle ? (
                      <div className={`relative w-11 h-6 rounded-full transition-colors duration-250 cursor-pointer ${
                        item.value ? 'bg-blue-600 dark:bg-blue-500' : 'bg-slate-350 dark:bg-slate-800'
                      }`}>
                        <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-250 ${
                          item.value ? 'translate-x-5' : 'translate-x-0'
                        }`} />
                      </div>
                    ) : (
                      <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* App Metadata Card (Metallic Styling) */}
      <div className="bg-gradient-to-tr from-slate-800 to-slate-900 dark:from-slate-900 dark:to-slate-950/80 border border-slate-700/35 rounded-3xl p-6 text-white shadow-premium">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-2xl text-white">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="font-extrabold text-base">Salary Manager Pro</h3>
            <p className="text-xs text-slate-400 font-semibold uppercase mt-0.5 tracking-wider">
              Sky Info Group Edition
            </p>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-slate-700/40 flex justify-between items-center text-xs text-slate-400">
          <span>Client-side local application</span>
          <span className="font-bold">v1.0.0</span>
        </div>
      </div>

      {/* Logout Confirmation Dialog Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-scale-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl shadow-xl p-6 w-full max-w-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="bg-rose-500/10 p-2.5 rounded-xl text-rose-600 flex items-center justify-center">
                {getIcon('warning', 'w-6 h-6')}
              </div>
              <h2 className="text-xl font-bold text-slate-850 dark:text-white">Confirm Sign Out?</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Are you sure you want to end your active workspace session?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-350 bg-slate-105 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-2.5 text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Settings;