import { useState } from 'react';
import { getWorkers, getSalaries } from '../utils/storage';
import { exportToExcel } from '../utils/excelExport';
import { exportFullDatabasePDF, exportMonthlyPDF } from '../utils/pdfExport';
import { isGuestMode } from '../utils/auth';

const Reports = () => {
  const guestMode = isGuestMode();
  const [selectedReport, setSelectedReport] = useState('salary');
  const [exporting, setExporting] = useState(false);

  const workers = getWorkers();
  const salaries = getSalaries();

  const stats = {
    totalWorkers: workers.length,
    totalSalaries: salaries.length,
    totalSalaryAmount: salaries.reduce((sum, s) => sum + Number(s.totalSalary), 0),
    totalAdvance: salaries.reduce((sum, s) => sum + Number(s.advance), 0),
    totalFinalSalary: salaries.reduce((sum, s) => sum + Number(s.finalSalary), 0),
    activeWorkers: workers.filter((w) => w.status === 'Active').length,
    pendingPayments: salaries.filter((s) => s.acStatus === 'Pending').length,
  };

  const reportTypes = [
    {
      id: 'salary',
      title: 'Salary Records',
      description: 'Export all salary reports & payout transactions to PDF/Excel.',
      icon: 'salary',
      color: 'blue',
      gradient: 'from-blue-500/10 to-indigo-500/10 dark:from-blue-500/5 dark:to-indigo-500/5',
      iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/10',
      activeBorder: 'border-blue-500 dark:border-blue-450',
    },
    {
      id: 'attendance',
      title: 'Attendance Overview',
      description: 'Export employee monthly presence & productivity stats.',
      icon: 'attendance',
      color: 'green',
      gradient: 'from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/5 dark:to-teal-500/5',
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10',
      activeBorder: 'border-emerald-500 dark:border-emerald-450',
    },
    {
      id: 'worker',
      title: 'Worker Master List',
      description: 'Export worker directories, contacts, and metadata.',
      icon: 'worker',
      color: 'purple',
      gradient: 'from-violet-500/10 to-fuchsia-500/10 dark:from-violet-500/5 dark:to-fuchsia-500/5',
      iconBg: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/10',
      activeBorder: 'border-violet-500 dark:border-violet-450',
    },
    {
      id: 'summary',
      title: 'Complete DB Backup',
      description: 'Generate full database backup exports in PDF/Excel formats.',
      icon: 'summary',
      color: 'red',
      gradient: 'from-rose-500/10 to-red-500/10 dark:from-rose-500/5 dark:to-red-500/5',
      iconBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-450 border border-rose-500/10',
      activeBorder: 'border-rose-500 dark:border-rose-450',
    },
  ];

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      if (selectedReport === 'salary' || selectedReport === 'attendance') {
        exportMonthlyPDF(salaries, workers);
      } else {
        exportFullDatabasePDF(workers, salaries);
      }
    } finally {
      setExporting(false);
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      if (salaries.length > 0) {
        await exportToExcel(salaries, workers);
      } else {
        alert('No salary records to export.');
      }
    } finally {
      setExporting(false);
    }
  };

  const getIcon = (icon, className = 'w-6 h-6') => {
    const icons = {
      salary: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
      attendance: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />,
      worker: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />,
      summary: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />,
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
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Reports Center</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Build custom data sheets, summaries, and print payroll details.
          </p>
        </div>
      </div>

      {/* Grid Quick Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900/40 p-5 rounded-2xl shadow-premium border border-slate-200/50 dark:border-slate-800/20">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">Total Employees</p>
          <p className="text-2xl font-extrabold text-slate-800 dark:text-white mt-3 leading-none">{stats.totalWorkers}</p>
        </div>
        <div className="bg-white dark:bg-slate-900/40 p-5 rounded-2xl shadow-premium border border-slate-200/50 dark:border-slate-800/20">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">Active Profiles</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-3 leading-none">{stats.activeWorkers}</p>
        </div>
        <div className="bg-white dark:bg-slate-900/40 p-5 rounded-2xl shadow-premium border border-slate-200/50 dark:border-slate-800/20">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">Gross Payouts</p>
          <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-3 leading-none">₹{stats.totalSalaryAmount.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white dark:bg-slate-900/40 p-5 rounded-2xl shadow-premium border border-slate-200/50 dark:border-slate-800/20">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">Pending Count</p>
          <p className="text-2xl font-extrabold text-amber-500 mt-3 leading-none">{stats.pendingPayments}</p>
        </div>
      </div>

      {/* Interactive Report Choice Selection Cards */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Choose Report Layout</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reportTypes.map((report) => {
            const isSelected = selectedReport === report.id;
            return (
              <div
                key={report.id}
                onClick={() => setSelectedReport(report.id)}
                className={`bg-white dark:bg-slate-900/40 p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer flex items-start gap-4 hover:-translate-y-0.5 hover:shadow-md ${
                  isSelected
                    ? `${report.activeBorder} shadow-premium bg-gradient-to-br ${report.gradient}`
                    : 'border-transparent hover:border-slate-200 dark:hover:border-slate-800/60 shadow-premium'
                }`}
              >
                <div className={`${report.iconBg} p-3 rounded-xl flex items-center justify-center`}>
                  {getIcon(report.icon)}
                </div>
                <div className="flex-1 space-y-1">
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm sm:text-base leading-tight">
                    {report.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                    {report.description}
                  </p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-600 dark:border-blue-500 dark:bg-blue-500'
                    : 'border-slate-300 dark:border-slate-700'
                }`}>
                  {isSelected && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Export Actions Panel */}
      {!guestMode && (
        <div className="bg-white dark:bg-slate-900/40 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/25 shadow-premium space-y-4">
          <h3 className="font-bold text-slate-850 dark:text-white text-sm">Download Layout Sheet</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              className="flex items-center justify-center gap-2 bg-gradient-to-tr from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white py-3 px-6 rounded-xl font-bold text-sm active:scale-98 transition-all disabled:opacity-50 cursor-pointer shadow-md shadow-rose-500/10"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 8h10M7 12h10M7 16h6M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
              </svg>
              <span>Export PDF Book</span>
            </button>
            
            <button
              onClick={handleExportExcel}
              disabled={exporting}
              className="flex items-center justify-center gap-2 bg-gradient-to-tr from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-3 px-6 rounded-xl font-bold text-sm active:scale-98 transition-all disabled:opacity-50 cursor-pointer shadow-md shadow-emerald-500/10"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export Excel Sheet</span>
            </button>
          </div>
        </div>
      )}

      {/* Database Quick Summary Gradient Card */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl shadow-lg shadow-blue-500/15 p-6 text-white space-y-6">
        <div>
          <h3 className="font-bold text-lg">Financial Summary</h3>
          <p className="text-xs text-blue-100 mt-1">Accumulated global totals derived from current ledger entries.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <div>
            <p className="text-blue-100 text-[10px] uppercase font-bold tracking-wider">Salary Payouts Count</p>
            <p className="text-2xl font-extrabold mt-1">{stats.totalSalaries}</p>
          </div>
          <div>
            <p className="text-blue-100 text-[10px] uppercase font-bold tracking-wider">Accumulated Advances</p>
            <p className="text-2xl font-extrabold mt-1">₹{stats.totalAdvance.toLocaleString('en-IN')}</p>
          </div>
          <div className="col-span-2 md:col-span-1">
            <p className="text-blue-100 text-[10px] uppercase font-bold tracking-wider">Net Salary Distributed</p>
            <p className="text-3xl font-extrabold mt-1">₹{stats.totalFinalSalary.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Reports;