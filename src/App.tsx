import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Canvas,
  Circle,
  FabricImage,
  FabricObject,
  Path,
  Polygon,
  Rect,
  Shadow,
  Textbox,
  Triangle,
  filters,
} from 'fabric'
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Minus,
  Plus,
  RotateCcw,
  UploadCloud,
  X,
} from 'lucide-react'
import { LeftToolRail } from './components/LeftToolRail'
import { Modal } from './components/Modal'
import { RightInspector } from './components/RightInspector'
import { TopToolbar } from './components/TopToolbar'
import { DiscordPreviewModal } from './components/modals/DiscordPreviewModal'
import { ExportModal } from './components/modals/ExportModal'
import { LibraryModal } from './components/modals/LibraryModal'
import { AiStudioPanel } from './components/panels/AiStudioPanel'
import { BgRemovalPanel } from './components/panels/BgRemovalPanel'
import { CropPanel } from './components/panels/CropPanel'
import { ShapesPanel, type ShapeKind } from './components/panels/ShapesPanel'
import { StickersPanel } from './components/panels/StickersPanel'
import { TextPanel } from './components/panels/TextPanel'
import { UploadPanel } from './components/panels/UploadPanel'
import { TYPOGRAPHY_PRESETS, type TypographyPreset } from './data/fonts'
import { useHistory } from './hooks/useHistory'
import { removeBackgroundLocal, sampleCornerHex } from './services/bgRemoval'
import { processImageFile, processImageUrl } from './services/imageImport'
import {
  deleteProject,
  getAllProjects,
  renameProject,
  saveProject,
  toggleFavoriteProject,
} from './services/storage'
import {
  EMOJI_CATEGORIES,
  type CanvasBgMode,
  type EmojiCategory,
  type LayerItem,
  type ProjectRecord,
  type SelectedProps,
  type ToastMessage,
  type ToolId,
  type VariationSnapshot,
} from './types/editor'

const CANVAS_SIZE = 512
const CUSTOM_PROPS = ['efId', 'efName', 'efType', 'efLocked']

interface TaggedObject extends FabricObject {
  efId?: string
  efName?: string
  efType?: LayerItem['type']
  efLocked?: boolean
  efIsCropRect?: boolean
}

