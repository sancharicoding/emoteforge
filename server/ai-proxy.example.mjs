/**
 * Optional local AI image-generation proxy for EmoteForge.
 * Keeps API keys strictly on the server — NEVER expose keys in frontend code.
 *
 * Usage:
 *   OPENAI_API_KEY=sk-... node server/ai-proxy.example.mjs
 *
 * Endpoints:
 *   GET  /api/ai/status   -> reports whether a provider key is configured
 *   POST /api/ai/generate -> forwards structured emoji prompt to OpenAI Images API
 */
import http from 'node:http'

const PORT = Number(process.env.AI_PROXY_PORT || 8787)
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || ''
const MODEL = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1'

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(JSON.stringify(payload))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => {
      data += chunk
      if (data.length > 10 * 1024 * 1024) {
        reject(new Error('Request body too large'))
      }
    })
    req.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}'))
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    res.end()
    return
  }

  if (req.url === '/api/ai/status' && req.method === 'GET') {
    sendJson(res, 200, {
      configured: Boolean(OPENAI_API_KEY),
      providerName: OPENAI_API_KEY ? `OpenAI (${MODEL})` : 'Proxy Running (No Key)',
      message: OPENAI_API_KEY
        ? 'Connected to local AI proxy. Ready to generate.'
        : 'Set OPENAI_API_KEY in your shell before starting server/ai-proxy.example.mjs.',
    })
    return
  }

  if (req.url === '/api/ai/generate' && req.method === 'POST') {
    if (!OPENAI_API_KEY) {
      sendJson(res, 503, {
        error: 'No OPENAI_API_KEY configured on the local AI proxy server.',
      })
      return
    }

    try {
      const body = await readBody(req)
      const promptText = [
        `Discord custom emoji illustration: ${body.prompt || ''}.`,
        `Style: ${body.style || 'Classic Discord emoji'}.`,
        `Expression/Emotion: ${body.expression || 'Expressive'}.`,
        body.background === 'transparent'
          ? 'Centered subject on a transparent background, clean thick silhouette, readable at 32px.'
          : `Centered subject on a solid ${body.backgroundColor || '#313338'} background, readable at 32px.`,
      ].join(' ')

      const n = Math.max(1, Math.min(4, Number(body.variations) || 1))
      const upstream = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: MODEL,
          prompt: promptText,
          n,
          size: '1024x1024',
          background: body.background === 'transparent' ? 'transparent' : 'opaque',
        }),
      })

      const json = await upstream.json()
      if (!upstream.ok) {
        sendJson(res, upstream.status, {
          error: json?.error?.message || `Upstream AI API error (HTTP ${upstream.status}).`,
        })
        return
      }

      const images = (json.data || []).map((item, idx) => ({
        id: `gen_${Date.now()}_${idx}`,
        label: `${body.expression || 'Emote'} #${idx + 1}`,
        dataUrl: item.b64_json
          ? `data:image/png;base64,${item.b64_json}`
          : item.url,
      }))

      sendJson(res, 200, { images, providerName: `OpenAI (${MODEL})` })
    } catch (err) {
      sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Proxy generation error.',
      })
    }
    return
  }

  sendJson(res, 404, { error: 'Not found' })
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`EmoteForge AI proxy listening on http://127.0.0.1:${PORT}`)
  console.log(`Provider configured: ${OPENAI_API_KEY ? 'YES' : 'NO (set OPENAI_API_KEY)'}`)
})
