import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, QrCode, Calendar, MapPin, Award, XCircle, Search, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import QRPassModal from '../../components/common/QRPassModal';
import { formatDate, formatTimeRange } from '../../utils/dateUtils';

const MyRegistrationsPage = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedPass, setSelectedPass] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const res = await api.get('/registrations/my');
      if (res.data.success) {
        setRegistrations(res.data.registrations || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id, title) => {
    if (!window.confirm(`Are you sure you want to cancel your registration for "${title}"?`)) return;

    try {
      const res = await api.delete(`/registrations/${id}`);
      if (res.data.success) {
        setMsg(`Registration for "${title}" cancelled successfully.`);
        fetchRegistrations();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel registration.');
    }
  };

  const filtered = registrations.filter(r => 
    r.event_title.toLowerCase().includes(search.toLowerCase()) ||
    r.club_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">My Event Registrations</h1>
          <p className="text-xs text-zinc-400 mt-1">Manage your active event passes, QR check-in tokens, and participation records</p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search passes..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
          />
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-zinc-500 text-xs">Loading passes...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center bg-zinc-900 rounded-2xl border border-zinc-800 text-xs text-zinc-400 space-y-3">
          <Ticket className="w-8 h-8 text-zinc-600 mx-auto" />
          <p className="text-sm font-semibold text-zinc-300">No event registrations found</p>
          <Link to="/events" className="inline-block px-4 py-2 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition">
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(r => {
            const isPast = new Date(r.event_date) < new Date();
            return (
              <div key={r.registration_id} className="bg-zinc-900 rounded-2xl p-5 border border-zinc-800 flex flex-col justify-between space-y-4 shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-300 border border-zinc-700">
                      {r.club_name}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.attendance_status === 'PRESENT'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : r.attendance_status === 'ABSENT'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                    }`}>
                      {r.attendance_status === 'PRESENT' ? '✓ Verified Present' : r.attendance_status === 'ABSENT' ? '✗ Absent' : 'Entry Pass Active'}
                    </span>
                  </div>

                  <Link to={`/events/${r.event_id}`} className="text-base font-bold text-white hover:text-zinc-300 transition line-clamp-1">
                    {r.event_title}
                  </Link>

                  <div className="mt-3 space-y-1.5 text-xs text-zinc-400">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{formatDate(r.event_date)} • {formatTimeRange(r.start_time, r.end_time)}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                      <span className="truncate">{r.venue_name} ({r.building})</span>
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setSelectedPass(r);
                      setShowModal(true);
                    }}
                    className="flex-1 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>View Entry QR</span>
                  </button>

                  {!isPast && r.registration_status === 'confirmed' && r.attendance_status !== 'PRESENT' && !r.certificate_id && (
                    <button
                      onClick={() => handleCancel(r.registration_id, r.event_title)}
                      className="px-3 py-2 rounded-xl border border-zinc-700 text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 text-xs font-semibold transition"
                      title="Cancel Seat"
                    >
                      Cancel
                    </button>
                  )}

                  {r.attendance_status === 'PRESENT' && (
                    <Link
                      to="/student/certificates"
                      className="px-3 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 text-xs font-semibold flex items-center gap-1.5 transition"
                      title="Download Verified Participation Certificate"
                    >
                      <Award className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Certificate Ready</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedPass && (
        <QRPassModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          passData={selectedPass}
        />
      )}
    </div>
  );
};

export default MyRegistrationsPage;
