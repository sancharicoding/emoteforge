import type { AiArtStyle, AiExpression } from '../types/editor'

export const AI_ART_STYLES: AiArtStyle[] = [
  'Classic Discord emoji',
  'Cute chibi',
  'Cartoon',
  'Pixel art',
  'Meme cutout',
  'Minimal line art',
  'Hand-drawn doodle',
  'Sticker illustration',
  'Exaggerated reaction face',
  'Minimal expressive character',
]

export const AI_EXPRESSIONS: Array<{ id: AiExpression; emoji: string }> = [
  { id: 'Happy', emoji: '😊' },
  { id: 'Sad', emoji: '😢' },
  { id: 'Confused', emoji: '😕' },
  { id: 'Shocked', emoji: '😱' },
  { id: 'Angry', emoji: '😠' },
  { id: 'Laughing', emoji: '😂' },
  { id: 'Suspicious', emoji: '🤨' },
  { id: 'Embarrassed', emoji: '😳' },
  { id: 'Tired', emoji: '😴' },
  { id: 'Sarcastic', emoji: '😏' },
  { id: 'Excited', emoji: '🤩' },
  { id: 'Disappointed', emoji: '😞' },
]

export const CONCEPT_IDEAS: Array<{ label: string; prompt: string; style: AiArtStyle }> = [
  {
    label: 'College deadline panic',
    prompt: 'Cute round frog staring at a laptop at 3am with giant tired eyes, coffee mug, panic sweat drop',
    style: 'Cute chibi',
  },
  {
    label: 'Gaming clutch',
    prompt: 'Tiny pixel-art cat wearing gaming headphones with glowing sunglasses and fire aura',
    style: 'Pixel art',
  },
  {
    label: 'Telugu mass reaction',
    prompt: 'Dramatic cartoon character adjusting sunglasses with raised eyebrow, bold thick outline sticker',
    style: 'Exaggerated reaction face',
  },
  {
    label: 'Sarcastic slow clap',
    prompt: 'Smug minimal duck doing a slow sarcastic clap with tiny sparkles',
    style: 'Classic Discord emoji',
  },
  {
    label: 'Side-eye judgment',
    prompt: 'Fluffy Shiba Inu dog giving intense side-eye glance, clean sticker cutout style',
    style: 'Meme cutout',
  },
  {
    label: 'Brain buffering',
    prompt: 'Minimal expressive potato character with a spinning loading icon above its head',
    style: 'Hand-drawn doodle',
  },
]
