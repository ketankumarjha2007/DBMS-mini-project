import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PlusCircle, QrCode, Calendar, Users, Award, CheckCircle } from 'lucide-react';
import api from '../../api/axios';
import { formatDate } from '../../utils/dateUtils';

const DISPLAY = "font-['Bricolage_Grotesque',ui-sans-serif,system-ui,sans-serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';

const statusStyle = (status = '') => {
  const s = status.toLowerCase();
  if (s === 'registration_open') return { dot: 'bg-emerald-400', text: 'text-emerald-300' };
  if (s === 'completed') return { dot: 'bg-zinc-500', text: 'text-zinc-400' };
  if (s === 'cancelled' || s === 'rejected') return { dot: 'bg-rose-400', text: 'text-rose-300' };
  if (s.includes('pending')) return { dot: 'bg-amber-300', text: 'text-amber-200' };
  return { dot: 'bg-[#8a8eff]', text: 'text-zinc-300' };
};

const humanize = (status = '') => {
  const t = status.replace(/_/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const CoordinatorDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCoordinatorData();
  }, []);

  const fetchCoordinatorData = async () => {
    try {
      const res = await api.get('/analytics/coordinator');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const kpi = data?.kpi || {};
  const events = data?.eventsBreakdown || [];
  const clubNames = (data?.clubs || []).map((c) => c.club_name).join(', ');
  const firstName = user?.full_name?.trim().split(' ')[0];

  const show = (v) => (loading ? '–' : v ?? 0);

  const stats = [
    { label: 'Club events', value: show(kpi.total_events), note: loading ? '' : `${kpi.upcoming_events || 0} upcoming`, icon: Calendar },
    { label: 'Registrations', value: show(kpi.total_registrations), note: 'Enrolled participants', icon: Users },
    { label: 'Attended', value: show(kpi.total_present), note: 'Checked in at the gate', icon: CheckCircle },
    { label: 'Certificates', value: show(kpi.total_certificates), note: 'Issued so far', icon: Award },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="rounded-3xl bg-[#3338e6] px-6 pb-7 pt-7 text-white shadow-[0_40px_80px_-45px_rgba(51,56,230,0.7)] sm:px-9 sm:pt-9">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h1 className={`${DISPLAY} break-words text-4xl font-extrabold leading-none tracking-tighter sm:text-5xl`}>
              {firstName ? `Hi, ${firstName}` : 'Coordinator hub'}
            </h1>
            {clubNames && (
              <p className="mt-3 text-sm text-white/75">
                You're running events for <span className="font-semibold text-white">{clubNames}</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/coordinator/scan"
              className={`inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/25 ${FOCUS}`}
            >
              <QrCode className="h-4 w-4" />
              <span>Scan passes</span>
            </Link>
            <Link
              to="/coordinator/create-event"
              className={`inline-flex items-center gap-2 rounded-xl bg-[#eceaff] px-4 py-2.5 text-sm font-bold text-[#14152e] transition hover:bg-white ${FOCUS}`}
            >
              <PlusCircle className="h-4 w-4" />
              <span>Host an event</span>
            </Link>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-white/25 pt-6 lg:grid-cols-4 lg:gap-x-0">
          {stats.map(({ label, value, note, icon: Icon }) => (
            <div key={label} className="lg:border-l lg:border-white/20 lg:pl-7 lg:first:border-l-0 lg:first:pl-0">
              <dt className="flex items-center gap-1.5 text-[13px] text-white/75">
                <Icon className="h-3.5 w-3.5" />
                {label}
              </dt>
              <dd className={`${DISPLAY} mt-1 text-4xl font-extrabold leading-none tracking-tight tabular-nums`}>{value}</dd>
              <p className="mt-1.5 min-h-[1.25rem] text-xs text-white/65">{note}</p>
            </div>
          ))}
        </dl>
      </section>

      {/* Events */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-7">
        <div className="mb-5 flex items-baseline justify-between gap-3">
          <h2 className={`${DISPLAY} text-2xl font-bold tracking-tight text-white`}>Your events</h2>
          {!loading && (
            <span className="text-sm text-zinc-400">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-[13px] text-zinc-400">
                <th className="pb-3 pr-4 font-semibold">Event</th>
                <th className="pb-3 pr-4 font-semibold">Status</th>
                <th className="pb-3 pr-4 font-semibold">Seats booked</th>
                <th className="pb-3 pr-4 font-semibold">Attended</th>
                <th className="pb-3 text-right font-semibold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {loading &&
                [0, 1, 2].map((i) => (
                  <tr key={i}>
                    <td colSpan={5} className="py-4">
                      <div className="h-5 animate-pulse rounded-lg bg-zinc-800" />
                    </td>
                  </tr>
                ))}

              {!loading && events.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-14 text-center">
                    <p className="font-semibold text-white">No events yet</p>
                    <p className="mx-auto mt-1 max-w-xs text-sm text-zinc-400">
                      Host your club's first event and it will show up here once you submit it.
                    </p>
                    <Link
                      to="/coordinator/create-event"
                      className={`mt-4 inline-flex rounded-xl bg-[#eceaff] px-4 py-2.5 text-sm font-bold text-[#14152e] transition hover:bg-white ${FOCUS}`}
                    >
                      Host an event
                    </Link>
                  </td>
                </tr>
              )}

              {!loading &&
                events.map((e) => {
                  const cap = Number(e.max_capacity) || 0;
                  const booked = Number(e.registered) || 0;
                  const pct = cap > 0 ? Math.min(100, Math.round((booked / cap) * 100)) : 0;
                  const st = statusStyle(e.status);

                  return (
                    <tr key={e.id} className="transition hover:bg-white/[0.03]">
                      <td className="max-w-[16rem] py-4 pr-4">
                        <p className="truncate font-semibold text-white">{e.title}</p>
                        <p className="mt-0.5 text-[13px] text-zinc-400">{formatDate(e.event_date)}</p>
                      </td>
                      <td className="py-4 pr-4">
                        <span className={`inline-flex items-center gap-2 text-[13px] font-semibold ${st.text}`}>
                          <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                          {humanize(e.status)}
                        </span>
                      </td>
                      <td className="w-44 py-4 pr-4">
                        <p className="text-[13px] tabular-nums text-zinc-300">
                          <span className="font-semibold text-white">{booked}</span> of {cap}
                        </p>
                        <div
                          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-800"
                          role="img"
                          aria-label={`${pct}% of seats booked`}
                        >
                          <div className="h-full rounded-full bg-[#6b70ff]" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="py-4 pr-4 tabular-nums">
                        <span className="font-semibold text-emerald-300">{e.present}</span>
                        <span className="ml-1.5 text-[13px] text-zinc-400">{e.attendance_rate}%</span>
                      </td>
                      <td className="py-4 text-right">
                        <Link
                          to={`/coordinator/events/${e.id}/attendees`}
                          className={`inline-flex rounded-lg border border-zinc-700 px-3 py-1.5 text-[13px] font-semibold text-zinc-200 transition hover:border-[#3338e6] hover:bg-[#3338e6] hover:text-white ${FOCUS}`}
                        >
                          Manage roster
                        </Link>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default CoordinatorDashboard;