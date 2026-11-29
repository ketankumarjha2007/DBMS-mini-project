import React, { useState, useEffect } from 'react';
import { X, QrCode, Calendar, MapPin, ShieldCheck, Copy, Check } from 'lucide-react';
import QRCode from 'qrcode';
import { formatDate, formatTime } from '../../utils/dateUtils';

const QRPassModal = ({ isOpen, onClose, passData }) => {
  const [qrSrc, setQrSrc] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!passData) return;

    // Generate high-resolution QR data URL from the registration token
    const token = passData.registration_token || passData.token || `REG-${passData.id || ''}`;
    
    if (token) {
      QRCode.toDataURL(token, {
        width: 320,
        margin: 1.5,
        color: {
          dark: '#000000',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'H'
      })
        .then((url) => setQrSrc(url))
        .catch(() => {
          // Fallback to passData.qr_code_url or external QR API
          if (passData.qr_code_url && passData.qr_code_url.startsWith('data:image')) {
            setQrSrc(passData.qr_code_url);
          } else {
            setQrSrc(`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(token)}`);
          }
        });
    } else if (passData.qr_code_url) {
      setQrSrc(passData.qr_code_url);
    }
  }, [passData]);

  if (!isOpen || !passData) return null;

  const handleCopy = () => {
    const token = passData.registration_token || passData.token || '';
    if (token) {
      navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const token = passData.registration_token || passData.token || 'N/A';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl text-center">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-400 uppercase tracking-wider mb-3">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Verified Event Pass</span>
        </div>

        <h3 className="text-base font-semibold text-zinc-100 line-clamp-1">{passData.event_title || 'Campus Event'}</h3>
        <p className="text-xs text-zinc-400 mt-0.5">{passData.club_name || 'Host Club'}</p>

        {/* Dynamic High-Contrast QR Code Display */}
        <div className="my-5 p-3 rounded-xl bg-white mx-auto inline-block shadow-md">
          {qrSrc ? (
            <img
              src={qrSrc}
              alt="Official Entry QR Pass"
              className="w-48 h-48 object-contain rounded"
            />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center bg-zinc-100 text-zinc-500 text-xs">
              Generating QR Pass...
            </div>
          )}
        </div>

        {/* Token string with Copy Action */}
        <div className="bg-zinc-950 rounded-xl p-3 border border-zinc-800 text-left mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500">Attendance Token</span>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white font-medium transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400 text-[10px]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span className="text-[10px]">Copy</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs font-mono font-semibold text-zinc-200 truncate select-all">{token}</p>
        </div>

        {/* Event Logistics Summary */}
        <div className="space-y-2 text-xs text-zinc-300 text-left bg-zinc-950/60 rounded-xl p-3 border border-zinc-800/80">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>
              {passData.event_date ? formatDate(passData.event_date) : 'Date TBD'} 
              {passData.start_time ? ` • ${formatTime(passData.start_time)}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">{passData.venue_name || 'Campus Venue'} {passData.building ? `(${passData.building})` : ''}</span>
          </div>
        </div>

        <p className="text-[11px] text-zinc-400 mt-4 leading-relaxed">
          Present this optical QR pass to the coordinator at venue check-in.
        </p>
      </div>
    </div>
  );
};

export default QRPassModal;
