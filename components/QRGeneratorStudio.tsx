import {useEffect, useMemo, useRef, useState} from 'react';
import QRCodeStyling from 'qr-code-styling';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  buildQRPayload,
  INITIAL_QR_FORM,
  QR_TYPES,
  type QRFormState,
  type QRTypeId,
} from '../utils/qrTypes';
import {
  buildStylingConfig,
  DEFAULT_QR_STYLE,
  exportQRCode,
  getContrastRatio,
  type ExportFormat,
  type QRStyleOptions,
} from '../utils/qrExport';
import {QRTypeIcon} from './QRTypeIcon';

interface QRGeneratorStudioProps {
  initialType?: QRTypeId;
  id?: string;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500';

const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300';

const DOT_STYLES: Array<{value: QRStyleOptions['dotType']; label: string}> = [
  {value: 'square', label: 'Square'},
  {value: 'rounded', label: 'Rounded'},
  {value: 'dots', label: 'Dots'},
  {value: 'classy', label: 'Classy'},
  {value: 'classy-rounded', label: 'Classy Soft'},
  {value: 'extra-rounded', label: 'Extra Round'},
];

const CORNER_SQUARE_STYLES: Array<{value: QRStyleOptions['cornerSquareType']; label: string}> = [
  {value: 'square', label: 'Square'},
  {value: 'extra-rounded', label: 'Rounded'},
  {value: 'dot', label: 'Circle'},
];

const CORNER_DOT_STYLES: Array<{value: QRStyleOptions['cornerDotType']; label: string}> = [
  {value: 'square', label: 'Square'},
  {value: 'dot', label: 'Dot'},
];

const EXPORT_SIZES = [512, 1024, 2048, 4096];

const COLOR_PRESETS = [
  {label: 'Slate', fg: '#0f172a', grad: false, fg2: '#4f46e5'},
  {label: 'Indigo', fg: '#2563eb', grad: true, fg2: '#7c3aed'},
  {label: 'Royal', fg: '#1e3a8a', grad: false, fg2: '#3b82f6'},
  {label: 'Emerald', fg: '#065f46', grad: false, fg2: '#0d9488'},
];

export function QRGeneratorStudio({initialType = 'url', id}: QRGeneratorStudioProps) {
  const [activeType, setActiveType] = useState<QRTypeId>(initialType);
  const [form, setForm] = useState<QRFormState>(INITIAL_QR_FORM);
  const [style, setStyle] = useState<QRStyleOptions>(DEFAULT_QR_STYLE);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [filename, setFilename] = useState('qrnova-code');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [showCustomize, setShowCustomize] = useState(true);
  const [regenerateNonce, setRegenerateNonce] = useState(0);
  const [logoError, setLogoError] = useState<string | null>(null);

  const previewRef = useRef<HTMLDivElement>(null);
  const qrInstanceRef = useRef<QRCodeStyling | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialType) {
      setActiveType(initialType);
    }
  }, [initialType]);

  const {payload, error: validationError} = useMemo(
    () => buildQRPayload(activeType, form),
    [activeType, form]
  );

  const effectiveData = payload || 'https://qrnova.app';

  const contrastRatio = useMemo(
    () => (style.transparentBg ? 21 : getContrastRatio(style.fgColor, style.bgColor)),
    [style.fgColor, style.bgColor, style.transparentBg]
  );

  const lowContrastWarning = !style.transparentBg && contrastRatio < 3.0;

  useEffect(() => {
    if (!previewRef.current) return;
    const config = buildStylingConfig(effectiveData, style, 280);
    if (!qrInstanceRef.current) {
      qrInstanceRef.current = new QRCodeStyling(config);
      previewRef.current.innerHTML = '';
      qrInstanceRef.current.append(previewRef.current);
    } else {
      qrInstanceRef.current.update(config);
    }
  }, [effectiveData, style, regenerateNonce]);

  const updateField = <K extends keyof QRFormState>(key: K, value: QRFormState[K]) => {
    setForm((prev) => ({...prev, [key]: value}));
    setExportMessage(null);
    setExportError(null);
  };

  const updateStyle = <K extends keyof QRStyleOptions>(key: K, value: QRStyleOptions[K]) => {
    setStyle((prev) => ({...prev, [key]: value}));
    setExportMessage(null);
  };

  const handleCopyPayload = async () => {
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setExportError('Clipboard access was blocked by your browser.');
    }
  };

  const handleReset = () => {
    setForm({...INITIAL_QR_FORM, url: ''});
    setStyle(DEFAULT_QR_STYLE);
    setFilename('qrnova-code');
    setExportMessage(null);
    setExportError(null);
    setLogoError(null);
    if (logoInputRef.current) logoInputRef.current.value = '';
  };

  const handleRegenerate = () => {
    setRegenerateNonce((n) => n + 1);
    setExportMessage(payload ? 'QR code refreshed.' : null);
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLogoError('Select a PNG, JPG, SVG, or WebP image file for your logo.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setLogoError('Choose a logo image smaller than 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setStyle((prev) => ({
        ...prev,
        logoUrl: String(reader.result),
        errorCorrectionLevel:
          prev.errorCorrectionLevel === 'L' || prev.errorCorrectionLevel === 'M'
            ? 'Q'
            : prev.errorCorrectionLevel,
      }));
    };
    reader.onerror = () => setLogoError('Unable to read the selected logo file.');
    reader.readAsDataURL(file);
  };

  const handleDownload = async (formatOverride?: ExportFormat) => {
    const fmt = formatOverride ?? exportFormat;
    if (validationError || !payload) {
      setExportError(validationError || 'Complete the required fields before downloading.');
      return;
    }
    setDownloading(true);
    setExportError(null);
    setExportMessage(null);
    try {
      await exportQRCode(payload, style, fmt, style.size, filename || `qrnova-${activeType}`);
      setExportMessage(`Downloaded ${fmt === 'jpeg' ? 'JPG' : fmt.toUpperCase()} (${fmt === 'svg' ? 'vector' : `${style.size}px`}).`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Download failed. Try another format.');
    } finally {
      setDownloading(false);
    }
  };

  const renderFields = () => {
    switch (activeType) {
      case 'url':
        return (
          <div>
            <label htmlFor="qr-url" className={LABEL_CLASS}>Website URL</label>
            <input
              id="qr-url"
              type="url"
              value={form.url}
              onChange={(e) => updateField('url', e.target.value)}
              placeholder="https://example.com"
              className={INPUT_CLASS}
            />
          </div>
        );
      case 'text':
        return (
          <div>
            <label htmlFor="qr-text" className={LABEL_CLASS}>Plain Text</label>
            <textarea
              id="qr-text"
              rows={4}
              value={form.text}
              onChange={(e) => updateField('text', e.target.value)}
              placeholder="Write any note, instruction, or code..."
              className={INPUT_CLASS}
            />
            <p className="mt-1 text-right text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {form.text.length} / 2000 characters
            </p>
          </div>
        );
      case 'wifi':
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="wifi-ssid" className={LABEL_CLASS}>Network Name (SSID)</label>
              <input
                id="wifi-ssid"
                type="text"
                value={form.wifiSsid}
                onChange={(e) => updateField('wifiSsid', e.target.value)}
                placeholder="Office Guest Wi-Fi"
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="wifi-enc" className={LABEL_CLASS}>Security Type</label>
                <select
                  id="wifi-enc"
                  value={form.wifiEncryption}
                  onChange={(e) => updateField('wifiEncryption', e.target.value as QRFormState['wifiEncryption'])}
                  className={INPUT_CLASS}
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">No Password</option>
                </select>
              </div>
              <div>
                <label htmlFor="wifi-pass" className={LABEL_CLASS}>Password</label>
                <input
                  id="wifi-pass"
                  type="text"
                  disabled={form.wifiEncryption === 'nopass'}
                  value={form.wifiPassword}
                  onChange={(e) => updateField('wifiPassword', e.target.value)}
                  placeholder={form.wifiEncryption === 'nopass' ? 'Not required' : 'Enter network password'}
                  className={`${INPUT_CLASS} disabled:opacity-60`}
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.wifiHidden}
                onChange={(e) => updateField('wifiHidden', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Hidden network
            </label>
          </div>
        );
      case 'email':
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="email-to" className={LABEL_CLASS}>Recipient Email</label>
              <input
                id="email-to"
                type="email"
                value={form.emailTo}
                onChange={(e) => updateField('emailTo', e.target.value)}
                placeholder="hello@example.com"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="email-subject" className={LABEL_CLASS}>Subject (optional)</label>
              <input
                id="email-subject"
                type="text"
                value={form.emailSubject}
                onChange={(e) => updateField('emailSubject', e.target.value)}
                placeholder="Inquiry from website"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="email-body" className={LABEL_CLASS}>Message (optional)</label>
              <textarea
                id="email-body"
                rows={3}
                value={form.emailBody}
                onChange={(e) => updateField('emailBody', e.target.value)}
                placeholder="Hi, I would like to learn more..."
                className={INPUT_CLASS}
              />
            </div>
          </div>
        );
      case 'phone':
        return (
          <div>
            <label htmlFor="phone-num" className={LABEL_CLASS}>Phone Number</label>
            <input
              id="phone-num"
              type="tel"
              value={form.phoneNumber}
              onChange={(e) => updateField('phoneNumber', e.target.value)}
              placeholder="+1 555 010 2345"
              className={INPUT_CLASS}
            />
          </div>
        );
      case 'sms':
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="sms-phone" className={LABEL_CLASS}>Phone Number</label>
              <input
                id="sms-phone"
                type="tel"
                value={form.smsPhone}
                onChange={(e) => updateField('smsPhone', e.target.value)}
                placeholder="+1 555 010 2345"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="sms-msg" className={LABEL_CLASS}>Pre-filled SMS Message (optional)</label>
              <textarea
                id="sms-msg"
                rows={3}
                value={form.smsMessage}
                onChange={(e) => updateField('smsMessage', e.target.value)}
                placeholder="Hello, please send me details."
                className={INPUT_CLASS}
              />
            </div>
          </div>
        );
      case 'whatsapp':
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="wa-phone" className={LABEL_CLASS}>WhatsApp Number (with country code)</label>
              <input
                id="wa-phone"
                type="tel"
                value={form.whatsappPhone}
                onChange={(e) => updateField('whatsappPhone', e.target.value)}
                placeholder="+1 555 010 2345"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="wa-msg" className={LABEL_CLASS}>Starting Message (optional)</label>
              <textarea
                id="wa-msg"
                rows={3}
                value={form.whatsappMessage}
                onChange={(e) => updateField('whatsappMessage', e.target.value)}
                placeholder="Hi! I scanned your QR code."
                className={INPUT_CLASS}
              />
            </div>
          </div>
        );
      case 'vcard':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="vc-first" className={LABEL_CLASS}>First Name</label>
                <input id="vc-first" type="text" value={form.vcardFirstName} onChange={(e) => updateField('vcardFirstName', e.target.value)} placeholder="Alex" className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="vc-last" className={LABEL_CLASS}>Last Name</label>
                <input id="vc-last" type="text" value={form.vcardLastName} onChange={(e) => updateField('vcardLastName', e.target.value)} placeholder="Morgan" className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="vc-org" className={LABEL_CLASS}>Organization</label>
                <input id="vc-org" type="text" value={form.vcardOrg} onChange={(e) => updateField('vcardOrg', e.target.value)} placeholder="Northwind Studio" className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="vc-title" className={LABEL_CLASS}>Job Title</label>
                <input id="vc-title" type="text" value={form.vcardTitle} onChange={(e) => updateField('vcardTitle', e.target.value)} placeholder="Product Lead" className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="vc-phone" className={LABEL_CLASS}>Phone</label>
                <input id="vc-phone" type="tel" value={form.vcardPhone} onChange={(e) => updateField('vcardPhone', e.target.value)} placeholder="+1 555 010 2345" className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="vc-email" className={LABEL_CLASS}>Email</label>
                <input id="vc-email" type="email" value={form.vcardEmail} onChange={(e) => updateField('vcardEmail', e.target.value)} placeholder="alex@example.com" className={INPUT_CLASS} />
              </div>
            </div>
            <div>
              <label htmlFor="vc-web" className={LABEL_CLASS}>Website (optional)</label>
              <input id="vc-web" type="url" value={form.vcardWebsite} onChange={(e) => updateField('vcardWebsite', e.target.value)} placeholder="https://example.com" className={INPUT_CLASS} />
            </div>
            <div>
              <label htmlFor="vc-addr" className={LABEL_CLASS}>Address (optional)</label>
              <input id="vc-addr" type="text" value={form.vcardAddress} onChange={(e) => updateField('vcardAddress', e.target.value)} placeholder="123 Market St, Suite 400" className={INPUT_CLASS} />
            </div>
          </div>
        );
      case 'location':
        return (
          <div className="space-y-4">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => updateField('locationMode', 'url')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  form.locationMode === 'url'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Maps URL
              </button>
              <button
                type="button"
                onClick={() => updateField('locationMode', 'coords')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  form.locationMode === 'coords'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Coordinates
              </button>
            </div>
            {form.locationMode === 'url' ? (
              <div>
                <label htmlFor="loc-url" className={LABEL_CLASS}>Google Maps URL</label>
                <input
                  id="loc-url"
                  type="url"
                  value={form.locationUrl}
                  onChange={(e) => updateField('locationUrl', e.target.value)}
                  placeholder="https://maps.google.com/?q=..."
                  className={INPUT_CLASS}
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="loc-lat" className={LABEL_CLASS}>Latitude</label>
                  <input id="loc-lat" type="number" step="any" value={form.locationLat} onChange={(e) => updateField('locationLat', e.target.value)} placeholder="37.7749" className={`${INPUT_CLASS} tabular-nums`} />
                </div>
                <div>
                  <label htmlFor="loc-lng" className={LABEL_CLASS}>Longitude</label>
                  <input id="loc-lng" type="number" step="any" value={form.locationLng} onChange={(e) => updateField('locationLng', e.target.value)} placeholder="-122.4194" className={`${INPUT_CLASS} tabular-nums`} />
                </div>
              </div>
            )}
          </div>
        );
      case 'youtube':
        return (
          <div>
            <label htmlFor="yt-url" className={LABEL_CLASS}>YouTube Channel, @handle, or Video URL</label>
            <input id="yt-url" type="text" value={form.youtubeUrl} onChange={(e) => updateField('youtubeUrl', e.target.value)} placeholder="https://youtube.com/@yourchannel" className={INPUT_CLASS} />
          </div>
        );
      case 'instagram':
        return (
          <div>
            <label htmlFor="ig-handle" className={LABEL_CLASS}>Instagram Username or URL</label>
            <input id="ig-handle" type="text" value={form.instagramHandle} onChange={(e) => updateField('instagramHandle', e.target.value)} placeholder="@yourhandle" className={INPUT_CLASS} />
          </div>
        );
      case 'facebook':
        return (
          <div>
            <label htmlFor="fb-url" className={LABEL_CLASS}>Facebook Page Username or URL</label>
            <input id="fb-url" type="text" value={form.facebookUrl} onChange={(e) => updateField('facebookUrl', e.target.value)} placeholder="https://facebook.com/yourpage" className={INPUT_CLASS} />
          </div>
        );
      case 'linkedin':
        return (
          <div>
            <label htmlFor="li-url" className={LABEL_CLASS}>LinkedIn Profile or Company URL</label>
            <input id="li-url" type="url" value={form.linkedinUrl} onChange={(e) => updateField('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/in/yourname" className={INPUT_CLASS} />
          </div>
        );
      case 'twitter':
        return (
          <div>
            <label htmlFor="x-handle" className={LABEL_CLASS}>X / Twitter Handle or URL</label>
            <input id="x-handle" type="text" value={form.twitterHandle} onChange={(e) => updateField('twitterHandle', e.target.value)} placeholder="@yourhandle" className={INPUT_CLASS} />
          </div>
        );
      case 'event':
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="ev-title" className={LABEL_CLASS}>Event Title</label>
              <input id="ev-title" type="text" value={form.eventTitle} onChange={(e) => updateField('eventTitle', e.target.value)} placeholder="Annual Design Meetup" className={INPUT_CLASS} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ev-start" className={LABEL_CLASS}>Start Date & Time</label>
                <input id="ev-start" type="datetime-local" value={form.eventStart} onChange={(e) => updateField('eventStart', e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="ev-end" className={LABEL_CLASS}>End Date & Time (optional)</label>
                <input id="ev-end" type="datetime-local" value={form.eventEnd} onChange={(e) => updateField('eventEnd', e.target.value)} className={INPUT_CLASS} />
              </div>
            </div>
            <div>
              <label htmlFor="ev-loc" className={LABEL_CLASS}>Venue / Location (optional)</label>
              <input id="ev-loc" type="text" value={form.eventLocation} onChange={(e) => updateField('eventLocation', e.target.value)} placeholder="Conference Hall B" className={INPUT_CLASS} />
            </div>
            <div>
              <label htmlFor="ev-desc" className={LABEL_CLASS}>Description (optional)</label>
              <textarea id="ev-desc" rows={2} value={form.eventDescription} onChange={(e) => updateField('eventDescription', e.target.value)} placeholder="Registration opens 15 minutes early." className={INPUT_CLASS} />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const activeMeta = QR_TYPES.find((t) => t.id === activeType)!;

  return (
    <div id={id} className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Type Selector Strip */}
      <div className="border-b border-slate-200 p-4 sm:p-5 dark:border-slate-800">
        <div
          role="tablist"
          aria-label="QR code types"
          className="flex flex-wrap gap-1.5"
        >
          {QR_TYPES.map((item) => {
            const selected = item.id === activeType;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => {
                  setActiveType(item.id);
                  setExportMessage(null);
                  setExportError(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                  selected
                    ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <QRTypeIcon type={item.id} className="h-3.5 w-3.5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Content + Customization */}
        <div className="p-5 sm:p-7 lg:col-span-7 lg:border-r lg:border-slate-200 dark:lg:border-slate-800">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{activeMeta.label}</h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{activeMeta.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRegenerate}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Regenerate
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {renderFields()}

            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{validationError}</span>
              </div>
            )}

            {payload && (
              <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3.5 py-2.5 dark:bg-slate-950">
                <p className="truncate font-mono text-xs text-slate-600 dark:text-slate-400">
                  {payload.replace(/\n/g, ' · ')}
                </p>
                <button
                  type="button"
                  onClick={handleCopyPayload}
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50 whitespace-nowrap shrink-0 dark:text-indigo-400 dark:hover:bg-indigo-950/70"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy data'}
                </button>
              </div>
            )}
          </div>

          {/* Customization Accordion */}
          <div className="mt-7 border-t border-slate-200 pt-6 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowCustomize((v) => !v)}
              aria-expanded={showCustomize}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <SlidersHorizontal className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                Customize Design & Error Correction
              </span>
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {showCustomize ? 'Hide' : 'Show'}
              </span>
            </button>

            {showCustomize && (
              <div className="mt-5 space-y-6">
                {/* Color presets */}
                <div>
                  <span className={LABEL_CLASS}>Quick Color Presets</span>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          setStyle((prev) => ({
                            ...prev,
                            fgColor: preset.fg,
                            useGradient: preset.grad,
                            gradientColor2: preset.fg2,
                          }))
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-sm border border-black/10"
                          style={{
                            background: preset.grad
                              ? `linear-gradient(135deg, ${preset.fg}, ${preset.fg2})`
                              : preset.fg,
                          }}
                        />
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Colors & Gradient */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fg-color" className={LABEL_CLASS}>Foreground Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        id="fg-color"
                        type="color"
                        value={style.fgColor}
                        onChange={(e) => updateStyle('fgColor', e.target.value)}
                        className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-950"
                      />
                      <input
                        type="text"
                        value={style.fgColor}
                        onChange={(e) => updateStyle('fgColor', e.target.value)}
                        aria-label="Foreground hex color"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="bg-color" className={LABEL_CLASS}>Background Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        id="bg-color"
                        type="color"
                        disabled={style.transparentBg}
                        value={style.bgColor}
                        onChange={(e) => updateStyle('bgColor', e.target.value)}
                        className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950"
                      />
                      <input
                        type="text"
                        disabled={style.transparentBg}
                        value={style.bgColor}
                        onChange={(e) => updateStyle('bgColor', e.target.value)}
                        aria-label="Background hex color"
                        className={`${INPUT_CLASS} font-mono disabled:opacity-40`}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={style.useGradient}
                      onChange={(e) => updateStyle('useGradient', e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    Use gradient foreground
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={style.transparentBg}
                      onChange={(e) => updateStyle('transparentBg', e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    Transparent background (PNG / SVG / WebP)
                  </label>
                </div>

                {style.useGradient && (
                  <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3 dark:bg-slate-950">
                    <div>
                      <label htmlFor="grad-c2" className={LABEL_CLASS}>Second Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          id="grad-c2"
                          type="color"
                          value={style.gradientColor2}
                          onChange={(e) => updateStyle('gradientColor2', e.target.value)}
                          className="h-9 w-11 cursor-pointer rounded-md border border-slate-200 p-0.5 dark:border-slate-700"
                        />
                        <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                          {style.gradientColor2}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="grad-type" className={LABEL_CLASS}>Gradient Type</label>
                      <select
                        id="grad-type"
                        value={style.gradientType}
                        onChange={(e) => updateStyle('gradientType', e.target.value as 'linear' | 'radial')}
                        className={INPUT_CLASS}
                      >
                        <option value="linear">Linear</option>
                        <option value="radial">Radial</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="grad-rot" className={LABEL_CLASS}>
                        Angle ({style.gradientRotation}°)
                      </label>
                      <input
                        id="grad-rot"
                        type="range"
                        min={0}
                        max={360}
                        value={style.gradientRotation}
                        onChange={(e) => updateStyle('gradientRotation', Number(e.target.value))}
                        className="mt-2 w-full accent-indigo-600"
                      />
                    </div>
                  </div>
                )}

                {/* Shapes */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="dot-style" className={LABEL_CLASS}>Dot Style</label>
                    <select
                      id="dot-style"
                      value={style.dotType}
                      onChange={(e) => updateStyle('dotType', e.target.value as QRStyleOptions['dotType'])}
                      className={INPUT_CLASS}
                    >
                      {DOT_STYLES.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="corner-sq" className={LABEL_CLASS}>Corner Square</label>
                    <select
                      id="corner-sq"
                      value={style.cornerSquareType}
                      onChange={(e) => updateStyle('cornerSquareType', e.target.value as QRStyleOptions['cornerSquareType'])}
                      className={INPUT_CLASS}
                    >
                      {CORNER_SQUARE_STYLES.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="corner-dot" className={LABEL_CLASS}>Corner Dot</label>
                    <select
                      id="corner-dot"
                      value={style.cornerDotType}
                      onChange={(e) => updateStyle('cornerDotType', e.target.value as QRStyleOptions['cornerDotType'])}
                      className={INPUT_CLASS}
                    >
                      {CORNER_DOT_STYLES.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Size, Margin, Error Correction */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="qr-size" className={LABEL_CLASS}>Export Size</label>
                    <select
                      id="qr-size"
                      value={style.size}
                      onChange={(e) => updateStyle('size', Number(e.target.value))}
                      className={`${INPUT_CLASS} tabular-nums`}
                    >
                      {EXPORT_SIZES.map((s) => (
                        <option key={s} value={s}>{s} × {s} px</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="qr-margin" className={LABEL_CLASS}>
                      Quiet Zone ({style.margin}px)
                    </label>
                    <input
                      id="qr-margin"
                      type="range"
                      min={0}
                      max={40}
                      value={style.margin}
                      onChange={(e) => updateStyle('margin', Number(e.target.value))}
                      className="mt-2.5 w-full accent-indigo-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="qr-ecc" className={LABEL_CLASS}>Error Correction</label>
                    <select
                      id="qr-ecc"
                      value={style.errorCorrectionLevel}
                      onChange={(e) => updateStyle('errorCorrectionLevel', e.target.value as QRStyleOptions['errorCorrectionLevel'])}
                      className={INPUT_CLASS}
                    >
                      <option value="L">L (7% recovery)</option>
                      <option value="M">M (15% recommended)</option>
                      <option value="Q">Q (25% good for logos)</option>
                      <option value="H">H (30% highest)</option>
                    </select>
                  </div>
                </div>

                {/* Logo Upload */}
                <div className="space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Center Logo (optional)
                      </span>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Error correction automatically upgrades to Q or H when a logo is added.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/svg+xml,image/webp"
                        onChange={handleLogoUpload}
                        className="sr-only"
                        id="qr-logo-upload"
                      />
                      <label
                        htmlFor="qr-logo-upload"
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        {style.logoUrl ? 'Change Logo' : 'Upload Logo'}
                      </label>
                      {style.logoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            updateStyle('logoUrl', null);
                            if (logoInputRef.current) logoInputRef.current.value = '';
                          }}
                          aria-label="Remove center logo"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  {logoError && (
                    <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{logoError}</p>
                  )}
                  {style.logoUrl && (
                    <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
                      <div>
                        <label htmlFor="logo-size" className={LABEL_CLASS}>
                          Logo Size ({Math.round(style.logoSize * 100)}%)
                        </label>
                        <input
                          id="logo-size"
                          type="range"
                          min={0.15}
                          max={0.38}
                          step={0.01}
                          value={style.logoSize}
                          onChange={(e) => updateStyle('logoSize', Number(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>
                      <div>
                        <label htmlFor="logo-margin" className={LABEL_CLASS}>
                          Logo Padding ({style.logoMargin}px)
                        </label>
                        <input
                          id="logo-margin"
                          type="range"
                          min={0}
                          max={16}
                          step={1}
                          value={style.logoMargin}
                          onChange={(e) => updateStyle('logoMargin', Number(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>
                      <label className="flex items-center gap-2 self-end pb-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={style.logoBgWhite}
                          onChange={(e) => updateStyle('logoBgWhite', e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                        />
                        Clear dots behind logo
                      </label>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Preview & Downloads */}
        <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-5 bg-slate-50/60 dark:bg-slate-950/40 lg:rounded-r-2xl">
          <div>
            <div className="mb-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Live Preview</span>
              <span className="tabular-nums">
                ECC {style.logoUrl && (style.errorCorrectionLevel === 'L' || style.errorCorrectionLevel === 'M') ? 'Q' : style.errorCorrectionLevel} · {style.size}px
              </span>
            </div>

            <div
              className={`mx-auto flex aspect-square w-full max-w-[320px] items-center justify-center rounded-2xl border border-slate-200 p-4 shadow-sm dark:border-slate-700 ${
                style.transparentBg
                  ? 'bg-[repeating-conic-gradient(#e2e8f0_0%_25%,#ffffff_0%_50%)] bg-[length:16px_16px]'
                  : 'bg-white'
              }`}
            >
              <div
                ref={previewRef}
                className="flex items-center justify-center [&>canvas]:max-h-full [&>canvas]:max-w-full [&>canvas]:rounded-lg"
                aria-label="Generated QR code live preview"
              />
            </div>

            {lowContrastWarning && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Low color contrast ({contrastRatio.toFixed(1)}:1). Darken the foreground or lighten the background for reliable scanning.
                </span>
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="qr-filename" className={LABEL_CLASS}>File Name</label>
                <input
                  id="qr-filename"
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  placeholder="my-qr-code"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <span className={LABEL_CLASS}>Download Format</span>
                <div className="grid grid-cols-5 gap-1.5">
                  {([
                    {id: 'png', label: 'PNG'},
                    {id: 'jpeg', label: 'JPG'},
                    {id: 'svg', label: 'SVG'},
                    {id: 'webp', label: 'WebP'},
                    {id: 'pdf', label: 'PDF'},
                  ] as const).map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setExportFormat(fmt.id)}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                        exportFormat === fmt.id
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/70 dark:text-indigo-300'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDownload()}
                disabled={downloading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>
                  {downloading
                    ? 'Preparing file...'
                    : `Download ${exportFormat === 'jpeg' ? 'JPG' : exportFormat.toUpperCase()}`}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDownload('svg')}
                  disabled={downloading}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Quick Vector SVG
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('pdf')}
                  disabled={downloading}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Print-Ready PDF
                </button>
              </div>

              {exportError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {exportError}
                </p>
              )}
              {exportMessage && (
                <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {exportMessage}
                </p>
              )}
            </div>
          </div>

          <p className="mt-6 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Generated locally in your browser. Nothing you enter is uploaded or stored on external servers.
          </p>
        </div>
      </div>
    </div>
  );
}
