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
        setClubs(clubRes.data.clubs);
        if (clubRes.data.clubs.length > 0) {
          setFormData(prev => ({ ...prev, club_id: clubRes.data.clubs[0].id }));
        }
      }
      if (catRes.data.success) {
        setCategories(catRes.data.categories);
        if (catRes.data.categories.length > 0) {
          setFormData(prev => ({ ...prev, category_id: catRes.data.categories[0].id }));
        }
      }
      if (venueRes.data.success) {
        setVenues(venueRes.data.venues);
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

    // Format deadline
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
      <Link to="/coordinator" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Coordinator Hub</span>
      </Link>

      {/* Form Container */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-[#6957F5]/20 text-[#8B7DFC]">
            <PlusCircle className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Host New Campus Event</h1>
            <p className="text-xs text-slate-400 mt-0.5">Submit event proposal for venue reservation and administrative approval</p>
          </div>
        </div>

        {error && (
          <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 p-4 rounded-xl bg-[#17B890]/15 border border-[#17B890]/30 text-[#17B890] text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Event Title</label>
            <input
              type="text"
              required
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. NextGen Web3 & AI Hackathon 2026"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Detailed Description & Agenda</label>
            <textarea
              required
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Explain the objectives, topics covered, target audience, prerequisites, and outcomes..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
            />
          </div>

          {/* Club & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Host Club</label>
              <select
                name="club_id"
                value={formData.club_id}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#6957F5]"
              >
                {clubs.map(c => (
                  <option key={c.id} value={c.id}>{c.club_name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Event Category</label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#6957F5]"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.category_name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Venue & Capacity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Venue Reservation</label>
              <select
                name="venue_id"
                value={formData.venue_id}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#6957F5]"
              >
                {venues.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.venue_name} ({v.building} • Max: {v.capacity})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Event Max Capacity (Seats)</label>
              <input
                type="number"
                required
                min={5}
                name="max_capacity"
                value={formData.max_capacity}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#6957F5]"
              />
            </div>
          </div>

          {/* Date, Start Time & End Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Event Date</label>
              <input
                type="date"
                required
                name="event_date"
                value={formData.event_date}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#6957F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Start Time</label>
              <input
                type="time"
                required
                name="start_time"
                value={formData.start_time}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#6957F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">End Time</label>
              <input
                type="time"
                required
                name="end_time"
                value={formData.end_time}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#6957F5]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white font-bold text-xs uppercase tracking-wider shadow-xl shadow-[#6957F5]/25 transition disabled:opacity-50 mt-6"
          >
            {loading ? 'Submitting for Approval...' : 'Submit Event Proposal'}
          </button>
        </form>
      </div>

    </div>
  );
};

export default CreateEventPage;
