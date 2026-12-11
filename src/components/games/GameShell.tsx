import React from 'react'
import { ArrowLeft, Sparkles } from 'lucide-react'

interface GameShellProps {
  title: string
  instruction: string
  lumaMessage: string
  xpReward: number
  canComplete: boolean
  completeLabel?: string
  onBack: () => void
  onComplete: () => void
  children: React.ReactNode
}

export const GameShell: React.FC<GameShellProps> = ({
  title,
  instruction,
  lumaMessage,
  xpReward,
  canComplete,
  completeLabel,
  onBack,
  onComplete,
  children,
}) => {
  return (
    <div className="flex flex-col gap-4" data-testid="minigame-shell">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          data-testid="minigame-back-btn"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Hub
        </button>
        <span className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-[11px] font-semibold text-amber-200 tabular-nums">
          +{xpReward} Clarity XP
        </span>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{instruction}</p>
      </div>

      {/* Game Body */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-700/60 p-4">
        {children}
      </div>

      {/* Luma Encouragement */}
      <div className="rounded-2xl bg-slate-900/90 border border-amber-400/20 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-300">
        <span className="mt-1 shrink-0 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#FBBF24]" />
        <p>{lumaMessage}</p>
      </div>

      {/* Complete Button */}
      <button
        type="button"
        disabled={!canComplete}
        onClick={onComplete}
        data-testid="minigame-complete-btn"
        className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
      >
        <Sparkles className="w-4 h-4" />
        {completeLabel || `Selesai & Terima +${xpReward} Clarity XP`}
      </button>
    </div>
  )
}
