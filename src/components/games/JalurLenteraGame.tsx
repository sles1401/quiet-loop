import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, CheckCircle2, Circle, Gift, Sparkles } from 'lucide-react'
import type { GiftBundleQuest } from '../../types/quietloop'
import { soundscape } from '../../utils/soundscape'
import { GameShell } from './GameShell'

interface JalurLenteraGameProps {
  relaxedMode?: boolean
  onBack: () => void
  onComplete: (extra: { bonusXP: number; unlockedBundle: GiftBundleQuest[] }) => void
}

interface PlatformDef {
  id: string
  x: number
  y: number
  w: number
  moveAmpX?: number
  moveAmpY?: number
  speed?: number
}

const WORLD_WIDTH = 960
const VIEW_WIDTH = 420

const PLATFORMS: PlatformDef[] = [
  { id: 'p0', x: 0, y: 142, w: 130 },
  { id: 'p1', x: 155, y: 124, w: 78 },
  { id: 'p2', x: 260, y: 108, w: 75, moveAmpX: 24, speed: 0.035 },
  { id: 'p3', x: 385, y: 128, w: 105 },
  { id: 'p4', x: 518, y: 106, w: 70, moveAmpY: 16, speed: 0.04 },
  { id: 'p5', x: 615, y: 126, w: 110 },
  { id: 'p6', x: 752, y: 108, w: 72, moveAmpX: 20, speed: 0.04 },
  { id: 'p7', x: 855, y: 124, w: 105 },
]

const SPARKS = [
  { id: 's1', x: 194, y: 98 },
  { id: 's2', x: 438, y: 100 },
  { id: 's3', x: 670, y: 98 },
]

const PATROL_CLOUDS = [
  { id: 'c1', baseX: 435, y: 112, range: 35, speed: 0.045 },
  { id: 'c2', baseX: 668, y: 110, range: 38, speed: 0.05 },
]

const GIFT_X = 900
const GIFT_Y = 98

const CREATIVE_GIFT_QUESTS: (Omit<GiftBundleQuest, 'completed'> & { hasInput?: boolean })[] = [
  {
    id: 'nickname',
    label: 'Beri nama lucu untuk overthinking-mu hari ini (misal: "Si Drama Jam 2")',
    xp: 5,
    rewardType: 'calm_fog',
    hasInput: true,
  },
  {
    id: 'window',
    label: 'Misi 20 Detik: Tatap objek terjauh di luar jendela atau ujung ruangan',
    xp: 5,
    rewardType: 'xp',
  },
  {
    id: 'posture',
    label: 'Reset Fisik: Pindah posisi duduk atau berdiri 10 detik untuk memutus loop',
    xp: 5,
    rewardType: 'xp',
  },
  {
    id: 'song',
    label: 'Jeda Musik: Putar 1 lagu favoritmu & dengarkan 1 bagian reff dengan sadar',
    xp: 5,
    rewardType: 'firefly',
  },
]

function getPlatformPos(p: PlatformDef, t: number) {
  const dx = p.moveAmpX ? Math.sin(t * (p.speed ?? 0.04)) * p.moveAmpX : 0
  const dy = p.moveAmpY ? Math.cos(t * (p.speed ?? 0.04)) * p.moveAmpY : 0
  return { x: p.x + dx, y: p.y + dy, w: p.w }
}

