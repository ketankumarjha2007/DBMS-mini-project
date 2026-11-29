import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Award, Download, ExternalLink, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import { formatDate } from '../../utils/dateUtils';

const MyCertificatesPage = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const res = await api.get('/certificates/my');
      if (res.data.success) {
        setCertificates(res.data.certificates || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (certId, certNumber) => {
    try {
      setDownloadingId(certId);
      const token = localStorage.getItem('campusevents_token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const targetParam = encodeURIComponent(certNumber || certId);

      let response = await fetch(`/api/certificates/public-download/${targetParam}`, { headers });
      if (!response.ok && certId) {
        response = await fetch(`/api/certificates/${certId}/download`, { headers });
      }

      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${certNumber || 'certificate'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Download error:', err);
      alert('Failed to download certificate PDF.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Participation Certificates</h1>
        <p className="text-xs text-zinc-400 mt-1">
          Official verified digital credentials issued for verified event attendance
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-500 text-xs">Loading certificates...</div>
      ) : certificates.length === 0 ? (
        <div className="p-16 text-center bg-zinc-900 rounded-2xl border border-zinc-800 text-xs text-zinc-400 space-y-3 shadow-sm">
          <Award className="w-10 h-10 text-zinc-600 mx-auto" />
          <h3 className="text-sm font-bold text-white">No Certificates Issued Yet</h3>
          <p className="max-w-sm mx-auto text-zinc-500">
            Certificates are issued once your attendance is marked PRESENT by event coordinators at the venue.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {certificates.map(cert => (
            <div key={cert.id} className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Verified Credential</span>
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono">
                    Issued: {formatDate(cert.issue_date)}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white line-clamp-1">{cert.event_title}</h3>
                <p className="text-xs text-zinc-400 mt-1">{cert.club_name}</p>

                <div className="mt-4 p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono">
                  <span className="text-[10px] uppercase text-zinc-500 block mb-0.5">Certificate Serial</span>
                  <span className="text-white font-bold">{cert.certificate_number}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center gap-3">
                <button
                  disabled={downloadingId === cert.id}
                  onClick={() => handleDownload(cert.id, cert.certificate_number)}
                  className="flex-1 py-2 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-60 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <Download className={`w-3.5 h-3.5 ${downloadingId === cert.id ? 'animate-bounce' : ''}`} />
                  <span>{downloadingId === cert.id ? 'Downloading...' : 'Download PDF'}</span>
                </button>

                <Link
                  to={`/verify/${cert.certificate_number}`}
                  className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition"
                  title="Verify Authenticity"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCertificatesPage;
