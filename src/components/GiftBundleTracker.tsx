import React from 'react'
import { CheckCircle2, Circle, Gift, X } from 'lucide-react'
import type { GiftBundleQuest } from '../types/quietloop'

interface GiftBundleTrackerProps {
  bundle: GiftBundleQuest[]
  onCompleteQuest: (questId: string) => void
  onDismiss: () => void
}

export const GiftBundleTracker: React.FC<GiftBundleTrackerProps> = ({
  bundle,
  onCompleteQuest,
  onDismiss,
}) => {
  if (bundle.length === 0) return null

  const doneCount = bundle.filter((q) => q.completed).length

  return (
    <section
      aria-label="Bundel Misi Hadiah Luma"
      data-testid="gift-bundle-tracker"
      className="bg-amber-400/10 border border-amber-400/30 rounded-2xl p-4"
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
          <Gift className="w-4 h-4" />
          <span>Bundel Hadiah Jalur Lentera</span>
          <span className="text-[11px] font-normal text-amber-300/80 tabular-nums">
            ({doneCount}/{bundle.length})
          </span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup bundel hadiah"
          data-testid="gift-bundle-dismiss-btn"
          className="text-slate-400 hover:text-slate-200 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-[11px] text-slate-300 mb-2.5">
        Selesaikan pelan-pelan sesukamu—tidak harus semuanya sekaligus.
      </p>

      <div className="flex flex-col gap-1.5">
        {bundle.map((q) => (
          <button
            key={q.id}
            type="button"
            disabled={q.completed}
            onClick={() => onCompleteQuest(q.id)}
            data-testid={`bundle-tracker-quest-${q.id}`}
            className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 transition-colors ${
              q.completed
                ? 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200 line-through opacity-75 cursor-default'
                : 'bg-slate-900/75 hover:bg-slate-900 border-slate-700/70 text-slate-200 cursor-pointer'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {q.completed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              )}
              <span>{q.label}</span>
            </span>
            <span className="shrink-0 text-[11px] font-semibold text-amber-300">
              +{q.xp} XP
              {q.rewardType === 'firefly'
                ? ' & +1 Kunang'
                : q.rewardType === 'calm_fog'
                ? ' & -1 Kabut'
                : ''}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
