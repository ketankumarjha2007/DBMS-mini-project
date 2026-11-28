import React from 'react';

const StatCard = ({ title, value, icon: Icon, trend, subtitle }) => {
  return (
    <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-sm transition-all hover:border-zinc-700">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">{title}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
        {subtitle && (
          <span className="text-xs text-zinc-500 font-medium">{subtitle}</span>
        )}
      </div>

      {trend && (
        <div className="mt-2 text-[11px] flex items-center gap-1.5 text-zinc-400">
          <span className="font-semibold text-emerald-400">{trend}</span>
          <span className="text-zinc-500">vs historical baseline</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
