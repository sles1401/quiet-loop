import { useEffect, useMemo, useState } from 'react'
import { Download, Lock, MoonStar, Unlock } from 'lucide-react'
import { BreathingModal } from './components/BreathingModal'
import { LumaSanctuary } from './components/LumaSanctuary'
import { NoteCard } from './components/NoteCard'
import { PinLockScreen, PinSetupModal } from './components/PinLockModal'
import { QuickDumpForm } from './components/QuickDumpForm'
import type { FilterTab, MoodTag, QuietLoopState } from './types/quietloop'
import {
  addNoteToState,
  calculateLevel,
  completeBreathingInState,
  getLumaDialogue,
  getLumaMode,
  getWeatherState,
  reflectNoteInState,
  releaseNoteFromState,
} from './utils/gameLogic'
import {
  exportQuietLoopBackup,
  loadQuietLoopState,
  saveQuietLoopState,
} from './utils/storage'

const FILTER_TABS: { id: FilterTab; label: string; testId: string }[] = [
  { id: 'all', label: 'Semua Catatan', testId: 'filter-tab-all' },
  { id: 'foggy', label: 'Masih Berkabut', testId: 'filter-tab-foggy' },
  { id: 'clear', label: 'Sudah Jernih', testId: 'filter-tab-clear' },
]

