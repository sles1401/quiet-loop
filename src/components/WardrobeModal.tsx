import React from 'react'
import { Palette, X } from 'lucide-react'
import type {
  AccessoryChoice,
  CardiganTone,
  HijabStyle,
  LumaWardrobe,
  SkyOverride,
} from '../types/quietloop'

interface WardrobeModalProps {
  isOpen: boolean
  wardrobe: LumaWardrobe
  onClose: () => void
  onChange: (patch: Partial<LumaWardrobe>) => void
}

const HIJAB_OPTIONS: { id: HijabStyle; label: string }[] = [
  { id: 'classic_black', label: 'Hitam Klasik' },
  { id: 'black_gold', label: 'Hitam List Emas' },
  { id: 'black_silver', label: 'Hitam List Perak' },
]

const CARDIGAN_OPTIONS: { id: CardiganTone; label: string; dot: string }[] = [
  { id: 'slate', label: 'Slate Malam', dot: 'bg-slate-500' },
  { id: 'sage', label: 'Sage Tenang', dot: 'bg-emerald-700' },
  { id: 'plum', label: 'Plum Lembut', dot: 'bg-purple-800' },
  { id: 'cream', label: 'Krem Hangat', dot: 'bg-stone-300' },
]

const ACCESSORY_OPTIONS: { id: AccessoryChoice; label: string }[] = [
  { id: 'auto', label: 'Sesuai Level' },
  { id: 'none', label: 'Polos' },
  { id: 'scarf', label: 'Syal Hangat' },
  { id: 'pin', label: 'Pin Bintang' },
  { id: 'both', label: 'Syal + Pin' },
]

const SKY_OPTIONS: { id: SkyOverride; label: string }[] = [
  { id: 'auto', label: 'Otomatis' },
  { id: 'starry_sky', label: 'Langit Berbintang' },
  { id: 'gentle_breeze', label: 'Angin Sepoi' },
  { id: 'light_rain', label: 'Gerimis Ringan' },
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
      aria-label="Lemari Kecil Luma"
      data-testid="wardrobe-modal"
    >
      <div className="relative w-full max-w-md bg-[#1E293B] border border-slate-700/70 rounded-3xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup lemari"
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
              Lemari Kecil Luma
            </h3>
            <p className="text-xs text-slate-400">
              Sesuaikan gaya hijab hitam &amp; suasana langit Suaka
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* Gaya Hijab Hitam */}
          <div>
            <span className="block text-xs font-medium text-slate-300 mb-2">
              Gaya Hijab Hitam
            </span>
            <div className="grid grid-cols-3 gap-2">
              {HIJAB_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ hijabStyle: opt.id })}
                  data-testid={`wardrobe-hijab-${opt.id}`}
                  className={`px-2.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    wardrobe.hijabStyle === opt.id
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Warna Cardigan */}
          <div>
            <span className="block text-xs font-medium text-slate-300 mb-2">
              Warna Cardigan
            </span>
            <div className="grid grid-cols-2 gap-2">
              {CARDIGAN_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ cardiganTone: opt.id })}
                  data-testid={`wardrobe-cardigan-${opt.id}`}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    wardrobe.cardiganTone === opt.id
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

          {/* Aksesori */}
          <div>
            <span className="block text-xs font-medium text-slate-300 mb-2">
              Aksesori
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
              Tema Langit Suaka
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
