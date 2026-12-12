import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  PlusCircle, QrCode, Calendar, Users, Award, CheckCircle,
  Pencil, Ban, Trash2, AlertCircle, CheckCircle2, X
} from 'lucide-react';
import api from '../../api/axios';
import { formatDate } from '../../utils/dateUtils';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b46a]';

const statusStyle = (status = '') => {
  const s = status.toLowerCase();
  if (s === 'registration_open') return { dot: 'bg-emerald-400', text: 'text-emerald-300' };
  if (s === 'completed') return { dot: 'bg-stone-500', text: 'text-stone-400' };
  if (s === 'cancelled' || s === 'rejected') return { dot: 'bg-rose-400', text: 'text-rose-300' };
  if (s.includes('pending')) return { dot: 'bg-[#d8b46a]', text: 'text-[#e6c67f]' };
  return { dot: 'bg-[#d8b46a]', text: 'text-stone-300' };
};

const humanize = (status = '') => {
  const t = status.replace(/_/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const ConfirmDialog = ({ title, body, confirmLabel, danger, loading, onConfirm, onClose }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-2xl border border-stone-800 bg-[#1b1917] p-6 shadow-2xl"
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 className={`${SERIF} text-xl font-semibold text-stone-50`}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-800 hover:text-stone-100 ${FOCUS}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="text-sm leading-relaxed text-stone-300">{body}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className={`rounded-xl border border-stone-700 px-4 py-2 text-sm font-semibold text-stone-300 transition hover:bg-stone-800 ${FOCUS}`}
          >
            Keep event
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition disabled:opacity-50 ${
              danger
                ? 'bg-rose-500 text-white hover:bg-rose-400'
                : 'bg-[#d8b46a] text-[#1c1608] hover:bg-[#e6c67f]'
            } ${FOCUS}`}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

const CoordinatorDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ text: '', type: '' });
  const [modal, setModal] = useState(null); // { type: 'cancel' | 'delete', event }
  const [actionLoading, setActionLoading] = useState(false);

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

  const handleConfirmAction = async () => {
    if (!modal) return;
    setActionLoading(true);
    setFeedback({ text: '', type: '' });
    try {
      if (modal.type === 'cancel') {
        const res = await api.patch(`/events/${modal.event.id}/cancel`);
        setFeedback({ text: res.data.message || 'Event cancelled.', type: 'success' });
      } else if (modal.type === 'delete') {
        const res = await api.delete(`/events/${modal.event.id}`);
        setFeedback({ text: res.data.message || 'Event deleted.', type: 'success' });
      }
      setModal(null);
      fetchCoordinatorData();
    } catch (err) {
      setFeedback({
        text: err.response?.data?.message || 'Action failed.',
        type: 'error'
      });
      setModal(null);
    } finally {
      setActionLoading(false);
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
      <section className="rounded-3xl border border-stone-800 bg-[#1b1917] px-5 pb-7 pt-7 text-stone-100 shadow-[0_32px_70px_-45px_rgba(216,180,106,0.3)] sm:px-9 sm:pt-9">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h1 className={`${SERIF} break-words text-3xl font-semibold leading-none tracking-tight sm:text-5xl`}>
              {firstName ? `Hi, ${firstName}` : 'Coordinator hub'}
            </h1>
            {clubNames && (
              <p className="mt-3 text-sm text-stone-400">
                You're running events for <span className="font-semibold text-[#e6c67f]">{clubNames}</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/coordinator/scan"
              className={`inline-flex items-center gap-2 rounded-xl border border-stone-700 bg-stone-900 px-4 py-2.5 text-sm font-semibold text-stone-200 transition hover:border-[#d8b46a] hover:text-[#d8b46a] ${FOCUS}`}
            >
              <QrCode className="h-4 w-4" />
              <span>Scan passes</span>
            </Link>
            <Link
              to="/coordinator/create-event"
              className={`inline-flex items-center gap-2 rounded-xl bg-[#d8b46a] px-4 py-2.5 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] ${FOCUS}`}
            >
              <PlusCircle className="h-4 w-4" />
              <span>Host an event</span>
            </Link>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-stone-800 pt-6 lg:grid-cols-4 lg:gap-x-0">
          {stats.map(({ label, value, note, icon: Icon }) => (
            <div key={label} className="lg:border-l lg:border-stone-800 lg:pl-7 lg:first:border-l-0 lg:first:pl-0">
              <dt className="flex items-center gap-1.5 text-[13px] text-stone-400">
                <Icon className="h-3.5 w-3.5 text-[#d8b46a]" />
                {label}
              </dt>
              <dd className={`${SERIF} mt-1 text-3xl font-semibold leading-none tracking-tight tabular-nums text-stone-50 sm:text-4xl`}>
                {value}
              </dd>
              <p className="mt-1.5 min-h-[1.25rem] text-xs text-stone-500">{note}</p>
            </div>
          ))}
        </dl>
      </section>

      {feedback.text && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-xl border-l-4 px-4 py-3.5 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-400 bg-emerald-400/10 text-emerald-300'
              : 'border-rose-400 bg-rose-400/10 text-rose-300'
          }`}
        >
          {feedback.type === 'success'
            ? <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0" />
            : <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Events */}
      <section className="rounded-2xl border border-stone-800 bg-[#1b1917] p-4 sm:p-7">
        <div className="mb-5 flex items-baseline justify-between gap-3">
          <h2 className={`${SERIF} text-2xl font-semibold tracking-tight text-stone-50`}>Your events</h2>
          {!loading && (
            <span className="text-sm text-stone-400">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-800 text-[13px] text-stone-400">
                <th className="pb-3 pr-4 font-semibold">Event</th>
                <th className="pb-3 pr-4 font-semibold">Status</th>
                <th className="pb-3 pr-4 font-semibold">Seats booked</th>
                <th className="pb-3 pr-4 font-semibold">Attended</th>
                <th className="pb-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/70">
              {loading &&
                [0, 1, 2].map((i) => (
                  <tr key={i}>
                    <td colSpan={5} className="py-4">
                      <div className="h-5 animate-pulse rounded-lg bg-stone-800" />
                    </td>
                  </tr>
                ))}

              {!loading && events.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-14 text-center">
                    <p className="font-semibold text-stone-100">No events yet</p>
                    <p className="mx-auto mt-1 max-w-xs text-sm text-stone-400">
                      Host your club's first event and it will show up here once you submit it.
                    </p>
                    <Link
                      to="/coordinator/create-event"
                      className={`mt-4 inline-flex rounded-xl bg-[#d8b46a] px-4 py-2.5 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] ${FOCUS}`}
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
                  const isCancelled = e.status === 'cancelled';

                  return (
                    <tr key={e.id} className="transition hover:bg-white/[0.03]">
                      <td className="max-w-[16rem] py-4 pr-4">
                        <Link to={`/events/${e.id}`} className="block truncate font-semibold text-stone-100 hover:text-[#d8b46a]">
                          {e.title}
                        </Link>
                        <p className="mt-0.5 text-[13px] text-stone-400">{formatDate(e.event_date)}</p>
                      </td>
                      <td className="py-4 pr-4">
                        <span className={`inline-flex items-center gap-2 text-[13px] font-semibold ${st.text}`}>
                          <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                          {humanize(e.status)}
                        </span>
                      </td>
                      <td className="w-40 py-4 pr-4">
                        <p className="text-[13px] tabular-nums text-stone-300">
                          <span className="font-semibold text-stone-100">{booked}</span> of {cap}
                        </p>
                        <div
                          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-800"
                          role="img"
                          aria-label={`${pct}% of seats booked`}
                        >
                          <div className="h-full rounded-full bg-[#d8b46a]" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="py-4 pr-4 tabular-nums">
                        <span className="font-semibold text-emerald-300">{e.present}</span>
                        <span className="ml-1.5 text-[13px] text-stone-400">{e.attendance_rate}%</span>
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <Link
                            to={`/coordinator/events/${e.id}/attendees`}
                            className={`inline-flex rounded-lg border border-stone-700 px-2.5 py-1.5 text-xs font-semibold text-stone-200 transition hover:border-[#d8b46a] hover:bg-[#d8b46a] hover:text-[#1c1608] ${FOCUS}`}
                          >
                            Roster
                          </Link>
                          <Link
                            to={`/coordinator/events/${e.id}/edit`}
                            className={`inline-flex items-center gap-1 rounded-lg border border-stone-700 px-2.5 py-1.5 text-xs font-semibold text-stone-200 transition hover:border-[#d8b46a] hover:text-[#d8b46a] ${FOCUS}`}
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </Link>
                          {!isCancelled && (
                            <button
                              type="button"
                              onClick={() => setModal({ type: 'cancel', event: e })}
                              className={`inline-flex items-center gap-1 rounded-lg border border-stone-700 px-2.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:border-amber-400 ${FOCUS}`}
                            >
                              <Ban className="h-3 w-3" />
                              <span>Cancel</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setModal({ type: 'delete', event: e })}
                            className={`inline-flex items-center gap-1 rounded-lg border border-stone-700 px-2.5 py-1.5 text-xs font-semibold text-rose-400 transition hover:border-rose-400 ${FOCUS}`}
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>

      {modal?.type === 'cancel' && (
        <ConfirmDialog
          title="Cancel this event?"
          body={`"${modal.event.title}" will be marked as cancelled while preserving all registrations, attendance, and payments.`}
          confirmLabel="Yes, cancel event"
          danger={false}
          loading={actionLoading}
          onConfirm={handleConfirmAction}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'delete' && (
        <ConfirmDialog
          title="Delete this event permanently?"
          body={`This permanently removes "${modal.event.title}". Deletion is only allowed if there are no registrations or payments.`}
          confirmLabel="Delete permanently"
          danger={true}
          loading={actionLoading}
          onConfirm={handleConfirmAction}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
};

export default CoordinatorDashboard;
