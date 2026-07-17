import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, loginAsGuest, isLoggedIn, isGuestMode } from '../utils/auth';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const loggedIn = useMemo(() => isLoggedIn(), []);
  const guest = useMemo(() => isGuestMode(), []);

  useEffect(() => {
    if (loggedIn || guest) navigate('/');
  }, [loggedIn, guest, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const ok = await login({ username, password });
    if (!ok) {
      setError('Invalid username or password');
      return;
    }

    navigate('/');
  };

  const handleGuestLogin = () => {
    loginAsGuest();
    navigate('/');
  };

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4 py-12 overflow-hidden transition-colors duration-300">
      
      {/* Decorative Gradient Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-blue-500/20 to-indigo-500/0 blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-gradient-to-tr from-purple-500/10 to-pink-500/0 blur-3xl animate-pulse-slow" />

      <div className="w-full max-w-md animate-fade-in-up z-10">
        
        {/* Logo/Branding Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="p-4 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-3xl shadow-xl shadow-blue-500/20 text-white mb-3">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Salary Manager Pro
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-1">
            Sky Info Group Edition
          </p>
        </div>

        {/* Card */}
        <div className="glass shadow-premium rounded-3xl p-6 sm:p-8 bg-white/75 dark:bg-slate-900/75 border border-white/20 dark:border-slate-800/30">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Admin Authentication</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Enter credentials or continue in guest demonstration mode.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5 ml-1">
                Admin Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
                <input
                  type="text"
                  required
                  placeholder="e.g. admin"
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5 ml-1">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 px-4 py-2.5 rounded-2xl text-xs font-semibold animate-scale-in">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 rounded-2xl font-bold text-sm shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all hover:scale-[1.01] cursor-pointer"
            >
              Sign In
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-50 dark:bg-slate-900 px-3 text-slate-400 dark:text-slate-500 font-bold tracking-wider">
                Or
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGuestLogin}
            className="w-full bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 py-3 rounded-2xl font-bold text-sm active:scale-[0.98] transition-all hover:scale-[1.01] cursor-pointer border border-slate-200/10"
          >
            Continue as Guest Demo
          </button>
        </div>

        <p className="text-[10px] text-slate-400 dark:text-slate-600 mt-4 text-center font-medium">
          All data is saved locally inside your browser cache (localStorage).
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;

