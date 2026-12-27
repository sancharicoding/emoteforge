import React, { useRef, useState } from 'react'
import { Clipboard, Link2, UploadCloud } from 'lucide-react'

interface UploadPanelProps {
  onFilesSelected: (files: FileList | File[]) => void
  onImportUrl: (url: string) => void
  isBusy: boolean
}

export const UploadPanel: React.FC<UploadPanelProps> = ({
  onFilesSelected,
  onImportUrl,
  isBusy,
}) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [urlValue, setUrlValue] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files?.length) {
      onFilesSelected(e.dataTransfer.files)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Import Images
        </h3>
        <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
          Add photos, screenshots, memes, or existing stickers. Supports PNG, JPG, WebP, SVG, and static first-frame GIF.
        </p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-center transition ${
          isDragging
            ? 'border-accent bg-accent-muted'
            : 'border-border-strong bg-bg-elevated/60 hover:border-accent/70 hover:bg-bg-elevated'
        }`}
      >
        <UploadCloud className={`h-7 w-7 ${isDragging ? 'text-accent' : 'text-text-muted'}`} />
        <div className="text-xs font-medium text-text-primary">
          {isBusy ? 'Processing image...' : 'Click to upload or drag & drop'}
        </div>
        <div className="text-[10px] text-text-muted">Multiple files allowed · Max 20 MB each</div>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              onFilesSelected(e.target.files)
              e.target.value = ''
            }
          }}
        />
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-bg-elevated px-3 py-2.5 text-[11px] text-text-secondary">
        <Clipboard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
        <span>
          Tip: Press <kbd className="rounded bg-bg-base px-1.5 py-0.5 text-[10px] font-semibold">Ctrl+V</kbd> /{' '}
          <kbd className="rounded bg-bg-base px-1.5 py-0.5 text-[10px] font-semibold">Cmd+V</kbd> anywhere in the studio to paste a screenshot or copied image directly onto the canvas.
        </span>
      </div>

      <div className="border-t border-border-subtle pt-3">
        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-text-secondary">
          <Link2 className="h-3.5 w-3.5" />
          Import from Image URL
        </label>
        <div className="flex gap-1.5">
          <input
            type="url"
            value={urlValue}
            onChange={(e) => setUrlValue(e.target.value)}
            placeholder="https://example.com/meme.png"
            className="min-w-0 flex-1 rounded-md border border-border-strong bg-bg-base px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && urlValue.trim()) {
                onImportUrl(urlValue)
                setUrlValue('')
              }
            }}
          />
          <button
            type="button"
            disabled={!urlValue.trim() || isBusy}
            onClick={() => {
              onImportUrl(urlValue)
              setUrlValue('')
            }}
            className="rounded-md bg-bg-hover px-3 py-1.5 text-xs font-medium text-text-primary transition hover:bg-accent disabled:opacity-40"
          >
            Add
          </button>
        </div>
        <p className="mt-1.5 text-[10px] text-text-muted">
          Some websites block cross-origin (CORS) loading. If that happens, save the image and upload it directly.
        </p>
      </div>
    </div>
  )
}
