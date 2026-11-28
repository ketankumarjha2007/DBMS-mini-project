import React from 'react';
import { X, QrCode, Calendar, MapPin, User, ShieldCheck } from 'lucide-react';

const QRPassModal = ({ isOpen, onClose, passData }) => {
  if (!isOpen || !passData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-sm glass-panel bg-[#0B132B] rounded-3xl p-6 border border-[#6957F5]/40 shadow-2xl shadow-[#6957F5]/20 text-center">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Card Header */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6957F5]/10 border border-[#6957F5]/30 text-[11px] font-bold text-[#8B7DFC] uppercase tracking-wider mb-3">
          <ShieldCheck className="w-3.5 h-3.5 text-[#17B890]" />
          <span>Official Event Pass</span>
        </div>

        <h3 className="text-lg font-bold text-white line-clamp-1">{passData.event_title}</h3>
        <p className="text-xs text-slate-400 mt-0.5">{passData.club_name}</p>

        {/* Dynamic QR Code Display */}
        <div className="my-5 p-4 rounded-2xl bg-white mx-auto inline-block shadow-xl">
          <img
            src={passData.qr_code_url}
            alt="Event Entry QR Code"
            className="w-48 h-48 object-contain"
          />
        </div>

        {/* Token string */}
        <div className="bg-slate-900/80 rounded-xl p-2.5 border border-slate-800 text-[11px] font-mono text-slate-300 select-all mb-4">
          <p className="text-[9px] uppercase tracking-wider text-slate-400 mb-0.5">Verification Token</p>
          <p className="truncate font-bold text-[#8B7DFC]">{passData.registration_token}</p>
        </div>

        {/* Event Logistics Summary */}
        <div className="space-y-1.5 text-xs text-slate-300 text-left bg-slate-900/40 rounded-xl p-3 border border-slate-800/60">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#6957F5] shrink-0" />
            <span>{new Date(passData.event_date).toLocaleDateString()} • {passData.start_time?.substring(0, 5)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#17B890] shrink-0" />
            <span className="truncate">{passData.venue_name} ({passData.building})</span>
          </div>
        </div>

        <p className="text-[10px] text-slate-400 mt-4 leading-normal">
          Present this digital QR pass to the event coordinator at the venue entrance to confirm your attendance.
        </p>
      </div>
    </div>
  );
};

export default QRPassModal;
