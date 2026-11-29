import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Users, CheckCircle, XCircle, Award, Search, ArrowLeft, 
  QrCode, Clock, ShieldCheck, Download, AlertCircle, CheckCircle2 
} from 'lucide-react';
import api from '../../api/axios';
import { formatFullDate } from '../../utils/dateUtils';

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
  }, [eventId]);

  const fetchData = async () => {
    setLoading(true);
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
        fetchData();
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
        fetchData();
      }
    } catch (err) {
      setFeedback({ text: err.response?.data?.message || 'Certificate generation failed.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = roster.filter(a => 
    a.student_name.toLowerCase().includes(search.toLowerCase()) ||
    a.usn.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Top Breadcrumb */}
      <Link to="/coordinator" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Coordinator Hub</span>
      </Link>

      {/* Header Info */}
      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-300 bg-zinc-800 px-2.5 py-0.5 rounded-full border border-zinc-700">
            Attendee Management Roster
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-white mt-2">{event?.title || 'Event Roster'}</h1>
          <p className="text-xs text-zinc-400 mt-1">
            {event?.venue_name} • {event?.event_date ? formatFullDate(event.event_date) : ''}
          </p>
        </div>

        <Link
          to="/coordinator/scan"
          className="px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold shadow-sm flex items-center gap-2 self-start sm:self-auto transition"
        >
          <QrCode className="w-4 h-4" />
          <span>Launch QR Scanner</span>
        </Link>
      </div>

      {/* Summary KPI Badges */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <p className="text-[10px] uppercase font-semibold text-zinc-400">Total Registered</p>
            <p className="text-2xl font-bold text-white mt-1">{summary.total_registered}</p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <p className="text-[10px] uppercase font-semibold text-zinc-400">Present (Verified)</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{summary.total_present}</p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <p className="text-[10px] uppercase font-semibold text-zinc-400">Absent</p>
            <p className="text-2xl font-bold text-rose-400 mt-1">{summary.total_absent}</p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <p className="text-[10px] uppercase font-semibold text-zinc-400">Attendance Rate</p>
            <p className="text-2xl font-bold text-zinc-200 mt-1">
              {summary.total_registered > 0 ? Math.round((summary.total_present / summary.total_registered) * 100) : 0}%
            </p>
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback.text && (
        <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
          feedback.type === 'success' 
            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
            : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
        }`}>
          {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Roster Table */}
      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-zinc-400" />
            <span>Registered Student Attendee List</span>
          </h2>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name or USN..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-zinc-500 text-xs">Loading attendee roster...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-zinc-500 text-xs">
            <Users className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            <p className="font-semibold text-zinc-300">No student attendees found</p>
            <p className="text-[11px] text-zinc-500 mt-1">Students will appear here once they register for this event.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 uppercase text-[10px] tracking-wider">
                  <th className="pb-3 font-semibold">Student Name</th>
                  <th className="pb-3 font-semibold">USN</th>
                  <th className="pb-3 font-semibold">Department</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Method</th>
                  <th className="pb-3 font-semibold">Certificate</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filtered.map(a => (
                  <tr key={a.registration_id} className="hover:bg-zinc-800/30 transition">
                    <td className="py-3 font-medium text-white">{a.student_name}</td>
                    <td className="py-3 font-mono text-zinc-300">{a.usn}</td>
                    <td className="py-3 text-zinc-400">{a.department} (Sem {a.semester})</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        a.attendance_status === 'PRESENT'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : a.attendance_status === 'ABSENT'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}>
                        {a.attendance_status}
                      </span>
                    </td>
                    <td className="py-3 text-zinc-500 text-[11px] font-mono">{a.verification_method || 'PENDING'}</td>
                    <td className="py-3">
                      {a.certificate_number ? (
                        <span className="text-emerald-400 font-mono text-[11px] font-semibold">
                          {a.certificate_number}
                        </span>
                      ) : (
                        <span className="text-zinc-500 text-[11px]">Unissued</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {a.attendance_status !== 'PRESENT' ? (
                          <button
                            onClick={() => handleMarkManual(a.registration_id, 'PRESENT')}
                            disabled={actionLoading}
                            className="px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[11px] font-semibold transition"
                            title="Mark Present"
                          >
                            Mark Present
                          </button>
                        ) : (
                          <button
                            onClick={() => handleMarkManual(a.registration_id, 'ABSENT')}
                            disabled={actionLoading}
                            className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-[11px] font-medium transition"
                            title="Mark Absent"
                          >
                            Mark Absent
                          </button>
                        )}

                        {a.attendance_status === 'PRESENT' && !a.certificate_number && (
                          <button
                            onClick={() => handleGenerateCertificate(a.registration_id, a.student_name)}
                            disabled={actionLoading}
                            className="px-2.5 py-1 rounded bg-white hover:bg-zinc-200 text-zinc-950 text-[11px] font-semibold transition"
                            title="Issue Certificate"
                          >
                            Issue Cert
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventAttendeesPage;
