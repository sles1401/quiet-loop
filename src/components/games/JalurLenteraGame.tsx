import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, CheckCircle2, Circle, Gift } from 'lucide-react'
import { soundscape } from '../../utils/soundscape'
import { GameShell } from './GameShell'

interface JalurLenteraGameProps {
  onBack: () => void
  onComplete: (bonusXP: number) => void
}

const PLATFORMS = [
  { x: 0, y: 138, w: 120 },
  { x: 145, y: 124, w: 85 },
  { x: 252, y: 134, w: 65 },
  { x: 332, y: 122, w: 88 },
]

const GIFT_X = 374
const GIFT_Y = 98

const GIFT_BUNDLE_QUESTS = [
  { id: 'fact', label: 'Urai 1 Fakta Objektif Hari Ini', xp: 5 },
  { id: 'breathe', label: 'Tarik Napas Pelan 30 Detik', xp: 5 },
  { id: 'park', label: 'Titip 1 Kekhawatiran ke Luma', xp: 5 },
  { id: 'evidence', label: 'Catat 1 Jejak Bukti Nyata', xp: 5 },
]

export const JalurLenteraGame: React.FC<JalurLenteraGameProps> = ({
  onBack,
  onComplete,
}) => {
  const [pos, setPos] = useState({ x: 26, y: 114, vy: 0, grounded: true })
  const [reachedFinish, setReachedFinish] = useState(false)
  const [respawnNotice, setRespawnNotice] = useState<string | null>(null)
  const [checkedBundleIds, setCheckedBundleIds] = useState<string[]>([])

  const keysRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  })

  const triggerJump = () => {
    setPos((prev) => (prev.grounded ? { ...prev, vy: -7.6, grounded: false } : prev))
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault()
        triggerJump()
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  useEffect(() => {
    if (reachedFinish) return

    const tick = window.setInterval(() => {
      setPos((prev) => {
        let nextX = prev.x
        if (keysRef.current.left) nextX -= 3.2
        if (keysRef.current.right) nextX += 3.2
        nextX = Math.max(12, Math.min(395, nextX))

        let nextVy = prev.vy + 0.45
        let nextY = prev.y + nextVy
        let grounded = false

        // Check platform collisions when falling
        const lumaBottom = nextY + 24
        const prevBottom = prev.y + 24
        for (const p of PLATFORMS) {
          const withinX = nextX + 8 >= p.x && nextX - 8 <= p.x + p.w
          if (withinX && nextVy >= 0 && prevBottom <= p.y + 6 && lumaBottom >= p.y) {
            nextY = p.y - 24
            nextVy = 0
            grounded = true
            break
          }
        }

        // Gentle non-punitive respawn if Luma slips into a gap
        if (nextY > 165) {
          setRespawnNotice('Tidak apa-apa terpeleset pelan. Kita mulai lagi dari pijakan aman ya.')
          return { x: 26, y: 114, vy: 0, grounded: true }
        }

        // Check Finish Gift Box
        if (nextX >= GIFT_X - 18 && Math.abs(nextY - GIFT_Y) <= 34) {
          setReachedFinish(true)
          soundscape.playChime('release')
        }

        return { x: nextX, y: nextY, vy: nextVy, grounded }
      })
    }, 30)

    return () => window.clearInterval(tick)
  }, [reachedFinish])

  const handleSkipToFinish = () => {
    setPos({ x: GIFT_X - 14, y: 98, vy: 0, grounded: true })
    setReachedFinish(true)
    soundscape.playChime('release')
  }

  const toggleBundleQuest = (id: string) => {
    setCheckedBundleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const bonusXP = checkedBundleIds.reduce((sum, id) => {
    const q = GIFT_BUNDLE_QUESTS.find((item) => item.id === id)
    return sum + (q?.xp ?? 0)
  }, 0)

  const totalXP = 15 + bonusXP

  return (
    <GameShell
      title="Jalur Lentera ke Garis Finis (Quest Gift Run)"
      instruction="Gerakkan Luma menuju Kotak Hadiah di ujung jalan (Panah / A-D / Spasi, atau tombol di layar). Jatuh tidak mengurangi poin!"
      lumaMessage={
        reachedFinish
          ? 'Yeay! Kotak Hadiah terbuka! Kamu boleh memilih misi bonus di bawah atau langsung simpan progresnya.'
          : respawnNotice || 'Melangkah pelan saja. Luma membawa lentera hangat di sepanjang jalan.'
      }
      xpReward={totalXP}
      canComplete={reachedFinish}
      completeLabel={`Selesai & Terima +${totalXP} Clarity XP`}
      onBack={onBack}
      onComplete={() => onComplete(bonusXP)}
    >
      <div className="flex flex-col gap-3">
        {/* 2D Side-Scrolling Stage */}
        <svg
          viewBox="0 0 420 165"
          data-testid="platformer-stage"
          className="w-full h-auto rounded-xl bg-gradient-to-b from-[#090F20] via-[#0F172A] to-[#1E293B] border border-slate-800 select-none"
        >
          {/* Night Stars */}
          <circle cx="48" cy="24" r="1.4" fill="#FDE68A" className="animate-twinkle" />
          <circle cx="135" cy="18" r="1.6" fill="#FDE68A" className="animate-twinkle" />
          <circle cx="240" cy="28" r="1.3" fill="#FDE68A" className="animate-twinkle" />
          <circle cx="330" cy="20" r="1.5" fill="#FDE68A" className="animate-twinkle" />
          <path d="M384 22 A10 10 0 1 0 396 34 A8 8 0 1 1 384 22 Z" fill="#FDE68A" opacity="0.85" />

          {/* Gentle Mist in Gaps */}
          <ellipse cx="132" cy="158" rx="18" ry="6" fill="#38BDF8" opacity="0.16" />
          <ellipse cx="240" cy="158" rx="16" ry="6" fill="#38BDF8" opacity="0.16" />

          {/* Platforms */}
          {PLATFORMS.map((p, idx) => (
            <g key={idx}>
              <rect
                x={p.x}
                y={p.y}
                width={p.w}
                height="12"
                rx="4"
                fill="#334155"
                stroke="#475569"
                strokeWidth="1"
              />
              <rect x={p.x + 2} y={p.y} width={p.w - 4} height="3" rx="1.5" fill="#64748B" opacity="0.6" />
            </g>
          ))}

          {/* Finish Gift Box */}
          <g transform={`translate(${GIFT_X}, ${GIFT_Y})`}>
            <circle cx="12" cy="12" r="22" fill="#FBBF24" opacity={reachedFinish ? '0.32' : '0.16'} />
            <rect x="2" y="6" width="20" height="18" rx="3" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.4" />
            <rect x="0" y="3" width="24" height="5" rx="2" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.2" />
            <line x1="12" y1="3" x2="12" y2="24" stroke="#FEF3C7" strokeWidth="2.5" />
          </g>

          {/* Mini Hijabi Luma Sprite */}
          <g transform={`translate(${pos.x - 10}, ${pos.y})`} data-testid="platformer-luma">
            {/* Lantern Glow */}
            <circle cx="20" cy="16" r="11" fill="#FBBF24" opacity="0.22" />
            {/* Coat & Skirt */}
            <rect x="5" y="13" width="10" height="9" rx="2" fill="#334155" />
            {/* Boots */}
            <rect x="6" y="21" width="3" height="3" rx="1" fill="#0F172A" />
            <rect x="11" y="21" width="3" height="3" rx="1" fill="#0F172A" />
            {/* Black Hijab & Face */}
            <circle cx="10" cy="7.5" r="6.5" fill="#0B101B" stroke="#475569" strokeWidth="0.9" />
            <circle cx="10.5" cy="7.5" r="4" fill="#FDE4CF" />
            <circle cx="9.2" cy="7.2" r="0.8" fill="#1E1B18" />
            <circle cx="11.8" cy="7.2" r="0.8" fill="#1E1B18" />
            {/* Scarf */}
            <rect x="6" y="12" width="8" height="2.5" rx="1" fill="#F59E0B" />
            {/* Tiny Lantern */}
            <rect x="17" y="13" width="4" height="6" rx="1" fill="#FBBF24" />
          </g>
        </svg>

        {/* Controls & Zero-Pressure Skip */}
        {!reachedFinish ? (
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onMouseDown={() => (keysRef.current.left = true)}
                onMouseUp={() => (keysRef.current.left = false)}
                onMouseLeave={() => (keysRef.current.left = false)}
                onTouchStart={() => (keysRef.current.left = true)}
                onTouchEnd={() => (keysRef.current.left = false)}
                onClick={() => setPos((p) => ({ ...p, x: Math.max(12, p.x - 16) }))}
                data-testid="platformer-left-btn"
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kiri
              </button>
              <button
                type="button"
                onClick={triggerJump}
                data-testid="platformer-jump-btn"
                className="px-3 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-sky-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                Lompat
              </button>
              <button
                type="button"
                onMouseDown={() => (keysRef.current.right = true)}
                onMouseUp={() => (keysRef.current.right = false)}
                onMouseLeave={() => (keysRef.current.right = false)}
                onTouchStart={() => (keysRef.current.right = true)}
                onTouchEnd={() => (keysRef.current.right = false)}
                onClick={() => setPos((p) => ({ ...p, x: Math.min(395, p.x + 16) }))}
                data-testid="platformer-right-btn"
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                Kanan
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleSkipToFinish}
              data-testid="jalur-skip-to-finish-btn"
              className="text-[11px] text-amber-300 hover:text-amber-200 underline cursor-pointer"
            >
              Langsung ke Kotak Hadiah
            </button>
          </div>
        ) : (
          /* Unlocked Gift Quest Bundle */
          <div
            data-testid="gift-quest-bundle"
            className="rounded-xl bg-amber-400/10 border border-amber-400/30 p-3.5 flex flex-col gap-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
              <Gift className="w-4 h-4" />
              Gift Quest Bundle Terbuka! (Opsional +5 XP per misi)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {GIFT_BUNDLE_QUESTS.map((q) => {
                const checked = checkedBundleIds.includes(q.id)
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => toggleBundleQuest(q.id)}
                    data-testid={`gift-quest-${q.id}`}
                    className={`p-2 rounded-xl border text-left text-[11px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      checked
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {checked ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      )}
                      {q.label}
                    </span>
                    <span className="text-amber-300 font-semibold shrink-0">+{q.xp}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </GameShell>
  )
}
