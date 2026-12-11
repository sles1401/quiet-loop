import React, { useState } from 'react'
import { GameShell } from './GameShell'

interface TimbanganKendaliGameProps {
  onBack: () => void
  onComplete: () => void
}

const WORRY_ITEMS = [
  'Cara aku berbicara pada diriku sendiri hari ini',
  'Komentar atau suasana hati orang lain',
  'Cuaca dan macet di perjalanan besok',
  'Kapan aku memilih berhenti sejenak untuk minum & napas',
  'Kejadian masa lalu yang sudah lewat',
]

export const TimbanganKendaliGame: React.FC<TimbanganKendaliGameProps> = ({
  onBack,
  onComplete,
}) => {
  const [index, setIndex] = useState(0)
  const [inControl, setInControl] = useState<string[]>([])
  const [outControlCount, setOutControlCount] = useState(0)

  const finished = index >= WORRY_ITEMS.length
  const current = WORRY_ITEMS[Math.min(index, WORRY_ITEMS.length - 1)]

  const assign = (bucket: 'in' | 'out') => {
    if (finished) return
    if (bucket === 'in') {
      setInControl((prev) => [...prev, current])
    } else {
      setOutControlCount((prev) => prev + 1)
    }
    setIndex((prev) => prev + 1)
  }

  return (
    <GameShell
      title="Timbangan Kendali (Circle of Control)"
      instruction="Kelompokkan hal yang sedang membebani pikiran: yang di luar kendali akan larut menjadi kabut ringan."
      lumaMessage={
        finished
          ? `${outControlCount} beban di luar kendali sudah larut menjadi kabut. Simpan energimu untuk yang bisa kamu pegang.`
          : 'Tentukan apakah hal ini berada di dalam kendalimu atau di luar kendali.'
      }
      xpReward={15}
      canComplete={finished}
      onBack={onBack}
      onComplete={onComplete}
    >
      <div className="flex flex-col gap-3">
        {!finished ? (
          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 text-center">
            <span className="text-[11px] text-slate-400">
              Item {index + 1} dari {WORRY_ITEMS.length}
            </span>
            <p className="text-sm text-slate-100 mt-1">{current}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => assign('in')}
                data-testid="timbangan-in-btn"
                className="py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 text-xs font-semibold cursor-pointer"
              >
                Dalam Kendali
              </button>
              <button
                type="button"
                onClick={() => assign('out')}
                data-testid="timbangan-out-btn"
                className="py-2 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-sky-200 text-xs font-semibold cursor-pointer"
              >
                Di Luar Kendali
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-3">
              <span className="font-semibold text-emerald-300 block mb-1">
                Dalam Kendali ({inControl.length})
              </span>
              <p className="text-[11px] text-slate-300">
                Hal-hal inilah yang layak mendapat perhatian lembutmu.
              </p>
            </div>
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
              <span className="font-semibold text-sky-300 block mb-1">
                Larut Jadi Kabut ({outControlCount})
              </span>
              <p className="text-[11px] text-slate-400">
                Dilepaskan dari pundakmu karena bukan tugasmu mengendalikannya.
              </p>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  )
}
