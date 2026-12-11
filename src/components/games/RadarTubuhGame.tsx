import React, { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { GameShell } from './GameShell'

interface RadarTubuhGameProps {
  onBack: () => void
  onComplete: () => void
}

const BODY_ZONES = [
  { id: 'dahi', label: 'Dahi & Alis', cue: 'Lemaskan kerutan di antara alismu.' },
  { id: 'rahang', label: 'Rahang', cue: 'Beri sedikit jarak antara gigi atas dan bawah.' },
  { id: 'bahu', label: 'Bahu', cue: 'Turunkan bahu menjauh dari telinga.' },
  { id: 'dada', label: 'Dada', cue: 'Tarik napas pelan, biarkan dada mengembang lembut.' },
  { id: 'perut', label: 'Perut', cue: 'Kendurkan otot perut yang tanpa sadar mengeras.' },
]

export const RadarTubuhGame: React.FC<RadarTubuhGameProps> = ({
  onBack,
  onComplete,
}) => {
  const [relaxedIds, setRelaxedIds] = useState<string[]>([])
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null)
  const [countdown, setCountdown] = useState<number>(0)

  useEffect(() => {
    if (!activeZoneId || countdown <= 0) return
    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setRelaxedIds((r) => (r.includes(activeZoneId) ? r : [...r, activeZoneId]))
          setActiveZoneId(null)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [activeZoneId, countdown])

  const startZoneRelease = (id: string) => {
    if (relaxedIds.includes(id)) return
    setActiveZoneId(id)
    setCountdown(5)
  }

  const activeZone = BODY_ZONES.find((z) => z.id === activeZoneId)

  return (
    <GameShell
      title="Radar Tubuh (Somatic Check-In)"
      instruction="Tap titik tubuh yang terasa tegang untuk jeda pelepasan 5 detik. Selesaikan minimal 2 titik (atau semua 5)."
      lumaMessage={
        activeZone
          ? `${activeZone.cue} (${countdown}d)`
          : relaxedIds.length > 0
          ? `${relaxedIds.length} bagian tubuh sudah dilemaskan. Kamu boleh lanjut atau selesaikan kapan saja.`
          : 'Sering kali stres bersembunyi di rahang dan bahu tanpa kita sadari.'
      }
      xpReward={10}
      canComplete={relaxedIds.length >= 1}
      onBack={onBack}
      onComplete={onComplete}
    >
      <div className="flex flex-col gap-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {BODY_ZONES.map((zone) => {
            const isRelaxed = relaxedIds.includes(zone.id)
            const isActive = activeZoneId === zone.id
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => startZoneRelease(zone.id)}
                data-testid={`radar-zone-${zone.id}`}
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                  isRelaxed
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                    : isActive
                    ? 'bg-amber-400/15 border-amber-400 text-amber-100 animate-pulse'
                    : 'bg-slate-950/70 border-slate-800 text-slate-200 hover:bg-slate-900'
                }`}
              >
                <div>
                  <span className="text-xs font-semibold block">{zone.label}</span>
                  <span className="text-[11px] text-slate-400">
                    {isRelaxed ? 'Sudah lebih rileks' : isActive ? `Melemaskan... ${countdown}d` : 'Tap untuk lepas (5d)'}
                  </span>
                </div>
                {isRelaxed && <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />}
              </button>
            )
          })}
        </div>
      </div>
    </GameShell>
  )
}
