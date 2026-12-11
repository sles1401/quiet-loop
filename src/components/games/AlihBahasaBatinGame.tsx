import React, { useState } from 'react'
import { GameShell } from './GameShell'

interface AlihBahasaBatinGameProps {
  onBack: () => void
  onComplete: () => void
}

const CRITIC_ITEMS = [
  {
    harsh: '"Aku selalu gagal dan tidak pernah bisa melakukan apa pun dengan benar."',
    options: [
      'Bagian ini memang belum berjalan sesuai harapan, tapi aku masih belajar dan bisa memperbaikinya bertahap.',
      'Aku memang harus sempurna setiap saat supaya berharga.',
    ],
    neutralIndex: 0,
  },
  {
    harsh: '"Kalau aku istirahat sekarang, berarti aku lemah dan tertinggal."',
    options: [
      'Semua orang harus bekerja tanpa henti.',
      'Tubuhku memberi sinyal lelah. Beristirahat sebentar adalah bagian dari menjaga daya tahan.',
    ],
    neutralIndex: 1,
  },
  {
    harsh: '"Semua orang pasti sadar kesalahanku dan menilaiku buruk."',
    options: [
      'Belum ada bukti bahwa orang lain menilai demikian; kebanyakan orang fokus pada kesibukannya sendiri.',
      'Aku harus terus menebak pikiran orang lain.',
    ],
    neutralIndex: 0,
  },
]

export const AlihBahasaBatinGame: React.FC<AlihBahasaBatinGameProps> = ({
  onBack,
  onComplete,
}) => {
  const [step, setStep] = useState(0)
  const [reframedCount, setReframedCount] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)

  const finished = reframedCount >= CRITIC_ITEMS.length
  const item = CRITIC_ITEMS[Math.min(step, CRITIC_ITEMS.length - 1)]

  const handlePick = (idx: number) => {
    if (finished) return
    if (idx === item.neutralIndex) {
      setFeedback('Kalimat pengamat yang netral dan adil—tanpa menghakimi dan tanpa memaksa positif.')
      const next = reframedCount + 1
      setReframedCount(next)
      if (next < CRITIC_ITEMS.length) setStep((s) => s + 1)
    } else {
      setFeedback('Kalimat itu masih terdengar keras seperti kritik. Coba pilih sudut pandang pengamat yang lebih objektif.')
    }
  }

  return (
    <GameShell
      title="Alih Bahasa Batin (Inner Critic Reframe)"
      instruction="Ubah kalimat kritik diri yang keras menjadi kalimat pengamat yang netral, objektif, dan berimbang."
      lumaMessage={
        feedback || 'Pilih terjemahan yang paling objektif dan adil untuk dirimu sendiri.'
      }
      xpReward={15}
      canComplete={finished}
      onBack={onBack}
      onComplete={onComplete}
    >
      <div className="flex flex-col gap-3">
        {finished ? (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-4 text-center text-xs text-emerald-200">
            3 kalimat kritik keras berhasil dialihbahasakan menjadi pengamatan yang lebih adil dan tenang.
          </div>
        ) : (
          <>
            <div className="rounded-xl bg-rose-500/10 border border-rose-400/25 p-3">
              <span className="block text-[11px] font-semibold text-rose-300 mb-1">
                Suara Kritik ({step + 1}/{CRITIC_ITEMS.length}):
              </span>
              <p className="text-xs text-slate-200 italic">{item.harsh}</p>
            </div>

            <div className="flex flex-col gap-2">
              {item.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePick(idx)}
                  data-testid={`alih-option-${idx}`}
                  className="text-left p-3 rounded-xl bg-slate-950/75 hover:bg-slate-900 border border-slate-700 hover:border-amber-400/50 text-xs text-slate-200 transition-colors cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </GameShell>
  )
}
