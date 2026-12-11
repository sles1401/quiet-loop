import React from 'react'
import { CheckCircle2, Circle, Compass } from 'lucide-react'
import { DAILY_QUESTS, getTodayDateKey } from '../utils/gameLogic'
import type { DailyQuestProgress } from '../types/quietloop'

interface DailyQuestsCardProps {
  progress?: DailyQuestProgress
  onCompleteQuest: (questId: string) => void
}

export const DailyQuestsCard: React.FC<DailyQuestsCardProps> = ({
  progress,
  onCompleteQuest,
}) => {
  const today = getTodayDateKey()
  const completedIds = progress?.date === today ? progress.completedIds : []
  const completedCount = DAILY_QUESTS.filter((q) => completedIds.includes(q.id)).length

  return (
    <section
      aria-label="Misi Harian Lembut"
      data-testid="daily-quests-card"
      className="bg-[#1E293B]/75 backdrop-blur-md border border-slate-700/60 rounded-3xl p-4 sm:p-5 shadow-lg"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-300" />
            Misi Harian Lembut
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Tanpa hukuman jika terlewat. Lakukan pelan-pelan semampumu.
          </p>
        </div>
        <span
          data-testid="daily-quests-count"
          className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-400/15 text-amber-200 border border-amber-400/30 tabular-nums"
        >
          {completedCount}/{DAILY_QUESTS.length} selesai
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {DAILY_QUESTS.map((quest) => {
          const isDone = completedIds.includes(quest.id)
          return (
            <button
              key={quest.id}
              type="button"
              disabled={isDone}
              onClick={() => onCompleteQuest(quest.id)}
              data-testid={`daily-quest-${quest.id}`}
              className={`w-full text-left flex items-center justify-between gap-3 p-3 rounded-2xl border transition-all ${
                isDone
                  ? 'bg-emerald-500/10 border-emerald-400/25 opacity-80 cursor-default'
                  : 'bg-slate-900/65 hover:bg-slate-900 border-slate-700/60 hover:border-amber-400/40 cursor-pointer'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <span
                    className={`block text-xs font-semibold ${
                      isDone ? 'text-emerald-200 line-through' : 'text-slate-100'
                    }`}
                  >
                    {quest.title}
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-0.5">
                    {quest.description}
                  </span>
                </div>
              </div>
              <span
                className={`shrink-0 px-2 py-0.5 rounded-lg text-[11px] font-semibold tabular-nums ${
                  isDone
                    ? 'bg-emerald-400/15 text-emerald-300'
                    : 'bg-amber-400/15 text-amber-300'
                }`}
              >
                +{quest.xp} XP
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
