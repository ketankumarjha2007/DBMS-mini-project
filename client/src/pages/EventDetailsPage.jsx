import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, Clock, MapPin, Users, Building, ShieldCheck, 
  ArrowLeft, CheckCircle2, AlertCircle, QrCode, Tag, Sparkles
} from 'lucide-react';
import api from '../api/axios';
import QRPassModal from '../components/common/QRPassModal';
import { formatFullDate, formatTimeRange } from '../utils/dateUtils';

const EventDetailsPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', type: '' });

  // Post-registration modal
  const [passData, setPassData] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/events/${id}`);
      if (res.data.success) {
        setEvent(res.data.event);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (role !== 'student') {
      setFeedback({ text: 'Only verified student accounts can enroll in campus events.', type: 'error' });
      return;
    }

    setRegistering(true);
    setFeedback({ text: '', type: '' });

    try {
      const res = await api.post('/registrations', {
        event_id: parseInt(id, 10)
      });

      if (res.data.success) {
        setFeedback({ text: res.data.message || 'Seat confirmed successfully!', type: 'success' });
        
        // Pass info into the QR Pass Modal
        setPassData({
          ...res.data.registration,
          event_title: event.title,
          club_name: event.club_name,
          event_date: event.event_date,
          start_time: event.start_time,
          venue_name: event.venue_name,
          building: event.building
        });
        setShowQRModal(true);
        fetchEventDetails();
      }
    } catch (err) {
      setFeedback({ 
        text: err.response?.data?.message || 'Registration failed. Check seating availability.', 
        type: 'error' 
      });
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center text-zinc-500 text-xs">
        Loading event details...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto p-16 text-center bg-zinc-900 rounded-2xl border border-zinc-800 space-y-3">
        <h2 className="text-lg font-bold text-white">Event Not Found</h2>
        <p className="text-xs text-zinc-400">The requested event could not be found or has not yet been approved.</p>
        <Link to="/events" className="inline-block px-4 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold">
          Back to Events
        </Link>
      </div>
    );
  }

  const registeredCount = parseInt(event.registered_count || 0, 10);
  const maxCapacity = parseInt(event.max_capacity || 100, 10);
  const seatsRemaining = Math.max(0, maxCapacity - registeredCount);
  const fillPercentage = Math.min(100, Math.round((registeredCount / maxCapacity) * 100));

  const isRegistrationClosed = event.status === 'completed' || 
                               event.status === 'cancelled' || 
                               seatsRemaining === 0 ||
                               (event.registration_deadline && new Date() > new Date(event.registration_deadline));

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 py-8 bg-zinc-950">
      
      {/* Back Link */}
      <Link to="/events" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Events Calendar</span>
      </Link>

      {/* Main Card */}
      <div className="bg-zinc-900 rounded-2xl p-6 sm:p-8 border border-zinc-800 shadow-xl space-y-6">
        
        {/* Meta Header */}
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-300 border border-zinc-700">
              {event.club_name} ({event.club_code})
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium text-zinc-400 bg-zinc-950 border border-zinc-800">
              {event.category_name}
            </span>
            {event.is_registered && (
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>You are Registered</span>
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-white">{event.title}</h1>
        </div>

        {/* Quick Details Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-semibold text-zinc-500">Event Date</p>
              <p className="font-semibold text-white mt-0.5">{formatFullDate(event.event_date)}</p>
              <p className="text-zinc-400 text-[11px]">{formatTimeRange(event.start_time, event.end_time)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-semibold text-zinc-500">Location</p>
              <p className="font-semibold text-white mt-0.5 truncate">{event.venue_name}</p>
              <p className="text-zinc-400 text-[11px] truncate">{event.building}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-semibold text-zinc-500">Seating Capacity</p>
              <p className={`font-semibold ${seatsRemaining === 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {seatsRemaining === 0 ? 'Sold Out' : `${seatsRemaining} seats remaining`}
              </p>
              <p className="text-zinc-400 text-[11px]">{registeredCount} of {maxCapacity} booked</p>
            </div>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback.text && (
          <div className={`p-4 rounded-xl text-xs flex items-center gap-2 ${
            feedback.type === 'success' 
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
              : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
          }`}>
            {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Description */}
        <div className="space-y-3 pt-2">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Building className="w-4 h-4 text-zinc-400" />
            <span>Event Overview & Deliverables</span>
          </h2>
          <div className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line bg-zinc-950/60 rounded-xl p-5 border border-zinc-800">
            {event.description}
          </div>
        </div>

        {/* Registration CTA Section */}
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs text-zinc-400">Entry Registration:</span>
            <p className="text-xl font-bold text-white">
              {parseFloat(event.registration_fee) > 0 ? `₹${event.registration_fee}` : 'Free Entry'}
            </p>
          </div>

          <div>
            {event.is_registered ? (
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Pass Confirmed</span>
                </div>
                <Link
                  to="/student/registrations"
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold transition"
                >
                  View QR Pass
                </Link>
              </div>
            ) : isRegistrationClosed ? (
              <div className="px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs font-semibold">
                Registration Closed
              </div>
            ) : isAuthenticated ? (
              role === 'student' ? (
                <button
                  onClick={handleRegister}
                  disabled={registering}
                  className="px-6 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
                >
                  {registering ? 'Booking Seat...' : 'Register for Event'}
                </button>
              ) : (
                <div className="text-xs text-zinc-500 italic">
                  Logged in as {role} (Student account required to register)
                </div>
              )
            ) : (
              <Link
                to="/login"
                className="px-6 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs text-center block shadow-sm transition"
              >
                Sign In to Register
              </Link>
            )}
          </div>
        </div>

      </div>

      {/* QR Pass Modal */}
      {passData && (
        <QRPassModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          passData={passData}
        />
      )}
    </div>
  );
};

export default EventDetailsPage;
