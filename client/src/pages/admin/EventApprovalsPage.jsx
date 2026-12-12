import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, MapPin, Users, Calendar, AlertCircle, X, ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import { formatDate, formatTimeRange } from '../../utils/dateUtils';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';
const CLOSED_REJECT = { open: false, eventId: null, title: '', reason: '' };
const CLOSED_APPROVE = { open: false, eventId: null, title: '' };
const LONG_TEXT = 180;

const Dialog = ({ title, onClose, children }) => {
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
        className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:p-7"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className={`${SERIF} text-2xl font-semibold tracking-tight text-white`}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white ${FOCUS}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

const EventApprovalsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState(CLOSED_REJECT);
  const [approveModal, setApproveModal] = useState(CLOSED_APPROVE);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', type: '' });
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    fetchPendingEvents();
  }, []);

  const fetchPendingEvents = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/events?approval_status=pending');
      if (res.data.success) {
        setEvents(res.data.events || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const confirmApprove = async () => {
    const { eventId, title } = approveModal;
    setActionLoading(true);
    try {
      const res = await api.patch(`/events/${eventId}/approve`);
      if (res.data.success) {
        setFeedback({ text: `Event "${title}" has been approved.`, type: 'success' });
        setApproveModal(CLOSED_APPROVE);
        fetchPendingEvents(true);
      }
    } catch (err) {
      setApproveModal(CLOSED_APPROVE);
      setFeedback({ text: err.response?.data?.message || 'Approval failed.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectModal.reason.trim()) return;

    setActionLoading(true);
    try {
      const res = await api.patch(`/events/${rejectModal.eventId}/reject`, {
        rejection_reason: rejectModal.reason.trim()
      });
      if (res.data.success) {
        setFeedback({ text: `Event "${rejectModal.title}" was rejected.`, type: 'success' });
        setRejectModal(CLOSED_REJECT);
        fetchPendingEvents(true);
      }
    } catch (err) {
      setFeedback({ text: err.response?.data?.message || 'Rejection failed.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-end justify-between gap-6 border-b border-zinc-800 pb-7">
        <div className="min-w-0">
          <h1 className={`${SERIF} text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl`}>
            Event approvals
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
            Review club proposals before they appear on the public calendar. Approved events open for registration right away.
          </p>
        </div>

        {!loading && events.length > 0 && (
          <div className="shrink-0 text-right">
            <p className={`${SERIF} text-6xl font-semibold leading-none text-[#d8b46a] tabular-nums`}>
              {events.length}
            </p>
            <p className="mt-1 text-sm text-zinc-400">{events.length === 1 ? 'proposal waiting' : 'proposals waiting'}</p>
          </div>
        )}
      </div>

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
            ? <CheckCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" />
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

      {loading ? (
        <div className="space-y-5" aria-busy="true" aria-label="Loading proposals">
          {[0, 1].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-2xl bg-zinc-900" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 px-6 py-20 text-center">
          <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-[#d8b46a]" />
          <h2 className={`${SERIF} text-3xl font-semibold tracking-tight text-white`}>Nothing waiting for review</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-400">
            New proposals from club coordinators will show up here as soon as they're submitted.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {events.map((e) => {
            const long = (e.description || '').length > LONG_TEXT;
            const open = !!expanded[e.id];

            return (
              <article
                key={e.id}
                className="grid grid-cols-1 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 lg:grid-cols-[minmax(0,1fr)_17rem]"
              >
                {/* Proposal */}
                <div className="min-w-0 p-6 sm:p-7">
                  <span className="inline-block rounded-full border border-[#d8b46a]/40 bg-[#d8b46a]/10 px-3 py-1 text-[13px] font-semibold text-[#e6c67f]">
                    {e.club_name}
                  </span>

                  <h2 className={`${SERIF} mt-4 break-words text-3xl font-semibold leading-tight tracking-tight text-white`}>
                    {e.title}
                  </h2>

                  <p
                    className={`mt-3 max-w-[65ch] whitespace-pre-line break-words text-[15px] leading-relaxed text-zinc-300 ${
                      open ? '' : 'line-clamp-3'
                    }`}
                  >
                    {e.description}
                  </p>

                  {long && (
                    <button
                      type="button"
                      onClick={() => setExpanded((prev) => ({ ...prev, [e.id]: !prev[e.id] }))}
                      aria-expanded={open}
                      className={`mt-2 text-sm font-semibold text-[#d8b46a] underline underline-offset-4 transition hover:text-[#e6c67f] ${FOCUS}`}
                    >
                      {open ? 'Show less' : 'Read the full description'}
                    </button>
                  )}
                </div>

                {/* Details + decision */}
                <div className="flex flex-col gap-6 border-t border-zinc-800 bg-zinc-950/50 p-6 lg:border-l lg:border-t-0">
                  <dl className="space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                      <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                      <div>
                        <dt className="text-[13px] text-zinc-500">When</dt>
                        <dd className="font-semibold text-zinc-100">{formatDate(e.event_date)}</dd>
                        <dd className="text-zinc-400">{formatTimeRange(e.start_time, e.end_time)}</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                      <div>
                        <dt className="text-[13px] text-zinc-500">Where</dt>
                        <dd className="font-semibold text-zinc-100">{e.venue_name}</dd>
                        {e.building && <dd className="text-zinc-400">{e.building}</dd>}
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Users className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                      <div>
                        <dt className="text-[13px] text-zinc-500">Proposed capacity</dt>
                        <dd className="font-semibold text-zinc-100">{e.max_capacity} seats</dd>
                      </div>
                    </div>
                  </dl>

                  <div className="mt-auto flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => setApproveModal({ open: true, eventId: e.id, title: e.title })}
                      disabled={actionLoading}
                      className={`flex items-center justify-center gap-2 rounded-xl bg-[#d8b46a] px-4 py-3 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] active:translate-y-px disabled:opacity-50 ${FOCUS}`}
                    >
                      <CheckCircle className="h-4 w-4" />
                      <span>Approve and publish</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRejectModal({ open: true, eventId: e.id, title: e.title, reason: '' })}
                      disabled={actionLoading}
                      className={`flex items-center justify-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-rose-400/60 hover:bg-rose-400/10 hover:text-rose-300 disabled:opacity-50 ${FOCUS}`}
                    >
                      <XCircle className="h-4 w-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Approve dialog */}
      {approveModal.open && (
        <Dialog title="Approve this event?" onClose={() => setApproveModal(CLOSED_APPROVE)}>
          <p className="text-sm leading-relaxed text-zinc-400">
            <span className="font-semibold text-white">"{approveModal.title}"</span> will be listed on the public
            calendar and students can start registering straight away.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setApproveModal(CLOSED_APPROVE)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800 hover:text-white ${FOCUS}`}
            >
              Not yet
            </button>
            <button
              type="button"
              onClick={confirmApprove}
              disabled={actionLoading}
              className={`rounded-xl bg-[#d8b46a] px-5 py-2.5 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] active:translate-y-px disabled:opacity-60 ${FOCUS}`}
            >
              {actionLoading ? 'Approving…' : 'Approve and publish'}
            </button>
          </div>
        </Dialog>
      )}

      {/* Reject dialog */}
      {rejectModal.open && (
        <Dialog title="Reject this proposal" onClose={() => setRejectModal(CLOSED_REJECT)}>
          <p className="text-sm leading-relaxed text-zinc-400">
            You're rejecting <span className="font-semibold text-white">"{rejectModal.title}"</span>. The club
            coordinator will see your reason, so say what they'd need to change.
          </p>

          <form onSubmit={handleReject} className="mt-4 space-y-4">
            <div>
              <label htmlFor="reject-reason" className="mb-1.5 block text-[13px] font-semibold text-zinc-300">
                Reason
              </label>
              <textarea
                id="reject-reason"
                required
                autoFocus
                rows={4}
                value={rejectModal.reason}
                onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
                placeholder="e.g. The venue is already booked at that time"
                className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder:text-zinc-600 transition focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-400/25"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModal(CLOSED_REJECT)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800 hover:text-white ${FOCUS}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading || !rejectModal.reason.trim()}
                className={`rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-400 active:translate-y-px disabled:opacity-50 ${FOCUS}`}
              >
                {actionLoading ? 'Rejecting…' : 'Reject proposal'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
};

export default EventApprovalsPage;