import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, User, Mail, Lock, Phone, BookOpen, Hash, ArrowRight } from 'lucide-react';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    usn: '',
    department: 'Computer Science and Engineering',
    semester: 3,
    section: 'A',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register({
        ...formData,
        semester: parseInt(formData.semester, 10),
        usn: formData.usn.toUpperCase()
      });
      navigate('/student');
    } catch (err) {
      setError(err.message || 'Student registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-lg glass-panel rounded-3xl p-8 border border-slate-700/80 shadow-2xl">
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#6957F5] to-[#17B890] p-[2px] mb-3">
            <div className="w-full h-full bg-[#090F20] rounded-[14px] flex items-center justify-center">
              <Calendar className="w-6 h-6 text-[#6957F5]" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Student Registration</h2>
          <p className="text-xs text-slate-400 mt-1">Enroll your student USN for campus event registration & passes</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Rahul Kumar"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
                />
              </div>
            </div>

            {/* USN */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Student USN</label>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  name="usn"
                  value={formData.usn}
                  onChange={handleChange}
                  placeholder="1BY23CS099"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5] uppercase"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">College Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@campusevents.edu"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  required
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
                />
              </div>
            </div>
          </div>

          {/* Department */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
            <div className="relative">
              <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs focus:outline-none focus:border-[#6957F5]"
              >
                <option value="Computer Science and Engineering">Computer Science and Engineering</option>
                <option value="Information Science and Engineering">Information Science and Engineering</option>
                <option value="Artificial Intelligence & Data Science">Artificial Intelligence & Data Science</option>
                <option value="Electronics and Communication">Electronics and Communication</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
              </select>
            </div>
          </div>

          {/* Semester & Section */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Semester (1 - 8)</label>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs focus:outline-none focus:border-[#6957F5]"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Section</label>
              <select
                name="section"
                value={formData.section}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs focus:outline-none focus:border-[#6957F5]"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Create Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white font-bold text-xs tracking-wider uppercase shadow-xl shadow-[#6957F5]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-4"
          >
            {loading ? <span>Enrolling Student...</span> : <><span>Complete Registration</span><ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#8B7DFC] hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
