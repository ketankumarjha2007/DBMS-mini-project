import React, { useState, useEffect } from 'react';
import {
  Plus, Search, CheckCircle2, AlertCircle, X, Users,
  Pencil, Trash2, Power
} from 'lucide-react';
import api from '../../api/axios';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b46a]';
const FIELD =
  'w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 transition focus:border-[#d8b46a] focus:outline-none focus:ring-2 focus:ring-[#d8b46a]/25';

const EMPTY_FORM = {
  club_name: '',
  club_code: '',
  description: '',
  category: 'Technical',
  established_year: 2026,
  status: 'active'
};

const Dialog = ({ title, onClose, children }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-2xl border border-stone-800 bg-[#1b1917] p-6 shadow-2xl sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className={`${SERIF} text-2xl font-semibold tracking-tight text-stone-50`}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-800 hover:text-stone-100 ${FOCUS}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

const ManageClubsPage = () => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClub, setEditingClub] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState({ text: '', type: 'success' });
  const [search, setSearch] = useState('');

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

  const openCreateModal = () => {
    setEditingClub(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (club) => {
    setEditingClub(club);
    setFormData({
      club_name: club.club_name || '',
      club_code: club.club_code || '',
      description: club.description || '',
      category: club.category || 'Technical',
      established_year: club.established_year || 2026,
      status: club.status || 'active'
    });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingClub(null);
    setFormError('');
  };

  const handleSaveClub = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editingClub) {
        const res = await api.put(`/clubs/${editingClub.id}`, formData);
        if (res.data.success) {
          setFeedback({ text: `Club "${formData.club_name}" updated successfully.`, type: 'success' });
          closeModal();
          fetchClubs();
        }
      } else {
        const res = await api.post('/clubs', formData);
        if (res.data.success) {
          setFeedback({ text: 'New campus club registered successfully.', type: 'success' });
          closeModal();
          setFormData(EMPTY_FORM);
          fetchClubs();
        }
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save club.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (club) => {
    const nextStatus = club.status === 'active' ? 'inactive' : 'active';
    try {
      const res = await api.put(`/clubs/${club.id}`, { status: nextStatus });
      if (res.data.success) {
        setFeedback({
          text: `Club "${club.club_name}" marked as ${nextStatus}.`,
          type: 'success'
        });
        fetchClubs();
      }
    } catch (err) {
      setFeedback({
        text: err.response?.data?.message || 'Failed to update club status.',
        type: 'error'
      });
    }
  };

  const handleDeleteClub = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await api.delete(`/clubs/${deleteTarget.id}`);
      if (res.data.success) {
        setFeedback({ text: res.data.message || 'Club deleted.', type: 'success' });
        setDeleteTarget(null);
        fetchClubs();
      }
    } catch (err) {
      setFeedback({
        text: err.response?.data?.message || 'Could not delete club.',
        type: 'error'
      });
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = clubs.filter(
    (c) =>
      (c.club_name || '').toLowerCase().includes(q) ||
      (c.club_code || '').toLowerCase().includes(q)
  );

  const sum = (key) => clubs.reduce((t, c) => t + (Number(c[key]) || 0), 0);
  const activeCount = clubs.filter((c) => c.status === 'active').length;
  const stat = (v) => (loading ? '–' : v.toLocaleString('en-IN'));

  const stats = [
    { label: 'Clubs', value: stat(clubs.length) },
    { label: 'Active', value: stat(activeCount) },
    { label: 'Events hosted', value: stat(sum('total_events')) },
    { label: 'Registrations', value: stat(sum('total_registrations')) },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="rounded-3xl bg-[#0f3b2e] px-5 pb-7 pt-7 text-white ring-1 ring-[#d8b46a]/25 sm:px-9 sm:pt-9">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h1 className={`${SERIF} text-3xl font-semibold leading-[1.05] tracking-tight sm:text-5xl`}>
              Clubs and societies
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#a9cdbf]">
              The official student clubs on campus, and how active each one has been.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className={`inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-[#d8b46a] px-4 py-2.5 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] active:translate-y-px ${FOCUS}`}
          >
            <Plus className="h-4 w-4" />
            <span>Register a club</span>
          </button>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-[#d8b46a]/25 pt-6 lg:grid-cols-4 lg:gap-x-0">
          {stats.map(({ label, value }) => (
            <div
              key={label}
              className="lg:border-l lg:border-[#d8b46a]/20 lg:pl-7 lg:first:border-l-0 lg:first:pl-0"
            >
              <dt className="text-[13px] text-[#a9cdbf]">{label}</dt>
              <dd className={`${SERIF} mt-1 text-3xl font-semibold leading-none tabular-nums sm:text-4xl`}>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {feedback.text && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-xl border-l-4 px-4 py-3.5 text-sm ${
            feedback.type === 'error'
              ? 'border-rose-400 bg-rose-400/10 text-rose-300'
              : 'border-emerald-400 bg-emerald-400/10 text-emerald-300'
          }`}
        >
          {feedback.type === 'error'
            ? <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" />
            : <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0" />}
          <span className="flex-1">{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback({ text: '', type: 'success' })}
            aria-label="Dismiss message"
            className={`rounded p-0.5 opacity-70 transition hover:opacity-100 ${FOCUS}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Clubs */}
      <section className="rounded-2xl border border-stone-800 bg-[#1b1917] p-4 sm:p-7">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className={`${SERIF} text-2xl font-semibold tracking-tight text-stone-50`}>All clubs</h2>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-stone-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or code"
              aria-label="Search clubs by name or code"
              className={`${FIELD} pl-10`}
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-stone-800" />
            ))}
          </div>
        ) : clubs.length === 0 ? (
          <div className="py-14 text-center">
            <Users className="mx-auto mb-3 h-8 w-8 text-stone-600" />
            <p className="font-semibold text-stone-100">No clubs registered yet</p>
            <p className="mt-1 text-sm text-stone-400">Register the first club and its coordinators can start hosting events.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center">
            <p className="font-semibold text-stone-100">No club matches "{search}"</p>
            <p className="mt-1 text-sm text-stone-400">Try a different name or the club's short code.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-800 text-[13px] text-stone-400">
                  <th className="pb-3 pr-4 font-semibold">Club</th>
                  <th className="pb-3 pr-4 font-semibold">Lead coordinator</th>
                  <th className="pb-3 pr-4 text-right font-semibold">Events</th>
                  <th className="pb-3 pr-4 text-right font-semibold">Registrations</th>
                  <th className="pb-3 pr-4 font-semibold">Status</th>
                  <th className="pb-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800/70">
                {filtered.map((c) => {
                  const isActive = c.status === 'active';
                  return (
                    <tr key={c.id} className="transition hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex min-w-[3.5rem] justify-center rounded-lg border border-[#d8b46a]/40 bg-[#d8b46a]/10 px-2.5 py-1 text-[13px] font-bold tracking-wide text-[#e6c67f]">
                            {c.club_code}
                          </span>
                          <div>
                            <span className="font-semibold text-stone-100">{c.club_name}</span>
                            {c.category && <p className="text-xs text-stone-500">{c.category}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        {c.lead_coordinator_name ? (
                          <span className="text-stone-300">{c.lead_coordinator_name}</span>
                        ) : (
                          <span className="text-stone-500">Not assigned</span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-semibold tabular-nums text-stone-200">
                        {c.total_events || 0}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-semibold tabular-nums text-stone-200">
                        {c.total_registrations || 0}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-flex items-center gap-2 text-[13px] font-semibold ${
                            isActive ? 'text-emerald-300' : 'text-stone-400'
                          }`}
                        >
                          <span className={`h-2 w-2 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-stone-500'}`} />
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(c)}
                            className={`inline-flex items-center gap-1 rounded-lg border border-stone-700 px-2.5 py-1.5 text-xs font-semibold text-stone-200 transition hover:border-[#d8b46a] hover:text-[#d8b46a] ${FOCUS}`}
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(c)}
                            className={`inline-flex items-center gap-1 rounded-lg border border-stone-700 px-2.5 py-1.5 text-xs font-semibold transition ${
                              isActive
                                ? 'text-amber-300 hover:border-amber-400'
                                : 'text-emerald-300 hover:border-emerald-400'
                            } ${FOCUS}`}
                          >
                            <Power className="h-3 w-3" />
                            <span>{isActive ? 'Deactivate' : 'Activate'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            className={`inline-flex items-center gap-1 rounded-lg border border-stone-700 px-2.5 py-1.5 text-xs font-semibold text-rose-400 transition hover:border-rose-400 ${FOCUS}`}
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Register / Edit dialog */}
      {modalOpen && (
        <Dialog title={editingClub ? 'Edit club' : 'Register a club'} onClose={closeModal}>
          {formError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border-l-4 border-rose-400 bg-rose-400/10 px-3.5 py-3 text-sm text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSaveClub} className="space-y-4">
            <div>
              <label htmlFor="club_name" className="mb-1.5 block text-[13px] font-semibold text-stone-300">
                Club name
              </label>
              <input
                id="club_name"
                type="text"
                required
                autoFocus
                value={formData.club_name}
                onChange={(e) => setFormData({ ...formData, club_name: e.target.value })}
                placeholder="e.g. AI & Robotics Society"
                className={FIELD}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="club_code" className="mb-1.5 block text-[13px] font-semibold text-stone-300">
                  Short code
                </label>
                <input
                  id="club_code"
                  type="text"
                  required
                  value={formData.club_code}
                  onChange={(e) => setFormData({ ...formData, club_code: e.target.value.toUpperCase() })}
                  placeholder="e.g. AIRS"
                  className={`${FIELD} font-semibold tracking-wide`}
                />
              </div>
              <div>
                <label htmlFor="category" className="mb-1.5 block text-[13px] font-semibold text-stone-300">
                  Category
                </label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className={FIELD}
                >
                  <option value="Technical">Technical</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Sports">Sports</option>
                  <option value="Literary">Literary</option>
                  <option value="Social">Social</option>
                </select>
              </div>
            </div>

            {editingClub && (
              <div>
                <label htmlFor="club_status" className="mb-1.5 block text-[13px] font-semibold text-stone-300">
                  Status
                </label>
                <select
                  id="club_status"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className={FIELD}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            )}

            <div>
              <label htmlFor="description" className="mb-1.5 block text-[13px] font-semibold text-stone-300">
                Description
              </label>
              <textarea
                id="description"
                rows={3}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="What the club does and who it's for"
                className={`${FIELD} resize-y leading-relaxed`}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={closeModal}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-300 transition hover:bg-stone-800 hover:text-stone-100 ${FOCUS}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className={`rounded-xl bg-[#d8b46a] px-5 py-2.5 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] active:translate-y-px disabled:opacity-60 ${FOCUS}`}
              >
                {saving ? 'Saving…' : editingClub ? 'Save changes' : 'Register club'}
              </button>
            </div>
          </form>
        </Dialog>
      )}

      {/* Delete confirmation dialog */}
      {deleteTarget && (
        <Dialog title="Delete this club?" onClose={() => setDeleteTarget(null)}>
          <p className="text-sm leading-relaxed text-stone-300">
            This permanently removes <strong className="text-stone-100">{deleteTarget.club_name}</strong>. Deletion is
            only allowed if the club has no registered events.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              disabled={saving}
              className={`rounded-xl border border-stone-700 px-4 py-2 text-sm font-semibold text-stone-300 transition hover:bg-stone-800 ${FOCUS}`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteClub}
              disabled={saving}
              className={`rounded-xl bg-rose-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-400 disabled:opacity-50 ${FOCUS}`}
            >
              {saving ? 'Deleting…' : 'Delete club'}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
};

export default ManageClubsPage;
