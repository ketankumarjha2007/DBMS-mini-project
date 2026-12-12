import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, QrCode, Calendar, MapPin, Award, Ban, Search, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import QRPassModal from '../../components/common/QRPassModal';
import { formatDate, formatTimeRange } from '../../utils/dateUtils';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b46a]';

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

  const filtered = registrations.filter((r) =>
    r.event_title.toLowerCase().includes(search.toLowerCase()) ||
    r.club_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className={`${SERIF} text-2xl font-semibold tracking-tight text-stone-50 sm:text-3xl`}>
            My Event Registrations
          </h1>
          <p className="mt-1 text-xs text-stone-400">
            Manage your active event passes, QR check-in tokens, and participation records
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search passes..."
            className="w-full rounded-xl border border-stone-800 bg-[#1b1917] py-2 pl-9 pr-3 text-xs text-stone-100 placeholder:text-stone-600 focus:border-[#d8b46a] focus:outline-none"
          />
        </div>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-xs text-stone-500">Loading passes...</div>
      ) : filtered.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-stone-800 bg-[#1b1917] p-12 text-center text-xs text-stone-400">
          <Ticket className="mx-auto h-8 w-8 text-stone-600" />
          <p className="text-sm font-semibold text-stone-300">No event registrations found</p>
          <Link
            to="/events"
            className={`inline-block rounded-xl bg-[#d8b46a] px-4 py-2 text-xs font-bold text-[#1c1608] transition hover:bg-[#e6c67f] ${FOCUS}`}
          >
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((r) => {
            const isPast = new Date(r.event_date) < new Date();
            const isEventCancelled = r.event_status === 'cancelled';

            return (
              <div
                key={r.registration_id}
                className={`flex flex-col justify-between space-y-4 rounded-2xl border bg-[#1b1917] p-5 shadow-sm ${
                  isEventCancelled ? 'border-rose-500/30 opacity-85' : 'border-stone-800'
                }`}
              >
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded border border-[#d8b46a]/30 bg-[#d8b46a]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#e6c67f]">
                      {r.club_name}
                    </span>

                    {isEventCancelled ? (
                      <span className="rounded border border-rose-500/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                        Event Cancelled
                      </span>
                    ) : (
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                          r.attendance_status === 'PRESENT'
                            ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                            : r.attendance_status === 'ABSENT'
                              ? 'border-rose-500/20 bg-rose-500/10 text-rose-400'
                              : 'border-stone-700 bg-stone-800 text-stone-300'
                        }`}
                      >
                        {r.attendance_status === 'PRESENT'
                          ? '✓ Verified Present'
                          : r.attendance_status === 'ABSENT'
                            ? '✗ Absent'
                            : 'Entry Pass Active'}
                      </span>
                    )}
                  </div>

                  {isEventCancelled ? (
                    <p className={`${SERIF} line-clamp-1 text-base font-semibold text-stone-300 line-through`}>
                      {r.event_title}
                    </p>
                  ) : (
                    <Link
                      to={`/events/${r.event_id}`}
                      className={`${SERIF} line-clamp-1 text-base font-semibold text-stone-50 transition hover:text-[#d8b46a]`}
                    >
                      {r.event_title}
                    </Link>
                  )}

                  <div className="mt-3 space-y-1.5 text-xs text-stone-400">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#d8b46a]" />
                      <span>
                        {formatDate(r.event_date)} • {formatTimeRange(r.start_time, r.end_time)}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#d8b46a]" />
                      <span className="truncate">
                        {r.venue_name} ({r.building})
                      </span>
                    </p>
                  </div>

                  {isEventCancelled && (
                    <p className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-[11px] font-medium text-rose-300">
                      This event was cancelled by the organiser. Entry pass access is disabled.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-800 pt-3">
                  {isEventCancelled ? (
                    <button
                      type="button"
                      disabled
                      className="flex flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 py-2 text-xs font-semibold text-stone-500"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      <span>Pass Disabled</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPass(r);
                        setShowModal(true);
                      }}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#d8b46a] py-2 text-xs font-bold text-[#1c1608] transition hover:bg-[#e6c67f] ${FOCUS}`}
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      <span>View Entry QR</span>
                    </button>
                  )}

                  {!isEventCancelled &&
                    !isPast &&
                    r.registration_status === 'confirmed' &&
                    r.attendance_status !== 'PRESENT' &&
                    !r.certificate_id && (
                      <button
                        type="button"
                        onClick={() => handleCancel(r.registration_id, r.event_title)}
                        className="rounded-xl border border-stone-700 px-3 py-2 text-xs font-semibold text-stone-400 transition hover:bg-stone-800 hover:text-rose-400"
                        title="Cancel Seat"
                      >
                        Cancel
                      </button>
                    )}

                  {!isEventCancelled && r.attendance_status === 'PRESENT' && (
                    <Link
                      to="/student/certificates"
                      className="flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400 transition hover:bg-emerald-500/20"
                      title="Download Verified Participation Certificate"
                    >
                      <Award className="h-3.5 w-3.5 text-emerald-400" />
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
