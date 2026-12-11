import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Mic,
  MicOff,
  Moon,
  Sparkles,
  Wind,
  X,
} from 'lucide-react'

interface DeLoopModalProps {
  isOpen: boolean
  onClose: () => void
  onComplete: (payload: { touchLaterItems: string[]; parkedItems: string[] }) => void
  onGoToBreathing: () => void
  onGoToSleep: () => void
}

type BucketKind = 'touch' | 'park'

interface DeLoopItem {
  id: string
  text: string
  bucket: BucketKind
}

function splitRawThoughts(raw: string): DeLoopItem[] {
  const lines = raw
    .split(/\n+/)
    .flatMap((line) => {
      const trimmed = line.trim()
      if (!trimmed) return []
      if (trimmed.includes(';')) {
        return trimmed.split(';').map((s) => s.trim()).filter(Boolean)
      }
      return [trimmed]
    })

  return lines.map((text, idx) => ({
    id: `dl_${idx}_${Date.now()}`,
    text,
    bucket: 'park',
  }))
}

export const DeLoopModal: React.FC<DeLoopModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  onGoToBreathing,
  onGoToSleep,
}) => {
  const [step, setStep] = useState<'dump' | 'sort' | 'done'>('dump')
  const [rawText, setRawText] = useState('')
  const [items, setItems] = useState<DeLoopItem[]>([])
  const [summaryCounts, setSummaryCounts] = useState({ touch: 0, park: 0 })
  const [isListening, setIsListening] = useState(false)
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null)

  const recognitionRef = useRef<{ stop: () => void } | null>(null)

  useEffect(() => {
    if (!isOpen) {
      recognitionRef.current?.stop()
      setIsListening(false)
      setVoiceNotice(null)
      setStep('dump')
      setRawText('')
      setItems([])
    }
  }, [isOpen])

  if (!isOpen) return null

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
        onresult: (event: {
          resultIndex: number
          results: ArrayLike<
            ArrayLike<{ transcript: string }> & { isFinal?: boolean }
          >
        }) => void
        onerror: (event: { error?: string }) => void
        onend: () => void
        start: () => void
        stop: () => void
      }
      webkitSpeechRecognition?: new () => {
        lang: string
        continuous: boolean
        interimResults: boolean
        onresult: (event: {
          resultIndex: number
          results: ArrayLike<
            ArrayLike<{ transcript: string }> & { isFinal?: boolean }
          >
        }) => void
        onerror: (event: { error?: string }) => void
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
    recognition.continuous = true
    recognition.interimResults = false

    recognition.onresult = (event) => {
      let chunk = ''
      for (let i = event.resultIndex ?? 0; i < event.results.length; i++) {
        const res = event.results[i]
        if (res.isFinal === undefined || res.isFinal) {
          const t = res[0]?.transcript?.trim()
          if (t) chunk += (chunk ? '\n' : '') + t
        }
      }
      if (chunk) {
        setRawText((prev) => (prev ? `${prev.trim()}\n${chunk}` : chunk))
      }
    }

    recognition.onerror = (event) => {
      setIsListening(false)
      const err = event?.error
      if (err === 'aborted') return
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        setVoiceNotice('Izin mikrofon ditolak/diblokir oleh browser atau jendela ini.')
      } else {
        setVoiceNotice('Mikrofon tidak dapat diakses. Kamu tetap bisa mengetik langsung.')
      }
    }

    recognition.onend = () => setIsListening(false)

    try {
      recognitionRef.current = recognition
      setIsListening(true)
      recognition.start()
    } catch {
      setIsListening(false)
      setVoiceNotice('Gagal memulai mikrofon di browser ini.')
    }
  }

  const handleProceedToSort = () => {
    const parsed = splitRawThoughts(rawText)
    if (parsed.length === 0) return
    setItems(parsed)
    setStep('sort')
  }

  const handleSetBucket = (id: string, bucket: BucketKind) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, bucket } : item))
    )
  }

  const handleParkAll = () => {
    setItems((prev) => prev.map((item) => ({ ...item, bucket: 'park' })))
  }

  const handleSaveAndRelease = () => {
    const touchLaterItems = items
      .filter((i) => i.bucket === 'touch')
      .map((i) => i.text)
    const parkedItems = items
      .filter((i) => i.bucket === 'park')
      .map((i) => i.text)

    setSummaryCounts({
      touch: touchLaterItems.length,
      park: parkedItems.length,
    })
    onComplete({ touchLaterItems, parkedItems })
    setStep('done')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Tumpah & Pilah Pikiran"
      data-testid="deloop-modal"
    >
      <div className="relative w-full max-w-lg bg-[#1E293B] border border-slate-700/70 rounded-3xl p-5 sm:p-6 shadow-2xl my-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Tumpah & Pilah Pikiran"
          data-testid="deloop-close-btn"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Stepper Header */}
        <div className="pr-8 mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-medium mb-2">
            <Layers className="w-3.5 h-3.5" />
            Tumpah &amp; Pilah Pikiran
          </div>
          <h3 className="text-lg font-semibold text-slate-100">
            {step === 'dump'
              ? '1. Tuang Semua Tanpa Menyortir'
              : step === 'sort'
              ? '2. Pilah Cepat ke 2 Laci'
              : '3. Kepala Lebih Lapang'}
          </h3>
        </div>

        {/* STEP 1: ZERO-FRICTION DUMP */}
        {step === 'dump' && (
          <div data-testid="deloop-step-dump" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-400">
                Pisahkan baris baru (Enter) untuk tiap pikiran, tugas, atau loop yang menumpuk.
              </p>
              <button
                type="button"
                onClick={handleToggleVoice}
                data-testid="deloop-voice-btn"
                className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[11px] font-medium cursor-pointer ${
                  isListening
                    ? 'bg-rose-500/20 border-rose-400 text-rose-200 animate-pulse'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {isListening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3 text-amber-300" />}
                {isListening ? 'Mendengarkan' : 'Suara'}
              </button>
            </div>

            {voiceNotice && (
              <p data-testid="deloop-voice-notice" className="text-xs text-amber-300">
                {voiceNotice}
              </p>
            )}

            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault()
                  handleProceedToSort()
                }
              }}
              data-testid="deloop-raw-input"
              placeholder={'Contoh:\nBalas chat kerjaan besok pagi\nTakut lupa jadwal minggu depan\nBeli galon air nanti sore'}
              className="w-full rounded-2xl bg-slate-900/85 border border-slate-700 focus:border-amber-400/70 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none resize-y"
            />

            <button
              type="button"
              disabled={!rawText.trim()}
              onClick={handleProceedToSort}
              data-testid="deloop-next-sort-btn"
              className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Lanjut Pilah
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: 2-BUCKET SORT */}
        {step === 'sort' && (
          <div data-testid="deloop-step-sort" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs text-slate-400">
                {items.length} pikiran tertuang. Pilih laci tiap baris:
              </span>
              <button
                type="button"
                onClick={handleParkAll}
                data-testid="deloop-park-all-btn"
                className="text-[11px] font-medium text-indigo-300 hover:text-indigo-200 underline cursor-pointer"
              >
                Parkirkan Semua ke Luma
              </button>
            </div>

            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-slate-900/75 border border-slate-700/60 p-3 flex flex-col gap-2"
                >
                  <p className="text-xs text-slate-100 leading-relaxed">{item.text}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetBucket(item.id, 'touch')}
                      data-testid={`deloop-bucket-touch-${idx}`}
                      className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-medium transition-colors cursor-pointer ${
                        item.bucket === 'touch'
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Bisa Disentuh Nanti
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetBucket(item.id, 'park')}
                      data-testid={`deloop-bucket-park-${idx}`}
                      className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        item.bucket === 'park'
                          ? 'bg-indigo-500/25 border-indigo-400 text-indigo-200'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      Tunda / Parkirkan
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setStep('dump')}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleSaveAndRelease}
                data-testid="deloop-save-btn"
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Simpan &amp; Lepaskan (+10 XP)
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CALM CONFIRMATION & TRANSITION */}
        {step === 'done' && (
          <div data-testid="deloop-step-done" className="text-center py-2 flex flex-col gap-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-400/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-100">
                Semua pikiran sudah tertata rapi di luar kepalamu.
              </p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {summaryCounts.park > 0 &&
                  `${summaryCounts.park} pikiran dititipkan ke Kotak Titip Luma. `}
                {summaryCounts.touch > 0 &&
                  `${summaryCounts.touch} hal tersimpan lembut untuk disentuh nanti.`}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onGoToBreathing()
                }}
                data-testid="deloop-goto-breathe-btn"
                className="py-2.5 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Wind className="w-3.5 h-3.5" />
                Tarik Napas 30 Detik
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onGoToSleep()
                }}
                data-testid="deloop-goto-sleep-btn"
                className="py-2.5 px-3 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-indigo-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Moon className="w-3.5 h-3.5" />
                Mode Pengantar Tidur
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              data-testid="deloop-done-close-btn"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
            >
              Kembali ke Suaka
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
