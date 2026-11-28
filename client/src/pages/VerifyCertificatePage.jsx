import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ShieldCheck, Search, Award, CheckCircle2, XCircle, Calendar, Hash, Building } from 'lucide-react';
import api from '../api/axios';

const VerifyCertificatePage = () => {
  const { identifier } = useParams();
  const [query, setQuery] = useState(identifier || '');
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex w-12 h-12 rounded-2xl bg-[#6957F5]/20 border border-[#6957F5]/40 items-center justify-center text-[#8B7DFC] mb-2">
          <ShieldCheck className="w-6 h-6 text-[#17B890]" />
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Public Certificate Verification</h1>
        <p className="text-xs text-slate-400">
          Verify authentic participation credentials issued by BMSIT&M campusEvents System using certificate serial numbers or verification hashes.
        </p>
      </div>

      {/* Verification Search Form */}
      <div className="max-w-xl mx-auto glass-panel rounded-2xl p-4 border border-slate-700/80 shadow-xl">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. CAMPUS-2026-E1-0001 or SHA256 Hash"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white font-bold text-xs shadow-lg shadow-[#6957F5]/25 transition disabled:opacity-50 shrink-0"
          >
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </form>

        {/* Example Quick Click */}
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>Sample Serial:</span>
          <button
            type="button"
            onClick={() => {
              setQuery('CAMPUS-2026-E1-0001');
              verifyCert('CAMPUS-2026-E1-0001');
            }}
            className="text-[#8B7DFC] hover:underline font-mono"
          >
            CAMPUS-2026-E1-0001
          </button>
        </div>
      </div>

      {/* Verification Result Card */}
      {searched && (
        <div className="max-w-2xl mx-auto">
          {certificate ? (
            <div className="glass-panel rounded-3xl p-8 border border-[#17B890]/40 shadow-2xl relative overflow-hidden animate-fadeIn">
              
              {/* Authenticity Badge Banner */}
              <div className="flex items-center justify-between pb-6 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#17B890]/20 flex items-center justify-center text-[#17B890]">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <span>VERIFIED & AUTHENTIC</span>
                    </h3>
                    <p className="text-[11px] text-[#17B890]">Cryptographically validated in MySQL institutional database</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Certificate Number</p>
                  <p className="text-xs font-mono font-bold text-[#8B7DFC]">{certificate.certificateNumber}</p>
                </div>
              </div>

              {/* Certificate Metadata Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Awarded To</span>
                  <p className="text-base font-bold text-white mt-0.5">{certificate.studentName}</p>
                  <p className="text-slate-400 font-mono mt-0.5">USN: {certificate.studentUsn}</p>
                  <p className="text-slate-400 mt-0.5">{certificate.department}</p>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Event & Host</span>
                  <p className="text-base font-bold text-white mt-0.5">{certificate.eventTitle}</p>
                  <p className="text-[#8B7DFC] font-semibold mt-0.5">{certificate.clubName}</p>
                  <p className="text-slate-400 mt-0.5">Event Date: {new Date(certificate.eventDate).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Security Hash & College Endorsement */}
              <div className="pt-4 border-t border-slate-800/80 space-y-2 text-[11px]">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Issuing Institution:</span>
                  <span className="font-semibold text-slate-200">{certificate.institution}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Issue Date:</span>
                  <span className="text-slate-200">{new Date(certificate.issueDate).toLocaleDateString()}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 font-mono text-[10px] text-slate-400 break-all">
                  <span className="text-slate-500">SHA-256 Hash: </span>
                  <span className="text-[#8B7DFC]">{certificate.verificationHash}</span>
                </div>
              </div>

            </div>
          ) : error ? (
            <div className="glass-panel rounded-2xl p-6 border border-red-500/30 text-center space-y-2 text-xs text-red-400 animate-fadeIn">
              <XCircle className="w-10 h-10 text-red-400 mx-auto" />
              <h3 className="font-bold text-white text-sm">Certificate Not Verified</h3>
              <p>{error}</p>
            </div>
          ) : null}
        </div>
      )}

    </div>
  );
};

export default VerifyCertificatePage;
