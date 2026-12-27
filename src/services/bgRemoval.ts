export interface ColorKeyOptions {
  targetHex: string // e.g. "#ffffff"
  tolerance: number // 0 - 180 (Euclidean RGB distance)
  feather: number // 0 - 60 (soft edge transition range)
  contiguous: boolean // true = flood-fill from image edges; false = remove matching pixels globally
  autoDetectEdge: boolean // sample the most common corner color automatically
}

export interface RgbColor {
  r: number
  g: number
  b: number
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '').trim()
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6)
  const num = parseInt(full, 16)
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  }
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  )
}

function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2
  const dg = g1 - g2
  const db = b1 - b2
  return Math.sqrt(dr * dr + dg * dg + db * db)
}

function detectCornerColor(data: Uint8ClampedArray, w: number, h: number): RgbColor {
  const sampleCoords = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1],
    [Math.floor(w / 2), 0],
    [0, Math.floor(h / 2)],
    [w - 1, Math.floor(h / 2)],
  ]
  let r = 0
  let g = 0
  let b = 0
  let count = 0

  for (const [x, y] of sampleCoords) {
    const idx = (y * w + x) * 4
    if (data[idx + 3] > 20) {
      r += data[idx]
      g += data[idx + 1]
      b += data[idx + 2]
      count++
    }
  }
  if (count === 0) return { r: 255, g: 255, b: 255 }
  return {
    r: Math.round(r / count),
    g: Math.round(g / count),
    b: Math.round(b / count),
  }
}

/**
 * Local browser-based background removal using contiguous edge flood-fill or global color-key.
 * Works 100% offline with zero external dependencies or API calls.
 */
export async function removeBackgroundLocal(
  imageDataUrl: string,
  options: ColorKeyOptions
): Promise<{ dataUrl: string; removedPercent: number; detectedHex: string }> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.crossOrigin = 'anonymous'
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('Could not decode image for background removal.'))
    el.src = imageDataUrl
  })

  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  if (w === 0 || h === 0) throw new Error('Image has zero dimensions.')

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context unavailable.')
  ctx.drawImage(img, 0, 0, w, h)

  const imgData = ctx.getImageData(0, 0, w, h)
  const data = imgData.data

  const target = options.autoDetectEdge
    ? detectCornerColor(data, w, h)
    : hexToRgb(options.targetHex)
  const tol = Math.max(1, options.tolerance)
  const feather = Math.max(0, options.feather)
  const softLimit = tol + feather

  let removedCount = 0

  if (options.contiguous) {
    // BFS flood-fill starting from all 4 border edges
    const visited = new Uint8Array(w * h)
    const queue = new Int32Array(w * h)
    let head = 0
    let tail = 0

    const pushIfCandidate = (x: number, y: number) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return
      const p = y * w + x
      if (visited[p]) return
      const idx = p * 4
      const alpha = data[idx + 3]
      if (alpha === 0) {
        visited[p] = 1
        queue[tail++] = p
        return
      }
      const dist = colorDistance(data[idx], data[idx + 1], data[idx + 2], target.r, target.g, target.b)
      if (dist <= softLimit) {
        visited[p] = 1
        queue[tail++] = p
      }
    }

    for (let x = 0; x < w; x++) {
      pushIfCandidate(x, 0)
      pushIfCandidate(x, h - 1)
    }
    for (let y = 0; y < h; y++) {
      pushIfCandidate(0, y)
      pushIfCandidate(w - 1, y)
    }

    while (head < tail) {
      const p = queue[head++]
      const x = p % w
      const y = (p - x) / w
      const idx = p * 4
      const dist = colorDistance(data[idx], data[idx + 1], data[idx + 2], target.r, target.g, target.b)

      if (dist <= tol) {
        if (data[idx + 3] > 0) removedCount++
        data[idx + 3] = 0
      } else if (feather > 0 && dist <= softLimit) {
        const factor = (dist - tol) / feather
        const newAlpha = Math.round(data[idx + 3] * factor)
        if (newAlpha < data[idx + 3]) removedCount++
        data[idx + 3] = newAlpha
        // Stop propagating past heavily semi-opaque boundary pixels
        if (factor > 0.65) continue
      }

      pushIfCandidate(x + 1, y)
      pushIfCandidate(x - 1, y)
      pushIfCandidate(x, y + 1)
      pushIfCandidate(x, y - 1)
    }
  } else {
    // Global color-key across the entire image
    for (let p = 0; p < w * h; p++) {
      const idx = p * 4
      if (data[idx + 3] === 0) continue
      const dist = colorDistance(data[idx], data[idx + 1], data[idx + 2], target.r, target.g, target.b)
      if (dist <= tol) {
        data[idx + 3] = 0
        removedCount++
      } else if (feather > 0 && dist <= softLimit) {
        const factor = (dist - tol) / feather
        data[idx + 3] = Math.round(data[idx + 3] * factor)
        removedCount++
      }
    }
  }

  ctx.putImageData(imgData, 0, 0)
  return {
    dataUrl: canvas.toDataURL('image/png'),
    removedPercent: Math.round((removedCount / (w * h)) * 100),
    detectedHex: rgbToHex(target),
  }
}

export async function sampleCornerHex(imageDataUrl: string): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.crossOrigin = 'anonymous'
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('Could not decode image.'))
    el.src = imageDataUrl
  })
  const canvas = document.createElement('canvas')
  canvas.width = Math.min(img.naturalWidth || 64, 128)
  canvas.height = Math.min(img.naturalHeight || 64, 128)
  const ctx = canvas.getContext('2d')
  if (!ctx) return '#ffffff'
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
  return rgbToHex(detectCornerColor(data, canvas.width, canvas.height))
}
