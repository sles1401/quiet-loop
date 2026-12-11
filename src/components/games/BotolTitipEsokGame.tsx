import React, { useState } from 'react'
import { Wine } from 'lucide-react'
import { GameShell } from './GameShell'

interface BotolTitipEsokGameProps {
  onBack: () => void
  onComplete: (thoughtsToPark: string[]) => void
}

const PRESET_NIGHT_THOUGHTS = [
  'Urusan besok pagi yang belum bisa dikerjakan malam ini',
  'Kekhawatiran soal hasil yang belum tentu terjadi',
  'Rasa ingin membereskan semuanya sekaligus malam ini',
]

export const BotolTitipEsokGame: React.FC<BotolTitipEsokGameProps> = ({
  onBack,
  onComplete,
}) => {
  const [selected, setSelected] = useState<string[]>([])
  const [customThought, setCustomThought] = useState('')
  const [sealed, setSealed] = useState(false)

  const togglePreset = (t: string) => {
    setSelected((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t].slice(0, 3)
    )
  }

  const allThoughts = [
    ...selected,
    ...(customThought.trim() ? [customThought.trim()] : []),
  ].slice(0, 3)

  return (
    <GameShell
      title="Botol Titip Esok"
      instruction="Masukkan 1–3 pikiran larut malam ke dalam botol kaca bercahaya, segel, lalu titipkan ke Kotak Titip Luma."
      lumaMessage={
        sealed
          ? 'Botol sudah disegel rapat. Pikiran ini aman Luma jaga sampai besok.'
          : 'Pilih atau tulis pikiran yang boleh dititipkan dulu malam ini.'
      }
      xpReward={10}
      canComplete={sealed && allThoughts.length > 0}
      completeLabel="Titipkan ke Luma & Terima +10 Clarity XP"
      onBack={onBack}
      onComplete={() => onComplete(allThoughts)}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          {PRESET_NIGHT_THOUGHTS.map((t, idx) => {
            const active = selected.includes(t)
            return (
              <button
                key={idx}
                type="button"
                onClick={() => togglePreset(t)}
                data-testid={`botol-preset-${idx}`}
                className={`text-left px-3 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-500/20 border-indigo-400 text-indigo-100'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-900'
                }`}
              >
                {t}
              </button>
            )
          })}
        </div>

        <input
          type="text"
          value={customThought}
          onChange={(e) => setCustomThought(e.target.value)}
          data-testid="botol-custom-input"
          placeholder="Atau tulis 1 pikiran lain yang ingin dititip..."
          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-400"
        />

        <button
          type="button"
          disabled={allThoughts.length === 0 || sealed}
          onClick={() => setSealed(true)}
          data-testid="botol-seal-btn"
          className={`py-2 px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            sealed
              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
              : 'bg-indigo-500/20 hover:bg-indigo-500/30 border-indigo-400/40 text-indigo-200 disabled:opacity-50'
          }`}
        >
          <Wine className="w-3.5 h-3.5" />
          {sealed ? '✓ Botol Kaca Sudah Disegel' : `Segel ${allThoughts.length} Pikiran ke Botol`}
        </button>
      </div>
    </GameShell>
  )
}
