import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Building, Calendar, Ticket, Award, CheckCircle, 
  ShieldCheck, AlertCircle, TrendingUp, BarChart2, PieChart as PieIcon, ArrowRight 
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';

const COLORS = ['#6957F5', '#17B890', '#F59E0B', '#EC4899', '#3B82F6', '#8B5CF6'];

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/analytics/admin');
      if (res.data.success) {
        setAnalytics(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const kpi = analytics?.kpi || {
    total_students: 0,
    total_clubs: 0,
    total_events: 0,
    total_registrations: 0,
    total_attendees: 0,
    total_certificates_issued: 0,
    pending_approvals: 0
  };

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-xl bg-gradient-to-r from-[#111A30] to-[#151F35] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6957F5]/20 text-[#8B7DFC] text-[11px] font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#17B890]" />
            <span>Campus Executive Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Dean & Admin Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">
            Global metrics, event moderation queue, campus club participation and relational analytics
          </p>
        </div>

        {kpi.pending_approvals > 0 && (
          <Link
            to="/admin/approvals"
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-lg shadow-amber-500/20 flex items-center gap-2 self-start sm:self-auto transition animate-bounce"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{kpi.pending_approvals} Events Awaiting Approval</span>
          </Link>
        )}
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard title="Students" value={kpi.total_students} icon={Users} color="primary" />
        <StatCard title="Active Clubs" value={kpi.total_clubs} icon={Building} color="accent" />
        <StatCard title="Total Events" value={kpi.total_events} icon={Calendar} color="blue" />
        <StatCard title="Registrations" value={kpi.total_registrations} icon={Ticket} color="amber" />
        <StatCard title="Attendees" value={kpi.total_attendees} icon={CheckCircle} color="accent" />
        <StatCard title="Certificates" value={kpi.total_certificates_issued} icon={Award} color="rose" />
      </div>

      {/* Interactive Charts Section (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Monthly Registrations Trend */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#6957F5]" />
              <span>Registration Volume Growth</span>
            </h3>
            <span className="text-[11px] text-slate-400">Monthly confirmed seats</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.monthlyTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6957F5" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#6957F5" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="month_label" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#8B7DFC' }}
                />
                <Area type="monotone" dataKey="total_registrations" stroke="#6957F5" strokeWidth={3} fillOpacity={1} fill="url(#regGradient)" name="Registrations" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Category Breakdown Donut */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-[#17B890]" />
            <span>Event Categories</span>
          </h3>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.categoryBreakdown || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="event_count"
                  nameKey="category_name"
                >
                  {analytics?.categoryBreakdown?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Chart 3: Club Performance Comparison Bar Chart */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-[#8B7DFC]" />
            <span>Club-Wise Participation Comparison</span>
          </h3>
          <span className="text-[11px] text-slate-400">Total registrations vs verified attendees</span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics?.clubBreakdown || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="club_code" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="registrations_count" fill="#6957F5" radius={[6, 6, 0, 0]} name="Registrations" />
              <Bar dataKey="attendees_count" fill="#17B890" radius={[6, 6, 0, 0]} name="Attendees (Present)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent System Registrations Feed */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Live System Registration Feed</h3>
          <Link to="/admin/students" className="text-xs text-[#8B7DFC] hover:underline flex items-center gap-1">
            <span>View Full Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-semibold">Student Name</th>
                <th className="pb-3 font-semibold">USN</th>
                <th className="pb-3 font-semibold">Event</th>
                <th className="pb-3 font-semibold">Host Club</th>
                <th className="pb-3 font-semibold">Registered At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {analytics?.recentRegistrations?.map(r => (
                <tr key={r.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-2.5 font-medium text-white">{r.student_name}</td>
                  <td className="py-2.5 font-mono text-slate-300">{r.usn}</td>
                  <td className="py-2.5 text-slate-300 max-w-[200px] truncate">{r.event_title}</td>
                  <td className="py-2.5 text-slate-400">{r.club_name}</td>
                  <td className="py-2.5 text-slate-400 text-[11px]">{new Date(r.registered_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
