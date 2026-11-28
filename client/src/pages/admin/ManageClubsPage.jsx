import React, { useState, useEffect } from 'react';
import { Building, Plus, Search, Edit, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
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
        setClubs(res.data.clubs);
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
          <h1 className="text-2xl font-extrabold text-white">Campus Clubs & Societies</h1>
          <p className="text-xs text-slate-400 mt-1">Manage official student clubs and faculty coordinators</p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white text-xs font-bold shadow-lg shadow-[#6957F5]/25 flex items-center gap-2 self-start sm:self-auto transition"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Club</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-[#17B890]/15 border border-[#17B890]/30 text-[#17B890] text-xs">
          {feedback}
        </div>
      )}

      {/* Clubs Table */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-semibold">Club Code</th>
                <th className="pb-3 font-semibold">Club Name</th>
                <th className="pb-3 font-semibold">Category</th>
                <th className="pb-3 font-semibold">Lead Coordinator</th>
                <th className="pb-3 font-semibold">Total Events</th>
                <th className="pb-3 font-semibold">Registrations</th>
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {clubs.map(c => (
                <tr key={c.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 font-mono font-bold text-[#8B7DFC]">{c.club_code}</td>
                  <td className="py-3 font-medium text-white">{c.club_name}</td>
                  <td className="py-3 text-slate-400">{c.category}</td>
                  <td className="py-3 text-slate-300">{c.lead_coordinator_name || 'Unassigned'}</td>
                  <td className="py-3 text-slate-300 font-mono font-semibold">{c.total_events}</td>
                  <td className="py-3 text-[#17B890] font-mono font-semibold">{c.total_registrations}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#17B890]/20 text-[#17B890]">
                      {c.status}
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
          <div className="w-full max-w-md glass-panel bg-[#0B132B] rounded-2xl p-6 border border-slate-700 space-y-4">
            <h3 className="text-base font-bold text-white">Register Campus Club</h3>
            <form onSubmit={handleCreateClub} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Club Name</label>
                <input
                  type="text"
                  required
                  value={formData.club_name}
                  onChange={(e) => setFormData({ ...formData, club_name: e.target.value })}
                  placeholder="e.g. AI & Robotics Club"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Club Short Code</label>
                <input
                  type="text"
                  required
                  value={formData.club_code}
                  onChange={(e) => setFormData({ ...formData, club_code: e.target.value })}
                  placeholder="e.g. AIRC"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs uppercase font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                >
                  <option value="Technical">Technical</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Social Outreach">Social Outreach</option>
                  <option value="Management">Management</option>
                  <option value="Sports & Fitness">Sports & Fitness</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Charter and goals of the club..."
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
                  Save Club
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
