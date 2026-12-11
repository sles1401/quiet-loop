import type { QuietLoopState } from '../types/quietloop'
import { createInitialState } from './gameLogic'

const STORAGE_KEY = 'quietloop_state_v1'

export function loadQuietLoopState(): QuietLoopState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<QuietLoopState>
    return {
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      fogLoad: typeof parsed.fogLoad === 'number' ? Math.max(0, parsed.fogLoad) : 0,
      clarityXP: typeof parsed.clarityXP === 'number' ? Math.max(0, parsed.clarityXP) : 0,
      lastMood: parsed.lastMood,
      lastAction: parsed.lastAction ?? 'init',
      pinCode: typeof parsed.pinCode === 'string' ? parsed.pinCode : null,
      pinEnabled: Boolean(parsed.pinEnabled && parsed.pinCode),
    }
  } catch {
    return createInitialState()
  }
}

export function saveQuietLoopState(state: QuietLoopState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export function exportQuietLoopBackup(state: QuietLoopState): void {
  const payload = {
    app: 'QuietLoop',
    exportedAt: new Date().toISOString(),
    clarityXP: state.clarityXP,
    fogLoad: state.fogLoad,
    notes: state.notes,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const dateTag = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `quietloop-backup-${dateTag}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
