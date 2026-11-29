import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ShieldCheck, Search, Award, CheckCircle2, XCircle, 
  Calendar, Hash, Building2, User, Copy, Check, Download, 
  ArrowLeft, Printer, Sparkles, QrCode
} from 'lucide-react';
import QRCode from 'qrcode';
import api from '../api/axios';
import { formatDate, formatFullDate } from '../utils/dateUtils';

const VerifyCertificatePage = () => {
  const { identifier } = useParams();
  const [query, setQuery] = useState(identifier || '');
  const [certificate, setCertificate] = useState(null);
  const [qrSrc, setQrSrc] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedSerial, setCopiedSerial] = useState(false);

  useEffect(() => {
    if (identifier) {
      verifyCert(identifier);
    }
  }, [identifier]);

  const verifyCert = async (val) => {
    if (!val || !val.trim()) return;
    setLoading(true);
    setError('');
    setCertificate(null);
    setQrSrc('');
    setSearched(true);

    try {
      const res = await api.get(`/certificates/verify/${encodeURIComponent(val.trim())}`);
      if (res.data.success && res.data.valid) {
        setCertificate(res.data.data);
        // Generate QR code for the public verification URL
        const verifyUrl = `${window.location.origin}/verify/${res.data.data.certificateNumber}`;
        const qrUrl = await QRCode.toDataURL(verifyUrl, {
          margin: 1,
          width: 140,
          color: { dark: '#09090b', light: '#ffffff' }
        });
        setQrSrc(qrUrl);
      } else {
        setError('No matching certificate record found.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Certificate verification failed. Record not authentic.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    verifyCert(query);
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'hash') {
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    } else {
      setCopiedSerial(true);
      setTimeout(() => setCopiedSerial(false), 2000);
    }
  };

  const handleDownload = async (certId, certNumber) => {
    try {
      setDownloading(true);
      const token = localStorage.getItem('campusevents_token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const targetParam = encodeURIComponent(certNumber || certId);
      
      let response = await fetch(`/api/certificates/public-download/${targetParam}`, { headers });
      if (!response.ok && certId) {
        response = await fetch(`/api/certificates/${certId}/download`, { headers });
      }

      if (!response.ok) {
        throw new Error(`Download failed with status ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${certNumber || 'Official_Certificate'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Certificate download error:', err);
      alert('Unable to download certificate file. Please try printing the verified credential instead.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-8 px-4 sm:px-6 lg:px-8">
      
      {/* 1. Header & Navigation (Hidden on Print) */}
      <div className="max-w-4xl mx-auto space-y-8 print:hidden">
        
        {/* Breadcrumb & Institutional Pill */}
        <div className="flex items-center justify-between">
          <Link 
            to="/" 
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>BMSIT&M Public Cryptographic Registry</span>
          </div>
        </div>

        {/* Page Title */}
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 items-center justify-center text-white mb-1 shadow-sm">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Certificate Verification Registry
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Verify authentic event participation credentials issued by <span className="text-zinc-200 font-medium">BMS Institute of Technology & Management</span> via unique serial numbers or SHA-256 hashes.
          </p>
        </div>

        {/* Search Input Box */}
        <div className="max-w-xl mx-auto bg-zinc-900 rounded-2xl p-3 sm:p-4 border border-zinc-800 shadow-sm">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Serial (e.g. CAMPUS-2026-...) or SHA-256 Hash"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 font-mono transition"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs shadow-sm transition disabled:opacity-50 shrink-0"
            >
              {loading ? 'Verifying...' : 'Verify Credential'}
            </button>
          </form>
        </div>
      </div>

      {/* 2. Verification Result Display */}
      {searched && (
        <div className="max-w-4xl mx-auto mt-8">
          {loading ? (
            <div className="p-12 text-center text-zinc-500 text-xs bg-zinc-900 rounded-2xl border border-zinc-800">
              Querying cryptographic verification registry...
            </div>
          ) : error ? (
            <div className="max-w-xl mx-auto p-8 rounded-2xl bg-zinc-900 border border-zinc-800 text-center space-y-3 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto text-rose-400">
                <XCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Record Not Authentic</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">{error}</p>
              <p className="text-[11px] text-zinc-500">
                Please confirm the certificate number or SHA-256 hash matches the printed credential.
              </p>
            </div>
          ) : certificate ? (
            
            /* MASTERPIECE CERTIFICATE RECORD CARD */
            <div className="space-y-6">
              
              {/* Outer Credential Container */}
              <div 
                id="certificate-print-area"
                className="relative bg-zinc-900 rounded-3xl border-2 border-zinc-700/80 p-6 sm:p-10 shadow-2xl overflow-hidden print:p-8 print:border-2 print:border-black print:bg-white print:text-black print:shadow-none print:m-0"
                style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}
              >
                {/* Subtle Luxury Corner Accents */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-amber-500/60 print:border-black" />
                <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-amber-500/60 print:border-black" />
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-amber-500/60 print:border-black" />
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-amber-500/60 print:border-black" />

                {/* Top Status Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-zinc-800 print:border-zinc-300 gap-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 print:bg-emerald-50 print:text-emerald-700 print:border-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                      Cryptographically Verified Credential
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-semibold text-zinc-400 print:text-zinc-600">Certificate No:</span>
                    <span className="font-mono text-xs font-bold text-white bg-zinc-950 px-2.5 py-1 rounded-lg border border-zinc-800 print:bg-zinc-100 print:text-black print:border-zinc-300">
                      {certificate.certificateNumber}
                    </span>
                    <button
                      onClick={() => copyToClipboard(certificate.certificateNumber, 'serial')}
                      className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition print:hidden"
                      title="Copy Certificate Number"
                    >
                      {copiedSerial ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Institutional Crest & Title */}
                <div className="text-center my-6 space-y-1.5">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-amber-500/40 bg-amber-500/5 text-amber-400 mb-1 print:border-black print:text-black">
                    <Award className="w-6 h-6" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white uppercase print:text-black">
                    BMS Institute of Technology & Management
                  </h2>
                  <p className="text-[11px] text-zinc-400 tracking-wide uppercase print:text-zinc-600">
                    Autonomous Institute Affiliated to VTU, Belagavi • Dept. of Computer Science & Engineering
                  </p>
                  
                  {/* Decorative Divider */}
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <div className="w-16 h-px bg-amber-500/40 print:bg-black" />
                    <span className="text-[10px] text-amber-400 font-serif print:text-black">✦</span>
                    <div className="w-16 h-px bg-amber-500/40 print:bg-black" />
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-widest pt-3 uppercase print:text-black">
                    Certificate of Participation
                  </h3>
                  <p className="text-xs text-zinc-400 italic print:text-zinc-600">
                    This official credential certifies that
                  </p>
                </div>

                {/* Student Recipient Presentation */}
                <div className="text-center my-6 py-4 px-6 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 max-w-xl mx-auto print:bg-zinc-50 print:border-zinc-300">
                  <h4 className="text-2xl sm:text-3xl font-black text-white tracking-wide uppercase print:text-black">
                    {certificate.studentName}
                  </h4>
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 font-mono text-zinc-200 font-semibold print:bg-zinc-200 print:text-black print:border-zinc-400">
                      USN: {certificate.studentUsn}
                    </span>
                    <span className="text-zinc-400 print:text-zinc-600">•</span>
                    <span className="text-zinc-300 font-medium print:text-black">
                      {certificate.department}
                    </span>
                  </div>
                </div>

                {/* Citation Statement */}
                <div className="max-w-2xl mx-auto text-center text-xs sm:text-sm text-zinc-300 leading-relaxed space-y-1 print:text-black">
                  <p>
                    has successfully participated in the campus event <span className="font-bold text-white print:text-black">"{certificate.eventTitle}"</span>, organized by <span className="font-bold text-white print:text-black">{certificate.clubName}</span> at BMS Institute of Technology & Management on <span className="font-semibold text-zinc-200 print:text-black">{formatFullDate(certificate.eventDate)}</span>.
                  </p>
                </div>

                {/* Signatures & Seal Verification Block */}
                <div className="grid grid-cols-3 items-end gap-4 mt-10 pt-6 border-t border-zinc-800 print:border-zinc-300 text-center text-xs">
                  
                  {/* Left Signature */}
                  <div className="space-y-1">
                    <div className="w-32 sm:w-40 mx-auto border-b border-zinc-700 print:border-black pb-1">
                      <span className="font-serif italic text-xs text-zinc-400 print:text-black">Verified Coordinator</span>
                    </div>
                    <p className="font-bold text-white text-[11px] print:text-black">{certificate.clubName}</p>
                    <p className="text-[10px] text-zinc-500 print:text-zinc-600">Faculty / Club Coordinator</p>
                  </div>

                  {/* Center Official Seal */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full border-2 border-amber-500/50 bg-amber-500/10 flex flex-col items-center justify-center p-1 text-center shadow-inner print:border-black print:bg-zinc-100">
                      <span className="text-[8px] font-black text-amber-400 tracking-tighter uppercase print:text-black">BMSIT&M</span>
                      <ShieldCheck className="w-4 h-4 text-emerald-400 print:text-black" />
                      <span className="text-[7px] font-bold text-zinc-300 tracking-widest uppercase print:text-black">OFFICIAL</span>
                    </div>
                  </div>

                  {/* Right Signature */}
                  <div className="space-y-1">
                    <div className="w-32 sm:w-40 mx-auto border-b border-zinc-700 print:border-black pb-1">
                      <span className="font-serif italic text-xs text-zinc-400 print:text-black">Dr. Rajeshwari K</span>
                    </div>
                    <p className="font-bold text-white text-[11px] print:text-black">Dean, Student Affairs</p>
                    <p className="text-[10px] text-zinc-500 print:text-zinc-600">BMS Institute of Technology</p>
                  </div>
                </div>

                {/* Cryptographic Ledger & Security Strip */}
                <div className="mt-8 pt-4 border-t border-zinc-800 print:border-zinc-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  
                  {/* QR Code and Ledger Timestamp */}
                  <div className="flex items-center gap-3">
                    {qrSrc && (
                      <div className="w-14 h-14 bg-white p-1 rounded-xl shadow-sm shrink-0">
                        <img src={qrSrc} alt="Verification QR" className="w-full h-full object-contain" />
                      </div>
                    )}
                    <div>
                      <p className="text-[10px] uppercase font-bold text-zinc-500 print:text-zinc-600">Issuing Authority & Date</p>
                      <p className="text-white font-medium text-[11px] print:text-black">{certificate.institution}</p>
                      <p className="text-zinc-400 text-[10px] print:text-zinc-600">Conferred: {formatDate(certificate.issueDate)}</p>
                    </div>
                  </div>

                  {/* SHA-256 Hash Box */}
                  <div className="sm:max-w-md w-full bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 print:bg-zinc-100 print:border-zinc-300">
                    <div className="flex items-center justify-between text-[10px] uppercase font-bold text-zinc-500 print:text-zinc-700 mb-1">
                      <span>Cryptographic SHA-256 Hash</span>
                      <button
                        onClick={() => copyToClipboard(certificate.verificationHash, 'hash')}
                        className="inline-flex items-center gap-1 text-zinc-400 hover:text-white transition print:hidden"
                      >
                        {copiedHash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedHash ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <p className="text-[10px] font-mono break-all text-zinc-300 select-all leading-tight print:text-black">
                      {certificate.verificationHash}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. Action Toolbar (Strictly Hidden on Print) */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 print:hidden">
                <button
                  disabled={downloading}
                  onClick={() => handleDownload(certificate.id, certificate.certificateNumber)}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-60 text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <Download className={`w-4 h-4 ${downloading ? 'animate-bounce' : ''}`} />
                  <span>{downloading ? 'Preparing Official PDF...' : 'Download Official PDF Certificate'}</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold text-xs border border-zinc-700 flex items-center justify-center gap-2 transition"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Verified Record</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default VerifyCertificatePage;
