import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  PlusCircle, QrCode, Calendar, Users, Award, CheckCircle, 
  ArrowRight, ShieldCheck, AlertCircle, Clock, Eye
} from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';

const CoordinatorDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCoordinatorData();
  }, []);

  const fetchCoordinatorData = async () => {
    try {
      const res = await api.get('/analytics/coordinator');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const kpi = data?.kpi || {
    total_events: 0,
    total_registrations: 0,
    total_present: 0,
    total_certificates: 0,
    upcoming_events: 0
  };

  return (
    <div className="space-y-8">
      
      {/* Top Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-xl bg-gradient-to-r from-[#111A30] to-[#151F35]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#17B890]/20 text-[#17B890] text-[11px] font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Club Coordinator Operations</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Welcome, {user?.full_name}!
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Coordinating: <span className="text-white font-semibold">{data?.clubs?.map(c => c.club_name).join(', ') || 'Campus Club'}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/coordinator/scan"
              className="px-4 py-2.5 rounded-xl bg-[#17B890] hover:bg-[#139B78] text-slate-950 text-xs font-bold shadow-lg shadow-[#17B890]/20 flex items-center gap-2 transition"
            >
              <QrCode className="w-4 h-4" />
              <span>QR Scanner</span>
            </Link>
            <Link
              to="/coordinator/create-event"
              className="px-4 py-2.5 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white text-xs font-bold shadow-lg shadow-[#6957F5]/25 flex items-center gap-2 transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Host New Event</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          title="Club Events"
          value={kpi.total_events}
          icon={Calendar}
          color="primary"
          subtitle={`${kpi.upcoming_events || 0} upcoming`}
        />
        <StatCard
          title="Total Registrations"
          value={kpi.total_registrations}
          icon={Users}
          color="accent"
          subtitle="Enrolled participants"
        />
        <StatCard
          title="Verified Attendees"
          value={kpi.total_present}
          icon={CheckCircle}
          color="blue"
          subtitle="Present at gate"
        />
        <StatCard
          title="Certificates"
          value={kpi.total_certificates}
          icon={Award}
          color="amber"
          subtitle="Generated & verified"
        />
      </div>

      {/* Club Events Table */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#6957F5]" />
            <span>Club Events Management</span>
          </h2>
          <span className="text-xs text-slate-400">
            {data?.eventsBreakdown?.length || 0} total events
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-semibold">Event Title</th>
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Capacity</th>
                <th className="pb-3 font-semibold">Registered</th>
                <th className="pb-3 font-semibold">Present</th>
                <th className="pb-3 font-semibold">Rate</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {data?.eventsBreakdown?.map((e) => (
                <tr key={e.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 font-medium text-white max-w-[220px] truncate">{e.title}</td>
                  <td className="py-3 text-slate-400">{new Date(e.event_date).toLocaleDateString()}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      e.status === 'completed'
                        ? 'bg-slate-800 text-slate-400'
                        : e.status === 'registration_open'
                        ? 'bg-[#17B890]/20 text-[#17B890]'
                        : 'bg-[#6957F5]/20 text-[#8B7DFC]'
                    }`}>
                      {e.status}
                    </span>
                  </td>
                  <td className="py-3 text-slate-300 font-mono">{e.max_capacity}</td>
                  <td className="py-3 text-slate-300 font-mono font-semibold">{e.registered}</td>
                  <td className="py-3 text-[#17B890] font-mono font-semibold">{e.present}</td>
                  <td className="py-3 text-slate-300 font-mono">{e.attendance_rate}%</td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/coordinator/events/${e.id}/attendees`}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-[#6957F5] text-slate-200 hover:text-white text-[11px] font-semibold transition"
                      >
                        Manage Roster
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default CoordinatorDashboard;
