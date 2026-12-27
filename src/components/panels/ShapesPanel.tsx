import React, { useState } from 'react'
import { Circle, Heart, Square, Star, Triangle } from 'lucide-react'

export type ShapeKind = 'rect' | 'rounded' | 'circle' | 'triangle' | 'star' | 'heart'

interface ShapesPanelProps {
  onAddShape: (kind: ShapeKind, fill: string, stroke: string, strokeWidth: number) => void
}

const SWATCHES = ['#5865f2', '#facc15', '#ef4444', '#22c55e', '#38bdf8', '#f472b6', '#ffffff', '#111214']

export const ShapesPanel: React.FC<ShapesPanelProps> = ({ onAddShape }) => {
  const [fill, setFill] = useState('#5865f2')
  const [stroke, setStroke] = useState('#ffffff')
  const [strokeWidth, setStrokeWidth] = useState(6)

  const shapes: Array<{ kind: ShapeKind; label: string; icon: React.ReactNode }> = [
    { kind: 'circle', label: 'Circle', icon: <Circle className="h-5 w-5" /> },
    { kind: 'rounded', label: 'Badge', icon: <Square className="h-5 w-5 rounded" /> },
    { kind: 'rect', label: 'Square', icon: <Square className="h-5 w-5" /> },
    { kind: 'triangle', label: 'Triangle', icon: <Triangle className="h-5 w-5" /> },
    { kind: 'star', label: 'Star', icon: <Star className="h-5 w-5" /> },
    { kind: 'heart', label: 'Heart', icon: <Heart className="h-5 w-5" /> },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Shapes &amp; Backdrops
        </h3>
        <p className="mt-1 text-[11px] text-text-secondary">
          Add sticker frames, badges, or decorative shapes behind or around your meme.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {shapes.map((s) => (
          <button
            key={s.kind}
            type="button"
            onClick={() => onAddShape(s.kind, fill, stroke, strokeWidth)}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-elevated py-3 text-text-secondary transition hover:border-accent hover:bg-bg-hover hover:text-text-primary"
          >
            {s.icon}
            <span className="text-[11px] font-medium">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 border-t border-border-subtle pt-3">
        <div>
          <label className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-text-secondary">
            <span>Fill Color</span>
            <span className="font-mono text-[10px] text-text-muted">{fill}</span>
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {SWATCHES.map((hex) => (
              <button
                key={`fill-${hex}`}
                type="button"
                onClick={() => setFill(hex)}
                style={{ backgroundColor: hex }}
                className={`h-6 w-6 rounded-md border transition ${
                  fill === hex ? 'scale-110 border-white ring-1 ring-accent' : 'border-border-strong'
                }`}
                aria-label={`Set fill ${hex}`}
              />
            ))}
            <input
              type="color"
              value={fill}
              onChange={(e) => setFill(e.target.value)}
              className="h-6 w-8 cursor-pointer rounded border border-border-strong bg-transparent p-0"
              title="Custom fill color"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-text-secondary">
            <span>Outline Color</span>
            <span className="font-mono text-[10px] text-text-muted">{stroke}</span>
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {SWATCHES.map((hex) => (
              <button
                key={`stroke-${hex}`}
                type="button"
                onClick={() => setStroke(hex)}
                style={{ backgroundColor: hex }}
                className={`h-6 w-6 rounded-md border transition ${
                  stroke === hex ? 'scale-110 border-white ring-1 ring-accent' : 'border-border-strong'
                }`}
                aria-label={`Set outline ${hex}`}
              />
            ))}
            <input
              type="color"
              value={stroke}
              onChange={(e) => setStroke(e.target.value)}
              className="h-6 w-8 cursor-pointer rounded border border-border-strong bg-transparent p-0"
              title="Custom outline color"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 flex items-center justify-between text-[11px] font-medium text-text-secondary">
            <span>Outline Width</span>
            <span className="font-mono text-[10px] text-text-muted">{strokeWidth}px</span>
          </label>
          <input
            type="range"
            min={0}
            max={24}
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>
    </div>
  )
}
