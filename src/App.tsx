import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Download,
  Layers,
  Lock,
  Moon,
  MoonStar,
  RotateCcw,
  Search,
  Unlock,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { BreathingModal } from './components/BreathingModal'
import { DailyQuestsCard } from './components/DailyQuestsCard'
import { DeLoopModal } from './components/DeLoopModal'
import { MiniGamesModal } from './components/games/MiniGamesModal'
import { FireflyAffirmationCard } from './components/FireflyAffirmationCard'
import { GentleInsights } from './components/GentleInsights'
import { GiftBundleTracker } from './components/GiftBundleTracker'
import { LumaSanctuary } from './components/LumaSanctuary'
import { NoteCard } from './components/NoteCard'
import { ParkedThoughtsCard } from './components/ParkedThoughtsCard'
import { PinLockScreen, PinSetupModal } from './components/PinLockModal'
import { QuickDumpForm } from './components/QuickDumpForm'
import { SleepWindDownModal } from './components/SleepWindDownModal'
import { TimeCapsuleCard } from './components/TimeCapsuleCard'
import { WardrobeModal } from './components/WardrobeModal'
import type {
  FilterTab,
  GiftBundleQuest,
  LumaWardrobe,
  MiniGameId,
  MoodTag,
  QuietLoopState,
  QuietNote,
} from './types/quietloop'
import {
  addCustomAffirmationInState,
  addNoteToState,
  addTimeCapsuleInState,
  calculateLevel,
  completeBreathingInState,
  completeDailyQuestInState,
  completeDeLoopInState,
  completeGiftBundleQuestInState,
  completeMiniGameInState,
  completeSleepWindDownInState,
  DEFAULT_WARDROBE,
  dismissGiftBundleInState,
  getLumaDialogue,
  getLumaMode,
  getWeatherState,
  isNoteParked,
  openTimeCapsuleInState,
  parkNoteInState,
  reflectNoteInState,
  releaseNoteFromState,
  unparkNoteInState,
  updateWardrobeInState,
} from './utils/gameLogic'
import { soundscape } from './utils/soundscape'
import {
  exportQuietLoopBackup,
  loadQuietLoopState,
  parseQuietLoopBackup,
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
  const [searchQuery, setSearchQuery] = useState('')
  const [breathingTargetNoteId, setBreathingTargetNoteId] = useState<string | undefined>(
    undefined
  )
  const [isBreathingOpen, setIsBreathingOpen] = useState(false)
  const [isWardrobeOpen, setIsWardrobeOpen] = useState(false)
  const [isSleepOpen, setIsSleepOpen] = useState(false)
  const [isDeLoopOpen, setIsDeLoopOpen] = useState(false)
  const [isMiniGamesOpen, setIsMiniGamesOpen] = useState(false)
  const [miniGameSeedNote, setMiniGameSeedNote] = useState<QuietNote | undefined>(undefined)
  const [miniGameInitialId, setMiniGameInitialId] = useState<MiniGameId | null>(null)
  const [isPinModalOpen, setIsPinModalOpen] = useState(false)
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const initial = loadQuietLoopState()
    return Boolean(initial.pinEnabled && initial.pinCode)
  })
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [undoSnapshot, setUndoSnapshot] = useState<QuietLoopState | null>(null)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  const undoTimerRef = useRef<number | null>(null)
  const noticeTimerRef = useRef<number | null>(null)
  const importInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [])

  useEffect(() => {
    saveQuietLoopState(state)
  }, [state])

  const wardrobe = state.wardrobe ?? DEFAULT_WARDROBE

  const weather = useMemo(() => {
    if (wardrobe.skyOverride !== 'auto') return wardrobe.skyOverride
    return getWeatherState(state.fogLoad, state.lastMood)
  }, [wardrobe.skyOverride, state.fogLoad, state.lastMood])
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

  useEffect(() => {
    if (soundEnabled) {
      soundscape.updateWeather(weather)
    }
  }, [weather, soundEnabled])

  useEffect(() => {
    return () => {
      soundscape.stop()
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current)
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current)
    }
  }, [])

  const showNotice = (msg: string) => {
    setStatusNotice(msg)
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current)
    noticeTimerRef.current = window.setTimeout(() => setStatusNotice(null), 4000)
  }

  const activeNotes = useMemo(
    () => state.notes.filter((note) => !isNoteParked(note)),
    [state.notes]
  )

  const parkedNotes = useMemo(
    () => state.notes.filter((note) => isNoteParked(note)),
    [state.notes]
  )

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return activeNotes.filter((note) => {
      if (activeFilter === 'foggy' && note.status !== 'foggy') return false
      if (activeFilter === 'clear' && note.status !== 'clear') return false
      if (!q) return true
      return (
        note.content.toLowerCase().includes(q) ||
        Boolean(note.fact?.toLowerCase().includes(q)) ||
        Boolean(note.assumption?.toLowerCase().includes(q))
      )
    })
  }, [activeNotes, activeFilter, searchQuery])

  const counts = useMemo(
    () => ({
      all: activeNotes.length,
      foggy: activeNotes.filter((n) => n.status === 'foggy').length,
      clear: activeNotes.filter((n) => n.status === 'clear').length,
    }),
    [activeNotes]
  )

  const handleToggleSound = () => {
    if (soundEnabled) {
      soundscape.stop()
      setSoundEnabled(false)
    } else {
      soundscape.start(weather)
      setSoundEnabled(true)
    }
  }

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
    soundscape.playChime('soft')
  }

  const handleOpenBreathing = (noteId?: string) => {
    setBreathingTargetNoteId(noteId)
    setIsBreathingOpen(true)
  }

  const handleCompleteBreathing = () => {
    setState((prev) => completeBreathingInState(prev, breathingTargetNoteId))
    soundscape.playChime('soft')
  }

  const handleCompleteDailyQuest = (questId: string) => {
    setState((prev) => completeDailyQuestInState(prev, questId))
    soundscape.playChime('soft')
  }

  const handleParkNote = (noteId: string) => {
    setState((prev) => parkNoteInState(prev, noteId))
    soundscape.playChime('soft')
  }

  const handleUnparkNote = (noteId: string) => {
    setState((prev) => unparkNoteInState(prev, noteId))
  }

  const handleWardrobeChange = (patch: Partial<LumaWardrobe>) => {
    setState((prev) => updateWardrobeInState(prev, patch))
  }

  const handleCreateCapsule = (message: string, days: number) => {
    setState((prev) => addTimeCapsuleInState(prev, message, days))
    soundscape.playChime('soft')
  }

  const handleOpenCapsule = (capsuleId: string) => {
    setState((prev) => openTimeCapsuleInState(prev, capsuleId))
    soundscape.playChime('soft')
  }

  const handleCompleteSleep = (closingThought?: string) => {
    setState((prev) => completeSleepWindDownInState(prev, closingThought))
  }

  const handleOpenMiniGamesFromNote = (note: QuietNote) => {
    setMiniGameSeedNote(note)
    setMiniGameInitialId(note.mood === 'looping' ? 'pangkas_akar' : 'jeda_1_detik')
    setIsMiniGamesOpen(true)
  }

  const handleOpenMiniGamesHub = () => {
    setMiniGameSeedNote(undefined)
    setMiniGameInitialId(null)
    setIsMiniGamesOpen(true)
  }

  const handleCompleteMiniGame = (payload: {
    gameId: MiniGameId
    xpReward: number
    reduceFog?: boolean
    addFirefly?: boolean
    parkedThoughts?: string[]
    linkedNoteId?: string
    unlockedBundle?: GiftBundleQuest[]
  }) => {
    setState((prev) => completeMiniGameInState(prev, payload))
    soundscape.playChime('soft')
  }

  const handleCompleteGiftBundleQuest = (questId: string) => {
    setState((prev) => completeGiftBundleQuestInState(prev, questId))
    soundscape.playChime('soft')
  }

  const handleDismissGiftBundle = () => {
    setState((prev) => dismissGiftBundleInState(prev))
  }

  const handleAddAffirmation = (text: string) => {
    setState((prev) => addCustomAffirmationInState(prev, text))
    soundscape.playChime('soft')
  }

  const handleCompleteDeLoop = (payload: {
    touchLaterItems: string[]
    parkedItems: string[]
  }) => {
    setState((prev) => completeDeLoopInState(prev, payload))
    soundscape.playChime('soft')
  }

  const handleReleaseNote = (noteId: string) => {
    setState((prev) => {
      setUndoSnapshot(prev)
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current)
      undoTimerRef.current = window.setTimeout(() => {
        setUndoSnapshot(null)
      }, 5000)
      return releaseNoteFromState(prev, noteId)
    })
    soundscape.playChime('release')
  }

  const handleUndoRelease = () => {
    if (!undoSnapshot) return
    setState(undoSnapshot)
    setUndoSnapshot(null)
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current)
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    try {
      const text = await file.text()
      const restored = parseQuietLoopBackup(text, state)
      if (!restored) {
        showNotice('File backup tidak valid. Pastikan format JSON dari QuietLoop.')
        return
      }
      setState(restored)
      showNotice(`Berhasil memulihkan ${restored.notes.length} catatan dari backup.`)
    } catch {
      showNotice('Gagal membaca file backup.')
    }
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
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

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsDeLoopOpen(true)}
              data-testid="deloop-open-btn"
              title="Tumpah & Pilah Pikiran"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-200 text-xs font-medium transition-colors cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tumpah &amp; Pilah</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSleepOpen(true)}
              data-testid="sleep-mode-btn"
              title="Mode Pengantar Tidur"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-indigo-200 text-xs font-medium transition-colors cursor-pointer"
            >
              <Moon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Mode Tidur</span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              data-testid="sound-toggle-btn"
              aria-pressed={soundEnabled}
              title={soundEnabled ? 'Matikan suara alam' : 'Nyalakan suara alam lembut'}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-sky-500/15 border-sky-400/35 text-sky-200 hover:bg-sky-500/25'
                  : 'bg-slate-800/80 border-slate-700/70 text-slate-300 hover:bg-slate-700/80'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden md:inline">
                {soundEnabled ? 'Suara Aktif' : 'Suara Alam'}
              </span>
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              data-testid="import-backup-input"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              data-testid="import-backup-btn"
              title="Pulihkan cadangan catatan (JSON)"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/70 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Impor</span>
            </button>

            <button
              type="button"
              onClick={() => exportQuietLoopBackup(state)}
              data-testid="export-backup-btn"
              title="Ekspor cadangan catatan (JSON)"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/70 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Backup</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPinModalOpen(true)}
              data-testid="pin-lock-toggle"
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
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
          {/* Left / Top Panel: Luma Sanctuary & Daily Quests */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-5">
            <LumaSanctuary
              weather={weather}
              lumaMode={lumaMode}
              dialogue={dialogue}
              fogLoad={state.fogLoad}
              clarityXP={state.clarityXP}
              levelInfo={levelInfo}
              wardrobe={wardrobe}
              onOpenWardrobe={() => setIsWardrobeOpen(true)}
              onOpenMiniGames={handleOpenMiniGamesHub}
            />
            <DailyQuestsCard
              progress={state.dailyQuests}
              onCompleteQuest={handleCompleteDailyQuest}
            />
            <FireflyAffirmationCard
              fireflyCount={state.fireflyCount ?? 0}
              fogLoad={state.fogLoad}
              lastMood={state.lastMood}
              customAffirmations={state.customAffirmations ?? []}
              onAddAffirmation={handleAddAffirmation}
            />
          </div>

          {/* Right / Bottom Panel: Quick Dump & Reflection Workspace */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <QuickDumpForm onSubmit={handleAddNote} />

            <ParkedThoughtsCard
              parkedNotes={parkedNotes}
              onUnpark={handleUnparkNote}
            />

            <GiftBundleTracker
              bundle={state.giftBundle ?? []}
              onCompleteQuest={handleCompleteGiftBundleQuest}
              onDismiss={handleDismissGiftBundle}
            />

            <TimeCapsuleCard
              capsules={state.timeCapsules ?? []}
              onCreate={handleCreateCapsule}
              onOpenCapsule={handleOpenCapsule}
            />

            <GentleInsights
              notes={state.notes}
              miniGameLogs={state.miniGameLogs}
            />

            {/* Archive Filter Tabs, Search & Note List */}
            <section aria-label="Daftar Catatan Tenang" className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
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

                {state.notes.length > 0 && (
                  <div className="relative flex-1 min-w-[180px] max-w-xs">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      data-testid="search-notes-input"
                      placeholder="Cari catatan..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 focus:border-amber-400/60 text-xs text-slate-200 placeholder:text-slate-500 outline-none"
                    />
                  </div>
                )}
              </div>

              {filteredNotes.length === 0 ? (
                <div
                  data-testid="empty-notes-state"
                  className="rounded-3xl border border-dashed border-slate-700/70 bg-slate-900/40 p-8 text-center"
                >
                  <p className="text-sm font-medium text-slate-300">
                    {searchQuery.trim()
                      ? 'Tidak ada catatan yang cocok dengan pencarianmu.'
                      : activeFilter === 'foggy'
                      ? 'Belum ada catatan yang masih berkabut.'
                      : activeFilter === 'clear'
                      ? 'Belum ada catatan di arsip jernih.'
                      : 'Ruang catatanmu masih kosong dan tenang.'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {searchQuery.trim()
                      ? 'Coba kata kunci lain atau hapus pencarian.'
                      : activeFilter === 'all'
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
                      onOpenMiniGame={handleOpenMiniGamesFromNote}
                      onPark={handleParkNote}
                      onRelease={handleReleaseNote}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Floating Toasts (Undo Release / Import Status) */}
      {(undoSnapshot || statusNotice) && (
        <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2 max-w-sm">
          {undoSnapshot && (
            <div
              data-testid="undo-release-toast"
              className="flex items-center gap-3 bg-[#1E293B] border border-amber-400/35 rounded-2xl px-4 py-3 shadow-2xl text-xs text-slate-200"
            >
              <span>Catatan dilepaskan menjadi kunang-kunang.</span>
              <button
                type="button"
                onClick={handleUndoRelease}
                data-testid="undo-release-btn"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 font-semibold shrink-0 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Batalkan
              </button>
            </div>
          )}

          {statusNotice && (
            <div
              data-testid="status-notice-toast"
              className="flex items-center justify-between gap-3 bg-[#1E293B] border border-slate-700 rounded-2xl px-4 py-3 shadow-2xl text-xs text-slate-200"
            >
              <span>{statusNotice}</span>
              <button
                type="button"
                onClick={() => setStatusNotice(null)}
                aria-label="Tutup notifikasi"
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <BreathingModal
        isOpen={isBreathingOpen}
        onClose={() => setIsBreathingOpen(false)}
        onComplete={handleCompleteBreathing}
      />

      <WardrobeModal
        isOpen={isWardrobeOpen}
        wardrobe={wardrobe}
        onClose={() => setIsWardrobeOpen(false)}
        onChange={handleWardrobeChange}
      />

      <SleepWindDownModal
        isOpen={isSleepOpen}
        onClose={() => setIsSleepOpen(false)}
        onComplete={handleCompleteSleep}
      />

      <DeLoopModal
        isOpen={isDeLoopOpen}
        onClose={() => setIsDeLoopOpen(false)}
        onComplete={handleCompleteDeLoop}
        onGoToBreathing={() => handleOpenBreathing(undefined)}
        onGoToSleep={() => setIsSleepOpen(true)}
      />

      <MiniGamesModal
        isOpen={isMiniGamesOpen}
        stats={state.miniGameStats ?? {}}
        seedNote={miniGameSeedNote}
        initialGameId={miniGameInitialId}
        onClose={() => setIsMiniGamesOpen(false)}
        onCompleteGame={handleCompleteMiniGame}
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
