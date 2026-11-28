import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, ArrowRight, ShieldCheck } from 'lucide-react';

const EventCard = ({ event }) => {
  const isFull = event.registered_count >= event.max_capacity;
  const isPast = new Date(event.event_date) < new Date();
  const seatsRemaining = Math.max(0, event.max_capacity - event.registered_count);
  const fillPercentage = Math.min(100, Math.round((event.registered_count / event.max_capacity) * 100));

  const formattedDate = new Date(event.event_date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 group">
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#6957F5]/15 text-[#8B7DFC] border border-[#6957F5]/30">
            {event.club_name || 'Club Event'}
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700/60">
            {event.category_name || 'General'}
          </span>
        </div>

        {/* Title & Description */}
        <Link to={`/events/${event.id}`}>
          <h3 className="text-base font-bold text-white group-hover:text-[#8B7DFC] transition-colors line-clamp-1">
            {event.title}
          </h3>
        </Link>
        <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
          {event.description}
        </p>

        {/* Event Logistics Info */}
        <div className="mt-4 space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-2 text-slate-400">
            <Calendar className="w-3.5 h-3.5 text-[#6957F5] shrink-0" />
            <span>{formattedDate}</span>
            <span className="text-slate-600">•</span>
            <Clock className="w-3.5 h-3.5 text-[#6957F5] shrink-0" />
            <span>{event.start_time?.substring(0, 5)} - {event.end_time?.substring(0, 5)}</span>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <MapPin className="w-3.5 h-3.5 text-[#17B890] shrink-0" />
            <span className="truncate">{event.venue_name} ({event.building})</span>
          </div>
        </div>

        {/* Capacity Meter */}
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="text-slate-400 flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span>Capacity</span>
            </span>
            <span className="font-semibold text-slate-200">
              {event.registered_count} / {event.max_capacity}
              <span className={`ml-1 text-[10px] ${seatsRemaining === 0 ? 'text-red-400' : 'text-[#17B890]'}`}>
                ({seatsRemaining === 0 ? 'Full' : `${seatsRemaining} left`})
              </span>
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-300 ${
                fillPercentage >= 100 ? 'bg-red-500' : fillPercentage > 75 ? 'bg-amber-500' : 'bg-gradient-to-r from-[#6957F5] to-[#17B890]'
              }`}
              style={{ width: `${fillPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
        <div>
          {isPast ? (
            <span className="text-[11px] font-semibold text-slate-400">Completed</span>
          ) : isFull ? (
            <span className="text-[11px] font-semibold text-red-400">Housefull</span>
          ) : (
            <span className="text-[11px] font-semibold text-[#17B890]">Registration Open</span>
          )}
        </div>

        <Link
          to={`/events/${event.id}`}
          className="flex items-center gap-1.5 text-xs font-semibold text-[#8B7DFC] hover:text-white transition-colors"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
};

export default EventCard;
