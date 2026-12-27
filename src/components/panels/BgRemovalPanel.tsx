import React, { useState } from 'react'
import { Eraser, Info, Loader2, Pipette, Wand2 } from 'lucide-react'

interface BgRemovalPanelProps {
  hasSelectedImage: boolean
  isProcessing: boolean
  lastResult: string | null
  onAutoSampleColor: () => Promise<string | null>
  onApplyRemoval: (options: {
    targetHex: string
    tolerance: number
    feather: number
    contiguous: boolean
    autoDetectEdge: boolean
  }) => void
}

export const BgRemovalPanel: React.FC<BgRemovalPanelProps> = ({
  hasSelectedImage,
  isProcessing,
  lastResult,
  onAutoSampleColor,
  onApplyRemoval,
}) => {
  const [targetHex, setTargetHex] = useState('#ffffff')
  const [tolerance, setTolerance] = useState(42)
  const [feather, setFeather] = useState(14)
  const [contiguous, setContiguous] = useState(true)
  const [autoDetectEdge, setAutoDetectEdge] = useState(true)

  const handleSample = async () => {
    const hex = await onAutoSampleColor()
    if (hex) {
      setTargetHex(hex)
      setAutoDetectEdge(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Background Removal
        </h3>
        <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
          100% local browser processing. Use flood-fill cutout for solid or simple backgrounds — zero uploads or API keys required.
        </p>
      </div>

      {!hasSelectedImage ? (
        <div className="rounded-lg border border-dashed border-border-strong bg-bg-elevated/40 px-3 py-5 text-center text-[11px] text-text-muted">
          Select an uploaded image layer on the canvas to remove its background.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <label className="flex cursor-pointer items-center justify-between rounded-lg bg-bg-elevated px-3 py-2 text-xs text-text-primary">
            <span>Auto-detect edge color</span>
            <input
              type="checkbox"
              checked={autoDetectEdge}
              onChange={(e) => setAutoDetectEdge(e.target.checked)}
              className="h-3.5 w-3.5 accent-accent"
            />
          </label>

          {!autoDetectEdge && (
            <div className="flex items-center gap-2 rounded-lg bg-bg-elevated px-3 py-2">
              <input
                type="color"
                value={targetHex}
                onChange={(e) => setTargetHex(e.target.value)}
                className="h-7 w-9 cursor-pointer rounded border border-border-strong bg-transparent p-0"
              />
              <span className="flex-1 font-mono text-xs text-text-secondary">{targetHex}</span>
              <button
                type="button"
                onClick={handleSample}
                className="inline-flex items-center gap-1 rounded-md bg-bg-hover px-2 py-1 text-[10px] font-medium text-text-primary hover:bg-accent"
              >
                <Pipette className="h-3 w-3" /> Sample
              </button>
            </div>
          )}

          <div>
            <label className="mb-1 flex items-center justify-between text-[11px] font-medium text-text-secondary">
              <span>Tolerance</span>
              <span className="font-mono text-[10px] text-text-muted">{tolerance}</span>
            </label>
            <input
              type="range"
              min={5}
              max={160}
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center justify-between text-[11px] font-medium text-text-secondary">
              <span>Edge Feathering</span>
              <span className="font-mono text-[10px] text-text-muted">{feather}</span>
            </label>
            <input
              type="range"
              min={0}
              max={50}
              value={feather}
              onChange={(e) => setFeather(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-lg bg-bg-elevated px-3 py-2 text-xs text-text-primary">
            <div>
              <div className="font-medium">Contiguous Flood-Fill</div>
              <div className="text-[10px] text-text-muted">Only remove connected edge regions</div>
            </div>
            <input
              type="checkbox"
              checked={contiguous}
              onChange={(e) => setContiguous(e.target.checked)}
              className="h-3.5 w-3.5 accent-accent"
            />
          </label>

          <button
            type="button"
            disabled={isProcessing}
            onClick={() =>
              onApplyRemoval({
                targetHex,
                tolerance,
                feather,
                contiguous,
                autoDetectEdge,
              })
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-accent-hover disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Removing background...
              </>
            ) : (
              <>
                <Eraser className="h-3.5 w-3.5" />
                Remove Background
              </>
            )}
          </button>

          {lastResult && (
            <div className="rounded-lg border border-success/40 bg-success/10 px-3 py-2 text-[11px] text-emerald-200">
              {lastResult} Press <kbd className="font-semibold">Ctrl+Z</kbd> to undo if needed.
            </div>
          )}
        </div>
      )}

      {/* Honest documentation about complex photo neural matting */}
      <div className="mt-1 rounded-lg border border-border-subtle bg-bg-base/70 p-3 text-[11px] leading-relaxed text-text-muted">
        <div className="mb-1 flex items-center gap-1.5 font-semibold text-text-secondary">
          <Info className="h-3.5 w-3.5 text-accent" />
          Complex Photo Cutouts (Optional)
        </div>
        <p>
          For cluttered real-world photos, color-keying won&apos;t isolate hair/subjects like a neural model. To add local AI segmentation later, install <code className="rounded bg-bg-elevated px-1 text-[10px] text-text-primary">@imgly/background-removal</code> or connect a server-side rembg endpoint.
        </p>
        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-text-muted">
          <Wand2 className="h-3 w-3" /> Neural model status: Not bundled (keeps app fast &amp; offline).
        </div>
      </div>
    </div>
  )
}
