import React, { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { GameShell } from './GameShell'

interface JejakBuktiNyataGameProps {
  onBack: () => void
  onComplete: () => void
}

const TINY_WINS = [
  'Aku bangun dan melewati hari sampai jam ini.',
  'Aku minum air atau makan sesuatu hari ini.',
  'Aku berani membuka ruang tenang untuk merawat diriku.',
  'Aku menyelesaikan 1 hal kecil meski terasa berat.',
]

export const JejakBuktiNyataGame: React.FC<JejakBuktiNyataGameProps> = ({
  onBack,
  onComplete,
}) => {
  const [picked, setPicked] = useState<string[]>([])
  const [customWin, setCustomWin] = useState('')

  const toggleWin = (w: string) => {
    setPicked((prev) =>
      prev.includes(w) ? prev.filter((x) => x !== w) : [...prev, w].slice(0, 3)
    )
  }

  const addCustomWin = () => {
    const trimmed = customWin.trim()
    if (!trimmed) return
    setPicked((prev) => [...prev.slice(0, 2), trimmed])
    setCustomWin('')
  }

  const ready = picked.length >= 3

  return (
    <GameShell
      title="Jejak Bukti Nyata (Reality Anchor)"
      instruction="Pilih atau tulis 3 bukti nyata kecil dari hari ini (sekecil apa pun) untuk dirangkai menjadi rasi bintang."
      lumaMessage={
        ready
          ? 'Tiga bintang sudah terhubung menjadi rasi malammu. Kamu benar-benar hadir dan berusaha hari ini.'
          : `Pilih ${3 - picked.length} bukti nyata lagi.`
      }
      xpReward={15}
      canComplete={ready}
      onBack={onBack}
      onComplete={onComplete}
    >
      <div className="flex flex-col gap-3">
        {/* Constellation Preview */}
        <svg viewBox="0 0 300 68" className="w-full h-16 bg-slate-950/80 rounded-xl border border-slate-800">
          {picked.length >= 2 && (
            <line x1="60" y1="42" x2="150" y2="22" stroke="#FDE68A" strokeWidth="1.5" opacity="0.7" />
          )}
          {picked.length >= 3 && (
            <line x1="150" y1="22" x2="240" y2="44" stroke="#FDE68A" strokeWidth="1.5" opacity="0.7" />
          )}
          {[
            { cx: 60, cy: 42 },
            { cx: 150, cy: 22 },
            { cx: 240, cy: 44 },
          ].map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.cx}
              cy={pt.cy}
              r={idx < picked.length ? 5 : 3.5}
              fill={idx < picked.length ? '#FBBF24' : '#334155'}
            />
          ))}
        </svg>

        <div className="flex flex-col gap-1.5">
          {TINY_WINS.map((w, idx) => {
            const active = picked.includes(w)
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleWin(w)}
                data-testid={`jejak-win-${idx}`}
                className={`text-left px-3 py-2 rounded-xl border text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-400/15 border-amber-400 text-amber-100'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-900'
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-amber-300' : 'text-slate-600'}`} />
                <span>{w}</span>
              </button>
            )
          })}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={customWin}
            onChange={(e) => setCustomWin(e.target.value)}
            placeholder="Tambah bukti nyata versimu..."
            className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={addCustomWin}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium cursor-pointer"
          >
            Tambah
          </button>
        </div>
      </div>
    </GameShell>
  )
}