export const JalurLenteraGame: React.FC<JalurLenteraGameProps> = ({
  relaxedMode = false,
  onBack,
  onComplete,
}) => {
  const [tickCount, setTickCount] = useState(0)
  const [pos, setPos] = useState({ x: 30, y: 118, vy: 0, grounded: true })
  const [collectedSparks, setCollectedSparks] = useState<string[]>([])
  const [reachedFinish, setReachedFinish] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [checkedBundleIds, setCheckedBundleIds] = useState<string[]>([])
  const [worryNickname, setWorryNickname] = useState('')

  const keysRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  })
  const bumpCooldownRef = useRef(0)

  const triggerJump = () => {
    setPos((prev) => (prev.grounded ? { ...prev, vy: -8.0, grounded: false } : prev))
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

    const timer = window.setInterval(() => {
      setTickCount((prevT) => {
        const nextT = prevT + 1
        if (bumpCooldownRef.current > 0) bumpCooldownRef.current -= 1

        setPos((prev) => {
          let nextX = prev.x
          if (keysRef.current.left) nextX -= 3.6
          if (keysRef.current.right) nextX += 3.6
          nextX = Math.max(12, Math.min(WORLD_WIDTH - 18, nextX))

          let nextVy = prev.vy + 0.45
          let nextY = prev.y + nextVy
          let grounded = false

          const lumaBottom = nextY + 24
          const prevBottom = prev.y + 24
          for (const p of PLATFORMS) {
            const rect = getPlatformPos(p, nextT)
            const withinX = nextX + 8 >= rect.x && nextX - 8 <= rect.x + rect.w
            if (withinX && nextVy >= 0 && prevBottom <= rect.y + 7 && lumaBottom >= rect.y) {
              nextY = rect.y - 24
              nextVy = 0
              grounded = true
              if (p.moveAmpX) {
                const prevRect = getPlatformPos(p, prevT)
                nextX += rect.x - prevRect.x
              }
              break
            }
          }

          // Collect Sparks
          for (const sp of SPARKS) {
            if (Math.hypot(nextX - sp.x, nextY + 10 - sp.y) < 18) {
              setCollectedSparks((curr) =>
                curr.includes(sp.id) ? curr : [...curr, sp.id]
              )
            }
          }

          // Gentle bounce if touching patrolling overthinking cloud (disabled in relaxedMode)
          if (!relaxedMode && bumpCooldownRef.current === 0) {
            for (const c of PATROL_CLOUDS) {
              const cx = c.baseX + Math.sin(nextT * c.speed) * c.range
              if (Math.hypot(nextX - cx, nextY + 12 - c.y) < 16) {
                bumpCooldownRef.current = 20
                nextX = Math.max(12, nextX - 24)
                nextVy = -4.2
                grounded = false
                setStatusMsg('Ups, ada awan pikiran lewat! Lompati pelan-pelan ya.')
              }
            }
          }

          // Respawn cleanly at nearest safe checkpoint if falling
          if (nextY > 175) {
            const safeX = nextX > 400 ? 395 : 30
            const safeY = nextX > 400 ? 104 : 118
            setStatusMsg('Terpeleset sedikit tidak apa-apa. Lanjut dari pijakan aman.')
            return { x: safeX, y: safeY, vy: 0, grounded: true }
          }

          // Reach Finish Gift Box
          if (nextX >= GIFT_X - 16 && Math.abs(nextY - GIFT_Y) <= 36) {
            setReachedFinish(true)
            soundscape.playChime('release')
          }

          return { x: nextX, y: nextY, vy: nextVy, grounded }
        })

        return nextT
      })
    }, 30)

    return () => window.clearInterval(timer)
  }, [reachedFinish])

  const handleSkipToFinish = () => {
    setPos({ x: GIFT_X - 10, y: 100, vy: 0, grounded: true })
    setReachedFinish(true)
    soundscape.playChime('release')
  }

  const toggleBundleQuest = (id: string) => {
    setCheckedBundleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const sparkBonus = collectedSparks.length * 2
  const bundleXP = checkedBundleIds.reduce((sum, id) => {
    const q = CREATIVE_GIFT_QUESTS.find((item) => item.id === id)
    return sum + (q?.xp ?? 0)
  }, 0)
  const totalXP = 15 + sparkBonus + bundleXP

  // Smooth side-scrolling camera clamped to [0, WORLD_WIDTH - VIEW_WIDTH]
  const cameraX = Math.max(0, Math.min(WORLD_WIDTH - VIEW_WIDTH, pos.x - 140))

  const handleCompleteRun = () => {
    const unlockedBundle: GiftBundleQuest[] = CREATIVE_GIFT_QUESTS.map((q) => ({
      id: q.id,
      label:
        q.id === 'nickname' && worryNickname.trim()
          ? `${q.label} — "${worryNickname.trim()}"`
          : q.label,
      xp: q.xp,
      rewardType: q.rewardType,
      completed: checkedBundleIds.includes(q.id),
    }))
    onComplete({
      bonusXP: sparkBonus + bundleXP,
      unlockedBundle,
    })
  }

  return (
    <GameShell
      title={
        relaxedMode
          ? 'Jalur Lentera Santai (Mode Energi Rendah)'
          : 'Jalur Lentera ke Garis Finis (Quest Gift Run)'
      }
      instruction={
        relaxedMode
          ? 'Mode santai tanpa awan patroli. Jalan pelan menuju Kotak Hadiah untuk membuka bundel misi.'
          : 'Lompati celah, pijakan bergerak, dan awan pikiran (Panah / A-D / Spasi, atau tombol layar). Kumpulkan bintang lentera & buka Kotak Hadiah!'
      }
      lumaMessage={
        reachedFinish
          ? `Hebat! Kamu mengumpulkan ${collectedSparks.length}/3 Bintang Lentera dan membuka Kotak Hadiah kreatif!`
          : statusMsg || `Bintang Lentera terkumpul: ${collectedSparks.length}/3. Jaga ritme lompatmu pelan-pelan.`
      }
      xpReward={totalXP}
      canComplete={reachedFinish}
      completeLabel={`Selesai & Terima +${totalXP} Clarity XP`}
      onBack={onBack}
      onComplete={handleCompleteRun}
    >
      <div className="flex flex-col gap-3">
        {/* Progress & Spark Counter */}
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>
            Progres Jalur:{' '}
            <strong className="text-slate-200 tabular-nums">
              {Math.min(100, Math.round((pos.x / GIFT_X) * 100))}%
            </strong>
          </span>
          <span className="inline-flex items-center gap-1 text-amber-300 font-semibold tabular-nums">
            <Sparkles className="w-3.5 h-3.5" />
            {collectedSparks.length}/3 Bintang (+{sparkBonus} XP)
          </span>
        </div>

        {/* 2D Side-Scrolling Stage with Moving Camera */}
        <svg
          viewBox="0 0 420 170"
          data-testid="platformer-stage"
          className="w-full h-auto rounded-xl bg-gradient-to-b from-[#090F20] via-[#0F172A] to-[#1E293B] border border-slate-800 select-none overflow-hidden"
        >
          {/* Parallax Sky Stars */}
          <circle cx="52" cy="24" r="1.4" fill="#FDE68A" className="animate-twinkle" />
          <circle cx="155" cy="18" r="1.6" fill="#FDE68A" className="animate-twinkle" />
          <circle cx="265" cy="28" r="1.3" fill="#FDE68A" className="animate-twinkle" />
          <circle cx="355" cy="20" r="1.5" fill="#FDE68A" className="animate-twinkle" />
          <path d="M388 22 A10 10 0 1 0 400 34 A8 8 0 1 1 388 22 Z" fill="#FDE68A" opacity="0.85" />

          {/* World Layer shifted by -cameraX */}
          <g transform={`translate(${-cameraX}, 0)`}>
            {/* Platforms */}
            {PLATFORMS.map((p) => {
              const rect = getPlatformPos(p, tickCount)
              const isMoving = Boolean(p.moveAmpX || p.moveAmpY)
              return (
                <g key={p.id}>
                  <rect
                    x={rect.x}
                    y={rect.y}
                    width={rect.w}
                    height="12"
                    rx="4"
                    fill={isMoving ? '#1E3A5F' : '#334155'}
                    stroke={isMoving ? '#38BDF8' : '#475569'}
                    strokeWidth="1.1"
                  />
                  <rect
                    x={rect.x + 2}
                    y={rect.y}
                    width={rect.w - 4}
                    height="3"
                    rx="1.5"
                    fill={isMoving ? '#7DD3FC' : '#64748B'}
                    opacity="0.65"
                  />
                </g>
              )
            })}

            {/* Collectible Lantern Sparks */}
            {SPARKS.map((sp) => {
              if (collectedSparks.includes(sp.id)) return null
              return (
                <g key={sp.id} transform={`translate(${sp.x}, ${sp.y})`}>
                  <circle cx="0" cy="0" r="8" fill="#FBBF24" opacity="0.22" />
                  <circle cx="0" cy="0" r="4" fill="#FDE68A" className="animate-twinkle" />
                </g>
              )
            })}

            {/* Patrolling Overthinking Clouds (hidden in relaxedMode) */}
            {!relaxedMode &&
              PATROL_CLOUDS.map((c) => {
              const cx = c.baseX + Math.sin(tickCount * c.speed) * c.range
              return (
                <g key={c.id} transform={`translate(${cx}, ${c.y})`}>
                  <ellipse cx="0" cy="0" rx="13" ry="8" fill="#475569" opacity="0.88" stroke="#94A3B8" strokeWidth="1" />
                  <circle cx="-6" cy="-3" r="5" fill="#64748B" />
                  <circle cx="5" cy="-4" r="6" fill="#64748B" />
                </g>
              )
            })}

            {/* Finish Gift Box */}
            <g transform={`translate(${GIFT_X}, ${GIFT_Y})`}>
              <circle cx="12" cy="12" r="24" fill="#FBBF24" opacity={reachedFinish ? '0.35' : '0.18'} />
              <rect x="2" y="6" width="20" height="18" rx="3" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.4" />
              <rect x="0" y="3" width="24" height="5" rx="2" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.2" />
              <line x1="12" y1="3" x2="12" y2="24" stroke="#FEF3C7" strokeWidth="2.5" />
            </g>

            {/* Mini Hijabi Luma Sprite */}
            <g transform={`translate(${pos.x - 10}, ${pos.y})`} data-testid="platformer-luma">
              <circle cx="20" cy="16" r="11" fill="#FBBF24" opacity="0.24" />
              <rect x="5" y="13" width="10" height="9" rx="2" fill="#334155" />
              <rect x="6" y="21" width="3" height="3" rx="1" fill="#0F172A" />
              <rect x="11" y="21" width="3" height="3" rx="1" fill="#0F172A" />
              <circle cx="10" cy="7.5" r="6.5" fill="#0B101B" stroke="#475569" strokeWidth="0.9" />
              <circle cx="10.5" cy="7.5" r="4" fill="#FDE4CF" />
              <circle cx="9.2" cy="7.2" r="0.8" fill="#1E1B18" />
              <circle cx="11.8" cy="7.2" r="0.8" fill="#1E1B18" />
              <rect x="6" y="12" width="8" height="2.5" rx="1" fill="#F59E0B" />
              <rect x="17" y="13" width="4" height="6" rx="1" fill="#FBBF24" />
            </g>
          </g>
        </svg>

        {/* Controls & Skip */}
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
                onClick={() => setPos((p) => ({ ...p, x: Math.max(12, p.x - 18) }))}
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
                onClick={() => setPos((p) => ({ ...p, x: Math.min(WORLD_WIDTH - 18, p.x + 18) }))}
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
          /* Creative Gift Quest Bundle */
          <div
            data-testid="gift-quest-bundle"
            className="rounded-xl bg-amber-400/10 border border-amber-400/30 p-3.5 flex flex-col gap-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
              <Gift className="w-4 h-4" />
              Kotak Hadiah Terbuka! Misi Kreatif Baru (+5 XP per misi):
            </div>

            <div className="flex flex-col gap-1.5">
              {CREATIVE_GIFT_QUESTS.map((q) => {
                const checked = checkedBundleIds.includes(q.id)
                return (
                  <div key={q.id} className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleBundleQuest(q.id)}
                      data-testid={`gift-quest-${q.id}`}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                          : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-900'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        {checked ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        )}
                        {q.label}
                      </span>
                      <span className="text-amber-300 font-semibold shrink-0">+{q.xp}</span>
                    </button>
                    {q.hasInput && checked && (
                      <input
                        type="text"
                        value={worryNickname}
                        onChange={(e) => setWorryNickname(e.target.value)}
                        placeholder='Contoh: "Si Drama Jam 2 Pagi"...'
                        className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </GameShell>
  )
}
