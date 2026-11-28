import React from 'react';
import { Calendar, Heart, Shield, Terminal, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-[#090F20] text-slate-400 text-xs mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand & Tagline */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#6957F5] flex items-center justify-center text-white">
                <Calendar className="w-4 h-4" />
              </div>
              <span className="text-base font-bold text-white tracking-tight">campus<span className="text-[#6957F5]">Events</span></span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              One Campus. Every Event. One Platform. Centralized event scheduling, QR attendance and digital credential issuance for college campuses.
            </p>
          </div>

          {/* Academic Context */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Academic Project</h4>
            <ul className="space-y-2 text-xs">
              <li className="text-slate-400">Course: DBMS (1BCS303)</li>
              <li className="text-slate-400">Department of CSE</li>
              <li className="text-slate-400">BMS Institute of Technology & Management</li>
              <li className="text-slate-400">Semester: III | 2026 – 2027</li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/events" className="hover:text-white transition-colors">Explore Events</Link></li>
              <li><Link to="/verify" className="hover:text-white transition-colors">Certificate Verification</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Portal Login</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Student Sign Up</Link></li>
            </ul>
          </div>

          {/* Database Architecture */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">DBMS Stack</h4>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">MySQL 8.0</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">3NF Normalized</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">ACID Transactions</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">Row Locking</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">Stored Procedures</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">Database Triggers</span>
            </div>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© 2026 campusEvents. Developed by Department of Computer Science & Engineering, BMSIT&M.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-[#17B890]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#17B890]" />
              Production Ready
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
