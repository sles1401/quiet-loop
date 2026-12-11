import React, { useEffect, useState } from 'react'
import { CheckCircle2, PauseCircle, Sparkles, Timer, X } from 'lucide-react'
import type { CounterChoiceId, QuietNote } from '../types/quietloop'
import { COUNTER_CHOICES, COUNTER_SCENARIOS } from '../utils/gameLogic'

interface CounterSwitchModalProps {
  isOpen: boolean
  targetNote?: QuietNote
  completedCount: number
  onClose: () => void
  onComplete: (payload: {
    scenarioTitle: string
    choiceId: CounterChoiceId
    linkedNoteId?: string
  }) => void
}

export const CounterSwitchModal: React.FC<CounterSwitchModalProps> = ({
  isOpen,
  targetNote,
  completedCount,
  onClose,
  onComplete,
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    COUNTER_SCENARIOS[0].id
  )
  const [customFact, setCustomFact] = useState('')
  const [customReaction, setCustomReaction] = useState('')
  const [selectedChoice, setSelectedChoice] = useState<CounterChoiceId | null>(null)
  const [pauseSeconds, setPauseSeconds] = useState<number | null>(null)

  useEffect(() => {
    if (!isOpen) {
      setSelectedChoice(null)
      setPauseSeconds(null)
      return
    }

    if (targetNote) {
      setSelectedScenarioId('custom')
      setCustomFact(
        targetNote.fact?.trim() ||
          'Ini masih berupa pikiran/kekhawatiran di kepala, belum tentu terjadi sekarang.'
      )
      setCustomReaction(targetNote.content)
    } else {
      setSelectedScenarioId(COUNTER_SCENARIOS[0].id)
      setCustomFact('')
      setCustomReaction('')
    }
    setSelectedChoice(null)
    setPauseSeconds(null)
  }, [isOpen, targetNote])

  useEffect(() => {
    if (!isOpen || pauseSeconds === null || pauseSeconds <= 0) return
    const timer = window.setInterval(() => {
      setPauseSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isOpen, pauseSeconds])

  if (!isOpen) return null

  const isCustom = selectedScenarioId === 'custom'
  const preset =
    COUNTER_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? COUNTER_SCENARIOS[0]

  const activeFact = isCustom
    ? customFact.trim() || 'Secara objektif, tidak ada bahaya nyata saat ini.'
    : preset.knownFact

  const activeReaction = isCustom
    ? customReaction.trim() || 'Tubuh dan emosi tetap terasa tegang atau gelisah.'
    : preset.oppositeReaction

  const activeTitle = isCustom ? 'Skenario Pribadi' : preset.title
  const chosenOption = COUNTER_CHOICES.find((c) => c.id === selectedChoice)

  const handleFinish = () => {
    if (!selectedChoice) return
    onComplete({
      scenarioTitle: activeTitle,
      choiceId: selectedChoice,
      linkedNoteId: targetNote?.id,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Jeda 1 Detik — Counter-Reaction Switch"
      data-testid="counter-switch-modal"
    >
      <div className="relative w-full max-w-lg bg-[#1E293B] border border-slate-700/70 rounded-3xl p-5 sm:p-6 shadow-2xl my-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Jeda 1 Detik"
          data-testid="counter-game-close-btn"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="pr-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-medium mb-2">
            <PauseCircle className="w-3.5 h-3.5" />
            Mini-Game: Jeda 1 Detik
            {completedCount > 0 && (
              <span className="ml-1 text-amber-200/80">• {completedCount}x selesai</span>
            )}
          </div>
          <h3 className="text-lg font-semibold text-slate-100">
            Fakta &amp; Reaksi Boleh Hadir Bersamaan
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
            Kamu tidak harus langsung merasa tenang. Cukup beri jeda kecil sebelum reaksi otomatis mengambil alih.
          </p>
        </div>

        {/* Scenario Selector */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {COUNTER_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSelectedScenarioId(sc.id)}
              data-testid={`counter-scenario-${sc.id}`}
              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition-colors cursor-pointer ${
                selectedScenarioId === sc.id
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {sc.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSelectedScenarioId('custom')}
            data-testid="counter-scenario-custom"
            className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition-colors cursor-pointer ${
              isCustom
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            + Tulis Sendiri
          </button>
        </div>

        {/* Custom Scenario Inputs */}
        {isCustom && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-emerald-300 mb-1">
                Fakta yang Diketahui
              </label>
              <textarea
                rows={2}
                value={customFact}
                onChange={(e) => setCustomFact(e.target.value)}
                data-testid="counter-custom-fact"
                placeholder="Apa yang secara objektif kamu tahu?"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-emerald-400 resize-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-amber-300 mb-1">
                Reaksi Berkebalikan
              </label>
              <textarea
                rows={2}
                value={customReaction}
                onChange={(e) => setCustomReaction(e.target.value)}
                data-testid="counter-custom-reaction"
                placeholder="Apa tarikan emosi/tubuh yang tetap muncul?"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-amber-400 resize-none"
              />
            </div>
          </div>
        )}

        {/* Scenario Card Presentation */}
        <div
          data-testid="fact-reaction-scenario"
          className="mt-3.5 rounded-2xl bg-slate-900/80 border border-slate-700/60 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <div>
            <span className="block text-[11px] font-semibold text-emerald-300 mb-1">
              Fakta yang Diketahui
            </span>
            <p className="text-xs text-slate-200 leading-relaxed">{activeFact}</p>
          </div>
          <div className="sm:border-l sm:border-slate-800 sm:pl-3">
            <span className="block text-[11px] font-semibold text-amber-300 mb-1">
              Reaksi Berkebalikan yang Muncul
            </span>
            <p className="text-xs text-slate-200 leading-relaxed">{activeReaction}</p>
          </div>
        </div>

        {/* 3 Low-Pressure Micro-Switch Choices */}
        <div className="mt-4">
          <span className="block text-xs font-medium text-slate-300 mb-2">
            Pilih 1 langkah jeda kecil (tidak perlu sempurna):
          </span>
          <div className="flex flex-col gap-2">
            {COUNTER_CHOICES.map((choice) => {
              const isSelected = selectedChoice === choice.id
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => setSelectedChoice(choice.id)}
                  data-testid={`counter-choice-${choice.id}`}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-400/15 border-amber-400 ring-1 ring-amber-400/30'
                      : 'bg-slate-900/65 border-slate-700/60 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">
                      {choice.label}
                    </span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{choice.actionHint}</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Explanation & Optional 5s Pause */}
        {chosenOption && (
          <div
            data-testid="counter-choice-explanation"
            className="mt-3.5 rounded-2xl bg-sky-500/10 border border-sky-400/25 p-3.5 text-xs text-slate-200 leading-relaxed"
          >
            <p>{chosenOption.explanation}</p>
            <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
              {pauseSeconds === null ? (
                <button
                  type="button"
                  onClick={() => setPauseSeconds(5)}
                  data-testid="counter-pause-start-btn"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-200 text-[11px] font-medium transition-colors cursor-pointer"
                >
                  <Timer className="w-3.5 h-3.5" />
                  Jeda 5 Detik (Opsional)
                </button>
              ) : pauseSeconds > 0 ? (
                <span
                  data-testid="counter-pause-timer"
                  className="text-[11px] text-amber-200 font-medium tabular-nums"
                >
                  Bernapas pelan... {pauseSeconds}d (boleh langsung selesai kapan saja)
                </span>
              ) : (
                <span className="text-[11px] text-emerald-300 font-medium">
                  ✓ Jeda 5 detik selesai
                </span>
              )}
            </div>
          </div>
        )}

        {/* Complete Button */}
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            disabled={!selectedChoice}
            onClick={handleFinish}
            data-testid="counter-game-complete-btn"
            className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Sparkles className="w-4 h-4" />
            Selesai &amp; Terima +10 Clarity XP
            {targetNote?.status === 'foggy' ? ' (-1 Kabut)' : ''}
          </button>
        </div>
      </div>
    </div>
  )
}
