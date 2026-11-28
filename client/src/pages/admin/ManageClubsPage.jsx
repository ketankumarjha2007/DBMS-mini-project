import React, { useState, useEffect } from 'react';
import { Building, Plus, Search, Edit, Trash2, CheckCircle2, AlertCircle, X, Users } from 'lucide-react';
import api from '../../api/axios';

const ManageClubsPage = () => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    club_name: '',
    club_code: '',
    description: '',
    category: 'Technical',
    established_year: 2026
  });
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/clubs');
      if (res.data.success) {
        setClubs(res.data.clubs || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClub = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/clubs', formData);
      if (res.data.success) {
        setFeedback('New campus club registered successfully.');
        setModalOpen(false);
        setFormData({ club_name: '', club_code: '', description: '', category: 'Technical', established_year: 2026 });
        fetchClubs();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create club.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Campus Clubs & Societies</h1>
          <p className="text-xs text-zinc-400 mt-1">Manage official student clubs and coordinator appointments</p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold shadow-sm flex items-center gap-2 self-start sm:self-auto transition"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Club</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Clubs Table */}
      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 space-y-4 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-semibold">Club Code</th>
                <th className="pb-3 font-semibold">Club Name</th>
                <th className="pb-3 font-semibold">Lead Coordinator</th>
                <th className="pb-3 font-semibold">Total Events</th>
                <th className="pb-3 font-semibold">Registrations</th>
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {clubs.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500 text-xs">
                    <Users className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                    <p className="font-semibold text-zinc-300">No campus clubs registered yet</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Click "Register New Club" above to create your first club.</p>
                  </td>
                </tr>
              )}
              {clubs.map((c) => (
                <tr key={c.id} className="hover:bg-zinc-800/40 transition">
                  <td className="py-3 font-mono font-bold text-white">{c.club_code}</td>
                  <td className="py-3 font-medium text-zinc-200">{c.club_name}</td>
                  <td className="py-3 text-zinc-400">{c.lead_coordinator_name || 'Unassigned'}</td>
                  <td className="py-3 text-zinc-300 font-mono font-semibold">{c.total_events || 0}</td>
                  <td className="py-3 text-emerald-400 font-mono font-semibold">{c.total_registrations || 0}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-sm font-bold text-white">Register Campus Club</h3>
              <button onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleCreateClub} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Club Name</label>
                <input
                  type="text"
                  required
                  value={formData.club_name}
                  onChange={(e) => setFormData({ ...formData, club_name: e.target.value })}
                  placeholder="e.g. AI & Robotics Society"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Club Short Code</label>
                <input
                  type="text"
                  required
                  value={formData.club_code}
                  onChange={(e) => setFormData({ ...formData, club_code: e.target.value })}
                  placeholder="e.g. AIRS"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs uppercase font-mono placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Club mandate and charter..."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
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
                  Register Club
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageClubsPage;
