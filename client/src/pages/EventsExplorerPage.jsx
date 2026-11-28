import React, { useState, useEffect } from 'react';
import { Search, Filter, Calendar, Tag, Building, X } from 'lucide-react';
import api from '../api/axios';
import EventCard from '../components/common/EventCard';

const EventsExplorerPage = () => {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedClub, setSelectedClub] = useState('');
  const [tab, setTab] = useState('upcoming'); // 'upcoming', 'all', 'past'

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [search, selectedCategory, selectedClub, tab]);

  const fetchMetadata = async () => {
    try {
      const [catRes, clubRes] = await Promise.all([
        api.get('/categories'),
        api.get('/clubs')
      ]);
      if (catRes.data.success) setCategories(catRes.data.categories);
      if (clubRes.data.success) setClubs(clubRes.data.clubs);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedCategory) params.append('category', selectedCategory);
      if (selectedClub) params.append('club', selectedClub);
      if (tab === 'upcoming') params.append('upcoming', 'true');

      const res = await api.get(`/events?${params.toString()}`);
      if (res.data.success) {
        let list = res.data.events;
        if (tab === 'past') {
          list = list.filter(e => new Date(e.event_date) < new Date());
        }
        setEvents(list);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedClub('');
    setTab('upcoming');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Explore Campus Events
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Browse upcoming student club activities, hackathons, guest lectures, and cultural fests.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-800 space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event title, keywords, or club name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
            />
          </div>

          {/* Club Dropdown */}
          <div className="w-full md:w-56">
            <select
              value={selectedClub}
              onChange={(e) => setSelectedClub(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700/80 text-white text-xs focus:outline-none focus:border-[#6957F5]"
            >
              <option value="">All Campus Clubs</option>
              {clubs.map(c => (
                <option key={c.id} value={c.club_code}>{c.club_name}</option>
              ))}
            </select>
          </div>

          {/* Tab Filter */}
          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 w-full md:w-auto shrink-0">
            <button
              onClick={() => setTab('upcoming')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                tab === 'upcoming' ? 'bg-[#6957F5] text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Upcoming
            </button>
            <button
              onClick={() => setTab('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                tab === 'all' ? 'bg-[#6957F5] text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              All Events
            </button>
            <button
              onClick={() => setTab('past')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                tab === 'past' ? 'bg-[#6957F5] text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Completed
            </button>
          </div>
        </div>

        {/* Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 pb-1 text-xs no-scrollbar">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1 rounded-full text-xs shrink-0 font-medium transition ${
              selectedCategory === '' ? 'bg-[#17B890] text-slate-950 font-bold' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            All Categories
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.category_name)}
              className={`px-3 py-1 rounded-full text-xs shrink-0 font-medium transition ${
                selectedCategory === cat.category_name ? 'bg-[#17B890] text-slate-950 font-bold' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat.category_name} ({cat.event_count || 0})
            </button>
          ))}

          {(selectedCategory || selectedClub || search) && (
            <button
              onClick={resetFilters}
              className="px-2.5 py-1 rounded-full text-xs text-red-400 hover:bg-red-500/10 shrink-0 flex items-center gap-1 transition"
            >
              <X className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Events Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="glass-card rounded-2xl p-5 h-64 animate-pulse bg-slate-800/30" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl border border-slate-800 space-y-3">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No events match your search criteria</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search terms or clearing the active category and club filters.
          </p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-[#6957F5] text-white text-xs font-semibold"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {events.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
};

export default EventsExplorerPage;
