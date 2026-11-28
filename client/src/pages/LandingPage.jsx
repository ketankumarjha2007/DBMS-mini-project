import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, QrCode, Award, Shield, ArrowRight, Sparkles, 
  CheckCircle, Users, Building, Database, Zap, BookOpen
} from 'lucide-react';
import api from '../api/axios';
import EventCard from '../components/common/EventCard';

const LandingPage = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [stats, setStats] = useState({
    events: 10,
    students: 25,
    clubs: 5,
    certificates: 8
  });

  useEffect(() => {
    fetchFeaturedEvents();
  }, []);

  const fetchFeaturedEvents = async () => {
    try {
      const res = await api.get('/events?upcoming=true');
      if (res.data.success) {
        setFeaturedEvents(res.data.events.slice(0, 3));
      }
    } catch {
      // fallback to empty
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32 px-4 sm:px-6 lg:px-8">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-[#6957F5]/25 to-[#17B890]/20 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          
          {/* Tagline Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel border border-[#6957F5]/40 text-xs font-semibold text-[#8B7DFC] mb-6 shadow-lg shadow-[#6957F5]/10 animate-pulse">
            <Sparkles className="w-4 h-4 text-[#17B890]" />
            <span>Official BMSIT&M Campus Event Infrastructure</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-tight leading-[1.1]">
            One Campus. <br />
            <span className="bg-gradient-to-r from-[#6957F5] via-purple-400 to-[#17B890] bg-clip-text text-transparent">
              Every Event.
            </span> One Platform.
          </h1>

          <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Eliminate fragmented WhatsApp notices and Google Forms. Experience centralized event scheduling, real-time QR attendance passes, and cryptographically verified PDF credentials.
          </p>

          {/* Action CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/events"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white font-bold text-sm shadow-xl shadow-[#6957F5]/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>Explore Live Events</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl glass-panel hover:bg-slate-800/80 text-slate-200 font-semibold text-sm border border-slate-700/80 flex items-center justify-center gap-2 transition-all"
            >
              <span>Sign In to Dashboard</span>
            </Link>
          </div>

          {/* Demo Credentials Quick-Card for Evaluators */}
          <div className="mt-12 p-4 rounded-2xl glass-panel border border-slate-700/80 text-left max-w-xl mx-auto text-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-[#6957F5]" />
                <span>Instant Demo Access Credentials</span>
              </span>
              <span className="text-[10px] text-slate-400">Password: (same for each)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
              <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                <p className="text-[#8B7DFC] font-bold">Admin</p>
                <p className="text-slate-300 truncate">admin@campusevents.edu</p>
                <p className="text-slate-400 text-[10px]">Pass: Admin@123</p>
              </div>
              <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                <p className="text-[#17B890] font-bold">Coordinator</p>
                <p className="text-slate-300 truncate">codechef@campusevents.edu</p>
                <p className="text-slate-400 text-[10px]">Pass: Coord@123</p>
              </div>
              <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                <p className="text-purple-400 font-bold">Student</p>
                <p className="text-slate-300 truncate">student1@campusevents.edu</p>
                <p className="text-slate-400 text-[10px]">Pass: Student@123</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Value Props */}
      <section className="py-16 border-t border-slate-800/80 bg-[#0B132B]/50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Engineered for Academic Excellence</h2>
            <p className="text-slate-400 text-sm mt-2">
              Solving real campus logistical hurdles with strict relational database rigor and modern web engineering.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass-panel p-6 rounded-2xl border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-[#6957F5]/20 flex items-center justify-center text-[#8B7DFC] mb-4">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Centralized Lifecycle</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Club proposal, administrative dean approval, venue clash prevention, and automatic seat capacity limits.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-[#17B890]/20 flex items-center justify-center text-[#17B890] mb-4">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Instant QR Check-In</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Unique cryptographic pass tokens with anti-duplicate validation. Built-in camera scanner with manual fallback.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Automated PDF Certificates</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Strict attendance verification before issuance. Generates high-res PDFKit certificates with public QR verification.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">3NF MySQL Engine</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Relational schema with ACID transactions, row-level locks, views, stored procedures, and triggers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Upcoming Events */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">Upcoming Campus Events</h2>
              <p className="text-xs text-slate-400 mt-1">Discover technical buildathons, cultural showcases and leadership summits.</p>
            </div>
            <Link
              to="/events"
              className="text-xs font-semibold text-[#8B7DFC] hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredEvents.length > 0 ? (
              featuredEvents.map(event => (
                <EventCard key={event.id} event={event} />
              ))
            ) : (
              <div className="col-span-3 text-center py-12 glass-panel rounded-2xl text-slate-400 text-sm">
                Loading events from campusEvents database...
              </div>
            )}
          </div>
        </div>
      </section>

    </div>
  );
};

export default LandingPage;
