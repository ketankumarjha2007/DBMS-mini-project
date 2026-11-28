import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, Clock, MapPin, Users, ShieldCheck, Tag, CheckCircle2, 
  AlertCircle, ArrowLeft, QrCode, Building, User, Mail, DollarSign 
} from 'lucide-react';
import api from '../api/axios';
import QRPassModal from '../components/common/QRPassModal';

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, role } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // QR Modal
  const [showQRModal, setShowQRModal] = useState(false);
  const [passData, setPassData] = useState(null);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/events/${id}`);
      if (res.data.success) {
        setEvent(res.data.event);
        if (res.data.event.isUserRegistered && res.data.event.userRegistration) {
          setPassData({
            ...res.data.event.userRegistration,
            event_title: res.data.event.title,
            club_name: res.data.event.club_name,
            event_date: res.data.event.event_date,
            start_time: res.data.event.start_time,
            venue_name: res.data.event.venue_name,
            building: res.data.event.building
          });
        }
      }
    } catch (err) {
      setError('Event not found or failed to load.');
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
      setError('Only student accounts can register for campus events.');
      return;
    }

    setRegistering(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.post('/registrations', { event_id: id });
      if (res.data.success) {
        setSuccessMsg('Registration confirmed successfully! Your digital QR pass is ready.');
        setPassData(res.data.registration);
        setShowQRModal(true);
        fetchEventDetails();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete registration.');
    } finally {
      setRegistering(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!window.confirm('Are you sure you want to cancel your registration for this event?')) return;
    try {
      if (event.userRegistration?.id) {
        await api.delete(`/registrations/${event.userRegistration.id}`);
        setSuccessMsg('Your registration has been cancelled.');
        fetchEventDetails();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel registration.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-400">
        Loading event details...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Event Not Found</h2>
        <Link to="/events" className="inline-block px-4 py-2 rounded-xl bg-[#6957F5] text-white text-xs font-semibold">
          Return to Events
        </Link>
      </div>
    );
  }

  const isFull = event.registered_count >= event.max_capacity;
  const isPast = new Date(event.event_date) < new Date();
  const isDeadlinePassed = new Date(event.registration_deadline) < new Date();
  const seatsRemaining = Math.max(0, event.max_capacity - event.registered_count);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back button */}
      <Link to="/events" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Events Catalog</span>
      </Link>

      {/* Main Event Showcase Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#6957F5]/20 text-[#8B7DFC] border border-[#6957F5]/40">
              {event.club_name}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
              {event.category_name}
            </span>
            {event.approval_status === 'approved' && (
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#17B890]/20 text-[#17B890] border border-[#17B890]/40 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Dean Approved</span>
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {event.title}
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
            {event.description}
          </p>

          {/* Logistics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800/80">
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <div className="p-2.5 rounded-xl bg-[#6957F5]/15 text-[#6957F5] shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Date & Time</p>
                <p className="font-semibold text-white">{new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                <p className="text-slate-400">{event.start_time?.substring(0, 5)} - {event.end_time?.substring(0, 5)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-300">
              <div className="p-2.5 rounded-xl bg-[#17B890]/15 text-[#17B890] shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Campus Venue</p>
                <p className="font-semibold text-white">{event.venue_name}</p>
                <p className="text-slate-400">{event.building} • {event.floor_level || 'Ground'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-300">
              <div className="p-2.5 rounded-xl bg-purple-500/15 text-purple-400 shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Capacity & Seats</p>
                <p className="font-semibold text-white">{event.registered_count} / {event.max_capacity} Registered</p>
                <p className={`font-semibold ${seatsRemaining === 0 ? 'text-red-400' : 'text-[#17B890]'}`}>
                  {seatsRemaining === 0 ? 'No Seats Remaining' : `${seatsRemaining} Seats Available`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications / Alerts */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-[#17B890]/10 border border-[#17B890]/30 text-[#17B890] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Registration Action Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column: Venue Facilities & Rules */}
        <div className="md:col-span-2 glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Building className="w-4 h-4 text-[#6957F5]" />
            <span>Venue Information & Facilities</span>
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {event.facilities || 'Air-conditioned auditorium with projector and high-speed Wi-Fi.'}
          </p>

          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider pt-2">Attendance & Certificate Policy</h4>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            <li>Students must scan their digital QR entry pass with the club coordinator at the venue.</li>
            <li>Attendance is verified in real-time in the campusEvents database.</li>
            <li>Official participation certificates are strictly issued to PRESENT attendees.</li>
          </ul>
        </div>

        {/* Right Column: Registration CTA Widget */}
        <div className="glass-card rounded-2xl p-6 border border-slate-700/80 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Registration Status</span>
            
            <div className="mt-2">
              {event.isUserRegistered ? (
                <div className="p-3 rounded-xl bg-[#17B890]/15 border border-[#17B890]/40 text-[#17B890] text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>You are Registered!</span>
                </div>
              ) : isPast ? (
                <div className="p-3 rounded-xl bg-slate-800 text-slate-400 text-xs font-semibold">
                  This event has already concluded.
                </div>
              ) : isFull ? (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold">
                  Event capacity is completely full.
                </div>
              ) : isDeadlinePassed ? (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-semibold">
                  Registration deadline has passed.
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#6957F5]/10 border border-[#6957F5]/30 text-[#8B7DFC] text-xs font-semibold">
                  Seats open! Instant digital QR pass generated upon confirmation.
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            {event.isUserRegistered ? (
              <>
                <button
                  onClick={() => setShowQRModal(true)}
                  className="w-full py-3 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#6957F5]/25 transition"
                >
                  <QrCode className="w-4 h-4" />
                  <span>View Entry QR Pass</span>
                </button>
                {!isPast && (
                  <button
                    onClick={handleCancelRegistration}
                    className="w-full py-2 rounded-xl text-red-400 hover:bg-red-500/10 text-xs font-semibold transition"
                  >
                    Cancel Registration
                  </button>
                )}
              </>
            ) : !isAuthenticated ? (
              <Link
                to="/login"
                className="w-full py-3 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white font-bold text-xs text-center block shadow-lg shadow-[#6957F5]/25 transition"
              >
                Sign In to Register
              </Link>
            ) : (
              <button
                onClick={handleRegister}
                disabled={registering || isFull || isPast || isDeadlinePassed}
                className="w-full py-3 rounded-xl bg-[#17B890] hover:bg-[#139B78] text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#17B890]/25 transition disabled:opacity-50"
              >
                {registering ? (
                  <span>Reserving Seat...</span>
                ) : isFull ? (
                  <span>Capacity Full</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Register Now (Free)</span>
                  </>
                )}
              </button>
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
