export type ToolId =
  | 'select'
  | 'upload'
  | 'crop'
  | 'text'
  | 'stickers'
  | 'shapes'
  | 'bg-remove'
  | 'ai'

export type EmojiCategory =
  | 'Cute'
  | 'Funny'
  | 'Reactions'
  | 'Memes'
  | 'Gaming'
  | 'Telugu memes'
  | 'Inside jokes'
  | 'Custom'

export const EMOJI_CATEGORIES: EmojiCategory[] = [
  'Cute',
  'Funny',
  'Reactions',
  'Memes',
  'Gaming',
  'Telugu memes',
  'Inside jokes',
  'Custom',
]

export interface LayerItem {
  id: string
  name: string
  type: 'image' | 'text' | 'shape' | 'emoji' | 'sticker'
  visible: boolean
  locked: boolean
  index: number
}

export interface SelectedProps {
  id: string
  type: 'image' | 'text' | 'shape' | 'emoji' | 'sticker'
  name: string
  left: number
  top: number
  scaleX: number
  scaleY: number
  angle: number
  opacity: number
  flipX: boolean
  flipY: boolean
  // Text-specific
  text?: string
  fontFamily?: string
  fontSize?: number
  fontWeight?: string
  fill?: string
  stroke?: string
  strokeWidth?: number
  charSpacing?: number
  textAlign?: 'left' | 'center' | 'right'
  shadowColor?: string
  shadowBlur?: number
  shadowOffsetY?: number
  // Image adjustments
  brightness?: number
  contrast?: number
  saturation?: number
  pixelate?: number
}

export type CanvasBgMode = 'transparent' | 'solid'

export interface CropPreset {
  id: string
  label: string
  ratio?: number // width / height
  shape?: 'rect' | 'circle'
}

export interface ProjectRecord {
  id: string
  name: string
  category: EmojiCategory
  tags: string[]
  isFavorite: boolean
  canvasBgMode: CanvasBgMode
  canvasBgColor: string
  canvasJson: string
  thumbnail: string // data URL (128x128 or 192x192 PNG)
  createdAt: number
  updatedAt: number
  collection?: string
}

export interface VariationSnapshot {
  id: string
  label: string
  dataUrl: string
  createdAt: number
}

export type ExportFormat = 'png' | 'webp' | 'jpeg'

export interface ExportPreset {
  id: string
  label: string
  width: number
  height: number
  maxBytes: number
  note: string
}

export interface ExportSettings {
  presetId: string
  width: number
  height: number
  maxBytes: number
  format: ExportFormat
  fileName: string
  quality: number // 0.1 - 1.0 for lossy formats or PNG compression hint
  autoOptimizePng: boolean
  includeBackground: boolean
  backgroundColor: string
}

export type AiArtStyle =
  | 'Classic Discord emoji'
  | 'Cute chibi'
  | 'Cartoon'
  | 'Pixel art'
  | 'Meme cutout'
  | 'Minimal line art'
  | 'Hand-drawn doodle'
  | 'Sticker illustration'
  | 'Exaggerated reaction face'
  | 'Minimal expressive character'

export type AiExpression =
  | 'Happy'
  | 'Sad'
  | 'Confused'
  | 'Shocked'
  | 'Angry'
  | 'Laughing'
  | 'Suspicious'
  | 'Embarrassed'
  | 'Tired'
  | 'Sarcastic'
  | 'Excited'
  | 'Disappointed'

export interface AiGenerationRequest {
  prompt: string
  style: AiArtStyle
  expression: AiExpression
  background: 'transparent' | 'solid'
  backgroundColor: string
  variations: number
  referenceImageDataUrl?: string
}

export interface AiGenerationResult {
  images: Array<{ id: string; dataUrl: string; label: string }>
  providerName: string
}

export interface AiProviderStatus {
  configured: boolean
  providerName: string
  endpoint: string
  message: string
}

export interface ToastMessage {
  id: string
  kind: 'success' | 'info' | 'warning' | 'error'
  text: string
}
