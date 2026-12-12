import React, { useState, useEffect } from 'react';
import { Plus, Monitor, Volume2, Check, CheckCircle2, AlertCircle, X, Building2 } from 'lucide-react';
import api from '../../api/axios';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';
const FIELD =
  'w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 transition focus:border-[#d8b46a] focus:outline-none focus:ring-2 focus:ring-[#d8b46a]/25';

const EMPTY_FORM = {
  venue_name: '',
  building: '',
  capacity: 100,
  has_projector: true,
  has_sound_system: true
};

// Known facilities get a nice label and icon. Any other has_* flag the API sends
// (for example has_wifi) shows up on the card automatically.
const FACILITY_META = {
  has_projector: { label: 'Projector', icon: Monitor },
  has_sound_system: { label: 'Sound system', icon: Volume2 },
};

const humanizeFacility = (key) => {
  const t = key.replace(/^has_/, '').replace(/_/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const getFacilities = (venue) =>
  Object.keys(venue)
    .filter((k) => k.startsWith('has_') && (venue[k] === true || Number(venue[k]) === 1))
    .map((k) => ({
      key: k,
      label: FACILITY_META[k]?.label || humanizeFacility(k),
      icon: FACILITY_META[k]?.icon || Check,
    }));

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

const FacilityChip = ({ icon: Icon, label }) => (
  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8b46a]/40 bg-[#d8b46a]/10 px-2.5 py-1.5 text-[13px] font-semibold text-[#e6c67f]">
    <Icon className="h-3.5 w-3.5" />
    {label}
  </span>
);

const ManageVenuesPage = () => {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState(EMPTY_FORM);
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

  const closeModal = () => {
    setModalOpen(false);
    setFormError('');
  };

  const handleCreateVenue = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const res = await api.post('/venues', {
        ...formData,
        capacity: parseInt(formData.capacity, 10)
      });
      if (res.data.success) {
        setFeedback('New campus venue added successfully.');
        setModalOpen(false);
        setFormData(EMPTY_FORM);
        fetchVenues();
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create venue.');
    } finally {
      setSaving(false);
    }
  };

  const stat = (v) => (loading ? '–' : v.toLocaleString('en-IN'));
  const stats = [
    { label: 'Venues', value: stat(venues.length) },
    { label: 'Available now', value: stat(venues.filter((v) => v.is_available).length) },
    { label: 'Total seats', value: stat(venues.reduce((t, v) => t + (Number(v.capacity) || 0), 0)) },
    { label: 'Largest venue', value: stat(venues.reduce((m, v) => Math.max(m, Number(v.capacity) || 0), 0)) },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="rounded-3xl bg-[#0f3b2e] px-6 pb-7 pt-7 text-white ring-1 ring-[#d8b46a]/25 sm:px-9 sm:pt-9">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h1 className={`${SERIF} text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl`}>
              Venues and facilities
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#a9cdbf]">
              Auditoriums, seminar halls and labs that clubs can book for their events.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className={`inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-[#d8b46a] px-4 py-2.5 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] active:translate-y-px ${FOCUS}`}
          >
            <Plus className="h-4 w-4" />
            <span>Add a venue</span>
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

      {/* Venues */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading venues">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-60 animate-pulse rounded-2xl bg-zinc-900" />
          ))}
        </div>
      ) : venues.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 px-6 py-16 text-center">
          <Building2 className="mx-auto mb-3 h-8 w-8 text-zinc-600" />
          <p className="font-semibold text-white">No venues added yet</p>
          <p className="mt-1 text-sm text-zinc-400">Add a venue so coordinators can choose where their events happen.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {venues.map((v) => (
            <article
              key={v.id}
              className="flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate text-sm text-zinc-400">{v.building}</span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-2 text-[13px] font-semibold ${
                      v.is_available ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${v.is_available ? 'bg-emerald-400' : 'bg-amber-300'}`} />
                    {v.is_available ? 'Available' : 'Under maintenance'}
                  </span>
                </div>

                <h2 className={`${SERIF} mt-3 break-words text-2xl font-semibold leading-tight tracking-tight text-white`}>
                  {v.venue_name}
                </h2>
              </div>

              <div>
                <p className="flex items-baseline gap-2">
                  <span className={`${SERIF} text-5xl font-semibold leading-none tabular-nums text-[#e6c67f]`}>
                    {v.capacity}
                  </span>
                  <span className="text-sm text-zinc-400">seats</span>
                </p>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-800 pt-4">
                  {getFacilities(v).length > 0 ? (
                    getFacilities(v).map((f) => <FacilityChip key={f.key} icon={f.icon} label={f.label} />)
                  ) : (
                    <span className="text-[13px] text-zinc-500">No facilities listed</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add dialog */}
      {modalOpen && (
        <Dialog title="Add a venue" onClose={closeModal}>
          {formError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border-l-4 border-rose-400 bg-rose-400/10 px-3.5 py-3 text-sm text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleCreateVenue} className="space-y-4">
            <div>
              <label htmlFor="venue_name" className="mb-1.5 block text-[13px] font-semibold text-zinc-300">
                Venue name
              </label>
              <input
                id="venue_name"
                type="text"
                required
                autoFocus
                value={formData.venue_name}
                onChange={(e) => setFormData({ ...formData, venue_name: e.target.value })}
                placeholder="e.g. Mechanical Seminar Hall"
                className={FIELD}
              />
            </div>

            <div>
              <label htmlFor="building" className="mb-1.5 block text-[13px] font-semibold text-zinc-300">
                Building and floor
              </label>
              <input
                id="building"
                type="text"
                required
                value={formData.building}
                onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                placeholder="e.g. Academic Block 2, Ground Floor"
                className={FIELD}
              />
            </div>

            <div>
              <label htmlFor="capacity" className="mb-1.5 block text-[13px] font-semibold text-zinc-300">
                Seating capacity
              </label>
              <input
                id="capacity"
                type="number"
                required
                min={1}
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className={FIELD}
              />
            </div>

            <fieldset>
              <legend className="mb-1.5 text-[13px] font-semibold text-zinc-300">Facilities</legend>
              <div className="flex flex-wrap gap-3">
                {Object.entries(FACILITY_META).map(([key, { label }]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-200"
                  >
                    <input
                      type="checkbox"
                      checked={!!formData[key]}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.checked })}
                      className="h-4 w-4 accent-[#d8b46a]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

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
                {saving ? 'Saving…' : 'Save venue'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
};

export default ManageVenuesPage;