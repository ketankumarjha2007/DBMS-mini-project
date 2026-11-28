import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, Calendar, PlusCircle, QrCode, CheckSquare, 
  Award, Users, Building, ShieldCheck, Ticket, BarChart3, Database, Sparkles
} from 'lucide-react';

const Sidebar = () => {
  const { role, user } = useAuth();

  const studentLinks = [
    { to: '/student', icon: LayoutDashboard, label: 'Student Hub' },
    { to: '/events', icon: Calendar, label: 'Explore Events' },
    { to: '/student/registrations', icon: Ticket, label: 'My Registrations & Passes' },
    { to: '/student/certificates', icon: Award, label: 'Earned Certificates' },
  ];

  const coordinatorLinks = [
    { to: '/coordinator', icon: LayoutDashboard, label: 'Coordinator Hub' },
    { to: '/coordinator/create-event', icon: PlusCircle, label: 'Host New Event' },
    { to: '/coordinator/scan', icon: QrCode, label: 'QR Attendance Scanner' },
    { to: '/events', icon: Calendar, label: 'All Campus Events' },
  ];

  const adminLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Admin Command Center' },
    { to: '/admin/approvals', icon: ShieldCheck, label: 'Event Moderation' },
    { to: '/admin/clubs', icon: Sparkles, label: 'Campus Clubs' },
    { to: '/admin/venues', icon: Building, label: 'Venue Management' },
    { to: '/admin/students', icon: Users, label: 'Student Directory' },
    { to: '/events', icon: Calendar, label: 'Browse Events' },
  ];

  let links = studentLinks;
  if (role === 'admin') links = adminLinks;
  if (role === 'coordinator') links = coordinatorLinks;

  return (
    <aside className="w-64 glass-panel border-r border-slate-800/80 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between shrink-0 hidden md:flex bg-[#090F20]/70">
      <div className="space-y-6">
        
        {/* User Role Card */}
        <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#151F35] to-[#111A30] border border-slate-700/60 shadow-inner">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#6957F5]/20 border border-[#6957F5]/40 flex items-center justify-center font-bold text-[#8B7DFC]">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.full_name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#17B890]" />
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  {role} {user?.usn ? `• ${user.usn}` : ''}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {role === 'admin' ? 'Administration' : role === 'coordinator' ? 'Club Management' : 'Student Space'}
          </div>
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/student' || link.to === '/coordinator' || link.to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-[#6957F5] text-white shadow-lg shadow-[#6957F5]/25 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* BMSIT&M Academic Footer Tag */}
      <div className="pt-4 border-t border-slate-800/80">
        <div className="flex items-center gap-2 px-2 text-[11px] text-slate-400">
          <Database className="w-3.5 h-3.5 text-[#6957F5]" />
          <span>BMSIT DBMS 1BCS303</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
