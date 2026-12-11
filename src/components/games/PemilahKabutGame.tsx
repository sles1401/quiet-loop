import React, { useState } from 'react'
import { GameShell } from './GameShell'

interface PemilahKabutGameProps {
  onBack: () => void
  onComplete: () => void
}

const SORT_CARDS = [
  {
    id: 'c1',
    text: 'Atasan atau teman belum membalas chat selama 2 jam.',
    kind: 'fact' as const,
  },
  {
    id: 'c2',
    text: 'Pasti mereka kecewa atau marah denganku.',
    kind: 'assumption' as const,
  },
  {
    id: 'c3',
    text: 'Aku merasa lelah setelah beraktivitas seharian.',
    kind: 'fact' as const,
  },
  {
    id: 'c4',
    text: 'Kalau istirahat sebentar, aku berarti orang yang pemalas.',
    kind: 'assumption' as const,
  },
  {
    id: 'c5',
    text: 'Besok masih ada waktu untuk mengecek ulang tugas dengan tenang.',
    kind: 'fact' as const,
  },
]

export const PemilahKabutGame: React.FC<PemilahKabutGameProps> = ({
  onBack,
  onComplete,
}) => {
  const [index, setIndex] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [sortedCount, setSortedCount] = useState(0)

  const finished = sortedCount >= SORT_CARDS.length
  const current = SORT_CARDS[Math.min(index, SORT_CARDS.length - 1)]

  const handleSort = (choice: 'fact' | 'assumption') => {
    if (finished) return
    const matches = choice === current.kind
    if (matches) {
      setFeedback('Tepat! Pikiran ini berhasil diletakkan pada tempatnya.')
    } else {
      setFeedback(
        current.kind === 'fact'
          ? 'Kalimat ini sebenarnya termasuk Fakta Objektif yang bisa diamati.'
          : 'Kalimat ini masih berupa Cerita Kepala / Asumsi yang belum tentu terjadi.'
      )
    }

    const nextCount = sortedCount + 1
    setSortedCount(nextCount)
    if (nextCount < SORT_CARDS.length) {
      setIndex((prev) => prev + 1)
    }
  }

  return (
    <GameShell
      title="Pemilah Kabut (Fakta vs. Asumsi)"
      instruction="Pilah tiap kalimat ke dalam Fakta Objektif atau Asumsi / Cerita Kepala. Tidak ada nilai minus!"
      lumaMessage={
        feedback || 'Baca pelan-pelan, lalu pilih apakah ini fakta nyata atau cerita kepala.'
      }
      xpReward={15}
      canComplete={finished}
      onBack={onBack}
      onComplete={onComplete}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Progres kartu</span>
          <span className="tabular-nums font-semibold text-amber-300">
            {sortedCount}/{SORT_CARDS.length}
          </span>
        </div>

        {finished ? (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-4 text-center text-xs text-emerald-200">
            Semua kartu berhasil dipilah! Kabut antara fakta dan kekhawatiran kini lebih terurai.
          </div>
        ) : (
          <>
            <div
              data-testid="pemilah-card-text"
              className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 text-sm text-slate-100 text-center leading-relaxed"
            >
              "{current.text}"
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleSort('fact')}
                data-testid="pemilah-btn-fact"
                className="py-2.5 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 text-xs font-semibold cursor-pointer"
              >
                Fakta Objektif
              </button>
              <button
                type="button"
                onClick={() => handleSort('assumption')}
                data-testid="pemilah-btn-assumption"
                className="py-2.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 text-xs font-semibold cursor-pointer"
              >
                Asumsi / Cerita Kepala
              </button>
            </div>
          </>
        )}
      </div>
    </GameShell>
  )
}
