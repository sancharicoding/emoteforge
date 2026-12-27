import React from 'react'
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Lock,
  Shapes,
  Smile,
  Trash2,
  Type,
  Unlock,
} from 'lucide-react'
import type { LayerItem } from '../types/editor'

interface LayerPanelProps {
  layers: LayerItem[]
  selectedId: string | null
  onSelect: (id: string) => void
  onToggleVisible: (id: string) => void
  onToggleLock: (id: string) => void
  onMoveUp: (id: string) => void
  onMoveDown: (id: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}

function LayerIcon({ type }: { type: LayerItem['type'] }) {
  switch (type) {
    case 'text':
      return <Type className="h-3.5 w-3.5 shrink-0 text-amber-300" />
    case 'image':
      return <ImageIcon className="h-3.5 w-3.5 shrink-0 text-sky-300" />
    case 'emoji':
    case 'sticker':
      return <Smile className="h-3.5 w-3.5 shrink-0 text-pink-300" />
    default:
      return <Shapes className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
  }
}

export const LayerPanel: React.FC<LayerPanelProps> = ({
  layers,
  selectedId,
  onSelect,
  onToggleVisible,
  onToggleLock,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
}) => {
  // Show top-most layer first
  const reversed = [...layers].reverse()

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Layers ({layers.length})
        </span>
      </div>

      {reversed.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border-subtle px-3 py-4 text-center text-[11px] text-text-muted">
          No layers yet. Upload an image, add text, or drop a sticker.
        </div>
      ) : (
        <div className="flex max-h-56 flex-col gap-1 overflow-y-auto pr-0.5">
          {reversed.map((layer, displayIdx) => {
            const isSelected = layer.id === selectedId
            const isTop = displayIdx === 0
            const isBottom = displayIdx === reversed.length - 1
            return (
              <div
                key={layer.id}
                onClick={() => onSelect(layer.id)}
                className={`group flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs transition ${
                  isSelected
                    ? 'border-accent bg-accent-muted text-text-primary'
                    : 'border-transparent bg-bg-elevated text-text-secondary hover:border-border-strong hover:text-text-primary'
                }`}
              >
                <LayerIcon type={layer.type} />
                <span className={`min-w-0 flex-1 truncate ${layer.visible ? '' : 'line-through opacity-50'}`}>
                  {layer.name}
                </span>

                <div
                  className="flex shrink-0 items-center gap-0.5 opacity-75 group-hover:opacity-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onMoveUp(layer.id)}
                    disabled={isTop}
                    title="Bring forward"
                    className="rounded p-0.5 hover:bg-bg-hover disabled:opacity-25"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveDown(layer.id)}
                    disabled={isBottom}
                    title="Send backward"
                    className="rounded p-0.5 hover:bg-bg-hover disabled:opacity-25"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleVisible(layer.id)}
                    title={layer.visible ? 'Hide layer' : 'Show layer'}
                    className="rounded p-0.5 hover:bg-bg-hover"
                  >
                    {layer.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3 text-warning" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLock(layer.id)}
                    title={layer.locked ? 'Unlock layer' : 'Lock layer'}
                    className="rounded p-0.5 hover:bg-bg-hover"
                  >
                    {layer.locked ? <Lock className="h-3 w-3 text-warning" /> : <Unlock className="h-3 w-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(layer.id)}
                    title="Duplicate layer"
                    className="rounded p-0.5 hover:bg-bg-hover"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(layer.id)}
                    title="Delete layer"
                    className="rounded p-0.5 hover:bg-danger/20 hover:text-danger"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
