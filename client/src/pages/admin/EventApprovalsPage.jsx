import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Calendar, MapPin, Users, AlertCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const EventApprovalsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', type: '' });
  const [rejectModal, setRejectModal] = useState({ open: false, eventId: null, title: '', reason: '' });

  useEffect(() => {
    fetchPendingEvents();
  }, []);

  const fetchPendingEvents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/events?approval_status=pending');
      if (res.data.success) {
        setEvents(res.data.events);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id, title) => {
    if (!window.confirm(`Approve event "${title}" for student registrations?`)) return;
    setActionLoading(true);
    try {
      const res = await api.patch(`/events/${id}/approve`);
      if (res.data.success) {
        setFeedback({ text: res.data.message, type: 'success' });
        fetchPendingEvents();
      }
    } catch (err) {
      setFeedback({ text: err.response?.data?.message || 'Approval failed.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await api.patch(`/events/${rejectModal.eventId}/reject`, {
        reason: rejectModal.reason
      });
      if (res.data.success) {
        setFeedback({ text: res.data.message, type: 'success' });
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Event Moderation Queue</h1>
          <p className="text-xs text-slate-400 mt-1">
            Review club event proposals, verify venue allocations, and authorize student registrations
          </p>
        </div>
      </div>

      {feedback.text && (
        <div className={`p-4 rounded-xl text-xs flex items-center gap-2 ${
          feedback.type === 'success' 
            ? 'bg-[#17B890]/15 border border-[#17B890]/30 text-[#17B890]' 
            : 'bg-red-500/15 border border-red-500/30 text-red-400'
        }`}>
          {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-slate-400 text-xs">Loading pending submissions...</div>
      ) : events.length === 0 ? (
        <div className="p-16 text-center glass-panel rounded-2xl border border-slate-800 text-xs text-slate-400 space-y-3">
          <ShieldCheck className="w-12 h-12 text-[#17B890] mx-auto" />
          <h3 className="text-sm font-bold text-white">All Event Proposals Cleared!</h3>
          <p className="max-w-sm mx-auto">There are no pending club event submissions awaiting administrative review.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map(ev => (
            <div key={ev.id} className="glass-panel rounded-2xl p-6 border border-slate-700/80 shadow-xl flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#6957F5]/20 text-[#8B7DFC]">
                    {ev.club_name}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    Awaiting Approval
                  </span>
                </div>

                <h3 className="text-base font-bold text-white">{ev.title}</h3>
                <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{ev.description}</p>

                <div className="mt-4 space-y-1.5 text-xs text-slate-300">
                  <p className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#6957F5]" />
                    <span>{new Date(ev.event_date).toLocaleDateString()} • {ev.start_time?.substring(0, 5)} - {ev.end_time?.substring(0, 5)}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#17B890]" />
                    <span>{ev.venue_name} ({ev.building})</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-purple-400" />
                    <span>Max Seating Capacity: {ev.max_capacity}</span>
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex items-center gap-3">
                <button
                  onClick={() => handleApprove(ev.id, ev.title)}
                  disabled={actionLoading}
                  className="flex-1 py-2.5 rounded-xl bg-[#17B890] hover:bg-[#139B78] text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-[#17B890]/20 transition disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve & Publish</span>
                </button>
                <button
                  onClick={() => setRejectModal({ open: true, eventId: ev.id, title: ev.title, reason: '' })}
                  disabled={actionLoading}
                  className="px-4 py-2.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-semibold transition"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel bg-[#0B132B] rounded-2xl p-6 border border-slate-700 space-y-4">
            <h3 className="text-base font-bold text-white">Reject Event Proposal</h3>
            <p className="text-xs text-slate-400">Specify why "{rejectModal.title}" is being rejected:</p>
            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <textarea
                required
                rows={3}
                value={rejectModal.reason}
                onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
                placeholder="e.g. Venue capacity conflict or missing faculty approval..."
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-red-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectModal({ open: false, eventId: null, title: '', reason: '' })}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold"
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
