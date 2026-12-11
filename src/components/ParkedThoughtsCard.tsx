import React, { useState } from 'react'
import { ArchiveRestore, ChevronDown, ChevronUp, Clock } from 'lucide-react'
import type { QuietNote } from '../types/quietloop'

interface ParkedThoughtsCardProps {
  parkedNotes: QuietNote[]
  onUnpark: (noteId: string) => void
}

function formatParkedUntil(iso?: string): string {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

export const ParkedThoughtsCard: React.FC<ParkedThoughtsCardProps> = ({
  parkedNotes,
  onUnpark,
}) => {
  const [expanded, setExpanded] = useState(false)

  if (parkedNotes.length === 0) return null

  return (
    <section
      aria-label="Kotak Titip Pikiran"
      data-testid="parked-thoughts-card"
      className="bg-slate-900/70 border border-indigo-400/25 rounded-2xl px-4 py-3"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        data-testid="parked-thoughts-toggle"
        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-indigo-200">
          <Clock className="w-3.5 h-3.5 text-indigo-300" />
          <span>Kotak Titip Pikiran</span>
          <span
            data-testid="parked-thoughts-count"
            className="px-2 py-0.5 rounded-full text-[11px] bg-indigo-500/20 text-indigo-200 tabular-nums"
          >
            {parkedNotes.length} dititipkan
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-col gap-2.5">
          <p className="text-[11px] text-slate-400">
            Pikiran ini sedang dijaga Luma supaya tidak mengganggumu sekarang.
          </p>
          {parkedNotes.map((note) => (
            <div
              key={note.id}
              data-testid={`parked-note-${note.id}`}
              className="rounded-xl bg-slate-950/60 border border-slate-800 p-3 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs text-slate-200 leading-relaxed line-clamp-2">
                  {note.content}
                </p>
                <span className="block text-[10px] text-slate-500 mt-1">
                  Dijaga sampai {formatParkedUntil(note.parkedUntil)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onUnpark(note.id)}
                data-testid={`unpark-note-btn-${note.id}`}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/25 text-indigo-200 text-[11px] font-medium transition-colors cursor-pointer"
              >
                <ArchiveRestore className="w-3 h-3" />
                Ambil Lagi
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
