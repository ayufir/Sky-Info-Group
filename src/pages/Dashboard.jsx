import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStats, loadSampleData } from '../utils/storage';
import { isGuestMode } from '../utils/auth';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(() => getStats());
  const [showSampleConfirm, setShowSampleConfirm] = useState(false);
  const guestMode = isGuestMode();

  const refreshStats = () => {
    setStats(getStats());
  };

  const handleLoadSampleData = () => {
    loadSampleData();
    refreshStats();
    setShowSampleConfirm(false);
  };

  const cards = [
    {
      title: 'Total Workers',
      value: stats.totalWorkers,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      color: 'blue',
      gradient: 'from-blue-500/10 to-indigo-500/10 dark:from-blue-500/5 dark:to-indigo-500/5',
      iconBg: 'bg-blue-500 text-white shadow-md shadow-blue-500/20',
      onClick: () => navigate('/workers'),
      delayClass: 'animate-delay-75',
    },
    {
      title: 'Total Salary Records',
      value: stats.totalSalaryRecords,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: 'green',
      gradient: 'from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/5 dark:to-teal-500/5',
      iconBg: 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20',
      onClick: () => navigate('/salaries'),
      delayClass: 'animate-delay-150',
    },
    {
      title: 'Total Salary Paid',
      value: `₹ ${stats.totalSalary.toLocaleString('en-IN')}`,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'purple',
      gradient: 'from-violet-500/10 to-fuchsia-500/10 dark:from-violet-500/5 dark:to-fuchsia-500/5',
      iconBg: 'bg-violet-500 text-white shadow-md shadow-violet-500/20',
      onClick: () => navigate('/salaries'),
      delayClass: 'animate-delay-225',
    },
    {
      title: 'Total Advance',
      value: `₹ ${stats.totalAdvance.toLocaleString('en-IN')}`,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
        </svg>
      ),
      color: 'orange',
      gradient: 'from-amber-500/10 to-orange-500/10 dark:from-amber-500/5 dark:to-orange-500/5',
      iconBg: 'bg-amber-500 text-white shadow-md shadow-amber-500/20',
      onClick: () => navigate('/salaries'),
      delayClass: 'animate-delay-300',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 sm:pb-12 space-y-8 animate-fade-in-up">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/30 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time breakdown of employees, salaries, and advances.
          </p>
        </div>
        {stats.totalWorkers === 0 && !guestMode && (
          <button
            onClick={() => setShowSampleConfirm(true)}
            className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white px-6 py-3 rounded-2xl transition-all font-semibold shadow-md active:scale-95 cursor-pointer text-sm"
          >
            Load Demo Data (50 Workers)
          </button>
        )}
      </div>

      {/* Sample Data Confirmation Modal */}
      {showSampleConfirm && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-scale-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl shadow-xl p-6 w-full max-w-md space-y-6">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">Populate Sample Database?</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                This will write 50 dummy worker profiles and salary histories. Note: any existing local database will be overwritten.
              </p>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowSampleConfirm(false)}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLoadSampleData}
                className="px-6 py-2.5 text-sm font-bold bg-amber-500 text-white rounded-xl hover:bg-amber-600 shadow-md active:scale-95 transition-all"
              >
                Load Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid Widget */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, index) => (
          <div
            key={index}
            onClick={card.onClick}
            className={`bg-white dark:bg-slate-900/60 p-5 rounded-2xl shadow-premium border border-slate-200/50 dark:border-slate-800/20 bg-gradient-to-br ${card.gradient} transition-all duration-300 flex flex-col justify-between h-36 ${
              card.onClick ? 'cursor-pointer hover:-translate-y-1 hover:shadow-lg active:scale-[0.98]' : ''
            } animate-fade-in-up ${card.delayClass}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">
                {card.title}
              </span>
              <div className={`${card.iconBg} p-2 rounded-xl flex items-center justify-center`}>
                {card.icon}
              </div>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white leading-none tracking-tight">
                {card.value}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-semibold">
                Click to explore records
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions Panel */}
      {!guestMode && (
        <div className="bg-white dark:bg-slate-900/40 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/25 shadow-premium animate-fade-in-up animate-delay-300">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Quick Actions Hub
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              onClick={() => navigate('/workers?action=add')}
              className="flex items-center justify-center gap-2 bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white p-4 rounded-2xl active:scale-95 transition-all font-bold text-sm shadow-md shadow-blue-500/10 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              <span>Add Worker</span>
            </button>
            
            <button
              onClick={() => navigate('/salaries?action=add')}
              className="flex items-center justify-center gap-2 bg-gradient-to-tr from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white p-4 rounded-2xl active:scale-95 transition-all font-bold text-sm shadow-md shadow-emerald-500/10 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span>Add Salary</span>
            </button>

            <button
              onClick={() => navigate('/reports')}
              className="flex items-center justify-center gap-2 bg-gradient-to-tr from-violet-500 to-fuchsia-600 hover:from-violet-600 hover:to-fuchsia-700 text-white p-4 rounded-2xl active:scale-95 transition-all font-bold text-sm shadow-md shadow-violet-500/10 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export Panel</span>
            </button>

            <button
              onClick={() => navigate('/trash')}
              className="flex items-center justify-center gap-2 bg-gradient-to-tr from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white p-4 rounded-2xl active:scale-95 transition-all font-bold text-sm shadow-md shadow-rose-500/10 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span>Recycle Bin</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
