import React, { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Feather, Mic, MicOff, Sparkles } from 'lucide-react'
import type { MoodTag } from '../types/quietloop'
import { MOOD_OPTIONS } from '../utils/gameLogic'

interface QuickDumpFormProps {
  onSubmit: (payload: {
    content: string
    mood: MoodTag
    fact?: string
    assumption?: string
  }) => void
}

export const QuickDumpForm: React.FC<QuickDumpFormProps> = ({ onSubmit }) => {
  const [content, setContent] = useState('')
  const [mood, setMood] = useState<MoodTag>('heavy')
  const [showUnravel, setShowUnravel] = useState(false)
  const [fact, setFact] = useState('')
  const [assumption, setAssumption] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const recognitionRef = useRef<{ stop: () => void } | null>(null)

  useEffect(() => {
    textareaRef.current?.focus()
    return () => {
      recognitionRef.current?.stop()
    }
  }, [])

  const handleToggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string
        continuous: boolean
        interimResults: boolean
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
        onerror: () => void
        onend: () => void
        start: () => void
        stop: () => void
      }
      webkitSpeechRecognition?: new () => {
        lang: string
        continuous: boolean
        interimResults: boolean
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
        onerror: () => void
        onend: () => void
        start: () => void
        stop: () => void
      }
    }

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition
    if (!SpeechRec) {
      setVoiceNotice('Browser ini belum mendukung dikte suara. Kamu tetap bisa mengetik langsung.')
      return
    }

    setVoiceNotice(null)
    const recognition = new SpeechRec()
    recognition.lang = 'id-ID'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onresult = (event) => {
      const lastIdx = event.results.length - 1
      const transcript = event.results[lastIdx]?.[0]?.transcript?.trim()
      if (transcript) {
        setContent((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript))
      }
    }

    recognition.onerror = () => {
      setIsListening(false)
      setVoiceNotice('Mikrofon tidak dapat diakses atau suara tidak terdengar.')
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    setIsListening(true)
    recognition.start()
  }

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!content.trim()) return

    onSubmit({
      content,
      mood,
      fact: showUnravel ? fact : undefined,
      assumption: showUnravel ? assumption : undefined,
    })

    setContent('')
    setFact('')
    setAssumption('')
    setShowUnravel(false)
    textareaRef.current?.focus()
  }

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#1E293B]/85 backdrop-blur-md border border-slate-700/60 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Feather className="w-4 h-4 text-amber-400" />
            Ruang Tuang Pikiran
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Tidak perlu rapi atau pakai judul. Tulis atau ceritakan saja apa yang sedang berputar di kepalamu.
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleVoice}
          data-testid="voice-input-btn"
          aria-pressed={isListening}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
            isListening
              ? 'bg-rose-500/20 border-rose-400/50 text-rose-200 animate-pulse'
              : 'bg-slate-900/70 hover:bg-slate-800 border-slate-700/70 text-slate-300'
          }`}
        >
          {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-amber-300" />}
          <span>{isListening ? 'Mendengarkan...' : 'Curhat Suara'}</span>
        </button>
      </div>

      {voiceNotice && (
        <p data-testid="voice-notice" className="text-xs text-amber-300/90 -mt-1">
          {voiceNotice}
        </p>
      )}

      {/* Zero-Friction Textarea */}
      <div>
        <label htmlFor="quietloop-note-input" className="sr-only">
          Tulis isi pikiranmu di sini
        </label>
        <textarea
          id="quietloop-note-input"
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleTextareaKeyDown}
          data-testid="note-input"
          rows={4}
          placeholder="Contoh: Aku takut presentasi besok bakal berantakan dan semua orang kecewa..."
          className="w-full rounded-2xl bg-slate-900/80 border border-slate-700/70 focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/20 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none resize-y transition-all"
        />
      </div>

      {/* Mood Tag Selection */}
      <div>
        <span className="block text-xs font-medium text-slate-400 mb-2">
          Bagaimana rasanya pikiran ini?
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MOOD_OPTIONS.map((opt) => {
            const isSelected = mood === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMood(opt.id)}
                data-testid={opt.testId}
                aria-pressed={isSelected}
                className={`px-3 py-2 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
                  isSelected
                    ? opt.activeClass
                    : 'bg-slate-900/60 border-slate-700/60 text-slate-300 hover:bg-slate-800/80'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Optional "Bantu Urai Pikiran" Section */}
      <div className="border-t border-slate-700/50 pt-3">
        <button
          type="button"
          onClick={() => setShowUnravel((prev) => !prev)}
          data-testid="toggle-unravel-btn"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200 transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Bantu Urai Pikiran (Opsional)
          {showUnravel ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>

        {showUnravel && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fadeIn">
            <div>
              <label
                htmlFor="fact-input"
                className="block text-xs font-medium text-emerald-300 mb-1"
              >
                Fakta yang Terjadi
              </label>
              <textarea
                id="fact-input"
                value={fact}
                onChange={(e) => setFact(e.target.value)}
                data-testid="fact-input"
                rows={2}
                placeholder="Apa yang benar-benar terjadi secara objektif?"
                className="w-full rounded-xl bg-slate-900/75 border border-slate-700/60 focus:border-emerald-400/60 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none resize-none"
              />
            </div>
            <div>
              <label
                htmlFor="assumption-input"
                className="block text-xs font-medium text-amber-300 mb-1"
              >
                Asumsi / Kekhawatiran
              </label>
              <textarea
                id="assumption-input"
                value={assumption}
                onChange={(e) => setAssumption(e.target.value)}
                data-testid="assumption-input"
                rows={2}
                placeholder="Apa yang baru berupa dugaan atau ketakutan di kepala?"
                className="w-full rounded-xl bg-slate-900/75 border border-slate-700/60 focus:border-amber-400/60 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none resize-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <span className="text-[11px] text-slate-500 hidden sm:inline">
          Tips: Tekan <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono text-[10px]">Ctrl+Enter</kbd> untuk tuang cepat
        </span>
        <button
          type="submit"
          disabled={!content.trim()}
          data-testid="submit-note-btn"
          className="w-full sm:w-auto sm:ml-auto px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-semibold text-sm transition-all shadow-lg shadow-amber-400/10 cursor-pointer disabled:cursor-not-allowed"
        >
          Tuangkan ke QuietLoop
        </button>
      </div>
    </form>
  )
}
