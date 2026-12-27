import React, { useMemo, useState } from 'react'
import {
  CheckSquare,
  Download,
  FolderOpen,
  Heart,
  Pencil,
  Search,
  Square,
  Trash2,
} from 'lucide-react'
import { exportBatchAsZip } from '../../services/export'
import { EMOJI_CATEGORIES, type EmojiCategory, type ProjectRecord } from '../../types/editor'
import { Modal } from '../Modal'

interface LibraryModalProps {
  open: boolean
  onClose: () => void
  projects: ProjectRecord[]
  onOpenProject: (project: ProjectRecord) => void
  onDeleteProject: (id: string) => void
  onToggleFavorite: (id: string) => void
  onRenameProject: (id: string, name: string) => void
  onNotify: (kind: 'success' | 'warning' | 'error' | 'info', text: string) => void
}

export const LibraryModal: React.FC<LibraryModalProps> = ({
  open,
  onClose,
  projects,
  onOpenProject,
  onDeleteProject,
  onToggleFavorite,
  onRenameProject,
  onNotify,
}) => {
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState<'All' | 'Favorites' | EmojiCategory>('All')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [isZipping, setIsZipping] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return projects.filter((p) => {
      if (filterCat === 'Favorites' && !p.isFavorite) return false
      if (filterCat !== 'All' && filterCat !== 'Favorites' && p.category !== filterCat) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [projects, search, filterCat])

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleBatchZip = async (size: 128 | 320) => {
    const chosen = projects.filter((p) => selectedIds.includes(p.id))
    if (chosen.length === 0) return
    setIsZipping(true)
    try {
      const result = await exportBatchAsZip(
        chosen.map((p) => ({ name: p.name, dataUrl: p.thumbnail })),
        size,
        size,
        size === 320 ? 512 * 1024 : 256 * 1024,
        `emoteforge-${size}px-pack.zip`
      )
      onNotify(
        result.skippedWarnings.length > 0 ? 'warning' : 'success',
        `Downloaded ${result.count} emojis as ZIP.${
          result.skippedWarnings.length > 0
            ? ` Warnings: ${result.skippedWarnings.join(', ')}`
            : ''
        }`
      )
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'ZIP export failed.')
    } finally {
      setIsZipping(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Personal Emoji Library"
      subtitle="Stored locally in your browser via IndexedDB with full editable layers"
      onClose={onClose}
      maxWidthClass="max-w-4xl"
    >
      <div className="flex flex-col gap-4">
        {/* Search & Batch Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search emojis, categories, or tags..."
              className="w-full rounded-lg border border-border-strong bg-bg-base py-1.5 pl-8 pr-3 text-xs text-text-primary outline-none focus:border-accent"
            />
          </div>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-text-secondary">{selectedIds.length} selected</span>
              <button
                type="button"
                disabled={isZipping}
                onClick={() => void handleBatchZip(128)}
                className="inline-flex items-center gap-1 rounded-md bg-accent px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" /> ZIP 128px
              </button>
              <button
                type="button"
                disabled={isZipping}
                onClick={() => void handleBatchZip(320)}
                className="inline-flex items-center gap-1 rounded-md bg-bg-elevated px-2.5 py-1.5 text-xs font-medium text-text-primary hover:bg-bg-hover disabled:opacity-50"
              >
                ZIP 320px
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-xs text-text-muted hover:text-text-primary"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Favorites', ...EMOJI_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                filterCat === cat
                  ? 'bg-accent text-white'
                  : 'bg-bg-elevated text-text-secondary hover:bg-bg-hover hover:text-text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Project Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-subtle py-12 text-center">
            <FolderOpen className="mx-auto mb-2 h-8 w-8 text-text-muted" />
            <div className="text-sm font-medium text-text-secondary">
              {projects.length === 0 ? 'Your library is empty' : 'No matching emojis found'}
            </div>
            <p className="mt-1 text-xs text-text-muted">
              {projects.length === 0
                ? 'Click Save in the top toolbar to store your editable emoji project locally.'
                : 'Try clearing your search or switching categories.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {filtered.map((project) => {
              const checked = selectedIds.includes(project.id)
              return (
                <div
                  key={project.id}
                  className={`group flex flex-col gap-2 rounded-xl border p-2.5 transition ${
                    checked
                      ? 'border-accent bg-accent-muted'
                      : 'border-border-subtle bg-bg-elevated hover:border-border-strong'
                  }`}
                >
                  <div className="checkerboard-sm relative aspect-square w-full overflow-hidden rounded-lg">
                    <img
                      src={project.thumbnail}
                      alt={project.name}
                      className="h-full w-full cursor-pointer object-contain p-1"
                      onClick={() => {
                        onOpenProject(project)
                        onClose()
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => toggleSelect(project.id)}
                      className="absolute left-1.5 top-1.5 rounded bg-bg-base/80 p-1 text-text-primary hover:bg-bg-base"
                      title="Select for batch ZIP export"
                    >
                      {checked ? (
                        <CheckSquare className="h-3.5 w-3.5 text-accent" />
                      ) : (
                        <Square className="h-3.5 w-3.5 text-text-muted" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(project.id)}
                      className="absolute right-1.5 top-1.5 rounded bg-bg-base/80 p-1 hover:bg-bg-base"
                      title={project.isFavorite ? 'Remove from favorites' : 'Favorite'}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          project.isFavorite ? 'fill-rose-500 text-rose-500' : 'text-text-muted'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="min-w-0">
                    {editingId === project.id ? (
                      <input
                        autoFocus
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onBlur={() => {
                          onRenameProject(project.id, editingName)
                          setEditingId(null)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            onRenameProject(project.id, editingName)
                            setEditingId(null)
                          }
                          if (e.key === 'Escape') setEditingId(null)
                        }}
                        className="w-full rounded border border-accent bg-bg-base px-1.5 py-0.5 text-xs text-text-primary outline-none"
                      />
                    ) : (
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold text-text-primary">
                          {project.name}
                        </span>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(project.id)
                              setEditingName(project.name)
                            }}
                            className="rounded p-1 text-text-muted hover:bg-bg-hover hover:text-text-primary"
                            title="Rename"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProject(project.id)}
                            className="rounded p-1 text-text-muted hover:bg-danger/20 hover:text-danger"
                            title="Delete project"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="mt-0.5 flex items-center justify-between text-[10px] text-text-muted">
                      <span>{project.category}</span>
                      <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Modal>
  )
}
