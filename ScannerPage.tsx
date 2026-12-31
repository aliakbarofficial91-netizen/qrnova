import {useEffect, useRef, useState} from 'react';
import {Html5Qrcode} from 'html5-qrcode';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  Check,
  Copy,
  ExternalLink,
  History,
  ImageUp,
  Trash2,
} from 'lucide-react';
import {decodeQRFromImageFile, extractSafeHttpUrl} from '../utils/qrDecode';
import {useSEO} from '../hooks/useSEO';

interface ScanRecord {
  id: string;
  content: string;
  source: 'camera' | 'image';
  scannedAt: string;
}

const HISTORY_KEY = 'qrnova-scan-history';

function loadHistory(): ScanRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 30) : [];
  } catch {
    return [];
  }
}

export function ScannerPage() {
  useSEO({
    title: 'QR Code Scanner – Camera & Image Reader | QRNOVA',
    description:
      'Scan QR codes live using your device camera or upload an image file. Choose front or rear camera, copy results, and inspect URLs before opening.',
    path: '/scanner',
  });

  const [cameras, setCameras] = useState<Array<{id: string; label: string}>>([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [scanning, setScanning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decodedText, setDecodedText] = useState<string | null>(null);
  const [decodedSource, setDecodedSource] = useState<'camera' | 'image' | null>(null);
  const [copied, setCopied] = useState(false);
  const [pendingOpenUrl, setPendingOpenUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanRecord[]>(() => loadHistory());
  const [imageBusy, setImageBusy] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveHistory = (records: ScanRecord[]) => {
    setHistory(records);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota issues
    }
  };

  const addRecord = (content: string, source: 'camera' | 'image') => {
    setDecodedText(content);
    setDecodedSource(source);
    setPendingOpenUrl(null);
    const next: ScanRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      content,
      source,
      scannedAt: new Date().toLocaleString(),
    };
    const deduped = [next, ...history.filter((h) => h.content !== content)].slice(0, 30);
    saveHistory(deduped);
  };

  const stopCamera = async () => {
    const instance = scannerRef.current;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
        instance.clear();
      } catch {
        // Ignore stop cleanup warnings
      }
      scannerRef.current = null;
    }
    setScanning(false);
    setStarting(false);
  };

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, []);

  const isSecure =
    typeof window !== 'undefined' &&
    (window.isSecureContext ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1');

  const startCamera = async (cameraIdOverride?: string) => {
    setError(null);
    if (!isSecure) {
      setError('Camera scanning requires HTTPS or localhost. Use image upload on insecure connections.');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('This browser does not support camera access. Try uploading a QR image instead.');
      return;
    }

    setStarting(true);
    try {
      await stopCamera();

      let deviceList = cameras;
      if (deviceList.length === 0) {
        const detected = await Html5Qrcode.getCameras();
        deviceList = detected.map((cam, i) => ({
          id: cam.id,
          label: cam.label || `Camera ${i + 1}`,
        }));
        setCameras(deviceList);
      }

      if (deviceList.length === 0) {
        throw new Error('No cameras were found on this device. You can still upload a QR image below.');
      }

      const rearPreferred = deviceList.find((c) => /back|rear|environment/i.test(c.label));
      const targetId = cameraIdOverride || selectedCameraId || rearPreferred?.id || deviceList[0].id;
      setSelectedCameraId(targetId);

      const instance = new Html5Qrcode('qrnova-reader');
      scannerRef.current = instance;

      await instance.start(
        targetId,
        {fps: 10, qrbox: {width: 240, height: 240}},
        (text) => {
          addRecord(text, 'camera');
          void stopCamera();
        },
        () => {
          // Ignore per-frame no-QR messages
        }
      );

      setScanning(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/permission|notallowed|denied/i.test(msg)) {
        setError(
          'Camera permission was denied. Allow camera access in your browser address bar settings and try again, or upload an image file.'
        );
      } else {
        setError(msg || 'Could not start the camera scanner.');
      }
      await stopCamera();
    } finally {
      setStarting(false);
    }
  };

  const handleCameraChange = async (newId: string) => {
    setSelectedCameraId(newId);
    if (scanning) {
      await startCamera(newId);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setImageBusy(true);
    try {
      const text = await decodeQRFromImageFile(file);
      addRecord(text, 'image');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decode this image.');
    } finally {
      setImageBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard copy failed in this browser.');
    }
  };

  const safeUrl = decodedText ? extractSafeHttpUrl(decodedText) : null;

  return (
    <div className="animate-panel mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          QR Code Scanner
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
          Scan directly with your camera or upload an image containing a QR code. Decoding happens locally in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Scanner Panel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Camera &amp; Image Input</h2>
            <div className="flex flex-wrap items-center gap-2">
              {!scanning ? (
                <button
                  type="button"
                  onClick={() => startCamera()}
                  disabled={starting}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  {starting ? 'Starting...' : 'Start Camera'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => stopCamera()}
                  className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
                >
                  <CameraOff className="h-4 w-4" aria-hidden="true" />
                  Stop Camera
                </button>
              )}

              <input
                ref={fileInputRef}
                id="scanner-image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
              <label
                htmlFor="scanner-image-upload"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ImageUp className="h-4 w-4" aria-hidden="true" />
                {imageBusy ? 'Reading...' : 'Upload Image'}
              </label>
            </div>
          </div>

          {cameras.length > 1 && (
            <div className="mb-4">
              <label htmlFor="camera-select" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Select Camera
              </label>
              <select
                id="camera-select"
                value={selectedCameraId}
                onChange={(e) => handleCameraChange(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {cameras.map((cam) => (
                  <option key={cam.id} value={cam.id}>{cam.label}</option>
                ))}
              </select>
            </div>
          )}

          {/* Camera Viewport */}
          <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
            <div id="qrnova-reader" className="w-full max-w-md" />
            {!scanning && !starting && (
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <Camera className="h-10 w-10 text-slate-400 dark:text-slate-600" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Camera preview is stopped
                </p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Click Start Camera to grant permission and scan live, or upload a screenshot or photo containing a QR code.
                </p>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Result & History Panel */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Decoded Content</h2>
            {!decodedText ? (
              <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Scan a QR code or upload an image to inspect the decoded text or link here before taking any action.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Decoded from {decodedSource === 'camera' ? 'camera' : 'uploaded image'}
                </p>
                <div className="break-all rounded-lg bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:bg-slate-950 dark:text-slate-200">
                  {decodedText}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(decodedText)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy Content'}
                  </button>
                  {safeUrl && (
                    <button
                      type="button"
                      onClick={() => setPendingOpenUrl(safeUrl)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Open Link
                    </button>
                  )}
                </div>

                {pendingOpenUrl && (
                  <div
                    role="dialog"
                    aria-label="Confirm opening external link"
                    className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800/70 dark:bg-amber-950/60"
                  >
                    <p className="text-xs font-semibold text-amber-950 dark:text-amber-100">
                      Confirm destination before opening
                    </p>
                    <p className="mt-1 break-all font-mono text-xs text-amber-900 dark:text-amber-200">
                      {pendingOpenUrl}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={pendingOpenUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setPendingOpenUrl(null)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Proceed to Site
                      </a>
                      <button
                        type="button"
                        onClick={() => setPendingOpenUrl(null)}
                        className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-amber-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Scan History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Scan History
              </h2>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => saveHistory([])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Recent scans are saved locally in this browser only.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                {history.map((item) => (
                  <li key={item.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setDecodedText(item.content);
                        setDecodedSource(item.source);
                        setPendingOpenUrl(null);
                      }}
                      className="w-full text-left"
                    >
                      <p className="truncate font-mono text-xs text-slate-800 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400">
                        {item.content}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.source === 'camera' ? 'Camera' : 'Image'} · {item.scannedAt}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
