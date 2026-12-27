import React from 'react'
import {
  Crop,
  Eraser,
  ImagePlus,
  MousePointer2,
  Shapes,
  Smile,
  Sparkles,
  Type,
} from 'lucide-react'
import type { ToolId } from '../types/editor'

interface LeftToolRailProps {
  activeTool: ToolId
  onSelectTool: (tool: ToolId) => void
}

const TOOLS: Array<{ id: ToolId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'select', label: 'Select', icon: MousePointer2 },
  { id: 'upload', label: 'Upload', icon: ImagePlus },
  { id: 'crop', label: 'Crop', icon: Crop },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'stickers', label: 'Stickers', icon: Smile },
  { id: 'shapes', label: 'Shapes', icon: Shapes },
  { id: 'bg-remove', label: 'BG Cut', icon: Eraser },
  { id: 'ai', label: 'AI Studio', icon: Sparkles },
]

export const LeftToolRail: React.FC<LeftToolRailProps> = ({ activeTool, onSelectTool }) => {
  return (
    <nav
      aria-label="Editor tools"
      className="flex w-full shrink-0 flex-row items-center justify-around gap-1 overflow-x-auto border-b border-border-subtle bg-bg-sidebar px-1.5 py-1.5 md:w-[68px] md:flex-col md:justify-start md:border-b-0 md:border-r md:px-1.5 md:py-2"
    >
      {TOOLS.map(({ id, label, icon: Icon }) => {
        const active = activeTool === id
        return (
          <button
            key={id}
            id={`tool-${id}`}
            type="button"
            onClick={() => onSelectTool(id)}
            title={label}
            className={`group flex min-w-[54px] flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[10px] font-medium transition md:w-full ${
              active
                ? 'bg-accent text-white shadow-sm'
                : 'text-text-muted hover:bg-bg-hover hover:text-text-primary'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="leading-none">{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
