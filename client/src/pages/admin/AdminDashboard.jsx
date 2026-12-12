import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Building, Calendar, Ticket, Award, CheckCircle,
  AlertCircle, ArrowRight, RefreshCw
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import api from '../../api/axios';

const DISPLAY = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b46a]';

// Warm gold, sage, terracotta and sand palette
const CATEGORY_COLORS = [
  '#d8b46a', '#e6c67f', '#a9c48a', '#e8937c',
  '#f6ecd5', '#b8924a', '#fb923c', '#d6d3d1'
];

const CARD = 'min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-7';

const TOOLTIP_PROPS = {
  contentStyle: { backgroundColor: '#09090b', border: '1px solid #3f3f46', borderRadius: '10px', fontSize: '13px' },
  labelStyle: { color: '#ffffff', fontWeight: 600 },
  itemStyle: { color: '#e4e4e7' }
};

const AXIS_PROPS = {
  stroke: '#3f3f46',
  tick: { fill: '#a1a1aa', fontSize: 12 },
  tickLine: false
};

const formatDate = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};

const SectionHeader = ({ title, subtitle, children }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
    <div>
      <h2 className={`${DISPLAY} text-2xl font-bold tracking-tight text-white`}>{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
    </div>
    {children}
  </div>
);

const EmptyState = ({ message }) => (
  <div className="flex h-full min-h-[10rem] items-center justify-center rounded-xl border border-dashed border-zinc-800 px-4 text-center text-sm text-zinc-400">
    {message}
  </div>
);

const LegendDot = ({ color, label }) => (
  <span className="flex items-center gap-2 text-[13px] text-zinc-300">
    <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: color }} />
    {label}
  </span>
);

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

  const kpi = analytics?.kpi || {};
  const num = (v) => (analytics ? (Number(v) || 0).toLocaleString('en-IN') : '–');
  const pending = Number(kpi.pending_approvals) || 0;

  // SQL counts can arrive as strings, so convert them to numbers for the charts
  const monthlyTrend = (analytics?.monthlyTrend || []).map((m) => ({
    ...m,
    total_registrations: Number(m.total_registrations) || 0
  }));

  const categories = (analytics?.categoryBreakdown || [])
    .map((c, i) => ({
      ...c,
      event_count: Number(c.event_count) || 0,
      color: CATEGORY_COLORS[i % CATEGORY_COLORS.length]
    }))
    .sort((a, b) => b.event_count - a.event_count);
  const categoryTotal = categories.reduce((sum, c) => sum + c.event_count, 0);

  const clubs = (analytics?.clubBreakdown || []).map((c) => ({
    ...c,
    registrations_count: Number(c.registrations_count) || 0,
    attendees_count: Number(c.attendees_count) || 0
  }));
  const tiltClubLabels = clubs.length > 5;

  const recent = analytics?.recentRegistrations || [];

  const stats = [
    { label: 'Students', value: num(kpi.total_students), icon: Users },
    { label: 'Active clubs', value: num(kpi.total_clubs), icon: Building },
    { label: 'Events', value: num(kpi.total_events), icon: Calendar },
    { label: 'Registrations', value: num(kpi.total_registrations), icon: Ticket },
    { label: 'Attendees', value: num(kpi.total_attendees), icon: CheckCircle },
    { label: 'Certificates', value: num(kpi.total_certificates_issued), icon: Award },
  ];

  if (loading) {
    return (
      <div className="animate-pulse space-y-6" role="status" aria-label="Loading dashboard">
        <div className="h-64 rounded-3xl bg-zinc-900" />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="h-80 rounded-2xl bg-zinc-900 xl:col-span-2" />
          <div className="h-80 rounded-2xl bg-zinc-900" />
        </div>
        <div className="h-80 rounded-2xl bg-zinc-900" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="rounded-3xl border border-stone-800 bg-[#1b1917] px-5 pb-7 pt-7 text-stone-100 shadow-[0_32px_70px_-45px_rgba(216,180,106,0.3)] sm:px-9 sm:pt-9">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
          <div className="min-w-0">
            <h1 className={`${DISPLAY} text-3xl font-semibold leading-none tracking-tight sm:text-5xl`}>
              Campus overview
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-400">
              Registrations, attendance and club activity across campus.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={fetchAnalytics}
              className={`inline-flex items-center gap-2 rounded-xl border border-stone-700 bg-stone-900 px-4 py-2.5 text-sm font-semibold text-stone-200 transition hover:border-[#d8b46a] hover:text-[#d8b46a] ${FOCUS}`}
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </button>
            {pending > 0 && (
              <Link
                to="/admin/approvals"
                className={`inline-flex items-center gap-2 rounded-xl bg-[#d8b46a] px-4 py-2.5 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] ${FOCUS}`}
              >
                <AlertCircle className="h-4 w-4" />
                <span>
                  {pending} {pending === 1 ? 'event needs' : 'events need'} approval
                </span>
              </Link>
            )}
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-white/25 pt-6 sm:grid-cols-3 xl:grid-cols-6 xl:gap-x-0">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="xl:border-l xl:border-white/20 xl:pl-6 xl:first:border-l-0 xl:first:pl-0"
            >
              <dt className="flex items-center gap-1.5 text-[13px] text-white/75">
                <Icon className="h-3.5 w-3.5" />
                {label}
              </dt>
              <dd className={`${DISPLAY} mt-1 text-4xl font-extrabold leading-none tracking-tight tabular-nums`}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border-l-4 border-rose-400 bg-rose-400/10 px-4 py-3.5 text-sm text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" />
          <span>{error} Use Refresh to try again.</span>
        </div>
      )}

      {/* Trend + categories */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className={`${CARD} flex flex-col xl:col-span-2`}>
          <SectionHeader title="Registrations by month" subtitle="Confirmed registrations across all clubs" />

          <div className="min-h-[18rem] flex-1 overflow-x-auto">
            {monthlyTrend.length === 0 ? (
              <EmptyState message="No registrations yet. The trend appears once students start booking seats." />
            ) : (
              <div className="h-72 xl:h-full" style={{ minWidth: monthlyTrend.length * 56 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrend} margin={{ top: 10, right: 24, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="month_label" interval={0} {...AXIS_PROPS} />
                    <YAxis width={44} allowDecimals={false} {...AXIS_PROPS} />
                    <Tooltip {...TOOLTIP_PROPS} />
                    <Area
                      type="monotone"
                      dataKey="total_registrations"
                      name="Registrations"
                      stroke="#e6c67f"
                      strokeWidth={2.5}
                      fill="#d8b46a"
                      fillOpacity={0.22}
                      dot={{ r: 3, fill: '#e6c67f', strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </section>

        <section className={CARD}>
          <SectionHeader
            title="Events by category"
            subtitle={categoryTotal > 0 ? `${categoryTotal} ${categoryTotal === 1 ? 'event' : 'events'} in total` : undefined}
          />

          {categoryTotal === 0 ? (
            <EmptyState message="No categorized events yet." />
          ) : (
            <ul className="space-y-4">
              {categories.map((c, i) => {
                const pct = Math.round((c.event_count / categoryTotal) * 100);
                return (
                  <li key={`${c.category_name}-${i}`}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="min-w-0 break-words font-medium text-zinc-200">{c.category_name}</span>
                      <span className="shrink-0 tabular-nums text-zinc-400">
                        <span className="font-semibold text-white">{c.event_count}</span> · {pct}%
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-800"
                      role="img"
                      aria-label={`${c.category_name}: ${pct}% of events`}
                    >
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: c.color }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Club comparison */}
      <section className={CARD}>
        <SectionHeader title="Club participation" subtitle="Registrations compared with students who actually attended">
          <div className="flex flex-wrap gap-4">
            <LegendDot color="#d8b46a" label="Registrations" />
            <LegendDot color="#a9c48a" label="Attended" />
          </div>
        </SectionHeader>

        {clubs.length === 0 ? (
          <EmptyState message="No club activity recorded yet." />
        ) : (
          <div className="overflow-x-auto">
            <div className="h-80" style={{ minWidth: clubs.length * 64 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={clubs} margin={{ top: 10, right: 10, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis
                    dataKey="club_code"
                    interval={0}
                    angle={tiltClubLabels ? -35 : 0}
                    textAnchor={tiltClubLabels ? 'end' : 'middle'}
                    height={tiltClubLabels ? 70 : 30}
                    {...AXIS_PROPS}
                  />
                  <YAxis width={44} allowDecimals={false} {...AXIS_PROPS} />
                  <Tooltip {...TOOLTIP_PROPS} cursor={{ fill: '#27272a', opacity: 0.5 }} />
                  <Bar dataKey="registrations_count" fill="#d8b46a" radius={[4, 4, 0, 0]} maxBarSize={36} name="Registrations" />
                  <Bar dataKey="attendees_count" fill="#a9c48a" radius={[4, 4, 0, 0]} maxBarSize={36} name="Attended" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>

      {/* Recent registrations */}
      <section className={CARD}>
        <SectionHeader title="Latest registrations" subtitle="The most recent student sign-ups">
          <Link
            to="/admin/students"
            className={`inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-300 transition hover:text-white ${FOCUS}`}
          >
            <span>Student directory</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </SectionHeader>

        {recent.length === 0 ? (
          <EmptyState message="No student registrations yet." />
        ) : (
          <>
            {/* Phones and tablets: stacked rows, nothing cut off */}
            <ul className="divide-y divide-zinc-800 lg:hidden">
              {recent.map((r) => (
                <li key={r.id} className="space-y-1 break-words py-3.5 text-sm first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="font-semibold text-white">{r.student_name}</span>
                    <span className="text-[13px] tabular-nums text-zinc-400">{r.usn}</span>
                  </div>
                  <p className="text-zinc-200">{r.event_title}</p>
                  <div className="flex flex-wrap justify-between gap-x-3 gap-y-0.5 text-[13px] text-zinc-400">
                    <span>{r.club_name}</span>
                    <span>{formatDate(r.registered_at)}</span>
                  </div>
                </li>
              ))}
            </ul>

            {/* Desktop: full table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-[13px] text-zinc-400">
                    {['Student', 'Event', 'Club', 'Registered'].map((h) => (
                      <th key={h} className="pb-3 pr-4 font-semibold last:pr-0">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {recent.map((r) => (
                    <tr key={r.id} className="align-top transition hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-white">{r.student_name}</p>
                        <p className="mt-0.5 text-[13px] tabular-nums text-zinc-400">{r.usn}</p>
                      </td>
                      <td className="break-words py-3.5 pr-4 text-zinc-200">{r.event_title}</td>
                      <td className="py-3.5 pr-4 text-zinc-300">{r.club_name}</td>
                      <td className="whitespace-nowrap py-3.5 text-[13px] text-zinc-400">{formatDate(r.registered_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default AdminDashboard;