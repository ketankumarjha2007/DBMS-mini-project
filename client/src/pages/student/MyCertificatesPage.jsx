import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Award, Download, ExternalLink, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';

const MyCertificatesPage = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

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
      const token = localStorage.getItem('campusevents_token');
      const response = await fetch(`/api/certificates/${certId}/download`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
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
      alert('Failed to download certificate PDF.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white">Earned Participation Certificates</h1>
        <p className="text-xs text-slate-400 mt-1">
          Official verified digital credentials issued for verified event attendance
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 text-xs">Loading certificates...</div>
      ) : certificates.length === 0 ? (
        <div className="p-16 text-center glass-panel rounded-2xl border border-slate-800 text-xs text-slate-400 space-y-3">
          <Award className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-white">No Certificates Issued Yet</h3>
          <p className="max-w-sm mx-auto">
            Certificates are automatically generated and issued once your attendance is marked PRESENT by event coordinators.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.map(cert => (
            <div key={cert.id} className="glass-panel rounded-2xl p-6 border border-[#6957F5]/30 shadow-xl flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#17B890]/15 text-[#17B890] border border-[#17B890]/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Verified Credential</span>
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Issued: {new Date(cert.issue_date).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white line-clamp-1">{cert.event_title}</h3>
                <p className="text-xs text-[#8B7DFC] font-semibold mt-1">{cert.club_name}</p>

                <div className="mt-4 p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono">
                  <span className="text-[10px] uppercase text-slate-400 block mb-0.5">Certificate Serial</span>
                  <span className="text-slate-200 font-bold">{cert.certificate_number}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex items-center gap-3">
                <button
                  onClick={() => handleDownload(cert.id, cert.certificate_number)}
                  className="flex-1 py-2.5 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#6957F5]/25 transition"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>

                <Link
                  to={`/verify/${cert.certificate_number}`}
                  target="_blank"
                  className="px-4 py-2.5 rounded-xl glass-panel hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700"
                  title="Verify Authenticity"
                >
                  <ShieldCheck className="w-4 h-4 text-[#17B890]" />
                  <span>Verify</span>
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
