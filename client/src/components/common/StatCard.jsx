import React from 'react';

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'primary', trend }) => {
  const colorMap = {
    primary: 'from-[#6957F5]/20 to-[#6957F5]/5 border-[#6957F5]/30 text-[#8B7DFC]',
    accent: 'from-[#17B890]/20 to-[#17B890]/5 border-[#17B890]/30 text-[#17B890]',
    amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/30 text-amber-400',
    rose: 'from-rose-500/20 to-rose-500/5 border-rose-500/30 text-rose-400',
    blue: 'from-blue-500/20 to-blue-500/5 border-blue-500/30 text-blue-400',
  };

  const currentStyle = colorMap[color] || colorMap.primary;

  return (
    <div className={`p-5 rounded-2xl bg-gradient-to-br ${currentStyle} border backdrop-blur-md shadow-lg transition-transform duration-200 hover:scale-[1.01]`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5 tracking-tight">{value}</h3>
          {subtitle && (
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 pt-2.5 border-t border-white/5 text-[11px] text-slate-400 flex items-center gap-1.5">
          <span className="font-semibold text-[#17B890]">{trend}</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
