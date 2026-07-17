import { useState, useEffect } from 'react';
import { getWorkers } from '../utils/storage';
import { isGuestMode } from '../utils/auth';

const Attendance = () => {
  const guestMode = isGuestMode();
  const workers = getWorkers();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});

  // Load attendance from localStorage for the selected date
  useEffect(() => {
    const key = `salary_manager_attendance_${selectedDate}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Normalized to ensure backward compatibility with old string format
      const normalized = {};
      Object.keys(parsed).forEach((workerId) => {
        const val = parsed[workerId];
        if (typeof val === 'string') {
          normalized[workerId] = { status: val, time: val === 'Absent' ? '' : '09:00' };
        } else {
          normalized[workerId] = val;
        }
      });
      setAttendance(normalized);
    } else {
      // Default all workers to 'Present' checking in at '09:00'
      const defaultAttendance = {};
      workers.forEach((worker) => {
        defaultAttendance[worker.id] = { status: 'Present', time: '09:00' };
      });
      setAttendance(defaultAttendance);
    }
  }, [selectedDate]);

  const getStatus = (workerId) => {
    return attendance[workerId]?.status || 'Present';
  };

  const getTime = (workerId) => {
    return attendance[workerId]?.time || '09:00';
  };

  const handleStatusChange = (workerId, status) => {
    if (guestMode) return;
    const currentTime = getTime(workerId);
    const updated = {
      ...attendance,
      [workerId]: {
        status,
        time: status === 'Absent' ? '' : (currentTime || '09:00')
      }
    };
    setAttendance(updated);
    const key = `salary_manager_attendance_${selectedDate}`;
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const handleTimeChange = (workerId, time) => {
    if (guestMode) return;
    const currentStatus = getStatus(workerId);
    const updated = {
      ...attendance,
      [workerId]: {
        status: currentStatus,
        time
      }
    };
    setAttendance(updated);
    const key = `salary_manager_attendance_${selectedDate}`;
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const presentCount = workers.filter((w) => getStatus(w.id) === 'Present').length;
  const halfDayCount = workers.filter((w) => getStatus(w.id) === 'Half Day').length;
  const absentCount = workers.filter((w) => getStatus(w.id) === 'Absent').length;
  const presentPercentage = workers.length > 0
    ? Math.round(((presentCount + halfDayCount * 0.5) / workers.length) * 100)
    : 0;

  const statusOptions = [
    { value: 'Present', label: 'Present', activeColor: 'bg-emerald-600 text-white shadow-emerald-500/20 shadow-md' },
    { value: 'Half Day', label: 'Half Day', activeColor: 'bg-amber-500 text-white shadow-amber-500/20 shadow-md' },
    { value: 'Absent', label: 'Absent', activeColor: 'bg-rose-600 text-white shadow-rose-500/20 shadow-md' }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 sm:pb-12 animate-fade-in-up space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/30 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Attendance Logs</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Mark daily employee attendance roll calls and log check-in timings.
          </p>
        </div>
        
        {/* Date Selector Widget */}
        <div className="relative w-full md:w-56 glass shadow-premium rounded-xl border border-slate-200/50 dark:border-slate-800/30 overflow-hidden flex items-center pr-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-4 py-2.5 bg-transparent outline-none dark:text-white text-sm font-semibold select-none cursor-pointer"
          />
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900/40 p-4 rounded-2xl shadow-premium border border-slate-200/50 dark:border-slate-800/20 text-center">
          <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-500">{presentCount}</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1">Present</p>
        </div>
        <div className="bg-white dark:bg-slate-900/40 p-4 rounded-2xl shadow-premium border border-slate-200/50 dark:border-slate-800/20 text-center">
          <p className="text-3xl font-extrabold text-amber-500">{halfDayCount}</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1">Half Day</p>
        </div>
        <div className="bg-white dark:bg-slate-900/40 p-4 rounded-2xl shadow-premium border border-slate-200/50 dark:border-slate-800/20 text-center">
          <p className="text-3xl font-extrabold text-rose-500">{absentCount}</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1">Absent</p>
        </div>
      </div>

      {/* Attendance Progress bar */}
      <div className="bg-white dark:bg-slate-900/40 p-5 rounded-2xl shadow-premium border border-slate-200/50 dark:border-slate-800/20 space-y-2">
        <div className="flex justify-between items-baseline">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Total Productive attendance</span>
          <span className="text-sm font-extrabold text-slate-800 dark:text-white">{presentPercentage}%</span>
        </div>
        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
            style={{ width: `${presentPercentage}%` }}
          />
        </div>
      </div>

      {/* Workers Attendance List */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Daily Roll Call List</h2>
        
        {workers.length === 0 ? (
          <div className="bg-white dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-12 text-center text-slate-500 flex flex-col items-center">
            <svg className="w-12 h-12 text-slate-350 dark:text-slate-650 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="font-bold text-slate-800 dark:text-slate-250">No employees registered</p>
            <p className="text-xs text-slate-400 mt-1">Please register worker profiles first before logging daily attendance.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {workers.map((worker, index) => {
              const currentStatus = getStatus(worker.id);
              const currentTime = getTime(worker.id);
              const delayClass = `animate-delay-${(index % 4) * 75}`;
              
              return (
                <div
                  key={worker.id}
                  className={`bg-white dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/20 shadow-premium p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in-up ${delayClass}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold text-sm">
                      {worker.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-white leading-tight">{worker.name}</h3>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">{worker.mobile}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                    {/* Time Log Input (only shown when worker is present/half day) */}
                    {currentStatus !== 'Absent' && (
                      <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-950/65 px-3 py-2 rounded-xl border border-slate-200/10 text-xs font-bold w-full sm:w-auto">
                        <svg className="w-4 h-4 text-slate-450 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider select-none">In Time:</span>
                        <input
                          type="time"
                          value={currentTime}
                          disabled={guestMode}
                          onChange={(e) => handleTimeChange(worker.id, e.target.value)}
                          className="bg-transparent outline-none text-slate-700 dark:text-slate-200 font-extrabold cursor-pointer w-16"
                        />
                      </div>
                    )}

                    {/* Attendance Toggle Options */}
                    <div className="flex items-center bg-slate-100 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-200/10 flex-1 md:flex-initial">
                      {statusOptions.map((opt) => {
                        const isActive = currentStatus === opt.value;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => handleStatusChange(worker.id, opt.value)}
                            className={`flex-1 md:flex-initial text-center px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer select-none whitespace-nowrap border border-transparent ${
                              isActive
                                ? opt.activeColor
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                          >
                            {opt.value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;