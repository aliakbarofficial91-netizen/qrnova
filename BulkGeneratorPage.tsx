import {useMemo, useState} from 'react';
import Papa from 'papaparse';
import JSZip from 'jszip';
import {
  AlertTriangle,
  Archive,
  Download,
  FileSpreadsheet,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  blobToDataUrl,
  DEFAULT_QR_STYLE,
  renderQRToBlob,
  sanitizeFilename,
  triggerBlobDownload,
  type ExportFormat,
} from '../utils/qrExport';
import {useSEO} from '../hooks/useSEO';

interface GeneratedItem {
  rowIndex: number;
  filename: string;
  data: string;
  previewUrl: string;
  blob: Blob;
  format: Exclude<ExportFormat, 'pdf'>;
}

const SAMPLE_CSV = `name,qr_data
qrnova-home,https://qrnova.app
qrnova-scanner,https://qrnova.app/scanner
qrnova-tools,https://qrnova.app/tools
guest-wifi,WIFI:T:WPA;S:StudioGuest;P:Welcome2026;H:false;;
`;

export function BulkGeneratorPage() {
  useSEO({
    title: 'Bulk QR Code Generator from CSV | QRNOVA',
    description:
      'Upload a CSV file, preview and validate rows, generate dozens of QR codes inside your browser, and download them individually or as a ZIP archive.',
    path: '/bulk',
  });

  const [rows, setRows] = useState<Array<Record<string, string>>>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [dataCol, setDataCol] = useState('');
  const [nameCol, setNameCol] = useState('');
  const [fileName, setFileName] = useState('');
  const [format, setFormat] = useState<Exclude<ExportFormat, 'pdf'>>('png');
  const [size, setSize] = useState(512);
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');

  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState({done: 0, total: 0});
  const [results, setResults] = useState<GeneratedItem[]>([]);
  const [zipBusy, setZipBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const rowStatuses = useMemo(() => {
    return rows.map((row, index) => {
      const value = (row[dataCol] ?? '').trim();
      const rawName = (nameCol ? row[nameCol] : '')?.trim() || `qr-${index + 1}`;
      if (!value) {
        return {index, value: '', filename: sanitizeFilename(rawName), valid: false, reason: 'Empty value'};
      }
      if (value.length > 2000) {
        return {index, value, filename: sanitizeFilename(rawName), valid: false, reason: 'Exceeds 2,000 chars'};
      }
      return {index, value, filename: sanitizeFilename(rawName), valid: true, reason: ''};
    });
  }, [rows, dataCol, nameCol]);

  const validCount = rowStatuses.filter((r) => r.valid).length;
  const invalidCount = rowStatuses.length - validCount;

  const parseCsvText = (text: string, label: string) => {
    setError(null);
    setStatusMessage(null);
    setResults([]);
    Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
      complete: (parsed) => {
        if (!parsed.data || parsed.data.length === 0) {
          setError('No rows were found in the CSV file. Include a header row and at least one data row.');
          return;
        }
        const cols = parsed.meta.fields?.filter(Boolean) || Object.keys(parsed.data[0]);
        if (cols.length === 0) {
          setError('Could not detect CSV columns.');
          return;
        }
        setRows(parsed.data);
        setColumns(cols);
        const preferredData = cols.find((c) => /url|link|data|qr|content|text/i.test(c)) || cols[0];
        const preferredName = cols.find((c) => /name|label|title|id|file/i.test(c) && c !== preferredData) || '';
        setDataCol(preferredData);
        setNameCol(preferredName);
        setFileName(label);
      },
      error: (err: Error) => {
        setError(`CSV parse error: ${err.message}`);
      },
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      setError('Upload a valid .csv spreadsheet file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => parseCsvText(String(reader.result || ''), file.name);
    reader.onerror = () => setError('Could not read the selected CSV file.');
    reader.readAsText(file);
  };

  const handleLoadSample = () => {
    parseCsvText(SAMPLE_CSV, 'sample-qrnova.csv');
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], {type: 'text/csv;charset=utf-8'});
    triggerBlobDownload(blob, 'qrnova-sample.csv');
  };

  const handleGenerateAll = async () => {
    const validRows = rowStatuses.filter((r) => r.valid);
    if (validRows.length === 0) {
      setError('No valid rows are available to generate.');
      return;
    }

    setGenerating(true);
    setError(null);
    setStatusMessage(null);
    setResults([]);
    setProgress({done: 0, total: validRows.length});

    const usedNames = new Map<string, number>();
    const generated: GeneratedItem[] = [];
    const style = {...DEFAULT_QR_STYLE, fgColor, bgColor, dotType: 'rounded' as const};

    try {
      for (let i = 0; i < validRows.length; i++) {
        const entry = validRows[i];
        const count = usedNames.get(entry.filename) ?? 0;
        usedNames.set(entry.filename, count + 1);
        const finalName = count === 0 ? entry.filename : `${entry.filename}-${count + 1}`;

        const blob = await renderQRToBlob(entry.value, style, format, size);
        const previewUrl =
          format === 'svg'
            ? await blobToDataUrl(blob)
            : await blobToDataUrl(blob);

        generated.push({
          rowIndex: entry.index,
          filename: finalName,
          data: entry.value,
          previewUrl,
          blob,
          format,
        });
        setProgress({done: i + 1, total: validRows.length});
      }

      setResults(generated);
      setStatusMessage(
        `Generated ${generated.length} QR code${generated.length === 1 ? '' : 's'}${
          invalidCount > 0 ? ` (${invalidCount} invalid or empty row${invalidCount === 1 ? '' : 's'} skipped).` : '.'
        }`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk generation stopped due to an error.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadZip = async () => {
    if (results.length === 0) return;
    setZipBusy(true);
    try {
      const zip = new JSZip();
      for (const item of results) {
        const ext = item.format === 'jpeg' ? 'jpg' : item.format;
        zip.file(`${item.filename}.${ext}`, item.blob);
      }
      const zipBlob = await zip.generateAsync({type: 'blob'});
      triggerBlobDownload(zipBlob, 'qrnova-bulk-codes.zip');
    } catch {
      setError('Failed to create ZIP archive.');
    } finally {
      setZipBusy(false);
    }
  };

  const handleReset = () => {
    setRows([]);
    setColumns([]);
    setDataCol('');
    setNameCol('');
    setFileName('');
    setResults([]);
    setProgress({done: 0, total: 0});
    setError(null);
    setStatusMessage(null);
  };

  const pct = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div className="animate-panel mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Bulk QR Generator
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Import a CSV spreadsheet, select your QR data column, generate batches privately in your browser, and download everything in a ZIP file.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Load Sample Data
          </button>
          <button
            type="button"
            onClick={handleDownloadSample}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Download Sample CSV
          </button>
        </div>
      </div>

      {/* Upload & Config Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-slate-900">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-950">
            <FileSpreadsheet className="h-10 w-10 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Upload a CSV file</h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
              Your CSV should include a header row (for example: <code className="font-mono text-xs">name,qr_data</code>). Nothing is uploaded off your device.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <input
                id="csv-file-input"
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="sr-only"
              />
              <label
                htmlFor="csv-file-input"
                className="cursor-pointer rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95"
              >
                Choose CSV File
              </label>
              <button
                type="button"
                onClick={handleLoadSample}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Try Sample CSV
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{fileName}</p>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {rows.length} rows · {validCount} valid · {invalidCount} invalid or empty
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Upload Different CSV
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
              <div className="lg:col-span-2">
                <label htmlFor="bulk-data-col" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  QR Data Column
                </label>
                <select
                  id="bulk-data-col"
                  value={dataCol}
                  onChange={(e) => setDataCol(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {columns.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="lg:col-span-2">
                <label htmlFor="bulk-name-col" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Filename Column (optional)
                </label>
                <select
                  id="bulk-name-col"
                  value={nameCol}
                  onChange={(e) => setNameCol(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="">Auto-number (qr-1, qr-2...)</option>
                  {columns.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="bulk-format" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Format
                </label>
                <select
                  id="bulk-format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as Exclude<ExportFormat, 'pdf'>)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="png">PNG</option>
                  <option value="jpeg">JPG</option>
                  <option value="svg">SVG</option>
                  <option value="webp">WebP</option>
                </select>
              </div>
              <div>
                <label htmlFor="bulk-size" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Size
                </label>
                <select
                  id="bulk-size"
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value={256}>256 px</option>
                  <option value={512}>512 px</option>
                  <option value={1024}>1024 px</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Foreground</span>
                  <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="h-8 w-10 rounded border border-slate-200 p-0.5 dark:border-slate-700" />
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Background</span>
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 w-10 rounded border border-slate-200 p-0.5 dark:border-slate-700" />
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleGenerateAll}
                  disabled={generating || validCount === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{generating ? `Generating ${progress.done}/${progress.total}` : `Generate ${validCount} QR Codes`}</span>
                </button>
                {results.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    disabled={zipBusy}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                  >
                    <Archive className="h-4 w-4" aria-hidden="true" />
                    <span>{zipBusy ? 'Zipping...' : 'Download All (ZIP)'}</span>
                  </button>
                )}
              </div>
            </div>

            {(generating || progress.total > 0) && (
              <div>
                <div className="mb-1.5 flex justify-between text-xs text-slate-600 tabular-nums dark:text-slate-400">
                  <span>{generating ? 'Generating batch...' : 'Completed'}</span>
                  <span>{progress.done} / {progress.total} ({pct}%)</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 transition-transform duration-150 origin-left"
                    style={{transform: `scaleX(${pct / 100})`}}
                  />
                </div>
              </div>
            )}

            {/* Preview Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Filename</th>
                    <th className="px-4 py-3 font-semibold">QR Data</th>
                    <th className="px-4 py-3 font-semibold">Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {rowStatuses.slice(0, 50).map((row) => (
                    <tr key={row.index} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 text-slate-500 tabular-nums">{row.index + 1}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-800 dark:text-slate-200">{row.filename}</td>
                      <td className="max-w-xs truncate px-4 py-2.5 font-mono text-slate-600 dark:text-slate-400">
                        {row.value || '—'}
                      </td>
                      <td className="px-4 py-2.5">
                        {row.valid ? (
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">Ready</span>
                        ) : (
                          <span className="font-semibold text-amber-700 dark:text-amber-400">
                            Skipped · {row.reason}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rowStatuses.length > 50 && (
                <p className="border-t border-slate-200 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Showing first 50 of {rowStatuses.length} rows in preview. All valid rows are included when generating.
                </p>
              )}
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        {statusMessage && (
          <p role="status" className="mt-4 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {statusMessage}
          </p>
        )}
      </div>

      {/* Generated Grid */}
      {results.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-5 text-xl font-bold text-slate-900 dark:text-white">
            Generated QR Codes ({results.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {results.map((item) => {
              const ext = item.format === 'jpeg' ? 'jpg' : item.format;
              return (
                <div
                  key={`${item.rowIndex}-${item.filename}`}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="mb-3 flex aspect-square items-center justify-center rounded-lg bg-slate-50 p-3 dark:bg-white">
                    <img
                      src={item.previewUrl}
                      alt={`QR code for ${item.filename}`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {item.filename}.{ext}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {item.data}
                  </p>
                  <button
                    type="button"
                    onClick={() => triggerBlobDownload(item.blob, `${item.filename}.${ext}`)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
