import React, { useEffect, useState } from 'react'
import { CheckCircle2, Timer } from 'lucide-react'
import type { CounterChoiceId, QuietNote } from '../../types/quietloop'
import { COUNTER_CHOICES, COUNTER_SCENARIOS } from '../../utils/gameLogic'
import { GameShell } from './GameShell'

interface JedaSatuDetikGameProps {
  seedNote?: QuietNote
  onBack: () => void
  onComplete: () => void
}

export const JedaSatuDetikGame: React.FC<JedaSatuDetikGameProps> = ({
  seedNote,
  onBack,
  onComplete,
}) => {
  const [scenarioIdx, setScenarioIdx] = useState(0)
  const [customFact, setCustomFact] = useState(
    seedNote?.fact?.trim() || ''
  )
  const [customReaction, setCustomReaction] = useState(
    seedNote?.content || ''
  )
  const [isCustom, setIsCustom] = useState(Boolean(seedNote))
  const [selectedChoice, setSelectedChoice] = useState<CounterChoiceId | null>(null)
  const [pauseLeft, setPauseLeft] = useState<number | null>(null)

  useEffect(() => {
    if (pauseLeft === null || pauseLeft <= 0) return
    const t = window.setInterval(() => {
      setPauseLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(t)
  }, [pauseLeft])

  const preset = COUNTER_SCENARIOS[scenarioIdx]
  const activeFact = isCustom
    ? customFact.trim() || 'Tidak ada bahaya nyata saat ini.'
    : preset.knownFact
  const activeReaction = isCustom
    ? customReaction.trim() || 'Tubuh tetap terasa gelisah atau tegang.'
    : preset.oppositeReaction

  const chosen = COUNTER_CHOICES.find((c) => c.id === selectedChoice)

  return (
    <GameShell
      title="Jeda 1 Detik (Counter-Reaction Switch)"
      instruction="Akui bahwa fakta logis dan reaksi tubuh yang berkebalikan boleh hadir bersamaan, lalu pilih 1 jeda kecil."
      lumaMessage={
        chosen
          ? chosen.explanation
          : 'Tidak apa-apa kalau reaksimu berlawanan dengan logika. Pilih satu langkah kecil di atas.'
      }
      xpReward={10}
      canComplete={Boolean(selectedChoice)}
      onBack={onBack}
      onComplete={onComplete}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {COUNTER_SCENARIOS.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setIsCustom(false)
                setScenarioIdx(idx)
              }}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-medium cursor-pointer ${
                !isCustom && scenarioIdx === idx
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-slate-950/60 border-slate-700 text-slate-300'
              }`}
            >
              {sc.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsCustom(true)}
            className={`px-2.5 py-1 rounded-xl border text-[11px] font-medium cursor-pointer ${
              isCustom
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-slate-950/60 border-slate-700 text-slate-300'
            }`}
          >
            + Tulis Sendiri
          </button>
        </div>

        {isCustom && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={customFact}
              onChange={(e) => setCustomFact(e.target.value)}
              placeholder="Fakta yang diketahui..."
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-400"
            />
            <input
              type="text"
              value={customReaction}
              onChange={(e) => setCustomReaction(e.target.value)}
              placeholder="Reaksi berkebalikan yang muncul..."
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl bg-slate-950/70 border border-slate-800 p-3">
          <div>
            <span className="block text-[11px] font-semibold text-emerald-300 mb-0.5">
              Fakta yang Diketahui
            </span>
            <p className="text-xs text-slate-200">{activeFact}</p>
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-amber-300 mb-0.5">
              Reaksi Berkebalikan
            </span>
            <p className="text-xs text-slate-200">{activeReaction}</p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {COUNTER_CHOICES.map((c) => {
            const active = selectedChoice === c.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedChoice(c.id)}
                data-testid={`hub-jeda-choice-${c.id}`}
                className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-400/15 border-amber-400 text-slate-100'
                    : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{c.label}</span>
                  {active && <CheckCircle2 className="w-4 h-4 text-amber-300" />}
                </div>
                <span className="block text-[11px] text-slate-400 mt-0.5">{c.actionHint}</span>
              </button>
            )
          })}
        </div>

        {selectedChoice && (
          <div className="flex items-center justify-between">
            {pauseLeft === null ? (
              <button
                type="button"
                onClick={() => setPauseLeft(10)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-sky-200 text-[11px] cursor-pointer"
              >
                <Timer className="w-3.5 h-3.5" />
                Jeda 10 Detik (Opsional)
              </button>
            ) : pauseLeft > 0 ? (
              <span className="text-[11px] text-amber-200 tabular-nums">
                Bernapas pelan... {pauseLeft}d
              </span>
            ) : (
              <span className="text-[11px] text-emerald-300">✓ Jeda selesai</span>
            )}
          </div>
        )}
      </div>
    </GameShell>
  )
}
