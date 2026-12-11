import React from 'react'
import { CloudFog, CloudRain, Sparkles, Stars, Wind } from 'lucide-react'
import type { LevelInfo, LumaMode, WeatherState } from '../types/quietloop'
import { WEATHER_META } from '../utils/gameLogic'

interface LumaSanctuaryProps {
  weather: WeatherState
  lumaMode: LumaMode
  dialogue: string
  fogLoad: number
  clarityXP: number
  levelInfo: LevelInfo
  onOpenBreathing: () => void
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
  onOpenBreathing,
}) => {
  const weatherMeta = WEATHER_META[weather]

  const skyGradient =
    weather === 'thick_fog'
      ? 'from-slate-900 via-slate-800 to-indigo-950/80'
      : weather === 'light_rain'
      ? 'from-slate-950 via-slate-900 to-sky-950/70'
      : weather === 'gentle_breeze'
      ? 'from-slate-950 via-slate-900 to-teal-950/50'
      : 'from-[#090F20] via-[#0F172A] to-indigo-950/60'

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

      {/* Interactive SVG Sanctuary */}
      <div
        className={`relative overflow-hidden rounded-2xl border border-slate-700/50 bg-gradient-to-b ${skyGradient} transition-all duration-700`}
      >
        <svg
          viewBox="0 0 360 215"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Ilustrasi Luma dalam cuaca ${weatherMeta.label}`}
        >
          <defs>
            <radialGradient id="lanternGlowGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id="lumaCloak" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>

          {/* Stars (visible in starry_sky & gentle_breeze) */}
          {(weather === 'starry_sky' || weather === 'gentle_breeze') && (
            <g>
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
              {/* Crescent Moon */}
              <path
                d="M302 36 A16 16 0 1 0 322 56 A13 13 0 1 1 302 36 Z"
                fill="#FDE68A"
                opacity="0.85"
              />
            </g>
          )}

          {/* Gentle Breeze Wind Ribbons */}
          {weather === 'gentle_breeze' && (
            <g stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.35">
              <path d="M28 84 Q75 72 122 84 T210 82" className="animate-fog-drift" />
              <path d="M180 62 Q225 52 270 62 T335 60" className="animate-fog-drift" />
            </g>
          )}

          {/* Raindrops (light_rain) */}
          {weather === 'light_rain' && (
            <g stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round">
              {RAINDROPS.map((drop, idx) => (
                <line
                  key={idx}
                  x1={drop.x}
                  y1={drop.y}
                  x2={drop.x - 4}
                  y2={drop.y + 12}
                  className="animate-rain"
                  style={{ animationDelay: drop.delay }}
                />
              ))}
            </g>
          )}

          {/* Sanctuary Ground / Hill */}
          <path
            d="M0 176 Q95 154 185 168 T360 164 L360 215 L0 215 Z"
            fill="url(#hillGrad)"
          />
          <ellipse cx="180" cy="176" rx="56" ry="8" fill="#090F20" opacity="0.45" />

          {/* Luma Character Group */}
          <g className="animate-float-gentle">
            {/* Ambient Lantern Aura */}
            <circle
              cx={lumaMode === 'lantern' ? 222 : 136}
              cy={lumaMode === 'lantern' ? 124 : 138}
              r={lumaMode === 'lantern' ? 48 : 34}
              fill="url(#lanternGlowGrad)"
              className="animate-lantern-glow"
            />

            {/* Umbrella if sheltering from rain */}
            {lumaMode === 'shelter' && (
              <g>
                <line
                  x1="180"
                  y1="78"
                  x2="180"
                  y2="138"
                  stroke="#94A3B8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M132 94 Q180 56 228 94 Q204 88 180 94 Q156 88 132 94 Z"
                  fill="#38BDF8"
                  opacity="0.85"
                />
                <path
                  d="M132 94 Q180 56 228 94"
                  fill="none"
                  stroke="#BAE6FD"
                  strokeWidth="1.5"
                />
              </g>
            )}

            {/* Luma Spirit Body */}
            <path
              d="M154 156 C152 122 162 102 180 102 C198 102 208 122 206 156 C198 162 189 158 180 162 C171 158 162 162 154 156 Z"
              fill="url(#lumaCloak)"
            />
            {/* Inner Hood Shadow */}
            <ellipse cx="180" cy="126" rx="16" ry="15" fill="#1E293B" />

            {/* Luma Eyes */}
            {lumaMode === 'happy' ? (
              <g stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" fill="none">
                <path d="M170 126 Q173 122 176 126" />
                <path d="M184 126 Q187 122 190 126" />
              </g>
            ) : (
              <g fill="#FBBF24">
                <circle cx="173" cy="125" r="2.4" />
                <circle cx="187" cy="125" r="2.4" />
              </g>
            )}

            {/* Rosy warm cheeks */}
            <circle cx="168" cy="130" r="2.2" fill="#F59E0B" opacity="0.35" />
            <circle cx="192" cy="130" r="2.2" fill="#F59E0B" opacity="0.35" />

            {/* Cosmetic Lv.2+: Cozy Warm Scarf */}
            {levelInfo.level >= 2 && (
              <g data-testid="luma-cosmetic-scarf">
                <path
                  d="M161 138 Q180 146 199 138 Q198 144 180 149 Q162 144 161 138 Z"
                  fill="#F59E0B"
                  opacity="0.9"
                />
                <path
                  d="M188 143 L194 156 L186 157 L183 145 Z"
                  fill="#D97706"
                />
              </g>
            )}

            {/* Cosmetic Lv.4+: Starlight Crown Shimmer */}
            {levelInfo.level >= 4 && (
              <g data-testid="luma-cosmetic-crown">
                <circle cx="180" cy="95" r="2.2" fill="#FDE68A" className="animate-twinkle" />
                <circle cx="171" cy="98" r="1.4" fill="#38BDF8" className="animate-twinkle" />
                <circle cx="189" cy="98" r="1.4" fill="#38BDF8" className="animate-twinkle" />
              </g>
            )}

            {/* Mode-specific Props */}
            {lumaMode === 'tea' && (
              <g>
                {/* Warm Tea Mug */}
                <rect x="195" y="136" width="14" height="12" rx="3" fill="#FBBF24" />
                <path
                  d="M209 139 C214 139 214 145 209 145"
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth="2"
                />
                {/* Steam */}
                <path
                  d="M199 132 Q197 127 200 123 M204 132 Q202 126 205 122"
                  stroke="#E2E8F0"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.7"
                />
              </g>
            )}

            {lumaMode === 'lantern' ? (
              <g>
                {/* Held Lantern */}
                <line x1="204" y1="136" x2="222" y2="122" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
                <rect x="215" y="122" width="14" height="18" rx="4" fill="#FBBF24" />
                <rect x="218" y="125" width="8" height="12" rx="2" fill="#FEF3C7" />
              </g>
            ) : (
              <g>
                {/* Floating Companion Lantern */}
                <rect x="130" y="131" width="12" height="16" rx="3.5" fill="#FBBF24" />
                <rect x="132.5" y="134" width="7" height="10" rx="2" fill="#FEF3C7" />
                <path d="M133 131 Q136 126 139 131" fill="none" stroke="#FDE68A" strokeWidth="1.5" />
              </g>
            )}
          </g>

          {/* Cosmetic Lv.3+: Sanctuary Fireflies */}
          {levelInfo.level >= 3 && (
            <g data-testid="luma-cosmetic-fireflies">
              <circle cx="84" cy="142" r="2" fill="#FDE68A" className="animate-twinkle" />
              <circle
                cx="276"
                cy="132"
                r="2.2"
                fill="#FBBF24"
                className="animate-twinkle"
                style={{ animationDelay: '0.9s' }}
              />
              <circle
                cx="248"
                cy="158"
                r="1.7"
                fill="#FEF08A"
                className="animate-twinkle"
                style={{ animationDelay: '1.6s' }}
              />
            </g>
          )}

          {/* Drifting Fog Layers (thick_fog) */}
          {weather === 'thick_fog' && (
            <g className="animate-fog-drift">
              <ellipse cx="95" cy="162" rx="85" ry="18" fill="#94A3B8" opacity="0.22" />
              <ellipse cx="265" cy="154" rx="95" ry="20" fill="#CBD5E1" opacity="0.2" />
              <ellipse cx="180" cy="182" rx="135" ry="22" fill="#64748B" opacity="0.24" />
            </g>
          )}
        </svg>

        {/* Subtle Weather Subtitle Overlay */}
        <div className="px-4 py-2 bg-slate-950/55 border-t border-slate-800/70 flex items-center justify-between gap-2 text-xs text-slate-300">
          <span>{weatherMeta.subtitle}</span>
          <button
            type="button"
            onClick={onOpenBreathing}
            data-testid="sanctuary-breathing-btn"
            className="shrink-0 inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-medium transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Napas 30d
          </button>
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
