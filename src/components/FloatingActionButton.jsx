import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isGuestMode } from '../utils/auth';

const FloatingActionButton = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const guestMode = isGuestMode();

  const actions = [
    {
      icon: 'worker',
      label: 'Add Worker',
      onClick: () => {
        setIsOpen(false);
        navigate('/workers?action=add');
      },
      show: !guestMode,
      color: 'from-blue-500 to-indigo-600 shadow-blue-500/20',
      delayClass: 'animate-delay-75',
    },
    {
      icon: 'salary',
      label: 'Add Salary',
      onClick: () => {
        setIsOpen(false);
        navigate('/salaries?action=add');
      },
      show: !guestMode,
      color: 'from-emerald-500 to-teal-600 shadow-emerald-500/20',
      delayClass: 'animate-delay-150',
    },
    {
      icon: 'attendance',
      label: 'Mark Attendance',
      onClick: () => {
        setIsOpen(false);
        navigate('/attendance?action=add');
      },
      show: !guestMode,
      color: 'from-violet-500 to-fuchsia-600 shadow-violet-500/20',
      delayClass: 'animate-delay-225',
    },
    {
      icon: 'pdf',
      label: 'Generate PDF',
      onClick: () => {
        setIsOpen(false);
        navigate('/reports?action=pdf');
      },
      show: true,
      color: 'from-rose-500 to-red-600 shadow-rose-500/20',
      delayClass: 'animate-delay-300',
    },
  ];

  const getIcon = (icon) => {
    const icons = {
      worker: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />,
      salary: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />,
      attendance: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />,
      pdf: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 8h10M7 12h10M7 16h6M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />,
      plus: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />,
      close: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />,
    };
    return <svg className="w-5.5 h-5.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">{icons[icon]}</svg>;
  };

  return (
    <div className="sm:hidden fixed bottom-24 right-4 z-40">
      {/* Backdrop blur overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs transition-all duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Action buttons stack */}
      <div className={`flex flex-col-reverse items-end gap-3 mb-3 transition-all duration-300 ${
        isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}>
        {actions.map((action, index) => {
          if (action.show === false) return null;
          return (
            <button
              key={index}
              onClick={action.onClick}
              className={`flex items-center gap-2.5 active:scale-95 transition-all duration-200 ${
                isOpen ? 'animate-scale-in' : ''
              } ${action.delayClass}`}
            >
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-md border border-slate-200/50 dark:border-slate-800/30">
                {action.label}
              </span>
              <div className={`bg-gradient-to-tr ${action.color} text-white p-3 rounded-2xl shadow-lg flex items-center justify-center`}>
                {getIcon(action.icon)}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main floating triggers */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`${
          isOpen 
            ? 'bg-slate-800 dark:bg-slate-700 shadow-slate-900/10 rotate-45' 
            : 'bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-blue-500/25 shadow-lg'
        } text-white p-4 rounded-2xl shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center`}
      >
        {getIcon(isOpen ? 'close' : 'plus')}
      </button>
    </div>
  );
};

export default FloatingActionButton;