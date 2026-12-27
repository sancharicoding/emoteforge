import React, { useState } from 'react'
import { BUILT_IN_STICKERS, UNICODE_EMOJI_GROUPS, svgToDataUrl } from '../../data/emojis'

interface StickersPanelProps {
  onAddUnicodeEmoji: (emoji: string) => void
  onAddSvgSticker: (name: string, dataUrl: string) => void
}

export const StickersPanel: React.FC<StickersPanelProps> = ({
  onAddUnicodeEmoji,
  onAddSvgSticker,
}) => {
  const [tab, setTab] = useState<'stickers' | 'emojis'>('stickers')

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Stickers &amp; Emojis
        </h3>
        <p className="mt-1 text-[11px] text-text-secondary">
          Layer vector props, meme expressions, or Unicode emojis onto any picture.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-lg bg-bg-base p-1">
        <button
          type="button"
          onClick={() => setTab('stickers')}
          className={`rounded-md py-1.5 text-xs font-medium transition ${
            tab === 'stickers' ? 'bg-bg-elevated text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
          }`}
        >
          Meme Props
        </button>
        <button
          type="button"
          onClick={() => setTab('emojis')}
          className={`rounded-md py-1.5 text-xs font-medium transition ${
            tab === 'emojis' ? 'bg-bg-elevated text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
          }`}
        >
          Unicode
        </button>
      </div>

      {tab === 'stickers' ? (
        <div className="grid grid-cols-2 gap-2">
          {BUILT_IN_STICKERS.map((sticker) => {
            const url = svgToDataUrl(sticker.svg)
            return (
              <button
                key={sticker.id}
                type="button"
                onClick={() => onAddSvgSticker(sticker.name, url)}
                className="group flex flex-col items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-elevated p-2 transition hover:border-accent hover:bg-bg-hover"
                title={`Add ${sticker.name}`}
              >
                <div className="checkerboard-sm flex h-14 w-full items-center justify-center rounded-md p-1.5">
                  <img
                    src={url}
                    alt={sticker.name}
                    className="max-h-full max-w-full object-contain transition group-hover:scale-105"
                  />
                </div>
                <span className="w-full truncate text-center text-[10px] font-medium text-text-secondary group-hover:text-text-primary">
                  {sticker.name}
                </span>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {UNICODE_EMOJI_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                {group.label}
              </div>
              <div className="grid grid-cols-6 gap-1">
                {group.emojis.map((em, idx) => (
                  <button
                    key={`${group.label}-${idx}`}
                    type="button"
                    onClick={() => onAddUnicodeEmoji(em)}
                    className="flex h-9 items-center justify-center rounded-md bg-bg-elevated text-xl transition hover:scale-110 hover:bg-bg-hover"
                    title={`Insert ${em}`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
