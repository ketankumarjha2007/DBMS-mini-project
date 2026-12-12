import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Download, Link2, Printer, Search, ShieldCheck, ShieldX, WifiOff } from 'lucide-react';
import QRCode from 'qrcode';
import api from '../api/axios';
import { formatDate, formatFullDate } from '../utils/dateUtils';

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950';
const display = { fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif" };
const serif = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const secondaryButton = `inline-flex items-center justify-center gap-2 rounded-full border border-zinc-700 px-6 py-3 text-sm font-bold text-zinc-200 hover:border-zinc-400 ${focusRing}`;
const primaryButton = `inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-zinc-950 hover:bg-zinc-200 disabled:opacity-60 ${focusRing}`;

const PAGE_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&display=swap');
  @media print {
    @page { size: A4 landscape; margin: 8mm; }
    .verify-page { min-height: 0 !important; padding: 0 !important; background: #fff !important; }
    .certificate { box-shadow: none !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; break-inside: avoid; }
  }
`;

// Official seal, drawn in SVG so it stays sharp in print.
const Seal = () => (
  <svg viewBox="0 0 120 120" className="h-28 w-28 text-[#8a6418]" role="img" aria-label="BMSIT&M official seal">
    <defs>
      <path id="seal-ring" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" />
    </defs>
    <g fill="none" stroke="currentColor">
      <circle cx="60" cy="60" r="56" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="51" strokeWidth=".75" />
      <circle cx="60" cy="60" r="34" strokeWidth="1.5" />
      <path d="M46 61 l10 10 l19 -21" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <text fill="currentColor" fontSize="9.5" fontWeight="700">
      <textPath href="#seal-ring" textLength="266" lengthAdjust="spacing">BMSIT&M ✦ OFFICIAL ✦ VERIFIED ✦</textPath>
    </text>
  </svg>
);

const Signature = ({ mark, name, title }) => (
  <div className="text-center">
    <p className="border-b border-[#16130d]/50 pb-1 text-lg italic" style={serif}>{mark}</p>
    <p className="mt-1.5 text-xs font-bold">{name}</p>
    <p className="text-xs text-[#16130d]/60">{title}</p>
  </div>
);

const Certificate = ({ data, qrSrc }) => (
  <article className="certificate rounded-md bg-[#fbf7ec] p-2.5 text-[#16130d] shadow-2xl shadow-black sm:p-4">
    <div className="border-2 border-[#8a6418] p-1">
      <div className="border border-[#8a6418]/50 px-5 py-8 sm:px-10 print:py-5">
        <header className="text-center">
          <h2 className="text-2xl font-bold leading-tight sm:text-3xl" style={serif}>
            BMS Institute of Technology & Management
          </h2>
          <p className="mt-1 text-xs text-[#16130d]/60">
            Autonomous Institute Affiliated to VTU, Belagavi. Dept. of Computer Science & Engineering
          </p>
        </header>

        <div className="mt-8 text-center print:mt-4">
          <h3 className="text-4xl font-bold leading-none text-[#8a6418] sm:text-5xl" style={serif}>
            Certificate of Participation
          </h3>
          <p className="mt-5 text-lg italic text-[#16130d]/70 print:mt-3" style={serif}>This official credential certifies that</p>
          <p className="mx-auto mt-2 max-w-2xl break-words border-b border-[#8a6418]/50 pb-2 text-4xl font-bold sm:text-6xl print:text-5xl" style={serif}>
            {data.studentName}
          </p>
          <p className="mt-3 text-sm font-semibold">
            USN {data.studentUsn}
            {data.department && <span className="ml-4 font-normal text-[#16130d]/70">{data.department}</span>}
          </p>
          <p className="mx-auto mt-5 max-w-2xl text-xl leading-relaxed print:mt-3" style={serif}>
            has successfully participated in <strong>“{data.eventTitle}”</strong>, organized by{' '}
            <strong>{data.clubName}</strong> at BMS Institute of Technology & Management on{' '}
            <strong>{formatFullDate(data.eventDate)}</strong>.
          </p>
        </div>

        <div className="mt-10 grid items-end gap-8 sm:grid-cols-[1fr_auto_1fr] print:mt-5">
          <Signature mark="Verified Coordinator" name={data.clubName} title="Faculty / Club Coordinator" />
          <div className="order-first justify-self-center sm:order-none">
            <Seal />
          </div>
          <Signature mark="Dr. Rajeshwari K" name="Dean, Student Affairs" title="BMS Institute of Technology" />
        </div>

        <footer className="mt-8 flex flex-col items-center gap-4 border-t border-[#8a6418]/40 pt-5 text-center sm:flex-row sm:text-left print:mt-4 print:pt-3">
          {qrSrc && <img src={qrSrc} alt="QR code linking to this verification record" className="h-20 w-20 shrink-0 mix-blend-multiply" />}
          <dl className="min-w-0 flex-1 text-xs leading-relaxed text-[#16130d]/70">
            <div>
              <dt className="inline">Certificate no. </dt>
              <dd className="inline break-all font-mono font-bold text-[#16130d]">{data.certificateNumber}</dd>
            </div>
            <div>
              <dt className="inline">Conferred </dt>
              <dd className="inline">{formatDate(data.issueDate)}{data.institution && ` by ${data.institution}`}</dd>
            </div>
            <div>
              <dt>SHA-256</dt>
              <dd className="select-all break-all font-mono">{data.verificationHash}</dd>
            </div>
          </dl>
        </footer>
      </div>
    </div>
  </article>
);

const VerifyCertificatePage = () => {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(identifier || '');
  // status: 'idle' | 'loading' | 'valid' | 'invalid' | 'error'
  const [result, setResult] = useState({ status: 'idle' });
  const [qrSrc, setQrSrc] = useState('');
  const [copied, setCopied] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const latestRequest = useRef(0);

  const verifyCert = useCallback(async (value) => {
    const id = ++latestRequest.current; // ignore replies to older searches
    setQrSrc('');
    setDownloadError('');
    setResult({ status: 'loading' });

    try {
      const res = await api.get(`/certificates/verify/${encodeURIComponent(value)}`);
      if (id !== latestRequest.current) return;
      if (!res.data.success || !res.data.valid) {
        setResult({ status: 'invalid' });
        return;
      }
      const data = res.data.data;
      setResult({ status: 'valid', data });

      // A QR failure must not make a genuine certificate look invalid.
      try {
        const url = await QRCode.toDataURL(
          `${window.location.origin}/verify/${encodeURIComponent(data.certificateNumber)}`,
          { margin: 1, width: 240, color: { dark: '#16130d', light: '#ffffff' } }
        );
        if (id === latestRequest.current) setQrSrc(url);
      } catch (e) {
        console.error(e);
      }
    } catch (err) {
      if (id !== latestRequest.current) return;
      const code = err.response?.status;
      // Only a definite "no" from the server means the record is invalid.
      const rejected = code >= 400 && code < 500 && code !== 408 && code !== 429;
      setResult({ status: rejected ? 'invalid' : 'error', message: err.response?.data?.message });
    }
  }, []);

  useEffect(() => {
    const value = identifier?.trim() || '';
    setQuery(value);
    if (value) {
      verifyCert(value);
    } else {
      latestRequest.current += 1;
      setResult({ status: 'idle' });
    }
  }, [identifier, verifyCert]);

  const handleSearch = (e) => {
    e.preventDefault();
    const value = query.trim();
    if (!value) return;
    // Put the search in the URL so the result can be shared.
    if (value === identifier) verifyCert(value);
    else navigate(`/verify/${encodeURIComponent(value)}`);
  };

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(''), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownload = async (certId, certNumber) => {
    try {
      setDownloading(true);
      setDownloadError('');
      const token = localStorage.getItem('campusevents_token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const target = encodeURIComponent(certNumber || certId);

      let response = await fetch(`/api/certificates/public-download/${target}`, { headers });
      if (!response.ok && certId) {
        response = await fetch(`/api/certificates/${certId}/download`, { headers });
      }
      if (!response.ok) throw new Error(`Download failed with status ${response.status}`);

      const url = window.URL.createObjectURL(await response.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = `${certNumber || 'Official_Certificate'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Certificate download error:', err);
      setDownloadError('The PDF couldn’t be downloaded. Try again, or use Print and save as PDF.');
    } finally {
      setDownloading(false);
    }
  };

  const { status, data, message } = result;
  const loading = status === 'loading';

  return (
    <div className="verify-page min-h-screen bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
      <style>{PAGE_STYLES}</style>

      <div className="mx-auto max-w-4xl print:hidden">
        <Link to="/" className={`inline-flex items-center gap-2 rounded text-sm font-semibold text-zinc-400 hover:text-white ${focusRing}`}>
          <ArrowLeft className="h-4 w-4" /> Home
        </Link>

        <h1 className="mt-10 text-4xl font-extrabold leading-none tracking-tight text-white sm:text-6xl" style={display}>
          Verify a certificate
        </h1>
        <p className="mt-4 max-w-xl text-base text-zinc-400">
          Check that a participation certificate from BMS Institute of Technology & Management is genuine. Enter its certificate number or SHA-256 hash.
        </p>

        <form onSubmit={handleSearch} role="search" className="mt-8 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              required
              spellCheck="false"
              autoComplete="off"
              aria-label="Certificate number or SHA-256 hash"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="CAMPUS-2026-… or SHA-256 hash"
              className={`w-full rounded-full border border-zinc-700 bg-zinc-900 py-4 pl-12 pr-5 font-mono text-sm text-white placeholder:text-zinc-500 ${focusRing}`}
            />
          </div>
          <button type="submit" disabled={loading} className={primaryButton}>
            {loading ? 'Verifying…' : 'Verify'}
          </button>
        </form>
      </div>

      <div className="mx-auto mt-10 max-w-4xl print:mt-0 print:max-w-none" aria-live="polite">
        {loading && <div role="status" aria-label="Checking the registry" className="h-[32rem] rounded-md bg-zinc-900 motion-safe:animate-pulse" />}

        {(status === 'invalid' || status === 'error') && (
          <div className={`flex flex-col gap-5 rounded-3xl border p-8 sm:flex-row ${status === 'invalid' ? 'border-rose-500/40 bg-rose-500/10' : 'border-zinc-700 bg-zinc-900'}`}>
            {status === 'invalid' ? <ShieldX className="h-10 w-10 shrink-0 text-rose-400" /> : <WifiOff className="h-10 w-10 shrink-0 text-zinc-400" />}
            <div className="min-w-0">
              <h2 className="text-2xl font-bold text-white" style={display}>
                {status === 'invalid' ? 'No matching certificate' : 'We couldn’t check this certificate'}
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                {status === 'invalid'
                  ? message || 'The registry has no record for this number or hash.'
                  : 'The registry didn’t respond. This says nothing about whether the certificate is genuine.'}
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                {status === 'invalid' ? 'Compare what you typed with the printed certificate.' : 'Check your connection and try again.'}
              </p>
              {status === 'error' && identifier && (
                <button type="button" onClick={() => verifyCert(identifier.trim())} className={`mt-5 ${primaryButton}`}>Try again</button>
              )}
            </div>
          </div>
        )}

        {status === 'valid' && (
          <>
            <div className="mb-5 flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-4 print:hidden">
              <ShieldCheck className="h-7 w-7 shrink-0 text-emerald-400" />
              <p className="text-sm text-zinc-300">
                <strong className="block text-lg text-white" style={display}>This certificate is genuine</strong>
                It matches a record in the BMSIT&M registry.
              </p>
            </div>

            <Certificate data={data} qrSrc={qrSrc} />

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row print:hidden">
              <button type="button" disabled={downloading} onClick={() => handleDownload(data.id, data.certificateNumber)} className={primaryButton}>
                <Download className="h-4 w-4" /> {downloading ? 'Preparing PDF…' : 'Download PDF'}
              </button>
              <button type="button" onClick={() => window.print()} className={secondaryButton}>
                <Printer className="h-4 w-4" /> Print
              </button>
              <button type="button" onClick={() => copy(`${window.location.origin}/verify/${encodeURIComponent(data.certificateNumber)}`, 'link')} className={secondaryButton}>
                {copied === 'link' ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                {copied === 'link' ? 'Link copied' : 'Copy link'}
              </button>
              <button type="button" onClick={() => copy(data.verificationHash, 'hash')} className={secondaryButton}>
                {copied === 'hash' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied === 'hash' ? 'Hash copied' : 'Copy hash'}
              </button>
            </div>
            {downloadError && <p role="alert" className="mt-3 text-center text-sm text-rose-400 print:hidden">{downloadError}</p>}
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyCertificatePage;