import React, { useState, useEffect } from 'react';
import { CheckSquare, CheckCircle, XCircle, Clock, MapPin, Users, Calendar, AlertCircle, X, ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import { formatDate, formatTimeRange } from '../../utils/dateUtils';

const EventApprovalsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState({ open: false, eventId: null, title: '', reason: '' });
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchPendingEvents();
  }, []);

  const fetchPendingEvents = async () => {
    setLoading(true);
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

  const handleApprove = async (id, title) => {
    if (!window.confirm(`Approve event "${title}" for public student registration?`)) return;
    setActionLoading(true);
    try {
      const res = await api.patch(`/events/${id}/approve`);
      if (res.data.success) {
        setFeedback({ text: `Event "${title}" has been approved.`, type: 'success' });
        fetchPendingEvents();
      }
    } catch (err) {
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
        setRejectModal({ open: false, eventId: null, title: '', reason: '' });
        fetchPendingEvents();
      }
    } catch (err) {
      setFeedback({ text: err.response?.data?.message || 'Rejection failed.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Event Proposal Moderation</h1>
        <p className="text-xs text-zinc-400 mt-1">
          Review, approve, or reject student club event submissions before public calendar listing
        </p>
      </div>

      {feedback.text && (
        <div className={`p-4 rounded-xl text-xs flex items-center gap-2 ${
          feedback.type === 'success' 
            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
            : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
        }`}>
          {feedback.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-zinc-500 text-xs">Loading pending submissions...</div>
      ) : events.length === 0 ? (
        <div className="p-16 text-center bg-zinc-900 rounded-2xl border border-zinc-800 text-xs text-zinc-400 space-y-3">
          <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto" />
          <h3 className="text-base font-bold text-white">Moderation Queue Clear</h3>
          <p className="text-zinc-500">There are no pending club event proposals awaiting review.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {events.map((e) => (
            <div key={e.id} className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 flex flex-col justify-between space-y-4 shadow-sm">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-300 border border-zinc-700">
                    {e.club_name}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Pending Review
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mt-1">{e.title}</h3>
                <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">{e.description}</p>

                <div className="mt-4 pt-4 border-t border-zinc-800/80 space-y-2 text-xs text-zinc-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{formatDate(e.event_date)} • {formatTimeRange(e.start_time, e.end_time)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{e.venue_name} ({e.building})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Proposed Capacity: {e.max_capacity} Seats</span>
                  </div>
                </div>
              </div>

              {/* Moderation Controls */}
              <div className="pt-4 border-t border-zinc-800 flex items-center gap-2">
                <button
                  onClick={() => handleApprove(e.id, e.title)}
                  disabled={actionLoading}
                  className="flex-1 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Approve & Publish</span>
                </button>

                <button
                  onClick={() => setRejectModal({ open: true, eventId: e.id, title: e.title, reason: '' })}
                  disabled={actionLoading}
                  className="px-4 py-2.5 rounded-xl border border-zinc-700 text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rejection Modal */}
      {rejectModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-sm font-bold text-white">Reject Event Proposal</h3>
              <button 
                onClick={() => setRejectModal({ open: false, eventId: null, title: '', reason: '' })}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-400">
              Rejecting <span className="font-semibold text-white">"{rejectModal.title}"</span>. Please provide a clear explanation for the club coordinator:
            </p>

            <form onSubmit={handleReject} className="space-y-4">
              <textarea
                required
                rows={4}
                value={rejectModal.reason}
                onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
                placeholder="e.g. Venue scheduling conflict or insufficient academic planning..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectModal({ open: false, eventId: null, title: '', reason: '' })}
                  className="px-3.5 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !rejectModal.reason.trim()}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold transition disabled:opacity-50"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventApprovalsPage;
