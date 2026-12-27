import JSZip from 'jszip'
import UPNG from 'upng-js'
import type { ExportFormat, ExportPreset, ExportSettings } from '../types/editor'

/**
 * Verified from Discord's official documentation (checked Dec 2026):
 * - Custom Emoji: 128x128 px recommended, max 256 KB (262,144 bytes)
 *   Source: https://discord.com/blog/beginners-guide-to-custom-emojis
 * - Custom Sticker: exact 320x320 px, max 512 KB (524,288 bytes), PNG for static
 *   Source: https://support.discord.com/hc/en-us/articles/4402687377815-Tips-for-Sticker-Creators-FAQ
 */
export const EXPORT_PRESETS: ExportPreset[] = [
  {
    id: 'discord-emoji',
    label: 'Discord Emoji',
    width: 128,
    height: 128,
    maxBytes: 256 * 1024,
    note: 'Verified official Discord recommendation: 128×128 px, max 256 KB.',
  },
  {
    id: 'discord-sticker',
    label: 'Discord Sticker',
    width: 320,
    height: 320,
    maxBytes: 512 * 1024,
    note: 'Verified official Discord spec: exact 320×320 px PNG, max 512 KB.',
  },
  {
    id: 'pfp-512',
    label: 'Square HD (512px)',
    width: 512,
    height: 512,
    maxBytes: 8 * 1024 * 1024,
    note: 'Great for Discord avatars, server icons, or sharing high-res memes.',
  },
  {
    id: 'custom',
    label: 'Custom Size',
    width: 256,
    height: 256,
    maxBytes: 512 * 1024,
    note: 'Configure custom square dimensions and file size limit.',
  },
]

export function sanitizeDiscordName(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32)
  return cleaned.length >= 2 ? cleaned : 'custom_emote'
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  return `${(kb / 1024).toFixed(2)} MB`
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Browser failed to encode image blob.'))
      },
      mime,
      quality
    )
  })
}

export interface RenderedExport {
  blob: Blob
  dataUrl: string
  width: number
  height: number
  sizeBytes: number
  format: ExportFormat
  fileName: string
  optimizedColors: number | null
  withinLimit: boolean
  warnings: string[]
}

export async function renderExportFromDataUrl(
  sourceDataUrl: string,
  settings: ExportSettings
): Promise<RenderedExport> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.crossOrigin = 'anonymous'
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('Failed to load rendered canvas image for export.'))
    el.src = sourceDataUrl
  })

  const outCanvas = document.createElement('canvas')
  outCanvas.width = settings.width
  outCanvas.height = settings.height
  const ctx = outCanvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context unavailable.')

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  if (settings.format === 'jpeg' || settings.includeBackground) {
    ctx.fillStyle = settings.backgroundColor || '#313338'
    ctx.fillRect(0, 0, settings.width, settings.height)
  }

  ctx.drawImage(img, 0, 0, settings.width, settings.height)

  const warnings: string[] = []
  let blob: Blob
  let optimizedColors: number | null = null

  if (settings.format === 'png') {
    // 1. Try lossless native PNG first
    blob = await canvasToBlob(outCanvas, 'image/png')

    // 2. If exceeding maxBytes and autoOptimizePng is enabled, use real UPNG palette quantization
    if (blob.size > settings.maxBytes && settings.autoOptimizePng) {
      const imageData = ctx.getImageData(0, 0, settings.width, settings.height)
      const colorSteps = [256, 128, 64, 32]
      for (const cnum of colorSteps) {
        const buffer = UPNG.encode(
          [imageData.data.buffer],
          settings.width,
          settings.height,
          cnum
        )
        const candidate = new Blob([buffer], { type: 'image/png' })
        if (candidate.size < blob.size) {
          blob = candidate
          optimizedColors = cnum
        }
        if (blob.size <= settings.maxBytes) break
      }
    }
  } else if (settings.format === 'webp') {
    blob = await canvasToBlob(outCanvas, 'image/webp', settings.quality)
    if (blob.size > settings.maxBytes && settings.quality > 0.4) {
      let q = settings.quality - 0.15
      while (q >= 0.4 && blob.size > settings.maxBytes) {
        blob = await canvasToBlob(outCanvas, 'image/webp', q)
        q -= 0.15
      }
    }
  } else {
    blob = await canvasToBlob(outCanvas, 'image/jpeg', settings.quality)
    warnings.push('JPEG does not support transparent backgrounds.')
  }

  const withinLimit = blob.size <= settings.maxBytes
  if (!withinLimit) {
    warnings.push(
      `File size (${formatBytes(blob.size)}) exceeds the configured limit of ${formatBytes(settings.maxBytes)}.`
    )
  }
  if (settings.presetId === 'discord-emoji' && (settings.width !== 128 || settings.height !== 128)) {
    warnings.push('Discord recommends 128×128 px for custom emojis.')
  }
  if (settings.presetId === 'discord-sticker' && (settings.width !== 320 || settings.height !== 320)) {
    warnings.push('Discord requires exact 320×320 px for custom stickers.')
  }

  const ext = settings.format === 'jpeg' ? 'jpg' : settings.format
  const safeBase = sanitizeDiscordName(settings.fileName)
  const fileName = `${safeBase}.${ext}`
  const dataUrl = URL.createObjectURL(blob)

  return {
    blob,
    dataUrl,
    width: settings.width,
    height: settings.height,
    sizeBytes: blob.size,
    format: settings.format,
    fileName,
    optimizedColors,
    withinLimit,
    warnings,
  }
}

export function triggerDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export async function exportBatchAsZip(
  items: Array<{ name: string; dataUrl: string }>,
  width: number,
  height: number,
  maxBytes: number,
  zipName = 'emoteforge-pack.zip'
): Promise<{ count: number; totalBytes: number; skippedWarnings: string[] }> {
  const zip = new JSZip()
  const usedNames = new Set<string>()
  const skippedWarnings: string[] = []
  let count = 0

  for (const item of items) {
    const rendered = await renderExportFromDataUrl(item.dataUrl, {
      presetId: width === 320 ? 'discord-sticker' : 'discord-emoji',
      width,
      height,
      maxBytes,
      format: 'png',
      fileName: item.name,
      quality: 0.92,
      autoOptimizePng: true,
      includeBackground: false,
      backgroundColor: '#313338',
    })

    let base = sanitizeDiscordName(item.name)
    let finalName = `${base}.png`
    let suffix = 2
    while (usedNames.has(finalName)) {
      finalName = `${base}_${suffix++}.png`
    }
    usedNames.add(finalName)

    if (!rendered.withinLimit) {
      skippedWarnings.push(`${finalName} (${formatBytes(rendered.sizeBytes)} > ${formatBytes(maxBytes)})`)
    }
    URL.revokeObjectURL(rendered.dataUrl)
    zip.file(finalName, rendered.blob)
    count++
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' })
  triggerDownload(zipBlob, zipName)
  return { count, totalBytes: zipBlob.size, skippedWarnings }
}
