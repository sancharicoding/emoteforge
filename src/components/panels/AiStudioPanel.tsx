import React, { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Send,
  Settings2,
  Sparkles,
  Upload,
} from 'lucide-react'
import { AI_ART_STYLES, AI_EXPRESSIONS, CONCEPT_IDEAS } from '../../data/aiPresets'
import {
  checkAiProviderStatus,
  generateAiEmojis,
  getAiEndpoint,
  setAiEndpoint,
} from '../../services/ai/provider'
import type {
  AiArtStyle,
  AiExpression,
  AiGenerationResult,
  AiProviderStatus,
} from '../../types/editor'

interface AiStudioPanelProps {
  onSendImageToCanvas: (dataUrl: string, label: string) => void
  onSaveVariation: (dataUrl: string, label: string) => void
}

export const AiStudioPanel: React.FC<AiStudioPanelProps> = ({
  onSendImageToCanvas,
  onSaveVariation,
}) => {
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState<AiArtStyle>('Classic Discord emoji')
  const [expression, setExpression] = useState<AiExpression>('Suspicious')
  const [background, setBackground] = useState<'transparent' | 'solid'>('transparent')
  const [bgColor, setBgColor] = useState('#313338')
  const [variations, setVariations] = useState(2)
  const [referenceDataUrl, setReferenceDataUrl] = useState<string | undefined>(undefined)

  const [status, setStatus] = useState<AiProviderStatus | null>(null)
  const [checking, setChecking] = useState(false)
  const [showConfig, setShowConfig] = useState(false)
  const [endpointInput, setEndpointInput] = useState(getAiEndpoint())

  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<AiGenerationResult['images']>([])

  const refreshStatus = async () => {
    setChecking(true)
    const next = await checkAiProviderStatus()
    setStatus(next)
    setChecking(false)
  }

  useEffect(() => {
    void refreshStatus()
  }, [])

  const handleSaveEndpoint = async () => {
    setAiEndpoint(endpointInput)
    setShowConfig(false)
    await refreshStatus()
  }

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setReferenceDataUrl(String(reader.result))
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Enter a short description of the emoji you want to generate.')
      return
    }
    setError(null)
    setIsGenerating(true)
    try {
      const res = await generateAiEmojis({
        prompt: prompt.trim(),
        style,
        expression,
        background,
        backgroundColor: bgColor,
        variations,
        referenceImageDataUrl: referenceDataUrl,
      })
      setResults(res.images)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI generation failed.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
            AI Emoji Studio
          </h3>
          <p className="mt-0.5 text-[11px] text-text-secondary">
            Optional proxy-backed generation. Keys stay server-side.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowConfig((v) => !v)}
          className="rounded-md p-1.5 text-text-muted hover:bg-bg-hover hover:text-text-primary"
          title="Configure AI proxy endpoint"
        >
          <Settings2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Provider Status Banner */}
      <div
        className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[11px] ${
          status?.configured
            ? 'border-success/40 bg-success/10 text-emerald-200'
            : 'border-warning/35 bg-warning/10 text-amber-200'
        }`}
      >
        {status?.configured ? (
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
        ) : (
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1 font-semibold">
            <span>{status ? status.providerName : 'Checking AI provider...'}</span>
            <button
              type="button"
              onClick={refreshStatus}
              disabled={checking}
              className="rounded p-0.5 hover:bg-white/10"
              title="Re-check proxy status"
            >
              <RefreshCw className={`h-3 w-3 ${checking ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <p className="mt-0.5 text-[10px] opacity-90">{status?.message}</p>
        </div>
      </div>

      {showConfig && (
        <div className="flex flex-col gap-2 rounded-lg border border-border-strong bg-bg-base p-2.5">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            Proxy Endpoint URL
          </label>
          <input
            type="text"
            value={endpointInput}
            onChange={(e) => setEndpointInput(e.target.value)}
            placeholder="/api/ai"
            className="rounded-md border border-border-strong bg-bg-elevated px-2 py-1 text-xs text-text-primary outline-none focus:border-accent"
          />
          <p className="text-[10px] leading-relaxed text-text-muted">
            Run <code className="rounded bg-bg-elevated px-1">node server/ai-proxy.example.mjs</code> with your API key in <code className="rounded bg-bg-elevated px-1">.env</code>. Never paste API keys into frontend code.
          </p>
          <button
            type="button"
            onClick={handleSaveEndpoint}
            className="rounded-md bg-accent px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            Save &amp; Test Connection
          </button>
        </div>
      )}

      {/* Prompt Input */}
      <div>
        <label className="mb-1 block text-[11px] font-semibold text-text-secondary">
          Describe your emoji
        </label>
        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., sleepy cat sipping coffee at 3am during college exams, bold sticker outline..."
          className="w-full resize-none rounded-lg border border-border-strong bg-bg-base px-2.5 py-2 text-xs text-text-primary outline-none focus:border-accent"
        />
        <div className="mt-1.5 flex flex-wrap gap-1">
          {CONCEPT_IDEAS.slice(0, 4).map((idea) => (
            <button
              key={idea.label}
              type="button"
              onClick={() => {
                setPrompt(idea.prompt)
                setStyle(idea.style)
              }}
              className="rounded bg-bg-elevated px-1.5 py-0.5 text-[10px] text-text-secondary transition hover:bg-bg-hover hover:text-text-primary"
            >
              {idea.label}
            </button>
          ))}
        </div>
      </div>

      {/* Style Select */}
      <div>
        <label className="mb-1 block text-[11px] font-semibold text-text-secondary">Art Style</label>
        <select
          value={style}
          onChange={(e) => setStyle(e.target.value as AiArtStyle)}
          className="w-full rounded-md border border-border-strong bg-bg-base px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
        >
          {AI_ART_STYLES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* 12 Expression Presets */}
      <div>
        <label className="mb-1 block text-[11px] font-semibold text-text-secondary">
          Expression Pack Preset
        </label>
        <div className="grid grid-cols-3 gap-1">
          {AI_EXPRESSIONS.map((exp) => (
            <button
              key={exp.id}
              type="button"
              onClick={() => setExpression(exp.id)}
              className={`flex items-center gap-1 rounded-md border px-1.5 py-1 text-[10px] font-medium transition ${
                expression === exp.id
                  ? 'border-accent bg-accent-muted text-text-primary'
                  : 'border-border-subtle bg-bg-elevated text-text-secondary hover:border-border-strong'
              }`}
            >
              <span>{exp.emoji}</span>
              <span className="truncate">{exp.id}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Background + Variations */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-text-secondary">Background</label>
          <select
            value={background}
            onChange={(e) => setBackground(e.target.value as 'transparent' | 'solid')}
            className="w-full rounded-md border border-border-strong bg-bg-base px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          >
            <option value="transparent">Transparent</option>
            <option value="solid">Solid Color</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-text-secondary">Variations</label>
          <select
            value={variations}
            onChange={(e) => setVariations(Number(e.target.value))}
            className="w-full rounded-md border border-border-strong bg-bg-base px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          >
            <option value={1}>1 image</option>
            <option value={2}>2 variations</option>
            <option value={4}>4 variations</option>
          </select>
        </div>
      </div>

      {background === 'solid' && (
        <div className="flex items-center gap-2 rounded-md bg-bg-elevated px-2.5 py-1.5">
          <input
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            className="h-6 w-8 cursor-pointer rounded border border-border-strong bg-transparent p-0"
          />
          <span className="font-mono text-xs text-text-secondary">{bgColor}</span>
        </div>
      )}

      {/* Optional Reference Image */}
      <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-border-strong bg-bg-elevated/40 px-2.5 py-2">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-text-primary">Reference Image</div>
          <div className="truncate text-[10px] text-text-muted">
            {referenceDataUrl ? 'Attached for consistent character' : 'Optional for pack consistency'}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {referenceDataUrl && (
            <button
              type="button"
              onClick={() => setReferenceDataUrl(undefined)}
              className="rounded px-1.5 py-1 text-[10px] text-danger hover:bg-danger/15"
            >
              Clear
            </button>
          )}
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-bg-hover px-2 py-1 text-[10px] font-medium text-text-primary hover:bg-accent">
            <Upload className="h-3 w-3" />
            <span>{referenceDataUrl ? 'Change' : 'Upload'}</span>
            <input type="file" accept="image/*" onChange={handleReferenceUpload} className="hidden" />
          </label>
        </div>
      </div>

      <button
        type="button"
        disabled={isGenerating || !status?.configured}
        onClick={handleGenerate}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="h-3.5 w-3.5" />
            {status?.configured ? 'Generate Emoji' : 'Connect AI Proxy to Generate'}
          </>
        )}
      </button>

      {error && (
        <div className="rounded-lg border border-danger/40 bg-danger/10 px-2.5 py-2 text-[11px] text-red-200">
          {error}
        </div>
      )}

      {results.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-border-subtle pt-3">
          <div className="text-[11px] font-semibold text-text-secondary">Generated Results</div>
          <div className="grid grid-cols-2 gap-2">
            {results.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-1.5 rounded-lg border border-border-subtle bg-bg-elevated p-2"
              >
                <div className="checkerboard-sm aspect-square w-full overflow-hidden rounded-md">
                  <img
                    src={item.dataUrl}
                    alt={item.label}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => onSendImageToCanvas(item.dataUrl, item.label)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-accent py-1 text-[10px] font-semibold text-white hover:bg-accent-hover"
                  >
                    <Send className="h-2.5 w-2.5" /> Use
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveVariation(item.dataUrl, item.label)}
                    className="rounded bg-bg-hover px-1.5 py-1 text-[10px] text-text-secondary hover:text-text-primary"
                    title="Add to Discord preview comparison"
                  >
                    Compare
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
