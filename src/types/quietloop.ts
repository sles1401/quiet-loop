export type MoodTag = 'heavy' | 'looping' | 'neutral' | 'relieved'

export type WeatherState = 'starry_sky' | 'gentle_breeze' | 'light_rain' | 'thick_fog'

export type LumaMode = 'calm' | 'happy' | 'shelter' | 'lantern' | 'tea'

export type NoteStatus = 'foggy' | 'clear'

export type FilterTab = 'all' | 'foggy' | 'clear'

export interface QuietNote {
  id: string
  content: string
  mood: MoodTag
  status: NoteStatus
  fact?: string
  assumption?: string
  createdAt: string
  updatedAt?: string
  reflectedAt?: string
  breathingCompleted?: boolean
  parkedUntil?: string
}

export interface DailyQuestProgress {
  date: string
  completedIds: string[]
}

export type AuraTone = 'amber' | 'sky' | 'emerald' | 'violet'
export type AccessoryChoice = 'auto' | 'none' | 'fireflies' | 'stars' | 'both'
export type SkyOverride = 'auto' | WeatherState

export interface LumaWardrobe {
  auraTone: AuraTone
  accessory: AccessoryChoice
  skyOverride: SkyOverride
}

export interface TimeCapsule {
  id: string
  message: string
  createdAt: string
  unlockAt: string
  openedAt?: string
}

export type CounterChoiceId = 'pause_urge' | 'name_allow' | 'physical_shift'

export type MiniGameId =
  | 'jeda_1_detik'
  | 'pangkas_akar'
  | 'pemilah_kabut'
  | 'rakit_napas'
  | 'timbangan_kendali'
  | 'teropong_5_tahun'
  | 'alih_bahasa'
  | 'radar_tubuh'
  | 'botol_esok'
  | 'jejak_bukti'
  | 'jalur_lentera'

export type MiniGameCategory = 'all' | 'reaksi' | 'penuh' | 'tegang' | 'low_energy'

export interface MiniGameLog {
  gameId: MiniGameId
  completedAt: string
}

export interface GiftBundleQuest {
  id: string
  label: string
  xp: number
  rewardType: 'xp' | 'firefly' | 'calm_fog'
  completed: boolean
}

export interface CounterSwitchLog {
  id: string
  scenarioTitle: string
  choiceId: CounterChoiceId
  completedAt: string
  linkedNoteId?: string
}

export interface QuietLoopState {
  notes: QuietNote[]
  fogLoad: number
  clarityXP: number
  lastMood?: MoodTag
  lastAction?:
    | 'dump_heavy'
    | 'dump_light'
    | 'reflect'
    | 'breathe'
    | 'release'
    | 'quest'
    | 'grounding'
    | 'park'
    | 'sleep'
    | 'capsule'
    | 'counter_switch'
    | 'minigame'
    | 'deloop'
    | 'init'
  pinCode: string | null
  pinEnabled: boolean
  dailyQuests?: DailyQuestProgress
  fireflyCount?: number
  wardrobe?: LumaWardrobe
  timeCapsules?: TimeCapsule[]
  counterSwitchLogs?: CounterSwitchLog[]
  miniGameStats?: Partial<Record<MiniGameId, number>>
  miniGameLogs?: MiniGameLog[]
  giftBundle?: GiftBundleQuest[]
  customAffirmations?: string[]
}

export interface LevelInfo {
  level: number
  title: string
  currentLevelXP: number
  nextLevelXP: number
  progressPercent: number
}
