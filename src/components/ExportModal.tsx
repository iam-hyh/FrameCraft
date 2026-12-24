import React, { useState } from 'react';
import { Check, Copy, Download, Loader2, X } from 'lucide-react';
import type { ExportFormat, ExportSettings, MockupState } from '../types/mockup';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  state: MockupState;
  onExport: (settings: ExportSettings) => Promise<void>;
  onCopy: (transparent: boolean) => Promise<void>;
  isDark: boolean;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  state,
  onExport,
  onCopy,
  isDark,
}) => {
  const [format, setFormat] = useState<ExportFormat>('png');
  const [scale, setScale] = useState<1 | 2 | 3>(2);
  const [quality, setQuality] = useState(0.92);
  const [filename, setFilename] = useState('framecraft-shot');
  const [transparent, setTransparent] = useState(
    state.backgroundType === 'transparent'
  );
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const outW = Math.round(state.canvasWidth * scale);
  const outH = Math.round(state.canvasHeight * scale);
  const supportsAlpha = format !== 'jpeg';

  const handleDownload = async () => {
    setBusy(true);
    try {
      await onExport({
        format,
        scale,
        quality,
        filename: filename.trim() || 'framecraft-shot',
        transparent: supportsAlpha && transparent,
      });
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    setBusy(true);
    try {
      await onCopy(supportsAlpha && transparent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
          isDark
            ? 'border-white/10 bg-[#141418] text-zinc-100'
            : 'border-zinc-200 bg-white text-zinc-900'
        }`}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight">
              Export Mockup
            </h2>
            <p className="mt-0.5 font-mono text-xs text-zinc-500">
              {outW} × {outH} px · {format.toUpperCase()}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close export dialog"
            className={`rounded-lg p-1.5 transition-colors ${
              isDark ? 'hover:bg-white/10' : 'hover:bg-zinc-100'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* Format */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-500">Format</label>
            <div className="grid grid-cols-3 gap-2">
              {(['png', 'jpeg', 'webp'] as ExportFormat[]).map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    setFormat(f);
                    if (f === 'jpeg') setTransparent(false);
                  }}
                  className={`rounded-lg border py-2 text-xs font-semibold uppercase transition-colors ${
                    format === f
                      ? isDark
                        ? 'border-white bg-white text-zinc-950'
                        : 'border-zinc-900 bg-zinc-900 text-white'
                      : isDark
                      ? 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Scale */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-500">
              Resolution Scale
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setScale(s)}
                  className={`rounded-lg border py-2 text-center transition-colors ${
                    scale === s
                      ? isDark
                        ? 'border-white bg-white text-zinc-950'
                        : 'border-zinc-900 bg-zinc-900 text-white'
                      : isDark
                      ? 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  <div className="font-mono text-xs font-bold">{s}×</div>
                  <div className="text-[10px] opacity-70">
                    {s === 1 ? 'Standard' : s === 2 ? 'Retina' : 'Ultra'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Quality for lossy formats */}
          {format !== 'png' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-500">Quality</span>
                <span className="font-mono text-zinc-400">
                  {Math.round(quality * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.02}
                value={quality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                className="studio-slider"
              />
            </div>
          )}

          {/* Transparent cutout toggle */}
          {supportsAlpha && (
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold">Transparent background</div>
                <div className="text-[11px] text-zinc-500">
                  Export only the framed mockup cutout
                </div>
              </div>
              <button
                onClick={() => setTransparent((t) => !t)}
                className={`h-5 w-9 rounded-full transition-colors ${
                  transparent
                    ? 'bg-indigo-500'
                    : isDark
                    ? 'bg-white/15'
                    : 'bg-zinc-300'
                }`}
                aria-label="Toggle transparent export"
              >
                <span
                  className={`block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                    transparent ? 'translate-x-[19px]' : 'translate-x-[3px]'
                  }`}
                />
              </button>
            </div>
          )}

          {/* Filename */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-500">
              File name
            </label>
            <div className="flex items-center">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className={`flex-1 rounded-l-lg border border-r-0 px-3 py-2 font-mono text-xs outline-none focus:border-indigo-400 ${
                  isDark
                    ? 'border-white/10 bg-white/[0.04] text-zinc-100'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-900'
                }`}
              />
              <span
                className={`rounded-r-lg border px-2.5 py-2 font-mono text-xs text-zinc-500 ${
                  isDark
                    ? 'border-white/10 bg-white/[0.02]'
                    : 'border-zinc-200 bg-zinc-100'
                }`}
              >
                .{format}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              onClick={handleCopy}
              disabled={busy}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
                isDark
                  ? 'border-white/15 bg-white/[0.04] hover:bg-white/[0.1]'
                  : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100'
              }`}
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>{copied ? 'Copied' : 'Copy PNG'}</span>
            </button>
            <button
              onClick={handleDownload}
              disabled={busy}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
                isDark
                  ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                  : 'bg-zinc-900 text-white hover:bg-zinc-800'
              }`}
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
