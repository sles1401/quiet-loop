import React, { useState } from 'react'
import { Check, Clock, Gamepad2, Scale, Sparkles, Wind } from 'lucide-react'
import type { QuietNote } from '../types/quietloop'
import { MOOD_OPTIONS } from '../utils/gameLogic'

interface NoteCardProps {
  note: QuietNote
  onReflect: (noteId: string, fact: string, assumption: string) => void
  onBreathe: (noteId: string) => void
  onOpenMiniGame: (note: QuietNote) => void
  onPark: (noteId: string) => void
  onRelease: (noteId: string) => void
}

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  onReflect,
  onBreathe,
  onOpenMiniGame,
  onPark,
  onRelease,
}) => {
  const [isEditingReflect, setIsEditingReflect] = useState(false)
  const [fact, setFact] = useState(note.fact ?? '')
  const [assumption, setAssumption] = useState(note.assumption ?? '')
  const [isReleasing, setIsReleasing] = useState(false)

  const moodMeta = MOOD_OPTIONS.find((m) => m.id === note.mood) ?? MOOD_OPTIONS[0]
  const isFoggy = note.status === 'foggy'

  const handleSaveReflect = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fact.trim() && !assumption.trim()) return
    onReflect(note.id, fact, assumption)
    setIsEditingReflect(false)
  }

  const handleReleaseClick = () => {
    setIsReleasing(true)
    window.setTimeout(() => {
      onRelease(note.id)
    }, 520)
  }

  return (
    <article
      data-testid={`note-card-${note.id}`}
      className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 transition-all duration-300 ${
        isReleasing ? 'animate-firefly-fade pointer-events-none' : ''
      } ${
        isFoggy
          ? 'bg-slate-900/75 border-sky-400/25'
          : 'bg-slate-900/55 border-slate-700/50'
      }`}
    >
      {/* Firefly sparks when releasing */}
      {isReleasing && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            className="w-2.5 h-2.5 rounded-full bg-amber-300 shadow-[0_0_12px_#FBBF24] animate-firefly-spark"
            style={{ '--tx': '-24px', '--tx2': '-44px' } as React.CSSProperties}
          />
          <span
            className="w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_10px_#FBBF24] animate-firefly-spark"
            style={{ '--tx': '18px', '--tx2': '36px' } as React.CSSProperties}
          />
          <span
            className="w-2.5 h-2.5 rounded-full bg-sky-300 shadow-[0_0_10px_#38BDF8] animate-firefly-spark"
            style={{ '--tx': '4px', '--tx2': '-10px' } as React.CSSProperties}
          />
        </div>
      )}

      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap mb-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${moodMeta.badgeClass}`}
          >
            {moodMeta.label}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
              isFoggy
                ? 'bg-sky-500/10 text-sky-300 border-sky-400/25'
                : 'bg-emerald-500/10 text-emerald-300 border-emerald-400/25'
            }`}
          >
            {isFoggy ? 'Masih Berkabut' : 'Sudah Jernih'}
          </span>
        </div>
        <time className="text-[11px] text-slate-500">{formatTimestamp(note.createdAt)}</time>
      </div>

      {/* Main Content */}
      <p className="text-sm text-slate-100 leading-relaxed whitespace-pre-wrap">
        {note.content}
      </p>

      {/* Saved Reflection Display */}
      {(note.fact || note.assumption) && !isEditingReflect && (
        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-950/50 border border-slate-800 rounded-xl p-3">
          {note.fact && (
            <div>
              <span className="block text-[11px] font-semibold text-emerald-300 mb-0.5">
                Fakta yang Terjadi
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">{note.fact}</p>
            </div>
          )}
          {note.assumption && (
            <div>
              <span className="block text-[11px] font-semibold text-amber-300 mb-0.5">
                Asumsi / Kekhawatiran
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">{note.assumption}</p>
            </div>
          )}
        </div>
      )}

      {/* Inline Fact vs Assumption Editor */}
      {isEditingReflect && (
        <form
          onSubmit={handleSaveReflect}
          className="mt-3.5 bg-slate-950/60 border border-slate-700/60 rounded-xl p-3.5 flex flex-col gap-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-emerald-300 mb-1">
                Fakta yang Terjadi
              </label>
              <textarea
                value={fact}
                onChange={(e) => setFact(e.target.value)}
                data-testid="card-fact-input"
                rows={2}
                placeholder="Apa fakta objektifnya?"
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-amber-300 mb-1">
                Asumsi / Kekhawatiran
              </label>
              <textarea
                value={assumption}
                onChange={(e) => setAssumption(e.target.value)}
                data-testid="card-assumption-input"
                rows={2}
                placeholder="Apa ketakutan di kepala?"
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-amber-400"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditingReflect(false)}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!fact.trim() && !assumption.trim()}
              data-testid="save-reflect-btn"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              Simpan Refleksi {isFoggy ? '(+15 XP)' : ''}
            </button>
          </div>
        </form>
      )}

      {/* Micro-Quests & Release Actions */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center flex-wrap gap-2">
        {(isFoggy || note.mood === 'heavy' || note.mood === 'looping') && (
          <button
            type="button"
            onClick={() => setIsEditingReflect((prev) => !prev)}
            data-testid="reflect-quest-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-400/25 text-emerald-300 text-xs font-medium transition-colors cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5" />
            {note.fact || note.assumption ? 'Edit Fakta vs. Asumsi' : 'Urai Fakta vs. Asumsi'}
          </button>
        )}

        <button
          type="button"
          onClick={() => onBreathe(note.id)}
          data-testid="breathing-quest-btn"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-400/25 text-sky-300 text-xs font-medium transition-colors cursor-pointer"
        >
          <Wind className="w-3.5 h-3.5" />
          Tarik Napas 30 Detik
        </button>

        {isFoggy && (
          <button
            type="button"
            onClick={() => onOpenMiniGame(note)}
            data-testid="note-open-minigame-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 border border-teal-400/25 text-teal-300 text-xs font-medium transition-colors cursor-pointer"
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            Urai di Ruang Bermain
          </button>
        )}

        {isFoggy && (
          <button
            type="button"
            onClick={() => onPark(note.id)}
            data-testid="park-note-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-400/25 text-indigo-300 text-xs font-medium transition-colors cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            Titip ke Luma
          </button>
        )}

        <button
          type="button"
          onClick={handleReleaseClick}
          data-testid="release-note-btn"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/25 text-amber-300 text-xs font-medium transition-colors ml-auto cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Lepaskan Catatan
        </button>
      </div>
    </article>
  )
}
