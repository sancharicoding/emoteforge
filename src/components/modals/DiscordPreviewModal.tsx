import React, { useState } from 'react'
import { Info, Moon, Sun, Trash2 } from 'lucide-react'
import { sanitizeDiscordName } from '../../services/export'
import type { VariationSnapshot } from '../../types/editor'
import { Modal } from '../Modal'

interface DiscordPreviewModalProps {
  open: boolean
  onClose: () => void
  previewDataUrl: string | null
  emojiName: string
  variations: VariationSnapshot[]
  onCaptureVariation: () => void
  onRemoveVariation: (id: string) => void
}

export const DiscordPreviewModal: React.FC<DiscordPreviewModalProps> = ({
  open,
  onClose,
  previewDataUrl,
  emojiName,
  variations,
  onCaptureVariation,
  onRemoveVariation,
}) => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const shortcode = sanitizeDiscordName(emojiName)

  const isDark = theme === 'dark'
  const chatBg = isDark ? 'bg-[#313338] text-[#dbdee1]' : 'bg-white text-[#2e3338]'
  const mutedText = isDark ? 'text-[#949ba4]' : 'text-[#5c626a]'
  const reactionBg = isDark
    ? 'bg-[#2b2d31] border-[#3f4147] text-[#dbdee1]'
    : 'bg-[#f2f3f5] border-[#e3e5e8] text-[#2e3338]'
  const hoverBg = isDark ? 'hover:bg-[#2e3035]' : 'hover:bg-[#f7f7f8]'

  return (
    <Modal
      open={open}
      title="Discord Preview"
      subtitle="Simulated appearance across chat sizes and backgrounds"
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="flex flex-col gap-5">
        {/* Simulation disclaimer + theme switch */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 rounded-lg bg-bg-elevated px-3 py-1.5 text-[11px] text-text-secondary">
            <Info className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span>
              <strong>Simulation:</strong> Approximate preview — rendering varies slightly across Discord desktop, mobile, and OS clients.
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-bg-base p-1">
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                isDark ? 'bg-bg-elevated text-text-primary' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              <Moon className="h-3.5 w-3.5" /> Dark
            </button>
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                !isDark ? 'bg-bg-elevated text-text-primary' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              <Sun className="h-3.5 w-3.5" /> Light
            </button>
          </div>
        </div>

        {/* Size Scale Breakdown */}
        <div className={`grid grid-cols-2 gap-3 rounded-xl border border-border-subtle p-4 sm:grid-cols-4 ${chatBg}`}>
          {[
            { label: '16px Reaction', size: 16 },
            { label: '22px Inline', size: 22 },
            { label: '48px Wumboji', size: 48 },
            { label: '128px Upload', size: 112 },
          ].map((item) => (
            <div
              key={item.label}
              className={`flex flex-col items-center justify-between gap-2 rounded-lg p-3 ${isDark ? 'bg-[#2b2d31]' : 'bg-[#f2f3f5]'}`}
            >
              <div className="flex h-28 items-center justify-center">
                {previewDataUrl ? (
                  <img
                    src={previewDataUrl}
                    alt={`${item.label} preview`}
                    style={{ width: item.size, height: item.size }}
                    className="object-contain"
                  />
                ) : (
                  <div className="text-[10px] opacity-50">Empty</div>
                )}
              </div>
              <span className={`text-[10px] font-medium ${mutedText}`}>{item.label}</span>
            </div>
          ))}
        </div>

        {/* Simulated Discord Chat Thread */}
        <div className={`overflow-hidden rounded-xl border border-border-subtle ${chatBg}`}>
          <div className={`border-b px-4 py-2 text-xs font-semibold ${isDark ? 'border-[#232428] text-[#f2f3f5]' : 'border-[#e3e5e8] text-[#060607]'}`}>
            # meme-central
          </div>

          <div className="flex flex-col divide-y divide-transparent py-2">
            {/* Message 1: Inline emoji with English + Telugu text */}
            <div className={`flex gap-3 px-4 py-2 ${hoverBg}`}>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5865f2] text-xs font-bold text-white">
                AK
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold">Akash</span>
                  <span className={`text-[10px] ${mutedText}`}>Today at 10:14 PM</span>
                </div>
                <p className="mt-0.5 flex flex-wrap items-center gap-1 text-sm leading-snug">
                  <span>Bro that clutch was unreal</span>
                  {previewDataUrl && (
                    <img src={previewDataUrl} alt="inline" className="inline h-[22px] w-[22px] object-contain" />
                  )}
                  <span>:{shortcode}:</span>
                </p>
                {/* Reaction pills */}
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${reactionBg}`}>
                    {previewDataUrl && (
                      <img src={previewDataUrl} alt="reaction" className="h-4 w-4 object-contain" />
                    )}
                    <span>7</span>
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs ${reactionBg}`}>
                    <span>🔥</span>
                    <span>4</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Message 2: Wumboji standalone */}
            <div className={`flex gap-3 px-4 py-2 ${hoverBg}`}>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#23a55a] text-xs font-bold text-white">
                SR
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold">Sravya</span>
                  <span className={`text-[10px] ${mutedText}`}>Today at 10:15 PM</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  {previewDataUrl && (
                    <img src={previewDataUrl} alt="wumboji" className="h-12 w-12 object-contain" />
                  )}
                  {previewDataUrl && (
                    <img src={previewDataUrl} alt="wumboji" className="h-12 w-12 object-contain" />
                  )}
                </div>
                <p className={`mt-1 text-xs ${mutedText}`}>అరేయ్ ఇది నిజంగానే సూపర్ ఉంది! (Telugu rendering check)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Side-by-side Variation Comparison */}
        <div className="border-t border-border-subtle pt-4">
          <div className="mb-2.5 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-text-primary">
                Side-by-Side Comparison ({variations.length})
              </h3>
              <p className="text-[11px] text-text-muted">
                Snapshot iterations to compare readability at small sizes.
              </p>
            </div>
            <button
              type="button"
              onClick={onCaptureVariation}
              className="rounded-md bg-bg-elevated px-2.5 py-1.5 text-xs font-medium text-text-primary transition hover:bg-accent"
            >
              + Snapshot Current
            </button>
          </div>

          {variations.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border-subtle py-5 text-center text-[11px] text-text-muted">
              No snapshots yet. Click &ldquo;+ Snapshot Current&rdquo; to compare variations side by side.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {variations.map((v) => (
                <div
                  key={v.id}
                  className={`relative flex flex-col items-center gap-2 rounded-lg border border-border-subtle p-2.5 ${chatBg}`}
                >
                  <button
                    type="button"
                    onClick={() => onRemoveVariation(v.id)}
                    className="absolute right-1.5 top-1.5 rounded p-1 text-text-muted hover:bg-danger/20 hover:text-danger"
                    title="Remove snapshot"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                  <div className="flex items-end gap-2 pt-2">
                    <img src={v.dataUrl} alt={v.label} className="h-12 w-12 object-contain" />
                    <img src={v.dataUrl} alt={v.label} className="h-6 w-6 object-contain" />
                  </div>
                  <span className={`max-w-full truncate text-[10px] ${mutedText}`}>{v.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
