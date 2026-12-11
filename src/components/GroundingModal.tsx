import React, { useEffect, useState } from 'react'
import { Anchor, CheckCircle2, Ear, Eye, Hand, Heart, Sparkles, Wind, X } from 'lucide-react'

interface GroundingModalProps {
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
}

const GROUNDING_STEPS = [
  {
    count: 5,
    title: '5 Hal yang Bisa Kamu Lihat',
    prompt: 'Lihat sekelilingmu pelan-pelan. Tap setiap lingkaran saat matamu menemukan 1 benda.',
    examples: 'Contoh: cahaya lampu, gelas minum, bayangan dinding, layar, atau ujung meja.',
    icon: Eye,
    accent: 'text-sky-300 bg-sky-500/15 border-sky-400/30',
  },
  {
    count: 4,
    title: '4 Hal yang Bisa Kamu Sentuh',
    prompt: 'Rasakan tekstur di sekitarmu. Tap setiap lingkaran saat menyadarinya.',
    examples: 'Contoh: lembutnya kain hijab, sandaran kursi, dinginnya udara, atau telapak tanganmu.',
    icon: Hand,
    accent: 'text-amber-300 bg-amber-500/15 border-amber-400/30',
  },
  {
    count: 3,
    title: '3 Suara yang Bisa Kamu Dengar',
    prompt: 'Dengarkan suara paling pelan di ruanganmu tanpa menilainya.',
    examples: 'Contoh: suara kipas angin, rintik hujan, kendaraan jauh, atau napasmu sendiri.',
    icon: Ear,
    accent: 'text-indigo-300 bg-indigo-500/15 border-indigo-400/30',
  },
  {
    count: 2,
    title: '2 Aroma yang Bisa Kamu Cium',
    prompt: 'Tarik napas pelan dan sadari aroma yang ada di dekatmu.',
    examples: 'Contoh: wangi teh hangat, sabun, parfum, atau segarnya udara ruangan.',
    icon: Wind,
    accent: 'text-teal-300 bg-teal-500/15 border-teal-400/30',
  },
  {
    count: 1,
    title: '1 Hal yang Terasa di Tubuh',
    prompt: 'Sadari satu sensasi nyaman atau turunkan bahumu pelan-pelan.',
    examples: 'Contoh: rasa air putih di tenggorokan, atau dada yang terasa sedikit lebih lapang.',
    icon: Heart,
    accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30',
  },
]

export const GroundingModal: React.FC<GroundingModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [stepIndex, setStepIndex] = useState(0)
  const [tappedCount, setTappedCount] = useState(0)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      setStepIndex(0)
      setTappedCount(0)
      setFinished(false)
    }
  }, [isOpen])

  if (!isOpen) return null

  const currentStep = GROUNDING_STEPS[stepIndex]
  const StepIcon = currentStep.icon

  const handleTapBubble = (idx: number) => {
    if (idx < tappedCount) return
    const nextTapped = tappedCount + 1
    setTappedCount(nextTapped)
  }

  const handleNextStep = () => {
    if (stepIndex < GROUNDING_STEPS.length - 1) {
      setStepIndex((prev) => prev + 1)
      setTappedCount(0)
    } else {
      setFinished(true)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Grounding 5-4-3-2-1"
      data-testid="grounding-modal"
    >
      <div className="relative w-full max-w-md bg-[#1E293B] border border-slate-700/70 rounded-3xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal grounding"
          data-testid="grounding-close-btn"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Progress Bar */}
        <div className="flex items-center gap-1.5 mb-5 pr-8">
          {GROUNDING_STEPS.map((s, idx) => (
            <div
              key={s.count}
              className={`h-1.5 flex-1 rounded-full transition-all ${
                finished || idx < stepIndex
                  ? 'bg-emerald-400'
                  : idx === stepIndex
                  ? 'bg-amber-400'
                  : 'bg-slate-700'
              }`}
            />
          ))}
        </div>

        {finished ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-400/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-semibold text-slate-100">
              Kamu Kembali Hadir di Saat Ini
            </h3>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Pikiranmu baru saja menurunkan jangkar dengan lembut. Luma ada di sini menemani langkahmu berikutnya.
            </p>
            <button
              type="button"
              onClick={() => {
                onComplete()
                onClose()
              }}
              data-testid="grounding-claim-btn"
              className="mt-6 w-full py-3 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              Selesai &amp; Terima +15 Clarity XP
            </button>
          </div>
        ) : (
          <div>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium mb-3 ${currentStep.accent}`}
            >
              <Anchor className="w-3.5 h-3.5" />
              Grounding 5-4-3-2-1
            </div>

            <div className="flex items-center gap-2.5">
              <div className={`p-2.5 rounded-2xl border ${currentStep.accent}`}>
                <StepIcon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-slate-100">
                {currentStep.title}
              </h3>
            </div>

            <p className="text-sm text-slate-300 mt-3 leading-relaxed">
              {currentStep.prompt}
            </p>
            <p className="text-xs text-slate-400 mt-1.5">{currentStep.examples}</p>

            {/* Interactive Tap Bubbles */}
            <div className="my-6 flex items-center justify-center gap-3 flex-wrap">
              {Array.from({ length: currentStep.count }).map((_, idx) => {
                const isTapped = idx < tappedCount
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleTapBubble(idx)}
                    data-testid={`grounding-bubble-${idx}`}
                    aria-label={`Tandai poin ke-${idx + 1}`}
                    className={`w-11 h-11 rounded-2xl border font-bold text-sm transition-all cursor-pointer flex items-center justify-center ${
                      isTapped
                        ? 'bg-amber-400/25 border-amber-300 text-amber-200 scale-105 shadow-[0_0_12px_rgba(251,191,36,0.25)]'
                        : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {isTapped ? <Sparkles className="w-4 h-4" /> : idx + 1}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400 tabular-nums">
                {tappedCount} dari {currentStep.count} disadari
              </span>
              <button
                type="button"
                onClick={handleNextStep}
                data-testid="grounding-next-btn"
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                {stepIndex < GROUNDING_STEPS.length - 1 ? 'Langkah Berikutnya' : 'Selesaikan'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
