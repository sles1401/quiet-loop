import React, { useMemo, useState } from 'react'
import { HeartHandshake, Plus, RefreshCw } from 'lucide-react'
import type { MoodTag } from '../types/quietloop'
import { AFFIRMATION_CARDS, getDynamicAffirmations } from '../utils/gameLogic'
import { soundscape } from '../utils/soundscape'

interface FireflyAffirmationCardProps {
  fireflyCount: number
  fogLoad: number
  lastMood?: MoodTag
  customAffirmations: string[]
  onAddAffirmation: (text: string) => void
}

const FIREFLY_WHISPERS = [
  'Kunang-kunang ini menyimpan satu momen saat kamu memilih tetap lembut pada dirimu.',
  'Cahaya kecil di malam gelap tetaplah cahaya. Kamu tidak harus terburu-buru.',
  'Satu napas pelan saja sudah cukup untuk saat ini.',
  'Pikiran boleh ramai di luar, tapi di dalam toples ini semuanya aman.',
  'Setiap kali kamu melepas beban, ada ruang baru yang ikut bernapas.',
]

const DOT_POSITIONS = [
  { cx: 24, cy: 36, delay: '0s' },
  { cx: 36, cy: 29, delay: '0.6s' },
  { cx: 29, cy: 46, delay: '1.2s' },
  { cx: 40, cy: 43, delay: '0.3s' },
  { cx: 22, cy: 26, delay: '1.7s' },
  { cx: 33, cy: 39, delay: '0.9s' },
  { cx: 27, cy: 52, delay: '1.4s' },
  { cx: 39, cy: 51, delay: '0.5s' },
]

