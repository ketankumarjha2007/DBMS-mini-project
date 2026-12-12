import React from 'react';
import { Link } from 'react-router-dom';
import { formatTimeRange } from '../../utils/dateUtils';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const TICK_COUNT = 30;
// One shared column layout keeps every block on the same left edge
const COLUMNS = 'grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-x-4';

const EventCard = ({ event }) => {
  const registeredCount = parseInt(event.registered_count || 0, 10);
  const maxCapacity = parseInt(event.max_capacity || 100, 10);
  const seatsRemaining = Math.max(0, maxCapacity - registeredCount);
  const soldOut = seatsRemaining === 0;

  // Every tick is an equal slice of total capacity
  let filledTicks = registeredCount > 0
    ? Math.max(1, Math.round((registeredCount / maxCapacity) * TICK_COUNT))
    : 0;
  filledTicks = Math.min(filledTicks, soldOut ? TICK_COUNT : TICK_COUNT - 1);

  const hasFee = parseFloat(event.registration_fee) > 0;
  const ended = event.status === 'completed' || event.status === 'cancelled';

  const date = new Date(event.event_date);
  const validDate = !Number.isNaN(date.getTime());
  const part = (options) => (validDate ? date.toLocaleDateString('en-IN', options) : '');

  let status = `${seatsRemaining} ${seatsRemaining === 1 ? 'seat' : 'seats'} left`;
  if (soldOut) status = 'Sold out';
  if (ended) status = event.status === 'cancelled' ? 'Cancelled' : 'Ended';

  return (
    <article className="group relative flex h-full min-w-0 flex-col rounded-lg border border-stone-800 bg-[#1b1917] transition-colors duration-200 hover:border-stone-600">
      <div className={`${COLUMNS} flex-1 content-start p-4 sm:p-5`}>
        {/* Date */}
        <time dateTime={validDate ? date.toISOString() : undefined} className="text-center">
          <span className="block text-xs font-semibold text-[#d8b46a]">{part({ month: 'short' })}</span>
          <span className={`${SERIF} block text-4xl font-semibold leading-none tabular-nums text-stone-50`}>
            {validDate ? date.getDate() : '–'}
          </span>
          <span className="mt-1 block text-xs text-stone-500">{part({ weekday: 'short' })}</span>
        </time>

        {/* Heading */}
        <div className="min-w-0">
          <p className="mb-1.5 break-words text-[13px] leading-5 text-stone-400">
            <span className="font-semibold text-[#d8b46a]">{event.club_code || event.club_name}</span>
            {event.category_name && <> · {event.category_name}</>}
          </p>
          <h3 className={`${SERIF} min-h-[3.5rem] break-words text-lg font-semibold leading-7 sm:text-xl text-stone-50`}>
            <Link
              to={`/events/${event.id}`}
              className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[#d8b46a]"
            >
              {event.title}
            </Link>
          </h3>
        </div>

        <p className="col-start-2 mt-2 line-clamp-3 min-h-[4.5rem] break-words text-sm leading-6 text-stone-400">
          {event.description}
        </p>

        <dl className="col-span-2 mt-4 space-y-1 border-t border-stone-800 pt-4 text-sm leading-6">
          <div className={COLUMNS}>
            <dt className="text-center text-stone-500">Time</dt>
            <dd className="min-w-0 break-words text-stone-200">
              {formatTimeRange(event.start_time, event.end_time)}
            </dd>
          </div>
          <div className={COLUMNS}>
            <dt className="text-center text-stone-500">Venue</dt>
            <dd className="min-w-0 break-words text-stone-200">
              {event.venue_name}
              {event.building ? `, ${event.building}` : ''}
            </dd>
          </div>
        </dl>
      </div>

      {/* Ticket stub */}
      <div className="relative border-t border-dashed border-stone-700 p-4 sm:p-5">
        <span aria-hidden="true" className="absolute -left-px -top-2 h-4 w-2 rounded-r-full border border-l-0 border-stone-800 bg-stone-950" />
        <span aria-hidden="true" className="absolute -right-px -top-2 h-4 w-2 rounded-l-full border border-r-0 border-stone-800 bg-stone-950" />

        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[13px]">
          <span className={`font-semibold ${soldOut && !ended ? 'text-[#e8937c]' : 'text-stone-200'}`}>
            {status}
          </span>
          <span className="tabular-nums text-stone-500">
            {registeredCount} of {maxCapacity} booked
          </span>
        </div>

        <div
          role="img"
          aria-label={`${registeredCount} of ${maxCapacity} seats booked`}
          className="grid h-2 grid-cols-[repeat(30,minmax(0,1fr))] gap-[2px]"
        >
          {Array.from({ length: TICK_COUNT }, (_, i) => (
            <span
              key={i}
              className={
                i >= filledTicks ? 'bg-stone-800'
                  : ended ? 'bg-stone-500'
                  : soldOut ? 'bg-[#d9735a]'
                  : 'bg-[#d8b46a]'
              }
            />
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className={`${SERIF} min-w-[3rem] text-center text-xl font-semibold text-stone-50 sm:min-w-[3.5rem]`}>
              {hasFee ? `₹${parseFloat(event.registration_fee)}` : 'Free'}
            </span>
            {event.is_registered && (
              <span className="text-sm font-semibold text-[#a9c48a]">✓ Registered</span>
            )}
          </div>
          <Link
            to={`/events/${event.id}`}
            aria-label={`View details for ${event.title}`}
            className="relative z-10 ml-auto whitespace-nowrap border-b border-[#d8b46a]/50 py-1 text-sm font-semibold text-[#e6c67f] transition-colors hover:border-[#e6c67f] hover:text-[#f2d99c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d8b46a]"
          >
            View details <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
};

export default EventCard;