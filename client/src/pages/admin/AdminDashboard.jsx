import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Building, Calendar, Ticket, Award, CheckCircle,
  ShieldCheck, AlertCircle, TrendingUp, BarChart2, PieChart as PieIcon, ArrowRight, RefreshCw
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';

const CATEGORY_COLORS = [
  '#6366f1', // Indigo - Technical & Coding
  '#ec4899', // Pink - Cultural & Arts
  '#10b981', // Emerald - Sports & Fitness
  '#f59e0b', // Amber - Management & Entrepreneurship
  '#8b5cf6', // Violet - Workshops & Seminars
  '#06b6d4', // Cyan - Social & Community
  '#3b82f6', // Blue
  '#f43f5e'  // Rose
];

const CARD = 'min-w-0 bg-zinc-900 rounded-2xl p-4 sm:p-6 border border-zinc-800 shadow-sm space-y-4';

const TOOLTIP_PROPS = {
  contentStyle: { backgroundColor: '#09090b', border: '1px solid #3f3f46', borderRadius: '8px', fontSize: '12px' },
  labelStyle: { color: '#ffffff', fontWeight: 600 },
  itemStyle: { color: '#e4e4e7' }
};

const AXIS_PROPS = {
  stroke: '#52525b',
  tick: { fill: '#a1a1aa', fontSize: 11 },
  tickLine: false
};

const formatDate = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};

const SectionHeader = ({ icon: Icon, title, subtitle, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div>
      <h3 className="text-sm font-bold text-white flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-zinc-400 shrink-0" />}
        <span>{title}</span>
      </h3>
      {subtitle && <p className="text-[11px] text-zinc-400 mt-1">{subtitle}</p>}
    </div>
    {children}
  </div>
);

const EmptyState = ({ message }) => (
  <div className="h-full min-h-[10rem] flex items-center justify-center text-center text-xs text-zinc-400 border border-dashed border-zinc-800 rounded-xl px-4">
    {message}
  </div>
);

const LegendDot = ({ color, label }) => (
  <span className="flex items-center gap-1.5 text-[11px] text-zinc-300">
    <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: color }} />
    {label}
  </span>
);

