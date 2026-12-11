import React, { useState } from 'react'
import { ChevronDown, ChevronUp, Lock, Mail, MailOpen, Send } from 'lucide-react'
import type { TimeCapsule } from '../types/quietloop'

interface TimeCapsuleCardProps {
  capsules: TimeCapsule[]
  onCreate: (message: string, days: number) => void
  onOpenCapsule: (capsuleId: string) => void
}

const DURATION_OPTIONS = [
  { label: '3 Hari', days: 3 },
  { label: '7 Hari', days: 7 },
  { label: '30 Hari', days: 30 },
]

function getDaysRemaining(unlockAt: string): number {
  const diff = new Date(unlockAt).getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)))
}

export const TimeCapsuleCard: React.FC<TimeCapsuleCardProps> = ({
  capsules,
  onCreate,
  onOpenCapsule,
}) => {
  const [expanded, setExpanded] = useState(false)
  const [message, setMessage] = useState('')
  const [days, setDays] = useState(7)

  const readyCount = capsules.filter(
    (c) => !c.openedAt && new Date(c.unlockAt).getTime() <= Date.now()
  ).length

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim()) return
    onCreate(message, days)
    setMessage('')
  }

  return (
    <section
      aria-label="Surat untuk Diri Sendiri"
      data-testid="time-capsule-card"
      className="bg-slate-900/60 border border-slate-800 rounded-2xl px-4 py-3"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        data-testid="time-capsule-toggle"
        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
          <Mail className="w-3.5 h-3.5 text-amber-300" />
          <span>Surat untuk Diri Sendiri (Time Capsule)</span>
          {readyCount > 0 ? (
            <span
              data-testid="capsule-ready-badge"
              className="px-2 py-0.5 rounded-full text-[11px] bg-amber-400/20 text-amber-200 border border-amber-400/40"
            >
              {readyCount} siap dibuka!
            </span>
          ) : capsules.length > 0 ? (
            <span className="text-[11px] text-slate-500">
              ({capsules.length} tersimpan)
            </span>
          ) : null}
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-col gap-3">
          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              data-testid="capsule-message-input"
              rows={2}
              placeholder="Tulis pesan hangat untuk dirimu di masa depan..."
              className="w-full rounded-xl bg-slate-950/70 border border-slate-800 focus:border-amber-400/60 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 outline-none resize-none"
            />
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                {DURATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => setDays(opt.days)}
                    data-testid={`capsule-days-${opt.days}`}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                      days === opt.days
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={!message.trim()}
                data-testid="capsule-submit-btn"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
              >
                <Send className="w-3 h-3" />
                Segel Surat (+10 XP)
              </button>
            </div>
          </form>

          {capsules.length > 0 && (
            <div className="flex flex-col gap-2 mt-1">
              {capsules.map((capsule) => {
                const isUnlocked = new Date(capsule.unlockAt).getTime() <= Date.now()
                const daysLeft = getDaysRemaining(capsule.unlockAt)

                if (capsule.openedAt) {
                  return (
                    <div
                      key={capsule.id}
                      data-testid={`capsule-opened-${capsule.id}`}
                      className="rounded-xl bg-amber-400/10 border border-amber-400/25 p-3"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200 mb-1">
                        <MailOpen className="w-3.5 h-3.5" />
                        Amplop Cahaya Terbuka
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {capsule.message}
                      </p>
                    </div>
                  )
                }

                return (
                  <div
                    key={capsule.id}
                    className="rounded-xl bg-slate-950/60 border border-slate-800 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>
                        {isUnlocked
                          ? 'Amplop cahaya siap dibuka!'
                          : `Terkunci — terbuka dalam ${daysLeft} hari`}
                      </span>
                    </div>
                    {isUnlocked && (
                      <button
                        type="button"
                        onClick={() => onOpenCapsule(capsule.id)}
                        data-testid={`open-capsule-btn-${capsule.id}`}
                        className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-[11px] transition-colors cursor-pointer"
                      >
                        Buka (+5 XP)
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
