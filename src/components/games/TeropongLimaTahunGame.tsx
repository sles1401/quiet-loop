import React, { useState } from 'react'
import { GameShell } from './GameShell'

interface TeropongLimaTahunGameProps {
  onBack: () => void
  onComplete: () => void
}

const ZOOM_STEPS = [
  {
    label: 'Hari Ini',
    prompt: 'Hari ini masalah ini memang terasa besar dan memenuhi pandanganmu. Itu sangat wajar.',
  },
  {
    label: '1 Bulan',
    prompt: 'Dalam 1 bulan, detail kecil yang hari ini terasa menakutkan biasanya sudah mulai memudar.',
  },
  {
    label: '1 Tahun',
    prompt: 'Dalam 1 tahun, kejadian hari ini kemungkinan besar hanya menjadi 1 halaman kecil dari perjalananmu.',
  },
  {
    label: '5 Tahun',
    prompt: 'Dalam 5 tahun, yang tersisa bukanlah cemasnya—melainkan ketangguhanmu melewatinya hari demi hari.',
  },
]

export const TeropongLimaTahunGame: React.FC<TeropongLimaTahunGameProps> = ({
  onBack,
  onComplete,
}) => {
  const [worry, setWorry] = useState('Kesalahan atau kekhawatiran yang terjadi hari ini')
  const [zoom, setZoom] = useState(0)
  const [nextStep, setNextStep] = useState('')

  return (
    <GameShell
      title="Teropong 5 Tahun (Zoom-Out Lens)"
      instruction="Geser teropong waktu dari Hari Ini hingga 5 Tahun ke depan untuk melihat ruang napas yang lebih luas."
      lumaMessage={ZOOM_STEPS[zoom].prompt}
      xpReward={10}
      canComplete={zoom >= 1}
      onBack={onBack}
      onComplete={onComplete}
    >
      <div className="flex flex-col gap-3">
        <input
          type="text"
          value={worry}
          onChange={(e) => setWorry(e.target.value)}
          placeholder="Kekhawatiran yang sedang dilihat..."
          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-slate-100 outline-none focus:border-amber-400"
        />

        <div>
          <input
            type="range"
            min={0}
            max={3}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            data-testid="teropong-slider"
            aria-label="Rentang waktu teropong"
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1">
            {ZOOM_STEPS.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setZoom(idx)}
                data-testid={`teropong-step-${idx}`}
                className={`cursor-pointer ${
                  zoom === idx ? 'text-amber-300 font-semibold' : ''
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 text-xs text-slate-200 leading-relaxed">
          {ZOOM_STEPS[zoom].prompt}
        </div>

        <input
          type="text"
          value={nextStep}
          onChange={(e) => setNextStep(e.target.value)}
          placeholder="1 langkah kecil paling membumi untuk hari ini (opsional)..."
          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-400"
        />
      </div>
    </GameShell>
  )
}
