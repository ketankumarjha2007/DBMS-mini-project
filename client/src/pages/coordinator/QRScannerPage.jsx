import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode, CheckCircle2, AlertCircle, Camera, Hash, Users, ArrowLeft, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const QRScannerPage = () => {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [recentScans, setRecentScans] = useState([]);

  const scannerRef = useRef(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events?my_club=true');
      if (res.data.success && res.data.events.length > 0) {
        setEvents(res.data.events);
        setSelectedEventId(res.data.events[0].id);
      } else {
        // Fallback to all approved events
        const allRes = await api.get('/events?approval_status=approved');
        if (allRes.data.success && allRes.data.events.length > 0) {
          setEvents(allRes.data.events);
          setSelectedEventId(allRes.data.events[0].id);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    // Initialize html5-qrcode scanner
    if (!scannerRef.current) {
      const html5QrcodeScanner = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );

      html5QrcodeScanner.render(onScanSuccess, onScanFailure);
      scannerRef.current = html5QrcodeScanner;
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(error => {
          console.error("Failed to clear html5QrcodeScanner. ", error);
        });
        scannerRef.current = null;
      }
    };
  }, [selectedEventId]);

  const onScanSuccess = (decodedText) => {
    processCheckIn(decodedText);
  };

  const onScanFailure = (err) => {
    // Ignore frame scan failures
  };

  const processCheckIn = async (token) => {
    if (!selectedEventId) {
      setError('Please select an active event first.');
      return;
    }

    if (!token || !token.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await api.post('/attendance/scan', {
        event_id: parseInt(selectedEventId, 10),
        token: token.trim()
      });

      if (res.data.success) {
        const scanData = {
          studentName: res.data.studentName,
          studentUsn: res.data.studentUsn,
          time: new Date().toLocaleTimeString(),
          message: res.data.message
        };
        setResult(scanData);
        setRecentScans(prev => [scanData, ...prev.slice(0, 9)]);
        setTokenInput('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Check-in validation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    processCheckIn(tokenInput);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link to="/coordinator" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Coordinator Hub</span>
        </Link>
      </div>

      <div className="glass-panel rounded-3xl p-6 border border-slate-700/80 shadow-2xl space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#17B890]/20 text-[#17B890] text-[11px] font-bold uppercase tracking-wider mb-2">
            <Camera className="w-3.5 h-3.5" />
            <span>Gate Access Verification System</span>
          </div>
          <h1 className="text-2xl font-bold text-white">QR Code Attendance Scanner</h1>
          <p className="text-xs text-slate-400 mt-1">
            Point camera at student's digital pass or manually enter the pass verification token
          </p>
        </div>

        {/* Select Event */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Scanning Attendance For Event:</label>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:border-[#6957F5]"
          >
            {events.map(ev => (
              <option key={ev.id} value={ev.id}>
                {ev.title} ({ev.venue_name} • {new Date(ev.event_date).toLocaleDateString()})
              </option>
            ))}
          </select>
        </div>

        {/* Live Feedback Banner */}
        {result && (
          <div className="p-4 rounded-2xl bg-[#17B890]/20 border border-[#17B890]/40 text-[#17B890] flex items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 shrink-0 text-[#17B890]" />
              <div>
                <h4 className="text-sm font-bold text-white">ATTENDANCE CONFIRMED</h4>
                <p className="text-xs">{result.studentName} ({result.studentUsn}) marked PRESENT.</p>
              </div>
            </div>
            <span className="text-[11px] font-mono text-slate-300">{result.time}</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-400 flex items-center gap-3 animate-fadeIn">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-white uppercase">Check-In Rejected</h4>
              <p className="text-xs">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          
          {/* Viewfinder Camera Box */}
          <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-800 text-center">
            <p className="text-xs font-semibold text-slate-300 mb-3 flex items-center justify-center gap-1.5">
              <Camera className="w-4 h-4 text-[#6957F5]" />
              <span>Camera Optical Scanner</span>
            </p>
            
            <div id="qr-reader" className="w-full rounded-xl overflow-hidden text-slate-300 text-xs"></div>
            
            <p className="text-[10px] text-slate-500 mt-3">
              Grant browser webcam permission to activate automatic scanning.
            </p>
          </div>

          {/* Manual Token Fallback */}
          <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800 flex flex-col justify-between space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <Hash className="w-4 h-4 text-[#17B890]" />
                <span>Manual Token Entry (Barcode / String)</span>
              </p>
              <p className="text-[11px] text-slate-400 mb-3">
                If the student device has low screen brightness or camera fails, enter their registration token directly.
              </p>

              <form onSubmit={handleManualSubmit} className="space-y-3">
                <input
                  type="text"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="e.g. REG-TOK-E1-S1-0001 or PASS-..."
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-[#6957F5]"
                />
                <button
                  type="submit"
                  disabled={loading || !tokenInput.trim()}
                  className="w-full py-2.5 rounded-xl bg-[#6957F5] hover:bg-[#5B48EE] text-white font-bold text-xs shadow-lg shadow-[#6957F5]/25 transition disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Validate & Mark Present'}
                </button>
              </form>

              {/* Quick sample tokens for testing */}
              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px]">
                <span className="text-slate-400 block mb-1">Click sample test pass:</span>
                <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setTokenInput('REG-TOK-E4-S1-0021')}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[#8B7DFC]"
                  >
                    REG-TOK-E4-S1-0021
                  </button>
                  <button
                    type="button"
                    onClick={() => setTokenInput('REG-TOK-E4-S3-0022')}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[#8B7DFC]"
                  >
                    REG-TOK-E4-S3-0022
                  </button>
                </div>
              </div>
            </div>

            {/* Session Scans Activity */}
            <div>
              <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider text-[10px] mb-2">
                Recent Scans This Session ({recentScans.length})
              </p>
              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 text-xs">
                {recentScans.length === 0 ? (
                  <p className="text-slate-500 text-[11px] italic">No check-ins scanned yet.</p>
                ) : (
                  recentScans.map((s, idx) => (
                    <div key={idx} className="p-2 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-between text-[11px]">
                      <span className="text-white font-medium">{s.studentName} ({s.studentUsn})</span>
                      <span className="text-[#17B890] font-mono text-[10px]">✓ {s.time}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
};

export default QRScannerPage;
