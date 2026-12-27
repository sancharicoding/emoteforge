import React, { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Download, Loader2 } from 'lucide-react'
import {
  EXPORT_PRESETS,
  formatBytes,
  renderExportFromDataUrl,
  sanitizeDiscordName,
  triggerDownload,
  type RenderedExport,
} from '../../services/export'
import type { CanvasBgMode, ExportFormat, ExportSettings } from '../../types/editor'
import { Modal } from '../Modal'

interface ExportModalProps {
  open: boolean
  onClose: () => void
  sourceDataUrl: string | null
  projectName: string
  canvasBgMode: CanvasBgMode
  canvasBgColor: string
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  sourceDataUrl,
  projectName,
  canvasBgMode,
  canvasBgColor,
}) => {
  const [settings, setSettings] = useState<ExportSettings>({
    presetId: 'discord-emoji',
    width: 128,
    height: 128,
    maxBytes: 256 * 1024,
    format: 'png',
    fileName: projectName || 'custom_emote',
    quality: 0.92,
    autoOptimizePng: true,
    includeBackground: canvasBgMode === 'solid',
    backgroundColor: canvasBgColor,
  })
  const [rendered, setRendered] = useState<RenderedExport | null>(null)
  const [isRendering, setIsRendering] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setSettings((prev) => ({
        ...prev,
        fileName: sanitizeDiscordName(projectName || prev.fileName),
        includeBackground: canvasBgMode === 'solid',
        backgroundColor: canvasBgColor,
      }))
    }
  }, [open, projectName, canvasBgMode, canvasBgColor])

  useEffect(() => {
    if (!open || !sourceDataUrl) return
    let active = true
    let previousUrl: string | null = null

    const run = async () => {
      setIsRendering(true)
      setError(null)
      try {
        const res = await renderExportFromDataUrl(sourceDataUrl, settings)
        if (!active) {
          URL.revokeObjectURL(res.dataUrl)
          return
        }
        previousUrl = res.dataUrl
        setRendered((old) => {
          if (old?.dataUrl) URL.revokeObjectURL(old.dataUrl)
          return res
        })
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Export preview failed.')
      } finally {
        if (active) setIsRendering(false)
      }
    }

    const timer = window.setTimeout(() => void run(), 120)
    return () => {
      active = false
      window.clearTimeout(timer)
      if (previousUrl) URL.revokeObjectURL(previousUrl)
    }
  }, [open, sourceDataUrl, settings])

  const selectPreset = (presetId: string) => {
    const preset = EXPORT_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    setSettings((s) => ({
      ...s,
      presetId: preset.id,
      width: preset.width,
      height: preset.height,
      maxBytes: preset.maxBytes,
    }))
  }

  const activePreset = EXPORT_PRESETS.find((p) => p.id === settings.presetId)

  const handleDownload = () => {
    if (!rendered) return
    triggerDownload(rendered.blob, rendered.fileName)
  }

  return (
    <Modal
      open={open}
      title="Export Discord-Ready Emoji"
      subtitle="Downloads local image files — upload them in Discord Server Settings → Emoji or Stickers"
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="grid gap-5 md:grid-cols-[1fr_240px]">
        {/* Settings column */}
        <div className="flex flex-col gap-4">
          {/* Preset Picker */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Target Preset
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {EXPORT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset.id)}
                  className={`rounded-lg border px-2.5 py-2 text-left transition ${
                    settings.presetId === preset.id
                      ? 'border-accent bg-accent-muted text-text-primary'
                      : 'border-border-subtle bg-bg-elevated text-text-secondary hover:border-border-strong'
                  }`}
                >
                  <div className="text-xs font-semibold">{preset.label}</div>
                  <div className="text-[10px] text-text-muted">
                    {preset.width}×{preset.height} · max {formatBytes(preset.maxBytes)}
                  </div>
                </button>
              ))}
            </div>
            {activePreset && (
              <p className="mt-1.5 text-[10px] text-text-muted">{activePreset.note}</p>
            )}
          </div>

          {/* Custom dimensions & max size */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                Square Size (px)
              </label>
              <input
                type="number"
                min={32}
                max={1024}
                step={16}
                value={settings.width}
                onChange={(e) => {
                  const val = Math.max(32, Math.min(1024, Number(e.target.value) || 128))
                  setSettings((s) => ({ ...s, presetId: 'custom', width: val, height: val }))
                }}
                className="w-full rounded-md border border-border-strong bg-bg-base px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                Max Limit (KB)
              </label>
              <input
                type="number"
                min={16}
                max={8192}
                value={Math.round(settings.maxBytes / 1024)}
                onChange={(e) => {
                  const kb = Math.max(16, Math.min(8192, Number(e.target.value) || 256))
                  setSettings((s) => ({ ...s, maxBytes: kb * 1024 }))
                }}
                className="w-full rounded-md border border-border-strong bg-bg-base px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* Filename & Format */}
          <div className="grid grid-cols-[1fr_110px] gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                Emoji Filename (shortcode)
              </label>
              <input
                type="text"
                value={settings.fileName}
                onChange={(e) => setSettings((s) => ({ ...s, fileName: e.target.value }))}
                placeholder="my_emote"
                className="w-full rounded-md border border-border-strong bg-bg-base px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
              />
              <span className="mt-0.5 block text-[10px] text-text-muted">
                Saved as: <code>{sanitizeDiscordName(settings.fileName)}.{settings.format === 'jpeg' ? 'jpg' : settings.format}</code>
              </span>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-text-secondary">Format</label>
              <select
                value={settings.format}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, format: e.target.value as ExportFormat }))
                }
                className="w-full rounded-md border border-border-strong bg-bg-base px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
              >
                <option value="png">PNG</option>
                <option value="webp">WebP</option>
                <option value="jpeg">JPEG</option>
              </select>
            </div>
          </div>

          {/* Options */}
          <div className="flex flex-col gap-2">
            {settings.format === 'png' && (
              <label className="flex cursor-pointer items-center justify-between rounded-lg bg-bg-elevated px-3 py-2 text-xs text-text-primary">
                <div>
                  <div className="font-medium">Auto-compress PNG if over limit</div>
                  <div className="text-[10px] text-text-muted">
                    Uses local UPNG palette quantization to stay under max KB
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoOptimizePng}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, autoOptimizePng: e.target.checked }))
                  }
                  className="h-3.5 w-3.5 accent-accent"
                />
              </label>
            )}

            <p className="rounded-lg bg-bg-base px-3 py-2 text-[10px] text-text-muted">
              Note: Static PNG/WebP/JPEG exports only. Animated GIF export is not yet bundled; imported GIFs export as a static frame.
            </p>
          </div>
        </div>

        {/* Live Output Validation Preview */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-bg-base p-3.5">
          <div className="flex flex-col items-center gap-2">
            <div className="checkerboard flex aspect-square w-full max-w-[190px] items-center justify-center overflow-hidden rounded-lg border border-border-subtle p-2">
              {isRendering ? (
                <Loader2 className="h-6 w-6 animate-spin text-accent" />
              ) : rendered ? (
                <img
                  src={rendered.dataUrl}
                  alt="Export preview"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="text-xs text-text-muted">No preview</span>
              )}
            </div>

            {rendered && (
              <div className="w-full space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-text-muted">Dimensions</span>
                  <span className="font-mono text-text-primary">
                    {rendered.width} × {rendered.height} px
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">File Size</span>
                  <span
                    className={`font-mono font-semibold ${
                      rendered.withinLimit ? 'text-success' : 'text-warning'
                    }`}
                  >
                    {formatBytes(rendered.sizeBytes)}
                  </span>
                </div>
                {rendered.optimizedColors && (
                  <div className="flex justify-between">
                    <span className="text-text-muted">Quantized</span>
                    <span className="font-mono text-accent">{rendered.optimizedColors} colors</span>
                  </div>
                )}

                <div
                  className={`flex items-start gap-1.5 rounded-md px-2 py-1.5 text-[10px] ${
                    rendered.withinLimit
                      ? 'bg-success/15 text-emerald-200'
                      : 'bg-warning/15 text-amber-200'
                  }`}
                >
                  {rendered.withinLimit ? (
                    <>
                      <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-success" />
                      <span>Ready for Discord upload!</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-warning" />
                      <span>Exceeds configured size limit.</span>
                    </>
                  )}
                </div>

                {rendered.warnings.map((w, i) => (
                  <div key={i} className="text-[10px] text-amber-300">
                    • {w}
                  </div>
                ))}
              </div>
            )}

            {error && <div className="text-[11px] text-danger">{error}</div>}
          </div>

          <button
            id="btn-download-export"
            type="button"
            disabled={!rendered || isRendering}
            onClick={handleDownload}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-accent-hover disabled:opacity-45"
          >
            <Download className="h-4 w-4" />
            Download Emoji
          </button>
        </div>
      </div>
    </Modal>
  )
}
