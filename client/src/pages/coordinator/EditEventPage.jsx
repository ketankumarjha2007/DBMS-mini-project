import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../api/axios';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b46a]';

const INPUT =
  'w-full rounded-xl border border-stone-800 bg-stone-900 px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 [color-scheme:dark] transition focus:border-[#d8b46a] focus:outline-none focus:ring-2 focus:ring-[#d8b46a]/30';
const LABEL = 'mb-1.5 block text-[13px] font-semibold text-stone-300';

const toDateInput = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val).slice(0, 10);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toTimeInput = (val) => {
  if (!val) return '';
  return String(val).slice(0, 5);
};

const toDateTimeLocalInput = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const EditEventPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [clubs, setClubs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [bookedCount, setBookedCount] = useState(0);
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    registration_fee: 0,
    status: 'registration_open'
  });

  useEffect(() => {
    const loadData = async () => {
      setPageLoading(true);
      try {
        const [eventRes, clubRes, catRes, venueRes] = await Promise.all([
          api.get(`/events/${id}`),
          api.get('/clubs'),
          api.get('/categories'),
          api.get('/venues')
        ]);

        if (clubRes.data.success) setClubs(clubRes.data.clubs || []);
        if (catRes.data.success) setCategories(catRes.data.categories || []);
        if (venueRes.data.success) setVenues(venueRes.data.venues || []);

        if (eventRes.data.success && eventRes.data.event) {
          const ev = eventRes.data.event;
          setBookedCount(parseInt(ev.registered_count || 0, 10));
          setFormData({
            title: ev.title || '',
            description: ev.description || '',
            club_id: ev.club_id || '',
            category_id: ev.category_id || '',
            venue_id: ev.venue_id || '',
            event_date: toDateInput(ev.event_date),
            start_time: toTimeInput(ev.start_time),
            end_time: toTimeInput(ev.end_time),
            registration_deadline: toDateTimeLocalInput(ev.registration_deadline),
            max_capacity: ev.max_capacity || 1,
            registration_fee: ev.registration_fee ?? 0,
            status: ev.status || 'registration_open'
          });
        } else {
          setError('Event not found.');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load event details.');
      } finally {
        setPageLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cap = parseInt(formData.max_capacity, 10);
    if (Number.isNaN(cap) || cap < bookedCount) {
      setError(`Capacity cannot be lower than the ${bookedCount} ${bookedCount === 1 ? 'seat' : 'seats'} already booked.`);
      return;
    }

    if (venue && cap > Number(venue.capacity)) {
      setError(`Event capacity (${cap}) cannot exceed ${venue.venue_name}'s maximum capacity of ${venue.capacity} seats.`);
      return;
    }

    if (formData.end_time <= formData.start_time) {
      setError('End time must be after start time.');
      return;
    }

    setSaving(true);
    const deadlineValue = formData.registration_deadline
      ? formData.registration_deadline.replace('T', ' ').slice(0, 19)
      : `${formData.event_date} 09:00:00`;

    try {
      const res = await api.put(`/events/${id}`, {
        title: formData.title,
        description: formData.description,
        club_id: parseInt(formData.club_id, 10),
        category_id: parseInt(formData.category_id, 10),
        venue_id: parseInt(formData.venue_id, 10),
        event_date: formData.event_date,
        start_time: formData.start_time,
        end_time: formData.end_time,
        registration_deadline: deadlineValue,
        max_capacity: cap,
        registration_fee: parseFloat(formData.registration_fee || 0),
        status: formData.status
      });

      if (res.data.success) {
        setSuccess(res.data.message || 'Event updated successfully.');
        setTimeout(() => {
          navigate(`/events/${id}`);
        }, 1200);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update event.');
    } finally {
      setSaving(false);
    }
  };

  const venue = venues.find((v) => String(v.id) === String(formData.venue_id));
  const overVenue = venue && Number(formData.max_capacity) > Number(venue.capacity);
  const alertBase = 'mb-5 flex items-start gap-2.5 rounded-xl border-l-4 px-4 py-3.5 text-sm';

  if (pageLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 py-8" aria-busy="true">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-stone-900" />
        <div className="h-96 animate-pulse rounded-2xl bg-stone-900" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/events/${id}`}
          className={`inline-flex items-center gap-1.5 text-sm font-semibold text-stone-400 transition hover:text-stone-100 ${FOCUS}`}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to event</span>
        </Link>
        <span className="text-xs font-medium text-stone-400">
          {bookedCount} {bookedCount === 1 ? 'seat' : 'seats'} currently booked
        </span>
      </div>

      <div>
        <h1 className={`${SERIF} text-3xl font-semibold tracking-tight text-stone-50 sm:text-4xl`}>
          Edit event
        </h1>
        <p className="mt-2 text-sm text-stone-400">
          Update schedule, venue, fee, or capacity. Capacity cannot be reduced below {bookedCount}.
        </p>
      </div>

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

      <form onSubmit={handleSubmit} className="space-y-8 rounded-2xl border border-stone-800 bg-[#1b1917] p-5 sm:p-7">
        <section className="space-y-4">
          <h2 className={`${SERIF} text-xl font-semibold text-stone-50`}>Event details</h2>

          <div>
            <label htmlFor="title" className={LABEL}>Event title</label>
            <input
              id="title"
              type="text"
              required
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={INPUT}
            />
          </div>

          <div>
            <label htmlFor="description" className={LABEL}>Description</label>
            <textarea
              id="description"
              required
              rows={5}
              name="description"
              value={formData.description}
              onChange={handleChange}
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

        <section className="space-y-4 border-t border-stone-800 pt-6">
          <h2 className={`${SERIF} text-xl font-semibold text-stone-50`}>Schedule and venue</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="venue_id" className={LABEL}>Campus venue</label>
              <select id="venue_id" required name="venue_id" value={formData.venue_id} onChange={handleChange} className={INPUT}>
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.venue_name} (holds {v.capacity})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="status" className={LABEL}>Event status</label>
              <select id="status" name="status" value={formData.status} onChange={handleChange} className={INPUT}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="registration_open">Registration open</option>
                <option value="registration_closed">Registration closed</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="event_date" className={LABEL}>Date</label>
              <input id="event_date" type="date" required name="event_date" value={formData.event_date} onChange={handleChange} className={INPUT} />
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

        <section className="space-y-4 border-t border-stone-800 pt-6">
          <h2 className={`${SERIF} text-xl font-semibold text-stone-50`}>Capacity and entry fee</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="max_capacity" className={LABEL}>Seats available</label>
              <input
                id="max_capacity"
                type="number"
                required
                min={Math.max(1, bookedCount)}
                max={venue?.capacity || undefined}
                name="max_capacity"
                value={formData.max_capacity}
                onChange={handleChange}
                className={INPUT}
              />
            </div>
            <div>
              <label htmlFor="registration_fee" className={LABEL}>Entry fee (₹)</label>
              <input
                id="registration_fee"
                type="number"
                min={0}
                step="0.01"
                name="registration_fee"
                value={formData.registration_fee}
                onChange={handleChange}
                className={INPUT}
              />
            </div>
            <div>
              <label htmlFor="registration_deadline" className={LABEL}>Register by</label>
              <input
                id="registration_deadline"
                type="datetime-local"
                name="registration_deadline"
                value={formData.registration_deadline}
                onChange={handleChange}
                className={INPUT}
              />
            </div>
          </div>

          {overVenue && (
            <p className="flex items-start gap-2 text-[13px] text-[#e6c67f]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>This venue holds {venue.capacity} people, which is fewer than the seats you've set.</span>
            </p>
          )}
        </section>

        <div className="flex flex-wrap justify-end gap-3 border-t border-stone-800 pt-6">
          <Link
            to={`/events/${id}`}
            className={`rounded-xl border border-stone-700 px-5 py-2.5 text-sm font-semibold text-stone-300 transition hover:bg-stone-800 hover:text-stone-100 ${FOCUS}`}
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className={`rounded-xl bg-[#d8b46a] px-6 py-2.5 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`}
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditEventPage;
