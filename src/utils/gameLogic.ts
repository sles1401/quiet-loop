import type {
  CounterChoiceId,
  CounterSwitchLog,
  GiftBundleQuest,
  LevelInfo,
  LumaMode,
  LumaWardrobe,
  MiniGameId,
  MiniGameLog,
  MoodTag,
  QuietLoopState,
  QuietNote,
  TimeCapsule,
  WeatherState,
} from '../types/quietloop'

export const DEFAULT_WARDROBE: LumaWardrobe = {
  auraTone: 'amber',
  accessory: 'auto',
  skyOverride: 'auto',
}

export const MOOD_OPTIONS: {
  id: MoodTag
  label: string
  description: string
  testId: string
  badgeClass: string
  activeClass: string
}[] = [
  {
    id: 'heavy',
    label: 'Berat / Cemas',
    description: 'Pikiran terasa menekan atau penuh kekhawatiran',
    testId: 'mood-select-heavy',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    activeClass: 'bg-sky-500/25 text-sky-100 border-sky-400 ring-2 ring-sky-400/30',
  },
  {
    id: 'looping',
    label: 'Muter-muter',
    description: 'Terus mengulang skenario yang sama di kepala',
    testId: 'mood-select-looping',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
    activeClass: 'bg-indigo-500/25 text-indigo-100 border-indigo-400 ring-2 ring-indigo-400/30',
  },
  {
    id: 'neutral',
    label: 'Netral',
    description: 'Sekadar mencatat atau mengamati perasaan saat ini',
    testId: 'mood-select-neutral',
    badgeClass: 'bg-slate-500/20 text-slate-300 border-slate-400/30',
    activeClass: 'bg-slate-600/40 text-slate-100 border-slate-300 ring-2 ring-slate-400/30',
  },
  {
    id: 'relieved',
    label: 'Lega',
    description: 'Ada ruang bernapas dan rasa tenang yang hadir',
    testId: 'mood-select-relieved',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    activeClass: 'bg-amber-500/25 text-amber-100 border-amber-400 ring-2 ring-amber-400/30',
  },
]

export const WEATHER_META: Record<
  WeatherState,
  { label: string; subtitle: string; badgeClass: string }
> = {
  starry_sky: {
    label: 'Langit Berbintang',
    subtitle: 'Langit malam bersih, pikiran terasa lapang.',
    badgeClass: 'bg-amber-400/15 text-amber-200 border-amber-400/30',
  },
  gentle_breeze: {
    label: 'Angin Sepoi',
    subtitle: 'Udara malam sejuk dan perlahan menenangkan.',
    badgeClass: 'bg-teal-400/15 text-teal-200 border-teal-400/30',
  },
  light_rain: {
    label: 'Gerimis Ringan',
    subtitle: 'Rintik gerimis turun pelan. Luma berteduh bersamamu.',
    badgeClass: 'bg-sky-400/15 text-sky-200 border-sky-400/30',
  },
  thick_fog: {
    label: 'Kabut Tebal',
    subtitle: 'Kabut sedang pekat, tapi lentera Luma tetap menyala.',
    badgeClass: 'bg-indigo-400/20 text-indigo-200 border-indigo-400/35',
  },
}

const LEVEL_THRESHOLDS = [
  { minXP: 0, title: 'Penjaga Lentera Pemula' },
  { minXP: 25, title: 'Pereda Kabut' },
  { minXP: 60, title: 'Sahabat Hening' },
  { minXP: 110, title: 'Penjaga Senja' },
  { minXP: 180, title: 'Pengurai Bintang' },
  { minXP: 260, title: 'Jiwa Jernih' },
]

