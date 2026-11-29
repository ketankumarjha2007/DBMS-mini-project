import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ShieldCheck, Search, Award, CheckCircle2, XCircle, 
  Calendar, Hash, Building2, User, Copy, Check, Download, ArrowLeft, ExternalLink
} from 'lucide-react';
import api from '../api/axios';
import { formatDate, formatFullDate } from '../utils/dateUtils';

const VerifyCertificatePage = () => {
  const { identifier } = useParams();
  const [query, setQuery] = useState(identifier || '');
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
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
    setSearched(true);

    try {
      const res = await api.get(`/certificates/verify/${encodeURIComponent(val.trim())}`);
      if (res.data.success && res.data.valid) {
        setCertificate(res.data.data);
      } else {
        setError('No valid certificate record found.');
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
      const response = await fetch(`/api/certificates/${certId}/download`);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${certNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Unable to download certificate file.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 bg-zinc-950 min-h-screen text-zinc-100">
      
      {/* Top Nav Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link 
          to="/" 
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>Public Cryptographic Registry</span>
        </div>
      </div>

      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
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

      {/* Verification Search Form */}
      <div className="max-w-xl mx-auto bg-zinc-900 rounded-2xl p-4 border border-zinc-800 shadow-sm">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Certificate Serial (e.g. CAMPUS-2026-...) or SHA-256 Hash"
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

      {/* Verification Result Card */}
      {searched && (
        <div className="max-w-xl mx-auto animate-fadeIn">
          {loading ? (
            <div className="p-12 text-center text-zinc-500 text-xs bg-zinc-900 rounded-2xl border border-zinc-800">
              Querying cryptographic verification registry...
            </div>
          ) : error ? (
            <div className="p-8 rounded-2xl bg-zinc-900 border border-zinc-800 text-center space-y-3 shadow-sm">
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
            <div className="p-6 sm:p-8 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl relative space-y-6">
              
              {/* Authenticity Badge Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-800 gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Verified Authentic Credential
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold text-zinc-300 bg-zinc-950 px-2.5 py-1 rounded-lg border border-zinc-800">
                    {certificate.certificateNumber}
                  </span>
                  <button
                    onClick={() => copyToClipboard(certificate.certificateNumber, 'serial')}
                    className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition"
                    title="Copy Certificate Number"
                  >
                    {copiedSerial ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Recipient & Event Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                
                {/* Student Info */}
                <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/80 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                    <User className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Recipient</span>
                  </div>
                  <p className="text-base font-bold text-white">{certificate.studentName}</p>
                  <p className="text-zinc-300 font-mono text-[11px]">USN: {certificate.studentUsn}</p>
                  <p className="text-zinc-400 text-[11px]">{certificate.department}</p>
                </div>

                {/* Event Info */}
                <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/80 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                    <Award className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Event & Organization</span>
                  </div>
                  <p className="text-base font-bold text-white line-clamp-1">{certificate.eventTitle}</p>
                  <p className="text-zinc-300 font-semibold">{certificate.clubName}</p>
                  <p className="text-zinc-400 text-[11px] flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-zinc-500" />
                    <span>{formatFullDate(certificate.eventDate)}</span>
                  </p>
                </div>
              </div>

              {/* Cryptographic Footprint */}
              <div className="pt-4 border-t border-zinc-800 space-y-2.5 text-xs text-zinc-400">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Issuing Institution:</span>
                  <span className="font-semibold text-zinc-200">{certificate.institution}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Official Issue Date:</span>
                  <span className="text-zinc-200 font-medium">{formatDate(certificate.issueDate)}</span>
                </div>
                
                {/* SHA-256 Block */}
                <div className="pt-2">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-500 font-mono mb-1">
                    <span>Cryptographic SHA-256 Hash</span>
                    <button
                      onClick={() => copyToClipboard(certificate.verificationHash, 'hash')}
                      className="inline-flex items-center gap-1 text-zinc-400 hover:text-white transition"
                    >
                      {copiedHash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedHash ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-[10px] font-mono break-all bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-zinc-300 select-all">
                    {certificate.verificationHash}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              {certificate.id && (
                <div className="pt-4 border-t border-zinc-800 flex items-center gap-3">
                  <button
                    onClick={() => handleDownload(certificate.id, certificate.certificateNumber)}
                    className="flex-1 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Official PDF</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 transition"
                  >
                    Print Record
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default VerifyCertificatePage;
