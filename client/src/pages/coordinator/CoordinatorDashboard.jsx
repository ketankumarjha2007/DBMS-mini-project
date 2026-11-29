import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  PlusCircle, QrCode, Calendar, Users, Award, CheckCircle, 
  ArrowRight, ShieldCheck, AlertCircle, Clock, Eye
} from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import { formatDate } from '../../utils/dateUtils';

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
      <div className="bg-zinc-900 rounded-2xl p-6 sm:p-8 border border-zinc-800 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 text-[11px] font-semibold uppercase tracking-wider mb-2 border border-zinc-700">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Club Operations</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome, {user?.full_name}!
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Coordinating: <span className="text-zinc-200 font-semibold">{data?.clubs?.map(c => c.club_name).join(', ') || 'Campus Club'}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/coordinator/scan"
              className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 flex items-center gap-2 transition"
            >
              <QrCode className="w-4 h-4 text-zinc-300" />
              <span>QR Scanner</span>
            </Link>
            <Link
              to="/coordinator/create-event"
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold shadow-sm flex items-center gap-2 transition"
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
          subtitle={`${kpi.upcoming_events || 0} upcoming`}
        />
        <StatCard
          title="Total Registrations"
          value={kpi.total_registrations}
          icon={Users}
          subtitle="Enrolled participants"
        />
        <StatCard
          title="Verified Attendees"
          value={kpi.total_present}
          icon={CheckCircle}
          subtitle="Present at gate"
        />
        <StatCard
          title="Certificates"
          value={kpi.total_certificates}
          icon={Award}
          subtitle="Issued credentials"
        />
      </div>

      {/* Club Events Table */}
      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-zinc-400" />
            <span>Club Events Management</span>
          </h2>
          <span className="text-xs text-zinc-400 font-medium">
            {data?.eventsBreakdown?.length || 0} total events
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase text-[10px] tracking-wider">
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
            <tbody className="divide-y divide-zinc-800/60">
              {(data?.eventsBreakdown || []).length === 0 && !loading && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500 text-xs">
                    <Calendar className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                    <p className="font-semibold text-zinc-300">No events organized yet</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Click "Host New Event" above to create your club's first event proposal.</p>
                  </td>
                </tr>
              )}
              {data?.eventsBreakdown?.map((e) => (
                <tr key={e.id} className="hover:bg-zinc-800/30 transition">
                  <td className="py-3 font-medium text-white max-w-[220px] truncate">{e.title}</td>
                  <td className="py-3 text-zinc-300 font-medium">{formatDate(e.event_date)}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      e.status === 'completed'
                        ? 'bg-zinc-800 text-zinc-400'
                        : e.status === 'registration_open'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                    }`}>
                      {e.status}
                    </span>
                  </td>
                  <td className="py-3 text-zinc-300 font-mono">{e.max_capacity}</td>
                  <td className="py-3 text-zinc-300 font-mono font-semibold">{e.registered}</td>
                  <td className="py-3 text-emerald-400 font-mono font-semibold">{e.present}</td>
                  <td className="py-3 text-zinc-300 font-mono">{e.attendance_rate}%</td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/coordinator/events/${e.id}/attendees`}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-semibold transition"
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
