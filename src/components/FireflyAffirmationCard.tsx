import React, { useState } from 'react'
import { HeartHandshake, RefreshCw } from 'lucide-react'
import { AFFIRMATION_CARDS } from '../utils/gameLogic'

interface FireflyAffirmationCardProps {
  fireflyCount: number
}

export const FireflyAffirmationCard: React.FC<FireflyAffirmationCardProps> = ({
  fireflyCount,
}) => {
  const [cardIndex, setCardIndex] = useState(0)

  const handleNextCard = () => {
    setCardIndex((prev) => (prev + 1) % AFFIRMATION_CARDS.length)
  }

  // Render up to 7 glowing firefly dots inside the jar visually
  const visibleDots = Math.min(7, fireflyCount)
  const dotPositions = [
    { cx: 24, cy: 36, delay: '0s' },
    { cx: 36, cy: 29, delay: '0.6s' },
    { cx: 29, cy: 46, delay: '1.2s' },
    { cx: 40, cy: 43, delay: '0.3s' },
    { cx: 22, cy: 26, delay: '1.7s' },
    { cx: 33, cy: 39, delay: '0.9s' },
    { cx: 27, cy: 52, delay: '1.4s' },
  ]

  return (
    <section
      aria-label="Toples Kunang-Kunang dan Kartu Afirmasi"
      data-testid="firefly-affirmation-card"
      className="bg-[#1E293B]/75 backdrop-blur-md border border-slate-700/60 rounded-3xl p-4 sm:p-5 shadow-lg flex flex-col gap-4"
    >
      {/* Top: Firefly Jar */}
      <div className="flex items-center gap-3.5">
        <div className="shrink-0 w-14 h-16 rounded-2xl bg-slate-900/80 border border-slate-700/60 flex items-center justify-center">
          <svg viewBox="0 0 64 68" className="w-12 h-14" aria-hidden="true">
            {/* Jar Lid */}
            <rect x="20" y="6" width="24" height="6" rx="2" fill="#94A3B8" />
            {/* Jar Body */}
            <path
              d="M18 14 Q14 18 14 26 L14 54 Q14 60 22 60 L42 60 Q50 60 50 54 L50 26 Q50 18 46 14 Z"
              fill="#0F172A"
              stroke="#475569"
              strokeWidth="2"
            />
            {Array.from({ length: visibleDots }).map((_, idx) => {
              const pos = dotPositions[idx]
              return (
                <circle
                  key={idx}
                  cx={pos.cx}
                  cy={pos.cy}
                  r="2.4"
                  fill="#FBBF24"
                  className="animate-twinkle"
                  style={{ animationDelay: pos.delay }}
                />
              )
            })}
          </svg>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-100">
              Toples Kunang-Kunang
            </h3>
            <span
              data-testid="firefly-count-value"
              className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/15 text-amber-300 border border-amber-400/30 tabular-nums"
            >
              {fireflyCount}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
            Setiap catatan yang kamu lepaskan berubah menjadi cahaya kecil di sini.
          </p>
        </div>
      </div>

      {/* Bottom: Self-Kindness Affirmation Card */}
      <div className="rounded-2xl bg-slate-900/75 border border-amber-400/20 p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
            <HeartHandshake className="w-3.5 h-3.5" />
            Pelukan Kata dari Luma
          </span>
          <button
            type="button"
            onClick={handleNextCard}
            data-testid="next-affirmation-btn"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-300 hover:text-sky-200 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            Kartu Lain
          </button>
        </div>
        <p
          data-testid="affirmation-text"
          className="text-xs text-slate-200 leading-relaxed italic"
        >
          "{AFFIRMATION_CARDS[cardIndex]}"
        </p>
      </div>
    </section>
  )
}
