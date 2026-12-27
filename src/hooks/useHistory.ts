import { useCallback, useRef, useState } from 'react'

const MAX_HISTORY = 40

export function useHistory() {
  const stackRef = useRef<string[]>([])
  const indexRef = useRef<number>(-1)
  const [meta, setMeta] = useState({ canUndo: false, canRedo: false, count: 0 })

  const syncMeta = () => {
    setMeta({
      canUndo: indexRef.current > 0,
      canRedo: indexRef.current < stackRef.current.length - 1,
      count: stackRef.current.length,
    })
  }

  const pushState = useCallback((json: string) => {
    const stack = stackRef.current
    const idx = indexRef.current
    // Avoid duplicate consecutive snapshots
    if (idx >= 0 && stack[idx] === json) return

    const next = stack.slice(0, idx + 1)
    next.push(json)
    if (next.length > MAX_HISTORY) {
      next.shift()
    }
    stackRef.current = next
    indexRef.current = next.length - 1
    syncMeta()
  }, [])

  const undo = useCallback((): string | null => {
    if (indexRef.current <= 0) return null
    indexRef.current -= 1
    syncMeta()
    return stackRef.current[indexRef.current]
  }, [])

  const redo = useCallback((): string | null => {
    if (indexRef.current >= stackRef.current.length - 1) return null
    indexRef.current += 1
    syncMeta()
    return stackRef.current[indexRef.current]
  }, [])

  const reset = useCallback((initialJson?: string) => {
    if (initialJson !== undefined) {
      stackRef.current = [initialJson]
      indexRef.current = 0
    } else {
      stackRef.current = []
      indexRef.current = -1
    }
    syncMeta()
  }, [])

  return {
    pushState,
    undo,
    redo,
    reset,
    canUndo: meta.canUndo,
    canRedo: meta.canRedo,
  }
}
