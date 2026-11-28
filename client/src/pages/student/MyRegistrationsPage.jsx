import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, QrCode, Calendar, MapPin, Award, XCircle, Search, AlertCircle } from 'lucide-react';
import api from '../../api/axios';
import QRPassModal from '../../components/common/QRPassModal';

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
    setLoading(true);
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

  const handleCancel = async (id, eventTitle) => {
    if (!window.confirm(`Are you sure you want to cancel your seat for "${eventTitle}"?`)) return;
    try {
      const res = await api.delete(`/registrations/${id}`);
      if (res.data.success) {
        setMsg(`Registration for "${eventTitle}" cancelled.`);
        fetchRegistrations();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed.');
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
          <h1 className="text-2xl font-extrabold text-white">My Registrations & Entry Passes</h1>
          <p className="text-xs text-slate-400 mt-1">Manage your event passes and live attendance status</p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search registrations..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
          />
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-[#17B890]/15 border border-[#17B890]/30 text-[#17B890] text-xs">
          {msg}
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-slate-400 text-xs">Loading passes...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center glass-panel rounded-2xl border border-slate-800 text-xs text-slate-400 space-y-3">
          <Ticket className="w-10 h-10 text-slate-600 mx-auto" />
          <p>No event registrations found.</p>
          <Link to="/events" className="inline-block px-4 py-2 rounded-xl bg-[#6957F5] text-white font-semibold">
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(r => {
            const isPast = new Date(r.event_date) < new Date();
            return (
              <div key={r.registration_id} className="glass-card rounded-2xl p-5 border border-slate-700/80 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#6957F5]/20 text-[#8B7DFC]">
                      {r.club_name}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.attendance_status === 'PRESENT'
                        ? 'bg-[#17B890]/20 text-[#17B890]'
                        : r.attendance_status === 'ABSENT'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-slate-800 text-slate-300'
                    }`}>
                      {r.attendance_status === 'PRESENT' ? '✓ Verified Present' : r.attendance_status === 'ABSENT' ? '✗ Absent' : 'Entry Pass Active'}
                    </span>
                  </div>

                  <Link to={`/events/${r.event_id}`} className="text-base font-bold text-white hover:text-[#8B7DFC] transition line-clamp-1">
                    {r.event_title}
                  </Link>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-400">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#6957F5]" />
                      <span>{new Date(r.event_date).toLocaleDateString()} • {r.start_time?.substring(0, 5)} - {r.end_time?.substring(0, 5)}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#17B890]" />
                      <span className="truncate">{r.venue_name} ({r.building})</span>
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setSelectedPass(r);
                      setShowModal(true);
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>View Entry QR</span>
                  </button>

                  {!isPast && r.registration_status === 'confirmed' && (
                    <button
                      onClick={() => handleCancel(r.registration_id, r.event_title)}
                      className="px-3 py-2 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-semibold transition"
                      title="Cancel Seat"
                    >
                      Cancel
                    </button>
                  )}

                  {r.certificate_id && (
                    <Link
                      to="/student/certificates"
                      className="px-3 py-2 rounded-xl bg-[#17B890]/20 text-[#17B890] hover:bg-[#17B890]/30 text-xs font-semibold flex items-center gap-1 transition"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Cert</span>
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
