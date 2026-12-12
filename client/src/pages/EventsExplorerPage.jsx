import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, Mail, CalendarX2, WifiOff } from 'lucide-react';
import api from '../api/axios';
import EventCard from '../components/common/EventCard';

// One colour per club, so a club is recognisable everywhere on the page.
const CLUB_COLORS = ['#ffb454', '#7cc4ff', '#ff8fa3', '#8fe0b0', '#c3a6ff', '#f2e27a', '#6fe0e0', '#ff9d73'];

const WHEN_OPTIONS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'all', label: 'All' },
  { value: 'past', label: 'Past' },
];

const clubKey = (club) => club.club_code || club.club_name;
const matches = (query, ...fields) =>
  fields.some((field) => field?.toLowerCase().includes(query));

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950';
const display = { fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif" };

const ClubPlate = ({ club, color, size = 'sm' }) => (
  <span
    aria-hidden="true"
    className={`grid shrink-0 place-items-center overflow-hidden font-extrabold text-zinc-950 ${
      size === 'lg' ? 'h-16 w-16 rounded-2xl text-base' : 'h-7 w-10 rounded-md text-[10px]'
    }`}
    style={{ ...display, backgroundColor: color }}
  >
    {(club.club_code || club.club_name || '').slice(0, 5)}
  </span>
);

const EmptyState = ({ icon: Icon, title, message, children }) => (
  <div className="rounded-3xl border border-dashed border-zinc-800 px-6 py-16 text-center">
    <Icon className="mx-auto h-8 w-8 text-zinc-500" />
    <h2 className="mt-4 text-xl font-bold text-white" style={display}>{title}</h2>
    <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-400">{message}</p>
    {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
  </div>
);

const ActionButton = ({ children, secondary, ...props }) => (
  <button
    type="button"
    className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${focusRing} ${
      secondary ? 'border border-zinc-700 text-zinc-200 hover:border-zinc-500' : 'bg-white text-zinc-950 hover:bg-zinc-200'
    }`}
    {...props}
  >
    {children}
  </button>
);

const Skeletons = ({ className, itemClassName }) => (
  <div className={className} role="status" aria-label="Loading">
    {[1, 2, 3, 4, 5, 6].map((n) => (
      <div key={n} className={`rounded-2xl bg-zinc-900 motion-safe:animate-pulse ${itemClassName}`} />
    ))}
  </div>
);

const EventsExplorerPage = () => {
  // The URL is the single source of truth, so filtered views can be shared and Back works.
  const [searchParams, setSearchParams] = useSearchParams();
  const viewMode = searchParams.get('view') === 'clubs' ? 'clubs' : 'events';
  const selectedClub = searchParams.get('club') || '';
  const selectedCategory = searchParams.get('category') || '';
  const tab = searchParams.get('when') || 'upcoming';

  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [eventsStatus, setEventsStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [clubsStatus, setClubsStatus] = useState('loading');
  const [search, setSearch] = useState('');
  const [retry, setRetry] = useState(0);
  const searchRef = useRef(null);

  const updateParams = useCallback(
    (changes) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        Object.entries(changes).forEach(([key, value]) =>
          value ? next.set(key, value) : next.delete(key)
        );
        return next;
      });
    },
    [setSearchParams]
  );

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    setClubsStatus('loading');
    api.get('/clubs', { signal })
      .then((res) => {
        if (!res.data.success) throw new Error('Could not load clubs');
        setClubs(res.data.clubs || []);
        setClubsStatus('ready');
      })
      .catch((e) => {
        if (signal.aborted) return;
        console.error(e);
        setClubsStatus('error');
      });

    api.get('/categories', { signal })
      .then((res) => {
        if (res.data.success) setCategories(res.data.categories || []);
      })
      .catch((e) => {
        if (!signal.aborted) console.error(e);
      });

    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    // Aborting stops a slow, older response from overwriting a newer one.
    const controller = new AbortController();
    const { signal } = controller;

    const params = new URLSearchParams();
    if (selectedClub) params.append('club', selectedClub);
    if (selectedCategory) params.append('category', selectedCategory);
    if (tab === 'upcoming') params.append('upcoming', 'true');
    if (tab === 'past') params.append('status', 'completed');

    setEventsStatus('loading');
    api.get(`/events?${params.toString()}`, { signal })
      .then((res) => {
        if (signal.aborted) return;
        if (!res.data.success) throw new Error('Could not load events');
        setEvents(res.data.events || []);
        setEventsStatus('ready');
      })
      .catch((e) => {
        if (signal.aborted) return;
        console.error(e);
        setEventsStatus('error');
      });

    return () => controller.abort();
  }, [selectedClub, selectedCategory, tab, retry]);

  // Press "/" anywhere to jump to search.
  useEffect(() => {
    const onKeyDown = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const query = search.trim().toLowerCase();
  const filteredEvents = query
    ? events.filter((e) => matches(query, e.title, e.description, e.club_name))
    : events;
  const filteredClubs = query
    ? clubs.filter((c) => matches(query, c.club_name, c.club_code, c.description, c.category))
    : clubs;

  const colorFor = (club) => CLUB_COLORS[Math.max(0, clubs.indexOf(club)) % CLUB_COLORS.length];
  const activeClub = clubs.find((c) => clubKey(c) === selectedClub);
  const hasFilters = Boolean(query || selectedClub || selectedCategory);

  const clubsByCategory = filteredClubs.reduce((groups, club) => {
    const name = club.category || 'Other';
    (groups[name] = groups[name] || []).push(club);
    return groups;
  }, {});

  const clearFilters = () => {
    setSearch('');
    updateParams({ club: '', category: '', when: 'all' });
  };

  const railItem = (active) =>
    `flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors ${focusRing} ${
      active ? 'bg-zinc-800 font-semibold text-white' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
    }`;

  const selectClass = `w-full min-w-0 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-3 text-sm text-white ${focusRing}`;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&display=swap');`}</style>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header>
          <h1
            className="max-w-3xl text-5xl font-extrabold leading-[0.95] tracking-tight text-white sm:text-7xl"
            style={display}
          >
            {viewMode === 'events' ? 'What’s on at BMSIT&M' : 'Clubs at BMSIT&M'}
          </h1>
          <p className="mt-4 max-w-xl text-base text-zinc-400">
            {viewMode === 'events'
              ? 'Workshops, hackathons, guest lectures and cultural nights run by campus clubs.'
              : 'Find your people: technical chapters, cultural clubs and student bodies.'}
          </p>

          <nav aria-label="Directory" className="mt-10 flex gap-8 border-b border-zinc-800">
            {[
              { value: 'events', label: 'Events' },
              { value: 'clubs', label: 'Clubs', count: clubsStatus === 'ready' ? clubs.length : null },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                aria-current={viewMode === item.value ? 'page' : undefined}
                onClick={() => updateParams({ view: item.value === 'clubs' ? 'clubs' : '' })}
                className={`-mb-px border-b-[3px] pb-3 text-xl font-bold transition-colors ${focusRing} ${
                  viewMode === item.value ? 'border-white text-white' : 'border-transparent text-zinc-500 hover:text-zinc-200'
                }`}
                style={display}
              >
                {item.label}
                {item.count != null && <span className="ml-2 text-sm text-zinc-500">{item.count}</span>}
              </button>
            ))}
          </nav>
        </header>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              ref={searchRef}
              type="text"
              aria-label={viewMode === 'events' ? 'Search events' : 'Search clubs'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setSearch('')}
              placeholder={viewMode === 'events' ? 'Search by title, club or topic' : 'Search by name, code or category'}
              className={`w-full rounded-full border border-zinc-800 bg-zinc-900 py-3 pl-11 pr-12 text-sm text-white placeholder:text-zinc-500 ${focusRing}`}
            />
            {search ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => { setSearch(''); searchRef.current?.focus(); }}
                className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:text-white ${focusRing}`}
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="absolute right-4 top-1/2 hidden -translate-y-1/2 rounded border border-zinc-700 px-1.5 text-xs text-zinc-500 sm:block">/</kbd>
            )}
          </div>

          {viewMode === 'events' && (
            <div role="group" aria-label="When" className="flex rounded-full border border-zinc-800 bg-zinc-900 p-1">
              {WHEN_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={tab === option.value}
                  onClick={() => updateParams({ when: option.value === 'upcoming' ? '' : option.value })}
                  className={`flex-1 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${focusRing} ${
                    tab === option.value ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {viewMode === 'events' ? (
          <div className="mt-6 gap-10 lg:mt-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
            {/* Small screens: two selects instead of long rows of chips */}
            <div className="mb-6 grid grid-cols-2 gap-3 lg:hidden">
              <select aria-label="Club" className={selectClass} value={selectedClub} onChange={(e) => updateParams({ club: e.target.value })}>
                <option value="">All clubs</option>
                {clubs.map((c) => <option key={c.id} value={clubKey(c)}>{c.club_name}</option>)}
              </select>
              <select aria-label="Category" className={selectClass} value={selectedCategory} onChange={(e) => updateParams({ category: e.target.value })}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c.id} value={c.category_name}>{c.category_name}</option>)}
              </select>
            </div>

            <aside className="hidden space-y-8 lg:block">
              <section>
                <h2 className="mb-3 px-2 text-base font-bold text-white" style={display}>Clubs</h2>
                <ul className="max-h-[26rem] space-y-0.5 overflow-y-auto p-1">
                  <li>
                    <button type="button" aria-pressed={!selectedClub} onClick={() => updateParams({ club: '' })} className={railItem(!selectedClub)}>
                      All clubs
                    </button>
                  </li>
                  {clubs.map((c) => {
                    const active = selectedClub === clubKey(c);
                    return (
                      <li key={c.id}>
                        <button type="button" aria-pressed={active} onClick={() => updateParams({ club: active ? '' : clubKey(c) })} className={railItem(active)}>
                          <ClubPlate club={c} color={colorFor(c)} />
                          <span className="truncate" title={c.club_name}>{c.club_name}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>

              {categories.length > 0 && (
                <section>
                  <h2 className="mb-3 px-2 text-base font-bold text-white" style={display}>Categories</h2>
                  <ul className="space-y-0.5 p-1">
                    {[{ id: 'all', category_name: '' }, ...categories].map((cat) => (
                      <li key={cat.id}>
                        <button
                          type="button"
                          aria-pressed={selectedCategory === cat.category_name}
                          onClick={() => updateParams({ category: cat.category_name })}
                          className={railItem(selectedCategory === cat.category_name)}
                        >
                          {cat.category_name || 'All categories'}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </aside>

            <main className="min-w-0">
              {activeClub && (
                <div className="mb-6 flex items-start gap-4 border-l-4 pl-5" style={{ borderColor: colorFor(activeClub) }}>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-2xl font-bold text-white" style={display}>{activeClub.club_name}</h2>
                    <p className="mt-1 max-w-2xl text-sm text-zinc-400 line-clamp-2">{activeClub.description}</p>
                  </div>
                  <button type="button" aria-label="Remove club filter" onClick={() => updateParams({ club: '' })} className={`rounded-full p-2 text-zinc-400 hover:bg-zinc-900 hover:text-white ${focusRing}`}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {eventsStatus === 'loading' ? (
                <Skeletons className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" itemClassName="h-72" />
              ) : eventsStatus === 'error' ? (
                <EmptyState icon={WifiOff} title="Events didn’t load" message="Check your connection, then try again.">
                  <ActionButton onClick={() => setRetry((n) => n + 1)}>Try again</ActionButton>
                </EmptyState>
              ) : filteredEvents.length === 0 ? (
                <EmptyState
                  icon={CalendarX2}
                  title={tab === 'upcoming' && !hasFilters ? 'Nothing scheduled yet' : 'No events match'}
                  message={
                    tab === 'upcoming'
                      ? 'There are no upcoming events for this view. Past events show what usually happens here.'
                      : 'Try a different search, club or category.'
                  }
                >
                  {tab === 'upcoming' && <ActionButton onClick={() => updateParams({ when: 'past' })}>Show past events</ActionButton>}
                  {hasFilters && <ActionButton secondary onClick={clearFilters}>Clear filters</ActionButton>}
                </EmptyState>
              ) : (
                <>
                  <p className="mb-4 text-sm text-zinc-500" aria-live="polite">
                    {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
                    {selectedCategory && ` in ${selectedCategory}`}
                  </p>
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredEvents.map((event) => <EventCard key={event.id} event={event} />)}
                  </div>
                </>
              )}
            </main>
          </div>
        ) : (
          <main className="mt-10">
            {clubsStatus === 'loading' ? (
              <Skeletons className="space-y-3" itemClassName="h-28" />
            ) : clubsStatus === 'error' ? (
              <EmptyState icon={WifiOff} title="Clubs didn’t load" message="Check your connection, then try again.">
                <ActionButton onClick={() => setRetry((n) => n + 1)}>Try again</ActionButton>
              </EmptyState>
            ) : filteredClubs.length === 0 ? (
              <EmptyState icon={Search} title="No clubs match" message="Try a club name, its short code or a category.">
                {query && <ActionButton onClick={() => setSearch('')}>Clear search</ActionButton>}
              </EmptyState>
            ) : (
              <div className="space-y-12">
                {Object.entries(clubsByCategory).map(([category, group]) => (
                  <section key={category} className="gap-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
                    <h2 className="mb-2 self-start text-2xl font-bold text-white lg:sticky lg:top-24 lg:pt-6" style={display}>
                      {category}
                    </h2>
                    <ul className="divide-y divide-zinc-800 border-y border-zinc-800">
                      {group.map((c) => (
                        <li key={c.id} className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:gap-6">
                          <ClubPlate club={c} color={colorFor(c)} size="lg" />
                          <div className="min-w-0 flex-1">
                            <h3 className="text-xl font-bold text-white" style={display}>{c.club_name}</h3>
                            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-400 line-clamp-3">{c.description}</p>
                            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-zinc-500">
                              {c.lead_coordinator_name && (
                                <span>Led by <span className="text-zinc-200">{c.lead_coordinator_name}</span></span>
                              )}
                              {c.lead_coordinator_email && (
                                <a href={`mailto:${c.lead_coordinator_email}`} className={`inline-flex min-w-0 items-center gap-1.5 break-all rounded text-zinc-300 underline-offset-4 hover:underline ${focusRing}`}>
                                  <Mail className="h-3.5 w-3.5 shrink-0" />
                                  {c.lead_coordinator_email}
                                </a>
                              )}
                              {c.established_year && <span>Since {c.established_year}</span>}
                            </div>
                          </div>
                          <div className="shrink-0 self-start sm:self-center">
                            <ActionButton secondary onClick={() => updateParams({ view: '', club: clubKey(c), category: '' })}>
                              View events
                            </ActionButton>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </main>
        )}
      </div>
    </div>
  );
};

export default EventsExplorerPage;