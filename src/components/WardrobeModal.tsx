import React from 'react'
import { Palette, X } from 'lucide-react'
import type {
  AccessoryChoice,
  AuraTone,
  LumaWardrobe,
  SkyOverride,
} from '../types/quietloop'

interface WardrobeModalProps {
  isOpen: boolean
  wardrobe: LumaWardrobe
  onClose: () => void
  onChange: (patch: Partial<LumaWardrobe>) => void
}

const AURA_OPTIONS: { id: AuraTone; label: string; dot: string }[] = [
  { id: 'amber', label: 'Amber Hangat', dot: 'bg-amber-400' },
  { id: 'sky', label: 'Biru Malam', dot: 'bg-sky-400' },
  { id: 'emerald', label: 'Zamrud Tenang', dot: 'bg-emerald-400' },
  { id: 'violet', label: 'Senja Ungu', dot: 'bg-violet-400' },
]

const ACCESSORY_OPTIONS: { id: AccessoryChoice; label: string }[] = [
  { id: 'auto', label: 'Sesuai Level' },
  { id: 'none', label: 'Polos' },
  { id: 'fireflies', label: 'Kunang-kunang' },
  { id: 'stars', label: 'Kelip Bintang' },
  { id: 'both', label: 'Keduanya' },
]

const SKY_OPTIONS: { id: SkyOverride; label: string }[] = [
  { id: 'auto', label: 'Otomatis' },
  { id: 'starry_sky', label: 'Langit Berbintang' },
  { id: 'gentle_breeze', label: 'Angin Sepoi' },
  { id: 'light_rain', label: 'Gerimis Ringan' },
  { id: 'thick_fog', label: 'Kabut Tebal' },
]

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  isOpen,
  wardrobe,
  onClose,
  onChange,
}) => {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Kustomisasi Suaka Luma"
      data-testid="wardrobe-modal"
    >
      <div className="relative w-full max-w-md bg-[#1E293B] border border-slate-700/70 rounded-3xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup kustomisasi suaka"
          data-testid="wardrobe-close-btn"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Suasana &amp; Efek Suaka
            </h3>
            <p className="text-xs text-slate-400">
              Ubah nuansa cahaya, efek kunang-kunang, dan cuaca Suaka
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* Nuansa Cahaya Lentera */}
          <div>
            <span className="block text-xs font-medium text-slate-300 mb-2">
              Nuansa Cahaya Suaka
            </span>
            <div className="grid grid-cols-2 gap-2">
              {AURA_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ auraTone: opt.id })}
                  data-testid={`wardrobe-aura-${opt.id}`}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    wardrobe.auraTone === opt.id
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full ${opt.dot}`} />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Efek Kunang-kunang & Bintang */}
          <div>
            <span className="block text-xs font-medium text-slate-300 mb-2">
              Efek Kunang-Kunang &amp; Bintang
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ACCESSORY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ accessory: opt.id })}
                  data-testid={`wardrobe-accessory-${opt.id}`}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    wardrobe.accessory === opt.id
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tema Langit */}
          <div>
            <span className="block text-xs font-medium text-slate-300 mb-2">
              Tema Cuaca Suaka
            </span>
            <div className="grid grid-cols-2 gap-2">
              {SKY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ skyOverride: opt.id })}
                  data-testid={`wardrobe-sky-${opt.id}`}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    wardrobe.skyOverride === opt.id
                      ? 'bg-sky-400/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
