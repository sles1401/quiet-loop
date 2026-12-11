import React from 'react'
import { Anchor, CloudFog, CloudRain, Gamepad2, Palette, PauseCircle, Sparkles, Stars, Wind } from 'lucide-react'
import type { LevelInfo, LumaMode, LumaWardrobe, WeatherState } from '../types/quietloop'
import { DEFAULT_WARDROBE, WEATHER_META } from '../utils/gameLogic'

interface LumaSanctuaryProps {
  weather: WeatherState
  lumaMode: LumaMode
  dialogue: string
  fogLoad: number
  clarityXP: number
  levelInfo: LevelInfo
  wardrobe?: LumaWardrobe
  onOpenBreathing: () => void
  onOpenGrounding: () => void
  onOpenWardrobe: () => void
  onOpenCounterGame: () => void
  onOpenMiniGames: () => void
}

const STARS = [
  { cx: 44, cy: 32, r: 1.6, delay: '0s' },
  { cx: 92, cy: 52, r: 1.2, delay: '0.8s' },
  { cx: 146, cy: 26, r: 1.8, delay: '1.4s' },
  { cx: 215, cy: 40, r: 1.4, delay: '0.4s' },
  { cx: 268, cy: 28, r: 1.7, delay: '1.9s' },
  { cx: 318, cy: 54, r: 1.3, delay: '1.1s' },
  { cx: 68, cy: 76, r: 1.1, delay: '2.2s' },
  { cx: 288, cy: 78, r: 1.2, delay: '0.6s' },
]

const RAINDROPS = [
  { x: 45, y: 18, delay: '0s' },
  { x: 88, y: 35, delay: '0.35s' },
  { x: 132, y: 12, delay: '0.7s' },
  { x: 175, y: 28, delay: '0.2s' },
  { x: 222, y: 16, delay: '0.9s' },
  { x: 264, y: 38, delay: '0.5s' },
  { x: 308, y: 22, delay: '1.1s' },
  { x: 64, y: 50, delay: '1.3s' },
  { x: 245, y: 48, delay: '0.65s' },
]

const SCENE_IMAGES: Record<WeatherState, string> = {
  starry_sky: '/scenes/starry_sky.jpg',
  gentle_breeze: '/scenes/gentle_breeze.jpg',
  light_rain: '/scenes/light_rain.jpg',
  thick_fog: '/scenes/thick_fog.jpg',
}

function WeatherIcon({ weather }: { weather: WeatherState }) {
  switch (weather) {
    case 'thick_fog':
      return <CloudFog className="w-3.5 h-3.5" />
    case 'light_rain':
      return <CloudRain className="w-3.5 h-3.5" />
    case 'gentle_breeze':
      return <Wind className="w-3.5 h-3.5" />
    case 'starry_sky':
    default:
      return <Stars className="w-3.5 h-3.5" />
  }
}