function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`
}

function starPoints(outerR: number, innerR: number, points = 5) {
  const arr: Array<{ x: number; y: number }> = []
  const step = Math.PI / points
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const angle = i * step - Math.PI / 2
    arr.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r })
  }
  return arr
}

export function App() {
  const canvasElRef = useRef<HTMLCanvasElement | null>(null)
  const fabricRef = useRef<Canvas | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const cropRectRef = useRef<Rect | null>(null)
  const cropTargetRef = useRef<FabricImage | null>(null)
  const isRestoringRef = useRef(false)

  const { pushState, undo, redo, reset: resetHistory, canUndo, canRedo } = useHistory()

  const [activeTool, setActiveTool] = useState<ToolId>('upload')
  const [projectId, setProjectId] = useState<string>(() => uid('proj'))
  const [projectName, setProjectName] = useState('my_emote')
  const [projectCategory, setProjectCategory] = useState<EmojiCategory>('Memes')
  const [projectTags, setProjectTags] = useState('')
  const [hasUnsaved, setHasUnsaved] = useState(false)

  const [canvasBgMode, setCanvasBgMode] = useState<CanvasBgMode>('transparent')
  const [canvasBgColor, setCanvasBgColor] = useState('#313338')
  const [zoom, setZoom] = useState(0.9)

  const [layers, setLayers] = useState<LayerItem[]>([])
  const [selected, setSelected] = useState<SelectedProps | null>(null)
  const [isCropping, setIsCropping] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [isRemovingBg, setIsRemovingBg] = useState(false)
  const [bgRemoveMessage, setBgRemoveMessage] = useState<string | null>(null)
  const [isDragOverlay, setIsDragOverlay] = useState(false)

  const [previewOpen, setPreviewOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null)

  const [projects, setProjects] = useState<ProjectRecord[]>([])
  const [variations, setVariations] = useState<VariationSnapshot[]>([])
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const notify = useCallback((kind: ToastMessage['kind'], text: string) => {
    const id = uid('toast')
    setToasts((prev) => [...prev.slice(-3), { id, kind, text }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4200)
  }, [])

  const serializeCanvas = useCallback((): string => {
    const c = fabricRef.current
    if (!c) return '{}'
    const json = c.toObject(CUSTOM_PROPS) as Record<string, unknown>
    return JSON.stringify(json)
  }, [])

  const extractSelectedProps = useCallback((obj: FabricObject | null | undefined): SelectedProps | null => {
    if (!obj || (obj as TaggedObject).efIsCropRect) return null
    const tagged = obj as TaggedObject
    const type: LayerItem['type'] = tagged.efType || (obj instanceof Textbox ? 'text' : obj instanceof FabricImage ? 'image' : 'shape')
    const base: SelectedProps = {
      id: tagged.efId || '',
      type,
      name: tagged.efName || type,
      left: obj.left ?? CANVAS_SIZE / 2,
      top: obj.top ?? CANVAS_SIZE / 2,
      scaleX: obj.scaleX ?? 1,
      scaleY: obj.scaleY ?? 1,
      angle: obj.angle ?? 0,
      opacity: obj.opacity ?? 1,
      flipX: Boolean(obj.flipX),
      flipY: Boolean(obj.flipY),
      fill: typeof obj.fill === 'string' ? obj.fill : '#ffffff',
      stroke: typeof obj.stroke === 'string' ? obj.stroke : '#000000',
      strokeWidth: obj.strokeWidth ?? 0,
    }

    if (obj instanceof Textbox) {
      base.text = obj.text
      base.fontFamily = obj.fontFamily
      base.fontSize = obj.fontSize
      base.fontWeight = String(obj.fontWeight ?? '700')
      base.charSpacing = obj.charSpacing ?? 0
      base.textAlign = (obj.textAlign as 'left' | 'center' | 'right') || 'center'
      const sh = obj.shadow as Shadow | null
      base.shadowColor = sh?.color || '#000000'
      base.shadowBlur = sh?.blur ?? 0
      base.shadowOffsetY = sh?.offsetY ?? 3
    }

    if (obj instanceof FabricImage) {
      const fList = obj.filters || []
      const br = fList.find((f) => f instanceof filters.Brightness) as filters.Brightness | undefined
      const ct = fList.find((f) => f instanceof filters.Contrast) as filters.Contrast | undefined
      const st = fList.find((f) => f instanceof filters.Saturation) as filters.Saturation | undefined
      const px = fList.find((f) => f instanceof filters.Pixelate) as filters.Pixelate | undefined
      base.brightness = br?.brightness ?? 0
      base.contrast = ct?.contrast ?? 0
      base.saturation = st?.saturation ?? 0
      base.pixelate = px?.blocksize ?? 1
    }

    return base
  }, [])

  const syncUiFromCanvas = useCallback(
    (recordHistory = false) => {
      const c = fabricRef.current
      if (!c) return
      const objs = c.getObjects().filter((o) => !(o as TaggedObject).efIsCropRect)
      const items: LayerItem[] = objs.map((obj, idx) => {
        const t = obj as TaggedObject
        if (!t.efId) t.efId = uid('layer')
        if (!t.efType) {
          t.efType = obj instanceof Textbox ? 'text' : obj instanceof FabricImage ? 'image' : 'shape'
        }
        if (!t.efName) {
          t.efName = obj instanceof Textbox ? (obj.text || 'Text').slice(0, 18) : t.efType
        }
        return {
          id: t.efId,
          name: t.efName,
          type: t.efType,
          visible: obj.visible !== false,
          locked: Boolean(t.efLocked),
          index: idx,
        }
      })
      setLayers(items)
      setSelected(extractSelectedProps(c.getActiveObject()))
      if (recordHistory && !isRestoringRef.current) {
        pushState(serializeCanvas())
        setHasUnsaved(true)
      }
    },
    [extractSelectedProps, pushState, serializeCanvas]
  )

  const renderCleanDataUrl = useCallback(
    (includeBg = canvasBgMode === 'solid'): string | null => {
      const c = fabricRef.current
      if (!c) return null
      const prevBg = c.backgroundColor
      const cropRect = cropRectRef.current
      const prevCropVis = cropRect?.visible
      if (cropRect) cropRect.visible = false
      const prevActive = c.getActiveObject()
      c.discardActiveObject()
      c.backgroundColor = includeBg ? canvasBgColor : ''
      c.renderAll()
      const dataUrl = c.toDataURL({ format: 'png', multiplier: 1 })
      c.backgroundColor = prevBg
      if (cropRect && prevCropVis !== undefined) cropRect.visible = prevCropVis
      if (prevActive) c.setActiveObject(prevActive)
      c.renderAll()
      return dataUrl
    },
    [canvasBgColor, canvasBgMode]
  )

  // Initialize Fabric.js canvas once
  useEffect(() => {
    if (!canvasElRef.current) return
    const c = new Canvas(canvasElRef.current, {
      width: CANVAS_SIZE,
      height: CANVAS_SIZE,
      preserveObjectStacking: true,
      selectionColor: 'rgba(88, 101, 242, 0.16)',
      selectionBorderColor: '#5865f2',
      selectionLineWidth: 2,
    })

    // Subtle crisp Discord-style transform controls
    FabricObject.ownDefaults.cornerColor = '#ffffff'
    FabricObject.ownDefaults.cornerStrokeColor = '#5865f2'
    FabricObject.ownDefaults.borderColor = '#5865f2'
    FabricObject.ownDefaults.cornerSize = 10
    FabricObject.ownDefaults.transparentCorners = false

    fabricRef.current = c
    resetHistory(JSON.stringify(c.toObject(CUSTOM_PROPS)))

    const onSelect = () => setSelected(extractSelectedProps(c.getActiveObject()))
    const onClear = () => setSelected(null)
    const onModified = () => syncUiFromCanvas(true)

    c.on('selection:created', onSelect)
    c.on('selection:updated', onSelect)
    c.on('selection:cleared', onClear)
    c.on('object:modified', onModified)
    c.on('text:changed', () => syncUiFromCanvas(true))

    return () => {
      c.dispose()
      fabricRef.current = null
    }
  }, [extractSelectedProps, resetHistory, syncUiFromCanvas])

  // Load saved IndexedDB projects on mount
  useEffect(() => {
    getAllProjects()
      .then(setProjects)
      .catch(() => {})
  }, [])

  // Sync canvas background color
  useEffect(() => {
    const c = fabricRef.current
    if (!c) return
    c.backgroundColor = canvasBgMode === 'solid' ? canvasBgColor : ''
    c.renderAll()
  }, [canvasBgMode, canvasBgColor])

  const findById = (id: string): TaggedObject | undefined => {
    const c = fabricRef.current
    if (!c) return undefined
    return c.getObjects().find((o) => (o as TaggedObject).efId === id) as TaggedObject | undefined
  }

  const addImageFromDataUrl = useCallback(
    async (dataUrl: string, name: string, type: LayerItem['type'] = 'image') => {
      const c = fabricRef.current
      if (!c) return
      const img = await FabricImage.fromURL(dataUrl, { crossOrigin: 'anonymous' })
      const w = img.width || 256
      const h = img.height || 256
      const targetMax = type === 'sticker' ? 240 : 400
      const scale = Math.min(targetMax / w, targetMax / h, 2)

      img.set({
        left: CANVAS_SIZE / 2,
        top: CANVAS_SIZE / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
      })
      const tagged = img as TaggedObject
      tagged.efId = uid('img')
      tagged.efName = name
      tagged.efType = type

      c.add(img)
      c.setActiveObject(img)
      c.renderAll()
      syncUiFromCanvas(true)
    },
    [syncUiFromCanvas]
  )

  const handleImportFiles = useCallback(
    async (files: FileList | File[]) => {
      setIsImporting(true)
      try {
        for (const file of Array.from(files)) {
          const imported = await processImageFile(file)
          await addImageFromDataUrl(imported.dataUrl, imported.name, 'image')
          if (imported.isAnimatedGifWarning) {
            notify('warning', 'Animated GIF imported as a static frame (animated export is not yet enabled).')
          } else if (imported.wasResized) {
            notify('info', `"${imported.name}" was resized to ${imported.width}×${imported.height}px for smooth editing.`)
          } else {
            notify('success', `Added "${imported.name}" to canvas.`)
          }
        }
        setActiveTool('select')
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Failed to import image.')
      } finally {
        setIsImporting(false)
      }
    },
    [addImageFromDataUrl, notify]
  )

  const handleImportUrl = useCallback(
    async (url: string) => {
      setIsImporting(true)
      try {
        const imported = await processImageUrl(url)
        await addImageFromDataUrl(imported.dataUrl, imported.name, 'image')
        notify('success', 'Imported image from URL.')
        setActiveTool('select')
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'URL import failed.')
      } finally {
        setIsImporting(false)
      }
    },
    [addImageFromDataUrl, notify]
  )

  // Global clipboard paste support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      const items = e.clipboardData?.items
      if (!items) return
      const imageFiles: File[] = []
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile()
          if (f) imageFiles.push(f)
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault()
        void handleImportFiles(imageFiles)
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [handleImportFiles])

  // Undo / Redo helpers
  const restoreJson = useCallback(
    async (json: string | null) => {
      const c = fabricRef.current
      if (!c || !json) return
      isRestoringRef.current = true
      try {
        await c.loadFromJSON(JSON.parse(json))
        c.backgroundColor = canvasBgMode === 'solid' ? canvasBgColor : ''
        c.renderAll()
        syncUiFromCanvas(false)
      } finally {
        isRestoringRef.current = false
      }
    },
    [canvasBgColor, canvasBgMode, syncUiFromCanvas]
  )

  const handleUndo = useCallback(() => {
    void restoreJson(undo())
  }, [restoreJson, undo])

  const handleRedo = useCallback(() => {
    void restoreJson(redo())
  }, [restoreJson, redo])

  const handleDeleteSelected = useCallback(() => {
    const c = fabricRef.current
    if (!c) return
    const active = c.getActiveObject()
    if (!active) return
    c.remove(active)
    c.discardActiveObject()
    c.renderAll()
    syncUiFromCanvas(true)
  }, [syncUiFromCanvas])

  const handleDuplicateSelected = useCallback(async () => {
    const c = fabricRef.current
    if (!c) return
    const active = c.getActiveObject()
    if (!active) return
    const cloned = (await active.clone()) as TaggedObject
    const orig = active as TaggedObject
    cloned.efId = uid('dup')
    cloned.efName = `${orig.efName || 'Layer'} copy`
    cloned.efType = orig.efType
    cloned.set({ left: (active.left ?? 256) + 22, top: (active.top ?? 256) + 22 })
    c.add(cloned)
    c.setActiveObject(cloned)
    c.renderAll()
    syncUiFromCanvas(true)
  }, [syncUiFromCanvas])

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      const inField = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')
      const activeObj = fabricRef.current?.getActiveObject()
      const editingText = activeObj instanceof Textbox && activeObj.isEditing

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !inField && !editingText) {
        e.preventDefault()
        handleUndo()
      } else if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        if (!inField && !editingText) {
          e.preventDefault()
          handleRedo()
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        setSaveDialogOpen(true)
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && !inField && !editingText) {
        e.preventDefault()
        void handleDuplicateSelected()
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && !inField && !editingText) {
        if (activeObj) {
          e.preventDefault()
          handleDeleteSelected()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleDeleteSelected, handleDuplicateSelected, handleRedo, handleUndo])

  // Add Text
  const handleAddText = useCallback(
    (text: string, preset?: TypographyPreset, position: 'center' | 'top' | 'bottom' = 'center') => {
      const c = fabricRef.current
      if (!c) return
      const p = preset || TYPOGRAPHY_PRESETS[0]
      const y = position === 'top' ? 68 : position === 'bottom' ? CANVAS_SIZE - 68 : CANVAS_SIZE / 2
      const box = new Textbox(text, {
        left: CANVAS_SIZE / 2,
        top: y,
        originX: 'center',
        originY: 'center',
        width: 440,
        fontFamily: p.fontFamily,
        fontSize: p.fontSize,
        fontWeight: p.fontWeight,
        fill: p.fill,
        stroke: p.stroke,
        strokeWidth: p.strokeWidth,
        paintFirst: 'stroke',
        charSpacing: p.charSpacing,
        textAlign: 'center',
        shadow: new Shadow({
          color: p.shadowColor,
          blur: p.shadowBlur,
          offsetX: 0,
          offsetY: p.shadowOffsetY,
        }),
      })
      const tagged = box as TaggedObject
      tagged.efId = uid('txt')
      tagged.efName = text.slice(0, 18)
      tagged.efType = 'text'
      c.add(box)
      c.setActiveObject(box)
      c.renderAll()
      syncUiFromCanvas(true)
    },
    [syncUiFromCanvas]
  )

  const handleAddMemePair = (top: string, bottom: string) => {
    if (top.trim()) handleAddText(top.trim(), TYPOGRAPHY_PRESETS[0], 'top')
    if (bottom.trim()) handleAddText(bottom.trim(), TYPOGRAPHY_PRESETS[0], 'bottom')
  }

  // Add Unicode Emoji as editable text layer
  const handleAddUnicodeEmoji = (emoji: string) => {
    const c = fabricRef.current
    if (!c) return
    const box = new Textbox(emoji, {
      left: CANVAS_SIZE / 2,
      top: CANVAS_SIZE / 2,
      originX: 'center',
      originY: 'center',
      width: 240,
      fontSize: 160,
      textAlign: 'center',
      fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',
    })
    const tagged = box as TaggedObject
    tagged.efId = uid('emo')
    tagged.efName = `Emoji ${emoji}`
    tagged.efType = 'emoji'
    c.add(box)
    c.setActiveObject(box)
    c.renderAll()
    syncUiFromCanvas(true)
  }

  // Add Shape
  const handleAddShape = (kind: ShapeKind, fill: string, stroke: string, strokeWidth: number) => {
    const c = fabricRef.current
    if (!c) return
    let shape: FabricObject
    const common = {
      left: CANVAS_SIZE / 2,
      top: CANVAS_SIZE / 2,
      originX: 'center' as const,
      originY: 'center' as const,
      fill,
      stroke,
      strokeWidth,
    }
    switch (kind) {
      case 'circle':
        shape = new Circle({ ...common, radius: 110 })
        break
      case 'rounded':
        shape = new Rect({ ...common, width: 220, height: 220, rx: 40, ry: 40 })
        break
      case 'rect':
        shape = new Rect({ ...common, width: 220, height: 220 })
        break
      case 'triangle':
        shape = new Triangle({ ...common, width: 220, height: 200 })
        break
      case 'star':
        shape = new Polygon(starPoints(120, 52, 5), { ...common })
        break
      case 'heart':
        shape = new Path(
          'M 0 38 C 0 38 -56 2 -56 -32 A 28 28 0 0 1 0 -46 A 28 28 0 0 1 56 -32 C 56 2 0 38 0 38 Z',
          { ...common, scaleX: 2.1, scaleY: 2.1 }
        )
        break
    }
    const tagged = shape as TaggedObject
    tagged.efId = uid('shp')
    tagged.efName = kind.charAt(0).toUpperCase() + kind.slice(1)
    tagged.efType = 'shape'
    c.add(shape)
    c.setActiveObject(shape)
    c.renderAll()
    syncUiFromCanvas(true)
  }

  // Update selected element properties
  const handleUpdateProp = useCallback(
    (patch: Partial<SelectedProps>) => {
      const c = fabricRef.current
      if (!c) return
      const active = c.getActiveObject()
      if (!active) return

      const generalKeys: Array<keyof SelectedProps> = [
        'scaleX',
        'scaleY',
        'angle',
        'opacity',
        'flipX',
        'flipY',
        'fill',
        'stroke',
        'strokeWidth',
      ]
      for (const k of generalKeys) {
        if (patch[k] !== undefined) {
          active.set(k, patch[k] as never)
        }
      }

      if (active instanceof Textbox) {
        if (patch.text !== undefined) {
          active.set('text', patch.text)
          ;(active as TaggedObject).efName = patch.text.slice(0, 18) || 'Text'
        }
        if (patch.fontFamily !== undefined) active.set('fontFamily', patch.fontFamily)
        if (patch.fontSize !== undefined) active.set('fontSize', patch.fontSize)
        if (patch.fontWeight !== undefined) active.set('fontWeight', patch.fontWeight)
        if (patch.charSpacing !== undefined) active.set('charSpacing', patch.charSpacing)
        if (patch.textAlign !== undefined) active.set('textAlign', patch.textAlign)
        if (patch.shadowBlur !== undefined || patch.shadowColor !== undefined) {
          const prev = active.shadow as Shadow | null
          const blur = patch.shadowBlur ?? prev?.blur ?? 0
          active.set(
            'shadow',
            blur > 0
              ? new Shadow({
                  color: patch.shadowColor ?? prev?.color ?? '#000000',
                  blur,
                  offsetX: 0,
                  offsetY: patch.shadowOffsetY ?? prev?.offsetY ?? 3,
                })
              : null
          )
        }
      }

      if (
        active instanceof FabricImage &&
        (patch.brightness !== undefined ||
          patch.contrast !== undefined ||
          patch.saturation !== undefined ||
          patch.pixelate !== undefined)
      ) {
        const cur = extractSelectedProps(active)
        const br = patch.brightness ?? cur?.brightness ?? 0
        const ct = patch.contrast ?? cur?.contrast ?? 0
        const st = patch.saturation ?? cur?.saturation ?? 0
        const px = patch.pixelate ?? cur?.pixelate ?? 1

        const nextFilters = []
        if (br !== 0) nextFilters.push(new filters.Brightness({ brightness: br }))
        if (ct !== 0) nextFilters.push(new filters.Contrast({ contrast: ct }))
        if (st !== 0) nextFilters.push(new filters.Saturation({ saturation: st }))
        if (px > 1) nextFilters.push(new filters.Pixelate({ blocksize: px }))
        active.filters = nextFilters
        active.applyFilters()
      }

      active.setCoords()
      c.renderAll()
      syncUiFromCanvas(true)
    },
    [extractSelectedProps, syncUiFromCanvas]
  )

  // Crop & Mask operations
  const handleStartFreeformCrop = () => {
    const c = fabricRef.current
    if (!c) return
    const active = c.getActiveObject()
    if (!(active instanceof FabricImage)) {
      notify('warning', 'Select an image layer to crop.')
      return
    }
    if (cropRectRef.current) c.remove(cropRectRef.current)
    cropTargetRef.current = active
    const bounds = active.getBoundingRect()
    const rect = new Rect({
      left: bounds.left + bounds.width / 2,
      top: bounds.top + bounds.height / 2,
      width: Math.max(40, bounds.width * 0.8),
      height: Math.max(40, bounds.height * 0.8),
      originX: 'center',
      originY: 'center',
      fill: 'rgba(88, 101, 242, 0.14)',
      stroke: '#5865f2',
      strokeWidth: 3,
      strokeDashArray: [8, 6],
      hasRotatingPoint: false,
      lockRotation: true,
    })
    ;(rect as TaggedObject).efIsCropRect = true
    cropRectRef.current = rect
    c.add(rect)
    c.setActiveObject(rect)
    c.renderAll()
    setIsCropping(true)
  }

  const handleCancelCrop = () => {
    const c = fabricRef.current
    if (!c) return
    if (cropRectRef.current) {
      c.remove(cropRectRef.current)
      cropRectRef.current = null
    }
    if (cropTargetRef.current) {
      c.setActiveObject(cropTargetRef.current)
      cropTargetRef.current = null
    }
    c.renderAll()
    setIsCropping(false)
  }

  const handleApplyCrop = async () => {
    const c = fabricRef.current
    const rect = cropRectRef.current
    const target = cropTargetRef.current
    if (!c || !rect || !target) return

    const rBounds = rect.getBoundingRect()
    c.remove(rect)
    cropRectRef.current = null

    // Render target alone, crop region, replace image cleanly
    const prevVisibility = c.getObjects().map((o) => ({ o, vis: o.visible }))
    c.getObjects().forEach((o) => {
      o.visible = o === target
    })
    const prevBg = c.backgroundColor
    c.backgroundColor = ''
    c.discardActiveObject()
    c.renderAll()

    const croppedUrl = c.toDataURL({
      format: 'png',
      left: Math.max(0, rBounds.left),
      top: Math.max(0, rBounds.top),
      width: Math.max(16, Math.min(CANVAS_SIZE, rBounds.width)),
      height: Math.max(16, Math.min(CANVAS_SIZE, rBounds.height)),
      multiplier: 2,
    })

    prevVisibility.forEach(({ o, vis }) => {
      o.visible = vis
    })
    c.backgroundColor = prevBg

    const oldName = (target as TaggedObject).efName || 'Cropped'
    c.remove(target)
    cropTargetRef.current = null
    setIsCropping(false)

    await addImageFromDataUrl(croppedUrl, `${oldName} (crop)`, 'image')
    notify('success', 'Applied freeform crop.')
  }

  const handleApplyPresetCrop = (preset: '1:1' | '4:3' | '3:4' | 'circle' | 'rounded') => {
    const c = fabricRef.current
    const active = c?.getActiveObject()
    if (!c || !(active instanceof FabricImage)) return
    const w = active.width || 200
    const h = active.height || 200
    const minSide = Math.min(w, h)

    if (preset === 'circle') {
      active.set('clipPath', new Circle({ radius: minSide / 2, originX: 'center', originY: 'center' }))
    } else if (preset === 'rounded') {
      active.set(
        'clipPath',
        new Rect({
          width: w,
          height: h,
          rx: minSide * 0.2,
          ry: minSide * 0.2,
          originX: 'center',
          originY: 'center',
        })
      )
    } else if (preset === '1:1') {
      active.set(
        'clipPath',
        new Rect({ width: minSide, height: minSide, originX: 'center', originY: 'center' })
      )
    } else if (preset === '4:3') {
      const cw = w / h > 4 / 3 ? h * (4 / 3) : w
      const ch = cw * (3 / 4)
      active.set('clipPath', new Rect({ width: cw, height: ch, originX: 'center', originY: 'center' }))
    } else {
      const ch = h / w > 4 / 3 ? w * (4 / 3) : h
      const cw = ch * (3 / 4)
      active.set('clipPath', new Rect({ width: cw, height: ch, originX: 'center', originY: 'center' }))
    }
    c.renderAll()
    syncUiFromCanvas(true)
    notify('success', `Applied ${preset} crop mask.`)
  }

  const handleResetCrop = () => {
    const c = fabricRef.current
    const active = c?.getActiveObject()
    if (!c || !(active instanceof FabricImage)) return
    active.set('clipPath', undefined)
    c.renderAll()
    syncUiFromCanvas(true)
  }

  const handleFitToCanvas = () => {
    const c = fabricRef.current
    const active = c?.getActiveObject()
    if (!c || !active) return
    const w = active.width || 100
    const h = active.height || 100
    const scale = Math.min((CANVAS_SIZE * 0.92) / w, (CANVAS_SIZE * 0.92) / h)
    active.set({ left: CANVAS_SIZE / 2, top: CANVAS_SIZE / 2, scaleX: scale, scaleY: scale })
    active.setCoords()
    c.renderAll()
    syncUiFromCanvas(true)
  }

  // Local Background Removal
  const getSelectedImageDataUrl = (): string | null => {
    const active = fabricRef.current?.getActiveObject()
    if (!(active instanceof FabricImage)) return null
    const el = active.getElement() as HTMLImageElement | HTMLCanvasElement
    const off = document.createElement('canvas')
    off.width = el instanceof HTMLImageElement ? el.naturalWidth || el.width : el.width
    off.height = el instanceof HTMLImageElement ? el.naturalHeight || el.height : el.height
    const ctx = off.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(el, 0, 0, off.width, off.height)
    return off.toDataURL('image/png')
  }

  const handleAutoSampleColor = async (): Promise<string | null> => {
    const url = getSelectedImageDataUrl()
    if (!url) return null
    return sampleCornerHex(url)
  }

  const handleApplyBgRemoval = async (options: {
    targetHex: string
    tolerance: number
    feather: number
    contiguous: boolean
    autoDetectEdge: boolean
  }) => {
    const c = fabricRef.current
    const active = c?.getActiveObject()
    if (!c || !(active instanceof FabricImage)) return
    const url = getSelectedImageDataUrl()
    if (!url) return

    setIsRemovingBg(true)
    setBgRemoveMessage(null)
    try {
      const res = await removeBackgroundLocal(url, options)
      const replacement = await FabricImage.fromURL(res.dataUrl, { crossOrigin: 'anonymous' })
      replacement.set({
        left: active.left,
        top: active.top,
        originX: active.originX,
        originY: active.originY,
        scaleX: active.scaleX,
        scaleY: active.scaleY,
        angle: active.angle,
        flipX: active.flipX,
        flipY: active.flipY,
        opacity: active.opacity,
        clipPath: active.clipPath,
      })
      const tagged = replacement as TaggedObject
      tagged.efId = (active as TaggedObject).efId || uid('img')
      tagged.efName = (active as TaggedObject).efName || 'Image'
      tagged.efType = 'image'
      const idx = c.getObjects().indexOf(active)
      c.remove(active)
      c.insertAt(idx >= 0 ? idx : 0, replacement)
      c.setActiveObject(replacement)
      c.renderAll()
      syncUiFromCanvas(true)
      setBgRemoveMessage(`Removed ~${res.removedPercent}% matching ${res.detectedHex}.`)
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Background removal failed.')
    } finally {
      setIsRemovingBg(false)
    }
  }

  // Layer actions
  const handleSelectLayer = (id: string) => {
    const c = fabricRef.current
    const obj = findById(id)
    if (!c || !obj) return
    c.setActiveObject(obj)
    c.renderAll()
    setSelected(extractSelectedProps(obj))
  }

  const handleToggleVisible = (id: string) => {
    const obj = findById(id)
    if (!obj || !fabricRef.current) return
    obj.visible = obj.visible === false
    fabricRef.current.renderAll()
    syncUiFromCanvas(true)
  }

  const handleToggleLock = (id: string) => {
    const obj = findById(id)
    if (!obj || !fabricRef.current) return
    const nextLocked = !obj.efLocked
    obj.efLocked = nextLocked
    obj.set({
      selectable: !nextLocked,
      evented: !nextLocked,
      lockMovementX: nextLocked,
      lockMovementY: nextLocked,
    })
    if (nextLocked) fabricRef.current.discardActiveObject()
    fabricRef.current.renderAll()
    syncUiFromCanvas(true)
  }

  const handleMoveUp = (id: string) => {
    const obj = findById(id)
    if (!obj || !fabricRef.current) return
    fabricRef.current.bringObjectForward(obj)
    fabricRef.current.renderAll()
    syncUiFromCanvas(true)
  }

  const handleMoveDown = (id: string) => {
    const obj = findById(id)
    if (!obj || !fabricRef.current) return
    fabricRef.current.sendObjectBackwards(obj)
    fabricRef.current.renderAll()
    syncUiFromCanvas(true)
  }

  const handleDuplicateLayer = async (id: string) => {
    const obj = findById(id)
    if (!obj || !fabricRef.current) return
    fabricRef.current.setActiveObject(obj)
    await handleDuplicateSelected()
  }

  const handleDeleteLayer = (id: string) => {
    const obj = findById(id)
    if (!obj || !fabricRef.current) return
    fabricRef.current.remove(obj)
    fabricRef.current.renderAll()
    syncUiFromCanvas(true)
  }

  // Save & Load Projects (IndexedDB)
  const handleConfirmSave = async () => {
    const thumb = renderCleanDataUrl(canvasBgMode === 'solid')
    if (!thumb) return
    const record: ProjectRecord = {
      id: projectId,
      name: projectName.trim() || 'my_emote',
      category: projectCategory,
      tags: projectTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      isFavorite: projects.find((p) => p.id === projectId)?.isFavorite ?? false,
      canvasBgMode,
      canvasBgColor,
      canvasJson: serializeCanvas(),
      thumbnail: thumb,
      createdAt: projects.find((p) => p.id === projectId)?.createdAt ?? Date.now(),
      updatedAt: Date.now(),
    }
    await saveProject(record)
    setProjects(await getAllProjects())
    setHasUnsaved(false)
    setSaveDialogOpen(false)
    notify('success', `Saved "${record.name}" to your local library.`)
  }

  const handleOpenProject = async (project: ProjectRecord) => {
    setProjectId(project.id)
    setProjectName(project.name)
    setProjectCategory(project.category)
    setProjectTags(project.tags.join(', '))
    setCanvasBgMode(project.canvasBgMode)
    setCanvasBgColor(project.canvasBgColor)
    await restoreJson(project.canvasJson)
    resetHistory(project.canvasJson)
    setHasUnsaved(false)
    notify('info', `Opened "${project.name}".`)
  }

  const handleNewProject = () => {
    const c = fabricRef.current
    if (!c) return
    c.clear()
    c.backgroundColor = ''
    c.renderAll()
    setCanvasBgMode('transparent')
    setProjectId(uid('proj'))
    setProjectName('new_emote')
    setProjectTags('')
    setHasUnsaved(false)
    resetHistory(serializeCanvas())
    syncUiFromCanvas(false)
    notify('info', 'Started a fresh blank canvas.')
  }

  const handleCaptureVariation = () => {
    const url = renderCleanDataUrl(canvasBgMode === 'solid')
    if (!url) return
    setVariations((prev) => [
      ...prev.slice(-7),
      {
        id: uid('var'),
        label: `${projectName} #${prev.length + 1}`,
        dataUrl: url,
        createdAt: Date.now(),
      },
    ])
    notify('success', 'Captured snapshot for side-by-side comparison.')
  }

  const handleOpenPreview = () => {
    setPreviewDataUrl(renderCleanDataUrl(canvasBgMode === 'solid'))
    setPreviewOpen(true)
  }

  const handleOpenExport = () => {
    setPreviewDataUrl(renderCleanDataUrl(false))
    setExportOpen(true)
  }

  return (
    <div
      className="flex h-screen flex-col overflow-hidden bg-bg-base text-text-primary"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault()
          setIsDragOverlay(true)
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDragOverlay(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setIsDragOverlay(false)
        if (e.dataTransfer.files?.length) {
          void handleImportFiles(e.dataTransfer.files)
        }
      }}
    >
      {/* Hidden quick import file picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            void handleImportFiles(e.target.files)
            e.target.value = ''
          }
        }}
      />

      {/* Drag & drop overlay */}
      {isDragOverlay && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-accent/20 backdrop-blur-[2px]">
          <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-accent bg-bg-panel/95 px-10 py-8 shadow-2xl">
            <UploadCloud className="h-10 w-10 text-accent" />
            <div className="text-base font-semibold text-text-primary">Drop image to add layer</div>
          </div>
        </div>
      )}

      {/* Top Toolbar */}
      <TopToolbar
        projectName={projectName}
        onProjectNameChange={(name) => {
          setProjectName(name)
          setHasUnsaved(true)
        }}
        canUndo={canUndo}
        canRedo={canRedo}
        hasUnsaved={hasUnsaved}
        onNew={handleNewProject}
        onImportClick={() => fileInputRef.current?.click()}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSave={() => setSaveDialogOpen(true)}
        onOpenLibrary={() => setLibraryOpen(true)}
        onOpenPreview={handleOpenPreview}
        onOpenExport={handleOpenExport}
        onSnapshotVariation={handleCaptureVariation}
      />

      {/* Main Studio Workspace */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* Left Tool Rail */}
        <LeftToolRail activeTool={activeTool} onSelectTool={setActiveTool} />

        {/* Contextual Tool Drawer */}
        {activeTool !== 'select' && (
          <aside className="max-h-[38vh] w-full shrink-0 overflow-y-auto border-b border-border-subtle bg-bg-panel p-3.5 md:max-h-none md:w-[272px] md:border-b-0 md:border-r">
            {activeTool === 'upload' && (
              <UploadPanel
                onFilesSelected={(f) => void handleImportFiles(f)}
                onImportUrl={(u) => void handleImportUrl(u)}
                isBusy={isImporting}
              />
            )}
            {activeTool === 'crop' && (
              <CropPanel
                hasSelectedImage={selected?.type === 'image'}
                isCropping={isCropping}
                onStartFreeformCrop={handleStartFreeformCrop}
                onApplyCrop={() => void handleApplyCrop()}
                onCancelCrop={handleCancelCrop}
                onApplyPresetCrop={handleApplyPresetCrop}
                onResetCrop={handleResetCrop}
                onFitToCanvas={handleFitToCanvas}
              />
            )}
            {activeTool === 'text' && (
              <TextPanel onAddText={handleAddText} onAddMemePair={handleAddMemePair} />
            )}
            {activeTool === 'stickers' && (
              <StickersPanel
                onAddUnicodeEmoji={handleAddUnicodeEmoji}
                onAddSvgSticker={(name, url) => void addImageFromDataUrl(url, name, 'sticker')}
              />
            )}
            {activeTool === 'shapes' && <ShapesPanel onAddShape={handleAddShape} />}
            {activeTool === 'bg-remove' && (
              <BgRemovalPanel
                hasSelectedImage={selected?.type === 'image'}
                isProcessing={isRemovingBg}
                lastResult={bgRemoveMessage}
                onAutoSampleColor={handleAutoSampleColor}
                onApplyRemoval={(opts) => void handleApplyBgRemoval(opts)}
              />
            )}
            {activeTool === 'ai' && (
              <AiStudioPanel
                onSendImageToCanvas={(url, label) => {
                  void addImageFromDataUrl(url, label, 'image')
                  notify('success', `Added "${label}" to canvas.`)
                }}
                onSaveVariation={(url, label) => {
                  setVariations((prev) => [
                    ...prev.slice(-7),
                    { id: uid('var'), label, dataUrl: url, createdAt: Date.now() },
                  ])
                  notify('info', 'Added generated result to Discord Preview comparison.')
                }}
              />
            )}
          </aside>
        )}

        {/* Center Editing Canvas Stage */}
        <main className="studio-backdrop relative flex min-h-[340px] flex-1 flex-col items-center justify-center overflow-auto p-6">
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            className="transition-transform duration-100"
          >
            <div
              className={`overflow-hidden rounded-lg border border-border-strong shadow-2xl ${
                canvasBgMode === 'transparent' ? 'checkerboard' : ''
              }`}
            >
              <canvas ref={canvasElRef} />
            </div>
          </div>

          {/* Empty state quick hint overlaid politely when canvas has 0 layers */}
          {layers.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="rounded-xl border border-border-strong/70 bg-bg-panel/85 px-5 py-3 text-center backdrop-blur-xs">
                <div className="text-xs font-semibold text-text-primary">512 × 512 Square Canvas</div>
                <div className="mt-0.5 text-[11px] text-text-muted">
                  Drop an image, paste with Ctrl+V, or add text &amp; stickers
                </div>
              </div>
            </div>
          )}

          {/* Floating Zoom Bar */}
          <div className="fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border-strong bg-bg-panel/95 px-2.5 py-1 shadow-xl backdrop-blur-sm md:absolute">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(2))))}
              className="rounded-full p-1 text-text-secondary hover:bg-bg-hover hover:text-text-primary"
              title="Zoom out"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-11 text-center font-mono text-[11px] font-medium text-text-primary">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(2))))}
              className="rounded-full p-1 text-text-secondary hover:bg-bg-hover hover:text-text-primary"
              title="Zoom in"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(0.9)}
              className="ml-0.5 rounded-full p-1 text-text-muted hover:bg-bg-hover hover:text-text-primary"
              title="Reset zoom"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </main>

        {/* Right Inspector & Layers Panel */}
        <div className="hidden h-full lg:flex">
          <RightInspector
            selected={selected}
            layers={layers}
            canvasBgMode={canvasBgMode}
            canvasBgColor={canvasBgColor}
            onCanvasBgModeChange={setCanvasBgMode}
            onCanvasBgColorChange={setCanvasBgColor}
            onUpdateProp={handleUpdateProp}
            onDuplicateSelected={() => void handleDuplicateSelected()}
            onDeleteSelected={handleDeleteSelected}
            onCenterSelected={() => {
              const obj = fabricRef.current?.getActiveObject()
              if (!obj || !fabricRef.current) return
              obj.set({ left: CANVAS_SIZE / 2, top: CANVAS_SIZE / 2 })
              obj.setCoords()
              fabricRef.current.renderAll()
              syncUiFromCanvas(true)
            }}
            onResetCanvas={handleNewProject}
            onSelectLayer={handleSelectLayer}
            onToggleVisible={handleToggleVisible}
            onToggleLock={handleToggleLock}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            onDuplicateLayer={(id) => void handleDuplicateLayer(id)}
            onDeleteLayer={handleDeleteLayer}
          />
        </div>
      </div>

      {/* Save Project Modal */}
      <Modal
        open={saveDialogOpen}
        title="Save to Personal Library"
        subtitle="Saves editable layers, text, and thumbnail in browser IndexedDB"
        onClose={() => setSaveDialogOpen(false)}
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Project Name</label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full rounded-md border border-border-strong bg-bg-base px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Category</label>
            <select
              value={projectCategory}
              onChange={(e) => setProjectCategory(e.target.value as EmojiCategory)}
              className="w-full rounded-md border border-border-strong bg-bg-base px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
            >
              {EMOJI_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={projectTags}
              onChange={(e) => setProjectTags(e.target.value)}
              placeholder="sus, telugu, college, reaction"
              className="w-full rounded-md border border-border-strong bg-bg-base px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSaveDialogOpen(false)}
              className="rounded-md bg-bg-elevated px-3.5 py-2 text-xs font-medium text-text-secondary hover:bg-bg-hover hover:text-text-primary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleConfirmSave()}
              className="rounded-md bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              Save Project
            </button>
          </div>
        </div>
      </Modal>

      {/* Discord Preview Modal */}
      <DiscordPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        previewDataUrl={previewDataUrl}
        emojiName={projectName}
        variations={variations}
        onCaptureVariation={handleCaptureVariation}
        onRemoveVariation={(id) => setVariations((prev) => prev.filter((v) => v.id !== id))}
      />

      {/* Export Modal */}
      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        sourceDataUrl={previewDataUrl}
        projectName={projectName}
        canvasBgMode={canvasBgMode}
        canvasBgColor={canvasBgColor}
      />

      {/* Library Modal */}
      <LibraryModal
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        projects={projects}
        onOpenProject={(p) => void handleOpenProject(p)}
        onDeleteProject={(id) => {
          void deleteProject(id).then(async () => {
            setProjects(await getAllProjects())
            notify('info', 'Deleted project from library.')
          })
        }}
        onToggleFavorite={(id) => {
          void toggleFavoriteProject(id).then(async () => {
            setProjects(await getAllProjects())
          })
        }}
        onRenameProject={(id, name) => {
          void renameProject(id, name).then(async () => {
            setProjects(await getAllProjects())
          })
        }}
        onNotify={notify}
      />

      {/* Toast Notifications */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs shadow-xl backdrop-blur-sm ${
              t.kind === 'success'
                ? 'border-success/40 bg-bg-panel/95 text-emerald-200'
                : t.kind === 'warning'
                ? 'border-warning/40 bg-bg-panel/95 text-amber-200'
                : t.kind === 'error'
                ? 'border-danger/40 bg-bg-panel/95 text-red-200'
                : 'border-accent/40 bg-bg-panel/95 text-text-primary'
            }`}
          >
            {t.kind === 'success' && <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />}
            {t.kind === 'warning' && <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />}
            {t.kind === 'error' && <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" />}
            {t.kind === 'info' && <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />}
            <span className="flex-1">{t.text}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="text-text-muted hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
