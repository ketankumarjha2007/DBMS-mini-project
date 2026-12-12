import React, { useState, useEffect } from 'react';
import { Plus, Search, CheckCircle2, AlertCircle, X, Users } from 'lucide-react';
import api from '../../api/axios';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';
const FIELD =
  'w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 transition focus:border-[#d8b46a] focus:outline-none focus:ring-2 focus:ring-[#d8b46a]/25';

const EMPTY_FORM = {
  club_name: '',
  club_code: '',
  description: '',
  category: 'Technical',
  established_year: 2026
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
        className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className={`${SERIF} text-2xl font-semibold tracking-tight text-white`}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white ${FOCUS}`}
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
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState('');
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

  const closeModal = () => {
    setModalOpen(false);
    setFormError('');
  };

  const handleCreateClub = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const res = await api.post('/clubs', formData);
      if (res.data.success) {
        setFeedback('New campus club registered successfully.');
        setModalOpen(false);
        setFormData(EMPTY_FORM);
        fetchClubs();
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create club.');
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
  const activeCount = clubs.filter((c) => c.is_active).length;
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
      <section className="rounded-3xl bg-[#0f3b2e] px-6 pb-7 pt-7 text-white ring-1 ring-[#d8b46a]/25 sm:px-9 sm:pt-9">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h1 className={`${SERIF} text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl`}>
              Clubs and societies
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#a9cdbf]">
              The official student clubs on campus, and how active each one has been.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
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
              <dd className={`${SERIF} mt-1 text-4xl font-semibold leading-none tabular-nums`}>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-xl border-l-4 border-emerald-400 bg-emerald-400/10 px-4 py-3.5 text-sm text-emerald-300"
        >
          <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0" />
          <span className="flex-1">{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback('')}
            aria-label="Dismiss message"
            className={`rounded p-0.5 opacity-70 transition hover:opacity-100 ${FOCUS}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Clubs */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-7">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className={`${SERIF} text-2xl font-semibold tracking-tight text-white`}>All clubs</h2>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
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
              <div key={i} className="h-12 animate-pulse rounded-xl bg-zinc-800" />
            ))}
          </div>
        ) : clubs.length === 0 ? (
          <div className="py-14 text-center">
            <Users className="mx-auto mb-3 h-8 w-8 text-zinc-600" />
            <p className="font-semibold text-white">No clubs registered yet</p>
            <p className="mt-1 text-sm text-zinc-400">Register the first club and its coordinators can start hosting events.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center">
            <p className="font-semibold text-white">No club matches "{search}"</p>
            <p className="mt-1 text-sm text-zinc-400">Try a different name or the club's short code.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-[13px] text-zinc-400">
                  <th className="pb-3 pr-4 font-semibold">Club</th>
                  <th className="pb-3 pr-4 font-semibold">Lead coordinator</th>
                  <th className="pb-3 pr-4 text-right font-semibold">Events</th>
                  <th className="pb-3 pr-4 text-right font-semibold">Registrations</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filtered.map((c) => (
                  <tr key={c.id} className="transition hover:bg-white/[0.03]">
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex min-w-[3.5rem] justify-center rounded-lg border border-[#d8b46a]/40 bg-[#d8b46a]/10 px-2.5 py-1 text-[13px] font-bold tracking-wide text-[#e6c67f]">
                          {c.club_code}
                        </span>
                        <span className="font-semibold text-white">{c.club_name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      {c.lead_coordinator_name ? (
                        <span className="text-zinc-300">{c.lead_coordinator_name}</span>
                      ) : (
                        <span className="text-zinc-500">Not assigned</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-right font-semibold tabular-nums text-zinc-200">
                      {c.total_events || 0}
                    </td>
                    <td className="py-3.5 pr-4 text-right font-semibold tabular-nums text-zinc-200">
                      {c.total_registrations || 0}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`inline-flex items-center gap-2 text-[13px] font-semibold ${
                          c.is_active ? 'text-emerald-300' : 'text-zinc-400'
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${c.is_active ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
                        {c.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Register dialog */}
      {modalOpen && (
        <Dialog title="Register a club" onClose={closeModal}>
          {formError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border-l-4 border-rose-400 bg-rose-400/10 px-3.5 py-3 text-sm text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleCreateClub} className="space-y-4">
            <div>
              <label htmlFor="club_name" className="mb-1.5 block text-[13px] font-semibold text-zinc-300">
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

            <div>
              <label htmlFor="club_code" className="mb-1.5 block text-[13px] font-semibold text-zinc-300">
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
              <label htmlFor="description" className="mb-1.5 block text-[13px] font-semibold text-zinc-300">
                Description
              </label>
              <textarea
                id="description"
                rows={3}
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
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800 hover:text-white ${FOCUS}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className={`rounded-xl bg-[#d8b46a] px-5 py-2.5 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] active:translate-y-px disabled:opacity-60 ${FOCUS}`}
              >
                {saving ? 'Registering…' : 'Register club'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
};

export default ManageClubsPage;