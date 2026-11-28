import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PlusCircle, Calendar, Clock, MapPin, Users, Tag, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../api/axios';

const CreateEventPage = () => {
  const { user } = useAuth();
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!formData.club_id) {
      setError('Please select or register a club first.');
      setLoading(false);
      return;
    }

    const deadlineValue = formData.registration_deadline || `${formData.event_date} 09:00:00`;

    try {
      const res = await api.post('/events', {
        ...formData,
        club_id: parseInt(formData.club_id, 10),
        category_id: parseInt(formData.category_id, 10),
        venue_id: parseInt(formData.venue_id, 10),
        max_capacity: parseInt(formData.max_capacity, 10),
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

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Back Link */}
      <Link to="/coordinator" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Coordinator Hub</span>
      </Link>

      {/* Form Container */}
      <div className="bg-zinc-900 rounded-2xl p-6 sm:p-8 border border-zinc-800 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Host New Campus Event</h1>
            <p className="text-xs text-zinc-400 mt-0.5">Submit event proposal for venue reservation and administrative approval</p>
          </div>
        </div>

        {clubs.length === 0 && (
          <div className="mb-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>No campus clubs registered yet. Please create a club first from the Admin portal.</span>
            </div>
            <Link to="/admin/clubs" className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 rounded font-semibold text-[11px]">
              Manage Clubs
            </Link>
          </div>
        )}

        {error && (
          <div className="mb-5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Event Title</label>
            <input
              type="text"
              required
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. NextGen Web3 & AI Hackathon 2026"
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Detailed Description & Agenda</label>
            <textarea
              required
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Outline the schedule, eligibility rules, prerequisites, and workshop deliverables..."
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Dropdown Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Hosting Club</label>
              <select
                required
                name="club_id"
                value={formData.club_id}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
              >
                {clubs.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.club_name} ({c.club_code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Category</label>
              <select
                required
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Campus Venue</label>
              <select
                required
                name="venue_id"
                value={formData.venue_id}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
              >
                {venues.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.venue_name} (Cap: {v.capacity})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Event Date</label>
              <input
                type="date"
                required
                name="event_date"
                value={formData.event_date}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Start Time</label>
              <input
                type="time"
                required
                name="start_time"
                value={formData.start_time}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">End Time</label>
              <input
                type="time"
                required
                name="end_time"
                value={formData.end_time}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
              />
            </div>
          </div>

          {/* Capacity, Deadline & Fee */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Max Capacity (Seats)</label>
              <input
                type="number"
                required
                min={1}
                name="max_capacity"
                value={formData.max_capacity}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Registration Deadline</label>
              <input
                type="datetime-local"
                name="registration_deadline"
                value={formData.registration_deadline}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Registration Fee (₹)</label>
              <input
                type="number"
                min={0}
                step="0.01"
                name="registration_fee"
                value={formData.registration_fee}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Link
              to="/coordinator"
              className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || clubs.length === 0}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold shadow-sm transition disabled:opacity-50"
            >
              {loading ? 'Submitting Proposal...' : 'Submit Event Proposal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEventPage;
