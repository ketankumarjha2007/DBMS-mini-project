import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  CheckCircle2, AlertCircle, Camera, Hash,
  ArrowLeft, RefreshCw, Upload, Video, VideoOff
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { formatDate } from '../../utils/dateUtils';

const DISPLAY = "font-['Bricolage_Grotesque',ui-sans-serif,system-ui,sans-serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';
const FIELD =
  'w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 transition focus:border-[#6b70ff] focus:outline-none focus:ring-2 focus:ring-[#3338e6]/40';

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

  const scannerRef = useRef(null);
  const fileInputRef = useRef(null);
  const isScanningRef = useRef(false);
  // Refs so the camera's long-lived callback always sees the latest values
  const lastScanRef = useRef(0);
  const selectedEventRef = useRef('');
  selectedEventRef.current = selectedEventId;

  useEffect(() => {
    fetchEvents();
    detectCameras();

    return () => {
      stopCameraInternal();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        setSelectedCameraId((prev) => prev || devices[0].id);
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
        setCameraError('Camera access was blocked. Allow the camera from your browser address bar and try again.');
      } else if (msg.includes('NotFoundError') || msg.includes('DevicesNotFoundError')) {
        setCameraError('No camera found on this device. Connect a webcam or scan from an image instead.');
      } else {
        setCameraError("The camera couldn't start. Check your browser permissions or scan from an image instead.");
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
    if (now - lastScanRef.current < 2500) {
      return;
    }
    lastScanRef.current = now;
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
      setError('No valid student QR code was found in that image.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const processCheckIn = async (token) => {
    const eventId = selectedEventRef.current;

    if (!eventId) {
      setError('Pick an event first.');
      return;
    }

    if (!token || !token.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await api.post('/attendance/scan', {
        event_id: parseInt(eventId, 10),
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
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/coordinator"
        className={`inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-400 transition hover:text-white ${FOCUS}`}
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Coordinator hub</span>
      </Link>

      <div>
        <h1 className={`${DISPLAY} text-4xl font-extrabold leading-none tracking-tighter text-white sm:text-5xl`}>
          Gate scanner
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
          Point the camera at a student's QR pass, or type in their pass token if the screen won't scan.
        </p>
      </div>

      {/* Event picker */}
      <div>
        <label htmlFor="scan-event" className="mb-1.5 block text-[13px] font-semibold text-zinc-300">
          Taking attendance for
        </label>
        {events.length === 0 ? (
          <p className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-zinc-400">
            No active events found. Create an event first to take attendance.
          </p>
        ) : (
          <select
            id="scan-event"
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className={`${FIELD} font-semibold`}
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title} ({ev.venue_name}, {formatDate(ev.event_date)})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Scan result: big and legible at arm's length */}
      <div role="status" aria-live="polite">
        {result && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl bg-[#5fe3a1] p-5 text-[#14152e] sm:flex-row sm:items-center sm:p-6">
            <div className="flex items-start gap-3.5">
              <CheckCircle2 className="mt-1 h-7 w-7 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold">Checked in</p>
                <p className={`${DISPLAY} break-words text-3xl font-extrabold leading-tight tracking-tight`}>
                  {result.studentName}
                </p>
                <p className="mt-0.5 text-sm font-semibold tabular-nums">{result.studentUsn}</p>
                {result.certificateGenerated && (
                  <p className="mt-2 inline-block rounded-full bg-[#14152e]/10 px-3 py-1 text-[13px] font-semibold">
                    Certificate issued
                  </p>
                )}
              </div>
            </div>
            <span className="text-sm font-semibold tabular-nums sm:self-start">{result.time}</span>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3.5 rounded-2xl bg-[#ff6f86] p-5 text-[#14152e] sm:p-6">
            <AlertCircle className="mt-1 h-7 w-7 shrink-0" />
            <div>
              <p className="text-sm font-bold">Check-in rejected</p>
              <p className={`${DISPLAY} text-2xl font-extrabold leading-tight tracking-tight`}>{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Camera + manual entry */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Camera */}
        <section className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className={`${DISPLAY} flex items-center gap-2 text-lg font-bold tracking-tight text-white`}>
              <Camera className="h-4 w-4 text-[#8a8eff]" />
              Camera
            </h2>
            {cameraActive && (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Scanning
              </span>
            )}
          </div>

          <div className="relative flex aspect-square max-h-[320px] w-full items-center justify-center overflow-hidden rounded-xl bg-zinc-950">
            {/* html5-qrcode mounts here; keep it in the DOM at all times */}
            <div id="qr-reader" className={`h-full w-full ${cameraActive ? 'block' : 'hidden'}`} />

            {cameraActive && (
              <p className="pointer-events-none absolute inset-x-3 bottom-3 rounded-lg bg-zinc-950/80 px-3 py-1.5 text-center text-xs text-zinc-300 backdrop-blur-md">
                Keep the QR code inside the square
              </p>
            )}

            {!cameraActive && (
              <div className="w-full max-w-xs space-y-4 p-5 text-center">
                <div>
                  <h3 className="font-semibold text-white">Camera is off</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-zinc-400">
                    Turn it on to scan live, or pick a saved image of the pass.
                  </p>
                </div>

                {cameraError && (
                  <p className="rounded-xl border-l-4 border-amber-300 bg-amber-300/10 px-3 py-2.5 text-left text-[13px] leading-snug text-amber-200">
                    {cameraError}
                  </p>
                )}

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={cameraLoading}
                    onClick={() => startCamera(selectedCameraId)}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[#3338e6] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#4a4fff] active:translate-y-px disabled:opacity-60 ${FOCUS}`}
                  >
                    {cameraLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Starting camera…</span>
                      </>
                    ) : (
                      <>
                        <Video className="h-4 w-4" />
                        <span>Turn on camera</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800 ${FOCUS}`}
                  >
                    <Upload className="h-4 w-4 text-zinc-400" />
                    <span>Scan from image</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Hidden file input for QR image scan */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageFile}
            className="hidden"
          />

          {cameraActive && (
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-800 pt-3">
              {cameras.length > 1 ? (
                <select
                  value={selectedCameraId}
                  onChange={(e) => {
                    setSelectedCameraId(e.target.value);
                    startCamera(e.target.value);
                  }}
                  aria-label="Choose camera"
                  className="min-w-0 max-w-[10rem] rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-[13px] text-zinc-200"
                >
                  {cameras.map((c, i) => (
                    <option key={c.id} value={c.id}>
                      {c.label || `Camera ${i + 1}`}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-[13px] text-zinc-500">Camera is on</span>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`rounded-lg border border-zinc-700 p-2 text-zinc-300 transition hover:bg-zinc-800 ${FOCUS}`}
                  title="Scan from image"
                  aria-label="Scan from image"
                >
                  <Upload className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={stopCameraInternal}
                  className={`flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-[13px] font-semibold text-rose-300 transition hover:bg-rose-400/20 ${FOCUS}`}
                >
                  <VideoOff className="h-4 w-4" />
                  <span>Stop</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Manual token */}
        <section className="flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5">
          <div>
            <h2 className={`${DISPLAY} mb-1 flex items-center gap-2 text-lg font-bold tracking-tight text-white`}>
              <Hash className="h-4 w-4 text-[#8a8eff]" />
              Enter a token
            </h2>
            <p className="mb-4 text-[13px] leading-relaxed text-zinc-400">
              Use this when the student's screen is too dim or the camera won't read the pass.
            </p>

            <form onSubmit={handleManualSubmit} className="space-y-3">
              <label htmlFor="token" className="sr-only">Pass token</label>
              <input
                id="token"
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="e.g. PASS-4-1-84D..."
                className={`${FIELD} tabular-nums`}
              />

              <button
                type="submit"
                disabled={loading || !tokenInput.trim() || !selectedEventId}
                className={`w-full rounded-xl bg-[#eceaff] px-4 py-3 text-sm font-bold text-[#14152e] transition hover:bg-white active:translate-y-px disabled:opacity-50 ${FOCUS}`}
              >
                {loading ? 'Checking…' : 'Check in'}
              </button>
            </form>
          </div>

          <div className="border-t border-zinc-800 pt-4">
            <p className="mb-2 text-[13px] font-semibold text-zinc-300">Good to know</p>
            <ul className="list-disc space-y-1.5 pl-4 text-[13px] leading-snug text-zinc-400">
              <li>Only students registered for this event can be checked in.</li>
              <li>Attendance is only recorded on the event's scheduled date.</li>
              <li>Scanning the same pass twice won't count twice.</li>
            </ul>
          </div>
        </section>
      </div>

      {/* Session log */}
      {recentScans.length > 0 && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className={`${DISPLAY} text-lg font-bold tracking-tight text-white`}>Checked in this session</h2>
            <span className="text-[13px] text-zinc-400">Last {recentScans.length}</span>
          </div>
          <ul className="divide-y divide-zinc-800">
            {recentScans.map((s, idx) => (
              <li key={idx} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                  <span className="truncate font-semibold text-white">{s.studentName}</span>
                  <span className="shrink-0 text-[13px] tabular-nums text-zinc-400">{s.studentUsn}</span>
                </div>
                <span className="shrink-0 text-[13px] tabular-nums text-zinc-500">{s.time}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default QRScannerPage;