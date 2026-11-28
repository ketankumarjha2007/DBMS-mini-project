import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, Lock, Mail, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'coordinator') navigate('/coordinator');
      else navigate('/student');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (roleEmail, rolePass) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    setError('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 border border-slate-700/80 shadow-2xl relative">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#6957F5] to-[#17B890] p-[2px] mb-4">
            <div className="w-full h-full bg-[#090F20] rounded-[14px] flex items-center justify-center">
              <Calendar className="w-6 h-6 text-[#6957F5]" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Sign In to campusEvents</h2>
          <p className="text-xs text-slate-400 mt-1">Select your account role or enter credentials</p>
        </div>

        {/* Quick Demo Autofill Bar */}
        <div className="mb-6 p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center mb-2">
            One-Click Demo Account Autofill
          </p>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => handleQuickFill('admin@campusevents.edu', 'Admin@123')}
              className="py-1.5 px-2 rounded-lg bg-[#6957F5]/15 border border-[#6957F5]/40 text-[#8B7DFC] hover:bg-[#6957F5]/25 transition font-semibold text-[11px]"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('codechef@campusevents.edu', 'Coord@123')}
              className="py-1.5 px-2 rounded-lg bg-[#17B890]/15 border border-[#17B890]/40 text-[#17B890] hover:bg-[#17B890]/25 transition font-semibold text-[11px]"
            >
              Coordinator
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('student1@campusevents.edu', 'Student@123')}
              className="py-1.5 px-2 rounded-lg bg-purple-500/15 border border-purple-500/40 text-purple-300 hover:bg-purple-500/25 transition font-semibold text-[11px]"
            >
              Student
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@campusevents.edu"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5] focus:ring-1 focus:ring-[#6957F5] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5] focus:ring-1 focus:ring-[#6957F5] transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white font-bold text-xs tracking-wider uppercase shadow-xl shadow-[#6957F5]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-6"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          New student?{' '}
          <Link to="/register" className="font-semibold text-[#8B7DFC] hover:underline">
            Create an academic account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
