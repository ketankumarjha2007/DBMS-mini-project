import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, ArrowRight } from 'lucide-react';
import { formatDate, formatTimeRange } from '../../utils/dateUtils';

const EventCard = ({ event }) => {
  const registeredCount = parseInt(event.registered_count || 0, 10);
  const maxCapacity = parseInt(event.max_capacity || 100, 10);
  const seatsRemaining = Math.max(0, maxCapacity - registeredCount);
  const fillPercentage = Math.min(100, Math.round((registeredCount / maxCapacity) * 100));

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition-all flex flex-col justify-between shadow-sm">
      <div>
        {/* Category & Club Code */}
        <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-3">
          <span className="font-semibold text-zinc-300 uppercase tracking-wider">{event.club_code || event.club_name}</span>
          <span className="px-2.5 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 text-[10px] font-medium">
            {event.category_name}
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="text-base font-bold text-white line-clamp-1 hover:text-zinc-300 transition-colors">
          <Link to={`/events/${event.id}`}>{event.title}</Link>
        </h3>
        <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
          {event.description}
        </p>

        {/* Logistics Information */}
        <div className="mt-4 space-y-1.5 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            <span className="font-medium text-zinc-300">{formatDate(event.event_date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            <span>{formatTimeRange(event.start_time, event.end_time)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            <span className="truncate">{event.venue_name} ({event.building})</span>
          </div>
        </div>

        {/* Capacity Progress Bar */}
        <div className="mt-4 pt-3 border-t border-zinc-800">
          <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1.5">
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3 text-zinc-500" />
              <span>{registeredCount} / {maxCapacity} Booked</span>
            </span>
            <span className={`font-semibold ${seatsRemaining === 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {seatsRemaining === 0 ? 'Sold Out' : `${seatsRemaining} seats left`}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-300 ${
                fillPercentage >= 100 ? 'bg-rose-500' : fillPercentage > 75 ? 'bg-amber-400' : 'bg-zinc-300'
              }`}
              style={{ width: `${fillPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="mt-5 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
        <span className="font-semibold text-zinc-300">
          {parseFloat(event.registration_fee) > 0 ? `₹${event.registration_fee}` : 'Free Entry'}
        </span>
        <Link
          to={`/events/${event.id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-[11px] transition-colors"
        >
          <span>View Details</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
};

export default EventCard;
