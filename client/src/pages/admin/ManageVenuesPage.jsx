import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Users, Monitor, Volume2, CheckCircle2, AlertCircle, X, Building2 } from 'lucide-react';
import api from '../../api/axios';

const ManageVenuesPage = () => {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    venue_name: '',
    building: '',
    capacity: 100,
    has_projector: true,
    has_sound_system: true
  });
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    setLoading(true);
    try {
      const res = await api.get('/venues');
      if (res.data.success) {
        setVenues(res.data.venues || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVenue = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/venues', {
        ...formData,
        capacity: parseInt(formData.capacity, 10)
      });
      if (res.data.success) {
        setFeedback('New campus venue added successfully.');
        setModalOpen(false);
        setFormData({ venue_name: '', building: '', capacity: 100, has_projector: true, has_sound_system: true });
        fetchVenues();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create venue.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Campus Venues & Facilities</h1>
          <p className="text-xs text-zinc-400 mt-1">Manage auditoriums, seminar halls, and laboratory allocations</p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold shadow-sm flex items-center gap-2 self-start sm:self-auto transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Campus Venue</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Venues Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {venues.map(v => (
          <div key={v.id} className="bg-zinc-900 rounded-2xl p-5 border border-zinc-800 shadow-sm flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                <span className="font-semibold text-zinc-300">{v.building}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {v.is_available ? 'Available' : 'Maintenance'}
                </span>
              </div>

              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-zinc-400" />
                <span>{v.venue_name}</span>
              </h3>

              <div className="mt-4 space-y-2 text-xs text-zinc-400">
                <div className="flex items-center justify-between">
                  <span>Seating Capacity:</span>
                  <span className="font-mono font-bold text-white flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{v.capacity} Seats</span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>AV Projector:</span>
                  <span className={`font-semibold ${v.has_projector ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {v.has_projector ? 'Equipped' : 'None'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Sound System:</span>
                  <span className={`font-semibold ${v.has_sound_system ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {v.has_sound_system ? 'Equipped' : 'None'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500">
              <span>Clash Prevention Active</span>
              <span className="font-mono text-zinc-400">ID: #{v.id}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-sm font-bold text-white">Add Campus Facility</h3>
              <button onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleCreateVenue} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Venue / Facility Name</label>
                <input
                  type="text"
                  required
                  value={formData.venue_name}
                  onChange={(e) => setFormData({ ...formData, venue_name: e.target.value })}
                  placeholder="e.g. Mechanical Seminar Hall"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Building Location</label>
                <input
                  type="text"
                  required
                  value={formData.building}
                  onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                  placeholder="e.g. Academic Block 2, Ground Floor"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Max Seating Capacity</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div className="flex items-center gap-4 pt-1 text-xs text-zinc-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.has_projector}
                    onChange={(e) => setFormData({ ...formData, has_projector: e.target.checked })}
                    className="rounded bg-zinc-950 border-zinc-700"
                  />
                  <span>AV Projector</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.has_sound_system}
                    onChange={(e) => setFormData({ ...formData, has_sound_system: e.target.checked })}
                    className="rounded bg-zinc-950 border-zinc-700"
                  />
                  <span>Sound / PA</span>
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold"
                >
                  Save Venue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageVenuesPage;
