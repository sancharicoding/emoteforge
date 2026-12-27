import React from 'react'
import {
  Download,
  Eye,
  FilePlus2,
  FolderOpen,
  Redo2,
  Save,
  Sparkles,
  Undo2,
  Upload,
} from 'lucide-react'

interface TopToolbarProps {
  projectName: string
  onProjectNameChange: (name: string) => void
  canUndo: boolean
  canRedo: boolean
  hasUnsaved: boolean
  onNew: () => void
  onImportClick: () => void
  onUndo: () => void
  onRedo: () => void
  onSave: () => void
  onOpenLibrary: () => void
  onOpenPreview: () => void
  onOpenExport: () => void
  onSnapshotVariation: () => void
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  projectName,
  onProjectNameChange,
  canUndo,
  canRedo,
  hasUnsaved,
  onNew,
  onImportClick,
  onUndo,
  onRedo,
  onSave,
  onOpenLibrary,
  onOpenPreview,
  onOpenExport,
  onSnapshotVariation,
}) => {
  return (
    <header className="flex h-13 shrink-0 items-center justify-between gap-2 border-b border-border-subtle bg-bg-sidebar px-3">
      {/* Brand + Project Name */}
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-bold leading-none tracking-tight text-text-primary">
              EmoteForge
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-text-muted">
              Discord Emoji Studio
            </div>
          </div>
        </div>

        <span className="hidden h-5 w-px bg-border-subtle md:block" />

        <div className="relative flex min-w-0 items-center">
          <input
            id="project-name-input"
            type="text"
            value={projectName}
            onChange={(e) => onProjectNameChange(e.target.value)}
            placeholder="untitled_emote"
            aria-label="Emoji project name"
            className="w-32 truncate rounded-md border border-transparent bg-bg-elevated px-2.5 py-1 text-xs font-medium text-text-primary outline-none transition hover:border-border-strong focus:border-accent sm:w-44"
          />
          {hasUnsaved && (
            <span
              className="ml-1.5 h-2 w-2 shrink-0 rounded-full bg-warning"
              title="Unsaved changes"
            />
          )}
        </div>
      </div>

      {/* Center Action Buttons */}
      <div className="flex items-center gap-1">
        <button
          id="btn-new-project"
          type="button"
          onClick={onNew}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-text-secondary transition hover:bg-bg-hover hover:text-text-primary"
          title="New blank canvas"
        >
          <FilePlus2 className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">New</span>
        </button>

        <button
          id="btn-import"
          type="button"
          onClick={onImportClick}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-text-secondary transition hover:bg-bg-hover hover:text-text-primary"
          title="Import image (PNG, JPG, WebP, GIF, SVG)"
        >
          <Upload className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Import</span>
        </button>

        <span className="mx-1 h-4 w-px bg-border-subtle" />

        <button
          id="btn-undo"
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="inline-flex items-center rounded-md p-1.5 text-text-secondary transition hover:bg-bg-hover hover:text-text-primary disabled:opacity-35 disabled:hover:bg-transparent"
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
        >
          <Undo2 className="h-4 w-4" />
        </button>

        <button
          id="btn-redo"
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className="inline-flex items-center rounded-md p-1.5 text-text-secondary transition hover:bg-bg-hover hover:text-text-primary disabled:opacity-35 disabled:hover:bg-transparent"
          title="Redo (Ctrl+Y)"
          aria-label="Redo"
        >
          <Redo2 className="h-4 w-4" />
        </button>

        <span className="mx-1 hidden h-4 w-px bg-border-subtle sm:block" />

        <button
          id="btn-snapshot"
          type="button"
          onClick={onSnapshotVariation}
          className="hidden items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-text-secondary transition hover:bg-bg-hover hover:text-text-primary xl:inline-flex"
          title="Capture current look for side-by-side comparison in Discord Preview"
        >
          + Compare
        </button>
      </div>

      {/* Right Primary Actions */}
      <div className="flex items-center gap-1.5">
        <button
          id="btn-library"
          type="button"
          onClick={onOpenLibrary}
          className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-1.5 text-xs font-medium text-text-secondary transition hover:border-border-strong hover:text-text-primary"
          title="Open personal emoji library"
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Library</span>
        </button>

        <button
          id="btn-save"
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-1.5 text-xs font-medium text-text-primary transition hover:border-border-strong hover:bg-bg-hover"
          title="Save project locally (Ctrl+S)"
        >
          <Save className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Save</span>
        </button>

        <button
          id="btn-preview"
          type="button"
          onClick={onOpenPreview}
          className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-bg-elevated px-2.5 py-1.5 text-xs font-medium text-text-primary transition hover:border-border-strong hover:bg-bg-hover"
          title="Preview inside simulated Discord chat"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Preview</span>
        </button>

        <button
          id="btn-export"
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-accent-hover"
          title="Export Discord-ready PNG / ZIP"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  )
}
