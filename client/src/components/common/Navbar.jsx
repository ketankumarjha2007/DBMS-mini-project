import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Bell, ChevronDown, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import api from '../../api/axios';

const ROLES = {
  admin: { path: '/admin', label: 'Admin Portal', name: 'Administrator', color: '#ff8fa3' },
  coordinator: { path: '/coordinator', label: 'Coordinator Hub', name: 'Coordinator', color: '#7cc4ff' },
  student: { path: '/student', label: 'Student Hub', name: 'Student', color: '#8fe0b0' },
};

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950';
const display = { fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif" };
const iconButton = `relative grid h-10 w-10 place-items-center rounded-full text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white ${focusRing}`;
const popover = 'absolute top-full z-50 overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-900 shadow-2xl shadow-black/60';

// The logo is a little entry ticket, the same shape as the one on the home page.
const LogoMark = () => (
  <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-6 transition-transform group-hover:rotate-0" aria-hidden="true">
    <path
      fill="#ffb454"
      d="M5 6h26a3 3 0 0 1 3 3v5a4 4 0 0 0 0 8v5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-5a4 4 0 0 0 0-8V9a3 3 0 0 1 3-3z"
    />
    <path d="M12 18.5l4.2 4.2L24.5 14" fill="none" stroke="#09090b" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Navbar = () => {
  const { user, isAuthenticated, logout, role } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  // Only one panel can be open: 'notifications' | 'account' | 'mobile' | null
  const [open, setOpen] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
    } else {
      // Don't leave one user's notifications around for the next.
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [isAuthenticated, pathname, fetchNotifications]);

  useEffect(() => setOpen(null), [pathname, search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => !e.target.closest('[data-nav-menu]') && setOpen(null);
    const onKeyDown = (e) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const markAsRead = async (ids) => {
    try {
      await Promise.all(ids.map((id) => api.patch(`/notifications/${id}/read`)));
    } catch (e) {
      console.error(e);
    } finally {
      fetchNotifications();
    }
  };

  const handleLogout = () => {
    setOpen(null);
    logout();
    navigate('/login');
  };

  const toggle = (name) => setOpen((current) => (current === name ? null : name));

  const account = ROLES[role] || ROLES.student;
  const initial = user?.full_name?.charAt(0)?.toUpperCase() || 'U';
  const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);
  const onClubs = pathname === '/events' && new URLSearchParams(search).get('view') === 'clubs';

  const links = [
    { to: '/events', label: 'Events', active: pathname.startsWith('/events') && !onClubs },
    { to: '/events?view=clubs', label: 'Clubs', active: onClubs },
    { to: '/verify', label: 'Verify certificate', active: pathname.startsWith('/verify') },
  ];

  const avatar = (
    <span
      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold text-zinc-950"
      style={{ ...display, backgroundColor: account.color }}
    >
      {initial}
    </span>
  );

  return (
    <nav
      aria-label="Main"
      className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-colors print:hidden ${
        scrolled || open === 'mobile' ? 'border-zinc-800 bg-zinc-950/90' : 'border-transparent bg-zinc-950'
      }`}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&display=swap');`}</style>

      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className={`group flex items-center gap-2.5 rounded-lg ${focusRing}`}>
          <LogoMark />
          <span className="text-xl font-extrabold tracking-tight text-white" style={display}>CampusEvents</span>
        </Link>

        <ul className="ml-8 hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                aria-current={link.active ? 'page' : undefined}
                className={`block rounded-full px-4 py-2 text-sm font-semibold transition-colors ${focusRing} ${
                  link.active ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <div data-nav-menu className="sm:relative">
                <button
                  type="button"
                  aria-label={`Notifications, ${unreadCount} unread`}
                  aria-expanded={open === 'notifications'}
                  onClick={() => toggle('notifications')}
                  className={iconButton}
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute right-0.5 top-0.5 flex h-[1.1rem] min-w-[1.1rem] items-center justify-center rounded-full border-2 border-zinc-950 bg-[#ffb454] px-0.5 text-[10px] font-black text-zinc-950">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {open === 'notifications' && (
                  <div className={`${popover} inset-x-3 mt-1 sm:left-auto sm:right-0 sm:mt-3 sm:w-96`}>
                    <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-5 py-4">
                      <h2 className="text-lg font-bold text-white" style={display}>Notifications</h2>
                      {unreadIds.length > 0 && (
                        <button type="button" onClick={() => markAsRead(unreadIds)} className={`rounded text-xs font-semibold text-zinc-400 hover:text-white ${focusRing}`}>
                          Mark all as read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p className="px-5 py-10 text-center text-sm text-zinc-400">You’re all caught up.</p>
                    ) : (
                      <ul className="max-h-96 divide-y divide-zinc-800 overflow-y-auto">
                        {notifications.slice(0, 10).map((n) => (
                          <li key={n.id}>
                            <button
                              type="button"
                              onClick={() => !n.is_read && markAsRead([n.id])}
                              className="flex w-full gap-3 px-5 py-4 text-left transition-colors hover:bg-zinc-800/70 focus:outline-none focus-visible:bg-zinc-800"
                            >
                              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.is_read ? 'bg-zinc-700' : 'bg-[#ffb454]'}`} />
                              <span className="min-w-0">
                                <span className={`block text-sm font-semibold ${n.is_read ? 'text-zinc-400' : 'text-white'}`}>
                                  {n.title}
                                  {!n.is_read && <span className="sr-only"> (unread)</span>}
                                </span>
                                <span className={`mt-0.5 block break-words text-xs leading-relaxed ${n.is_read ? 'text-zinc-500' : 'text-zinc-300'}`}>
                                  {n.message}
                                </span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <Link to={account.path} className={`hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-zinc-950 hover:bg-zinc-200 lg:flex ${focusRing}`}>
                <LayoutDashboard className="h-4 w-4" />
                {account.label}
              </Link>

              <div data-nav-menu className="relative hidden md:block">
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-expanded={open === 'account'}
                  onClick={() => toggle('account')}
                  className={`flex items-center gap-1 rounded-full border border-zinc-800 p-1 pr-2 hover:border-zinc-600 ${focusRing}`}
                >
                  {avatar}
                  <ChevronDown className={`h-4 w-4 text-zinc-400 transition-transform ${open === 'account' ? 'rotate-180' : ''}`} />
                </button>

                {open === 'account' && (
                  <div className={`${popover} right-0 mt-3 w-64`}>
                    <div className="border-b border-zinc-800 px-5 py-4">
                      <p className="truncate font-bold text-white">{user?.full_name || 'Your account'}</p>
                      {user?.email && <p className="truncate text-xs text-zinc-400">{user.email}</p>}
                      <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-zinc-300">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: account.color }} />
                        {account.name}
                      </p>
                    </div>
                    <div className="p-2">
                      <Link to={account.path} onClick={() => setOpen(null)} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-200 hover:bg-zinc-800 ${focusRing}`}>
                        <LayoutDashboard className="h-4 w-4 text-zinc-400" /> {account.label}
                      </Link>
                      <button type="button" onClick={handleLogout} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 ${focusRing}`}>
                        <LogOut className="h-4 w-4" /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className={`rounded-full px-4 py-2 text-sm font-semibold text-zinc-300 hover:text-white ${focusRing}`}>
                Sign in
              </Link>
              <Link to="/register" className={`rounded-full bg-white px-5 py-2 text-sm font-bold text-zinc-950 hover:bg-zinc-200 ${focusRing}`}>
                Create account
              </Link>
            </div>
          )}

          <button
            type="button"
            data-nav-menu
            aria-label={open === 'mobile' ? 'Close menu' : 'Open menu'}
            aria-expanded={open === 'mobile'}
            onClick={() => toggle('mobile')}
            className={`${iconButton} md:hidden`}
          >
            {open === 'mobile' ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open === 'mobile' && (
        <div data-nav-menu className="absolute inset-x-0 top-full max-h-[calc(100vh-4.5rem)] overflow-y-auto border-b border-zinc-800 bg-zinc-950 px-4 pb-6 shadow-2xl shadow-black md:hidden">
          <ul className="divide-y divide-zinc-800">
            {links.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  onClick={() => setOpen(null)}
                  aria-current={link.active ? 'page' : undefined}
                  className={`block py-4 text-2xl font-bold ${link.active ? 'text-white' : 'text-zinc-500'}`}
                  style={display}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {isAuthenticated ? (
            <div className="mt-4 border-t border-zinc-800 pt-4">
              <div className="flex items-center gap-3">
                {avatar}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">{user?.full_name || 'Your account'}</p>
                  <p className="text-xs text-zinc-400">{account.name}</p>
                </div>
              </div>
              <Link to={account.path} onClick={() => setOpen(null)} className="mt-4 block rounded-full bg-white py-3 text-center text-sm font-bold text-zinc-950">
                {account.label}
              </Link>
              <button type="button" onClick={handleLogout} className="mt-2 w-full py-3 text-sm font-semibold text-rose-400">
                Sign out
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link to="/login" onClick={() => setOpen(null)} className="rounded-full border border-zinc-700 py-3 text-center text-sm font-bold text-zinc-200">
                Sign in
              </Link>
              <Link to="/register" onClick={() => setOpen(null)} className="rounded-full bg-white py-3 text-center text-sm font-bold text-zinc-950">
                Create account
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;