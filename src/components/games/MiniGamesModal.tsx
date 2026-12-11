import React, { useEffect, useState } from 'react'
import { Gamepad2, Sparkles, X } from 'lucide-react'
import type {
  GiftBundleQuest,
  MiniGameCategory,
  MiniGameId,
  QuietNote,
} from '../../types/quietloop'
import { GiftBundleTracker } from '../GiftBundleTracker'
import { AlihBahasaBatinGame } from './AlihBahasaBatinGame'
import { BotolTitipEsokGame } from './BotolTitipEsokGame'
import { MINIGAMES_CATALOG, MINIGAME_CATEGORIES } from './gamesCatalog'
import { JalurLenteraGame } from './JalurLenteraGame'
import { JedaSatuDetikGame } from './JedaSatuDetikGame'
import { JejakBuktiNyataGame } from './JejakBuktiNyataGame'
import { PangkasAkarGame } from './PangkasAkarGame'
import { PemilahKabutGame } from './PemilahKabutGame'
import { RadarTubuhGame } from './RadarTubuhGame'
import { RakitNapasGame } from './RakitNapasGame'
import { TeropongLimaTahunGame } from './TeropongLimaTahunGame'
import { TimbanganKendaliGame } from './TimbanganKendaliGame'

interface MiniGamesModalProps {
  isOpen: boolean
  stats: Partial<Record<MiniGameId, number>>
  seedNote?: QuietNote
  initialGameId?: MiniGameId | null
  giftBundle?: GiftBundleQuest[]
  onCompleteBundleQuest?: (questId: string) => void
  onDismissBundle?: () => void
  onClose: () => void
  onCompleteGame: (payload: {
    gameId: MiniGameId
    xpReward: number
    reduceFog?: boolean
    addFirefly?: boolean
    parkedThoughts?: string[]
    linkedNoteId?: string
    unlockedBundle?: GiftBundleQuest[]
  }) => void
}

