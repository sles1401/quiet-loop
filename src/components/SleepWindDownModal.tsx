import React, { useEffect, useState } from 'react'
import { Moon, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import { soundscape } from '../utils/soundscape'

interface SleepWindDownModalProps {
  isOpen: boolean
  onClose: () => void
  onComplete: (closingThought?: string) => void
}

const TIMER_PRESETS = [
  { label: '5 Menit', seconds: 5 * 60 },
  { label: '10 Menit', seconds: 10 * 60 },
  { label: '15 Menit', seconds: 15 * 60 },
]

function formatMMSS(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export const SleepWindDownModal: React.FC<SleepWindDownModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [selectedSeconds, setSelectedSeconds] = useState(5 * 60)
  const [secondsLeft, setSecondsLeft] = useState(5 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [rainOn, setRainOn] = useState(false)
  const [closingThought, setClosingThought] = useState('')

  useEffect(() => {
    if (!isOpen) {
      setIsRunning(false)
      setSecondsLeft(selectedSeconds)
      setClosingThought('')
      if (rainOn) {
        soundscape.stop()
        setRainOn(false)
      }
      return
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen || !isRunning) return
    if (secondsLeft <= 0) {
      setIsRunning(false)
      return
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [isOpen, isRunning, secondsLeft])

  if (!isOpen) return null

  const toggleRain = () => {
    if (rainOn) {
      soundscape.stop()
      setRainOn(false)
    } else {
      soundscape.start('light_rain')
      setRainOn(true)
    }
  }

  const handleFinish = () => {
    if (rainOn) {
      soundscape.stop()
      setRainOn(false)
    }
    onComplete(closingThought)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040711]/95 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Mode Pengantar Tidur"
      data-testid="sleep-winddown-modal"
    >
      <div className="relative w-full max-w-md bg-[#0B1221] border border-slate-800/90 rounded-3xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup mode pengantar tidur"
          data-testid="sleep-close-btn"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-500 hover:text-slate-200 hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center text-amber-200/80 mb-3">
            <Moon className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-slate-200">
            Mode Pengantar Tidur
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Layar diredupkan lembut. Luma menemani sampai matamu terasa berat.
          </p>
        </div>

        {/* Timer & Rain Controls */}
        <div className="mt-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 p-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            {TIMER_PRESETS.map((preset) => (
              <button
                key={preset.seconds}
                type="button"
                onClick={() => {
                  setSelectedSeconds(preset.seconds)
                  setSecondsLeft(preset.seconds)
                  setIsRunning(false)
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  selectedSeconds === preset.seconds
                    ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/40'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div
            data-testid="sleep-timer-display"
            className="text-3xl font-bold text-amber-200/90 tabular-nums my-2"
          >
            {formatMMSS(secondsLeft)}
          </div>

          <div className="flex items-center justify-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => setIsRunning((prev) => !prev)}
              data-testid="sleep-timer-toggle"
              className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
            >
              {isRunning ? 'Jeda Timer' : 'Mulai Timer'}
            </button>

            <button
              type="button"
              onClick={toggleRain}
              data-testid="sleep-rain-toggle"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                rainOn
                  ? 'bg-sky-500/15 border-sky-400/30 text-sky-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {rainOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              Hujan Malam
            </button>
          </div>
        </div>

        {/* Closing Question */}
        <div className="mt-4">
          <label
            htmlFor="sleep-closing-input"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Apa 1 hal yang boleh kamu ikhlaskan malam ini? (Opsional)
          </label>
          <textarea
            id="sleep-closing-input"
            value={closingThought}
            onChange={(e) => setClosingThought(e.target.value)}
            data-testid="sleep-closing-input"
            rows={2}
            placeholder="Contoh: Aku sudah melakukan semampuku hari ini, sisanya biar besok..."
            className="w-full rounded-xl bg-slate-950/80 border border-slate-800 focus:border-indigo-400/50 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-600 outline-none resize-none"
          />
        </div>

        <button
          type="button"
          onClick={handleFinish}
          data-testid="sleep-finish-btn"
          className="mt-4 w-full py-2.5 px-4 rounded-xl bg-amber-400/90 hover:bg-amber-300 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Tutup Hari &amp; Istirahat (+10 XP)
        </button>
      </div>
    </div>
  )
}
