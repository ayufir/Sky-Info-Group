import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getWorkers, getSalaries, addWorker, updateWorker, deleteWorker, getTrash, restoreFromTrash, permanentlyDeleteFromTrash, deleteSelectedWorkers, deleteAllWorkers, clearTrash } from '../utils/storage';
import { exportWorkerPDF } from '../utils/pdfExport';
import { isGuestMode } from '../utils/auth';

const Workers = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [workers, setWorkers] = useState(() => getWorkers());
  const [salaries, setSalaries] = useState(() => getSalaries());
  const [trashItems, setTrashItems] = useState(() => getTrash());
  const guestMode = isGuestMode();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);
  const [formData, setFormData] = useState({ name: '', mobile: '', joiningDate: '', status: 'Active' });
  const [error, setError] = useState('');
  const [selectedWorkers, setSelectedWorkers] = useState([]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(null);
  const [showTrash, setShowTrash] = useState(false);
  const [showProfile, setShowProfile] = useState(null);
  const [profileTab, setProfileTab] = useState('salary');

  const loadData = () => {
    setWorkers(getWorkers());
    setSalaries(getSalaries());
    setTrashItems(getTrash());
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
    setFormData({ name: '', mobile: '', joiningDate: '', status: 'Active' });
    setEditingWorker(null);
    setShowForm(false);
    setError('');
  };

  const handleEdit = (worker) => {
    setFormData({
      name: worker.name,
      mobile: worker.mobile,
      joiningDate: worker.joiningDate || '',
      status: worker.status || 'Active',
    });
    setEditingWorker(worker);
    setShowForm(true);
    setError('');
  };

  const handleDelete = (id, name) => {
    setShowConfirmDialog({
      title: 'Delete Worker',
      message: `Are you sure you want to delete "${name}"? This moves the profile to trash and deletes their salaries.`,
      onConfirm: () => {
        deleteWorker(id);
        loadData();
        setShowConfirmDialog(null);
        if (showProfile && showProfile.id === id) {
          setShowProfile(null);
        }
      },
    });
  };

  const handleDeleteSelected = () => {
    if (selectedWorkers.length === 0) return;
    setShowConfirmDialog({
      title: 'Delete Selected Workers',
      message: `Are you sure you want to delete the ${selectedWorkers.length} selected workers? They will move to trash.`,
      onConfirm: () => {
        deleteSelectedWorkers(selectedWorkers);
        setSelectedWorkers([]);
        loadData();
        setShowConfirmDialog(null);
      },
    });
  };

  const handleDeleteAll = () => {
    setShowConfirmDialog({
      title: 'Delete All Workers',
      message: 'Are you sure you want to move ALL workers and salary histories to the Recycle Bin?',
      onConfirm: () => {
        deleteAllWorkers();
        loadData();
        setShowConfirmDialog(null);
        setShowProfile(null);
      },
    });
  };

  const handleRestore = (trashId) => {
    restoreFromTrash(trashId);
    loadData();
  };

  const handlePermanentDelete = (trashId) => {
    setShowConfirmDialog({
      title: 'Permanently Delete',
      message: 'This action is permanent and cannot be undone. Restoring won\'t be possible.',
      onConfirm: () => {
        permanentlyDeleteFromTrash(trashId);
        loadData();
        setShowConfirmDialog(null);
      },
    });
  };

  const handleClearTrash = () => {
    setShowConfirmDialog({
      title: 'Empty Recycle Bin',
      message: 'Are you sure you want to permanently empty the trash? All items will be lost forever.',
      onConfirm: () => {
        clearTrash();
        loadData();
        setShowConfirmDialog(null);
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.mobile.trim()) {
      setError('Name and Mobile Number are required.');
      return;
    }

    if (!/^\d{10}$/.test(formData.mobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (editingWorker) {
      updateWorker(editingWorker.id, formData);
    } else {
      addWorker(formData);
    }

    loadData();
    resetForm();
  };

  const toggleSelect = (id) => {
    setSelectedWorkers(prev =>
      prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedWorkers.length === filteredWorkers.length) {
      setSelectedWorkers([]);
    } else {
      setSelectedWorkers(filteredWorkers.map(w => w.id));
    }
  };

  const handleViewProfile = (worker) => {
    setShowProfile(worker);
    setProfileTab('salary');
  };

  const filteredWorkers = workers.filter((worker) =>
    worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    worker.mobile.includes(searchTerm)
  );

  const getWorkerSalaries = (workerId) => {
    return salaries.filter(s => s.workerId === workerId);
  };

  const getWorkerAttendance = (workerId) => {
    return salaries.filter(s => s.workerId === workerId).map(s => ({
      days: s.workingDays,
      month: s.createdAt ? new Date(s.createdAt).toLocaleString('default', { month: 'short', year: 'numeric' }) : 'N/A',
    }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 sm:pb-12 animate-fade-in-up space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/30 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Worker Directory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage worker profiles, details, and access historical logs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {selectedWorkers.length > 0 && !guestMode && (
            <button
              onClick={handleDeleteSelected}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-semibold active:scale-95 transition-all shadow-md shadow-rose-500/10 cursor-pointer"
            >
              Delete Checked ({selectedWorkers.length})
            </button>
          )}
          {!guestMode && (
            <>
              <button
                onClick={handleDeleteAll}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-rose-600 hover:bg-rose-750 text-white rounded-xl text-sm font-semibold active:scale-95 transition-all shadow-md shadow-red-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>Clear All</span>
              </button>
              
              <button
                onClick={() => { resetForm(); setShowForm(true); }}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold active:scale-95 transition-all shadow-md shadow-blue-500/20 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
                <span>Add Worker</span>
              </button>
            </>
          )}
          <button
            onClick={() => setShowTrash(true)}
            className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-slate-200/20"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>Trash ({trashItems.length})</span>
          </button>
        </div>
      </div>

      {/* Search Input Widget */}
      <div className="relative w-full shadow-premium rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/30 overflow-hidden">
        <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 dark:text-slate-500">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Search by worker name, phone number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-4 py-3.5 bg-transparent outline-none dark:text-white text-sm"
        />
      </div>

      {/* Confirmation Dialog Modal */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-scale-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl shadow-xl p-6 w-full max-w-md space-y-6">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">{showConfirmDialog.title}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{showConfirmDialog.message}</p>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowConfirmDialog(null)}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={showConfirmDialog.onConfirm}
                className="px-6 py-2.5 text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Worker Drawer Sheet */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 flex items-end sm:items-center sm:justify-center p-0 sm:p-4 animate-fade-in-up">
          <div className="bg-white dark:bg-slate-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border-t sm:border border-slate-200/50 dark:border-slate-800/50 shadow-2xl p-6 overflow-hidden max-h-[85vh] sm:max-h-[90vh] flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4 mb-4">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                {editingWorker ? 'Modify Worker Profile' : 'Add Employee'}
              </h2>
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 cursor-pointer">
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
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm dark:text-white"
                  placeholder="Enter employee name"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Mobile Number *</label>
                <input
                  type="tel"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm dark:text-white"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Joining Date</label>
                <input
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm dark:text-white"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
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
                  {editingWorker ? 'Update Details' : 'Register Worker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Worker Profile Detail Drawer Sheet */}
      {showProfile && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 flex items-end sm:items-center sm:justify-center p-0 sm:p-4 animate-fade-in-up">
          <div className="bg-white dark:bg-slate-900 w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl border-t sm:border border-slate-200/50 dark:border-slate-800/50 shadow-2xl p-6 overflow-hidden max-h-[85vh] sm:max-h-[90vh] flex flex-col justify-between">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-500/10 text-blue-600 rounded-2xl flex items-center justify-center font-extrabold text-lg">
                  {showProfile.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white leading-tight">{showProfile.name}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{showProfile.mobile}</p>
                </div>
              </div>
              
              <button
                onClick={() => setShowProfile(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-6">
              
              {/* Employee Quick Info Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/20">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Status</p>
                  <span className={`inline-block px-2.5 py-0.5 mt-1.5 rounded-full text-xs font-bold ${
                    showProfile.status === 'Active' ? 'bg-green-500/10 text-green-600' : 'bg-rose-500/10 text-rose-600'
                  }`}>
                    {showProfile.status || 'Active'}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Joined Date</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">{showProfile.joiningDate || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Records</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">{getWorkerSalaries(showProfile.id).length} months</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Accum. Advance</p>
                  <p className="text-sm font-bold text-amber-500 mt-1">
                    ₹{getWorkerSalaries(showProfile.id).reduce((sum, s) => sum + Number(s.advance), 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {/* PDF Actions */}
              {!guestMode && (
                <button
                  onClick={() => exportWorkerPDF(showProfile, salaries)}
                  className="w-full py-3 bg-gradient-to-tr from-violet-500 to-fuchsia-600 text-white rounded-2xl text-sm font-bold transition-all shadow-md hover:scale-[1.01] active:scale-98 cursor-pointer flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 8h10M7 12h10M7 16h6M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
                  </svg>
                  <span>Export Full PDF Report</span>
                </button>
              )}

              {/* Tabs */}
              <div className="space-y-3">
                <div className="flex gap-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-2 overflow-x-auto">
                  {['salary', 'attendance', 'advance'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setProfileTab(tab)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        profileTab === tab
                          ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-500/10'
                          : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-350 hover:bg-slate-500/5'
                      }`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)} History
                    </button>
                  ))}
                </div>

                {/* Tab Contents */}
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  
                  {profileTab === 'salary' && (
                    <>
                      {getWorkerSalaries(showProfile.id).length === 0 ? (
                        <p className="text-center text-slate-400 dark:text-slate-500 text-xs py-8">No salary disbursements recorded.</p>
                      ) : (
                        getWorkerSalaries(showProfile.id).map((s, i) => (
                          <div key={s.id} className="border border-slate-100 dark:border-slate-800/50 rounded-xl p-3.5 flex justify-between items-center bg-slate-50/20 dark:bg-slate-900/30">
                            <div>
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Record #{i + 1}</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : 'N/A'}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-500">₹{Number(s.finalSalary).toLocaleString('en-IN')}</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Paid: {s.workingDays} Days</p>
                            </div>
                          </div>
                        ))
                      )}
                    </>
                  )}

                  {profileTab === 'attendance' && (
                    <>
                      {getWorkerAttendance(showProfile.id).length === 0 ? (
                        <p className="text-center text-slate-400 dark:text-slate-500 text-xs py-8">No attendance records documented.</p>
                      ) : (
                        getWorkerAttendance(showProfile.id).map((a, i) => (
                          <div key={i} className="border border-slate-100 dark:border-slate-800/50 rounded-xl p-3.5 flex justify-between items-center bg-slate-50/20 dark:bg-slate-900/30">
                            <div>
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Month Slot</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Index #{i + 1}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-extrabold text-blue-600 dark:text-blue-400">{a.days} Days</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{a.month}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </>
                  )}

                  {profileTab === 'advance' && (
                    <>
                      {getWorkerSalaries(showProfile.id).filter(s => Number(s.advance) > 0).length === 0 ? (
                        <p className="text-center text-slate-400 dark:text-slate-500 text-xs py-8">No salary advances recorded.</p>
                      ) : (
                        getWorkerSalaries(showProfile.id).filter(s => Number(s.advance) > 0).map((s, i) => (
                          <div key={s.id} className="border border-slate-100 dark:border-slate-800/50 rounded-xl p-3.5 flex justify-between items-center bg-slate-50/20 dark:bg-slate-900/30">
                            <div>
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Advance Claim</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : 'N/A'}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-extrabold text-amber-500">₹{Number(s.advance).toLocaleString('en-IN')}</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Paid Record #{i + 1}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </>
                  )}

                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Recycle Bin Drawer Overlay */}
      {showTrash && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col justify-between">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <svg className="w-5 h-5 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>Recycle Bin ({trashItems.length} items)</span>
              </h2>
              <div className="flex gap-2">
                {trashItems.length > 0 && (
                  <button
                    onClick={handleClearTrash}
                    className="px-3.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-450 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
                <button onClick={() => setShowTrash(false)} className="text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 cursor-pointer">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-5 overflow-y-auto flex-1">
              {trashItems.length === 0 ? (
                <div className="text-center text-slate-400 py-12 flex flex-col items-center">
                  <svg className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <p className="text-sm font-semibold">Trash is empty.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800/80 text-left text-xs text-slate-400 font-bold uppercase tracking-wider">
                        <th className="pb-3 pr-4">Type</th>
                        <th className="pb-3 px-4">Identifier Name</th>
                        <th className="pb-3 px-4">Deleted At</th>
                        <th className="pb-3 pl-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-slate-700 dark:text-slate-300 text-sm">
                      {trashItems.map(item => (
                        <tr key={`${item.id}-${item.trashedAt}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                          <td className="py-3 pr-4">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              item.itemType === 'worker' ? 'bg-blue-500/10 text-blue-600' : 'bg-emerald-500/10 text-emerald-600'
                            }`}>
                              {item.itemType === 'worker' ? 'Worker' : 'Salary'}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">{item.name || item.workerId || 'N/A'}</td>
                          <td className="py-3 px-4 text-xs text-slate-400">{new Date(item.trashedAt).toLocaleString()}</td>
                          <td className="py-3 pl-4 text-right whitespace-nowrap">
                            <button onClick={() => handleRestore(item.id)} className="text-emerald-500 hover:text-emerald-700 text-xs font-bold mr-4 cursor-pointer">Restore</button>
                            <button onClick={() => handlePermanentDelete(item.id)} className="text-rose-500 hover:text-rose-700 text-xs font-bold cursor-pointer">Purge</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Workers Grid (Responsive Desktop/Mobile Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredWorkers.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-12 text-center text-slate-500 flex flex-col items-center">
            <svg className="w-12 h-12 text-slate-350 dark:text-slate-650 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="font-bold text-slate-800 dark:text-slate-250">No employees registered</p>
            <p className="text-xs text-slate-400 mt-1">Search term may have returned no matches or the database is blank.</p>
          </div>
        ) : (
          filteredWorkers.map((worker, index) => {
            const delayClass = `animate-delay-${(index % 4) * 75}`;
            return (
              <div
                key={worker.id}
                className={`bg-white dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/20 shadow-premium p-5 rounded-2xl flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg transition-all duration-300 animate-fade-in-up ${delayClass}`}
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {!guestMode && (
                        <input
                          type="checkbox"
                          checked={selectedWorkers.includes(worker.id)}
                          onChange={() => toggleSelect(worker.id)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500/20 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 cursor-pointer"
                        />
                      )}
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold text-sm">
                        {worker.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 dark:text-white leading-tight">{worker.name}</h3>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">#{index + 1}</p>
                      </div>
                    </div>
                    
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      worker.status === 'Active'
                        ? 'bg-green-500/10 text-green-600'
                        : 'bg-rose-500/10 text-rose-600'
                    }`}>
                      {worker.status || 'Active'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs mb-5">
                    <div>
                      <p className="text-slate-400 dark:text-slate-500 font-semibold uppercase text-[9px] tracking-wider">Mobile Contact</p>
                      <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5">{worker.mobile}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 dark:text-slate-500 font-semibold uppercase text-[9px] tracking-wider">Joining Date</p>
                      <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5">{worker.joiningDate || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-slate-100 dark:border-slate-800/40 pt-3.5">
                  <button
                    onClick={() => handleViewProfile(worker)}
                    className="flex-1 py-2 bg-slate-50 dark:bg-slate-950/40 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-950 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                  >
                    View Card
                  </button>
                  {!guestMode && (
                    <>
                      <button
                        onClick={() => handleEdit(worker)}
                        className="flex-1 py-2 bg-blue-600/10 text-blue-600 dark:text-blue-400 hover:bg-blue-600/20 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(worker.id, worker.name)}
                        className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 rounded-xl transition-all cursor-pointer flex items-center justify-center"
                        title="Delete worker"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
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

export default Workers;
