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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 bg-zinc-950 min-h-screen">
      
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex w-11 h-11 rounded-xl bg-zinc-900 border border-zinc-800 items-center justify-center text-white mb-2 shadow-sm">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Certificate Verification</h1>
        <p className="text-xs text-zinc-400">
          Verify authentic participation credentials issued by the campusEvents system using certificate serial numbers or verification hashes.
        </p>
      </div>

      {/* Verification Search Form */}
      <div className="max-w-xl mx-auto bg-zinc-900 rounded-2xl p-4 border border-zinc-800 shadow-sm">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Certificate Serial or SHA-256 Hash..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs shadow-sm transition disabled:opacity-50 shrink-0"
          >
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </form>
      </div>

      {/* Verification Result Card */}
      {searched && (
        <div className="max-w-xl mx-auto animate-fadeIn">
          {loading ? (
            <div className="p-12 text-center text-zinc-500 text-xs">Querying cryptographic verification registry...</div>
          ) : error ? (
            <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 text-center space-y-3">
              <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
              <h3 className="text-base font-bold text-white">Record Not Authentic</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">{error}</p>
            </div>
          ) : certificate ? (
            <div className="p-8 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl relative space-y-6">
              
              {/* Authenticity Badge */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Authentic Verified Credential
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-zinc-500 uppercase font-semibold">Certificate Number</p>
                  <p className="text-xs font-mono font-bold text-white">{certificate.certificateNumber}</p>
                </div>
              </div>

              {/* Recipient Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Awarded To</span>
                  <p className="text-base font-bold text-white mt-0.5">{certificate.studentName}</p>
                  <p className="text-zinc-400 font-mono mt-0.5">USN: {certificate.studentUsn}</p>
                  <p className="text-zinc-400 mt-0.5">{certificate.department}</p>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Event & Host</span>
                  <p className="text-base font-bold text-white mt-0.5">{certificate.eventTitle}</p>
                  <p className="text-zinc-300 font-semibold mt-0.5">{certificate.clubName}</p>
                  <p className="text-zinc-400 mt-0.5">Event Date: {new Date(certificate.eventDate).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Cryptographic Footprint */}
              <div className="pt-4 border-t border-zinc-800 space-y-2 text-[11px] text-zinc-400">
                <div className="flex items-center justify-between">
                  <span>Issuing Institution:</span>
                  <span className="font-semibold text-zinc-200">{certificate.institution}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Issue Date:</span>
                  <span className="text-zinc-200">{new Date(certificate.issueDate).toLocaleDateString()}</span>
                </div>
                <div className="pt-2 text-[10px] font-mono break-all bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 text-zinc-400">
                  <span className="text-zinc-500">SHA-256 Hash: </span>
                  <span className="text-zinc-300">{certificate.verificationHash}</span>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default VerifyCertificatePage;
