import React, { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import type { MoodTag, QuietNote } from '../types/quietloop'
import { MOOD_OPTIONS } from '../utils/gameLogic'

interface GentleInsightsProps {
  notes: QuietNote[]
}

export const GentleInsights: React.FC<GentleInsightsProps> = ({ notes }) => {
  const [expanded, setExpanded] = useState(false)

  const insights = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
    const recent = notes.filter((n) => new Date(n.createdAt).getTime() >= sevenDaysAgo)
    const clearedRecent = recent.filter((n) => n.status === 'clear').length

    const moodCounts: Partial<Record<MoodTag, number>> = {}
    recent.forEach((n) => {
      moodCounts[n.mood] = (moodCounts[n.mood] ?? 0) + 1
    })

    let topMood: MoodTag | null = null
    let topCount = 0
    for (const [m, count] of Object.entries(moodCounts) as [MoodTag, number][]) {
      if (count > topCount) {
        topMood = m
        topCount = count
      }
    }

    const topMoodLabel = topMood
      ? MOOD_OPTIONS.find((opt) => opt.id === topMood)?.label ?? '-'
      : '-'

    return {
      recentCount: recent.length,
      clearedRecent,
      topMoodLabel,
    }
  }, [notes])

  if (notes.length === 0) return null

  return (
    <section
      aria-label="Jejak Tenang Mingguan"
      data-testid="gentle-insights"
      className="bg-slate-900/60 border border-slate-800 rounded-2xl px-4 py-3"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        data-testid="gentle-insights-toggle"
        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Jejak Tenang 7 Hari Terakhir</span>
          <span className="text-[11px] text-slate-500">
            ({insights.recentCount} catatan)
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-center">
          <div className="bg-slate-950/50 rounded-xl p-2.5">
            <span className="block text-[11px] text-slate-400">Dituangkan</span>
            <span className="text-base font-bold text-slate-100 tabular-nums">
              {insights.recentCount}
            </span>
          </div>
          <div className="bg-slate-950/50 rounded-xl p-2.5">
            <span className="block text-[11px] text-slate-400">Sudah Jernih</span>
            <span className="text-base font-bold text-emerald-300 tabular-nums">
              {insights.clearedRecent}
            </span>
          </div>
          <div className="bg-slate-950/50 rounded-xl p-2.5">
            <span className="block text-[11px] text-slate-400">Sering Hadir</span>
            <span className="text-xs font-semibold text-amber-200 leading-tight block mt-1">
              {insights.topMoodLabel}
            </span>
          </div>
        </div>
      )}
    </section>
  )
}
