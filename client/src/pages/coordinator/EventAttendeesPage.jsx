import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Users, CheckCircle, XCircle, Award, Search, ArrowLeft, 
  QrCode, Clock, ShieldCheck, Download, AlertCircle, CheckCircle2 
} from 'lucide-react';
import api from '../../api/axios';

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
      <Link to="/coordinator" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Coordinator Hub</span>
      </Link>

      {/* Header Info */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-700/80 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7DFC] bg-[#6957F5]/20 px-2.5 py-0.5 rounded-full">
            Attendee Management Roster
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-white mt-2">{event?.title}</h1>
          <p className="text-xs text-slate-400 mt-1">
            {event?.venue_name} • {event?.event_date ? new Date(event.event_date).toLocaleDateString() : ''}
          </p>
        </div>

        <Link
          to="/coordinator/scan"
          className="px-4 py-2.5 rounded-xl bg-[#17B890] hover:bg-[#139B78] text-slate-950 text-xs font-bold shadow-lg shadow-[#17B890]/20 flex items-center gap-2 self-start sm:self-auto transition"
        >
          <QrCode className="w-4 h-4" />
          <span>Launch QR Scanner</span>
        </Link>
      </div>

      {/* Summary KPI Badges */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl glass-card border border-slate-800">
            <p className="text-[10px] uppercase font-semibold text-slate-400">Total Registered</p>
            <p className="text-2xl font-bold text-white mt-1">{summary.total_registered}</p>
          </div>
          <div className="p-4 rounded-xl glass-card border border-slate-800">
            <p className="text-[10px] uppercase font-semibold text-slate-400">Present (Verified)</p>
            <p className="text-2xl font-bold text-[#17B890] mt-1">{summary.total_present}</p>
          </div>
          <div className="p-4 rounded-xl glass-card border border-slate-800">
            <p className="text-[10px] uppercase font-semibold text-slate-400">Absent</p>
            <p className="text-2xl font-bold text-red-400 mt-1">{summary.total_absent}</p>
          </div>
          <div className="p-4 rounded-xl glass-card border border-slate-800">
            <p className="text-[10px] uppercase font-semibold text-slate-400">Attendance Rate</p>
            <p className="text-2xl font-bold text-purple-400 mt-1">
              {summary.total_registered > 0 ? Math.round((summary.total_present / summary.total_registered) * 100) : 0}%
            </p>
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback.text && (
        <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
          feedback.type === 'success' 
            ? 'bg-[#17B890]/15 border border-[#17B890]/30 text-[#17B890]' 
            : 'bg-red-500/15 border border-red-500/30 text-red-400'
        }`}>
          {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Roster Table */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-[#6957F5]" />
            <span>Registered Student Attendee List</span>
          </h2>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name or USN..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">Loading attendee roster...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">No matching student registrations found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                  <th className="pb-3 font-semibold">Student Name</th>
                  <th className="pb-3 font-semibold">USN</th>
                  <th className="pb-3 font-semibold">Department</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Method</th>
                  <th className="pb-3 font-semibold">Certificate</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map(a => (
                  <tr key={a.registration_id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 font-medium text-white">{a.student_name}</td>
                    <td className="py-3 font-mono text-slate-300">{a.usn}</td>
                    <td className="py-3 text-slate-400">{a.department} (Sem {a.semester})</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        a.attendance_status === 'PRESENT'
                          ? 'bg-[#17B890]/20 text-[#17B890]'
                          : a.attendance_status === 'ABSENT'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {a.attendance_status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-400 text-[11px]">{a.verification_method || '—'}</td>
                    <td className="py-3">
                      {a.certificate_id ? (
                        <span className="text-[11px] font-mono text-[#8B7DFC] font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5 text-[#17B890]" />
                          <span>{a.certificate_number}</span>
                        </span>
                      ) : a.attendance_status === 'PRESENT' ? (
                        <button
                          onClick={() => handleGenerateCertificate(a.registration_id, a.student_name)}
                          disabled={actionLoading}
                          className="px-2.5 py-1 rounded-lg bg-[#6957F5]/20 hover:bg-[#6957F5] text-[#8B7DFC] hover:text-white text-[10px] font-bold border border-[#6957F5]/40 transition"
                        >
                          + Issue Certificate
                        </button>
                      ) : (
                        <span className="text-slate-500 text-[10px]">Ineligible (Not Present)</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleMarkManual(a.registration_id, 'PRESENT')}
                          disabled={actionLoading || a.attendance_status === 'PRESENT'}
                          className="px-2 py-1 rounded bg-[#17B890]/20 hover:bg-[#17B890] text-[#17B890] hover:text-slate-950 text-[10px] font-semibold transition disabled:opacity-40"
                          title="Mark Present"
                        >
                          Present
                        </button>
                        <button
                          onClick={() => handleMarkManual(a.registration_id, 'ABSENT')}
                          disabled={actionLoading || a.attendance_status === 'ABSENT'}
                          className="px-2 py-1 rounded bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white text-[10px] font-semibold transition disabled:opacity-40"
                          title="Mark Absent"
                        >
                          Absent
                        </button>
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
