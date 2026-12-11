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

export type HijabStyle = 'classic_black' | 'black_gold' | 'black_silver'
export type CardiganTone = 'slate' | 'sage' | 'plum' | 'cream'
export type AccessoryChoice = 'auto' | 'none' | 'scarf' | 'pin' | 'both'
export type SkyOverride = 'auto' | WeatherState

export interface LumaWardrobe {
  hijabStyle: HijabStyle
  cardiganTone: CardiganTone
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
    | 'init'
  pinCode: string | null
  pinEnabled: boolean
  dailyQuests?: DailyQuestProgress
  fireflyCount?: number
  wardrobe?: LumaWardrobe
  timeCapsules?: TimeCapsule[]
}

export interface LevelInfo {
  level: number
  title: string
  currentLevelXP: number
  nextLevelXP: number
  progressPercent: number
}
