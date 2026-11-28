import React, { useState, useEffect } from 'react';
import { Search, Calendar, Filter, MapPin, Users, ArrowRight, Tag, SlidersHorizontal, Sparkles } from 'lucide-react';
import api from '../api/axios';
import EventCard from '../components/common/EventCard';

const EventsExplorerPage = () => {
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedClub, setSelectedClub] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [tab, setTab] = useState('upcoming'); // 'upcoming' | 'all' | 'past'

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

  const filteredEvents = events.filter(e => 
    e.title?.toLowerCase().includes(search.toLowerCase()) ||
    e.description?.toLowerCase().includes(search.toLowerCase()) ||
    e.club_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-zinc-950 min-h-screen">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-semibold text-zinc-300 uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Campus Calendar</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Explore Campus Events</h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Browse technical workshops, hackathons, guest lectures, and cultural events
        </p>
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
              placeholder="Search by event title, club or topic..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Club Filter */}
          <div>
            <select
              value={selectedClub}
              onChange={(e) => setSelectedClub(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
            >
              <option value="">All Clubs & Societies</option>
              {clubs.map(c => (
                <option key={c.id} value={c.club_code || c.club_name}>
                  {c.club_name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Tabs */}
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
        </div>

        {/* Categories Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider shrink-0 mr-1">Category:</span>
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
      </div>

      {/* Events Listing */}
      {loading ? (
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
            Try adjusting your search query, selecting another category, or clearing active filters.
          </p>
          <button
            onClick={() => { setSearch(''); setSelectedClub(''); setSelectedCategory(''); setTab('all'); }}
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
      )}
    </div>
  );
};

export default EventsExplorerPage;
