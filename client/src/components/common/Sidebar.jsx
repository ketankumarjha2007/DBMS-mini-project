import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, Calendar, Users, MapPin, CheckSquare, 
  Award, QrCode, FileCheck, Layers, Database
} from 'lucide-react';

const Sidebar = () => {
  const { role, user } = useAuth();

  const adminLinks = [
    { name: 'Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Event Approvals', path: '/admin/approvals', icon: CheckSquare },
    { name: 'Manage Clubs', path: '/admin/clubs', icon: Users },
    { name: 'Campus Venues', path: '/admin/venues', icon: MapPin },
    { name: 'Student Directory', path: '/admin/students', icon: Layers }
  ];

  const coordinatorLinks = [
    { name: 'Club Dashboard', path: '/coordinator', icon: LayoutDashboard },
    { name: 'Propose Event', path: '/coordinator/create-event', icon: Calendar },
    { name: 'Optical QR Scanner', path: '/coordinator/scan', icon: QrCode }
  ];

  const studentLinks = [
    { name: 'Student Dashboard', path: '/student', icon: LayoutDashboard },
    { name: 'My Registrations', path: '/student/registrations', icon: Calendar },
    { name: 'My Certificates', path: '/student/certificates', icon: Award }
  ];

  const navLinks = role === 'admin' ? adminLinks : role === 'coordinator' ? coordinatorLinks : studentLinks;

  return (
    <aside className="w-64 border-r border-zinc-800 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between shrink-0 hidden md:flex bg-zinc-950">
      <div>
        {/* User Card */}
        <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-zinc-200">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{user?.full_name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-400">
                  {role}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] uppercase font-bold tracking-wider text-zinc-500 mb-2">
            Workspace
          </p>
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/admin' || link.path === '/coordinator' || link.path === '/student'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-zinc-800 text-white font-semibold shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Operational Badge */}
      <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-[11px] text-zinc-400">
        <div className="flex items-center gap-2 mb-1">
          <Database className="w-3.5 h-3.5 text-zinc-400" />
          <span className="font-semibold text-zinc-200">MySQL 8.0 Connected</span>
        </div>
        <p className="text-[10px] text-zinc-500 leading-tight">
          Relational Core • ACID Compliant
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
