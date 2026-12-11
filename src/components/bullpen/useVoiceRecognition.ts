import { useCallback, useEffect, useRef, useState } from 'react'

export type MicStatus =
  | 'unsupported'
  | 'idle'
  | 'listening'
  | 'denied'
  | 'error'

interface SpeechRecognitionResultItem {
  transcript: string
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean
  readonly length: number
  [index: number]: SpeechRecognitionResultItem
}

interface SpeechRecognitionResultList {
  readonly length: number
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number
  readonly results: SpeechRecognitionResultList
}

interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onstart: ((ev: Event) => void) | null
  onend: ((ev: Event) => void) | null
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

interface UseVoiceRecognitionArgs {
  enabled: boolean
  active: boolean
  onTranscript: (text: string, isFinal: boolean) => void
}

export function useVoiceRecognition({
  enabled,
  active,
  onTranscript,
}: UseVoiceRecognitionArgs) {
  const supported = getSpeechRecognitionCtor() !== null
  const [rawStatus, setRawStatus] = useState<MicStatus>(
    supported ? 'idle' : 'unsupported',
  )
  const [interimText, setInterimText] = useState('')
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const onTranscriptRef = useRef(onTranscript)
  const shouldKeepListeningRef = useRef(false)
  const restartTimerRef = useRef<number | null>(null)

  useEffect(() => {
    onTranscriptRef.current = onTranscript
  }, [onTranscript])

  const stopInstance = useCallback(() => {
    shouldKeepListeningRef.current = false
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current)
      restartTimerRef.current = null
    }
    const rec = recognitionRef.current
    if (rec) {
      try {
        rec.onend = null
        rec.onerror = null
        rec.onresult = null
        rec.stop()
      } catch {
        // ignore stop errors on already-stopped instances
      }
      recognitionRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!supported || !enabled || !active) {
      stopInstance()
      return
    }

    const Ctor = getSpeechRecognitionCtor()
    if (!Ctor) return

    shouldKeepListeningRef.current = true
    let cancelled = false

    const startInstance = () => {
      if (cancelled || !shouldKeepListeningRef.current) return
      try {
        const rec = new Ctor()
        rec.continuous = true
        rec.interimResults = true
        rec.lang = 'en-US'
        rec.maxAlternatives = 2
        recognitionRef.current = rec

        rec.onstart = () => {
          if (!cancelled) setRawStatus('listening')
        }

        rec.onresult = (event: SpeechRecognitionEventLike) => {
          if (cancelled) return
          let combined = ''
          let hasFinal = false
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i]
            if (res && res[0]) {
              combined += `${res[0].transcript} `
              if (res.isFinal) hasFinal = true
            }
          }
          const cleaned = combined.trim()
          if (cleaned) {
            setInterimText(cleaned)
            onTranscriptRef.current(cleaned, hasFinal)
          }
        }

        rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
          if (cancelled) return
          if (
            event.error === 'not-allowed' ||
            event.error === 'service-not-allowed'
          ) {
            shouldKeepListeningRef.current = false
            setRawStatus('denied')
          } else if (event.error === 'audio-capture') {
            shouldKeepListeningRef.current = false
            setRawStatus('error')
          }
          // 'no-speech' and 'aborted' are transient and handled by onend restart
        }

        rec.onend = () => {
          if (cancelled) return
          if (shouldKeepListeningRef.current) {
            restartTimerRef.current = window.setTimeout(() => {
              startInstance()
            }, 180)
          } else {
            setRawStatus((prev) =>
              prev === 'denied' || prev === 'error' ? prev : 'idle',
            )
          }
        }

        rec.start()
      } catch {
        if (!cancelled) setRawStatus('error')
      }
    }

    startInstance()

    return () => {
      cancelled = true
      stopInstance()
    }
  }, [supported, enabled, active, stopInstance])

  const resetTranscript = useCallback(() => {
    setInterimText('')
  }, [])

  const status: MicStatus = !supported
    ? 'unsupported'
    : rawStatus === 'denied' || rawStatus === 'error'
      ? rawStatus
      : enabled && active
        ? rawStatus
        : 'idle'

  return {
    supported,
    status,
    interimText: enabled && active ? interimText : '',
    resetTranscript,
  }
}
