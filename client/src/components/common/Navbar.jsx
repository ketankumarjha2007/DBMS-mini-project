import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Calendar, Bell, User, LogOut, LayoutDashboard, Shield, 
  Menu, X, CheckCircle, ExternalLink, Ticket, Award, Check
} from 'lucide-react';
import api from '../../api/axios';

const Navbar = () => {
  const { user, isAuthenticated, logout, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
    }
  }, [isAuthenticated, location.pathname]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch {
      // silently handle
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const getDashboardLink = () => {
    if (role === 'admin') return '/admin';
    if (role === 'coordinator') return '/coordinator';
    return '/student';
  };

  return (
    <nav className="sticky top-0 z-50 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-700 flex items-center justify-center text-zinc-100 group-hover:border-zinc-500 transition-colors">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight text-white">
                  campus<span className="text-zinc-400 font-semibold">Events</span>
                </span>
                <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium hidden sm:inline">
                  Campus Event Operations
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/events" 
              className={`text-sm font-medium transition-colors ${
                location.pathname === '/events' ? 'text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Explore Events
            </Link>
            <Link 
              to="/verify" 
              className={`text-sm font-medium transition-colors ${
                location.pathname.startsWith('/verify') ? 'text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Verify Certificate
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-4 border-l border-zinc-800">
                
                {/* Notifications Bell */}
                <div className="relative">
                  <button 
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-800/80 rounded-lg relative transition-colors"
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-amber-500 text-zinc-950 text-[10px] font-black rounded-full flex items-center justify-center shadow-md">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {/* High-Contrast Professional Notifications Popover */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-88 sm:w-96 bg-zinc-900 rounded-xl shadow-2xl p-4 border border-zinc-700 z-50">
                      <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white uppercase tracking-wider">Notifications</span>
                          {unreadCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              {unreadCount} new
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-zinc-400 font-medium">Activity Feed</span>
                      </div>
                      
                      <div className="max-h-72 overflow-y-auto space-y-2 mt-3 pr-1">
                        {notifications.length === 0 ? (
                          <div className="py-8 text-center text-xs text-zinc-400 bg-zinc-950/60 rounded-lg border border-zinc-800">
                            No notifications at this time
                          </div>
                        ) : (
                          notifications.slice(0, 6).map((n) => (
                            <div 
                              key={n.id} 
                              onClick={() => handleMarkAsRead(n.id)}
                              className={`p-3 text-xs cursor-pointer rounded-lg transition-all ${
                                !n.is_read 
                                  ? 'bg-amber-500/10 border-l-4 border-amber-400 hover:bg-amber-500/15' 
                                  : 'bg-zinc-950/70 border border-zinc-800/80 hover:bg-zinc-800/60 text-zinc-400'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className={`font-semibold ${!n.is_read ? 'text-amber-200' : 'text-zinc-200'}`}>
                                  {n.title}
                                </span>
                                {!n.is_read ? (
                                  <span className="w-2 h-2 rounded-full bg-amber-400 mt-1 shrink-0" title="Unread" />
                                ) : (
                                  <Check className="w-3.5 h-3.5 text-zinc-600 mt-0.5 shrink-0" />
                                )}
                              </div>
                              <p className={`text-[11px] mt-1 leading-relaxed ${!n.is_read ? 'text-zinc-300' : 'text-zinc-400'}`}>
                                {n.message}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard Link */}
                <Link
                  to={getDashboardLink()}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{role === 'admin' ? 'Admin Portal' : role === 'coordinator' ? 'Coordinator Hub' : 'Student Hub'}</span>
                </Link>

                {/* User Avatar & Logout */}
                <div className="flex items-center gap-2 pl-2">
                  <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-200">
                    {user?.full_name?.charAt(0) || 'U'}
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                    title="Sign Out"
                    className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-zinc-900 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 transition-colors shadow-sm"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-zinc-300 hover:text-white rounded-lg focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-zinc-950 border-b border-zinc-800 px-4 pt-2 pb-4 space-y-3">
          <Link
            to="/events"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-zinc-300 hover:text-white py-1"
          >
            Explore Events
          </Link>
          <Link
            to="/verify"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-zinc-300 hover:text-white py-1"
          >
            Verify Certificate
          </Link>
          {isAuthenticated ? (
            <div className="pt-2 border-t border-zinc-800 space-y-2">
              <Link
                to={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-semibold text-white py-1"
              >
                Go to Dashboard ({role})
              </Link>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                  navigate('/login');
                }}
                className="block text-sm text-rose-400 py-1"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-zinc-800 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 text-sm font-medium text-zinc-300"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 text-sm font-semibold rounded-lg bg-white text-zinc-950"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
