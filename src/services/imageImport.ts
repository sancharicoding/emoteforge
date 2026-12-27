const ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
])

const MAX_FILE_BYTES = 20 * 1024 * 1024 // 20 MB input safety cap
const MAX_WORKING_DIMENSION = 1600

export interface ImportedImage {
  dataUrl: string
  name: string
  width: number
  height: number
  originalType: string
  wasResized: boolean
  isAnimatedGifWarning: boolean
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    if (!['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
      return `Unsupported file format (${file.type || ext || 'unknown'}). Use PNG, JPG, WebP, GIF, or SVG.`
    }
  }
  if (file.size > MAX_FILE_BYTES) {
    return `File "${file.name}" is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Max supported input is 20 MB.`
  }
  return null
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read image file.'))
    reader.readAsDataURL(file)
  })
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to decode image. The file may be corrupted or blocked by CORS.'))
    img.src = src
  })
}

export async function processImageFile(file: File): Promise<ImportedImage> {
  const error = validateImageFile(file)
  if (error) throw new Error(error)

  const rawDataUrl = await readFileAsDataUrl(file)
  const isGif = file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif')
  const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')

  // Preserve SVGs directly so they remain crisp vector assets
  if (isSvg) {
    return {
      dataUrl: rawDataUrl,
      name: file.name.replace(/\.[^.]+$/, '') || 'Sticker',
      width: 512,
      height: 512,
      originalType: file.type,
      wasResized: false,
      isAnimatedGifWarning: false,
    }
  }

  const img = await loadHtmlImage(rawDataUrl)
  const origW = img.naturalWidth || img.width
  const origH = img.naturalHeight || img.height

  if (origW === 0 || origH === 0) {
    throw new Error('Image has invalid zero dimensions.')
  }

  let targetW = origW
  let targetH = origH
  let wasResized = false

  if (origW > MAX_WORKING_DIMENSION || origH > MAX_WORKING_DIMENSION) {
    const ratio = Math.min(MAX_WORKING_DIMENSION / origW, MAX_WORKING_DIMENSION / origH)
    targetW = Math.round(origW * ratio)
    targetH = Math.round(origH * ratio)
    wasResized = true
  }

  // Re-encode oversized images or GIFs (first frame) to PNG to guarantee smooth canvas editing & transparency
  let finalDataUrl = rawDataUrl
  if (wasResized || isGif) {
    const offscreen = document.createElement('canvas')
    offscreen.width = targetW
    offscreen.height = targetH
    const ctx = offscreen.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context unavailable.')
    ctx.drawImage(img, 0, 0, targetW, targetH)
    finalDataUrl = offscreen.toDataURL('image/png')
  }

  return {
    dataUrl: finalDataUrl,
    name: file.name.replace(/\.[^.]+$/, '') || 'Image',
    width: targetW,
    height: targetH,
    originalType: file.type || 'image/png',
    wasResized,
    isAnimatedGifWarning: isGif,
  }
}

export async function processImageUrl(url: string): Promise<ImportedImage> {
  const trimmed = url.trim()
  if (!trimmed) throw new Error('Enter a valid image URL.')
  if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('data:image/')) {
    throw new Error('URL must start with https://, http://, or data:image/.')
  }

  const img = await loadHtmlImage(trimmed)
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  const scale = Math.min(1, MAX_WORKING_DIMENSION / Math.max(w, h, 1))
  const tw = Math.round(w * scale)
  const th = Math.round(h * scale)

  const offscreen = document.createElement('canvas')
  offscreen.width = tw
  offscreen.height = th
  const ctx = offscreen.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context unavailable.')
  ctx.drawImage(img, 0, 0, tw, th)

  let dataUrl: string
  try {
    dataUrl = offscreen.toDataURL('image/png')
  } catch {
    throw new Error(
      'This image host blocks cross-origin canvas access (CORS). Download the image first and upload or paste it instead.'
    )
  }

  return {
    dataUrl,
    name: 'Imported URL Image',
    width: tw,
    height: th,
    originalType: 'image/png',
    wasResized: scale < 1,
    isAnimatedGifWarning: trimmed.toLowerCase().includes('.gif'),
  }
}
