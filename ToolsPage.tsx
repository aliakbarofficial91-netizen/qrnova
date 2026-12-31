import {useEffect, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {jsPDF} from 'jspdf';
import {
  Check,
  Copy,
  Download,
  ImageUp,
  Layers,
  Maximize2,
  Printer,
  ScanLine,
} from 'lucide-react';
import {
  blobToDataUrl,
  DEFAULT_QR_STYLE,
  renderQRToBlob,
  sanitizeFilename,
  triggerBlobDownload,
} from '../utils/qrExport';
import {decodeQRFromImageFile} from '../utils/qrDecode';
import {useSEO} from '../hooks/useSEO';

type ToolTab = 'convert' | 'resize' | 'print' | 'reader';

const TABS: Array<{id: ToolTab; label: string; icon: typeof Layers}> = [
  {id: 'convert', label: 'Image Converter', icon: Layers},
  {id: 'resize', label: 'Image Resizer', icon: Maximize2},
  {id: 'print', label: 'Print Sheet', icon: Printer},
  {id: 'reader', label: 'Image Reader', icon: ScanLine},
];

async function loadImage(file: File): Promise<{img: HTMLImageElement; dataUrl: string}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    el.src = dataUrl;
  });
  return {img, dataUrl};
}

export function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (['convert', 'resize', 'print', 'reader'].includes(searchParams.get('tab') || '')
    ? searchParams.get('tab')
    : 'convert') as ToolTab;

  const [tab, setTab] = useState<ToolTab>(initialTab);

  useEffect(() => {
    const param = searchParams.get('tab') as ToolTab | null;
    if (param && ['convert', 'resize', 'print', 'reader'].includes(param)) {
      setTab(param);
    }
  }, [searchParams]);

  useSEO({
    title: 'QR Tools – Converter, Resizer, Print Sheet & Reader | QRNOVA',
    description:
      'Convert QR images between PNG, JPG, WebP, SVG, and PDF, resize to exact pixel sizes, build printable A4/Letter grids, and decode QR images offline.',
    path: '/tools',
  });

  const switchTab = (next: ToolTab) => {
    setTab(next);
    setSearchParams({tab: next}, {replace: true});
  };

  return (
    <div className="animate-panel mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8 no-print">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          QR Utilities &amp; Print Tools
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
          Browser-side helpers to convert formats, resize exports, build printable label sheets, and read QR codes from images.
        </p>

        <div role="tablist" aria-label="QR tools" className="mt-6 flex flex-wrap gap-2">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => switchTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'convert' && <ConverterTool />}
      {tab === 'resize' && <ResizerTool />}
      {tab === 'print' && <PrintSheetTool />}
      {tab === 'reader' && <ImageReaderTool />}
    </div>
  );
}

