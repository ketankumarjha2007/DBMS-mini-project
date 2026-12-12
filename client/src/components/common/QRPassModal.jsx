import React, { useState, useEffect } from 'react';
import { X, Copy, Check } from 'lucide-react';
import QRCode from 'qrcode';
import { formatDate, formatTime } from '../../utils/dateUtils';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";

const getToken = (pass) =>
  pass?.registration_token || pass?.token || (pass?.id ? `REG-${pass.id}` : '');

const QRPassModal = ({ isOpen, onClose, passData }) => {
  const [qrSrc, setQrSrc] = useState('');
  const [qrFailed, setQrFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const token = getToken(passData);
  const savedQr = passData?.qr_code_url;

  useEffect(() => {
    let cancelled = false;
    // Clear the previous pass so an old QR never shows for a new event
    setQrSrc('');
    setQrFailed(false);
    setCopied(false);

    const useSaved = () => {
      if (savedQr) setQrSrc(savedQr);
      else setQrFailed(true);
    };

    if (!token) {
      useSaved();
      return undefined;
    }

    QRCode.toDataURL(token, {
      width: 320,
      margin: 1.5,
      color: { dark: '#000000', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    })
      .then((url) => { if (!cancelled) setQrSrc(url); })
      .catch(() => { if (!cancelled) useSaved(); });

    return () => { cancelled = true; };
  }, [token, savedQr]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !passData) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const rows = [
    ['Date', passData.event_date ? formatDate(passData.event_date) : 'To be announced'],
    ['Time', passData.start_time ? formatTime(passData.start_time) : 'To be announced'],
    ['Venue', [passData.venue_name || 'Campus venue', passData.building].filter(Boolean).join(', ')],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex overflow-y-auto bg-black/85 p-4 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pass-title"
        onClick={(e) => e.stopPropagation()}
        className="relative m-auto w-full max-w-[22rem] rounded-lg border border-stone-800 bg-[#1b1917]"
      >
        <div className="flex items-start justify-between gap-4 p-5">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold leading-5 text-[#d8b46a]">{passData.club_name || 'Host club'}</p>
            <h3 id="pass-title" className={`${SERIF} mt-1 line-clamp-2 text-xl font-semibold leading-7 text-stone-50`}>
              {passData.event_title || 'Campus event'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close"
            className="-mr-1.5 -mt-1.5 rounded-md p-1.5 text-stone-400 hover:bg-stone-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d8b46a]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pb-5">
          <div className="flex justify-center rounded-md bg-white p-4">
            {qrSrc ? (
              <img src={qrSrc} alt="Entry QR code" className="h-52 w-52 object-contain" />
            ) : (
              <div className="flex h-52 w-52 items-center justify-center text-center text-sm text-stone-500">
                {qrFailed ? 'QR code unavailable. Show the token below.' : 'Generating QR code…'}
              </div>
            )}
          </div>
          <p className="mt-3 text-center text-[13px] text-stone-400">Show this to the coordinator at check-in.</p>
        </div>

        <div className="relative border-t border-dashed border-stone-700 p-5">
          <span aria-hidden="true" className="absolute -left-px -top-2 h-4 w-2 rounded-r-full border border-l-0 border-stone-800 bg-[#080706]" />
          <span aria-hidden="true" className="absolute -right-px -top-2 h-4 w-2 rounded-l-full border border-r-0 border-stone-800 bg-[#080706]" />

          <dl className="space-y-1 text-sm leading-6">
            {rows.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4">
                <dt className="text-stone-500">{label}</dt>
                <dd className="text-stone-200">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 border-t border-stone-800 pt-4">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-stone-500">Attendance token</span>
              {token && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#e6c67f] hover:text-[#f2d99c]"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
            <p className="mt-1 select-all break-all font-mono text-[13px] text-stone-200">{token || 'Not available'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRPassModal;