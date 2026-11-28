import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, QrCode, Award, ShieldCheck, ArrowRight, 
  Users, CheckCircle2, MapPin, Database, Sparkles, Building2
} from 'lucide-react';
import api from '../api/axios';

const LandingPage = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedEvents();
  }, []);

  const fetchFeaturedEvents = async () => {
    try {
      const res = await api.get('/events?limit=3');
      if (res.data.success) {
        setFeaturedEvents(res.data.events || []);
      }
    } catch {
      // silently handle
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-950 text-zinc-100 min-h-screen">
      
      {/* 1. Hero Section */}
      <section className="relative pt-24 pb-20 px-4 sm:px-6 lg:px-8 border-b border-zinc-800/80">
        <div className="max-w-5xl mx-auto text-center">
          
          {/* Institution Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-700/80 text-xs font-medium text-zinc-300 mb-8 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Campus Event Operations Platform</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            One Campus. Every Event.<br />
            <span className="text-zinc-400">One Centralized Platform.</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            A production-ready relational platform managing club events, registrations, real-time QR attendance check-in, and tamper-evident certificate issuance.
          </p>

          {/* Action CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/events"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs tracking-wide flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <span>Explore Events</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold text-xs border border-zinc-700/80 flex items-center justify-center gap-2 transition-all"
            >
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Platform Value Props */}
      <section className="py-20 border-b border-zinc-800/80 bg-zinc-900/30 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Engineered for Academic Excellence</h2>
            <p className="text-zinc-400 text-xs sm:text-sm mt-2">
              Replacing fragmented WhatsApp notices and spreadsheets with relational integrity and verified credentials.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 mb-4">
                <Calendar className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Centralized Lifecycle</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Proposal submission, dean approval, venue clash prevention, and automatic capacity capping.
              </p>
            </div>

            <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 mb-4">
                <QrCode className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Instant QR Check-In</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Unique cryptographic pass tokens with anti-duplicate validation and live camera optical scanning.
              </p>
            </div>

            <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 mb-4">
                <Award className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Verifiable Certificates</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Automated high-resolution PDF generation with SHA-256 integrity hashes and public verification registry.
              </p>
            </div>

            <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 mb-4">
                <Database className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Relational Rigor</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Strict 3NF/BCNF normalization, stored procedures with row-locking, active triggers, and material views.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Live Events Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-zinc-800/80">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Live On Campus</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Upcoming Events</h2>
            </div>
            <Link 
              to="/events" 
              className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-300 hover:text-white transition-colors"
            >
              <span>View All Events</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 animate-pulse h-64" />
              ))}
            </div>
          ) : featuredEvents.length === 0 ? (
            <div className="p-12 text-center bg-zinc-900 rounded-2xl border border-zinc-800">
              <Calendar className="w-8 h-8 text-zinc-500 mx-auto mb-3" />
              <p className="text-sm font-semibold text-zinc-200">No events currently scheduled</p>
              <p className="text-xs text-zinc-400 mt-1">Check back later or propose an event through a club coordinator.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredEvents.map((evt) => (
                <div 
                  key={evt.id} 
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-3">
                      <span className="font-semibold text-zinc-300 uppercase">{evt.club_code || evt.club_name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300">
                        {evt.category_name}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white line-clamp-2">{evt.title}</h3>
                    <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">{evt.description}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
                    <span>{new Date(evt.event_date).toLocaleDateString()}</span>
                    <Link
                      to={`/events/${evt.id}`}
                      className="font-semibold text-white hover:underline flex items-center gap-1"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Three-Role Operational Overview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-zinc-900/40">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Three Distinct Operational Portals</h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-2">Tailored permission levels for every campus stakeholder</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800">
              <h3 className="text-base font-bold text-white mb-2">Administrators</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Full platform oversight, club creation, coordinator appointments, venue scheduling, and moderation.
              </p>
              <ul className="text-xs text-zinc-400 space-y-1.5">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Interactive Recharts Analytics</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Venue Clash Prevention</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Event Approvals & Rejections</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800">
              <h3 className="text-base font-bold text-white mb-2">Club Coordinators</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Draft event proposals, track seat capacity, scan attendee QR codes, and issue digital certificates.
              </p>
              <ul className="text-xs text-zinc-400 space-y-1.5">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Optical Camera QR Scanner</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Manual Attendance Fallback</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-300" />
                  <span>One-Click Certificate Generation</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800">
              <h3 className="text-base font-bold text-white mb-2">Students</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Discover campus happenings, claim digital entry passes, view attendance records, and download certificates.
              </p>
              <ul className="text-xs text-zinc-400 space-y-1.5">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Instant Event Seat Booking</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Digital Pass Modal with Token</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Verified PDF Certificate Vault</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
