import React from 'react'
import { Check, Circle, Crop, RotateCcw, Square, X } from 'lucide-react'

interface CropPanelProps {
  hasSelectedImage: boolean
  isCropping: boolean
  onStartFreeformCrop: () => void
  onApplyCrop: () => void
  onCancelCrop: () => void
  onApplyPresetCrop: (preset: '1:1' | '4:3' | '3:4' | 'circle' | 'rounded') => void
  onResetCrop: () => void
  onFitToCanvas: () => void
}

export const CropPanel: React.FC<CropPanelProps> = ({
  hasSelectedImage,
  isCropping,
  onStartFreeformCrop,
  onApplyCrop,
  onCancelCrop,
  onApplyPresetCrop,
  onResetCrop,
  onFitToCanvas,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Crop &amp; Mask
        </h3>
        <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
          Select an image layer to crop freeform or snap it to Discord-friendly shapes and ratios.
        </p>
      </div>

      {!hasSelectedImage ? (
        <div className="rounded-lg border border-dashed border-border-strong bg-bg-elevated/40 px-3 py-5 text-center text-[11px] text-text-muted">
          Select an uploaded image or sticker on the canvas first to crop it.
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-text-secondary">Freeform Crop</span>
            {!isCropping ? (
              <button
                type="button"
                onClick={onStartFreeformCrop}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover"
              >
                <Crop className="h-3.5 w-3.5" />
                Start Freeform Crop
              </button>
            ) : (
              <div className="flex flex-col gap-2 rounded-lg border border-accent/60 bg-accent-muted p-2.5">
                <p className="text-[11px] text-text-primary">
                  Drag or resize the dashed crop box on the canvas, then apply.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onApplyCrop}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-success px-2.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={onCancelCrop}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-bg-hover px-2.5 py-1.5 text-xs font-medium text-text-primary transition hover:bg-border-strong"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 border-t border-border-subtle pt-3">
            <span className="text-[11px] font-semibold text-text-secondary">Preset Crops &amp; Masks</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onApplyPresetCrop('1:1')}
                className="flex items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-2 text-[11px] font-medium text-text-secondary transition hover:border-border-strong hover:text-text-primary"
              >
                <Square className="h-3 w-3" /> 1:1 Square
              </button>
              <button
                type="button"
                onClick={() => onApplyPresetCrop('circle')}
                className="flex items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-2 text-[11px] font-medium text-text-secondary transition hover:border-border-strong hover:text-text-primary"
              >
                <Circle className="h-3 w-3" /> Circle Cut
              </button>
              <button
                type="button"
                onClick={() => onApplyPresetCrop('4:3')}
                className="rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-2 text-[11px] font-medium text-text-secondary transition hover:border-border-strong hover:text-text-primary"
              >
                4:3 Landscape
              </button>
              <button
                type="button"
                onClick={() => onApplyPresetCrop('3:4')}
                className="rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-2 text-[11px] font-medium text-text-secondary transition hover:border-border-strong hover:text-text-primary"
              >
                3:4 Portrait
              </button>
              <button
                type="button"
                onClick={() => onApplyPresetCrop('rounded')}
                className="col-span-2 rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-2 text-[11px] font-medium text-text-secondary transition hover:border-border-strong hover:text-text-primary"
              >
                Rounded Badge (20% radius)
              </button>
            </div>
          </div>

          <div className="flex gap-2 border-t border-border-subtle pt-3">
            <button
              type="button"
              onClick={onFitToCanvas}
              className="flex-1 rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-1.5 text-[11px] font-medium text-text-primary transition hover:border-border-strong"
            >
              Fit to Canvas
            </button>
            <button
              type="button"
              onClick={onResetCrop}
              className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-1.5 text-[11px] font-medium text-text-secondary transition hover:border-border-strong hover:text-text-primary"
            >
              <RotateCcw className="h-3 w-3" />
              Unmask
            </button>
          </div>
        </>
      )}
    </div>
  )
}
