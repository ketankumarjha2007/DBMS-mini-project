import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, MapPin } from 'lucide-react';
import api from '../api/axios';
import { formatFullDate } from '../utils/dateUtils';

// Same order as the events page, so each club keeps its colour across the site.
const CLUB_COLORS = ['#d8b46a', '#e6c67f', '#e8937c', '#a9c48a', '#f6ecd5', '#b8924a', '#fb923c', '#d6d3d1'];

const LIFECYCLE = [
  { title: 'Propose', text: 'A coordinator drafts the event and picks a venue. Clashing bookings are blocked.' },
  { title: 'Approve', text: 'The dean or an administrator approves or rejects the proposal.' },
  { title: 'Register', text: 'Students book a seat and get a unique digital pass. Capacity is capped automatically.' },
  { title: 'Check in', text: 'Passes are scanned by camera at the door. Duplicate entries are rejected.' },
  { title: 'Certify', text: 'PDF certificates carry a SHA-256 hash that anyone can verify in the public registry.' },
];

const ROLES = [
  {
    id: 'student',
    label: 'Students',
    text: 'Find what’s happening, book your seat and keep every certificate in one place.',
    points: ['Instant seat booking', 'Digital entry pass with a unique token', 'Attendance records', 'Verified PDF certificates'],
  },
  {
    id: 'coordinator',
    label: 'Coordinators',
    text: 'Run your club’s events from the first proposal to the last certificate.',
    points: ['Event proposals and seat tracking', 'Camera QR scanner', 'Manual attendance fallback', 'One-click certificates'],
  },
  {
    id: 'admin',
    label: 'Administrators',
    text: 'Oversee clubs, coordinators, venues and approvals across campus.',
    points: ['Event approvals and rejections', 'Venue clash prevention', 'Club governance and coordinator appointments', 'Analytics dashboards'],
  },
];

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950';
const display = { fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif" };
const wrap = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const heading = 'text-3xl font-extrabold tracking-tight text-white sm:text-4xl';
const textLink = `inline-flex items-center gap-1 rounded text-sm font-semibold text-zinc-300 underline-offset-4 hover:text-white hover:underline ${focusRing}`;

const parseDate = (value) => {
  if (!value) return null;
  // A bare YYYY-MM-DD would be read as UTC and can shift by a day.
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? null : date;
};
const part = (date, options) => date.toLocaleDateString('en-IN', options);
const venueOf = (evt) =>
  [evt.venue_name, evt.building].filter(Boolean).join(', ') || 'Venue to be announced';

const seatsLabel = (evt) => {
  if (evt.remaining_seats == null) return null;
  const seats = Number(evt.remaining_seats);
  if (seats <= 0) return 'Registration full';
  return `${seats} ${seats === 1 ? 'seat' : 'seats'} left`;
};

// The hero: the next event, shown as the entry pass you would get for it.
const Ticket = ({ event, color }) => {
  const date = parseDate(event.event_date);
  const notch = 'absolute h-7 w-7 rounded-full bg-zinc-950';

  return (
    <Link
      to={`/events/${event.id}`}
      className={`ticket block overflow-hidden rounded-3xl text-zinc-950 transition-transform duration-300 hover:rotate-0 motion-safe:lg:rotate-2 ${focusRing}`}
      style={{ backgroundColor: color }}
    >
      <div className="p-7 sm:p-8">
        <div className="flex items-center justify-between gap-3 text-sm font-bold">
          <span className="truncate">{event.club_name || event.club_code}</span>
          {event.category_name && (
            <span className="shrink-0 rounded-full border-2 border-zinc-950 px-3 py-0.5">{event.category_name}</span>
          )}
        </div>
        <h2 className="mt-6 break-words text-3xl font-extrabold leading-none tracking-tight line-clamp-3 sm:text-4xl" style={display}>
          {event.title}
        </h2>
        <p className="mt-4 flex items-start gap-2 text-sm font-medium">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
          {venueOf(event)}
        </p>
      </div>

      <div className="relative border-t-2 border-dashed border-zinc-950/40">
        <span className={`${notch} -left-3.5 -top-3.5`} />
        <span className={`${notch} -right-3.5 -top-3.5`} />
        <div className="flex items-end justify-between gap-4 p-7 sm:px-8">
          {date ? (
            <time dateTime={event.event_date} title={formatFullDate(event.event_date)} className="flex items-end gap-3">
              <span className="text-7xl font-extrabold leading-[0.8] tracking-tighter" style={display}>
                {part(date, { day: '2-digit' })}
              </span>
              <span className="text-sm font-bold leading-tight">
                {part(date, { weekday: 'long' })}
                <br />
                {part(date, { month: 'long', year: 'numeric' })}
              </span>
            </time>
          ) : (
            <span className="font-bold">Date to be announced</span>
          )}
          <span className="shrink-0 text-right text-sm font-bold">
            {seatsLabel(event)}
            <span className="mt-1 flex items-center justify-end gap-1 underline underline-offset-4">
              View event <ArrowUpRight className="h-4 w-4" />
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
};

const Notice = ({ title, children }) => (
  <div className="rounded-3xl border border-dashed border-zinc-700 p-8">
    <p className="text-2xl font-bold text-white" style={display}>{title}</p>
    <div className="mt-3 text-sm text-zinc-400">{children}</div>
  </div>
);

const LandingPage = () => {
  const [events, setEvents] = useState({ status: 'loading', items: [] });
  const [clubs, setClubs] = useState({ status: 'loading', items: [] });
  const [role, setRole] = useState(ROLES[0].id);

  const fetchData = useCallback(() => {
    // Loaded separately, so one failing request doesn't blank the other section.
    const load = (url, key, setState) => {
      setState({ status: 'loading', items: [] });
      api.get(url)
        .then((res) => {
          if (!res.data.success) throw new Error(`Could not load ${key}`);
          setState({ status: 'ready', items: res.data[key] || [] });
        })
        .catch((e) => {
          console.error(e);
          setState({ status: 'error', items: [] });
        });
    };
    load('/events?upcoming=true&limit=6', 'events', setEvents);
    load('/clubs', 'clubs', setClubs);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const sorted = [...events.items].sort(
    (a, b) => (parseDate(a.event_date) || Infinity) - (parseDate(b.event_date) || Infinity)
  );
  const [nextEvent, ...laterEvents] = sorted;

  const colorFor = (evt) => {
    const index = clubs.items.findIndex(
      (c) => (evt.club_code && c.club_code === evt.club_code) || c.club_name === evt.club_name
    );
    return CLUB_COLORS[Math.max(0, index) % CLUB_COLORS.length];
  };

  const activeRole = ROLES.find((r) => r.id === role);

  const retryButton = (
    <button type="button" onClick={fetchData} className={`rounded-full bg-white px-5 py-2 font-semibold text-zinc-950 hover:bg-zinc-200 ${focusRing}`}>
      Try again
    </button>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-zinc-950 text-zinc-100">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&display=swap');
        @media (prefers-reduced-motion: no-preference) {
          .ticket { animation: ticket-in .7s cubic-bezier(.2,.8,.2,1) backwards; }
          @keyframes ticket-in { from { opacity: 0; transform: translateY(2.5rem) rotate(7deg); } }
        }
      `}</style>

      <section className={`${wrap} grid items-center gap-14 py-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:py-24`}>
        <div>
          <h1 className="text-5xl font-extrabold leading-[0.93] tracking-tight text-white sm:text-7xl xl:text-8xl" style={display}>
            One campus.
            <br />
            Every event.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-zinc-400">
            Discover what BMSIT&M clubs are running, book your seat, walk in with a QR pass and take home a verifiable certificate.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to="/events" className={`rounded-full bg-white px-7 py-3.5 text-center text-sm font-bold text-zinc-950 hover:bg-zinc-200 ${focusRing}`}>
              Explore events
            </Link>
            <Link to="/register" className={`rounded-full border border-zinc-700 px-7 py-3.5 text-center text-sm font-bold text-zinc-200 hover:border-zinc-400 ${focusRing}`}>
              Create student account
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md lg:max-w-none">
          {events.status === 'loading' || (events.status === 'ready' && clubs.status === 'loading') ? (
            <div role="status" aria-label="Loading next event" className="h-96 rounded-3xl bg-zinc-900 motion-safe:animate-pulse" />
          ) : events.status === 'error' ? (
            <Notice title="Events didn’t load">
              <p className="mb-5">Check your connection, then try again.</p>
              {retryButton}
            </Notice>
          ) : nextEvent ? (
            <Ticket event={nextEvent} color={colorFor(nextEvent)} />
          ) : (
            <Notice title="Nothing scheduled yet">
              <p className="mb-5">New events appear here once they are approved.</p>
              <Link to="/events?when=past" className={textLink}>See past events</Link>
            </Notice>
          )}
        </div>
      </section>

      {laterEvents.length > 0 && (
        <section className={`${wrap} pb-20`}>
          <div className="flex items-end justify-between gap-4">
            <h2 className={heading} style={display}>Also coming up</h2>
            <Link to="/events" className={textLink}>All events</Link>
          </div>
          <ul className="mt-8 divide-y divide-zinc-800 border-y border-zinc-800">
            {laterEvents.map((evt) => {
              const date = parseDate(evt.event_date);
              return (
                <li key={evt.id}>
                  <Link to={`/events/${evt.id}`} className={`group grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-5 gap-y-2 py-6 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:gap-x-8 ${focusRing}`}>
                    <time dateTime={evt.event_date} className="self-start border-t-4 pt-2" style={{ borderColor: colorFor(evt) }}>
                      <span className="block text-4xl font-extrabold leading-none text-white" style={display}>
                        {date ? part(date, { day: '2-digit' }) : '–'}
                      </span>
                      <span className="mt-1 block text-sm text-zinc-500">{date ? part(date, { month: 'short' }) : 'TBA'}</span>
                    </time>
                    <div className="min-w-0">
                      <h3 className="break-words text-xl font-bold text-white underline-offset-4 group-hover:underline" style={display}>
                        {evt.title}
                      </h3>
                      <p className="mt-1 max-w-2xl text-sm text-zinc-400 line-clamp-2">{evt.description}</p>
                      <p className="mt-2 flex flex-wrap gap-x-4 text-sm text-zinc-500">
                        <span className="text-zinc-300">{evt.club_name || evt.club_code}</span>
                        {evt.category_name && <span>{evt.category_name}</span>}
                        <span>{venueOf(evt)}</span>
                      </p>
                    </div>
                    <span className="col-start-2 flex items-center gap-4 text-sm font-semibold text-zinc-300 sm:col-start-3">
                      {seatsLabel(evt)}
                      <span className="hidden h-10 w-10 place-items-center rounded-full border border-zinc-700 transition-colors group-hover:border-white group-hover:bg-white group-hover:text-zinc-950 sm:grid">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="border-y border-zinc-800 bg-zinc-900/40 py-20">
        <div className={wrap}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className={heading} style={display}>Clubs and societies</h2>
            <Link to="/events?view=clubs" className={textLink}>Full club directory</Link>
          </div>

          {clubs.status === 'loading' ? (
            <div role="status" aria-label="Loading clubs" className="mt-8 h-48 rounded-3xl bg-zinc-900 motion-safe:animate-pulse" />
          ) : clubs.status === 'error' ? (
            <div className="mt-8">
              <Notice title="Clubs didn’t load">{retryButton}</Notice>
            </div>
          ) : clubs.items.length === 0 ? (
            <div className="mt-8">
              <Notice title="No clubs registered yet">Coordinators and administrators can add clubs from their dashboard.</Notice>
            </div>
          ) : (
            <ul className="mt-10 grid gap-x-12 md:grid-cols-2">
              {clubs.items.map((c, index) => (
                <li key={c.id} className="border-t border-zinc-800">
                  <Link to={`/events?club=${encodeURIComponent(c.club_code || c.club_name)}`} className={`group flex h-full gap-5 py-6 ${focusRing}`}>
                    <span
                      aria-hidden="true"
                      className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl text-base font-extrabold text-zinc-950 transition-transform motion-safe:group-hover:-rotate-6"
                      style={{ ...display, backgroundColor: CLUB_COLORS[index % CLUB_COLORS.length] }}
                    >
                      {(c.club_code || c.club_name || '').slice(0, 5)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xl font-bold text-white underline-offset-4 group-hover:underline" style={display}>
                        {c.club_name}
                      </span>
                      <span className="mt-1 text-sm text-zinc-400 line-clamp-2">{c.description}</span>
                      <span className="mt-2 flex flex-wrap gap-x-4 text-sm text-zinc-500">
                        {c.category && <span>{c.category}</span>}
                        {c.lead_coordinator_name && <span>Led by {c.lead_coordinator_name}</span>}
                        <span>{c.total_events || 0} {Number(c.total_events) === 1 ? 'event' : 'events'} hosted</span>
                        {c.established_year && <span>Since {c.established_year}</span>}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className={`${wrap} py-20`}>
        <h2 className={heading} style={display}>From idea to certificate</h2>
        <ol className="ml-4 mt-12 grid lg:ml-0 lg:grid-cols-5">
          {LIFECYCLE.map((step, index) => (
            <li key={step.title} className="relative border-l border-zinc-700 pb-10 pl-7 last:pb-0 lg:border-l-0 lg:border-t lg:pb-0 lg:pl-0 lg:pr-6 lg:pt-8">
              <span className="absolute -left-4 top-0 grid h-8 w-8 place-items-center rounded-full bg-white text-sm font-extrabold text-zinc-950 lg:-top-4 lg:left-0" style={display}>
                {index + 1}
              </span>
              <h3 className="text-xl font-bold text-white" style={display}>{step.title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-zinc-400">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-12 max-w-2xl text-sm text-zinc-500">
          Under the hood: a 3NF/BCNF schema, stored procedures with row locking, triggers and materialised views.
        </p>
      </section>

      <section className="border-t border-zinc-800 py-20">
        <div className={`${wrap} grid gap-10 lg:grid-cols-2`}>
          <div>
            <h2 className={heading} style={display}>Built for everyone on campus</h2>
            <div role="group" aria-label="Choose your role" className="mt-8 flex flex-wrap gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={role === r.id}
                  onClick={() => setRole(r.id)}
                  className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${focusRing} ${
                    role === r.id ? 'bg-white text-zinc-950' : 'border border-zinc-700 text-zinc-400 hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div aria-live="polite">
            <p className="text-2xl font-bold leading-snug text-white" style={display}>{activeRole.text}</p>
            <ul className="mt-6 divide-y divide-zinc-800 border-t border-zinc-800">
              {activeRole.points.map((point) => (
                <li key={point} className="flex items-center gap-3 py-3 text-sm text-zinc-300">
                  <Check className="h-4 w-4 shrink-0 text-white" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;