const CustomCategoryTooltip = ({ active, payload, total }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    const count = data.value;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return (
      <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-700 shadow-2xl text-xs max-w-[220px]">
        <div className="flex items-start gap-1.5 font-semibold text-white mb-1">
          <span className="w-2 h-2 mt-1 rounded-full shrink-0" style={{ backgroundColor: data.payload.fill }} />
          <span className="break-words">{data.name}</span>
        </div>
        <div className="text-zinc-400 flex items-center justify-between gap-4">
          <span>Events:</span>
          <span className="font-bold text-white">{count} ({pct}%)</span>
        </div>
      </div>
    );
  }
  return null;
};

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/analytics/admin');
      if (res.data.success) {
        setAnalytics(res.data);
      } else {
        setError('Could not load dashboard data.');
      }
    } catch (e) {
      console.error(e);
      setError('Could not load dashboard data.');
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

  // SQL counts can arrive as strings, so convert them to numbers for the charts
  const monthlyTrend = (analytics?.monthlyTrend || []).map((m) => ({
    ...m,
    total_registrations: Number(m.total_registrations) || 0
  }));

  const categories = (analytics?.categoryBreakdown || []).map((c, i) => ({
    ...c,
    event_count: Number(c.event_count) || 0,
    fill: CATEGORY_COLORS[i % CATEGORY_COLORS.length]
  }));
  const categoryTotal = categories.reduce((sum, c) => sum + c.event_count, 0);

  const clubs = (analytics?.clubBreakdown || []).map((c) => ({
    ...c,
    registrations_count: Number(c.registrations_count) || 0,
    attendees_count: Number(c.attendees_count) || 0
  }));
  const tiltClubLabels = clubs.length > 5;

  const recent = analytics?.recentRegistrations || [];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" role="status" aria-label="Loading dashboard">
        <div className="h-32 rounded-2xl bg-zinc-900 border border-zinc-800" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-zinc-900 border border-zinc-800" />
          ))}
        </div>
        <div className="h-80 rounded-2xl bg-zinc-900 border border-zinc-800" />
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header Banner */}
      <div className="bg-zinc-900 rounded-2xl p-5 sm:p-8 border border-zinc-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 text-zinc-200 text-[11px] font-semibold uppercase tracking-wider mb-2 border border-zinc-700">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Administrative Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Campus Executive Dashboard</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Global metrics, event approval queue, clubs roster and participation analytics
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchAnalytics}
            className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs font-semibold flex items-center gap-2 transition"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          {Number(kpi.pending_approvals) > 0 && (
            <Link
              to="/admin/approvals"
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold shadow flex items-center gap-2 transition"
            >
              <AlertCircle className="w-4 h-4" />
              <span>{kpi.pending_approvals} Events Awaiting Approval</span>
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-rose-950/40 border border-rose-900 text-rose-200 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error} Use Refresh to try again.</span>
        </div>
      )}

      {/* KPI Cards: 6 across only on very wide screens, so labels have room */}
      <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-6 gap-3">
        <StatCard title="Students" value={kpi.total_students} icon={Users} />
        <StatCard title="Active Clubs" value={kpi.total_clubs} icon={Building} />
        <StatCard title="Total Events" value={kpi.total_events} icon={Calendar} />
        <StatCard title="Registrations" value={kpi.total_registrations} icon={Ticket} />
        <StatCard title="Attendees" value={kpi.total_attendees} icon={CheckCircle} />
        <StatCard title="Certificates" value={kpi.total_certificates_issued} icon={Award} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Chart 1: Monthly Registrations Trend */}
        <div className={`xl:col-span-2 ${CARD} flex flex-col`}>
          <SectionHeader icon={TrendingUp} title="Registration Volume Trend" subtitle="Monthly confirmed registrations" />

          <div className="flex-1 min-h-[18rem] overflow-x-auto">
            {monthlyTrend.length === 0 ? (
              <EmptyState message="No registration trends available yet" />
            ) : (
              <div className="h-72 xl:h-full" style={{ minWidth: monthlyTrend.length * 56 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrend} margin={{ top: 10, right: 24, left: 0, bottom: 4 }}>
                    <defs>
                      <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ffffff" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="month_label" interval={0} {...AXIS_PROPS} />
                    <YAxis width={44} allowDecimals={false} {...AXIS_PROPS} />
                    <Tooltip {...TOOLTIP_PROPS} />
                    <Area
                      type="monotone" dataKey="total_registrations" name="Registrations"
                      stroke="#ffffff" strokeWidth={2} fill="url(#regGradient)"
                      dot={{ r: 3, fill: '#ffffff' }} activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Category Breakdown Donut with full legend */}
        <div className={CARD}>
          <SectionHeader icon={PieIcon} title="Event Categories" subtitle="Share of events by category" />

          {categoryTotal === 0 ? (
            <EmptyState message="No events categorized yet" />
          ) : (
            <>
              <div className="relative h-52 w-full">
                {/* Centre total sits behind the chart so the tooltip stays on top */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold text-white">{categoryTotal}</span>
                  <span className="text-[10px] uppercase tracking-wider text-zinc-400">Events</span>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categories} cx="50%" cy="50%"
                      innerRadius={62} outerRadius={90}
                      paddingAngle={categories.filter((c) => c.event_count > 0).length > 1 ? 3 : 0}
                      dataKey="event_count" nameKey="category_name" stroke="none"
                    >
                      {categories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomCategoryTooltip total={categoryTotal} />} wrapperStyle={{ zIndex: 50 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="space-y-2">
                {categories.map((c, i) => (
                  <li key={`${c.category_name}-${i}`} className="flex items-start gap-2 text-xs">
                    <span className="w-2.5 h-2.5 mt-[3px] rounded-full shrink-0" style={{ backgroundColor: c.fill }} />
                    <span className="flex-1 min-w-0 break-words text-zinc-300">{c.category_name}</span>
                    <span className="shrink-0 font-semibold text-white tabular-nums">{c.event_count}</span>
                    <span className="shrink-0 w-10 text-right text-zinc-400 tabular-nums">
                      {Math.round((c.event_count / categoryTotal) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      {/* Chart 3: Club Performance Comparison */}
      <div className={CARD}>
        <SectionHeader icon={BarChart2} title="Club-Wise Participation Metrics" subtitle="Total registrations vs verified attendance">
          <div className="flex flex-wrap gap-4">
            <LegendDot color="#ffffff" label="Registrations" />
            <LegendDot color="#10b981" label="Attendees (Present)" />
          </div>
        </SectionHeader>

        {clubs.length === 0 ? (
          <EmptyState message="No club activity recorded yet" />
        ) : (
          <div className="overflow-x-auto">
            <div className="h-80" style={{ minWidth: clubs.length * 64 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={clubs} margin={{ top: 10, right: 10, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis
                    dataKey="club_code" interval={0}
                    angle={tiltClubLabels ? -35 : 0}
                    textAnchor={tiltClubLabels ? 'end' : 'middle'}
                    height={tiltClubLabels ? 70 : 30}
                    {...AXIS_PROPS}
                  />
                  <YAxis width={44} allowDecimals={false} {...AXIS_PROPS} />
                  <Tooltip {...TOOLTIP_PROPS} cursor={{ fill: '#27272a', opacity: 0.5 }} />
                  <Bar dataKey="registrations_count" fill="#ffffff" radius={[4, 4, 0, 0]} maxBarSize={36} name="Registrations" />
                  <Bar dataKey="attendees_count" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={36} name="Attendees (Present)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Recent System Registrations Feed */}
      <div className={CARD}>
        <SectionHeader title="Live System Registration Feed" subtitle="Most recent student sign-ups">
          <Link to="/admin/students" className="text-xs text-zinc-300 hover:text-white flex items-center gap-1 font-medium">
            <span>Student Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </SectionHeader>

        {recent.length === 0 ? (
          <EmptyState message="No student registrations recorded yet." />
        ) : (
          <>
            {/* Phones and tablets: stacked cards, nothing cut off */}
            <ul className="lg:hidden space-y-3">
              {recent.map((r) => (
                <li key={r.id} className="p-3 rounded-xl bg-zinc-950/50 border border-zinc-800 text-xs space-y-1.5 break-words">
                  <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                    <span className="font-semibold text-white">{r.student_name}</span>
                    <span className="font-mono text-zinc-400">{r.usn}</span>
                  </div>
                  <p className="text-zinc-200">{r.event_title}</p>
                  <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-[11px] text-zinc-400">
                    <span>{r.club_name}</span>
                    <span>{formatDate(r.registered_at)}</span>
                  </div>
                </li>
              ))}
            </ul>

            {/* Desktop: full table with wrapping text */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400 uppercase text-[10px] tracking-wider">
                    {['Student Name', 'USN', 'Event', 'Host Club', 'Registered At'].map((h) => (
                      <th key={h} className="pb-3 pr-4 last:pr-0 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {recent.map((r) => (
                    <tr key={r.id} className="align-top hover:bg-zinc-800/30 transition">
                      <td className="py-3 pr-4 font-medium text-white">{r.student_name}</td>
                      <td className="py-3 pr-4 font-mono text-zinc-400 whitespace-nowrap">{r.usn}</td>
                      <td className="py-3 pr-4 text-zinc-200 break-words">{r.event_title}</td>
                      <td className="py-3 pr-4 text-zinc-300">{r.club_name}</td>
                      <td className="py-3 text-zinc-400 text-[11px]">{formatDate(r.registered_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

    </div>
  );
};

export default AdminDashboard;