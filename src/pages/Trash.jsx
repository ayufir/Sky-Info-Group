import { useState } from 'react';
import { getTrash, restoreFromTrash, permanentlyDeleteFromTrash, clearTrash } from '../utils/storage';
import { isGuestMode } from '../utils/auth';

const Trash = () => {
  const guestMode = isGuestMode();
  const [trash, setTrash] = useState(() => getTrash());
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const loadTrash = () => setTrash(getTrash());

  const handleRestore = (trashId) => {
    if (guestMode) return;
    restoreFromTrash(trashId);
    loadTrash();
  };

  const handlePermanentDelete = (trashId) => {
    if (guestMode) return;
    if (window.confirm('This item will be permanently deleted and purged from database. Proceed?')) {
      permanentlyDeleteFromTrash(trashId);
      loadTrash();
    }
  };

  const handleClearTrash = () => {
    if (guestMode) return;
    clearTrash();
    loadTrash();
    setShowClearConfirm(false);
  };

  const getIcon = (type) => {
    if (type === 'worker') {
      return (
        <svg className="w-5.5 h-5.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    }
    return (
      <svg className="w-5.5 h-5.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const workersInTrash = trash.filter((t) => t.itemType === 'worker');
  const salariesInTrash = trash.filter((t) => t.itemType === 'salary');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 sm:pb-12 animate-fade-in-up space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/30 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Recycle Bin</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Restore deleted accounts & records, or purge items permanently.
          </p>
        </div>
        
        {trash.length > 0 && !guestMode && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="w-full sm:w-auto px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-455 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>Empty Recycle Bin</span>
          </button>
        )}
      </div>

      {/* Empty State */}
      {trash.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-12 text-center text-slate-500 flex flex-col items-center">
          <svg className="w-16 h-16 text-slate-300 dark:text-slate-750 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          <p className="font-bold text-slate-800 dark:text-slate-250">Recycle Bin is empty</p>
          <p className="text-xs text-slate-400 mt-1">Items that are removed will stay in the bin until they are purged.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Workers Section */}
          {workersInTrash.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">
                Deleted Employees ({workersInTrash.length})
              </h2>
              <div className="space-y-3">
                {workersInTrash.map((item, idx) => {
                  const delayClass = `animate-delay-${(idx % 4) * 75}`;
                  return (
                    <div
                      key={item.id}
                      className={`bg-white dark:bg-slate-900/40 border border-rose-500/10 dark:border-rose-500/5 shadow-premium p-4.5 rounded-2xl flex items-center justify-between gap-4 animate-fade-in-up ${delayClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
                          {getIcon('worker')}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-800 dark:text-white leading-tight">{item.name}</h3>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Deleted {formatDate(item.trashedAt)}</p>
                        </div>
                      </div>
                      
                      {!guestMode && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleRestore(item.id)}
                            className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-450 rounded-xl text-xs font-bold transition-all cursor-pointer"
                          >
                            Restore
                          </button>
                          <button
                            onClick={() => handlePermanentDelete(item.id)}
                            className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 rounded-xl transition-all cursor-pointer flex items-center justify-center"
                            title="Purge permanently"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Salaries Section */}
          {salariesInTrash.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">
                Deleted Salary Payouts ({salariesInTrash.length})
              </h2>
              <div className="space-y-3">
                {salariesInTrash.map((item, idx) => {
                  const delayClass = `animate-delay-${(idx % 4) * 75}`;
                  return (
                    <div
                      key={item.id}
                      className={`bg-white dark:bg-slate-900/40 border border-amber-500/10 dark:border-amber-500/5 shadow-premium p-4.5 rounded-2xl flex items-center justify-between gap-4 animate-fade-in-up ${delayClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                          {getIcon('salary')}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-800 dark:text-white leading-tight">₹{Number(item.totalSalary).toLocaleString('en-IN')}</h3>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Deleted {formatDate(item.trashedAt)}</p>
                        </div>
                      </div>
                      
                      {!guestMode && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleRestore(item.id)}
                            className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-450 rounded-xl text-xs font-bold transition-all cursor-pointer"
                          >
                            Restore
                          </button>
                          <button
                            onClick={() => handlePermanentDelete(item.id)}
                            className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 rounded-xl transition-all cursor-pointer flex items-center justify-center"
                            title="Purge permanently"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      )}

      {/* Clear All Confirmation Dialog Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-scale-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl shadow-xl p-6 w-full max-w-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="bg-rose-500/10 p-2.5 rounded-xl text-rose-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-850 dark:text-white">Purge Recycle Bin?</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-normal">
              All {trash.length} items in the bin will be permanently erased. This action is irreversible.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-350 bg-slate-105 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleClearTrash}
                className="flex-1 py-2.5 text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Erase All
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Trash;