export function App() {
  const [state, setState] = useState<QuietLoopState>(() => loadQuietLoopState())
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all')
  const [breathingTargetNoteId, setBreathingTargetNoteId] = useState<string | undefined>(
    undefined
  )
  const [isBreathingOpen, setIsBreathingOpen] = useState(false)
  const [isPinModalOpen, setIsPinModalOpen] = useState(false)
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const initial = loadQuietLoopState()
    return Boolean(initial.pinEnabled && initial.pinCode)
  })

  useEffect(() => {
    saveQuietLoopState(state)
  }, [state])

  const weather = useMemo(
    () => getWeatherState(state.fogLoad, state.lastMood),
    [state.fogLoad, state.lastMood]
  )
  const lumaMode = useMemo(
    () => getLumaMode(weather, state.lastMood, state.lastAction),
    [weather, state.lastMood, state.lastAction]
  )
  const dialogue = useMemo(
    () => getLumaDialogue(weather, state.lastMood, state.lastAction),
    [weather, state.lastMood, state.lastAction]
  )
  const levelInfo = useMemo(
    () => calculateLevel(state.clarityXP),
    [state.clarityXP]
  )

  const filteredNotes = useMemo(() => {
    if (activeFilter === 'foggy') {
      return state.notes.filter((n) => n.status === 'foggy')
    }
    if (activeFilter === 'clear') {
      return state.notes.filter((n) => n.status === 'clear')
    }
    return state.notes
  }, [state.notes, activeFilter])

  const counts = useMemo(
    () => ({
      all: state.notes.length,
      foggy: state.notes.filter((n) => n.status === 'foggy').length,
      clear: state.notes.filter((n) => n.status === 'clear').length,
    }),
    [state.notes]
  )

  const handleAddNote = (payload: {
    content: string
    mood: MoodTag
    fact?: string
    assumption?: string
  }) => {
    setState((prev) => addNoteToState(prev, payload))
  }

  const handleReflectNote = (noteId: string, fact: string, assumption: string) => {
    setState((prev) => reflectNoteInState(prev, noteId, fact, assumption))
  }

  const handleOpenBreathing = (noteId?: string) => {
    setBreathingTargetNoteId(noteId)
    setIsBreathingOpen(true)
  }

  const handleCompleteBreathing = () => {
    setState((prev) => completeBreathingInState(prev, breathingTargetNoteId))
  }

  const handleReleaseNote = (noteId: string) => {
    setState((prev) => releaseNoteFromState(prev, noteId))
  }

  const handleSavePin = (pin: string) => {
    setState((prev) => ({
      ...prev,
      pinCode: pin,
      pinEnabled: true,
    }))
  }

  const handleDisablePin = () => {
    setState((prev) => ({
      ...prev,
      pinCode: null,
      pinEnabled: false,
    }))
    setIsLocked(false)
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col">
      {/* PIN Lock Screen */}
      {isLocked && state.pinEnabled && state.pinCode && (
        <PinLockScreen
          expectedPin={state.pinCode}
          onUnlock={() => setIsLocked(false)}
        />
      )}

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-[#0F172A]/85 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.18)]">
              <MoonStar className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-100 leading-none">
                QuietLoop
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5 hidden sm:block">
                Ruang tenang untuk mengurai isi kepala
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportQuietLoopBackup(state)}
              data-testid="export-backup-btn"
              title="Ekspor cadangan catatan (JSON)"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/70 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Backup JSON</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPinModalOpen(true)}
              data-testid="pin-lock-toggle"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                state.pinEnabled
                  ? 'bg-amber-400/15 border-amber-400/35 text-amber-200 hover:bg-amber-400/25'
                  : 'bg-slate-800/80 border-slate-700/70 text-slate-300 hover:bg-slate-700/80'
              }`}
            >
              {state.pinEnabled ? (
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Unlock className="w-3.5 h-3.5" />
              )}
              <span>{state.pinEnabled ? 'PIN Aktif' : 'Kunci PIN'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-Column Layout */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Top Panel: Luma Sanctuary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <LumaSanctuary
              weather={weather}
              lumaMode={lumaMode}
              dialogue={dialogue}
              fogLoad={state.fogLoad}
              clarityXP={state.clarityXP}
              levelInfo={levelInfo}
              onOpenBreathing={() => handleOpenBreathing(undefined)}
            />
          </div>

          {/* Right / Bottom Panel: Quick Dump & Reflection Workspace */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <QuickDumpForm onSubmit={handleAddNote} />

            {/* Archive Filter Tabs & Note List */}
            <section aria-label="Daftar Catatan Tenang" className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div
                  role="tablist"
                  aria-label="Filter status catatan"
                  className="inline-flex p-1 rounded-2xl bg-slate-900/90 border border-slate-800 gap-1"
                >
                  {FILTER_TABS.map((tab) => {
                    const isActive = activeFilter === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        data-testid={tab.testId}
                        onClick={() => setActiveFilter(tab.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                          isActive
                            ? 'bg-slate-800 text-amber-300 shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab.label}{' '}
                        <span className="ml-1 text-[11px] opacity-75">
                          ({counts[tab.id]})
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {filteredNotes.length === 0 ? (
                <div
                  data-testid="empty-notes-state"
                  className="rounded-3xl border border-dashed border-slate-700/70 bg-slate-900/40 p-8 text-center"
                >
                  <p className="text-sm font-medium text-slate-300">
                    {activeFilter === 'foggy'
                      ? 'Belum ada catatan yang masih berkabut.'
                      : activeFilter === 'clear'
                      ? 'Belum ada catatan di arsip jernih.'
                      : 'Ruang catatanmu masih kosong dan tenang.'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {activeFilter === 'all'
                      ? 'Kalau ada pikiran yang berputar, tuangkan saja di atas. Luma siap menemani.'
                      : 'Coba lihat tab "Semua Catatan" atau tuangkan pikiran baru.'}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3.5" data-testid="notes-list">
                  {filteredNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onReflect={handleReflectNote}
                      onBreathe={(id) => handleOpenBreathing(id)}
                      onRelease={handleReleaseNote}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Modals */}
      <BreathingModal
        isOpen={isBreathingOpen}
        onClose={() => setIsBreathingOpen(false)}
        onComplete={handleCompleteBreathing}
      />

      <PinSetupModal
        isOpen={isPinModalOpen}
        pinEnabled={state.pinEnabled}
        onClose={() => setIsPinModalOpen(false)}
        onSavePin={handleSavePin}
        onDisablePin={handleDisablePin}
        onLockNow={() => setIsLocked(true)}
      />
    </div>
  )
}

export default App
