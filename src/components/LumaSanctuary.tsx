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
            d="M0 192 Q95 174 185 186 T360 182 L360 225 L0 225 Z"
            fill="url(#hillGrad)"
            stroke="#334155"
            strokeWidth="1.2"
          />
          <ellipse cx="180" cy="193" rx="46" ry="6.5" fill="#020617" opacity="0.55" />

          {/* Comic-Style Full-Body Hijabi Character Group */}
          <g className="animate-float-gentle">
            {/* Ambient Lantern Aura */}
            <circle
              cx={lumaMode === 'lantern' ? 222 : 122}
              cy={lumaMode === 'lantern' ? 132 : 148}
              r={lumaMode === 'lantern' ? 52 : 36}
              fill="url(#lanternGlowGrad)"
              className="animate-lantern-glow"
            />

            {/* Umbrella if sheltering from rain */}
            {lumaMode === 'shelter' && (
              <g>
                {/* Umbrella Handle */}
                <path
                  d="M214 68 L214 134 Q214 141 208 141"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                {/* Umbrella Canopy */}
                <path
                  d="M126 80 Q180 34 234 80 Q212 73 192 80 Q180 73 168 80 Q148 73 126 80 Z"
                  fill="#0284C7"
                  stroke="#0F172A"
                  strokeWidth="1.8"
                />
                <path
                  d="M142 70 Q180 42 218 70"
                  fill="none"
                  stroke="#7DD3FC"
                  strokeWidth="1.4"
                  opacity="0.7"
                />
                <line x1="180" y1="53" x2="180" y2="76" stroke="#0369A1" strokeWidth="1.2" />
              </g>
            )}

            {/* === LEGS & COZY SHOES === */}
            <g data-testid="luma-legs">
              {/* Left Leg & Boot */}
              <rect x="168" y="170" width="7" height="16" rx="3" fill="#0F172A" stroke="#334155" strokeWidth="1" />
              <ellipse cx="170.5" cy="188" rx="7" ry="4" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
              {/* Right Leg & Boot */}
              <rect x="185" y="170" width="7" height="16" rx="3" fill="#0F172A" stroke="#334155" strokeWidth="1" />
              <ellipse cx="189.5" cy="188" rx="7" ry="4" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
            </g>

            {/* === LONG COZY SKIRT === */}
            <path
              d="M159 148 L201 148 L206 175 Q180 180 154 175 Z"
              fill="#1E293B"
              stroke="#0F172A"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M172 152 L170 175 M188 152 L190 175" stroke="#334155" strokeWidth="1" opacity="0.7" />

            {/* === ARMS & HANDS (BOTH SIDES) === */}
            <g data-testid="luma-arms">
              {/* Left Arm & Hand */}
              {lumaMode === 'shelter' ? (
                <g>
                  <path
                    d="M158 126 Q146 138 156 146"
                    fill="none"
                    stroke={cardiganColors.top}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle cx="157" cy="146" r="4" fill="url(#skinTone)" stroke="#0F172A" strokeWidth="1.3" />
                </g>
              ) : (
                <g>
                  <path
                    d="M158 126 Q145 140 148 153"
                    fill="none"
                    stroke={cardiganColors.top}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle cx="148" cy="154" r="4.2" fill="url(#skinTone)" stroke="#0F172A" strokeWidth="1.3" />
                </g>
              )}

              {/* Right Arm & Hand */}
              {lumaMode === 'shelter' ? (
                <g>
                  <path
                    d="M202 126 Q214 134 214 130"
                    fill="none"
                    stroke={cardiganColors.top}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle cx="214" cy="130" r="4.2" fill="url(#skinTone)" stroke="#0F172A" strokeWidth="1.3" />
                </g>
              ) : lumaMode === 'lantern' ? (
                <g>
                  <path
                    d="M202 126 Q216 128 216 122"
                    fill="none"
                    stroke={cardiganColors.top}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle cx="216" cy="122" r="4.2" fill="url(#skinTone)" stroke="#0F172A" strokeWidth="1.3" />
                </g>
              ) : lumaMode === 'tea' ? (
                <g>
                  <path
                    d="M202 126 Q212 138 205 140"
                    fill="none"
                    stroke={cardiganColors.top}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle cx="204" cy="140" r="4.1" fill="url(#skinTone)" stroke="#0F172A" strokeWidth="1.3" />
                </g>
              ) : lumaMode === 'happy' ? (
                /* Cheerful gentle wave */
                <g>
                  <path
                    d="M202 126 Q216 118 218 106"
                    fill="none"
                    stroke={cardiganColors.top}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle cx="218" cy="105" r="4.2" fill="url(#skinTone)" stroke="#0F172A" strokeWidth="1.3" />
                </g>
              ) : (
                <g>
                  <path
                    d="M202 126 Q215 140 212 153"
                    fill="none"
                    stroke={cardiganColors.top}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle cx="212" cy="154" r="4.2" fill="url(#skinTone)" stroke="#0F172A" strokeWidth="1.3" />
                </g>
              )}
            </g>

            {/* === TORSO / COZY CARDIGAN === */}
            <g>
              <path
                d="M156 152 L158 124 C160 116 168 113 180 113 C192 113 200 116 202 124 L204 152 Q180 156 156 152 Z"
                fill="url(#outfitCozy)"
                stroke="#0F172A"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <line x1="180" y1="126" x2="180" y2="153" stroke="#0F172A" strokeWidth="1.4" opacity="0.6" />
              <circle cx="176.5" cy="136" r="1.4" fill="#CBD5E1" />
              <circle cx="176.5" cy="145" r="1.4" fill="#CBD5E1" />
            </g>

            {/* Back Hijab Layer (soft flowing black hijab) */}
            <path
              d="M152 98 C151 72 164 63 180 63 C196 63 209 72 208 98 C210 115 212 128 203 136 C195 141 187 140 180 139 C173 140 165 141 157 136 C148 128 150 115 152 98 Z"
              fill="url(#hijabBlack)"
              stroke={hijabStroke}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Soft Face (warm cozy webtoon proportions) */}
            <path
              d="M162 92 C162 80 170 75 180 75 C190 75 198 80 198 92 C198 105 190 115 180 116 C170 115 162 105 162 92 Z"
              fill="url(#skinTone)"
            />

            {/* Inner Hijab Forehead Framing */}
            <path
              d="M160 95 C161 77 169 70 180 70 C191 70 199 77 200 95 C195 84 189 79 180 79 C171 79 165 84 160 95 Z"
              fill="#0B0F19"
              stroke={hijabStroke}
              strokeWidth="1"
            />

            {/* Hijab Chest Drape with Soft Folds */}
            <path
              d="M159 107 C164 117 171 121 180 121 C189 121 196 117 201 107 C203 122 194 136 180 138 C166 136 157 122 159 107 Z"
              fill="url(#hijabBlack)"
              stroke={hijabStroke}
              strokeWidth="1.2"
            />
            <path
              d="M166 123 Q180 129 194 123 M171 130 Q180 135 189 130"
              fill="none"
              stroke="#334155"
              strokeWidth="1.1"
              strokeLinecap="round"
            />

            {/* === SOFT & CUTE WEBTOON EXPRESSIONS === */}
            {lumaMode === 'lantern' ? (
              <g data-testid="luma-expr-scared">
                <path d="M166 87 Q171 89 175 85.5" fill="none" stroke="#334155" strokeWidth="1.7" strokeLinecap="round" />
                <path d="M194 87 Q189 89 185 85.5" fill="none" stroke="#334155" strokeWidth="1.7" strokeLinecap="round" />
                <ellipse cx="171.5" cy="95" rx="3.4" ry="4" fill="#1E1B18" />
                <ellipse cx="188.5" cy="95" rx="3.4" ry="4" fill="#1E1B18" />
                <circle cx="170.3" cy="93.3" r="1.4" fill="#FFFFFF" />
                <circle cx="187.3" cy="93.3" r="1.4" fill="#FFFFFF" />
                <circle cx="172.7" cy="96.6" r="0.7" fill="#FFFFFF" />
                <circle cx="189.7" cy="96.6" r="0.7" fill="#FFFFFF" />
                <ellipse cx="172.5" cy="98.6" rx="1.2" ry="0.6" fill="#7DD3FC" opacity="0.85" />
                <ellipse cx="187.5" cy="98.6" rx="1.2" ry="0.6" fill="#7DD3FC" opacity="0.85" />
                <ellipse cx="166.5" cy="101.5" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.55" />
                <ellipse cx="193.5" cy="101.5" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.55" />
                <path d="M177.5 107.5 Q180 105.5 182.5 107.5" fill="none" stroke="#9A5B47" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M195 86 Q198 90 196 93 Q194 93 195 86 Z" fill="#7DD3FC" opacity="0.85" />
              </g>
            ) : lumaMode === 'shelter' ? (
              <g data-testid="luma-expr-worried">
                <path d="M167 88 Q171.5 89 175 86.5" fill="none" stroke="#334155" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M193 88 Q188.5 89 185 86.5" fill="none" stroke="#334155" strokeWidth="1.6" strokeLinecap="round" />
                <ellipse cx="171.5" cy="95" rx="3.2" ry="3.8" fill="#1E1B18" />
                <ellipse cx="188.5" cy="95" rx="3.2" ry="3.8" fill="#1E1B18" />
                <circle cx="170.5" cy="93.5" r="1.3" fill="#FFFFFF" />
                <circle cx="187.5" cy="93.5" r="1.3" fill="#FFFFFF" />
                <circle cx="172.6" cy="96.4" r="0.65" fill="#FFFFFF" />
                <circle cx="189.6" cy="96.4" r="0.65" fill="#FFFFFF" />
                <ellipse cx="166.5" cy="101.5" rx="3" ry="1.7" fill="#FDA4AF" opacity="0.5" />
                <ellipse cx="193.5" cy="101.5" rx="3" ry="1.7" fill="#FDA4AF" opacity="0.5" />
                <path d="M177.5 107.5 Q180 106 182.5 107.5" fill="none" stroke="#9A5B47" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            ) : lumaMode === 'happy' ? (
              <g data-testid="luma-expr-happy">
                <path d="M167 87 Q171.5 85 175.5 87" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M184.5 87 Q188.5 85 193 87" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M168 95.5 Q171.8 91.5 175.5 95.5" fill="none" stroke="#1E1B18" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M184.5 95.5 Q188.2 91.5 192 95.5" fill="none" stroke="#1E1B18" strokeWidth="2.2" strokeLinecap="round" />
                <ellipse cx="166" cy="101" rx="3.4" ry="1.9" fill="#FDA4AF" opacity="0.7" />
                <ellipse cx="194" cy="101" rx="3.4" ry="1.9" fill="#FDA4AF" opacity="0.7" />
                <path d="M175.5 106 Q180 110.5 184.5 106" fill="none" stroke="#9A3412" strokeWidth="1.7" strokeLinecap="round" />
              </g>
            ) : (
              <g data-testid="luma-expr-calm">
                <path d="M167 88 Q171.5 86.5 175.5 88" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M184.5 88 Q188.5 86.5 193 88" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
                <ellipse cx="171.5" cy="95" rx="3.1" ry="3.7" fill="#1E1B18" />
                <ellipse cx="188.5" cy="95" rx="3.1" ry="3.7" fill="#1E1B18" />
                <circle cx="170.5" cy="93.5" r="1.25" fill="#FFFFFF" />
                <circle cx="187.5" cy="93.5" r="1.25" fill="#FFFFFF" />
                <circle cx="172.5" cy="96.3" r="0.6" fill="#FFFFFF" />
                <circle cx="189.5" cy="96.3" r="0.6" fill="#FFFFFF" />
                <ellipse cx="166.5" cy="101" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.6" />
                <ellipse cx="193.5" cy="101" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.6" />
                <path d="M176.5 106.5 Q180 109 183.5 106.5" fill="none" stroke="#9A5B47" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            )}

            {/* Cosmetic Lv.2+ or Wardrobe: Cozy Warm Scarf / Shawl */}
            {showScarf && (
              <g data-testid="luma-cosmetic-scarf">
                <path
                  d="M159 121 Q180 130 201 121 Q200 128 180 133 Q160 128 159 121 Z"
                  fill="#F59E0B"
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
                <path
                  d="M188 126 L195 142 L187 143 L183 128 Z"
                  fill="#D97706"
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
              </g>
            )}

            {/* Cosmetic Lv.4+ or Wardrobe: Starlight Hijab Pin / Clip */}
            {showPin && (
              <g data-testid="luma-cosmetic-crown">
                <circle cx="197" cy="86" r="2.6" fill="#FDE68A" className="animate-twinkle" />
                <circle cx="193" cy="81" r="1.4" fill="#38BDF8" className="animate-twinkle" />
                <circle cx="201" cy="91" r="1.3" fill="#FBBF24" className="animate-twinkle" />
              </g>
            )}

            {/* Mode-specific Props */}
            {lumaMode === 'tea' && (
              <g>
                <rect x="200" y="135" width="13" height="11" rx="3" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.3" />
                <path
                  d="M213 138 C217 138 217 143 213 143"
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth="1.8"
                />
                <path
                  d="M204 131 Q202 126 205 122 M209 131 Q207 125 210 121"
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
                <line x1="216" y1="122" x2="226" y2="122" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
                <rect x="218" y="122" width="15" height="20" rx="4" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.4" />
                <rect x="221.5" y="125.5" width="8" height="13" rx="2" fill="#FEF3C7" />
              </g>
            ) : (
              <g>
                {/* Floating Companion Lantern */}
                <rect x="116" y="138" width="13" height="17" rx="3.5" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.3" />
                <rect x="118.5" y="141" width="8" height="11" rx="2" fill="#FEF3C7" />
                <path d="M119 138 Q122.5 132 126 138" fill="none" stroke="#FDE68A" strokeWidth="1.5" />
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
