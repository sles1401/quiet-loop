import React, { useState } from 'react'
import { Lock, ShieldCheck, Unlock, X } from 'lucide-react'

interface PinLockScreenProps {
  expectedPin: string
  onUnlock: () => void
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  expectedPin,
  onUnlock,
}) => {
  const [input, setInput] = useState('')
  const [error, setError] = useState('')

  const handleDigit = (digit: string) => {
    if (input.length >= 4) return
    const next = input + digit
    setInput(next)
    setError('')
    if (next.length === 4) {
      if (next === expectedPin) {
        onUnlock()
      } else {
        setError('PIN belum cocok. Coba pelan-pelan lagi ya.')
        window.setTimeout(() => setInput(''), 300)
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (/^\d$/.test(e.key)) {
      handleDigit(e.key)
    } else if (e.key === 'Backspace') {
      setInput((prev) => prev.slice(0, -1))
      setError('')
    }
  }

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      data-testid="pin-lock-screen"
      className="fixed inset-0 z-50 bg-[#0F172A]/95 backdrop-blur-lg flex items-center justify-center p-4 outline-none"
    >
      <div className="w-full max-w-xs bg-[#1E293B] border border-slate-700/70 rounded-3xl p-6 text-center shadow-2xl">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300 mb-4">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-slate-100">QuietLoop Terkunci</h2>
        <p className="text-xs text-slate-400 mt-1">
          Masukkan 4 digit PIN untuk membuka ruang catatanmu.
        </p>

        {/* PIN Dots */}
        <div className="flex items-center justify-center gap-3 my-6">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`w-3.5 h-3.5 rounded-full border transition-all ${
                idx < input.length
                  ? 'bg-amber-400 border-amber-300 scale-110'
                  : 'bg-slate-800 border-slate-600'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-xs text-rose-300 mb-3" role="alert">
            {error}
          </p>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-100 font-semibold text-base transition-colors cursor-pointer"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-100 font-semibold text-base transition-colors cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setInput((prev) => prev.slice(0, -1))}
            className="py-3 rounded-xl bg-slate-900/70 hover:bg-slate-800 text-slate-400 text-xs font-medium transition-colors cursor-pointer"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  )
}

interface PinSetupModalProps {
  isOpen: boolean
  pinEnabled: boolean
  onClose: () => void
  onSavePin: (pin: string) => void
  onDisablePin: () => void
  onLockNow: () => void
}

export const PinSetupModal: React.FC<PinSetupModalProps> = ({
  isOpen,
  pinEnabled,
  onClose,
  onSavePin,
  onDisablePin,
  onLockNow,
}) => {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\d{4}$/.test(pin)) {
      setError('PIN harus terdiri dari tepat 4 angka.')
      return
    }
    onSavePin(pin)
    setPin('')
    setError('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Kunci PIN Privasi"
      data-testid="pin-setup-modal"
    >
      <div className="relative w-full max-w-sm bg-[#1E293B] border border-slate-700/70 rounded-3xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pengaturan PIN"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Kunci PIN Privasi
            </h3>
            <p className="text-xs text-slate-400">
              Disimpan lokal di perangkatmu
            </p>
          </div>
        </div>

        {pinEnabled ? (
          <div className="mt-4 flex flex-col gap-3">
            <p className="text-xs text-slate-300 leading-relaxed">
              Kunci PIN 4-digit saat ini <span className="text-emerald-300 font-semibold">aktif</span>.
              Kamu bisa langsung mengunci layar sekarang atau menonaktifkan PIN.
            </p>
            <button
              type="button"
              onClick={() => {
                onLockNow()
                onClose()
              }}
              data-testid="lock-now-btn"
              className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              Kunci Layar Sekarang
            </button>
            <button
              type="button"
              onClick={() => {
                onDisablePin()
                onClose()
              }}
              data-testid="disable-pin-btn"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              Nonaktifkan PIN
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
            <label
              htmlFor="pin-setup-input"
              className="text-xs text-slate-300"
            >
              Buat 4 angka PIN lokal:
            </label>
            <input
              id="pin-setup-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                setError('')
              }}
              data-testid="pin-setup-input"
              placeholder="••••"
              className="w-full text-center tracking-[0.6em] text-lg font-bold rounded-xl bg-slate-900 border border-slate-700 focus:border-amber-400 px-4 py-2.5 text-slate-100 outline-none"
            />
            {error && <p className="text-xs text-rose-300">{error}</p>}
            <button
              type="submit"
              data-testid="save-pin-btn"
              className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              Aktifkan Kunci PIN
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
