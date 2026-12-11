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

      {/* Interactive SVG Sanctuary (Comic Panel Style) */}
      <div
        className={`relative overflow-hidden rounded-2xl border-2 border-slate-700/80 bg-gradient-to-b ${skyGradient} transition-all duration-700 shadow-inner`}
      >
        <svg
          viewBox="0 0 360 225"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Ilustrasi komik Luma dalam cuaca ${weatherMeta.label}`}
        >
          <defs>
            <radialGradient id="lanternGlowGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.6" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#090F20" />
            </linearGradient>
            <linearGradient id="hijabBlack" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1F2937" />
              <stop offset="45%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#030712" />
            </linearGradient>
            <linearGradient id="skinTone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE5D0" />
              <stop offset="100%" stopColor="#F5CBB0" />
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
                opacity="0.88"
              />
            </g>
          )}

          {/* Gentle Breeze Wind Ribbons */}
          {weather === 'gentle_breeze' && (
            <g stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.4">
              <path d="M24 84 Q75 70 124 84 T214 80" className="animate-fog-drift" />
              <path d="M185 58 Q230 48 275 58 T340 56" className="animate-fog-drift" />
            </g>
          )}

          {/* Raindrops (light_rain) */}
          {weather === 'light_rain' && (
            <g stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round">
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

          {/* Sanctuary Ground / Hill */}
          <path
            d="M0 184 Q95 162 185 176 T360 172 L360 225 L0 225 Z"
            fill="url(#hillGrad)"
            stroke="#334155"
            strokeWidth="1.2"
          />
          <ellipse cx="180" cy="186" rx="52" ry="7" fill="#020617" opacity="0.55" />

          {/* Comic-Style Human Hijabi Character Group */}
          <g className="animate-float-gentle">
            {/* Ambient Lantern Aura */}
            <circle
              cx={lumaMode === 'lantern' ? 216 : 124}
              cy={lumaMode === 'lantern' ? 136 : 148}
              r={lumaMode === 'lantern' ? 52 : 36}
              fill="url(#lanternGlowGrad)"
              className="animate-lantern-glow"
            />

            {/* Umbrella if sheltering from rain */}
            {lumaMode === 'shelter' && (
              <g>
                {/* Umbrella Handle */}
                <path
                  d="M214 82 L214 148 Q214 156 208 156"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                {/* Umbrella Canopy */}
                <path
                  d="M126 94 Q180 48 234 94 Q212 87 192 94 Q180 87 168 94 Q148 87 126 94 Z"
                  fill="#0284C7"
                  stroke="#0F172A"
                  strokeWidth="1.8"
                />
                <path
                  d="M142 84 Q180 56 218 84"
                  fill="none"
                  stroke="#7DD3FC"
                  strokeWidth="1.4"
                  opacity="0.7"
                />
                <line x1="180" y1="67" x2="180" y2="90" stroke="#0369A1" strokeWidth="1.2" />
              </g>
            )}

            {/* Torso / Cozy Cardigan & Sleeves */}
            <g>
              {/* Main Torso */}
              <path
                d="M147 186 L151 146 C153 136 164 132 180 132 C196 132 207 136 209 146 L213 186 Z"
                fill="url(#outfitCozy)"
                stroke="#0F172A"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Cardigan Center Seam & Collar */}
              <line x1="180" y1="145" x2="180" y2="186" stroke="#0F172A" strokeWidth="1.6" opacity="0.65" />
              <circle cx="176" cy="158" r="1.6" fill="#CBD5E1" />
              <circle cx="176" cy="171" r="1.6" fill="#CBD5E1" />

              {/* Left Arm (relaxed or holding lantern/umbrella) */}
              {lumaMode === 'lantern' ? (
                <path
                  d="M153 146 Q148 162 162 166"
                  fill="none"
                  stroke={cardiganColors.stroke}
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M151 146 Q142 162 146 176"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              )}

              {/* Right Arm & Hand */}
              {lumaMode === 'shelter' ? (
                <g>
                  <path
                    d="M206 146 Q216 154 214 146"
                    fill="none"
                    stroke={cardiganColors.top}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle cx="214" cy="146" r="4.2" fill="url(#skinTone)" stroke="#0F172A" strokeWidth="1.4" />
                </g>
              ) : lumaMode === 'lantern' ? (
                <g>
                  <path
                    d="M206 146 Q216 142 215 134"
                    fill="none"
                    stroke={cardiganColors.top}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle cx="215" cy="134" r="4.2" fill="url(#skinTone)" stroke="#0F172A" strokeWidth="1.4" />
                </g>
              ) : lumaMode === 'tea' ? (
                <g>
                  <path
                    d="M205 148 Q210 156 202 154"
                    fill="none"
                    stroke={cardiganColors.top}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle cx="201" cy="153" r="4" fill="url(#skinTone)" stroke="#0F172A" strokeWidth="1.4" />
                </g>
              ) : null}
            </g>

            {/* Back Hijab Layer (behind shoulders) */}
            <path
              d="M153 114 C152 91 164 81 180 81 C196 81 208 91 207 114 C209 131 212 146 204 155 C195 160 187 159 180 158 C173 159 165 160 156 155 C148 146 151 131 153 114 Z"
              fill="url(#hijabBlack)"
              stroke={hijabStroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Neck & Chin Shadow */}
            <rect x="174" y="129" width="12" height="10" rx="4" fill="#E5B293" />

            {/* Human Face (Comic Proportions) */}
            <path
              d="M163 108 C163 97 171 93 180 93 C189 93 197 97 197 108 C197 121 190 132 180 133 C170 132 163 121 163 108 Z"
              fill="url(#skinTone)"
              stroke="#0F172A"
              strokeWidth="1.5"
            />

            {/* Inner Hijab Forehead Framing & Drape */}
            <path
              d="M161 112 C161 95 170 88 180 88 C190 88 199 95 199 112 C195 101 188 96 180 96 C172 96 165 101 161 112 Z"
              fill="#030712"
              stroke={hijabStroke}
              strokeWidth="1.1"
            />

            {/* Hijab Chest Drape with Realistic Comic Folds */}
            <path
              d="M159 124 C164 134 172 138 180 138 C188 138 196 134 201 124 C203 140 194 155 180 157 C166 155 157 140 159 124 Z"
              fill="url(#hijabBlack)"
              stroke={hijabStroke}
              strokeWidth="1.3"
            />
            <path
              d="M165 140 Q180 147 195 140 M169 148 Q180 153 191 148"
              fill="none"
              stroke="#334155"
              strokeWidth="1.1"
              strokeLinecap="round"
            />

            {/* === EXPRESSIONS BASED ON STATE & WEATHER === */}
            {lumaMode === 'lantern' ? (
              /* Scared / Overwhelmed in Thick Fog */
              <g data-testid="luma-expr-scared">
                {/* High raised worried/scared brows */}
                <path d="M167 105 Q172 107 176 103" fill="none" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M193 105 Q188 107 184 103" fill="none" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
                {/* Wide glistening eyes with small pupils */}
                <ellipse cx="172" cy="112" rx="3.4" ry="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
                <ellipse cx="188" cy="112" rx="3.4" ry="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
                <circle cx="172.5" cy="112.5" r="1.7" fill="#0F172A" />
                <circle cx="187.5" cy="112.5" r="1.7" fill="#0F172A" />
                <circle cx="171.6" cy="111.2" r="0.7" fill="#FFFFFF" />
                <circle cx="186.6" cy="111.2" r="0.7" fill="#FFFFFF" />
                {/* Small nose hint */}
                <path d="M180 116 L179 119" stroke="#C58B6D" strokeWidth="1.2" strokeLinecap="round" />
                {/* Trembling / scared wavy mouth */}
                <path d="M175 124 Q177.5 122 180 124 Q182.5 126 185 124" fill="none" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" />
                {/* Comic sweat drop */}
                <path d="M193 106 Q196 110 194 113 Q192 113 193 106 Z" fill="#38BDF8" opacity="0.85" />
                {/* Comic shiver lines */}
                <path d="M150 112 L147 116 L150 120 M210 112 L213 116 L210 120" fill="none" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
              </g>
            ) : lumaMode === 'shelter' ? (
              /* Worried / Vulnerable in Light Rain */
              <g data-testid="luma-expr-worried">
                {/* Tilted worried eyebrows */}
                <path d="M167 107 Q172 107 176 104" fill="none" stroke="#1E293B" strokeWidth="1.7" strokeLinecap="round" />
                <path d="M193 107 Q188 107 184 104" fill="none" stroke="#1E293B" strokeWidth="1.7" strokeLinecap="round" />
                {/* Soft concerned eyes */}
                <ellipse cx="172.5" cy="112.5" rx="3" ry="3.4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
                <ellipse cx="187.5" cy="112.5" rx="3" ry="3.4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
                <circle cx="172.5" cy="113" r="1.9" fill="#1E293B" />
                <circle cx="187.5" cy="113" r="1.9" fill="#1E293B" />
                <circle cx="171.8" cy="111.8" r="0.75" fill="#FFFFFF" />
                <circle cx="186.8" cy="111.8" r="0.75" fill="#FFFFFF" />
                {/* Nose hint */}
                <path d="M180 116 L179 119" stroke="#C58B6D" strokeWidth="1.2" strokeLinecap="round" />
                {/* Small downturned / tense mouth */}
                <path d="M176 124.5 Q180 122.5 184 124.5" fill="none" stroke="#7C2D12" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="168" cy="118" r="2.3" fill="#FDA4AF" opacity="0.45" />
                <circle cx="192" cy="118" r="2.3" fill="#FDA4AF" opacity="0.45" />
              </g>
            ) : lumaMode === 'happy' ? (
              /* Joyful / Relieved Smile */
              <g data-testid="luma-expr-happy">
                <path d="M168 105 Q172 103 176 105" fill="none" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M184 105 Q188 103 192 105" fill="none" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
                {/* Happy curved comic eyes */}
                <path d="M169 113 Q172.5 109 176 113" fill="none" stroke="#0F172A" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M184 113 Q187.5 109 191 113" fill="none" stroke="#0F172A" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M180 116 L179 118.5" stroke="#C58B6D" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M175 123 Q180 127.5 185 123" fill="none" stroke="#9A3412" strokeWidth="1.7" strokeLinecap="round" />
                <circle cx="168" cy="118" r="2.6" fill="#FDA4AF" opacity="0.65" />
                <circle cx="192" cy="118" r="2.6" fill="#FDA4AF" opacity="0.65" />
              </g>
            ) : (
              /* Calm / Tea / Gentle Breeze */
              <g data-testid="luma-expr-calm">
                <path d="M168 106 Q172.5 104.5 176 106" fill="none" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M184 106 Q187.5 104.5 192 106" fill="none" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
                <ellipse cx="172.5" cy="112" rx="2.9" ry="3.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
                <ellipse cx="187.5" cy="112" rx="2.9" ry="3.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
                <circle cx="172.5" cy="112.2" r="2" fill="#1E293B" />
                <circle cx="187.5" cy="112.2" r="2" fill="#1E293B" />
                <circle cx="171.8" cy="111.2" r="0.8" fill="#FFFFFF" />
                <circle cx="186.8" cy="111.2" r="0.8" fill="#FFFFFF" />
                <path d="M180 116 L179 118.5" stroke="#C58B6D" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M176.5 123.5 Q180 125.5 183.5 123.5" fill="none" stroke="#9A5B47" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="168" cy="117.5" r="2.4" fill="#FDA4AF" opacity="0.55" />
                <circle cx="192" cy="117.5" r="2.4" fill="#FDA4AF" opacity="0.55" />
              </g>
            )}

            {/* Cosmetic Lv.2+ or Wardrobe: Cozy Warm Scarf / Shawl */}
            {showScarf && (
              <g data-testid="luma-cosmetic-scarf">
                <path
                  d="M159 138 Q180 148 201 138 Q200 145 180 151 Q160 145 159 138 Z"
                  fill="#F59E0B"
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
                <path
                  d="M188 144 L196 160 L187 161 L183 146 Z"
                  fill="#D97706"
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
              </g>
            )}

            {/* Cosmetic Lv.4+ or Wardrobe: Starlight Hijab Pin / Clip */}
            {showPin && (
              <g data-testid="luma-cosmetic-crown">
                <circle cx="197" cy="103" r="2.6" fill="#FDE68A" className="animate-twinkle" />
                <circle cx="193" cy="98" r="1.4" fill="#38BDF8" className="animate-twinkle" />
                <circle cx="201" cy="108" r="1.3" fill="#FBBF24" className="animate-twinkle" />
              </g>
            )}

            {/* Mode-specific Props */}
            {lumaMode === 'tea' && (
              <g>
                <rect x="197" y="146" width="14" height="12" rx="3" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.3" />
                <path
                  d="M211 149 C216 149 216 155 211 155"
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth="2"
                />
                <path
                  d="M201 142 Q199 137 202 133 M206 142 Q204 136 207 132"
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
                <line x1="215" y1="134" x2="225" y2="134" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
                <rect x="217" y="134" width="15" height="20" rx="4" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.4" />
                <rect x="220.5" y="137.5" width="8" height="13" rx="2" fill="#FEF3C7" />
              </g>
            ) : (
              <g>
                {/* Floating Companion Lantern */}
                <rect x="118" y="140" width="13" height="17" rx="3.5" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.3" />
                <rect x="120.5" y="143" width="8" height="11" rx="2" fill="#FEF3C7" />
                <path d="M121 140 Q124.5 134 128 140" fill="none" stroke="#FDE68A" strokeWidth="1.5" />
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
