import { useMemo, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getWorkers, getSalaries, addSalary, updateSalary, deleteSalary } from '../utils/storage';
import { exportToExcel } from '../utils/excelExport';
import { exportFullDatabasePDF, exportMonthlyPDF, exportSalarySlipPDF } from '../utils/pdfExport';
import { isGuestMode } from '../utils/auth';

const Salaries = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [workers, setWorkers] = useState(() => getWorkers());
  const [salaries, setSalaries] = useState(() => getSalaries());
  const guestMode = isGuestMode();
  const [showForm, setShowForm] = useState(false);
  const [editingSalary, setEditingSalary] = useState(null);
  const [formData, setFormData] = useState({
    workerId: '',
    workingDays: '',
    totalSalary: '',
    advance: '0',
  });
  const [error, setError] = useState('');
  const calculatedFinal = useMemo(() => {
    const final = Number(formData.totalSalary) - Number(formData.advance);
    return final >= 0 ? final : 0;
  }, [formData.totalSalary, formData.advance]);

  const loadData = () => {
    setWorkers(getWorkers());
    setSalaries(getSalaries());
  };

  // Check URL parameters to auto-trigger Form (e.g. from FAB)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'add') {
      resetForm();
      setShowForm(true);
      // Clear query parameter
      navigate(location.pathname, { replace: true });
    }
  }, [location, navigate]);

  const resetForm = () => {
    setFormData({ workerId: '', workingDays: '', totalSalary: '', advance: '0' });
    setEditingSalary(null);
    setShowForm(false);
    setError('');
  };

  const handleEdit = (salary) => {
    setFormData({
      workerId: salary.workerId,
      workingDays: salary.workingDays,
      totalSalary: salary.totalSalary,
      advance: salary.advance,
    });
    setEditingSalary(salary);
    setShowForm(true);
    setError('');
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this salary record?')) {
      deleteSalary(id);
      loadData();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.workerId || !formData.workingDays || !formData.totalSalary) {
      setError('Please fill in all required fields.');
      return;
    }

    if (Number(formData.workingDays) <= 0 || Number(formData.totalSalary) <= 0) {
      setError('Working days and total salary must be greater than 0.');
      return;
    }

    if (editingSalary) {
      updateSalary(editingSalary.id, formData);
    } else {
      addSalary(formData);
    }

    loadData();
    resetForm();
  };

  const getWorkerName = (workerId) => {
    const worker = workers.find((w) => w.id === workerId);
    return worker ? worker.name : 'Unknown Worker';
  };

  const handleExport = async () => {
    if (salaries.length === 0) {
      alert('No salary records to export.');
      return;
    }
    await exportToExcel(salaries, workers);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 sm:pb-12 animate-fade-in-up space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/30 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Salary Registry</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track payments, advances, and issue monthly payouts.
          </p>
        </div>
        
        {!guestMode && (
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold active:scale-95 transition-all shadow-md shadow-blue-500/20 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              <span>Add Payout</span>
            </button>
            <button
              onClick={handleExport}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold active:scale-95 transition-all shadow-md shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-1.5 border border-transparent"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export Excel</span>
            </button>
            <button
              onClick={() => { salaries.length === 0 ? alert('No salary records to export.') : exportMonthlyPDF(salaries, workers); }}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold active:scale-95 transition-all shadow-md shadow-violet-500/10 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h10M7 16h6M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
              </svg>
              <span>Monthly PDF</span>
            </button>
            <button
              onClick={() => { salaries.length === 0 ? alert('No salary records to export.') : exportFullDatabasePDF(workers, salaries); }}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-sm font-semibold active:scale-95 transition-all shadow-md shadow-slate-900/10 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
              <span>Full DB PDF</span>
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Salary Drawer Sheet */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 flex items-end sm:items-center sm:justify-center p-0 sm:p-4 animate-fade-in-up">
          <div className="bg-white dark:bg-slate-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border-t sm:border border-slate-200/50 dark:border-slate-800/50 shadow-2xl p-6 overflow-hidden max-h-[85vh] sm:max-h-[90vh] flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4 mb-4">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                {editingSalary ? 'Modify Salary Payout' : 'Issue Salary Payout'}
              </h2>
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 cursor-pointer">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto flex-1 pr-1">
              {error && (
                <div className="bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 px-4 py-2.5 rounded-xl text-xs font-semibold">
                  {error}
                </div>
              )}
              
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Select Employee *</label>
                <select
                  value={formData.workerId}
                  onChange={(e) => setFormData({ ...formData, workerId: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm dark:text-white"
                >
                  <option value="">-- Choose Employee --</option>
                  {workers.map((worker) => (
                    <option key={worker.id} value={worker.id}>
                      {worker.name} ({worker.mobile})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Working Days Count *</label>
                <input
                  type="number"
                  value={formData.workingDays}
                  onChange={(e) => setFormData({ ...formData, workingDays: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm dark:text-white"
                  placeholder="e.g. 26"
                  min="1"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Base Monthly Salary *</label>
                <input
                  type="number"
                  value={formData.totalSalary}
                  onChange={(e) => setFormData({ ...formData, totalSalary: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm dark:text-white"
                  placeholder="Enter total gross salary amount"
                  min="0"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Advance Given</label>
                <input
                  type="number"
                  value={formData.advance}
                  onChange={(e) => setFormData({ ...formData, advance: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm dark:text-white"
                  placeholder="Enter advance amount if any"
                  min="0"
                />
              </div>

              {/* Net Payout Summary */}
              <div className="bg-gradient-to-tr from-blue-600/5 to-indigo-600/5 dark:from-blue-600/10 dark:to-indigo-650/10 border border-blue-500/10 dark:border-blue-500/20 p-4 rounded-2xl flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">
                  Net Monthly Payout Summary
                </span>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 leading-none">
                    ₹ {calculatedFinal.toLocaleString('en-IN')}
                  </p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase">
                    Total Salary - Advance
                  </span>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80 mt-6">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-3 bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-sm font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-bold transition-all hover:opacity-95 shadow-md active:scale-98 cursor-pointer"
                >
                  {editingSalary ? 'Save Modifications' : 'Disburse Payout'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Salaries Desktop Table View */}
      <div className="hidden md:block bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/30 shadow-premium rounded-3xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200/50 dark:border-slate-800/30 text-left text-xs text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider bg-slate-50/50 dark:bg-slate-900/50">
              <th className="py-4 px-6 w-12 text-center">#</th>
              <th className="py-4 px-6">Employee</th>
              <th className="py-4 px-6 text-center">Worked Days</th>
              <th className="py-4 px-6 text-right">Base Salary</th>
              <th className="py-4 px-6 text-right">Advance Paid</th>
              <th className="py-4 px-6 text-right">Net Payout</th>
              {!guestMode && <th className="py-4 px-6 text-right w-32">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30 text-slate-700 dark:text-slate-300 text-sm">
            {salaries.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-450 dark:text-slate-500 font-semibold flex-col items-center">
                  <svg className="w-12 h-12 mx-auto mb-2 text-slate-300 dark:text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p>No payout entries located.</p>
                </td>
              </tr>
            ) : (
              salaries.map((salary, index) => (
                <tr key={salary.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/20 transition-colors duration-250">
                  <td className="py-4 px-6 text-center text-slate-400">{index + 1}</td>
                  <td className="py-4 px-6 font-bold text-slate-800 dark:text-slate-200">{getWorkerName(salary.workerId)}</td>
                  <td className="py-4 px-6 text-center font-semibold">{salary.workingDays} days</td>
                  <td className="py-4 px-6 text-right font-medium">₹ {Number(salary.totalSalary).toLocaleString('en-IN')}</td>
                  <td className="py-4 px-6 text-right font-medium text-amber-500">₹ {Number(salary.advance).toLocaleString('en-IN')}</td>
                  <td className="py-4 px-6 text-right font-extrabold text-emerald-600 dark:text-emerald-500">₹ {Number(salary.finalSalary).toLocaleString('en-IN')}</td>
                  <td className="py-4 px-6 text-right whitespace-nowrap">
                    <button
                      onClick={() => {
                        const worker = workers.find(w => w.id === salary.workerId);
                        if (worker) exportSalarySlipPDF(salary, worker);
                      }}
                      className="text-emerald-600 hover:text-emerald-800 font-bold text-xs mr-4 cursor-pointer"
                    >
                      Slip
                    </button>
                    {!guestMode && (
                      <>
                        <button onClick={() => handleEdit(salary)} className="text-blue-500 hover:text-blue-700 font-bold text-xs mr-4 cursor-pointer">Edit</button>
                        <button onClick={() => handleDelete(salary.id)} className="text-rose-500 hover:text-rose-700 text-xs font-bold cursor-pointer">Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Salaries Mobile Card View */}
      <div className="md:hidden space-y-3">
        {salaries.length === 0 ? (
          <div className="bg-white dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-12 text-center text-slate-500 flex flex-col items-center">
            <svg className="w-12 h-12 text-slate-350 dark:text-slate-650 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="font-bold text-slate-800 dark:text-slate-250">No payout entries located</p>
          </div>
        ) : (
          salaries.map((salary, index) => {
            const delayClass = `animate-delay-${(index % 4) * 75}`;
            return (
              <div
                key={salary.id}
                className={`bg-white dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/20 shadow-premium p-5 rounded-2xl flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg transition-all duration-300 animate-fade-in-up ${delayClass}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white leading-tight">
                      {getWorkerName(salary.workerId)}
                    </h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">#{index + 1}</p>
                  </div>
                  <span className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold">
                    {salary.createdAt ? new Date(salary.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs mb-5">
                  <div>
                    <p className="text-slate-400 dark:text-slate-500 font-semibold uppercase text-[9px] tracking-wider">Days count</p>
                    <p className="font-bold text-slate-700 dark:text-slate-350 mt-0.5">{salary.workingDays} days</p>
                  </div>
                  <div>
                    <p className="text-slate-400 dark:text-slate-500 font-semibold uppercase text-[9px] tracking-wider">Base Salary</p>
                    <p className="font-bold text-slate-700 dark:text-slate-350 mt-0.5">₹{Number(salary.totalSalary).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 dark:text-slate-500 font-semibold uppercase text-[9px] tracking-wider">Advance Deduct</p>
                    <p className="font-bold text-amber-500 mt-0.5">₹{Number(salary.advance).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 dark:text-slate-500 font-semibold uppercase text-[9px] tracking-wider">Net payout</p>
                    <p className="font-extrabold text-emerald-600 dark:text-emerald-500 mt-0.5 text-sm">₹{Number(salary.finalSalary).toLocaleString('en-IN')}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-slate-100 dark:border-slate-800/40 pt-3.5">
                  <button
                    onClick={() => {
                      const worker = workers.find(w => w.id === salary.workerId);
                      if (worker) exportSalarySlipPDF(salary, worker);
                    }}
                    className="flex-1 py-2 bg-emerald-600/10 text-emerald-600 dark:text-emerald-450 hover:bg-emerald-600/20 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                  >
                    Pay Slip
                  </button>
                  {!guestMode && (
                    <>
                      <button
                        onClick={() => handleEdit(salary)}
                        className="flex-1 py-2 bg-blue-600/10 text-blue-600 dark:text-blue-400 hover:bg-blue-600/20 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(salary.id)}
                        className="px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Salaries;