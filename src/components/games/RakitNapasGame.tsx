import React, { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { GameShell } from './GameShell'

interface RakitNapasGameProps {
  onBack: () => void
  onComplete: () => void
}

const BREATH_NODES = [
  { id: 0, label: 'Tarik Napas (4d)', cx: 45, cy: 70 },
  { id: 1, label: 'Tahan Lembut (4d)', cx: 125, cy: 35 },
  { id: 2, label: 'Hembuskan Pelan (4d)', cx: 205, cy: 70 },
  { id: 3, label: 'Lepas Kunang-Kunang', cx: 285, cy: 40 },
]

export const RakitNapasGame: React.FC<RakitNapasGameProps> = ({
  onBack,
  onComplete,
}) => {
  const [connectedCount, setConnectedCount] = useState(0)

  const handleTapNode = (idx: number) => {
    if (idx === connectedCount) {
      setConnectedCount((prev) => prev + 1)
    }
  }

  const allDone = connectedCount >= BREATH_NODES.length

  return (
    <GameShell
      title="Rakit Napas & Kunang-Kunang"
      instruction="Tap titik cahaya secara berurutan (1 → 4) sambil mengikuti ritme napas pelan untuk melepas 1 kunang-kunang baru."
      lumaMessage={
        allDone
          ? 'Satu kunang-kunang baru siap masuk ke toples cahayamu!'
          : `Langkah berikutnya: ${BREATH_NODES[connectedCount].label}`
      }
      xpReward={10}
      canComplete={allDone}
      completeLabel="Lepas Kunang-Kunang (+10 XP & +1 Kunang-Kunang)"
      onBack={onBack}
      onComplete={onComplete}
    >
      <div className="flex flex-col gap-3">
        <svg viewBox="0 0 330 105" className="w-full h-auto bg-slate-950/70 rounded-xl border border-slate-800">
          {/* Connecting lines */}
          {BREATH_NODES.map((node, idx) => {
            if (idx === 0) return null
            const prev = BREATH_NODES[idx - 1]
            const isLit = connectedCount > idx
            return (
              <line
                key={`line-${idx}`}
                x1={prev.cx}
                y1={prev.cy}
                x2={node.cx}
                y2={node.cy}
                stroke={isLit ? '#FBBF24' : '#334155'}
                strokeWidth="2.5"
                strokeDasharray={isLit ? undefined : '4 4'}
              />
            )
          })}

          {BREATH_NODES.map((node, idx) => {
            const isDone = idx < connectedCount
            const isNext = idx === connectedCount
            return (
              <g
                key={node.id}
                onClick={() => handleTapNode(idx)}
                data-testid={`rakit-node-${idx}`}
                className={isNext ? 'cursor-pointer' : ''}
              >
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={isNext ? 15 : 12}
                  fill={isDone ? '#FBBF24' : isNext ? '#38BDF8' : '#1E293B'}
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                <text
                  x={node.cx}
                  y={node.cy + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="bold"
                  fill={isDone || isNext ? '#0F172A' : '#94A3B8'}
                >
                  {idx + 1}
                </text>
              </g>
            )
          })}
        </svg>

        <div className="flex flex-wrap gap-1.5 justify-center">
          {BREATH_NODES.map((node, idx) => {
            const isNext = idx === connectedCount
            const isDone = idx < connectedCount
            return (
              <button
                key={node.id}
                type="button"
                disabled={!isNext}
                onClick={() => handleTapNode(idx)}
                data-testid={`rakit-btn-${idx}`}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium border inline-flex items-center gap-1 transition-colors ${
                  isDone
                    ? 'bg-amber-400/20 border-amber-400/40 text-amber-200'
                    : isNext
                    ? 'bg-sky-500/20 border-sky-400 text-sky-100 cursor-pointer'
                    : 'bg-slate-950/50 border-slate-800 text-slate-500'
                }`}
              >
                {isDone && <Sparkles className="w-3 h-3" />}
                {idx + 1}. {node.label}
              </button>
            )
          })}
        </div>
      </div>
    </GameShell>
  )
}
