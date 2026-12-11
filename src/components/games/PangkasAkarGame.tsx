import React, { useState } from 'react'
import { Check, Scissors } from 'lucide-react'
import type { QuietNote } from '../../types/quietloop'
import { GameShell } from './GameShell'

interface PangkasAkarGameProps {
  seedNote?: QuietNote
  onBack: () => void
  onComplete: () => void
}

const BRANCHES = [
  {
    id: 'b1',
    text: 'Bagaimana reaksi atau penilaian orang lain nanti?',
    outOfControl: true,
  },
  {
    id: 'b2',
    text: 'Skenario terburuk yang belum tentu terjadi.',
    outOfControl: true,
  },
  {
    id: 'b3',
    text: 'Satu langkah kecil yang bisa aku lakukan dalam 10 menit ke depan.',
    outOfControl: false,
  },
]

const TODAY_ACTIONS = [
  'Siapkan 1 hal paling sederhana saja, bukan semuanya.',
  'Istirahat 10 menit dulu sebelum lanjut.',
  'Tulis 1 pertanyaan atau bantuan yang bisa ditanyakan besok.',
]

export const PangkasAkarGame: React.FC<PangkasAkarGameProps> = ({
  seedNote,
  onBack,
  onComplete,
}) => {
  const [worryRoot, setWorryRoot] = useState(
    seedNote?.content || 'Kepalaku muter memikirkan hal yang belum selesai'
  )
  const [prunedIds, setPrunedIds] = useState<string[]>([])
  const [chosenAction, setChosenAction] = useState<string | null>(null)

  const togglePrune = (id: string) => {
    setPrunedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const outOfControlPruned =
    prunedIds.includes('b1') && prunedIds.includes('b2')

  return (
    <GameShell
      title="Pangkas Akar Pikiran"
      instruction="Pangkas cabang kekhawatiran yang berada di luar kendalimu, lalu pilih 1 langkah realistis untuk hari ini."
      lumaMessage={
        outOfControlPruned && chosenAction
          ? 'Cabang yang tidak perlu sudah dipangkas. Fokus kita jadi jauh lebih ringan.'
          : 'Tap cabang yang di luar kendali untuk memangkasnya pelan-pelan.'
      }
      xpReward={15}
      canComplete={outOfControlPruned && Boolean(chosenAction)}
      onBack={onBack}
      onComplete={onComplete}
    >
      <div className="flex flex-col gap-3">
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">
            Akar Pikiran Saat Ini:
          </label>
          <input
            type="text"
            value={worryRoot}
            onChange={(e) => setWorryRoot(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-slate-100 outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex flex-col gap-2">
          {BRANCHES.map((branch) => {
            const isPruned = prunedIds.includes(branch.id)
            return (
              <div
                key={branch.id}
                className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-all ${
                  isPruned
                    ? 'bg-slate-950/30 border-slate-800 opacity-50 line-through'
                    : branch.outOfControl
                    ? 'bg-slate-950/80 border-sky-400/25'
                    : 'bg-emerald-500/10 border-emerald-400/35'
                }`}
              >
                <span className="text-xs text-slate-200">{branch.text}</span>
                {branch.outOfControl ? (
                  <button
                    type="button"
                    onClick={() => togglePrune(branch.id)}
                    data-testid={`prune-branch-${branch.id}`}
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 text-[11px] font-medium cursor-pointer"
                  >
                    <Scissors className="w-3 h-3" />
                    {isPruned ? 'Pulihkan' : 'Pangkas'}
                  </button>
                ) : (
                  <span className="shrink-0 text-[11px] text-emerald-300 font-medium">
                    Dalam Kendali
                  </span>
                )}
              </div>
            )
          })}
        </div>

        <div className="pt-2 border-t border-slate-800">
          <span className="block text-[11px] font-medium text-emerald-300 mb-1.5">
            Pilih 1 langkah realistis hari ini:
          </span>
          <div className="flex flex-col gap-1.5">
            {TODAY_ACTIONS.map((act, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setChosenAction(act)}
                data-testid={`pangkas-action-${idx}`}
                className={`text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 cursor-pointer ${
                  chosenAction === act
                    ? 'bg-emerald-400/15 border-emerald-400 text-emerald-100'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-900'
                }`}
              >
                <span>{act}</span>
                {chosenAction === act && <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </GameShell>
  )
}
