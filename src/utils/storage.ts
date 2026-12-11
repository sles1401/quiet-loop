import type { QuietLoopState } from '../types/quietloop'
import { createInitialState, DEFAULT_WARDROBE } from './gameLogic'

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
      dailyQuests:
        parsed.dailyQuests &&
        typeof parsed.dailyQuests.date === 'string' &&
        Array.isArray(parsed.dailyQuests.completedIds)
          ? parsed.dailyQuests
          : createInitialState().dailyQuests,
      fireflyCount:
        typeof (parsed as { fireflyCount?: unknown }).fireflyCount === 'number'
          ? Math.max(0, (parsed as { fireflyCount: number }).fireflyCount)
          : 0,
      wardrobe:
        parsed.wardrobe && typeof parsed.wardrobe === 'object'
          ? { ...DEFAULT_WARDROBE, ...parsed.wardrobe }
          : { ...DEFAULT_WARDROBE },
      timeCapsules: Array.isArray(parsed.timeCapsules) ? parsed.timeCapsules : [],
      counterSwitchLogs: Array.isArray(parsed.counterSwitchLogs)
        ? parsed.counterSwitchLogs
        : [],
      miniGameStats:
        parsed.miniGameStats && typeof parsed.miniGameStats === 'object'
          ? parsed.miniGameStats
          : {},
      miniGameLogs: Array.isArray(parsed.miniGameLogs) ? parsed.miniGameLogs : [],
      giftBundle: Array.isArray(parsed.giftBundle) ? parsed.giftBundle : [],
      customAffirmations: Array.isArray(parsed.customAffirmations)
        ? parsed.customAffirmations.filter((x): x is string => typeof x === 'string')
        : [],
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

export function parseQuietLoopBackup(
  rawJson: string,
  currentState: QuietLoopState
): QuietLoopState | null {
  try {
    const parsed = JSON.parse(rawJson) as {
      app?: string
      notes?: unknown
      clarityXP?: unknown
      fogLoad?: unknown
    }
    if (!parsed || !Array.isArray(parsed.notes)) {
      return null
    }

    const validNotes = parsed.notes.filter(
      (item): item is QuietLoopState['notes'][number] =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof (item as { id?: unknown }).id === 'string' &&
            typeof (item as { content?: unknown }).content === 'string' &&
            typeof (item as { mood?: unknown }).mood === 'string' &&
            typeof (item as { status?: unknown }).status === 'string' &&
            typeof (item as { createdAt?: unknown }).createdAt === 'string'
        )
    )

    const computedFog = validNotes.filter((n) => n.status === 'foggy').length
    const importedXP =
      typeof parsed.clarityXP === 'number' ? Math.max(0, parsed.clarityXP) : currentState.clarityXP

    return {
      ...currentState,
      notes: validNotes,
      fogLoad:
        typeof parsed.fogLoad === 'number' ? Math.max(0, parsed.fogLoad) : computedFog,
      clarityXP: Math.max(currentState.clarityXP, importedXP),
      lastAction: 'init',
    }
  } catch {
    return null
  }
}
