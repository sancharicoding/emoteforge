export interface BuiltInSticker {
  id: string
  name: string
  category: 'Expressions' | 'Meme Props' | 'Badges' | 'Cute'
  svg: string
}

export const UNICODE_EMOJI_GROUPS: Array<{ label: string; emojis: string[] }> = [
  {
    label: 'Reactions',
    emojis: [
      '😂', '😭', '💀', '🔥', '😎', '🤔', '😳', '🥺', '😤', '🤡',
      '🙃', '🫠', '😱', '🤢', '🥵', '🥶', '😈', '👀', '🙄', '😏',
      '🤯', '🫣', '🫡', '😬', '😴', '🤓', '🥳', '😇', '🥲', '😵‍💫',
    ],
  },
  {
    label: 'Hands & Vibes',
    emojis: [
      '👍', '👎', '👏', '🙏', '🤝', '✌️', '👌', '🤌', '🫵', '🫶',
      '💯', '💢', '💥', '💦', '💤', '✨', '⭐', '💫', '❓', '❗',
      '❤️', '💔', '🖤', '💜', '💙', '💚', '👑', '🎉', '🚨', '⚠️',
    ],
  },
  {
    label: 'Meme & Gaming',
    emojis: [
      '🎮', '🏆', '☠️', '💣', '🧠', '🗿', '🐐', '🐸', '🦆', '🐱',
      '🐶', '🦊', '🐼', '☕', '🍕', '🍜', '🌶️', '💸', '📉', '📈',
      '🗑️', '🤡', '🎭', '🍿', '🎤', '🎧', '💻', '⏰', '🔋', '🪫',
    ],
  },
]

export const BUILT_IN_STICKERS: BuiltInSticker[] = [
  {
    id: 'sunglasses-deal',
    name: 'Deal With It Shades',
    category: 'Meme Props',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 80">
      <rect x="4" y="10" width="232" height="16" fill="#111"/>
      <rect x="20" y="26" width="84" height="44" fill="#111"/>
      <rect x="136" y="26" width="84" height="44" fill="#111"/>
      <rect x="30" y="34" width="14" height="14" fill="#fff"/>
      <rect x="46" y="48" width="14" height="14" fill="#fff"/>
      <rect x="146" y="34" width="14" height="14" fill="#fff"/>
      <rect x="162" y="48" width="14" height="14" fill="#fff"/>
    </svg>`,
  },
  {
    id: 'speech-bubble',
    name: 'Speech Bubble',
    category: 'Badges',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 150">
      <path d="M24 16 H196 Q210 16 210 30 V96 Q210 110 196 110 H84 L44 142 L54 110 H24 Q10 110 10 96 V30 Q10 16 24 16 Z" fill="#ffffff" stroke="#111214" stroke-width="10" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'comic-burst',
    name: 'Comic Burst',
    category: 'Badges',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <polygon points="100,6 122,52 172,28 152,78 196,100 152,122 172,172 122,148 100,194 78,148 28,172 48,122 4,100 48,78 28,28 78,52" fill="#facc15" stroke="#111214" stroke-width="8" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'angry-vein',
    name: 'Anime Anger Vein',
    category: 'Expressions',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g fill="none" stroke="#ef4444" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 50 Q48 48 50 20"/>
        <path d="M70 20 Q72 48 100 50"/>
        <path d="M20 70 Q48 72 50 100"/>
        <path d="M70 100 Q72 72 100 70"/>
      </g>
    </svg>`,
  },
  {
    id: 'sweat-drop',
    name: 'Panic Sweat Drop',
    category: 'Expressions',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140">
      <path d="M50 10 C50 10 88 64 88 92 A38 38 0 0 1 12 92 C12 64 50 10 50 10 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="6"/>
      <ellipse cx="36" cy="86" rx="9" ry="18" fill="#e0f2fe" transform="rotate(-14 36 86)"/>
    </svg>`,
  },
  {
    id: 'sparkle-star',
    name: 'Cute Sparkles',
    category: 'Cute',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">
      <path d="M62 12 L72 50 L110 60 L72 70 L62 108 L52 70 L14 60 L52 50 Z" fill="#fde047" stroke="#ca8a04" stroke-width="5" stroke-linejoin="round"/>
      <path d="M108 82 L114 102 L134 108 L114 114 L108 134 L102 114 L82 108 L102 102 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="4" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'no-sign',
    name: 'Banned Circle',
    category: 'Meme Props',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">
      <circle cx="70" cy="70" r="56" fill="none" stroke="#ef4444" stroke-width="16"/>
      <line x1="31" y1="31" x2="109" y2="109" stroke="#ef4444" stroke-width="16" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'sus-eyes',
    name: 'Side-Eye Glance',
    category: 'Expressions',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 90">
      <ellipse cx="62" cy="45" rx="48" ry="36" fill="#fff" stroke="#111" stroke-width="8"/>
      <ellipse cx="158" cy="45" rx="48" ry="36" fill="#fff" stroke="#111" stroke-width="8"/>
      <circle cx="84" cy="48" r="18" fill="#111"/>
      <circle cx="180" cy="48" r="18" fill="#111"/>
      <circle cx="90" cy="42" r="5" fill="#fff"/>
      <circle cx="186" cy="42" r="5" fill="#fff"/>
    </svg>`,
  },
  {
    id: 'blush-cheek',
    name: 'Cute Blush',
    category: 'Cute',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 80">
      <ellipse cx="46" cy="40" rx="38" ry="22" fill="#fb7185" opacity="0.72"/>
      <ellipse cx="174" cy="40" rx="38" ry="22" fill="#fb7185" opacity="0.72"/>
      <g stroke="#e11d48" stroke-width="4" stroke-linecap="round" opacity="0.65">
        <line x1="28" y1="48" x2="36" y2="32"/>
        <line x1="42" y1="48" x2="50" y2="32"/>
        <line x1="56" y1="48" x2="64" y2="32"/>
        <line x1="156" y1="48" x2="164" y2="32"/>
        <line x1="170" y1="48" x2="178" y2="32"/>
        <line x1="184" y1="48" x2="192" y2="32"/>
      </g>
    </svg>`,
  },
  {
    id: 'verified-badge',
    name: 'Gold Star Badge',
    category: 'Badges',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">
      <circle cx="70" cy="70" r="58" fill="#5865f2" stroke="#ffffff" stroke-width="8"/>
      <path d="M44 72 L62 90 L98 50" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'red-arrow',
    name: 'Clickbait Arrow',
    category: 'Meme Props',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120">
      <path d="M12 60 L110 60 L110 22 L168 60 L110 98 L110 60" fill="#ef4444" stroke="#ffffff" stroke-width="8" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'heart-pop',
    name: 'Sticker Heart',
    category: 'Cute',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 130">
      <path d="M70 116 C70 116 14 78 14 42 A30 30 0 0 1 70 28 A30 30 0 0 1 126 42 C126 78 70 116 70 116 Z" fill="#f43f5e" stroke="#ffffff" stroke-width="9" stroke-linejoin="round"/>
      <ellipse cx="44" cy="42" rx="8" ry="12" fill="#fecdd3" transform="rotate(-30 44 42)"/>
    </svg>`,
  },
]

export function svgToDataUrl(svg: string): string {
  const vb = svg.match(/viewBox=["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/)
  const hasSize = /\swidth=/.test(svg) && /\sheight=/.test(svg)
  const normalized =
    !hasSize && vb
      ? svg.replace('<svg ', `<svg width="${vb[1]}" height="${vb[2]}" `)
      : svg
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(normalized)}`
}