function ConverterTool() {
  const [source, setSource] = useState<{name: string; img: HTMLImageElement; url: string} | null>(null);
  const [target, setTarget] = useState<'png' | 'jpeg' | 'webp' | 'svg' | 'pdf'>('png');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setStatus(null);
    try {
      const {img, dataUrl} = await loadImage(file);
      setSource({name: file.name.replace(/\.[^.]+$/, ''), img, url: dataUrl});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load image.');
    }
  };

  const handleConvert = async () => {
    if (!source) return;
    setError(null);
    setStatus(null);
    const base = sanitizeFilename(`${source.name}-converted`);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = source.img.naturalWidth;
      canvas.height = source.img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable.');
      if (target === 'jpeg' || target === 'pdf') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(source.img, 0, 0);

      if (target === 'svg') {
        const pngData = canvas.toDataURL('image/png');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}"><image href="${pngData}" width="${canvas.width}" height="${canvas.height}" /></svg>`;
        triggerBlobDownload(new Blob([svg], {type: 'image/svg+xml'}), `${base}.svg`);
      } else if (target === 'pdf') {
        const pngData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({orientation: 'portrait', unit: 'mm', format: 'a4'});
        const maxW = 160;
        const ratio = canvas.height / canvas.width;
        const drawW = ratio > 1.2 ? 180 / ratio : maxW;
        const drawH = drawW * ratio;
        pdf.addImage(pngData, 'PNG', (210 - drawW) / 2, (297 - drawH) / 2, drawW, drawH);
        pdf.save(`${base}.pdf`);
      } else {
        const mime = target === 'jpeg' ? 'image/jpeg' : target === 'webp' ? 'image/webp' : 'image/png';
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.95));
        if (!blob) throw new Error('Browser could not encode the selected format.');
        triggerBlobDownload(blob, `${base}.${target === 'jpeg' ? 'jpg' : target}`);
      }
      setStatus(`Converted and downloaded as ${target === 'jpeg' ? 'JPG' : target.toUpperCase()}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">QR Image Converter</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Upload any QR code or image file and export it in PNG, JPG, WebP, SVG wrapper, or PDF format locally.
          </p>
          <input id="conv-upload" type="file" accept="image/*" onChange={onFile} className="sr-only" />
          <label
            htmlFor="conv-upload"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <ImageUp className="h-4 w-4" aria-hidden="true" />
            <span>{source ? 'Choose Another Image' : 'Upload QR Image'}</span>
          </label>

          {source && (
            <div className="space-y-4 pt-2">
              <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {source.name} · {source.img.naturalWidth} × {source.img.naturalHeight} px
              </p>
              <div>
                <label htmlFor="conv-format" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Format
                </label>
                <select
                  id="conv-format"
                  value={target}
                  onChange={(e) => setTarget(e.target.value as typeof target)}
                  className="w-full max-w-xs rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="png">PNG</option>
                  <option value="jpeg">JPG / JPEG</option>
                  <option value="webp">WebP</option>
                  <option value="svg">SVG</option>
                  <option value="pdf">PDF (A4 centered)</option>
                </select>
              </div>
              <button
                type="button"
                onClick={handleConvert}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Convert &amp; Download
              </button>
            </div>
          )}

          {error && <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
          {status && <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{status}</p>}
        </div>

        <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-950">
          {source ? (
            <img src={source.url} alt="Uploaded QR preview" className="max-h-64 rounded-lg object-contain" />
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Uploaded image preview appears here.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function ResizerTool() {
  const [source, setSource] = useState<{name: string; img: HTMLImageElement; url: string} | null>(null);
  const [width, setWidth] = useState(512);
  const [height, setHeight] = useState(512);
  const [lockRatio, setLockRatio] = useState(true);
  const [crispEdges, setCrispEdges] = useState(true);
  const [format, setFormat] = useState<'png' | 'jpeg' | 'webp'>('png');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setStatus(null);
    try {
      const {img, dataUrl} = await loadImage(file);
      setSource({name: file.name.replace(/\.[^.]+$/, ''), img, url: dataUrl});
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load image.');
    }
  };

  const handleWidth = (val: number) => {
    const clamped = Math.max(32, Math.min(4096, val || 32));
    setWidth(clamped);
    if (lockRatio && source) {
      setHeight(Math.max(32, Math.round((clamped * source.img.naturalHeight) / source.img.naturalWidth)));
    }
  };

  const handleHeight = (val: number) => {
    const clamped = Math.max(32, Math.min(4096, val || 32));
    setHeight(clamped);
    if (lockRatio && source) {
      setWidth(Math.max(32, Math.round((clamped * source.img.naturalWidth) / source.img.naturalHeight)));
    }
  };

  const handleDownload = async () => {
    if (!source) return;
    setError(null);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = !crispEdges;
    if (format === 'jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(source.img, 0, 0, width, height);
    const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.96));
    if (!blob) {
      setError('Could not generate resized image.');
      return;
    }
    triggerBlobDownload(blob, `${sanitizeFilename(source.name)}-${width}x${height}.${format === 'jpeg' ? 'jpg' : format}`);
    setStatus(`Downloaded resized ${width} × ${height} px ${format === 'jpeg' ? 'JPG' : format.toUpperCase()}.`);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">QR Image Resizer</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Scale QR images to exact pixel dimensions with optional nearest-neighbor sharp edges to keep modules crisp.
          </p>
          <input id="resize-upload" type="file" accept="image/*" onChange={onFile} className="sr-only" />
          <label
            htmlFor="resize-upload"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <ImageUp className="h-4 w-4" aria-hidden="true" />
            <span>{source ? 'Choose Another Image' : 'Upload QR Image'}</span>
          </label>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label htmlFor="res-w" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Width (px)</label>
              <input id="res-w" type="number" min={32} max={4096} value={width} onChange={(e) => handleWidth(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            </div>
            <div>
              <label htmlFor="res-h" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Height (px)</label>
              <input id="res-h" type="number" min={32} max={4096} value={height} onChange={(e) => handleHeight(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[256, 512, 1024, 2048].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleWidth(preset)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 tabular-nums hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {preset}px
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-700 dark:text-slate-300">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio(e.target.checked)} className="h-4 w-4 rounded text-indigo-600" />
              Lock aspect ratio
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={crispEdges} onChange={(e) => setCrispEdges(e.target.checked)} className="h-4 w-4 rounded text-indigo-600" />
              Sharp QR edges
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Output format"
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="png">PNG</option>
              <option value="jpeg">JPG</option>
              <option value="webp">WebP</option>
            </select>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!source}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Resized
            </button>
          </div>

          {error && <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
          {status && <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{status}</p>}
        </div>

        <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-950">
          {source ? (
            <img src={source.url} alt="QR code to resize" className="max-h-64 rounded-lg object-contain" />
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Upload a QR image to resize.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function PrintSheetTool() {
  const [content, setContent] = useState('https://qrnova.app');
  const [label, setLabel] = useState('Scan to visit');
  const [paper, setPaper] = useState<'a4' | 'letter'>('a4');
  const [cols, setCols] = useState(3);
  const [rowsCount, setRowsCount] = useState(4);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (uploadedUrl) {
      setQrPreviewUrl(uploadedUrl);
      return;
    }
    let cancelled = false;
    const text = content.trim() || 'https://qrnova.app';
    renderQRToBlob(text, {...DEFAULT_QR_STYLE, dotType: 'square', margin: 12}, 'png', 512)
      .then((b) => blobToDataUrl(b))
      .then((url) => {
        if (!cancelled) setQrPreviewUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [content, uploadedUrl]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const {dataUrl} = await loadImage(file);
    setUploadedUrl(dataUrl);
  };

  const handleExportPdf = async () => {
    if (!qrPreviewUrl) return;
    setBusy(true);
    try {
      const pdf = new jsPDF({orientation: 'portrait', unit: 'mm', format: paper});
      const pageW = paper === 'a4' ? 210 : 215.9;
      const pageH = paper === 'a4' ? 297 : 279.4;
      const margin = 12;
      const cellW = (pageW - margin * 2) / cols;
      const cellH = (pageH - margin * 2) / rowsCount;
      const qrSize = Math.min(cellW - 8, cellH - (label.trim() ? 14 : 8));

      for (let r = 0; r < rowsCount; r++) {
        for (let c = 0; c < cols; c++) {
          const x = margin + c * cellW + (cellW - qrSize) / 2;
          const y = margin + r * cellH + (cellH - qrSize - (label.trim() ? 6 : 0)) / 2;
          pdf.addImage(qrPreviewUrl, 'PNG', x, y, qrSize, qrSize);
          if (label.trim()) {
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.5);
            pdf.setTextColor(30, 41, 59);
            pdf.text(label.trim(), margin + c * cellW + cellW / 2, y + qrSize + 4.5, {
              align: 'center',
              maxWidth: cellW - 4,
            });
          }
        }
      }
      pdf.save(`qrnova-print-sheet-${paper}-${cols}x${rowsCount}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  const totalCells = cols * rowsCount;

  return (
    <div className="space-y-6">
      <div className="no-print rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label htmlFor="ps-content" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              QR Text or URL
            </label>
            <input
              id="ps-content"
              type="text"
              value={content}
              disabled={Boolean(uploadedUrl)}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="ps-label" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Caption Under Each QR
            </label>
            <input
              id="ps-label"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Scan for menu"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="ps-paper" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Paper Size
            </label>
            <select
              id="ps-paper"
              value={paper}
              onChange={(e) => setPaper(e.target.value as 'a4' | 'letter')}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="a4">A4</option>
              <option value="letter">US Letter</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="ps-cols" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Cols</label>
              <select id="ps-cols" value={cols} onChange={(e) => setCols(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="ps-rows" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Rows</label>
              <select id="ps-rows" value={rowsCount} onChange={(e) => setRowsCount(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <input id="ps-upload" type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
            <label htmlFor="ps-upload" className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300">
              {uploadedUrl ? 'Change Custom QR Image' : 'Or Upload Existing QR Image'}
            </label>
            {uploadedUrl && (
              <button type="button" onClick={() => setUploadedUrl(null)} className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400">
                Use text input
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Sheet
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={busy || !qrPreviewUrl}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {busy ? 'Building PDF...' : 'Download PDF Sheet'}
            </button>
          </div>
        </div>
      </div>

      {/* Live Printable Sheet Preview */}
      <div className="print-sheet mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div
          className="grid gap-4"
          style={{gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`}}
        >
          {Array.from({length: totalCells}).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-2.5 text-center"
            >
              {qrPreviewUrl && (
                <img src={qrPreviewUrl} alt={`Printable QR code ${idx + 1}`} className="aspect-square w-full max-w-[140px] object-contain" />
              )}
              {label.trim() && (
                <span className="mt-1.5 text-[11px] font-medium text-slate-700">{label}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ImageReaderTool() {
  const [result, setResult] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      const {dataUrl} = await loadImage(file);
      setPreviewUrl(dataUrl);
      const decoded = await decodeQRFromImageFile(file);
      setResult(decoded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decode QR code.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">QR Code Reader from Image</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Drop or choose any PNG, JPG, or WebP screenshot to extract its encoded text or URL locally without using a camera.
          </p>
          <input id="reader-upload" type="file" accept="image/*" onChange={onFile} className="sr-only" />
          <label
            htmlFor="reader-upload"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95"
          >
            <ImageUp className="h-4 w-4" aria-hidden="true" />
            <span>{busy ? 'Decoding...' : 'Select QR Image'}</span>
          </label>

          {error && <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}

          {result && (
            <div className="space-y-3 pt-2">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">QR code decoded successfully</p>
              <div className="break-all rounded-lg bg-slate-50 p-3.5 font-mono text-xs text-slate-800 dark:bg-slate-950 dark:text-slate-200">
                {result}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Decoded Text'}
              </button>
            </div>
          )}
        </div>

        <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-950">
          {previewUrl ? (
            <img src={previewUrl} alt="QR image inspected" className="max-h-64 rounded-lg object-contain" />
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Uploaded QR image appears here.</p>
          )}
        </div>
      </div>
    </div>
  );
}
