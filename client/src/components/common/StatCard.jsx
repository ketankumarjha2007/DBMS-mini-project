import React from 'react';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";

const StatCard = ({ title, value, icon: Icon, trend, subtitle }) => {
  const display = typeof value === 'number' ? value.toLocaleString('en-IN') : value;
  const trendText = typeof trend === 'string' ? trend.trim() : trend;
  const negative = typeof trendText === 'string' && trendText.startsWith('-');

  return (
    <div className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 transition-colors duration-200 hover:border-[#d8b46a]/40">
      <div className="flex items-center gap-2 text-sm text-zinc-400">
        {Icon && <Icon className="h-4 w-4 shrink-0 text-[#d8b46a]" />}
        <span className="truncate">{title}</span>
      </div>

      <p className={`${SERIF} mt-3 break-words text-4xl font-semibold leading-none tracking-tight text-white tabular-nums`}>
        {display}
      </p>

      {(subtitle || trendText) && (
        <p className="mt-2.5 flex flex-wrap items-baseline gap-x-2 text-[13px] text-zinc-500">
          {trendText && (
            <span className={`font-semibold ${negative ? 'text-rose-300' : 'text-emerald-300'}`}>{trendText}</span>
          )}
          {subtitle && <span>{subtitle}</span>}
        </p>
      )}
    </div>
  );
};

export default StatCard;