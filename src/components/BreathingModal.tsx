import React, { useEffect, useState } from 'react'
import { CheckCircle2, Wind, X } from 'lucide-react'

interface BreathingModalProps {
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
}

const TOTAL_SECONDS = 30

function getBreathPhase(elapsed: number): {
  label: string
  hint: string
  scaleClass: string
} {
  const cyclePos = elapsed % 12
  if (cyclePos < 4) {
    return {
      label: 'Tarik Napas',
      hint: 'Hirup udara perlahan lewat hidung (4 detik)',
      scaleClass: 'scale-125 bg-sky-400/25 border-sky-300/60',
    }
  }
  if (cyclePos < 8) {
    return {
      label: 'Tahan Sebentar',
      hint: 'Rasakan ketenangan di dada (4 detik)',
      scaleClass: 'scale-125 bg-amber-400/25 border-amber-300/60',
    }
  }
  return {
    label: 'Hembuskan Pelan',
    hint: 'Lepaskan beban lewat mulut (4 detik)',
    scaleClass: 'scale-95 bg-indigo-400/20 border-indigo-300/40',
  }
}

export const BreathingModal: React.FC<BreathingModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(TOTAL_SECONDS)
      setFinished(false)
      return
    }

    if (secondsLeft <= 0) {
      setFinished(true)
      return
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setFinished(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [isOpen, secondsLeft])

  if (!isOpen) return null

  const elapsed = TOTAL_SECONDS - secondsLeft
  const phase = getBreathPhase(elapsed)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Latihan Pernapasan 30 Detik"
      data-testid="breathing-modal"
    >
      <div className="relative w-full max-w-md bg-[#1E293B] border border-slate-700/70 rounded-3xl p-6 shadow-2xl text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal pernapasan"
          data-testid="breathing-close-btn"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-medium mb-4">
          <Wind className="w-3.5 h-3.5" />
          Ritme 4-4-4 Bersama Luma
        </div>

        <h3 className="text-xl font-semibold text-slate-100">
          {finished ? 'Sesi Napas Selesai' : phase.label}
        </h3>
        <p className="text-sm text-slate-400 mt-1 min-h-[20px]">
          {finished
            ? 'Terima kasih sudah memberi ruang bagi dirimu sendiri.'
            : phase.hint}
        </p>

        {/* Breathing Visual Circle */}
        <div className="my-8 flex items-center justify-center">
          <div
            className={`w-36 h-36 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-1000 ease-in-out ${
              finished
                ? 'scale-105 bg-emerald-400/20 border-emerald-400/60'
                : phase.scaleClass
            }`}
          >
            {finished ? (
              <CheckCircle2 className="w-10 h-10 text-emerald-300" />
            ) : (
              <>
                <span
                  data-testid="breathing-timer"
                  className="text-3xl font-bold text-slate-100 tabular-nums"
                >
                  {secondsLeft}d
                </span>
                <span className="text-[11px] text-slate-300 mt-1">
                  dari 30 detik
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          {finished ? (
            <button
              type="button"
              onClick={() => {
                onComplete()
                onClose()
              }}
              data-testid="breathing-claim-btn"
              className="w-full py-3 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              Selesai &amp; Terima +10 Clarity XP
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-colors cursor-pointer"
            >
              Tutup Sebentar
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
