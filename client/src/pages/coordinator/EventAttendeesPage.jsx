import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Users, Search, ArrowLeft, QrCode, AlertCircle, CheckCircle2, X } from 'lucide-react';
import api from '../../api/axios';
import { formatFullDate } from '../../utils/dateUtils';

const TICK_COUNT = 40;
const DISPLAY = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b46a]';

const humanize = (v = '') => {
  const t = String(v).replace(/_/g, ' ').toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const statusStyle = (status) => {
  if (status === 'PRESENT') return { dot: 'bg-emerald-400', text: 'text-emerald-300' };
  if (status === 'ABSENT') return { dot: 'bg-rose-400', text: 'text-rose-300' };
  return { dot: 'bg-zinc-500', text: 'text-zinc-400' };
};

const EventAttendeesPage = () => {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [roster, setRoster] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [evRes, attRes] = await Promise.all([
        api.get(`/events/${eventId}`),
        api.get(`/attendance/event/${eventId}`)
      ]);

      if (evRes.data.success) setEvent(evRes.data.event);
      if (attRes.data.success) {
        setRoster(attRes.data.attendees || []);
        setSummary(attRes.data.summary || null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkManual = async (registrationId, newStatus) => {
    setActionLoading(true);
    try {
      const res = await api.post('/attendance/manual', {
        registration_id: registrationId,
        status: newStatus
      });
      if (res.data.success) {
        setFeedback({ text: res.data.message, type: 'success' });
        fetchData(true);
      }
    } catch (err) {
      setFeedback({ text: err.response?.data?.message || 'Failed to update attendance.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleGenerateCertificate = async (registrationId, studentName) => {
    if (!window.confirm(`Issue verified participation certificate for ${studentName}?`)) return;
    setActionLoading(true);
    try {
      const res = await api.post(`/certificates/generate/${registrationId}`);
      if (res.data.success) {
        setFeedback({ text: `Certificate generated: ${res.data.certificate.certificateNumber}`, type: 'success' });
        fetchData(true);
      }
    } catch (err) {
      setFeedback({ text: err.response?.data?.message || 'Certificate generation failed.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = roster.filter(
    (a) =>
      (a.student_name || '').toLowerCase().includes(q) ||
      (a.usn || '').toLowerCase().includes(q)
  );

  const registered = summary?.total_registered || 0;
  const present = summary?.total_present || 0;
  const absent = summary?.total_absent || 0;
  const rate = registered > 0 ? Math.round((present / registered) * 100) : 0;
  let filledTicks = registered > 0 ? Math.round((present / registered) * TICK_COUNT) : 0;
  if (present > 0 && filledTicks === 0) filledTicks = 1;

  const actionBtn =
    `rounded-lg px-3 py-1.5 text-[13px] font-semibold transition disabled:cursor-wait disabled:opacity-50 ${FOCUS}`;

  return (
    <div className="space-y-6">
      <Link
        to="/coordinator"
        className={`inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-400 transition hover:text-white ${FOCUS}`}
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Coordinator hub</span>
      </Link>

      {/* Header + attendance meter */}
      <section className="rounded-3xl border border-stone-800 bg-[#1b1917] px-5 pb-7 pt-7 text-stone-100 shadow-[0_32px_70px_-45px_rgba(216,180,106,0.3)] sm:px-9 sm:pt-9">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h1 className={`${DISPLAY} break-words text-3xl font-semibold leading-none tracking-tight sm:text-5xl`}>
              {event?.title || (loading ? '' : 'Event roster')}
            </h1>
            {event && (
              <p className="mt-3 text-sm text-stone-400">
                {[event.venue_name, event.event_date ? formatFullDate(event.event_date) : '']
                  .filter(Boolean)
                  .join(' – ')}
              </p>
            )}
          </div>

          <Link
            to="/coordinator/scan"
            className={`inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-[#d8b46a] px-4 py-2.5 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] ${FOCUS}`}
          >
            <QrCode className="h-4 w-4" />
            <span>Open scanner</span>
          </Link>
        </div>

        {summary && (
          <div className="mt-8 border-t border-white/25 pt-6">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className={`${DISPLAY} text-5xl font-extrabold leading-none tracking-tight tabular-nums`}>
                {present}
              </span>
              <span className="text-base text-white/80">
                of {registered} registered {registered === 1 ? 'student has' : 'students have'} checked in
              </span>
            </p>

            <div
              role="img"
              aria-label={`${present} of ${registered} checked in`}
              className="mt-4 grid h-7 grid-cols-[repeat(40,minmax(0,1fr))] gap-[2px]"
            >
              {Array.from({ length: TICK_COUNT }, (_, i) => (
                <span
                  key={i}
                  className={`rounded-[1px] ${i < filledTicks ? 'bg-white' : 'bg-white/20'}`}
                />
              ))}
            </div>

            <p className="mt-3 text-sm text-white/75">
              {absent} absent · {rate}% attendance
            </p>
          </div>
        )}
      </section>

      {/* Feedback */}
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
          <span className="flex-1">{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback({ text: '', type: '' })}
            aria-label="Dismiss message"
            className={`rounded p-0.5 opacity-70 transition hover:opacity-100 ${FOCUS}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Roster */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-7">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-baseline gap-3">
            <h2 className={`${DISPLAY} text-2xl font-bold tracking-tight text-white`}>Roster</h2>
            {!loading && roster.length > 0 && (
              <span className="text-sm text-zinc-400">
                {q ? `${filtered.length} of ${roster.length}` : roster.length}{' '}
                {roster.length === 1 ? 'student' : 'students'}
              </span>
            )}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or USN"
              aria-label="Search roster by name or USN"
              className="w-full rounded-xl border border-stone-800 bg-stone-950 py-2.5 pl-10 pr-3 text-sm text-stone-100 placeholder:text-stone-600 transition focus:border-[#d8b46a] focus:outline-none focus:ring-2 focus:ring-[#d8b46a]/30"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-zinc-800" />
            ))}
          </div>
        ) : roster.length === 0 ? (
          <div className="py-14 text-center">
            <Users className="mx-auto mb-3 h-8 w-8 text-zinc-600" />
            <p className="font-semibold text-white">No one has registered yet</p>
            <p className="mt-1 text-sm text-zinc-400">Students show up here as soon as they book a seat.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center">
            <p className="font-semibold text-white">No match for "{search}"</p>
            <p className="mt-1 text-sm text-zinc-400">Check the spelling, or try a USN instead.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-[13px] text-zinc-400">
                  <th className="pb-3 pr-4 font-semibold">Student</th>
                  <th className="pb-3 pr-4 font-semibold">Department</th>
                  <th className="pb-3 pr-4 font-semibold">Attendance</th>
                  <th className="pb-3 pr-4 font-semibold">Certificate</th>
                  <th className="pb-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filtered.map((a) => {
                  const st = statusStyle(a.attendance_status);
                  const isPresent = a.attendance_status === 'PRESENT';

                  return (
                    <tr key={a.registration_id} className="transition hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-white">{a.student_name}</p>
                        <p className="mt-0.5 text-[13px] tabular-nums text-zinc-400">{a.usn}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-zinc-300">
                        {a.department}
                        {a.semester ? <span className="text-zinc-500">, sem {a.semester}</span> : null}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className={`inline-flex items-center gap-2 text-[13px] font-semibold ${st.text}`}>
                          <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                          {a.attendance_status ? humanize(a.attendance_status) : 'Not marked'}
                        </span>
                        {a.verification_method && (
                          <p className="mt-0.5 pl-4 text-xs text-zinc-500">{humanize(a.verification_method)}</p>
                        )}
                      </td>
                      <td className="py-3.5 pr-4">
                        {a.certificate_number ? (
                          <span className="text-[13px] font-semibold tabular-nums text-emerald-300">
                            {a.certificate_number}
                          </span>
                        ) : (
                          <span className="text-[13px] text-zinc-500">Not issued</span>
                        )}
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!isPresent ? (
                            <button
                              type="button"
                              onClick={() => handleMarkManual(a.registration_id, 'PRESENT')}
                              disabled={actionLoading}
                              className={`${actionBtn} bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20`}
                            >
                              Mark present
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleMarkManual(a.registration_id, 'ABSENT')}
                              disabled={actionLoading}
                              className={`${actionBtn} border border-zinc-700 text-zinc-300 hover:bg-zinc-800`}
                            >
                              Mark absent
                            </button>
                          )}

                          {isPresent && !a.certificate_number && (
                            <button
                              type="button"
                              onClick={() => handleGenerateCertificate(a.registration_id, a.student_name)}
                              disabled={actionLoading}
                              className={`${actionBtn} bg-[#d8b46a] font-bold text-[#1c1608] hover:bg-[#e6c67f]`}
                            >
                              Issue certificate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default EventAttendeesPage;