export const FireflyAffirmationCard: React.FC<FireflyAffirmationCardProps> = ({
  fireflyCount,
  fogLoad,
  lastMood,
  customAffirmations,
  onAddAffirmation,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [shownIds, setShownIds] = useState<string[]>([])
  const [reshuffleNotice, setReshuffleNotice] = useState(false)
  const [activeFireflyIdx, setActiveFireflyIdx] = useState<number | null>(null)
  const [whisper, setWhisper] = useState<string | null>(null)
  const [showCustomForm, setShowCustomForm] = useState(false)
  const [customText, setCustomText] = useState('')

  const deck = useMemo(() => {
    const custom = customAffirmations.map((text, idx) => ({
      id: `custom_${idx}_${text.slice(0, 12)}`,
      text,
      isCustom: true,
    }))
    const dynamic = getDynamicAffirmations(fogLoad, fireflyCount, lastMood).map(
      (text, idx) => ({
        id: `dyn_${idx}`,
        text,
        isCustom: false,
      })
    )
    const builtin = AFFIRMATION_CARDS.map((text, idx) => ({
      id: `builtin_${idx}`,
      text,
      isCustom: false,
    }))
    return [...custom, ...dynamic, ...builtin]
  }, [customAffirmations, fogLoad, fireflyCount, lastMood])

  const safeIdx = currentIdx < deck.length ? currentIdx : 0
  const currentCard = deck[safeIdx]

  const handleNextCard = () => {
    if (deck.length <= 1) return

    const updatedShown = shownIds.includes(currentCard.id)
      ? shownIds
      : [...shownIds, currentCard.id]

    const remainingIndices = deck
      .map((item, idx) => ({ id: item.id, idx }))
      .filter((item) => !updatedShown.includes(item.id))

    if (remainingIndices.length === 0) {
      // Automatic reshuffle cycle
      setShownIds([])
      setReshuffleNotice(true)
      const nextIndex = (safeIdx + 1) % deck.length
      setCurrentIdx(nextIndex)
    } else {
      setReshuffleNotice(false)
      setShownIds(updatedShown)
      setCurrentIdx(remainingIndices[0].idx)
    }
  }

  const handleTapFirefly = (idx: number) => {
    setActiveFireflyIdx(idx)
    setWhisper(FIREFLY_WHISPERS[idx % FIREFLY_WHISPERS.length])
    soundscape.playChime('soft')
  }

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customText.trim()) return
    onAddAffirmation(customText)
    setCustomText('')
    setShowCustomForm(false)
    setCurrentIdx(0)
    setReshuffleNotice(false)
  }

  // Always show at least 2 ambient gentle lights even when fireflyCount is 0
  const visibleDots = Math.min(DOT_POSITIONS.length, Math.max(2, fireflyCount))

  return (
    <section
      aria-label="Toples Kunang-Kunang dan Kartu Afirmasi"
      data-testid="firefly-affirmation-card"
      className="bg-[#1E293B]/75 backdrop-blur-md border border-slate-700/60 rounded-3xl p-4 sm:p-5 shadow-lg flex flex-col gap-4"
    >
      {/* Top: Interactive Firefly Jar */}
      <div className="flex items-center gap-3.5">
        <div className="shrink-0 w-16 h-18 rounded-2xl bg-slate-900/85 border border-slate-700/60 flex items-center justify-center">
          <svg
            viewBox="0 0 64 68"
            className="w-14 h-16"
            role="group"
            aria-label="Toples Kunang-Kunang Interaktif"
          >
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
              const pos = DOT_POSITIONS[idx]
              const isAmbientOnly = fireflyCount === 0
              const isSelected = activeFireflyIdx === idx
              return (
                <g
                  key={idx}
                  onClick={() => handleTapFirefly(idx)}
                  data-testid={`jar-firefly-${idx}`}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle cx={pos.cx} cy={pos.cy} r="7" fill="#FBBF24" opacity="0.28" />
                  )}
                  <circle
                    cx={pos.cx}
                    cy={pos.cy}
                    r={isSelected ? 3.4 : isAmbientOnly ? 2.1 : 2.6}
                    fill={isAmbientOnly ? '#FDE68A' : '#FBBF24'}
                    opacity={isAmbientOnly ? 0.55 : 1}
                    className="animate-twinkle"
                    style={{ animationDelay: pos.delay }}
                  />
                </g>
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
            {fireflyCount === 0
              ? 'Tap cahaya lembut di dalam toples untuk bisikan tenang.'
              : 'Tap kunang-kunang di dalam toples untuk melihat bisikan hangat.'}
          </p>
        </div>
      </div>

      {/* Firefly Tap Whisper */}
      {whisper && (
        <div
          data-testid="firefly-whisper"
          className="rounded-xl bg-amber-400/10 border border-amber-400/25 px-3 py-2 text-[11px] text-amber-100 leading-relaxed"
        >
          ✦ {whisper}
        </div>
      )}

      {/* Bottom: Self-Kindness Affirmation Card + Reshuffle + Custom Cards */}
      <div className="rounded-2xl bg-slate-900/75 border border-amber-400/20 p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
            <HeartHandshake className="w-3.5 h-3.5" />
            Pelukan Kata dari Luma
            {currentCard.isCustom && (
              <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[10px]">
                Kartu Pribadi
              </span>
            )}
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowCustomForm((prev) => !prev)}
              data-testid="toggle-custom-affirmation-btn"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 hover:text-emerald-200 transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Tulis Kartu Sendiri
            </button>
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
        </div>

        <p
          data-testid="affirmation-text"
          className="text-xs text-slate-200 leading-relaxed italic"
        >
          "{currentCard.text}"
        </p>

        {reshuffleNotice && (
          <p
            data-testid="affirmation-reshuffle-notice"
            className="text-[11px] text-sky-300/90"
          >
            ✦ Siklus kartu diperbarui — Luma menyusun ulang pelukan kata untukmu.
          </p>
        )}

        {showCustomForm && (
          <form onSubmit={handleSaveCustom} className="pt-2 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              data-testid="custom-affirmation-input"
              placeholder="Tulis pengingat tenang pribadimu..."
              className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              disabled={!customText.trim()}
              data-testid="save-custom-affirmation-btn"
              className="px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
            >
              Simpan
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