export function calculateLevel(clarityXP: number): LevelInfo {
  const safeXP = Math.max(0, clarityXP)
  let levelIndex = 0

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (safeXP >= LEVEL_THRESHOLDS[i].minXP) {
      levelIndex = i
    }
  }

  const currentThreshold = LEVEL_THRESHOLDS[levelIndex]
  const nextThreshold = LEVEL_THRESHOLDS[levelIndex + 1]

  if (!nextThreshold) {
    // Beyond max defined tier: scale every +100 XP
    const extraLevels = Math.floor((safeXP - currentThreshold.minXP) / 100)
    const level = LEVEL_THRESHOLDS.length + extraLevels
    const baseXP = currentThreshold.minXP + extraLevels * 100
    const progressPercent = Math.min(100, Math.round(((safeXP - baseXP) / 100) * 100))
    return {
      level,
      title: currentThreshold.title,
      currentLevelXP: safeXP - baseXP,
      nextLevelXP: 100,
      progressPercent,
    }
  }

  const span = nextThreshold.minXP - currentThreshold.minXP
  const gained = safeXP - currentThreshold.minXP
  return {
    level: levelIndex + 1,
    title: currentThreshold.title,
    currentLevelXP: gained,
    nextLevelXP: span,
    progressPercent: Math.min(100, Math.round((gained / span) * 100)),
  }
}

export function getWeatherState(fogLoad: number, lastMood?: MoodTag): WeatherState {
  if (fogLoad >= 3) return 'thick_fog'
  if (fogLoad >= 1) return 'light_rain'
  if (lastMood === 'neutral') return 'gentle_breeze'
  return 'starry_sky'
}

export function getLumaMode(weather: WeatherState, lastMood?: MoodTag, lastAction?: QuietLoopState['lastAction']): LumaMode {
  if (weather === 'thick_fog') return 'lantern'
  if (weather === 'light_rain') return 'shelter'
  if (lastAction === 'breathe' || lastMood === 'neutral') return 'tea'
  if (lastMood === 'relieved' || lastAction === 'reflect' || lastAction === 'release') return 'happy'
  return 'calm'
}

export interface DailyQuestItem {
  id: string
  title: string
  description: string
  xp: number
}

export const DAILY_QUESTS: DailyQuestItem[] = [
  {
    id: 'hydrate',
    title: 'Minum Segelas Air',
    description: 'Beri jeda 10 detik untuk minum air putih pelan-pelan.',
    xp: 5,
  },
  {
    id: 'breathe_once',
    title: 'Tarik Napas 30 Detik',
    description: 'Ikuti ritme 4-4-4 bersama Luma sekali hari ini.',
    xp: 10,
  },
  {
    id: 'gentle_note',
    title: 'Tuang 1 Isi Kepala',
    description: 'Tulis satu hal yang mengganjal atau kamu syukuri hari ini.',
    xp: 5,
  },
]

