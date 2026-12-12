import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowUpRight, Award, MapPin, QrCode, WifiOff } from 'lucide-react';
import api from '../../api/axios';
import QRPassModal from '../../components/common/QRPassModal';
import { formatDate, formatTime } from '../../utils/dateUtils';

// Student colour, the same one used for the avatar in the navbar.
const ACCENT = '#8fe0b0';

const ATTENDANCE = {
  PRESENT: { label: 'Present', className: 'bg-emerald-500/15 text-emerald-300' },
  ABSENT: { label: 'Absent', className: 'bg-rose-500/15 text-rose-300' },
};

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950';
const display = { fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif" };
const heading = 'text-2xl font-extrabold tracking-tight text-white';
const textLink = `rounded text-sm font-semibold text-zinc-400 underline-offset-4 hover:text-white hover:underline ${focusRing}`;

const parseDate = (value) => {
  if (!value) return null;
  // A bare YYYY-MM-DD would be read as UTC and can shift by a day.
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const countdown = (date) => {
  if (!date) return null;
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.round((startOfDay(date) - startOfDay(new Date())) / 86400000);
  if (days < 0) return null;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
};

const when = (item) =>
  [formatDate(item.event_date), item.start_time && formatTime(item.start_time)].filter(Boolean).join(', ');

const Badge = ({ status }) => {
  const { label, className } = ATTENDANCE[status] || { label: 'Not marked', className: 'bg-zinc-800 text-zinc-400' };
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${className}`}>{label}</span>;
};

const CertificateLink = ({ id }) =>
  id ? (
    <Link to="/student/certificates" className={`inline-flex items-center gap-1.5 rounded font-semibold text-[#ffb454] hover:underline ${focusRing}`}>
      <Award className="h-4 w-4" /> View
    </Link>
  ) : (
    <span className="text-zinc-600">Not issued</span>
  );

const PassButton = ({ registration, onOpen }) => (
  <button
    type="button"
    onClick={() => onOpen(registration)}
    aria-label={`Show pass for ${registration.event_title}`}
    className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-zinc-700 text-zinc-200 hover:border-white hover:bg-white hover:text-zinc-950 ${focusRing}`}
  >
    <QrCode className="h-4 w-4" />
  </button>
);

// The next event, shown as the ticket you would hand over at the door.
const NextPass = ({ event, onOpen }) => {
  const date = parseDate(event.event_date);
  const soon = countdown(date);

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl text-zinc-950 md:flex-row" style={{ backgroundColor: ACCENT }}>
      <div className="min-w-0 flex-1 p-7 sm:p-8">
        <p className="text-sm font-bold">{[soon, event.club_name].filter(Boolean).join(' with ')}</p>
        <h3 className="mt-4 break-words text-3xl font-extrabold leading-none tracking-tight sm:text-4xl" style={display}>
          {event.title}
        </h3>
        <div className="mt-5 space-y-1 text-sm font-semibold">
          <p>{when(event)}</p>
          {event.venue_name && (
            <p className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0" /> {event.venue_name}
            </p>
          )}
        </div>
      </div>

      <div className="relative flex shrink-0 items-center justify-between gap-5 border-t-2 border-dashed border-zinc-950/40 p-7 md:w-56 md:flex-col md:justify-center md:border-l-2 md:border-t-0">
        <span className="absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full bg-zinc-950" />
        <span className="absolute -right-3.5 -top-3.5 h-7 w-7 rounded-full bg-zinc-950 md:-bottom-3.5 md:-left-3.5 md:right-auto md:top-auto" />
        {date && (
          <div className="text-center">
            <span className="block text-6xl font-extrabold leading-none" style={display}>
              {date.toLocaleDateString('en-IN', { day: '2-digit' })}
            </span>
            <span className="text-sm font-bold">{date.toLocaleDateString('en-IN', { month: 'long' })}</span>
          </div>
        )}
        <button
          type="button"
          onClick={onOpen}
          className="flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-3 text-sm font-bold text-white hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2"
        >
          <QrCode className="h-4 w-4" /> Show pass
        </button>
      </div>
    </div>
  );
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [selectedPass, setSelectedPass] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchStudentData = useCallback(async () => {
    setStatus('loading');
    try {
      const [analyticsRes, regRes] = await Promise.all([
        api.get('/analytics/student'),
        api.get('/registrations/my'),
      ]);
      if (!analyticsRes.data.success || !regRes.data.success) throw new Error('Could not load dashboard');
      setAnalytics(analyticsRes.data);
      setRegistrations(regRes.data.registrations || []);
      setStatus('ready');
    } catch (e) {
      console.error(e);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);

  const openPass = (registration) => {
    setSelectedPass(registration);
    setShowModal(true);
  };
  const openUpcoming = (u) => openPass({ ...u, event_title: u.title });

  const kpi = analytics?.kpi || {};
  const rate = Math.min(100, Math.max(0, Number(kpi.attendance_rate) || 0));
  const [next, ...later] = [...(analytics?.upcoming || [])].sort(
    (a, b) => (parseDate(a.event_date) || Infinity) - (parseDate(b.event_date) || Infinity)
  );
  const recent = registrations.slice(0, 5);
  const firstName = user?.full_name?.trim().split(/\s+/)[0];

  const stats = [
    { label: 'Registered', value: kpi.total_registered || 0 },
    { label: 'Attended', value: kpi.total_attended || 0 },
    { label: 'Certificates', value: kpi.certificates_earned || 0, to: '/student/certificates' },
    { label: 'Attendance rate', value: `${kpi.attendance_rate || 0}%`, bar: rate },
  ];

  return (
    <div className="space-y-12 text-zinc-100">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&display=swap');`}</style>

      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-4xl font-extrabold leading-none tracking-tight text-white sm:text-5xl" style={display}>
            Hi{firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-400">
            {user?.usn && <span className="font-mono font-semibold text-zinc-200">{user.usn}</span>}
            {user?.department && <span>{user.department}</span>}
            {user?.semester && <span>Semester {user.semester}</span>}
          </p>
        </div>
        <Link to="/events" className={`self-start rounded-full bg-white px-6 py-3 text-sm font-bold text-zinc-950 hover:bg-zinc-200 sm:self-auto ${focusRing}`}>
          Find events
        </Link>
      </header>

      {status === 'loading' ? (
        <div role="status" aria-label="Loading your dashboard" className="space-y-6">
          <div className="h-56 rounded-3xl bg-zinc-900 motion-safe:animate-pulse" />
          <div className="h-28 rounded-3xl bg-zinc-900 motion-safe:animate-pulse" />
          <div className="h-64 rounded-3xl bg-zinc-900 motion-safe:animate-pulse" />
        </div>
      ) : status === 'error' ? (
        <div className="rounded-3xl border border-dashed border-zinc-700 px-6 py-16 text-center">
          <WifiOff className="mx-auto h-8 w-8 text-zinc-500" />
          <h2 className="mt-4 text-xl font-bold text-white" style={display}>Your dashboard didn’t load</h2>
          <p className="mt-2 text-sm text-zinc-400">Check your connection, then try again.</p>
          <button type="button" onClick={fetchStudentData} className={`mt-6 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 ${focusRing}`}>
            Try again
          </button>
        </div>
      ) : (
        <>
          <section aria-labelledby="passes">
            <h2 id="passes" className={`mb-5 ${heading}`} style={display}>Your next pass</h2>
            {next ? (
              <>
                <NextPass event={next} onOpen={() => openUpcoming(next)} />
                {later.length > 0 && (
                  <ul className="mt-3 divide-y divide-zinc-800">
                    {later.map((u) => (
                      <li key={u.registration_id} className="flex items-center gap-4 py-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-white">{u.title}</p>
                          <p className="truncate text-sm text-zinc-400">{[when(u), u.venue_name, u.club_name].filter(Boolean).join(' | ')}</p>
                        </div>
                        <PassButton registration={{ ...u, event_title: u.title }} onOpen={openPass} />
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <div className="rounded-3xl border border-dashed border-zinc-700 p-8">
                <p className="text-xl font-bold text-white" style={display}>No upcoming events yet</p>
                <p className="mt-2 text-sm text-zinc-400">Register for an event and its entry pass appears here.</p>
                <Link to="/events" className={`mt-4 inline-flex items-center gap-1 ${textLink}`}>
                  Browse events <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </section>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-800 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-zinc-900 p-6">
                <dt className="text-sm text-zinc-400">{s.label}</dt>
                <dd className="mt-2 text-4xl font-extrabold text-white" style={display}>
                  {s.to ? (
                    <Link to={s.to} className={`inline-flex items-start gap-1 rounded hover:text-[#ffb454] ${focusRing}`}>
                      {s.value} <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    s.value
                  )}
                  {s.bar != null && (
                    <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-zinc-800">
                      <span className="block h-full rounded-full" style={{ width: `${s.bar}%`, backgroundColor: ACCENT }} />
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="history">
            <div className="mb-5 flex items-end justify-between gap-4">
              <h2 id="history" className={heading} style={display}>Recent history</h2>
              <Link to="/student/registrations" className={textLink}>All registrations</Link>
            </div>

            {recent.length === 0 ? (
              <p className="border-y border-zinc-800 py-10 text-center text-sm text-zinc-500">
                Events you register for are listed here.
              </p>
            ) : (
              <>
                {/* Phones get a list; a six-column table doesn't fit. */}
                <ul className="divide-y divide-zinc-800 border-y border-zinc-800 md:hidden">
                  {recent.map((r) => (
                    <li key={r.registration_id} className="flex gap-4 py-4">
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-bold text-white">{r.event_title}</p>
                        <p className="text-sm text-zinc-400">{r.club_name}, {formatDate(r.event_date)}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                          <Badge status={r.attendance_status} />
                          {r.certificate_id && <CertificateLink id={r.certificate_id} />}
                        </div>
                      </div>
                      <PassButton registration={r} onOpen={openPass} />
                    </li>
                  ))}
                </ul>

                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-zinc-800 text-zinc-500">
                      <tr>
                        {['Event', 'Date', 'Attendance', 'Certificate'].map((h) => (
                          <th key={h} scope="col" className="pb-3 pr-4 font-medium">{h}</th>
                        ))}
                        <th scope="col" className="pb-3 text-right font-medium">Pass</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 border-b border-zinc-800">
                      {recent.map((r) => (
                        <tr key={r.registration_id} className="hover:bg-zinc-900/60">
                          <td className="max-w-xs py-4 pr-4">
                            <span className="block truncate font-bold text-white">{r.event_title}</span>
                            <span className="block truncate text-zinc-500">{r.club_name}</span>
                          </td>
                          <td className="whitespace-nowrap py-4 pr-4 text-zinc-300">{formatDate(r.event_date)}</td>
                          <td className="py-4 pr-4"><Badge status={r.attendance_status} /></td>
                          <td className="py-4 pr-4"><CertificateLink id={r.certificate_id} /></td>
                          <td className="py-4">
                            <div className="flex justify-end"><PassButton registration={r} onOpen={openPass} /></div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </>
      )}

      {selectedPass && (
        <QRPassModal isOpen={showModal} onClose={() => setShowModal(false)} passData={selectedPass} />
      )}
    </div>
  );
};

export default StudentDashboard;