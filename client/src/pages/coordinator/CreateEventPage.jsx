import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../api/axios';

const DISPLAY = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b46a]';

const INPUT =
  'w-full rounded-xl border border-stone-800 bg-stone-900 px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 [color-scheme:dark] transition focus:border-[#d8b46a] focus:outline-none focus:ring-2 focus:ring-[#d8b46a]/30';
const LABEL = 'mb-1.5 block text-[13px] font-semibold text-zinc-300';

const to12h = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':');
  const hour = parseInt(h, 10);
  if (Number.isNaN(hour)) return '';
  return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
};

const prettyDate = (d) => {
  if (!d) return '';
  const date = new Date(`${d}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

const CreateEventPage = () => {
  const navigate = useNavigate();

  const [clubs, setClubs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    club_id: '',
    category_id: '',
    venue_id: '',
    event_date: '',
    start_time: '10:00',
    end_time: '13:00',
    registration_deadline: '',
    max_capacity: 60,
    registration_fee: 0.00
  });

  useEffect(() => {
    fetchFormMetadata();
  }, []);

  const fetchFormMetadata = async () => {
    try {
      const [clubRes, catRes, venueRes] = await Promise.all([
        api.get('/clubs'),
        api.get('/categories'),
        api.get('/venues')
      ]);

      if (clubRes.data.success) {
        setClubs(clubRes.data.clubs || []);
        if (clubRes.data.clubs.length > 0) {
          setFormData(prev => ({ ...prev, club_id: clubRes.data.clubs[0].id }));
        }
      }
      if (catRes.data.success) {
        setCategories(catRes.data.categories || []);
        if (catRes.data.categories.length > 0) {
          setFormData(prev => ({ ...prev, category_id: catRes.data.categories[0].id }));
        }
      }
      if (venueRes.data.success) {
        setVenues(venueRes.data.venues || []);
        if (venueRes.data.venues.length > 0) {
          setFormData(prev => ({ ...prev, venue_id: venueRes.data.venues[0].id }));
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const todayStr = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.club_id) {
      setError('Please select or register a club first.');
      return;
    }

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Event title and description are required.');
      return;
    }

    if (!formData.event_date || formData.event_date < todayStr) {
      setError('Event date cannot be in the past. Please choose today or a future date.');
      return;
    }

    if (formData.event_date === todayStr && formData.start_time) {
      const startDt = new Date(`${formData.event_date}T${formData.start_time}:00`);
      if (startDt < new Date()) {
        setError('Event start time cannot be in the past.');
        return;
      }
    }

    if (formData.end_time <= formData.start_time) {
      setError('End time must be after start time.');
      return;
    }

    const cap = parseInt(formData.max_capacity, 10);
    if (Number.isNaN(cap) || cap < 1) {
      setError('Seats available must be at least 1.');
      return;
    }

    if (venue && cap > Number(venue.capacity)) {
      setError(`Event capacity (${cap}) cannot exceed ${venue.venue_name}'s maximum capacity of ${venue.capacity} seats.`);
      return;
    }

    if (parseFloat(formData.registration_fee || 0) < 0) {
      setError('Entry fee cannot be negative.');
      return;
    }

    const deadlineValue = formData.registration_deadline
      ? formData.registration_deadline.replace('T', ' ').slice(0, 19)
      : `${formData.event_date} 09:00:00`;

    const deadlineDt = new Date(deadlineValue.replace(' ', 'T'));
    const eventEndDt = new Date(`${formData.event_date}T${formData.end_time}:00`);
    if (Number.isNaN(deadlineDt.getTime())) {
      setError('Please enter a valid registration deadline.');
      return;
    }
    if (deadlineDt < new Date()) {
      setError('Registration deadline cannot be in the past.');
      return;
    }
    if (deadlineDt > eventEndDt) {
      setError('Registration deadline cannot be after the event ends.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/events', {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        club_id: parseInt(formData.club_id, 10),
        category_id: parseInt(formData.category_id, 10),
        venue_id: parseInt(formData.venue_id, 10),
        max_capacity: cap,
        registration_deadline: deadlineValue
      });

      if (res.data.success) {
        setSuccess(res.data.message || 'Event created successfully.');
        setTimeout(() => {
          navigate('/coordinator');
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit event.');
    } finally {
      setLoading(false);
    }
  };

  // Live ticket preview, built only from what's been entered/selected
  const club = clubs.find((c) => String(c.id) === String(formData.club_id));
  const category = categories.find((c) => String(c.id) === String(formData.category_id));
  const venue = venues.find((v) => String(v.id) === String(formData.venue_id));
  const fee = parseFloat(formData.registration_fee);
  const timeText = formData.start_time
    ? `${to12h(formData.start_time)}${formData.end_time ? ` – ${to12h(formData.end_time)}` : ''}`
    : '';
  const overVenue = venue && Number(formData.max_capacity) > Number(venue.capacity);

  const notch = 'absolute h-7 w-7 rounded-full bg-zinc-950';

  const alertBase = 'mb-5 flex items-start gap-2.5 rounded-xl border-l-4 px-4 py-3.5 text-sm';

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        to="/coordinator"
        className={`inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-400 transition hover:text-white ${FOCUS}`}
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Coordinator hub</span>
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14">
        {/* Form */}
        <div>
          <h1 className={`${DISPLAY} text-4xl font-extrabold leading-none tracking-tighter text-white sm:text-5xl`}>
            Host an event
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
            Submit your proposal and the admin team will review it and reserve the venue.
          </p>

          <div className="mt-8">
            {clubs.length === 0 && (
              <div className={`${alertBase} items-center justify-between border-amber-300 bg-amber-300/10 text-amber-200`}>
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" />
                  <span>No clubs are registered yet. An admin needs to create your club first.</span>
                </div>
                <Link
                  to="/admin/clubs"
                  className={`shrink-0 rounded-lg bg-amber-300/20 px-3 py-1.5 text-[13px] font-semibold text-amber-100 transition hover:bg-amber-300/30 ${FOCUS}`}
                >
                  Manage clubs
                </Link>
              </div>
            )}

            {error && (
              <div role="alert" className={`${alertBase} border-rose-400 bg-rose-400/10 text-rose-300`}>
                <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div role="status" className={`${alertBase} border-emerald-400 bg-emerald-400/10 text-emerald-300`}>
                <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0" />
                <span>{success}</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* What */}
            <section className="space-y-4">
              <h2 className={`${DISPLAY} text-xl font-bold tracking-tight text-white`}>What's happening</h2>

              <div>
                <label htmlFor="title" className={LABEL}>Event title</label>
                <input
                  id="title"
                  type="text"
                  required
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. NextGen Web3 & AI Hackathon 2026"
                  className={INPUT}
                />
              </div>

              <div>
                <label htmlFor="description" className={LABEL}>Description and agenda</label>
                <textarea
                  id="description"
                  required
                  rows={5}
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Outline the schedule, eligibility rules, prerequisites, and workshop deliverables..."
                  className={`${INPUT} resize-y leading-relaxed`}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="club_id" className={LABEL}>Hosting club</label>
                  <select id="club_id" required name="club_id" value={formData.club_id} onChange={handleChange} className={INPUT}>
                    {clubs.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.club_name} ({c.club_code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="category_id" className={LABEL}>Category</label>
                  <select id="category_id" required name="category_id" value={formData.category_id} onChange={handleChange} className={INPUT}>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.category_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Where and when */}
            <section className="space-y-4 border-t border-zinc-800 pt-8">
              <h2 className={`${DISPLAY} text-xl font-bold tracking-tight text-white`}>Where and when</h2>

              <div>
                <label htmlFor="venue_id" className={LABEL}>Campus venue</label>
                <select id="venue_id" required name="venue_id" value={formData.venue_id} onChange={handleChange} className={INPUT}>
                  {venues.map((v) => (
                    <option key={v.id} value={v.id} disabled={v.is_available === 0 || v.is_available === false}>
                      {v.venue_name} (holds {v.capacity}){v.is_available === 0 || v.is_available === false ? ' — Unavailable' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="event_date" className={LABEL}>Date</label>
                  <input id="event_date" type="date" required min={todayStr} name="event_date" value={formData.event_date} onChange={handleChange} className={INPUT} />
                </div>
                <div>
                  <label htmlFor="start_time" className={LABEL}>Starts</label>
                  <input id="start_time" type="time" required name="start_time" value={formData.start_time} onChange={handleChange} className={INPUT} />
                </div>
                <div>
                  <label htmlFor="end_time" className={LABEL}>Ends</label>
                  <input id="end_time" type="time" required name="end_time" value={formData.end_time} onChange={handleChange} className={INPUT} />
                </div>
              </div>
            </section>

            {/* Seats and fee */}
            <section className="space-y-4 border-t border-zinc-800 pt-8">
              <h2 className={`${DISPLAY} text-xl font-bold tracking-tight text-white`}>Seats and entry</h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="max_capacity" className={LABEL}>
                    Seats available {venue ? `(max ${venue.capacity})` : ''}
                  </label>
                  <input
                    id="max_capacity"
                    type="number"
                    required
                    min={1}
                    max={venue?.capacity || undefined}
                    name="max_capacity"
                    value={formData.max_capacity}
                    onChange={handleChange}
                    className={INPUT}
                  />
                </div>
                <div>
                  <label htmlFor="registration_fee" className={LABEL}>Entry fee (₹)</label>
                  <input id="registration_fee" type="number" min={0} step="0.01" name="registration_fee" value={formData.registration_fee} onChange={handleChange} className={INPUT} />
                </div>
                <div>
                  <label htmlFor="registration_deadline" className={LABEL}>Register by</label>
                  <input id="registration_deadline" type="datetime-local" min={`${todayStr}T00:00`} name="registration_deadline" value={formData.registration_deadline} onChange={handleChange} className={INPUT} />
                </div>
              </div>

              {overVenue && (
                <p className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] text-rose-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {venue.venue_name} only holds {venue.capacity} people. Reduce seats to {venue.capacity} or pick a larger venue before submitting.
                  </span>
                </p>
              )}
              <p className="text-[13px] text-zinc-500">
                If you leave "Register by" empty, registration closes at 9:00 AM on the event day.
              </p>
            </section>

            <div className="flex justify-end gap-3 border-t border-zinc-800 pt-6">
              <Link
                to="/coordinator"
                className={`rounded-xl px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-900 hover:text-white ${FOCUS}`}
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading || clubs.length === 0 || overVenue}
                className={`rounded-xl bg-[#d8b46a] px-6 py-3 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`}
              >
                {loading ? 'Submitting…' : 'Submit proposal'}
              </button>
            </div>
          </form>
        </div>

        {/* Live ticket preview */}
        <aside className="hidden lg:block" aria-label="Ticket preview">
          <div className="sticky top-6">
            <p className="mb-3 text-[13px] text-zinc-400">This is how attendees will see your ticket</p>

            <div className="overflow-hidden rounded-3xl border border-stone-800 shadow-[0_30px_70px_-40px_rgba(216,180,106,0.3)]">
              <div className="flex flex-col gap-5 bg-[#1b1917] px-6 pb-7 pt-6 text-stone-100">
                <div className="flex flex-wrap items-center gap-2.5">
                  {club && (
                    <span className="rounded-full border border-[#d8b46a]/30 bg-[#d8b46a]/15 px-3 py-1 text-xs font-semibold text-[#e6c67f]">
                      {club.club_name} ({club.club_code})
                    </span>
                  )}
                  {category && <span className="text-[13px] text-stone-400">{category.category_name}</span>}
                </div>

                <h2
                  className={`${DISPLAY} break-words text-3xl font-semibold leading-[1.05] tracking-tight [text-wrap:balance] ${
                    formData.title ? '' : 'text-stone-500'
                  }`}
                >
                  {formData.title || 'Untitled event'}
                </h2>

                <dl className="space-y-3 border-t border-stone-800 pt-4 text-sm">
                  {prettyDate(formData.event_date) && (
                    <div>
                      <dt className="text-xs text-stone-400">Date</dt>
                      <dd className="font-semibold">{prettyDate(formData.event_date)}</dd>
                    </div>
                  )}
                  {timeText && (
                    <div>
                      <dt className="text-xs text-stone-400">Time</dt>
                      <dd className="font-semibold">{timeText}</dd>
                    </div>
                  )}
                  {venue && (
                    <div>
                      <dt className="text-xs text-stone-400">Venue</dt>
                      <dd className="font-semibold">
                        {venue.venue_name}
                        {venue.building && <span className="block text-[13px] font-normal text-stone-400">{venue.building}</span>}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="relative border-t-2 border-dashed border-[#1c1608]/25 bg-[#d8b46a] px-6 pb-6 pt-7 text-[#1c1608]">
                <span aria-hidden="true" className={`${notch} -left-3.5 -top-[15px]`} />
                <span aria-hidden="true" className={`${notch} -right-3.5 -top-[15px]`} />

                <div className="flex items-end justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold text-[#1c1608]/70">Entry</span>
                    <strong className={`${DISPLAY} block text-3xl font-semibold leading-none tracking-tight`}>
                      {fee > 0 ? `₹${formData.registration_fee}` : 'Free'}
                    </strong>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold text-[#1c1608]/70">Seats</span>
                    <strong className={`${DISPLAY} block text-3xl font-semibold leading-none tracking-tight`}>
                      {formData.max_capacity || 0}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CreateEventPage;