import React, { useState, useEffect } from 'react';
import { Building, Plus, Users, MapPin, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';

const ManageVenuesPage = () => {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    venue_name: '',
    building: '',
    floor_level: 'Ground Floor',
    capacity: 100,
    facilities: ''
  });

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    setLoading(true);
    try {
      const res = await api.get('/venues');
      if (res.data.success) {
        setVenues(res.data.venues);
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
        setModalOpen(false);
        setFormData({ venue_name: '', building: '', floor_level: 'Ground Floor', capacity: 100, facilities: '' });
        fetchVenues();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add venue.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Campus Venues & Facilities</h1>
          <p className="text-xs text-slate-400 mt-1">Manage auditoriums, seminar halls, computing labs and outdoor spaces</p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white text-xs font-bold shadow-lg shadow-[#6957F5]/25 flex items-center gap-2 self-start sm:self-auto transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Venue</span>
        </button>
      </div>

      {/* Venues Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {venues.map(v => (
          <div key={v.id} className="glass-panel rounded-2xl p-5 border border-slate-700/80 shadow-lg flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#17B890]/20 text-[#17B890]">
                  {v.is_available ? 'Available' : 'Maintenance'}
                </span>
                <span className="text-[11px] font-mono text-purple-400 font-semibold">
                  {v.total_events_booked} events hosted
                </span>
              </div>

              <h3 className="text-base font-bold text-white">{v.venue_name}</h3>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#6957F5]" />
                <span>{v.building} • {v.floor_level}</span>
              </p>

              <div className="mt-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-slate-400 flex items-center gap-1 text-[11px]">
                    <Users className="w-3 h-3 text-[#17B890]" />
                    <span>Seating Capacity</span>
                  </span>
                  <span className="font-bold text-white font-mono">{v.capacity} seats</span>
                </div>
                <p className="text-[10px] text-slate-400 line-clamp-2 mt-1">
                  {v.facilities || 'Standard AV and audio projection setup'}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel bg-[#0B132B] rounded-2xl p-6 border border-slate-700 space-y-4">
            <h3 className="text-base font-bold text-white">Add Campus Venue</h3>
            <form onSubmit={handleCreateVenue} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Venue Name</label>
                <input
                  type="text"
                  required
                  value={formData.venue_name}
                  onChange={(e) => setFormData({ ...formData, venue_name: e.target.value })}
                  placeholder="e.g. Dr. Homi Bhabha Seminar Hall"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Building</label>
                  <input
                    type="text"
                    required
                    value={formData.building}
                    onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                    placeholder="e.g. CSE Block"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Floor Level</label>
                  <input
                    type="text"
                    required
                    value={formData.floor_level}
                    onChange={(e) => setFormData({ ...formData, floor_level: e.target.value })}
                    placeholder="e.g. 2nd Floor"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Max Capacity (Seats)</label>
                <input
                  type="number"
                  required
                  min={10}
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Facilities / Audio-Visual</label>
                <textarea
                  rows={2}
                  value={formData.facilities}
                  onChange={(e) => setFormData({ ...formData, facilities: e.target.value })}
                  placeholder="Projectors, sound system, air conditioning, lab workstations..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white text-xs font-bold"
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
