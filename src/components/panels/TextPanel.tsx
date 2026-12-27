import React, { useState } from 'react'
import { Plus, Type } from 'lucide-react'
import { TYPOGRAPHY_PRESETS, type TypographyPreset } from '../../data/fonts'

interface TextPanelProps {
  onAddText: (text: string, preset?: TypographyPreset, position?: 'center' | 'top' | 'bottom') => void
  onAddMemePair: (top: string, bottom: string) => void
}

const QUICK_PHRASES = [
  'BRUH',
  'NOPE',
  'SUS',
  'GG',
  'LOL',
  'ア',
  'అరేయ్!',
  'ఎందుకలా?',
  'సూపర్',
  'బ్రహ్!',
].filter((p) => p !== 'ア')

export const TextPanel: React.FC<TextPanelProps> = ({ onAddText, onAddMemePair }) => {
  const [customText, setCustomText] = useState('')
  const [topCap, setTopCap] = useState('TOP TEXT')
  const [bottomCap, setBottomCap] = useState('BOTTOM TEXT')

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Text &amp; Captions
        </h3>
        <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
          Supports English, Unicode emojis, and తెలుగు (Telugu) via Noto Sans Telugu. Bold outlines help text stay crisp at 32px.
        </p>
      </div>

      {/* Add custom text */}
      <div className="flex gap-1.5">
        <input
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder="Type text or తెలుగు..."
          className="min-w-0 flex-1 rounded-md border border-border-strong bg-bg-base px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onAddText(customText.trim() || 'TEXT', TYPOGRAPHY_PRESETS[0])
              setCustomText('')
            }
          }}
        />
        <button
          type="button"
          onClick={() => {
            onAddText(customText.trim() || 'TEXT', TYPOGRAPHY_PRESETS[0])
            setCustomText('')
          }}
          className="inline-flex items-center gap-1 rounded-md bg-accent px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-accent-hover"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>

      {/* Top & Bottom Meme Caption generator */}
      <div className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-bg-elevated/70 p-3">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-text-primary">
          <Type className="h-3.5 w-3.5 text-accent" />
          Meme Top / Bottom Captions
        </span>
        <input
          type="text"
          value={topCap}
          onChange={(e) => setTopCap(e.target.value)}
          placeholder="Top caption"
          className="rounded-md border border-border-strong bg-bg-base px-2 py-1 text-xs text-text-primary outline-none focus:border-accent"
        />
        <input
          type="text"
          value={bottomCap}
          onChange={(e) => setBottomCap(e.target.value)}
          placeholder="Bottom caption"
          className="rounded-md border border-border-strong bg-bg-base px-2 py-1 text-xs text-text-primary outline-none focus:border-accent"
        />
        <button
          type="button"
          onClick={() => onAddMemePair(topCap, bottomCap)}
          className="rounded-md bg-bg-hover px-2.5 py-1.5 text-xs font-medium text-text-primary transition hover:bg-accent"
        >
          Add Both Captions
        </button>
      </div>

      {/* Typography Presets */}
      <div className="flex flex-col gap-1.5 border-t border-border-subtle pt-3">
        <span className="text-[11px] font-semibold text-text-secondary">Meme Style Presets</span>
        <div className="grid grid-cols-1 gap-1.5">
          {TYPOGRAPHY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onAddText(customText.trim() || preset.sample, preset)}
              className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-left transition hover:border-accent/60 hover:bg-bg-hover"
            >
              <span className="text-[11px] font-medium text-text-secondary">{preset.label}</span>
              <span
                style={{
                  fontFamily: preset.fontFamily,
                  color: preset.fill,
                  fontWeight: preset.fontWeight,
                  textShadow: `1px 1px 0 ${preset.stroke}, -1px -1px 0 ${preset.stroke}`,
                }}
                className="text-base leading-none"
              >
                {preset.sample}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Telugu & Meme Words */}
      <div className="flex flex-col gap-1.5 border-t border-border-subtle pt-3">
        <span className="text-[11px] font-semibold text-text-secondary">Quick Words (EN + తెలుగు)</span>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PHRASES.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() =>
                onAddText(
                  word,
                  /[\u0C00-\u0C7F]/.test(word) ? TYPOGRAPHY_PRESETS[1] : TYPOGRAPHY_PRESETS[0]
                )
              }
              className="rounded-md border border-border-subtle bg-bg-elevated px-2 py-1 text-[11px] font-medium text-text-primary transition hover:border-accent hover:bg-accent-muted"
            >
              {word}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