export function getTodayDateKey(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const AFFIRMATION_CARDS: string[] = [
  'Kamu tidak harus membereskan seluruh hidupmu malam ini. Cukup bernapas untuk menit ini saja.',
  'Perasaan berat itu valid, bukan tanda kamu lemah. Kamu sedang berjuang dengan caramu sendiri.',
  'Pikiran yang muter-muter bukan berarti semuanya benar-benar terjadi. Tarik napas, kamu aman sekarang.',
  'Istirahat bukan kemalasan. Bahkan lentera pun perlu diisi ulang cahayanya.',
  'Kamu boleh melangkah pelan. Kemajuan kecil yang tenang tetaplah kemajuan.',
  'Tidak apa-apa kalau hari ini hanya cukup untuk bertahan. Besok selalu punya ruang baru.',
  'Kamu berhak mendapat kelembutan yang sama seperti yang sering kamu berikan ke orang lain.',
]

export interface CounterScenario {
  id: string
  title: string
  knownFact: string
  oppositeReaction: string
}

export const COUNTER_SCENARIOS: CounterScenario[] = [
  {
    id: 'check_urge',
    title: 'Dorongan Mengecek Berulang',
    knownFact: 'Pesan sudah terkirim dengan baik dan tidak ada tanda masalah atau kabar buruk.',
    oppositeReaction: 'Dada tetap terasa tegang dan tangan ingin terus mengecek ponsel berkali-kali.',
  },
  {
    id: 'rest_guilt',
    title: 'Rasa Bersalah Saat Istirahat',
    knownFact: 'Tugas utama hari ini sudah dikerjakan sesuai kapasitas dan waktunya memang untuk beristirahat.',
    oppositeReaction: 'Muncul rasa bersalah atau gelisah seolah kamu masih kurang berusaha.',
  },
  {
    id: 'silence_doubt',
    title: 'Asumsi Saat Orang Lain Diam',
    knownFact: 'Orang tersebut hanya sedang sibuk dengan urusannya dan tidak ada bukti ia marah padamu.',
    oppositeReaction: 'Pikiran otomatis menyimpulkan kamu berbuat salah dan membuat perut terasa tidak nyaman.',
  },
]

export const COUNTER_CHOICES: {
  id: CounterChoiceId
  label: string
  actionHint: string
  explanation: string
}[] = [
  {
    id: 'pause_urge',
    label: 'Tunda Dorongan',
    actionHint: 'Beri jeda 10 detik sebelum bertindak atau mengecek apa pun.',
    explanation:
      'Menunda sesaat memutus otomatisme antara rasa cemas dan tindakan. Kamu membuktikan bahwa dorongan itu tidak harus langsung dituruti detik ini.',
  },
  {
    id: 'name_allow',
    label: 'Akui Tanpa Menuruti',
    actionHint: 'Ucapkan dalam hati: "Rasanya memang tegang, tapi itu bukan perintah."',
    explanation:
      'Mengakui reaksi berkebalikan tanpa melawannya justru menurunkan ketegangan batin—emosi dan fakta boleh hadir bersamaan.',
  },
  {
    id: 'physical_shift',
    label: 'Langkah Fisik Kecil',
    actionHint: 'Turunkan bahu, lemaskan rahang, dan hembuskan napas pelan sekali.',
    explanation:
      'Perubahan fisik sekecil apa pun memberi sinyal aman ke sistem saraf bahwa tubuh tidak sedang dalam bahaya nyata.',
  },
]

export function getLumaDialogue(
  weather: WeatherState,
  lastMood?: MoodTag,
  lastAction?: QuietLoopState['lastAction']
): string {
  if (lastAction === 'deloop') {
    return 'Semua yang ada di kepalamu sudah tertuang dan terpilah. Sisanya biar Luma yang jagain di Kotak Titip.'
  }
  if (lastAction === 'minigame') {
    return 'Satu sesi jeda tenang selesai! Kamu baru saja memberi ruang aman bagi pikiranmu sendiri.'
  }
  if (lastAction === 'counter_switch') {
    return 'Jeda kecil tadi sudah cukup berarti. Kamu tidak harus langsung tenang—cukup tidak terbawa arus dorongan sesaat.'
  }
  if (lastAction === 'sleep') {
    return 'Selamat beristirahat. Biar malam ini berjalan pelan, Luma menjaga lenteranya tetap hangat untukmu.'
  }
  if (lastAction === 'capsule') {
    return 'Amplop cahayanya sudah Luma segel rapi. Nanti saat waktunya tiba, aku akan mengantarkannya kembali.'
  }
  if (lastAction === 'park') {
    return 'Sudah aku simpan rapi di Kotak Titip. Malam ini istirahat dulu, biar Luma yang jagain sampai besok.'
  }
  if (lastAction === 'grounding') {
    return 'Kamu sudah kembali hadir di sini dan saat ini. Kakimu menjejak bumi, dan Luma menemani.'
  }
  if (lastAction === 'quest') {
    return 'Satu langkah kecil selesai! Tidak perlu terburu-buru, Luma ikut senang melihatmu merawat diri.'
  }
  if (lastAction === 'breathe') {
    return 'Napasmu terasa lebih teratur sekarang. Tidak apa-apa melangkah pelan-pelan.'
  }
  if (lastAction === 'reflect') {
    return 'Kamu berhasil memisahkan fakta dari kekhawatiran. Kabutnya mulai menipis, lihat deh.'
  }
  if (lastAction === 'release') {
    return 'Catatan itu sudah berubah menjadi kunang-kunang. Terima kasih sudah berbaik hati pada dirimu.'
  }
  if (lastAction === 'dump_heavy') {
    if (weather === 'thick_fog') {
      return 'Kabutnya memang lagi tebal. Aku nyalakan lentera paling hangat supaya kamu tidak sendirian di sini.'
    }
    return 'Pikiranmu lagi penuh ya? Taruh dulu di sini, biar aku bantu pegangin sebentar.'
  }
  if (lastAction === 'dump_light') {
    if (lastMood === 'relieved') {
      return 'Senang mendengarnya! Langit malam ikut terasa lebih lapang malam ini.'
    }
    return 'Terima kasih sudah singgah dan menyapa dirimu sendiri. Teh hangatnya masih mengepul.'
  }

  switch (weather) {
    case 'thick_fog':
      return 'Kabut sedang pekat, tapi kamu tidak harus membereskan semuanya detik ini juga.'
    case 'light_rain':
      return 'Gerimis turun pelan. Kita berteduh sebentar ya, sampai kepalamu terasa lebih ringan.'
    case 'gentle_breeze':
      return 'Angin malam bertiup tenang. Ada pikiran yang ingin kamu titipkan malam ini?'
    case 'starry_sky':
    default:
      return 'Selamat datang di ruang tenangmu. Apa pun yang ada di kepalamu, aman untuk ditaruh di sini.'
  }
}

export function isHeavyMood(mood: MoodTag): boolean {
  return mood === 'heavy' || mood === 'looping'
}

export function createInitialState(): QuietLoopState {
  return {
    notes: [],
    fogLoad: 0,
    clarityXP: 0,
    lastMood: undefined,
    lastAction: 'init',
    pinCode: null,
    pinEnabled: false,
    dailyQuests: {
      date: getTodayDateKey(),
      completedIds: [],
    },
    fireflyCount: 0,
    wardrobe: { ...DEFAULT_WARDROBE },
    timeCapsules: [],
    counterSwitchLogs: [],
    miniGameStats: {},
    miniGameLogs: [],
    giftBundle: [],
    customAffirmations: [],
  }
}

export function completeDailyQuestInState(
  state: QuietLoopState,
  questId: string
): QuietLoopState {
  const quest = DAILY_QUESTS.find((q) => q.id === questId)
  if (!quest) return state

  const today = getTodayDateKey()
  const currentCompleted =
    state.dailyQuests?.date === today ? state.dailyQuests.completedIds : []

  if (currentCompleted.includes(questId)) return state

  return {
    ...state,
    clarityXP: state.clarityXP + quest.xp,
    lastAction: 'quest',
    dailyQuests: {
      date: today,
      completedIds: [...currentCompleted, questId],
    },
  }
}

export function addNoteToState(
  state: QuietLoopState,
  payload: {
    content: string
    mood: MoodTag
    fact?: string
    assumption?: string
  }
): QuietLoopState {
  const trimmedContent = payload.content.trim()
  if (!trimmedContent) return state

  const trimmedFact = payload.fact?.trim() || undefined
  const trimmedAssumption = payload.assumption?.trim() || undefined
  const hasReflection = Boolean(trimmedFact || trimmedAssumption)
  const heavy = isHeavyMood(payload.mood)

  const now = new Date().toISOString()
  const newNote: QuietNote = {
    id: `ql_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    content: trimmedContent,
    mood: payload.mood,
    status: heavy && !hasReflection ? 'foggy' : 'clear',
    fact: trimmedFact,
    assumption: trimmedAssumption,
    createdAt: now,
    reflectedAt: hasReflection ? now : undefined,
  }

  let fogDelta = 0
  let xpDelta = 0
  let lastAction: QuietLoopState['lastAction'] = 'dump_light'

  if (heavy) {
    if (hasReflection) {
      // +5 for dumping heavy thought, +15 for immediate reflection, net fogLoad 0
      xpDelta = 20
      fogDelta = 0
      lastAction = 'reflect'
    } else {
      fogDelta = 1
      xpDelta = 5
      lastAction = 'dump_heavy'
    }
  } else {
    xpDelta = 10
    lastAction = 'dump_light'
  }

  return {
    ...state,
    notes: [newNote, ...state.notes],
    fogLoad: Math.max(0, state.fogLoad + fogDelta),
    clarityXP: state.clarityXP + xpDelta,
    lastMood: payload.mood,
    lastAction,
  }
}

export function reflectNoteInState(
  state: QuietLoopState,
  noteId: string,
  fact: string,
  assumption: string
): QuietLoopState {
  const target = state.notes.find((n) => n.id === noteId)
  if (!target) return state

  const trimmedFact = fact.trim()
  const trimmedAssumption = assumption.trim()
  if (!trimmedFact && !trimmedAssumption) return state

  const wasFoggy = target.status === 'foggy'
  const now = new Date().toISOString()

  return {
    ...state,
    notes: state.notes.map((n) =>
      n.id === noteId
        ? {
            ...n,
            fact: trimmedFact || undefined,
            assumption: trimmedAssumption || undefined,
            status: 'clear',
            updatedAt: now,
            reflectedAt: n.reflectedAt || now,
          }
        : n
    ),
    fogLoad: wasFoggy ? Math.max(0, state.fogLoad - 1) : state.fogLoad,
    clarityXP: wasFoggy ? state.clarityXP + 15 : state.clarityXP,
    lastAction: 'reflect',
  }
}

export function completeBreathingInState(state: QuietLoopState, noteId?: string): QuietLoopState {
  return {
    ...state,
    notes: noteId
      ? state.notes.map((n) =>
          n.id === noteId ? { ...n, breathingCompleted: true, updatedAt: new Date().toISOString() } : n
        )
      : state.notes,
    clarityXP: state.clarityXP + 10,
    lastAction: 'breathe',
  }
}

export function completeGroundingInState(state: QuietLoopState): QuietLoopState {
  return {
    ...state,
    clarityXP: state.clarityXP + 15,
    lastAction: 'grounding',
  }
}

export function releaseNoteFromState(state: QuietLoopState, noteId: string): QuietLoopState {
  const target = state.notes.find((n) => n.id === noteId)
  if (!target) return state

  const wasFoggy = target.status === 'foggy' && !isNoteParked(target)
  return {
    ...state,
    notes: state.notes.filter((n) => n.id !== noteId),
    fogLoad: wasFoggy ? Math.max(0, state.fogLoad - 1) : state.fogLoad,
    clarityXP: state.clarityXP + 10,
    fireflyCount: (state.fireflyCount ?? 0) + 1,
    lastAction: 'release',
  }
}

export function isNoteParked(note: QuietNote): boolean {
  if (!note.parkedUntil) return false
  return new Date(note.parkedUntil).getTime() > Date.now()
}

export function parkNoteInState(
  state: QuietLoopState,
  noteId: string,
  hours = 10
): QuietLoopState {
  const target = state.notes.find((n) => n.id === noteId)
  if (!target || isNoteParked(target)) return state

  const parkedUntil = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString()
  const wasActiveFoggy = target.status === 'foggy'

  return {
    ...state,
    notes: state.notes.map((n) =>
      n.id === noteId ? { ...n, parkedUntil, updatedAt: new Date().toISOString() } : n
    ),
    fogLoad: wasActiveFoggy ? Math.max(0, state.fogLoad - 1) : state.fogLoad,
    clarityXP: state.clarityXP + 5,
    lastAction: 'park',
  }
}

export function unparkNoteInState(state: QuietLoopState, noteId: string): QuietLoopState {
  const target = state.notes.find((n) => n.id === noteId)
  if (!target || !target.parkedUntil) return state

  const isFoggy = target.status === 'foggy'
  return {
    ...state,
    notes: state.notes.map((n) =>
      n.id === noteId ? { ...n, parkedUntil: undefined, updatedAt: new Date().toISOString() } : n
    ),
    fogLoad: isFoggy ? state.fogLoad + 1 : state.fogLoad,
    lastAction: 'init',
  }
}

export function updateWardrobeInState(
  state: QuietLoopState,
  patch: Partial<LumaWardrobe>
): QuietLoopState {
  return {
    ...state,
    wardrobe: {
      ...(state.wardrobe ?? DEFAULT_WARDROBE),
      ...patch,
    },
  }
}

export function addTimeCapsuleInState(
  state: QuietLoopState,
  message: string,
  days: number,
  customUnlockAt?: string
): QuietLoopState {
  const trimmed = message.trim()
  if (!trimmed) return state

  const now = new Date()
  const unlockDate = customUnlockAt
    ? customUnlockAt
    : new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString()

  const capsule: TimeCapsule = {
    id: `tc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    message: trimmed,
    createdAt: now.toISOString(),
    unlockAt: unlockDate,
  }

  return {
    ...state,
    timeCapsules: [capsule, ...(state.timeCapsules ?? [])],
    clarityXP: state.clarityXP + 10,
    lastAction: 'capsule',
  }
}

export function openTimeCapsuleInState(
  state: QuietLoopState,
  capsuleId: string
): QuietLoopState {
  const capsules = state.timeCapsules ?? []
  const target = capsules.find((c) => c.id === capsuleId)
  if (!target || target.openedAt) return state

  return {
    ...state,
    timeCapsules: capsules.map((c) =>
      c.id === capsuleId ? { ...c, openedAt: new Date().toISOString() } : c
    ),
    clarityXP: state.clarityXP + 5,
    lastAction: 'capsule',
  }
}

export function completeSleepWindDownInState(
  state: QuietLoopState,
  closingThought?: string
): QuietLoopState {
  let nextState = state
  if (closingThought && closingThought.trim()) {
    nextState = addNoteToState(nextState, {
      content: closingThought.trim(),
      mood: 'relieved',
    })
  } else {
    nextState = {
      ...nextState,
      clarityXP: nextState.clarityXP + 10,
    }
  }
  return {
    ...nextState,
    lastAction: 'sleep',
  }
}

export function completeCounterSwitchInState(
  state: QuietLoopState,
  payload: {
    scenarioTitle: string
    choiceId: CounterChoiceId
    linkedNoteId?: string
  }
): QuietLoopState {
  const linkedNote = payload.linkedNoteId
    ? state.notes.find((n) => n.id === payload.linkedNoteId)
    : undefined

  const shouldReduceFog = Boolean(
    linkedNote && linkedNote.status === 'foggy' && !isNoteParked(linkedNote)
  )

  const logEntry: CounterSwitchLog = {
    id: `cs_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    scenarioTitle: payload.scenarioTitle.trim() || 'Jeda 1 Detik',
    choiceId: payload.choiceId,
    completedAt: new Date().toISOString(),
    linkedNoteId: payload.linkedNoteId,
  }

  return {
    ...state,
    notes: shouldReduceFog
      ? state.notes.map((n) =>
          n.id === payload.linkedNoteId
            ? { ...n, status: 'clear', updatedAt: new Date().toISOString() }
            : n
        )
      : state.notes,
    fogLoad: shouldReduceFog ? Math.max(0, state.fogLoad - 1) : state.fogLoad,
    clarityXP: state.clarityXP + 10,
    counterSwitchLogs: [logEntry, ...(state.counterSwitchLogs ?? [])].slice(0, 30),
    lastAction: 'counter_switch',
  }
}

export function completeMiniGameInState(
  state: QuietLoopState,
  payload: {
    gameId: MiniGameId
    xpReward: number
    reduceFog?: boolean
    addFirefly?: boolean
    parkedThoughts?: string[]
    linkedNoteId?: string
    unlockedBundle?: GiftBundleQuest[]
  }
): QuietLoopState {
  const prevStats = state.miniGameStats ?? {}
  const nextCount = (prevStats[payload.gameId] ?? 0) + 1
  const now = new Date()
  const parkedUntil = new Date(now.getTime() + 10 * 60 * 60 * 1000).toISOString()

  const newParkedNotes: QuietNote[] = (payload.parkedThoughts ?? [])
    .map((t) => t.trim())
    .filter(Boolean)
    .map((content, idx) => ({
      id: `ql_botol_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      content,
      mood: 'looping' as const,
      status: 'foggy' as const,
      createdAt: now.toISOString(),
      parkedUntil,
    }))

  const linkedNote = payload.linkedNoteId
    ? state.notes.find((n) => n.id === payload.linkedNoteId)
    : undefined
  const linkedIsFoggy = Boolean(
    linkedNote && linkedNote.status === 'foggy' && !isNoteParked(linkedNote)
  )

  const shouldReduceFog = Boolean(
    payload.reduceFog && (linkedIsFoggy || (!payload.linkedNoteId && state.fogLoad > 0))
  )

  const updatedNotes =
    shouldReduceFog && linkedNote
      ? state.notes.map((n) =>
          n.id === linkedNote.id
            ? { ...n, status: 'clear' as const, updatedAt: now.toISOString() }
            : n
        )
      : state.notes

  const newLog: MiniGameLog = {
    gameId: payload.gameId,
    completedAt: now.toISOString(),
  }

  return {
    ...state,
    notes: newParkedNotes.length > 0 ? [...newParkedNotes, ...updatedNotes] : updatedNotes,
    fogLoad: shouldReduceFog ? Math.max(0, state.fogLoad - 1) : state.fogLoad,
    clarityXP: state.clarityXP + Math.max(0, payload.xpReward),
    fireflyCount: (state.fireflyCount ?? 0) + (payload.addFirefly ? 1 : 0),
    miniGameStats: {
      ...prevStats,
      [payload.gameId]: nextCount,
    },
    miniGameLogs: [newLog, ...(state.miniGameLogs ?? [])].slice(0, 50),
    giftBundle:
      payload.unlockedBundle && payload.unlockedBundle.length > 0
        ? payload.unlockedBundle
        : state.giftBundle,
    lastAction: 'minigame',
  }
}

