import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode, CheckCircle2, AlertCircle, Camera, Hash, Users, ArrowLeft, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { formatDate } from '../../utils/dateUtils';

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
          message: res.data.message,
          certificateGenerated: res.data.certificateGenerated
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
        <Link to="/coordinator" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Coordinator Hub</span>
        </Link>
      </div>

      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-sm space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 text-[11px] font-semibold uppercase tracking-wider mb-2 border border-zinc-700">
            <Camera className="w-3.5 h-3.5 text-emerald-400" />
            <span>Gate Access Verification System</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">QR Code Attendance Scanner</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Point camera at student's digital pass or manually enter the pass verification token
          </p>
        </div>

        {/* Select Event */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">Scanning Attendance For Event:</label>
          {events.length === 0 ? (
            <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs text-zinc-400">
              No active events found. Create an event first to take attendance.
            </div>
          ) : (
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs font-semibold focus:outline-none focus:border-zinc-500"
            >
              {events.map(ev => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.venue_name} • {formatDate(ev.event_date)})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Live Feedback Banner */}
        {result && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 shrink-0 text-emerald-400" />
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>ATTENDANCE CONFIRMED</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                    Certificate Ready
                  </span>
                </h4>
                <p className="text-xs text-zinc-300 mt-0.5">{result.studentName} ({result.studentUsn}) marked PRESENT.</p>
              </div>
            </div>
            <span className="text-[11px] font-mono text-zinc-400">{result.time}</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center gap-3 animate-fadeIn">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-white uppercase">Check-In Rejected</h4>
              <p className="text-xs text-rose-300 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          
          {/* Viewfinder Camera Box */}
          <div className="bg-zinc-950 rounded-xl p-4 border border-zinc-800 text-center">
            <p className="text-xs font-semibold text-zinc-300 mb-3 flex items-center justify-center gap-1.5">
              <Camera className="w-4 h-4 text-zinc-400" />
              <span>Camera Optical Scanner</span>
            </p>
            
            <div id="qr-reader" className="w-full rounded-xl overflow-hidden text-zinc-300 text-xs"></div>
            
            <p className="text-[10px] text-zinc-500 mt-3">
              Grant browser webcam permission to activate automatic scanning.
            </p>
          </div>

          {/* Manual Token Fallback */}
          <div className="bg-zinc-950 rounded-xl p-5 border border-zinc-800 flex flex-col justify-between space-y-4">
            <div>
              <p className="text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1.5">
                <Hash className="w-4 h-4 text-emerald-400" />
                <span>Manual Token Entry (Barcode / String)</span>
              </p>
              <p className="text-[11px] text-zinc-400 mb-3">
                If the student device has low screen brightness or camera fails, enter their registration token directly.
              </p>

              <form onSubmit={handleManualSubmit} className="space-y-3">
                <input
                  type="text"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="e.g. PASS-4-1-84D..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs font-mono placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />

                <button
                  type="submit"
                  disabled={loading || !tokenInput.trim() || !selectedEventId}
                  className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  {loading ? 'Validating Token...' : 'Confirm Attendance'}
                </button>
              </form>
            </div>

            {/* Quick Tips */}
            <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-[10px] text-zinc-400 space-y-1">
              <p className="font-semibold text-zinc-300">Operational Security Notes:</p>
              <p>• Only students registered for this specific event can be checked in.</p>
              <p>• Duplicate scans are blocked by atomic database stored procedures.</p>
            </div>
          </div>
        </div>

        {/* Scan Log History */}
        {recentScans.length > 0 && (
          <div className="pt-4 border-t border-zinc-800">
            <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
              Recent Verified Check-Ins (Session Audit)
            </h3>
            <div className="divide-y divide-zinc-800 text-xs">
              {recentScans.map((s, idx) => (
                <div key={idx} className="py-2 flex items-center justify-between text-zinc-300">
                  <span className="font-medium text-white">{s.studentName} ({s.studentUsn})</span>
                  <span className="text-zinc-500 font-mono text-[11px]">{s.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QRScannerPage;
