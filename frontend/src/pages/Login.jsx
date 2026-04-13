import { useState } from 'react';
import { LogIn, Lock, Mail, ArrowRight } from 'lucide-react';
import api from '../api/axios';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('admin@bapas.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/login', { email, password });
      onLogin(data.token);
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal. Periksa kembali email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 relative overflow-hidden">
      {/* Official background decorative elements */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-primary-900 -skew-y-6 -translate-y-24 shadow-2xl"></div>
      <div className="absolute top-0 right-0 w-1/3 h-full bg-accent-500 opacity-5 -skew-x-12 translate-x-24"></div>

      <div className="w-full max-w-md bg-white border border-slate-200 p-10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] z-10 relative">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-primary-800 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary-900/40 mx-auto mb-6 border-b-4 border-accent-500 transform -rotate-6">
            <LogIn className="text-white w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 mb-1 uppercase tracking-tighter">SIM-C</h1>
          <p className="text-xs font-bold text-primary-700 uppercase tracking-[0.2em] mb-4">Bapas Kelas I Pekanbaru</p>
          <div className="w-12 h-1 bg-accent-500 mx-auto rounded-full"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-rose-600 rounded-full animate-pulse"></span>
              {error}
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">ID Pengguna / Email</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-4 focus:ring-primary-600/10 focus:border-primary-600 transition-all font-medium placeholder:text-slate-400"
                placeholder="admin@bapas.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Kata Sandi</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-4 focus:ring-primary-600/10 focus:border-primary-600 transition-all font-medium placeholder:text-slate-400"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-800 hover:bg-primary-900 disabled:bg-slate-400 text-white font-black py-4 rounded-2xl shadow-xl shadow-primary-900/20 transition-all active:scale-[0.98] disabled:cursor-not-allowed flex items-center justify-center gap-3 text-sm uppercase tracking-widest"
          >
            {loading ? 'Memverifikasi...' : (
              <>
                Masuk ke Panel
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-500 italic">
          &copy; 2026 Balai Pemasyarakatan Pekanbaru
        </p>
      </div>
    </div>
  );
}
