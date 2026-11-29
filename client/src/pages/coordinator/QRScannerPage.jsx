import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { 
  QrCode, CheckCircle2, AlertCircle, Camera, Hash, 
  ArrowLeft, RefreshCw, Upload, Video, VideoOff, 
  Sparkles, Check, Image as ImageIcon
} from 'lucide-react';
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

  // Camera State
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [lastScanTimestamp, setLastScanTimestamp] = useState(0);

  const scannerRef = useRef(null);
  const fileInputRef = useRef(null);
  const isScanningRef = useRef(false);

  useEffect(() => {
    fetchEvents();
    detectCameras();

    return () => {
      stopCameraInternal();
    };
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events?my_club=true');
      if (res.data.success && res.data.events.length > 0) {
        setEvents(res.data.events);
        setSelectedEventId(res.data.events[0].id);
      } else {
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

  const detectCameras = async () => {
    try {
      const devices = await Html5Qrcode.getCameras();
      if (devices && devices.length > 0) {
        setCameras(devices);
        setSelectedCameraId(devices[0].id);
      }
    } catch (err) {
      console.log('Camera enumeration notice:', err);
    }
  };

  const playScanBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.08); // A5
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      // AudioContext unavailable
    }
  };

  const startCamera = async (deviceId) => {
    setCameraLoading(true);
    setCameraError('');

    try {
      if (isScanningRef.current && scannerRef.current) {
        await scannerRef.current.stop();
        isScanningRef.current = false;
      }

      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('qr-reader');
      }

      const cameraConfig = deviceId ? deviceId : { facingMode: 'environment' };
      const qrConfig = {
        fps: 15,
        qrbox: { width: 240, height: 240 },
        aspectRatio: 1.0
      };

      await scannerRef.current.start(
        cameraConfig,
        qrConfig,
        (decodedText) => {
          handleCameraDecodedText(decodedText);
        },
        () => {
          // ignore scan frame drop errors
        }
      );

      isScanningRef.current = true;
      setCameraActive(true);
      setCameraLoading(false);

      // Re-detect cameras now that permission was granted
      detectCameras();
    } catch (err) {
      console.error('Camera start failed:', err);
      setCameraLoading(false);
      setCameraActive(false);
      isScanningRef.current = false;
      const msg = err?.message || '';
      if (msg.includes('NotAllowedError') || msg.includes('Permission')) {
        setCameraError('Camera access was blocked. Please grant camera permission in your browser address bar.');
      } else if (msg.includes('NotFoundError') || msg.includes('DevicesNotFoundError')) {
        setCameraError('No compatible camera found on this device. Please connect a webcam or upload a pass image.');
      } else {
        setCameraError('Unable to activate camera optical scanner. Please check browser permissions or upload an image.');
      }
    }
  };

  const stopCameraInternal = async () => {
    if (scannerRef.current && isScanningRef.current) {
      try {
        await scannerRef.current.stop();
      } catch (e) {
        console.error('Error stopping scanner:', e);
      }
      isScanningRef.current = false;
    }
    setCameraActive(false);
  };

  const handleCameraDecodedText = (decodedText) => {
    const now = Date.now();
    // Debounce scans by 2.5 seconds to avoid multi-reads
    if (now - lastScanTimestamp < 2500) {
      return;
    }
    setLastScanTimestamp(now);
    playScanBeep();
    processCheckIn(decodedText);
  };

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      if (cameraActive) {
        await stopCameraInternal();
      }

      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('qr-reader');
      }

      const decodedText = await scannerRef.current.scanFile(file, true);
      playScanBeep();
      processCheckIn(decodedText);
    } catch (err) {
      console.error('File scan error:', err);
      setError('No valid student QR code detected in the uploaded image.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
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
      
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link to="/coordinator" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Coordinator Hub</span>
        </Link>
      </div>

      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 shadow-sm space-y-6">
        
        {/* Header Title & Badge */}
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

        {/* Live Feedback Banners */}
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

        {/* Main Grid: Optical Viewfinder & Manual Entry */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          
          {/* Viewfinder Camera Box */}
          <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-800 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-emerald-400" />
                <span>Camera Optical Scanner</span>
              </p>
              {cameraActive && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Active</span>
                </span>
              )}
            </div>
            
            {/* Camera Viewfinder Screen Area */}
            <div className="relative w-full aspect-square max-h-[310px] bg-zinc-900/90 rounded-xl border border-zinc-800 overflow-hidden flex items-center justify-center">
              
              {/* HTML5 QR Code Mount Canvas (Always Present in DOM) */}
              <div 
                id="qr-reader" 
                className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
              ></div>

              {/* Active Scanner HUD Overlay */}
              {cameraActive && (
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-3 z-10">
                  {/* Status Pill */}
                  <div className="px-2.5 py-0.5 rounded-full bg-zinc-950/80 border border-zinc-700/80 backdrop-blur-md">
                    <span className="text-[10px] font-mono text-emerald-300 font-semibold tracking-wide uppercase">
                      Laser Targeting Active
                    </span>
                  </div>

                  {/* High-Tech Framing Brackets with Sweep Laser */}
                  <div className="relative w-48 h-48 border border-emerald-400/30 rounded-2xl flex items-center justify-center">
                    {/* Corner Reticles */}
                    <div className="absolute -top-0.5 -left-0.5 w-5 h-5 border-t-2 border-l-2 border-emerald-400 rounded-tl-md"></div>
                    <div className="absolute -top-0.5 -right-0.5 w-5 h-5 border-t-2 border-r-2 border-emerald-400 rounded-tr-md"></div>
                    <div className="absolute -bottom-0.5 -left-0.5 w-5 h-5 border-b-2 border-l-2 border-emerald-400 rounded-bl-md"></div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 border-b-2 border-r-2 border-emerald-400 rounded-br-md"></div>

                    {/* Animated Emerald Laser Beam */}
                    <div className="absolute left-1 right-1 h-0.5 bg-emerald-400 shadow-[0_0_10px_#34d399] animate-laser"></div>
                  </div>

                  {/* Guidance text */}
                  <div className="px-2.5 py-0.5 rounded-md bg-zinc-950/80 border border-zinc-800 text-[10px] text-zinc-300 backdrop-blur-md">
                    Center student QR pass within frame
                  </div>
                </div>
              )}

              {/* Inactive Scanner Standby Screen */}
              {!cameraActive && (
                <div className="p-5 text-center space-y-3.5 max-w-xs">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-zinc-800/80 border border-zinc-700 flex items-center justify-center text-zinc-300 shadow-sm">
                    <Camera className="w-7 h-7 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Optical Scanner Standby</h3>
                    <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                      Start webcam for real-time video scanning or upload a QR image pass directly.
                    </p>
                  </div>

                  {cameraError && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] text-left">
                      <p className="font-semibold text-white">Notice:</p>
                      <p className="mt-0.5 leading-tight">{cameraError}</p>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 pt-1">
                    <button
                      type="button"
                      disabled={cameraLoading}
                      onClick={() => startCamera(selectedCameraId)}
                      className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
                    >
                      {cameraLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-zinc-950" />
                          <span>Requesting Camera...</span>
                        </>
                      ) : (
                        <>
                          <Video className="w-4 h-4 text-zinc-950" />
                          <span>Turn On Camera Scanner</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-2 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
                    >
                      <Upload className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Scan From Image File</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Hidden File Input for QR Image Scan */}
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*" 
              onChange={handleImageFile} 
              className="hidden" 
            />

            {/* Bottom Camera Toolbar When Active */}
            {cameraActive && (
              <div className="mt-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                {cameras.length > 1 ? (
                  <select
                    value={selectedCameraId}
                    onChange={(e) => {
                      setSelectedCameraId(e.target.value);
                      startCamera(e.target.value);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 text-[11px] font-medium"
                  >
                    {cameras.map((c, i) => (
                      <option key={c.id} value={c.id}>
                        {c.label || `Camera ${i + 1}`}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-[11px] text-zinc-500 font-mono">Webcam Stream Active</span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 transition"
                    title="Upload QR File"
                  >
                    <Upload className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={stopCameraInternal}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <VideoOff className="w-3.5 h-3.5" />
                    <span>Stop Camera</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Manual Token Fallback */}
          <div className="bg-zinc-950 rounded-2xl p-5 border border-zinc-800 flex flex-col justify-between space-y-4">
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

            {/* Quick Operational Notes */}
            <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-[10px] text-zinc-400 space-y-1.5">
              <p className="font-semibold text-zinc-300">Operational Security Notes:</p>
              <p>• Only students registered for this specific event can be checked in.</p>
              <p>• Attendance is only recorded on the exact scheduled date of the event.</p>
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
                <div key={idx} className="py-2.5 flex items-center justify-between text-zinc-300">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span className="font-medium text-white">{s.studentName} ({s.studentUsn})</span>
                  </div>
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