export const MiniGamesModal: React.FC<MiniGamesModalProps> = ({
  isOpen,
  stats,
  seedNote,
  initialGameId = null,
  giftBundle = [],
  onCompleteBundleQuest,
  onDismissBundle,
  onClose,
  onCompleteGame,
}) => {
  const [category, setCategory] = useState<MiniGameCategory>('all')
  const [activeGameId, setActiveGameId] = useState<MiniGameId | null>(initialGameId)

  useEffect(() => {
    if (!isOpen) {
      setActiveGameId(null)
    } else if (initialGameId) {
      setActiveGameId(initialGameId)
    }
  }, [isOpen, initialGameId])

  if (!isOpen) return null

  const filteredGames =
    category === 'all'
      ? MINIGAMES_CATALOG
      : category === 'low_energy'
      ? MINIGAMES_CATALOG.filter((g) => g.lowEnergy)
      : MINIGAMES_CATALOG.filter((g) => g.category === category)

  const handleFinish = (
    gameId: MiniGameId,
    extra?: {
      parkedThoughts?: string[]
      bonusXP?: number
      unlockedBundle?: GiftBundleQuest[]
    }
  ) => {
    const meta = MINIGAMES_CATALOG.find((g) => g.id === gameId)
    if (!meta) return
    onCompleteGame({
      gameId,
      xpReward: meta.xp + (extra?.bonusXP ?? 0),
      reduceFog: meta.reducesFog,
      addFirefly: meta.addsFirefly,
      parkedThoughts: extra?.parkedThoughts,
      linkedNoteId: seedNote?.id,
      unlockedBundle: extra?.unlockedBundle,
    })
    setActiveGameId(null)
  }

  const renderActiveGame = () => {
    switch (activeGameId) {
      case 'jeda_1_detik':
        return (
          <JedaSatuDetikGame
            seedNote={seedNote}
            onBack={() => setActiveGameId(null)}
            onComplete={() => handleFinish('jeda_1_detik')}
          />
        )
      case 'pangkas_akar':
        return (
          <PangkasAkarGame
            seedNote={seedNote}
            onBack={() => setActiveGameId(null)}
            onComplete={() => handleFinish('pangkas_akar')}
          />
        )
      case 'pemilah_kabut':
        return (
          <PemilahKabutGame
            onBack={() => setActiveGameId(null)}
            onComplete={() => handleFinish('pemilah_kabut')}
          />
        )
      case 'rakit_napas':
        return (
          <RakitNapasGame
            onBack={() => setActiveGameId(null)}
            onComplete={() => handleFinish('rakit_napas')}
          />
        )
      case 'timbangan_kendali':
        return (
          <TimbanganKendaliGame
            onBack={() => setActiveGameId(null)}
            onComplete={() => handleFinish('timbangan_kendali')}
          />
        )
      case 'teropong_5_tahun':
        return (
          <TeropongLimaTahunGame
            onBack={() => setActiveGameId(null)}
            onComplete={() => handleFinish('teropong_5_tahun')}
          />
        )
      case 'alih_bahasa':
        return (
          <AlihBahasaBatinGame
            onBack={() => setActiveGameId(null)}
            onComplete={() => handleFinish('alih_bahasa')}
          />
        )
      case 'radar_tubuh':
        return (
          <RadarTubuhGame
            onBack={() => setActiveGameId(null)}
            onComplete={() => handleFinish('radar_tubuh')}
          />
        )
      case 'botol_esok':
        return (
          <BotolTitipEsokGame
            onBack={() => setActiveGameId(null)}
            onComplete={(thoughts) =>
              handleFinish('botol_esok', { parkedThoughts: thoughts })
            }
          />
        )
      case 'jejak_bukti':
        return (
          <JejakBuktiNyataGame
            onBack={() => setActiveGameId(null)}
            onComplete={() => handleFinish('jejak_bukti')}
          />
        )
      case 'jalur_lentera':
        return (
          <JalurLenteraGame
            relaxedMode={category === 'low_energy'}
            onBack={() => setActiveGameId(null)}
            onComplete={(extra) => handleFinish('jalur_lentera', extra)}
          />
        )
      default:
        return null
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Ruang Bermain Tenang"
      data-testid="minigames-modal"
    >
      <div className="relative w-full max-w-2xl bg-[#1E293B] border border-slate-700/70 rounded-3xl p-5 sm:p-6 shadow-2xl my-4 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Ruang Bermain Tenang"
          data-testid="minigames-close-btn"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {activeGameId ? (
          renderActiveGame()
        ) : (
          <div>
            <div className="flex items-center gap-2.5 pr-8 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-100">
                  Ruang Bermain Tenang
                </h2>
                <p className="text-xs text-slate-400">
                  11 mini-game singkat tanpa tekanan waktu, tanpa nilai minus, bisa keluar kapan saja.
                </p>
              </div>
            </div>

            {/* Gift Bundle Tracker (lives inside Ruang Bermain) */}
            {giftBundle.length > 0 && onCompleteBundleQuest && onDismissBundle && (
              <div className="my-3">
                <GiftBundleTracker
                  bundle={giftBundle}
                  onCompleteQuest={onCompleteBundleQuest}
                  onDismiss={onDismissBundle}
                />
              </div>
            )}

            {/* Category Filter Chips */}
            <div className="flex flex-wrap gap-1.5 my-4">
              {MINIGAME_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  data-testid={`minigame-filter-${cat.id}`}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    category === cat.id
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* 10 Mini-Game Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredGames.map((game) => {
                const count = stats[game.id] ?? 0
                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => setActiveGameId(game.id)}
                    data-testid={`minigame-card-${game.id}`}
                    className="text-left p-4 rounded-2xl bg-slate-900/75 hover:bg-slate-900 border border-slate-700/60 hover:border-amber-400/40 transition-all flex flex-col justify-between gap-2.5 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-100">
                          {game.title}
                        </h3>
                        <span className="shrink-0 px-2 py-0.5 rounded-lg bg-amber-400/15 text-amber-300 text-[11px] font-semibold tabular-nums">
                          +{game.xp} XP
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {game.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-800/80">
                      <span>{game.duration}</span>
                      <span className="inline-flex items-center gap-1 text-sky-300">
                        <Sparkles className="w-3 h-3" />
                        {count > 0 ? `${count}x dimainkan` : 'Mainkan'}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
