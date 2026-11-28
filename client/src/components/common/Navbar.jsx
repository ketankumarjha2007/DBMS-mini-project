import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Calendar, Bell, User, LogOut, LayoutDashboard, Shield, 
  Menu, X, CheckCircle, ExternalLink, Ticket, Award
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
    <nav className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 bg-[#090F20]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#6957F5] to-[#17B890] p-[2px] shadow-lg shadow-[#6957F5]/25 group-hover:scale-105 transition-transform duration-200">
                <div className="w-full h-full bg-[#090F20] rounded-[10px] flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-[#6957F5]" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1">
                  campus<span className="text-[#6957F5]">Events</span>
                </span>
                <span className="text-[10px] tracking-wider text-slate-400 font-medium hidden sm:inline">
                  ONE CAMPUS. EVERY EVENT.
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/events" 
              className={`text-sm font-medium transition-colors ${
                location.pathname === '/events' ? 'text-[#6957F5]' : 'text-slate-300 hover:text-white'
              }`}
            >
              Explore Events
            </Link>
            <Link 
              to="/verify" 
              className={`text-sm font-medium transition-colors ${
                location.pathname.startsWith('/verify') ? 'text-[#6957F5]' : 'text-slate-300 hover:text-white'
              }`}
            >
              Verify Certificate
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-4 pl-4 border-l border-slate-800">
                
                {/* Notifications Bell */}
                <div className="relative">
                  <button 
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    className="p-2 text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-lg relative transition-colors"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-[#6957F5] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 glass-panel rounded-xl shadow-2xl p-3 border border-slate-700/80 z-50">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Notifications</span>
                        <span className="text-[10px] text-slate-400">{unreadCount} unread</span>
                      </div>
                      <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/60 mt-1">
                        {notifications.length === 0 ? (
                          <div className="py-6 text-center text-xs text-slate-400">No notifications yet</div>
                        ) : (
                          notifications.slice(0, 5).map(n => (
                            <div 
                              key={n.id} 
                              onClick={() => handleMarkAsRead(n.id)}
                              className={`py-2 px-1 text-xs cursor-pointer hover:bg-slate-800/40 rounded transition-colors ${!n.is_read ? 'font-medium text-white' : 'text-slate-400'}`}
                            >
                              <div className="flex items-start justify-between gap-1">
                                <span className="font-semibold text-slate-200">{n.title}</span>
                                {!n.is_read && <span className="w-1.5 h-1.5 rounded-full bg-[#17B890] mt-1 shrink-0" />}
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard Shortcut Button */}
                <Link
                  to={getDashboardLink()}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#6957F5]/10 border border-[#6957F5]/30 text-xs font-semibold text-[#8B7DFC] hover:bg-[#6957F5]/20 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#6957F5]" />
                  <span>{role === 'admin' ? 'Admin Portal' : role === 'coordinator' ? 'Coordinator Hub' : 'My Student Hub'}</span>
                </Link>

                {/* User Avatar & Logout */}
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#6957F5] to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow">
                    {user?.full_name?.charAt(0) || 'U'}
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                    title="Sign Out"
                    className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800/50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#6957F5] hover:bg-[#5B48EE] text-white shadow-lg shadow-[#6957F5]/25 transition-all duration-200 hover:scale-[1.02]"
                >
                  Register as Student
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-300 hover:text-white rounded-lg focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-b border-slate-800 px-4 pt-2 pb-4 space-y-3">
          <Link
            to="/events"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-300 hover:text-white py-1"
          >
            Explore Events
          </Link>
          <Link
            to="/verify"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-300 hover:text-white py-1"
          >
            Verify Certificate
          </Link>
          {isAuthenticated ? (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <Link
                to={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-semibold text-[#6957F5] py-1"
              >
                Go to Dashboard ({role})
              </Link>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                  navigate('/login');
                }}
                className="block text-sm text-red-400 py-1"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 text-sm font-medium text-slate-300"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 text-sm font-semibold rounded-lg bg-[#6957F5] text-white"
              >
                Student Registration
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
