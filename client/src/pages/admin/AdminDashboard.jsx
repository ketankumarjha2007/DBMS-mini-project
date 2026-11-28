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

const COLORS = ['#ffffff', '#a1a1aa', '#10b981', '#f59e0b', '#6366f1', '#ec4899'];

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
      <div className="bg-zinc-900 rounded-2xl p-6 sm:p-8 border border-zinc-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 text-[11px] font-semibold uppercase tracking-wider mb-2 border border-zinc-700">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Administrative Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Campus Executive Dashboard</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Global metrics, event approval queue, clubs roster and participation analytics
          </p>
        </div>

        {kpi.pending_approvals > 0 && (
          <Link
            to="/admin/approvals"
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold shadow flex items-center gap-2 self-start sm:self-auto transition"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{kpi.pending_approvals} Events Awaiting Approval</span>
          </Link>
        )}
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard title="Students" value={kpi.total_students} icon={Users} />
        <StatCard title="Active Clubs" value={kpi.total_clubs} icon={Building} />
        <StatCard title="Total Events" value={kpi.total_events} icon={Calendar} />
        <StatCard title="Registrations" value={kpi.total_registrations} icon={Ticket} />
        <StatCard title="Attendees" value={kpi.total_attendees} icon={CheckCircle} />
        <StatCard title="Certificates" value={kpi.total_certificates_issued} icon={Award} />
      </div>

      {/* Interactive Charts Section (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Monthly Registrations Trend */}
        <div className="lg:col-span-2 bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-zinc-400" />
              <span>Registration Volume Trend</span>
            </h3>
            <span className="text-[11px] text-zinc-400">Monthly confirmed registrations</span>
          </div>

          <div className="h-64 w-full">
            {(analytics?.monthlyTrend || []).length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-zinc-500">
                No registration trends available yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.monthlyTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ffffff" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#ffffff" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="month_label" stroke="#71717a" fontSize={11} tickLine={false} />
                  <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: '#ffffff' }}
                  />
                  <Area type="monotone" dataKey="total_registrations" stroke="#ffffff" strokeWidth={2} fillOpacity={1} fill="url(#regGradient)" name="Registrations" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Category Breakdown Donut */}
        <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-zinc-400" />
            <span>Event Categories</span>
          </h3>

          <div className="h-64 w-full flex items-center justify-center">
            {(analytics?.categoryBreakdown || []).length === 0 ? (
              <div className="text-xs text-zinc-500">No events categorized yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics?.categoryBreakdown || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="event_count"
                    nameKey="category_name"
                  >
                    {analytics?.categoryBreakdown?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Chart 3: Club Performance Comparison Bar Chart */}
      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-zinc-400" />
            <span>Club-Wise Participation Metrics</span>
          </h3>
          <span className="text-[11px] text-zinc-400">Total registrations vs verified attendance</span>
        </div>

        <div className="h-64 w-full">
          {(analytics?.clubBreakdown || []).length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-zinc-500">
              No club activity recorded yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.clubBreakdown || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="club_code" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="registrations_count" fill="#ffffff" radius={[4, 4, 0, 0]} name="Registrations" />
                <Bar dataKey="attendees_count" fill="#10b981" radius={[4, 4, 0, 0]} name="Attendees (Present)" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent System Registrations Feed */}
      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Live System Registration Feed</h3>
          <Link to="/admin/students" className="text-xs text-zinc-300 hover:text-white flex items-center gap-1 font-medium">
            <span>Student Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-semibold">Student Name</th>
                <th className="pb-3 font-semibold">USN</th>
                <th className="pb-3 font-semibold">Event</th>
                <th className="pb-3 font-semibold">Host Club</th>
                <th className="pb-3 font-semibold">Registered At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {(analytics?.recentRegistrations || []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-500 text-xs">
                    No student registrations recorded yet.
                  </td>
                </tr>
              ) : (
                analytics.recentRegistrations.map((r) => (
                  <tr key={r.id} className="hover:bg-zinc-800/30 transition">
                    <td className="py-2.5 font-medium text-white">{r.student_name}</td>
                    <td className="py-2.5 font-mono text-zinc-400">{r.usn}</td>
                    <td className="py-2.5 text-zinc-300 max-w-[200px] truncate">{r.event_title}</td>
                    <td className="py-2.5 text-zinc-400">{r.club_name}</td>
                    <td className="py-2.5 text-zinc-500 text-[11px]">{new Date(r.registered_at).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
