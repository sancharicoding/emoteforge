import type {
  AiGenerationRequest,
  AiGenerationResult,
  AiProviderStatus,
} from '../../types/editor'

const DEFAULT_ENDPOINT = '/api/ai'

export function getAiEndpoint(): string {
  const saved = localStorage.getItem('emoteforge_ai_endpoint')
  if (saved && saved.trim()) return saved.trim().replace(/\/+$/, '')
  return (import.meta.env.VITE_AI_API_URL as string | undefined)?.replace(/\/+$/, '') || DEFAULT_ENDPOINT
}

export function setAiEndpoint(url: string): void {
  if (!url.trim()) {
    localStorage.removeItem('emoteforge_ai_endpoint')
  } else {
    localStorage.setItem('emoteforge_ai_endpoint', url.trim().replace(/\/+$/, ''))
  }
}

/**
 * Checks whether an optional backend AI proxy server is reachable and configured.
 * EmoteForge NEVER stores or sends raw provider API keys from frontend code.
 */
export async function checkAiProviderStatus(): Promise<AiProviderStatus> {
  const endpoint = getAiEndpoint()
  try {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 3000)
    const res = await fetch(`${endpoint}/status`, { signal: controller.signal })
    window.clearTimeout(timer)

    if (!res.ok) {
      return {
        configured: false,
        providerName: 'Unavailable',
        endpoint,
        message: `Proxy responded with HTTP ${res.status}. Check server/ai-proxy.example.mjs configuration.`,
      }
    }

    const data = (await res.json()) as {
      configured?: boolean
      providerName?: string
      message?: string
    }

    return {
      configured: Boolean(data.configured),
      providerName: data.providerName || 'Custom Proxy',
      endpoint,
      message: data.message || (data.configured ? 'Ready to generate.' : 'Proxy is running, but no API key is configured on the server.'),
    }
  } catch {
    return {
      configured: false,
      providerName: 'Not Connected',
      endpoint,
      message:
        'No AI proxy backend detected. Manual editing, stickers, background removal, library, and export all work 100% locally without AI.',
    }
  }
}

/**
 * Sends a structured prompt request to the configured server-side AI proxy.
 * Throws honestly when unavailable — NEVER fabricates fake generated images.
 */
export async function generateAiEmojis(
  request: AiGenerationRequest
): Promise<AiGenerationResult> {
  const endpoint = getAiEndpoint()
  const res = await fetch(`${endpoint}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!res.ok) {
    let errText = `AI generation request failed (HTTP ${res.status}).`
    try {
      const body = (await res.json()) as { error?: string }
      if (body.error) errText = body.error
    } catch {
      // ignore json parse error
    }
    throw new Error(errText)
  }

  const data = (await res.json()) as AiGenerationResult
  if (!data.images || !Array.isArray(data.images) || data.images.length === 0) {
    throw new Error('The AI provider returned no images.')
  }
  return data
}
