import React from 'react'
import { Anchor, CloudFog, CloudRain, Palette, Sparkles, Stars, Wind } from 'lucide-react'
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
  wardrobe = DEFAULT_WARDROBE,
  onOpenBreathing,
  onOpenGrounding,
  onOpenWardrobe,
}) => {
  const weatherMeta = WEATHER_META[weather]

  const hijabStroke =
    wardrobe.hijabStyle === 'black_gold'
      ? '#FBBF24'
      : wardrobe.hijabStyle === 'black_silver'
      ? '#CBD5E1'
      : '#475569'

  const cardiganColors =
    wardrobe.cardiganTone === 'sage'
      ? { top: '#065F46', bottom: '#064E3B', stroke: '#34D399' }
      : wardrobe.cardiganTone === 'plum'
      ? { top: '#581C87', bottom: '#3B0764', stroke: '#C084FC' }
      : wardrobe.cardiganTone === 'cream'
      ? { top: '#E7E5E4', bottom: '#D6D3D1', stroke: '#A8A29E' }
      : { top: '#475569', bottom: '#334155', stroke: '#64748B' }

  const showScarf =
    wardrobe.accessory === 'scarf' ||
    wardrobe.accessory === 'both' ||
    (wardrobe.accessory === 'auto' && levelInfo.level >= 2)

  const showPin =
    wardrobe.accessory === 'pin' ||
    wardrobe.accessory === 'both' ||
    (wardrobe.accessory === 'auto' && levelInfo.level >= 4)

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
            <linearGradient id="hijabBlack" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="50%" stopColor="#0B101B" />
              <stop offset="100%" stopColor="#05080F" />
            </linearGradient>
            <linearGradient id="outfitCozy" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={cardiganColors.top} />
              <stop offset="100%" stopColor={cardiganColors.bottom} />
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

            {/* Luma Hijabi Character Body & Outfit */}
            <path
              d="M153 170 C154 146 164 138 180 138 C196 138 206 146 207 170 Z"
              fill="url(#outfitCozy)"
              stroke={cardiganColors.stroke}
              strokeWidth="1"
            />

            {/* Back & Outer Black Hijab Drape */}
            <path
              d="M156 122 C156 102 167 93 180 93 C193 93 204 102 204 122 C205 135 208 148 203 156 C195 162 187 161 180 160 C173 161 165 162 157 156 C152 148 155 135 156 122 Z"
              fill="url(#hijabBlack)"
              stroke={hijabStroke}
              strokeWidth="1.3"
            />

            {/* Warm Face */}
            <ellipse cx="180" cy="122" rx="14.5" ry="14" fill="#FDE4CF" />

            {/* Hijab Top Framing Fold (Inner Shadow & Soft Curve) */}
            <path
              d="M163 118 C165 104 173 99 180 99 C187 99 195 104 197 118 C192 110 185 107 180 107 C175 107 168 110 163 118 Z"
              fill="#090D16"
            />
            {/* Hijab Chin/Neck Drape */}
            <path
              d="M164 130 C168 138 174 142 180 142 C186 142 192 138 196 130 C195 144 189 152 180 153 C171 152 165 144 164 130 Z"
              fill="#0F172A"
              stroke="#334155"
              strokeWidth="0.9"
            />
            {/* Subtle Hijab Drape Fold Line */}
            <path
              d="M168 141 Q180 147 192 141"
              fill="none"
              stroke="#334155"
              strokeWidth="1.1"
              strokeLinecap="round"
            />

            {/* Luma Eyes & Expression */}
            {lumaMode === 'happy' ? (
              <g stroke="#1E293B" strokeWidth="2.1" strokeLinecap="round" fill="none">
                <path d="M170 121 Q173 117.5 176 121" />
                <path d="M184 121 Q187 117.5 190 121" />
              </g>
            ) : (
              <g>
                <circle cx="173" cy="121" r="2.4" fill="#1E293B" />
                <circle cx="187" cy="121" r="2.4" fill="#1E293B" />
                <circle cx="173.8" cy="120.2" r="0.8" fill="#FFFFFF" />
                <circle cx="187.8" cy="120.2" r="0.8" fill="#FFFFFF" />
              </g>
            )}

            {/* Gentle Smile */}
            <path
              d={lumaMode === 'happy' ? 'M176 127 Q180 131 184 127' : 'M177 127.5 Q180 129.5 183 127.5'}
              fill="none"
              stroke="#9A5B47"
              strokeWidth="1.4"
              strokeLinecap="round"
            />

            {/* Rosy warm cheeks */}
            <circle cx="169" cy="125.5" r="2.4" fill="#FDA4AF" opacity="0.55" />
            <circle cx="191" cy="125.5" r="2.4" fill="#FDA4AF" opacity="0.55" />

            {/* Cosmetic Lv.2+ or Wardrobe: Cozy Warm Scarf / Shawl */}
            {showScarf && (
              <g data-testid="luma-cosmetic-scarf">
                <path
                  d="M161 142 Q180 151 199 142 Q198 148 180 154 Q162 148 161 142 Z"
                  fill="#F59E0B"
                  opacity="0.92"
                />
                <path
                  d="M188 147 L195 161 L187 162 L183 149 Z"
                  fill="#D97706"
                />
              </g>
            )}

            {/* Cosmetic Lv.4+ or Wardrobe: Starlight Hijab Pin / Clip */}
            {showPin && (
              <g data-testid="luma-cosmetic-crown">
                <circle cx="195" cy="109" r="2.5" fill="#FDE68A" className="animate-twinkle" />
                <circle cx="191" cy="104" r="1.4" fill="#38BDF8" className="animate-twinkle" />
                <circle cx="199" cy="114" r="1.3" fill="#FBBF24" className="animate-twinkle" />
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
        <div className="px-4 py-2.5 bg-slate-950/55 border-t border-slate-800/70 flex items-center justify-between gap-2 flex-wrap text-xs text-slate-300">
          <span>{weatherMeta.subtitle}</span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenWardrobe}
              data-testid="wardrobe-btn"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-slate-100 font-medium transition-colors cursor-pointer"
            >
              <Palette className="w-3.5 h-3.5" />
              Lemari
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
