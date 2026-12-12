import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Calendar, Users, MapPin, CheckSquare,
  Award, QrCode, Layers, CalendarDays
} from 'lucide-react';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';

const Sidebar = () => {
  const { role, user } = useAuth();

  const adminLinks = [
    { name: 'Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Event approvals', path: '/admin/approvals', icon: CheckSquare },
    { name: 'Clubs', path: '/admin/clubs', icon: Users },
    { name: 'Venues', path: '/admin/venues', icon: MapPin },
    { name: 'Student directory', path: '/admin/students', icon: Layers }
  ];

  const coordinatorLinks = [
    { name: 'Dashboard', path: '/coordinator', icon: LayoutDashboard },
    { name: 'Host an event', path: '/coordinator/create-event', icon: Calendar },
    { name: 'Gate scanner', path: '/coordinator/scan', icon: QrCode }
  ];

  const studentLinks = [
    { name: 'Dashboard', path: '/student', icon: LayoutDashboard },
    { name: 'My registrations', path: '/student/registrations', icon: Calendar },
    { name: 'My certificates', path: '/student/certificates', icon: Award }
  ];

  const navLinks = role === 'admin' ? adminLinks : role === 'coordinator' ? coordinatorLinks : studentLinks;
  const roleLabel = role ? role.charAt(0).toUpperCase() + role.slice(1) : '';
  const initial = user?.full_name?.trim().charAt(0).toUpperCase() || 'U';

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col justify-between self-start border-r border-zinc-800 bg-zinc-950 p-4 md:flex">
      <div>
        {/* Signed-in user */}
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-3.5">
          <div
            className={`${SERIF} flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#d8b46a]/40 bg-[#d8b46a]/10 text-xl font-semibold text-[#e6c67f]`}
            aria-hidden="true"
          >
            {initial}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.full_name}</p>
            <p className="mt-0.5 text-[13px] text-zinc-400">{roleLabel}</p>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Main" className="space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/admin' || link.path === '/coordinator' || link.path === '/student'}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${FOCUS} ${
                    isActive
                      ? 'bg-[#d8b46a]/10 font-semibold text-[#e6c67f]'
                      : 'font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#d8b46a]' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                    <span>{link.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Public calendar shortcut */}
      <NavLink
        to="/events"
        className={`flex items-center gap-3 rounded-xl border border-zinc-800 px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-white ${FOCUS}`}
      >
        <CalendarDays className="h-4 w-4 shrink-0 text-zinc-500" />
        <span>Events calendar</span>
      </NavLink>
    </aside>
  );
};

export default Sidebar;