export function completeGiftBundleQuestInState(
  state: QuietLoopState,
  questId: string
): QuietLoopState {
  const bundle = state.giftBundle ?? []
  const target = bundle.find((q) => q.id === questId)
  if (!target || target.completed) return state

  const reduceFog = target.rewardType === 'calm_fog' && state.fogLoad > 0
  const addFirefly = target.rewardType === 'firefly'

  return {
    ...state,
    clarityXP: state.clarityXP + target.xp,
    fogLoad: reduceFog ? Math.max(0, state.fogLoad - 1) : state.fogLoad,
    fireflyCount: (state.fireflyCount ?? 0) + (addFirefly ? 1 : 0),
    giftBundle: bundle.map((q) =>
      q.id === questId ? { ...q, completed: true } : q
    ),
    lastAction: 'quest',
  }
}

export function dismissGiftBundleInState(state: QuietLoopState): QuietLoopState {
  return {
    ...state,
    giftBundle: [],
  }
}

export function addCustomAffirmationInState(
  state: QuietLoopState,
  text: string
): QuietLoopState {
  const trimmed = text.trim()
  if (!trimmed) return state
  const existing = state.customAffirmations ?? []
  if (existing.includes(trimmed)) return state
  return {
    ...state,
    customAffirmations: [trimmed, ...existing],
  }
}

