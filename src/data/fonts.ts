export interface FontOption {
  label: string
  family: string
  note?: string
}

export const FONT_OPTIONS: FontOption[] = [
  { label: 'Impact / Anton', family: 'Anton, Impact, sans-serif', note: 'Classic meme' },
  { label: 'Noto Sans Telugu', family: '"Noto Sans Telugu", Inter, sans-serif', note: 'తెలుగు + EN' },
  { label: 'Fredoka', family: 'Fredoka, "Noto Sans Telugu", sans-serif', note: 'Cute rounded' },
  { label: 'Bangers', family: 'Bangers, Impact, sans-serif', note: 'Comic shout' },
  { label: 'Permanent Marker', family: '"Permanent Marker", cursive', note: 'Hand-drawn' },
  { label: 'Press Start 2P', family: '"Press Start 2P", monospace', note: 'Pixel retro' },
  { label: 'Comic Neue', family: '"Comic Neue", cursive', note: 'Funny casual' },
  { label: 'Inter', family: 'Inter, "Noto Sans Telugu", sans-serif', note: 'Clean UI' },
  { label: 'Space Mono', family: '"Space Mono", monospace', note: 'Terminal' },
]

export interface TypographyPreset {
  id: string
  label: string
  sample: string
  fontFamily: string
  fontSize: number
  fontWeight: string
  fill: string
  stroke: string
  strokeWidth: number
  shadowColor: string
  shadowBlur: number
  shadowOffsetY: number
  charSpacing: number
}

export const TYPOGRAPHY_PRESETS: TypographyPreset[] = [
  {
    id: 'classic-meme',
    label: 'Classic Meme',
    sample: 'BRUH',
    fontFamily: 'Anton, Impact, sans-serif',
    fontSize: 78,
    fontWeight: '400',
    fill: '#ffffff',
    stroke: '#000000',
    strokeWidth: 7,
    shadowColor: '#000000',
    shadowBlur: 4,
    shadowOffsetY: 3,
    charSpacing: 30,
  },
  {
    id: 'telugu-meme',
    label: 'Telugu Meme Bold',
    sample: 'అరేయ్!',
    fontFamily: '"Noto Sans Telugu", Inter, sans-serif',
    fontSize: 72,
    fontWeight: '900',
    fill: '#fde047',
    stroke: '#000000',
    strokeWidth: 7,
    shadowColor: '#000000',
    shadowBlur: 6,
    shadowOffsetY: 3,
    charSpacing: 0,
  },
  {
    id: 'cute-sticker',
    label: 'Cute Sticker',
    sample: 'uwu',
    fontFamily: 'Fredoka, "Noto Sans Telugu", sans-serif',
    fontSize: 76,
    fontWeight: '700',
    fill: '#ff7eb6',
    stroke: '#ffffff',
    strokeWidth: 8,
    shadowColor: '#00000066',
    shadowBlur: 6,
    shadowOffsetY: 4,
    charSpacing: 20,
  },
  {
    id: 'angry-red',
    label: 'Angry Shout',
    sample: 'NOPE!',
    fontFamily: 'Bangers, Impact, sans-serif',
    fontSize: 88,
    fontWeight: '400',
    fill: '#ff3b3b',
    stroke: '#ffffff',
    strokeWidth: 6,
    shadowColor: '#000000cc',
    shadowBlur: 4,
    shadowOffsetY: 4,
    charSpacing: 40,
  },
  {
    id: 'pixel-retro',
    label: 'Pixel Gaming',
    sample: 'GG',
    fontFamily: '"Press Start 2P", monospace',
    fontSize: 54,
    fontWeight: '400',
    fill: '#4ade80',
    stroke: '#052e16',
    strokeWidth: 7,
    shadowColor: '#000000',
    shadowBlur: 0,
    shadowOffsetY: 5,
    charSpacing: 20,
  },
  {
    id: 'sarcastic-sub',
    label: 'Sarcastic Sub',
    sample: 'sure bro',
    fontFamily: 'Inter, "Noto Sans Telugu", sans-serif',
    fontSize: 58,
    fontWeight: '700',
    fill: '#fef08a',
    stroke: '#111214',
    strokeWidth: 6,
    shadowColor: '#000000cc',
    shadowBlur: 3,
    shadowOffsetY: 2,
    charSpacing: 0,
  },
]