export const LumaSanctuary: React.FC<LumaSanctuaryProps> = ({
  weather,
  lumaMode,
  dialogue,
  fogLoad,
  clarityXP,
  levelInfo,
  wardrobe = DEFAULT_WARDROBE,
  onOpenBreathing,
  onOpenGrounding,
  onOpenWardrobe,
  onOpenCounterGame,
  onOpenMiniGames,
}) => {
  const weatherMeta = WEATHER_META[weather]

  const auraTintClass =
    wardrobe.auraTone === 'sky'
      ? 'border-sky-400/50 shadow-[0_0_25px_rgba(56,189,248,0.18)]'
      : wardrobe.auraTone === 'emerald'
      ? 'border-emerald-400/50 shadow-[0_0_25px_rgba(52,211,153,0.18)]'
      : wardrobe.auraTone === 'violet'
      ? 'border-violet-400/50 shadow-[0_0_25px_rgba(167,139,250,0.18)]'
      : 'border-amber-400/40 shadow-[0_0_25px_rgba(251,191,36,0.16)]'

  const auraOverlayGradient =
    wardrobe.auraTone === 'sky'
      ? 'radial-gradient(circle at 35% 65%, rgba(56,189,248,0.22), transparent 65%)'
      : wardrobe.auraTone === 'emerald'
      ? 'radial-gradient(circle at 35% 65%, rgba(52,211,153,0.20), transparent 65%)'
      : wardrobe.auraTone === 'violet'
      ? 'radial-gradient(circle at 35% 65%, rgba(167,139,250,0.22), transparent 65%)'
      : 'radial-gradient(circle at 35% 65%, rgba(251,191,36,0.18), transparent 65%)'

  const showStars =
    wardrobe.accessory === 'stars' ||
    wardrobe.accessory === 'both' ||
    (wardrobe.accessory === 'auto' &&
      (weather === 'starry_sky' || weather === 'gentle_breeze'))

  const showFireflies =
    wardrobe.accessory === 'fireflies' ||
    wardrobe.accessory === 'both' ||
    (wardrobe.accessory === 'auto' && levelInfo.level >= 3)

  const skyGradient =
    weather === 'thick_fog'
      ? 'from-slate-900 via-slate-800 to-indigo-950/80'
      : weather === 'light_rain'
      ? 'from-slate-950 via-slate-900 to-sky-950/70'
      : weather === 'gentle_breeze'
      ? 'from-slate-950 via-slate-900 to-teal-950/50'
      : 'from-[#090F20] via-[#0F172A] to-indigo-950/60'

  const exprTestId =
    lumaMode === 'lantern'
      ? 'luma-expr-scared'
      : lumaMode === 'shelter'
      ? 'luma-expr-worried'
      : lumaMode === 'happy'
      ? 'luma-expr-happy'
      : 'luma-expr-calm'

  return (
    <section
      aria-label="Luma Sanctuary"
      className="bg-[#1E293B]/85 backdrop-blur-md border border-slate-700/60 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col gap-5"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">
            Suaka Luma
          </p>
          <h2 className="text-lg font-semibold text-slate-100">
            Penjaga Lentera Malam
          </h2>
        </div>
        <span
          data-testid="luma-status-badge"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors duration-500 ${weatherMeta.badgeClass}`}
        >
          <WeatherIcon weather={weather} />
          {weatherMeta.label}
        </span>
      </div>

      {/* Cinematic Illustrated Sanctuary */}
      <div
        data-testid={exprTestId}
        className={`relative overflow-hidden rounded-2xl border bg-gradient-to-b ${skyGradient} ${auraTintClass} transition-all duration-700`}
      >
        <div className="relative aspect-[3/2] w-full overflow-hidden">
          <img
            src={SCENE_IMAGES[weather]}
            alt={`Ilustrasi Luma dalam cuaca ${weatherMeta.label}`}
            className="w-full h-full object-cover transition-opacity duration-700 select-none"
          />

          {/* Dynamic Aura Light Overlay */}
          <div
            data-testid="sanctuary-aura-overlay"
            className="pointer-events-none absolute inset-0 transition-all duration-500"
            style={{ background: auraOverlayGradient }}
          />

          {/* Subtle Atmospheric Animated Overlay */}
          <svg
            viewBox="0 0 360 240"
            className="pointer-events-none absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            {/* Subtle twinkling stars */}
            {showStars && (
              <g data-testid="sanctuary-stars-overlay">
                {STARS.map((star, idx) => (
                  <circle
                    key={idx}
                    cx={star.cx}
                    cy={star.cy}
                    r={star.r}
                    fill="#FDE68A"
                    className="animate-twinkle"
                    style={{ animationDelay: star.delay }}
                  />
                ))}
              </g>
            )}

            {/* Animated rain shimmer */}
            {weather === 'light_rain' && (
              <g stroke="#BAE6FD" strokeWidth="1.2" strokeLinecap="round" opacity="0.45">
                {RAINDROPS.map((drop, idx) => (
                  <line
                    key={idx}
                    x1={drop.x}
                    y1={drop.y}
                    x2={drop.x - 5}
                    y2={drop.y + 14}
                    className="animate-rain"
                    style={{ animationDelay: drop.delay }}
                  />
                ))}
              </g>
            )}

            {/* Drifting fog wisps */}
            {weather === 'thick_fog' && (
              <g className="animate-fog-drift">
                <ellipse cx="90" cy="195" rx="95" ry="20" fill="#CBD5E1" opacity="0.16" />
                <ellipse cx="265" cy="185" rx="100" ry="22" fill="#94A3B8" opacity="0.15" />
              </g>
            )}

            {/* Sanctuary Fireflies */}
            {showFireflies && (
              <g data-testid="luma-cosmetic-fireflies">
                <circle cx="84" cy="152" r="2.6" fill="#FDE68A" className="animate-twinkle" />
                <circle
                  cx="286"
                  cy="142"
                  r="2.8"
                  fill="#FBBF24"
                  className="animate-twinkle"
                  style={{ animationDelay: '0.9s' }}
                />
                <circle
                  cx="248"
                  cy="178"
                  r="2.2"
                  fill="#FEF08A"
                  className="animate-twinkle"
                  style={{ animationDelay: '1.6s' }}
                />
                <circle
                  cx="128"
                  cy="115"
                  r="2"
                  fill="#FDE68A"
                  className="animate-twinkle"
                  style={{ animationDelay: '0.4s' }}
                />
              </g>
            )}
          </svg>

          {/* Subtle bottom gradient for clean bar contrast */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-950/75 to-transparent" />
        </div>

        {/* Subtle Weather Subtitle Overlay */}
        <div className="px-4 py-2.5 bg-slate-950/55 border-t border-slate-800/70 flex items-center justify-between gap-2 flex-wrap text-xs text-slate-300">
          <span>{weatherMeta.subtitle}</span>
          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={onOpenMiniGames}
              data-testid="open-minigames-btn"
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-semibold transition-colors cursor-pointer"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              Ruang Bermain
            </button>
            <button
              type="button"
              onClick={onOpenWardrobe}
              data-testid="wardrobe-btn"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-slate-100 font-medium transition-colors cursor-pointer"
            >
              <Palette className="w-3.5 h-3.5" />
              Suasana
            </button>
            <button
              type="button"
              onClick={onOpenCounterGame}
              data-testid="counter-game-open-btn"
              className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-medium transition-colors cursor-pointer"
            >
              <PauseCircle className="w-3.5 h-3.5" />
              Jeda 1 Detik
            </button>
            <button
              type="button"
              onClick={onOpenGrounding}
              data-testid="sanctuary-grounding-btn"
              className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 font-medium transition-colors cursor-pointer"
            >
              <Anchor className="w-3.5 h-3.5" />
              Grounding
            </button>
            <button
              type="button"
              onClick={onOpenBreathing}
              data-testid="sanctuary-breathing-btn"
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-medium transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Napas 30d
            </button>
          </div>
        </div>
      </div>

      {/* Luma Empathetic Dialogue Bubble */}
      <div
        data-testid="luma-dialogue"
        className="relative bg-slate-900/80 border border-amber-400/20 rounded-2xl p-4 text-sm leading-relaxed text-slate-200"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 shrink-0 w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_#FBBF24]" />
          <p>{dialogue}</p>
        </div>
      </div>

      {/* 3 Compact Status Indicators */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {/* Fog Load */}
        <div className="bg-slate-900/70 border border-slate-700/50 rounded-2xl p-3 flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400">
            Beban Kabut
          </span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span
              data-testid="fog-load-value"
              className="text-xl font-bold text-sky-300 tabular-nums"
            >
              {fogLoad}
            </span>
            <span className="text-[11px] text-slate-500">aktif</span>
          </div>
        </div>

        {/* Clarity XP */}
        <div className="bg-slate-900/70 border border-slate-700/50 rounded-2xl p-3 flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400">
            Clarity XP
          </span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span
              data-testid="clarity-xp-value"
              className="text-xl font-bold text-amber-300 tabular-nums"
            >
              {clarityXP}
            </span>
            <span className="text-[11px] text-slate-500">XP</span>
          </div>
        </div>

        {/* Calm Level */}
        <div className="bg-slate-900/70 border border-slate-700/50 rounded-2xl p-3 flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400">
            Ketenangan
          </span>
          <div className="mt-1">
            <div className="flex items-baseline justify-between gap-1">
              <span
                data-testid="calm-level-value"
                className="text-xl font-bold text-emerald-300 tabular-nums"
              >
                Lv.{levelInfo.level}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="-mt-2 px-1 flex items-center justify-between gap-2 flex-wrap text-xs text-slate-400">
        <span>
          Gelar saat ini:{' '}
          <span className="text-slate-200 font-medium">{levelInfo.title}</span>
        </span>
        {levelInfo.level >= 2 && (
          <span className="text-[11px] text-amber-300/90">
            {levelInfo.level >= 4
              ? '✦ Syal + Kunang-kunang + Mahkota Bintang'
              : levelInfo.level >= 3
              ? '✦ Syal + Kunang-kunang Suaka'
              : '✦ Syal Hangat Terbuka'}
          </span>
        )}
      </div>
    </section>
  )
}