export function getDynamicAffirmations(
  fogLoad: number,
  fireflyCount: number,
  lastMood?: MoodTag
): string[] {
  const lines: string[] = []
  if (fogLoad >= 2) {
    lines.push(
      'Kabutnya memang sedang pekat, tapi kamu tidak harus menembusnya sendirian—satu langkah kecil sudah cukup.'
    )
  } else if (fogLoad === 0) {
    lines.push(
      'Langit Suaka sedang jernih. Nikmati ruang bernapas yang kamu ciptakan sendiri malam ini.'
    )
  }
  if (fireflyCount > 0) {
    lines.push(
      `Sudah ada ${fireflyCount} kunang-kunang di toplesmu—tiap satunya adalah bukti kamu pernah memilih berbaik hati pada diri sendiri.`
    )
  }
  if (lastMood === 'heavy' || lastMood === 'looping') {
    lines.push(
      'Fakta dan reaksi tubuh boleh berbeda arah untuk sementara. Tidak perlu memaksa diri langsung tenang.'
    )
  }
  return lines
}

export function completeDeLoopInState(
  state: QuietLoopState,
  payload: {
    touchLaterItems: string[]
    parkedItems: string[]
  }
): QuietLoopState {
  const now = new Date()
  const parkedUntil = new Date(now.getTime() + 10 * 60 * 60 * 1000).toISOString()

  const touchNotes: QuietNote[] = payload.touchLaterItems
    .map((t) => t.trim())
    .filter(Boolean)
    .map((content, idx) => ({
      id: `ql_dl_touch_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      content,
      mood: 'neutral' as const,
      status: 'clear' as const,
      createdAt: now.toISOString(),
    }))

  const parkedNotes: QuietNote[] = payload.parkedItems
    .map((t) => t.trim())
    .filter(Boolean)
    .map((content, idx) => ({
      id: `ql_dl_park_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      content,
      mood: 'looping' as const,
      status: 'foggy' as const,
      createdAt: now.toISOString(),
      parkedUntil,
    }))

  if (touchNotes.length === 0 && parkedNotes.length === 0) return state

  const shouldReduceFog = parkedNotes.length > 0 && state.fogLoad > 0

  return {
    ...state,
    notes: [...parkedNotes, ...touchNotes, ...state.notes],
    fogLoad: shouldReduceFog ? Math.max(0, state.fogLoad - 1) : state.fogLoad,
    clarityXP: state.clarityXP + 10,
    lastAction: 'deloop',
  }
}
