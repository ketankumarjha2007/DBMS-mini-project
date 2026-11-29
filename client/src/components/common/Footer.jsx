import React from 'react';
import { Calendar, Shield } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950 text-zinc-400 text-xs mt-auto py-8 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white">
              <Calendar className="w-3.5 h-3.5 text-zinc-300" />
            </div>
            <span className="text-sm font-bold text-white tracking-tight">campus<span className="text-zinc-400">Events</span></span>
          </div>

          <p className="text-zinc-500 text-center sm:text-right">
            Department of Computer Science & Engineering • DBMS Mini Project
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
