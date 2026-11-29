import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Ticket, Award, CheckCircle, Clock, Calendar, ArrowRight, 
  QrCode, User, BookOpen, AlertCircle, Sparkles
} from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import QRPassModal from '../../components/common/QRPassModal';
import { formatDate, formatTime } from '../../utils/dateUtils';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  // QR Modal
  const [selectedPass, setSelectedPass] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      const [analyticsRes, regRes] = await Promise.all([
        api.get('/analytics/student'),
        api.get('/registrations/my')
      ]);

      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data);
      }
      if (regRes.data.success) {
        setRegistrations(regRes.data.registrations || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPass = (reg) => {
    setSelectedPass(reg);
    setShowModal(true);
  };

  const kpi = analytics?.kpi || {
    total_registered: 0,
    total_attended: 0,
    certificates_earned: 0,
    attendance_rate: 0
  };

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-zinc-900 rounded-2xl p-6 sm:p-8 border border-zinc-800 shadow-sm relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 text-[11px] font-semibold uppercase tracking-wider mb-2 border border-zinc-700">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Student Profile</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome, {user?.full_name}!
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              USN: <span className="text-zinc-200 font-mono font-semibold">{user?.usn || 'N/A'}</span> • {user?.department || 'Department'} (Sem {user?.semester || 1})
            </p>
          </div>

          <Link
            to="/events"
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold shadow-sm flex items-center gap-2 self-start sm:self-auto transition"
          >
            <Calendar className="w-4 h-4" />
            <span>Discover Events</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          title="Events Registered"
          value={kpi.total_registered}
          icon={Ticket}
          subtitle="All confirmed passes"
        />
        <StatCard
          title="Events Attended"
          value={kpi.total_attended}
          icon={CheckCircle}
          subtitle="Verified PRESENT"
        />
        <StatCard
          title="Certificates"
          value={kpi.certificates_earned}
          icon={Award}
          subtitle="Digital credentials"
        />
        <StatCard
          title="Attendance Rate"
          value={`${kpi.attendance_rate || 0}%`}
          icon={Clock}
          subtitle="Verified check-ins"
        />
      </div>

      {/* Upcoming Event Passes Carousel / Card */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <QrCode className="w-4 h-4 text-zinc-400" />
            <span>Upcoming Event Passes</span>
          </h2>
          <Link to="/student/registrations" className="text-xs font-semibold text-zinc-300 hover:text-white flex items-center gap-1">
            <span>All Registrations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {analytics?.upcoming && analytics.upcoming.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {analytics.upcoming.map((u) => (
              <div key={u.registration_id} className="bg-zinc-900 rounded-2xl p-5 border border-zinc-800 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-300 border border-zinc-700">
                    {u.club_name}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-2 line-clamp-1">{u.title}</h3>
                  <div className="mt-3 space-y-1 text-xs text-zinc-400">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{formatDate(u.event_date)} {u.start_time ? `• ${formatTime(u.start_time)}` : ''}</span>
                    </p>
                    <p className="truncate text-zinc-500">{u.venue_name}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleOpenPass({
                    ...u,
                    event_title: u.title
                  })}
                  className="mt-4 w-full py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold border border-zinc-700 flex items-center justify-center gap-2 transition"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Show Entry QR Pass</span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-zinc-900 rounded-2xl border border-zinc-800 text-xs text-zinc-400">
            No upcoming events registered. Explore campus events to register for workshops and hackathons!
          </div>
        )}
      </div>

      {/* Participation Ledger Table */}
      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-zinc-400" />
          <span>Recent Participation History</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-semibold">Event</th>
                <th className="pb-3 font-semibold">Club</th>
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold">Attendance</th>
                <th className="pb-3 font-semibold">Certificate</th>
                <th className="pb-3 font-semibold text-right">Pass</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {registrations.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-zinc-500 text-xs">
                    No participation records found.
                  </td>
                </tr>
              )}
              {registrations.slice(0, 5).map((r) => (
                <tr key={r.registration_id} className="hover:bg-zinc-800/30 transition">
                  <td className="py-3 font-medium text-white max-w-[200px] truncate">{r.event_title}</td>
                  <td className="py-3 text-zinc-400">{r.club_name}</td>
                  <td className="py-3 text-zinc-300 font-medium">{formatDate(r.event_date)}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.attendance_status === 'PRESENT'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : r.attendance_status === 'ABSENT'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}>
                      {r.attendance_status}
                    </span>
                  </td>
                  <td className="py-3">
                    {r.certificate_id ? (
                      <Link
                        to="/student/certificates"
                        className="text-[11px] font-semibold text-white hover:underline flex items-center gap-1"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Issued</span>
                      </Link>
                    ) : (
                      <span className="text-zinc-500 text-[10px]">None</span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleOpenPass(r)}
                      className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition"
                      title="View Pass"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Pass Modal */}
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

export default StudentDashboard;
