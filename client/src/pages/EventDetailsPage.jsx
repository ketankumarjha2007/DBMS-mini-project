import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Calendar, Clock, MapPin, ArrowLeft, CheckCircle2, AlertCircle, QrCode
} from 'lucide-react';
import api from '../api/axios';
import QRPassModal from '../components/common/QRPassModal';
import { formatFullDate, formatTimeRange } from '../utils/dateUtils';

const TICK_COUNT = 40;
const DISPLAY = "font-['Bricolage_Grotesque',ui-sans-serif,system-ui,sans-serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';

const EventDetailsPage = () => {
  const { id } = useParams();
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', type: '' });
  const [mounted, setMounted] = useState(false);

  // Post-registration modal
  const [passData, setPassData] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    fetchEventDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Drives the one-time entrance (ticket slide-in, seat ticks filling)
  useEffect(() => {
    if (loading || !event) {
      setMounted(false);
      return undefined;
    }
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, [loading, event]);

  const fetchEventDetails = async (silent = false) => {
    if (!silent) setLoading(true);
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
        fetchEventDetails(true); // silent refresh so the page doesn't flash to a loader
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
      <div className="bg-zinc-950">
        <div className="mx-auto max-w-5xl px-4 pb-16 pt-12" aria-busy="true" aria-label="Loading event details">
          <div className="h-80 animate-pulse rounded-3xl bg-zinc-900" />
          <div className="mt-10 h-4 max-w-xl animate-pulse rounded-lg bg-zinc-900" />
          <div className="mt-3 h-4 max-w-sm animate-pulse rounded-lg bg-zinc-900" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="bg-zinc-950">
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <h1 className={`${DISPLAY} mb-2 text-3xl font-extrabold text-white`}>We couldn't find this event</h1>
          <p className="mb-6 text-sm text-zinc-400">It may have been removed, or it hasn't been approved yet.</p>
          <Link
            to="/events"
            className={`inline-block rounded-xl bg-[#eceaff] px-5 py-3 text-sm font-bold text-[#14152e] transition hover:bg-white ${FOCUS}`}
          >
            Browse events
          </Link>
        </div>
      </div>
    );
  }

  const registeredCount = parseInt(event.registered_count || 0, 10);
  const maxCapacity = parseInt(event.max_capacity || 100, 10);
  const seatsRemaining = Math.max(0, maxCapacity - registeredCount);

  const deadlinePassed =
    event.registration_deadline && new Date() > new Date(event.registration_deadline);

  const isRegistrationClosed =
    event.status === 'completed' ||
    event.status === 'cancelled' ||
    seatsRemaining === 0 ||
    deadlinePassed;

  let closedReason = 'Registration is closed';
  if (event.status === 'cancelled') closedReason = 'This event was cancelled';
  else if (event.status === 'completed') closedReason = 'This event has ended';
  else if (seatsRemaining === 0) closedReason = 'All seats are taken';
  else if (deadlinePassed) closedReason = 'The registration deadline has passed';

  // Seat meter: every tick is an equal slice of total capacity
  let filledTicks = registeredCount > 0
    ? Math.max(1, Math.round((registeredCount / maxCapacity) * TICK_COUNT))
    : 0;
  filledTicks = Math.min(filledTicks, seatsRemaining === 0 ? TICK_COUNT : TICK_COUNT - 1);

  const hasFee = parseFloat(event.registration_fee) > 0;

  const solidBtn = `flex w-full items-center justify-center gap-2 rounded-2xl bg-[#14152e] px-4 py-3.5 text-[15px] font-bold text-[#eceaff] transition hover:bg-[#3338e6] active:translate-y-px disabled:cursor-progress disabled:opacity-55 ${FOCUS}`;

  const renderAction = () => {
    if (event.is_registered) {
      return (
        <div className="mt-auto flex flex-col gap-2.5">
          <p className="flex items-center gap-2 text-sm font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            <span>Your seat is confirmed</span>
          </p>
          <Link to="/student/registrations" className={solidBtn}>
            <QrCode className="h-4 w-4" />
            <span>View QR pass</span>
          </Link>
          {passData && !showQRModal && (
            <button
              type="button"
              onClick={() => setShowQRModal(true)}
              className={`p-2 text-sm font-semibold text-[#14152e] underline underline-offset-4 ${FOCUS}`}
            >
              Show pass here
            </button>
          )}
        </div>
      );
    }

    if (isRegistrationClosed) {
      return (
        <p className="mt-auto rounded-2xl border-2 border-dashed border-[#14152e]/35 px-4 py-3.5 text-sm font-semibold leading-snug">
          {closedReason}
        </p>
      );
    }

    if (!isAuthenticated) {
      return (
        <Link to="/login" className={`${solidBtn} mt-auto`}>
          Sign in to register
        </Link>
      );
    }

    if (role !== 'student') {
      return (
        <p className="mt-auto rounded-2xl border-2 border-dashed border-[#14152e]/35 px-4 py-3.5 text-sm font-semibold leading-snug">
          Registration needs a student account. You're signed in as {role}.
        </p>
      );
    }

    return (
      <button type="button" onClick={handleRegister} disabled={registering} className={`${solidBtn} mt-auto`}>
        {registering ? 'Booking your seat…' : 'Book my seat'}
      </button>
    );
  };

  const notch = 'absolute h-7 w-7 rounded-full bg-zinc-950';

  return (
    <div className="bg-zinc-950 text-zinc-200">
      <div className="mx-auto max-w-5xl px-4 pb-20 pt-8">
        <Link
          to="/events"
          className={`mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-400 transition hover:text-white ${FOCUS}`}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All events</span>
        </Link>

        {/* The ticket */}
        <article
          className={`grid grid-cols-1 overflow-hidden rounded-3xl shadow-[0_40px_80px_-40px_rgba(51,56,230,0.6)] transition duration-500 ease-out motion-reduce:transition-none md:grid-cols-[minmax(0,1fr)_19.5rem] ${
            mounted ? 'translate-y-0 opacity-100' : 'translate-y-3.5 opacity-0'
          }`}
        >
          {/* Main body */}
          <div className="flex min-w-0 flex-col gap-7 bg-[#3338e6] px-6 pb-8 pt-7 text-white md:px-10 md:pb-10 md:pt-9">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-white/15 px-3.5 py-1 text-[13px] font-semibold">
                {event.club_name}{event.club_code ? ` (${event.club_code})` : ''}
              </span>
              {event.category_name && (
                <span className="text-sm text-white/75">{event.category_name}</span>
              )}
            </div>

            <h1
              className={`${DISPLAY} break-words text-4xl font-extrabold leading-none tracking-tighter [text-wrap:balance] sm:text-5xl lg:text-6xl`}
            >
              {event.title}
            </h1>

            <dl className="mt-auto grid grid-cols-1 gap-5 border-t border-white/30 pt-6 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="flex items-center gap-1.5 text-[13px] text-white/70">
                  <Calendar className="h-3.5 w-3.5" /> Date
                </dt>
                <dd className="mt-1 font-semibold leading-snug">{formatFullDate(event.event_date)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[13px] text-white/70">
                  <Clock className="h-3.5 w-3.5" /> Time
                </dt>
                <dd className="mt-1 font-semibold leading-snug">
                  {formatTimeRange(event.start_time, event.end_time)}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[13px] text-white/70">
                  <MapPin className="h-3.5 w-3.5" /> Venue
                </dt>
                <dd className="mt-1 font-semibold leading-snug">
                  {event.venue_name}
                  {event.building && (
                    <span className="mt-0.5 block text-sm font-normal text-white/75">{event.building}</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {/* Stub */}
          <aside className="relative flex flex-col gap-7 border-t-2 border-dashed border-[#14152e]/30 bg-[#eceaff] px-6 pb-7 pt-8 text-[#14152e] md:border-l-2 md:border-t-0 md:px-7 md:py-8">
            {/* perforation notches: sides on mobile, top/bottom on desktop */}
            <span
              aria-hidden="true"
              className={`${notch} -left-3.5 -top-[15px] md:-left-[15px] md:-top-3.5 md:right-auto`}
            />
            <span
              aria-hidden="true"
              className={`${notch} -right-3.5 -top-[15px] md:-bottom-3.5 md:-left-[15px] md:right-auto md:top-auto`}
            />

            {event.is_registered && (
              <div
                aria-hidden="true"
                className={`${DISPLAY} absolute right-5 top-5 -rotate-[8deg] rounded-lg border-2 border-[#3338e6] px-3 py-1 text-sm font-extrabold text-[#3338e6] transition duration-300 delay-500 motion-reduce:transition-none ${
                  mounted ? 'scale-100 opacity-100' : 'scale-[1.8] opacity-0'
                }`}
              >
                Registered
              </div>
            )}

            <div>
              <span className="text-[13px] font-semibold text-[#14152e]/60">Entry</span>
              <strong className={`${DISPLAY} block text-4xl font-extrabold leading-none tracking-tight`}>
                {hasFee ? `₹${event.registration_fee}` : 'Free'}
              </strong>
            </div>

            <div>
              <div className="mb-2.5 flex items-baseline justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#14152e]/60">Seats left</span>
                <span
                  className={`${DISPLAY} text-xl font-extrabold ${seatsRemaining === 0 ? 'text-rose-700' : ''}`}
                >
                  {seatsRemaining === 0 ? 'None' : seatsRemaining}
                  <small className="ml-1 font-sans text-xs font-medium text-[#14152e]/60">of {maxCapacity}</small>
                </span>
              </div>
              <div
                role="img"
                aria-label={`${registeredCount} of ${maxCapacity} seats booked`}
                className="grid h-6 grid-cols-[repeat(40,minmax(0,1fr))] gap-[2px]"
              >
                {Array.from({ length: TICK_COUNT }, (_, i) => {
                  const filled = i < filledTicks;
                  return (
                    <span
                      key={i}
                      style={filled ? { transitionDelay: `${350 + i * 14}ms` } : undefined}
                      className={`origin-bottom rounded-[1px] ${
                        filled
                          ? `bg-[#3338e6] transition duration-300 ease-out motion-reduce:transition-none ${
                              mounted ? 'scale-y-100 opacity-100' : 'scale-y-[0.2] opacity-0'
                            }`
                          : 'bg-[#14152e]/15'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {renderAction()}
          </aside>
        </article>

        {/* Feedback */}
        {feedback.text && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-5 flex items-start gap-2.5 rounded-xl border-l-4 px-4 py-3.5 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-400 bg-emerald-400/10 text-emerald-300'
                : 'border-rose-400 bg-rose-400/10 text-rose-300'
            }`}
          >
            {feedback.type === 'success'
              ? <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0" />
              : <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Details */}
        <section className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_16rem] md:gap-12">
          <div>
            <h2 className={`${DISPLAY} mb-4 text-2xl font-bold tracking-tight text-white`}>About this event</h2>
            <p className="max-w-[66ch] whitespace-pre-line break-words text-base leading-7 text-zinc-300">
              {event.description}
            </p>
          </div>

          <dl className="self-start border-t-2 border-[#3338e6]">
            <div className="border-b border-white/10 py-3.5">
              <dt className="text-[13px] text-zinc-400">Hosted by</dt>
              <dd className="mt-0.5 font-semibold text-white">{event.club_name}</dd>
            </div>
            {event.registration_deadline && (
              <div className="border-b border-white/10 py-3.5">
                <dt className="text-[13px] text-zinc-400">Register by</dt>
                <dd className="mt-0.5 font-semibold text-white">{formatFullDate(event.registration_deadline)}</dd>
              </div>
            )}
            <div className="border-b border-white/10 py-3.5">
              <dt className="text-[13px] text-zinc-400">Booked so far</dt>
              <dd className="mt-0.5 font-semibold text-white">{registeredCount} of {maxCapacity} seats</dd>
            </div>
          </dl>
        </section>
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