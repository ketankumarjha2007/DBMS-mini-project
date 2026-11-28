import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Calendar, Filter, MapPin, Users, ArrowRight, Tag, SlidersHorizontal, Sparkles, Building2, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import EventCard from '../components/common/EventCard';

const EventsExplorerPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialClub = searchParams.get('club') || '';

  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active view: 'events' | 'clubs'
  const [viewMode, setViewMode] = useState('events');

  // Filters
  const [search, setSearch] = useState('');
  const [selectedClub, setSelectedClub] = useState(initialClub);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [tab, setTab] = useState('upcoming'); // 'upcoming' | 'all' | 'past'

  // Update selectedClub if URL query parameter changes
  useEffect(() => {
    const clubFromQuery = searchParams.get('club');
    if (clubFromQuery !== null) {
      setSelectedClub(clubFromQuery);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [selectedClub, selectedCategory, tab]);

  const fetchMetadata = async () => {
    try {
      const [clubRes, catRes] = await Promise.all([
        api.get('/clubs'),
        api.get('/categories')
      ]);
      if (clubRes.data.success) setClubs(clubRes.data.clubs || []);
      if (catRes.data.success) setCategories(catRes.data.categories || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedClub) params.append('club', selectedClub);
      if (selectedCategory) params.append('category', selectedCategory);
      if (tab === 'upcoming') params.append('upcoming', 'true');
      if (tab === 'past') params.append('status', 'completed');

      const res = await api.get(`/events?${params.toString()}`);
      if (res.data.success) {
        setEvents(res.data.events || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleClubSelect = (clubVal) => {
    setSelectedClub(clubVal);
    if (clubVal) {
      setSearchParams({ club: clubVal });
    } else {
      setSearchParams({});
    }
  };

  const filteredEvents = events.filter(e => 
    e.title?.toLowerCase().includes(search.toLowerCase()) ||
    e.description?.toLowerCase().includes(search.toLowerCase()) ||
    e.club_name?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredClubs = clubs.filter(c => 
    c.club_name?.toLowerCase().includes(search.toLowerCase()) ||
    c.club_code?.toLowerCase().includes(search.toLowerCase()) ||
    c.description?.toLowerCase().includes(search.toLowerCase()) ||
    c.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-zinc-950 min-h-screen">
      
      {/* Header & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-semibold text-zinc-300 uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Campus Directory • BMSIT&M</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            {viewMode === 'events' ? 'Explore Campus Events' : 'Campus Clubs & Student Bodies'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            {viewMode === 'events' 
              ? 'Discover technical workshops, hackathons, guest lectures, and cultural symposiums' 
              : 'Official student organizations, technical chapters, and cultural clubs'}
          </p>
        </div>

        {/* View Switcher: Events vs Clubs Directory */}
        <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800 self-start sm:self-auto shadow-sm">
          <button
            onClick={() => setViewMode('events')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              viewMode === 'events' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Events ({events.length})</span>
          </button>
          <button
            onClick={() => setViewMode('clubs')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              viewMode === 'clubs' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Clubs ({clubs.length})</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          
          {/* Keyword Search */}
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={viewMode === 'events' ? "Search events by title, club or topic..." : "Search clubs by name, code or category..."}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Club Dropdown */}
          <div>
            <select
              value={selectedClub}
              onChange={(e) => handleClubSelect(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
            >
              <option value="">All Clubs & Societies</option>
              {clubs.map(c => (
                <option key={c.id} value={c.club_code || c.club_name}>
                  {c.club_name} ({c.club_code})
                </option>
              ))}
            </select>
          </div>

          {/* Status Tabs for Events */}
          {viewMode === 'events' ? (
            <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800">
              <button
                onClick={() => setTab('upcoming')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  tab === 'upcoming' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Upcoming
              </button>
              <button
                onClick={() => setTab('all')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  tab === 'all' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setTab('past')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  tab === 'past' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Past
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-end px-3 text-xs text-zinc-400">
              <span>{filteredClubs.length} active organizations</span>
            </div>
          )}
        </div>

        {/* Visible Quick Filter Chips for Clubs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs pt-1 border-t border-zinc-800/60">
          <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
            <Building2 className="w-3 h-3" />
            <span>Club:</span>
          </span>
          <button
            onClick={() => handleClubSelect('')}
            className={`px-3 py-1.5 rounded-lg text-xs transition shrink-0 ${
              selectedClub === '' ? 'bg-white text-zinc-950 font-semibold shadow-sm' : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            All Clubs
          </button>
          {clubs.map(c => (
            <button
              key={c.id}
              onClick={() => handleClubSelect(c.club_code || c.club_name)}
              className={`px-3 py-1.5 rounded-lg text-xs transition shrink-0 flex items-center gap-1.5 ${
                selectedClub === (c.club_code || c.club_name) ? 'bg-white text-zinc-950 font-semibold shadow-sm' : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <span>{c.club_name}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                selectedClub === (c.club_code || c.club_name) ? 'bg-zinc-200 text-zinc-900 font-bold' : 'bg-zinc-800 text-zinc-400'
              }`}>
                {c.club_code}
              </span>
            </button>
          ))}
        </div>

        {/* Categories Chips */}
        {viewMode === 'events' && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
              <Tag className="w-3 h-3" />
              <span>Category:</span>
            </span>
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-3 py-1.5 rounded-lg text-xs transition shrink-0 ${
                selectedCategory === '' ? 'bg-white text-zinc-950 font-semibold shadow-sm' : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              All Categories
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.category_name)}
                className={`px-3 py-1.5 rounded-lg text-xs transition shrink-0 ${
                  selectedCategory === cat.category_name ? 'bg-white text-zinc-950 font-semibold shadow-sm' : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {cat.category_name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {viewMode === 'events' ? (
        /* 1. Events Listing */
        loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <div key={n} className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 animate-pulse h-72" />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-16 text-center bg-zinc-900 rounded-2xl border border-zinc-800 space-y-3">
            <Calendar className="w-10 h-10 text-zinc-600 mx-auto" />
            <h3 className="text-base font-bold text-white">No Matching Events Found</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              Try adjusting your search query, selecting another club or category, or clearing active filters.
            </p>
            <button
              onClick={() => { setSearch(''); handleClubSelect(''); setSelectedCategory(''); setTab('all'); }}
              className="px-4 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )
      ) : (
        /* 2. Clubs Directory */
        loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(n => (
              <div key={n} className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 animate-pulse h-56" />
            ))}
          </div>
        ) : filteredClubs.length === 0 ? (
          <div className="p-16 text-center bg-zinc-900 rounded-2xl border border-zinc-800 space-y-3">
            <Building2 className="w-10 h-10 text-zinc-600 mx-auto" />
            <h3 className="text-base font-bold text-white">No Clubs Found</h3>
            <p className="text-xs text-zinc-400">No registered student organizations matched your search filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClubs.map(c => (
              <div 
                key={c.id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-zinc-700 transition-all flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-3">
                    <span className="px-2.5 py-0.5 rounded-md bg-zinc-800 font-mono font-semibold text-zinc-200 border border-zinc-700 text-[10px]">
                      {c.club_code}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 text-[10px] font-medium border border-zinc-700">
                      {c.category}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2">{c.club_name}</h3>
                  <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed mb-4">{c.description}</p>

                  <div className="pt-3 border-t border-zinc-800 space-y-1 text-xs text-zinc-400">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Lead Coordinator:</span>
                      <span className="text-zinc-300 font-medium">{c.lead_coordinator_name || 'Assigned'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Official Email:</span>
                      <span className="text-zinc-300 font-mono text-[11px]">{c.lead_coordinator_email || '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-800 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-500 font-mono">Est. {c.established_year || 2022}</span>
                  <button
                    onClick={() => {
                      handleClubSelect(c.club_code || c.club_name);
                      setViewMode('events');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs transition-colors"
                  >
                    <span>View Events</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
};

export default EventsExplorerPage;
