import '@testing-library/jest-dom/vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import {
  addNoteToState,
  addTimeCapsuleInState,
  calculateLevel,
  completeBreathingInState,
  completeCounterSwitchInState,
  createInitialState,
  getWeatherState,
  openTimeCapsuleInState,
  reflectNoteInState,
  releaseNoteFromState,
} from '../utils/gameLogic'
import { parseQuietLoopBackup } from '../utils/storage'

describe('QuietLoop Game Mechanics', () => {
  it('increases fogLoad +1 and clarityXP +5 for heavy/looping notes and updates weather', () => {
    let state = createInitialState()
    expect(getWeatherState(state.fogLoad)).toBe('starry_sky')

    state = addNoteToState(state, { content: 'Takut gagal besok', mood: 'heavy' })
    expect(state.fogLoad).toBe(1)
    expect(state.clarityXP).toBe(5)
    expect(getWeatherState(state.fogLoad)).toBe('light_rain')

    state = addNoteToState(state, { content: 'Muter terus di kepala', mood: 'looping' })
    state = addNoteToState(state, { content: 'Masih kepikiran', mood: 'heavy' })
    expect(state.fogLoad).toBe(3)
    expect(state.clarityXP).toBe(15)
    expect(getWeatherState(state.fogLoad)).toBe('thick_fog')
  })

  it('increases clarityXP +10 for neutral/relieved notes without adding fogLoad', () => {
    let state = createInitialState()
    state = addNoteToState(state, { content: 'Hari ini lumayan tenang', mood: 'neutral' })
    expect(state.fogLoad).toBe(0)
    expect(state.clarityXP).toBe(10)
    expect(getWeatherState(state.fogLoad, state.lastMood)).toBe('gentle_breeze')

    state = addNoteToState(state, { content: 'Akhirnya lega', mood: 'relieved' })
    expect(state.fogLoad).toBe(0)
    expect(state.clarityXP).toBe(20)
    expect(getWeatherState(state.fogLoad, state.lastMood)).toBe('starry_sky')
  })

  it('reduces fogLoad -1 (never below 0) and adds +15 clarityXP when reflecting Fact vs Assumption', () => {
    let state = createInitialState()
    state = addNoteToState(state, { content: 'Khawatir presentasi', mood: 'heavy' })
    const noteId = state.notes[0].id

    state = reflectNoteInState(state, noteId, 'Slide sudah siap 90%', 'Belum tentu semua orang mengkritik')
    expect(state.fogLoad).toBe(0)
    expect(state.clarityXP).toBe(20) // 5 + 15
    expect(state.notes[0].status).toBe('clear')
  })

  it('awards +10 clarityXP on breathing quest and +10 on release (and -1 fogLoad if foggy)', () => {
    let state = createInitialState()
    state = addNoteToState(state, { content: 'Cemas', mood: 'heavy' })
    const noteId = state.notes[0].id

    state = completeBreathingInState(state, noteId)
    expect(state.clarityXP).toBe(15) // 5 + 10

    state = releaseNoteFromState(state, noteId)
    expect(state.fogLoad).toBe(0)
    expect(state.clarityXP).toBe(25) // 15 + 10
    expect(state.notes).toHaveLength(0)
    expect(calculateLevel(state.clarityXP).level).toBe(2)
  })
})

describe('QuietLoop UI Integration', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  it('renders Sanctuary, Quick Dump, handles heavy note dump, reflection, and release', () => {
    render(<App />)

    expect(screen.getByTestId('luma-status-badge')).toHaveTextContent('Langit Berbintang')
    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('0')
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('0')

    // Submit a heavy note
    fireEvent.click(screen.getByTestId('mood-select-heavy'))
    fireEvent.change(screen.getByTestId('note-input'), {
      target: { value: 'Kepalaku penuh dengan tugas besok' },
    })
    fireEvent.click(screen.getByTestId('submit-note-btn'))

    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('1')
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('5')
    expect(screen.getByTestId('luma-status-badge')).toHaveTextContent('Gerimis Ringan')
    expect(screen.getByTestId('luma-expr-worried')).toBeInTheDocument()

    // Open reflection on note card
    fireEvent.click(screen.getByTestId('reflect-quest-btn'))
    fireEvent.change(screen.getByTestId('card-fact-input'), {
      target: { value: 'Tugas utama tinggal 1 bagian kecil' },
    })
    fireEvent.click(screen.getByTestId('save-reflect-btn'))

    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('0')
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('20')
    expect(screen.getByTestId('luma-status-badge')).toHaveTextContent('Langit Berbintang')
    expect(screen.getByTestId('luma-expr-happy')).toBeInTheDocument()

    // Release note with firefly animation delay
    fireEvent.click(screen.getByTestId('release-note-btn'))
    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('30')
    expect(screen.getByTestId('empty-notes-state')).toBeInTheDocument()

    vi.useRealTimers()
  })

  it('allows enabling PIN lock via pin-lock-toggle', () => {
    render(<App />)

    fireEvent.click(screen.getByTestId('pin-lock-toggle'))
    expect(screen.getByTestId('pin-setup-modal')).toBeInTheDocument()

    fireEvent.change(screen.getByTestId('pin-setup-input'), { target: { value: '1234' } })
    fireEvent.click(screen.getByTestId('save-pin-btn'))

    expect(screen.getByTestId('pin-lock-toggle')).toHaveTextContent('PIN Aktif')
  })

  it('supports Ctrl+Enter submit, search filter, gentle insights, and undo release', () => {
    vi.useFakeTimers()
    render(<App />)

    // Submit using Ctrl+Enter
    const input = screen.getByTestId('note-input')
    fireEvent.change(input, { target: { value: 'Pikiran tentang deadline proyek' } })
    fireEvent.keyDown(input, { key: 'Enter', ctrlKey: true })

    expect(screen.getByTestId('gentle-insights')).toBeInTheDocument()
    expect(screen.getByTestId('notes-list')).toHaveTextContent('deadline proyek')

    // Search filter
    fireEvent.change(screen.getByTestId('search-notes-input'), {
      target: { value: 'tidak-ada' },
    })
    expect(screen.getByTestId('empty-notes-state')).toBeInTheDocument()

    fireEvent.change(screen.getByTestId('search-notes-input'), {
      target: { value: 'deadline' },
    })
    expect(screen.getByTestId('notes-list')).toBeInTheDocument()

    // Release and Undo
    fireEvent.click(screen.getByTestId('release-note-btn'))
    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(screen.getByTestId('undo-release-toast')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('undo-release-btn'))

    expect(screen.getByTestId('notes-list')).toHaveTextContent('deadline proyek')
    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('1')
    vi.useRealTimers()
  })

  it('parses valid JSON backup and rejects invalid JSON', () => {
    const base = createInitialState()
    expect(parseQuietLoopBackup('invalid-json', base)).toBeNull()

    const validJson = JSON.stringify({
      app: 'QuietLoop',
      clarityXP: 45,
      fogLoad: 1,
      notes: [
        {
          id: 'n1',
          content: 'Catatan pulihan',
          mood: 'heavy',
          status: 'foggy',
          createdAt: new Date().toISOString(),
        },
      ],
    })
    const restored = parseQuietLoopBackup(validJson, base)
    expect(restored).not.toBeNull()
    expect(restored?.notes).toHaveLength(1)
    expect(restored?.clarityXP).toBe(45)
  })

  it('completes daily quests and awards Clarity XP once per day', () => {
    render(<App />)

    expect(screen.getByTestId('daily-quests-count')).toHaveTextContent('0/3 selesai')
    fireEvent.click(screen.getByTestId('daily-quest-hydrate'))

    expect(screen.getByTestId('daily-quests-count')).toHaveTextContent('1/3 selesai')
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('5')

    // Clicking again does not double-award XP
    fireEvent.click(screen.getByTestId('daily-quest-hydrate'))
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('5')
  })

  it('supports Worry Parking (Titip ke Luma), Firefly Jar count, and Affirmation Card cycling', () => {
    vi.useFakeTimers()
    render(<App />)

    // Affirmation card cycling
    const initialAffirmation = screen.getByTestId('affirmation-text').textContent
    fireEvent.click(screen.getByTestId('next-affirmation-btn'))
    expect(screen.getByTestId('affirmation-text').textContent).not.toBe(initialAffirmation)

    // Add a heavy note and park it
    fireEvent.change(screen.getByTestId('note-input'), {
      target: { value: 'Pikiran untuk besok pagi' },
    })
    fireEvent.click(screen.getByTestId('submit-note-btn'))
    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('1')

    fireEvent.click(screen.getByTestId('park-note-btn'))
    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('0')
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('10') // 5 + 5
    expect(screen.getByTestId('parked-thoughts-card')).toBeInTheDocument()

    // Expand parked thoughts and unpark it
    fireEvent.click(screen.getByTestId('parked-thoughts-toggle'))
    const unparkBtn = screen.getByRole('button', { name: /Ambil Lagi/i })
    fireEvent.click(unparkBtn)
    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('1')

    // Release note and check firefly jar increments
    fireEvent.click(screen.getByTestId('release-note-btn'))
    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(screen.getByTestId('firefly-count-value')).toHaveTextContent('1')
    vi.useRealTimers()
  })

  it('supports Cozy Wardrobe, Sleep Wind-Down, Voice fallback notice, and Time Capsule', () => {
    render(<App />)

    // Voice fallback notice when SpeechRecognition is unavailable in jsdom
    fireEvent.click(screen.getByTestId('voice-input-btn'))
    expect(screen.getByTestId('voice-notice')).toBeInTheDocument()

    // Wardrobe customization & sky override
    fireEvent.click(screen.getByTestId('wardrobe-btn'))
    expect(screen.getByTestId('wardrobe-modal')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('wardrobe-aura-sky'))
    fireEvent.click(screen.getByTestId('wardrobe-accessory-fireflies'))
    fireEvent.click(screen.getByTestId('wardrobe-sky-light_rain'))
    fireEvent.click(screen.getByTestId('wardrobe-close-btn'))
    expect(screen.getByTestId('luma-status-badge')).toHaveTextContent('Gerimis Ringan')
    expect(screen.getByTestId('luma-cosmetic-fireflies')).toBeInTheDocument()

    // Time Capsule creation
    fireEvent.click(screen.getByTestId('time-capsule-toggle'))
    fireEvent.change(screen.getByTestId('capsule-message-input'), {
      target: { value: 'Semoga minggu depan kamu lebih tenang.' },
    })
    fireEvent.click(screen.getByTestId('capsule-submit-btn'))
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('10')

    // Sleep Wind-Down completion
    fireEvent.click(screen.getByTestId('sleep-mode-btn'))
    expect(screen.getByTestId('sleep-winddown-modal')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('sleep-finish-btn'))
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('20')
  })

  it('unlocks and opens Time Capsule when unlockAt has passed', () => {
    let state = createInitialState()
    const pastIso = new Date(Date.now() - 1000).toISOString()
    state = addTimeCapsuleInState(state, 'Pesan masa lalu', 3, pastIso)
    expect(state.clarityXP).toBe(10)

    const id = state.timeCapsules![0].id
    state = openTimeCapsuleInState(state, id)
    expect(state.clarityXP).toBe(15)
    expect(state.timeCapsules![0].openedAt).toBeDefined()
  })

  it('completeCounterSwitchInState clamps fogLoad at 0 and logs session', () => {
    let state = createInitialState()
    state = completeCounterSwitchInState(state, {
      scenarioTitle: 'Dorongan Mengecek Berulang',
      choiceId: 'name_allow',
    })
    expect(state.fogLoad).toBe(0)
    expect(state.clarityXP).toBe(10)
    expect(state.counterSwitchLogs).toHaveLength(1)
  })

  it('opens Ruang Bermain Tenang hub, filters by category, and completes mini-games', () => {
    render(<App />)

    // Add a foggy note first to verify fogLoad reduction
    fireEvent.change(screen.getByTestId('note-input'), {
      target: { value: 'Pikiran berputar malam ini' },
    })
    fireEvent.click(screen.getByTestId('submit-note-btn'))
    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('1')
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('5')

    // Open Ruang Bermain Tenang
    fireEvent.click(screen.getByTestId('open-minigames-btn'))
    expect(screen.getByTestId('minigames-modal')).toBeInTheDocument()

    // Filter by category
    fireEvent.click(screen.getByTestId('minigame-filter-tegang'))
    expect(screen.getByTestId('minigame-card-rakit_napas')).toBeInTheDocument()
    expect(screen.queryByTestId('minigame-card-pangkas_akar')).not.toBeInTheDocument()

    // Play Rakit Napas & Kunang-Kunang (+10 XP & +1 Firefly)
    fireEvent.click(screen.getByTestId('minigame-card-rakit_napas'))
    for (let i = 0; i < 4; i++) {
      fireEvent.click(screen.getByTestId(`rakit-btn-${i}`))
    }
    fireEvent.click(screen.getByTestId('minigame-complete-btn'))
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('15')
    expect(screen.getByTestId('firefly-count-value')).toHaveTextContent('1')

    // Play Pemilah Kabut (+15 XP & -1 fogLoad)
    fireEvent.click(screen.getByTestId('minigame-filter-reaksi'))
    fireEvent.click(screen.getByTestId('minigame-card-pemilah_kabut'))
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByTestId('pemilah-btn-fact'))
    }
    fireEvent.click(screen.getByTestId('minigame-complete-btn'))
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('30')
    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('0')

    // Play Botol Titip Esok (+10 XP & sends to ParkedThoughtsCard)
    fireEvent.click(screen.getByTestId('minigame-filter-penuh'))
    fireEvent.click(screen.getByTestId('minigame-card-botol_esok'))
    fireEvent.click(screen.getByTestId('botol-preset-0'))
    fireEvent.click(screen.getByTestId('botol-seal-btn'))
    fireEvent.click(screen.getByTestId('minigame-complete-btn'))
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('40')

    fireEvent.click(screen.getByTestId('minigames-close-btn'))
    expect(screen.getByTestId('parked-thoughts-card')).toBeInTheDocument()
  })

  it('plays Jalur Lentera ke Garis Finis (Quest Gift Run), unlocks bundle, and awards XP', () => {
    render(<App />)

    fireEvent.click(screen.getByTestId('open-minigames-btn'))
    fireEvent.click(screen.getByTestId('minigame-card-jalur_lentera'))
    expect(screen.getByTestId('platformer-stage')).toBeInTheDocument()

    // Move/jump and reach finish gift box
    fireEvent.click(screen.getByTestId('platformer-right-btn'))
    fireEvent.click(screen.getByTestId('platformer-jump-btn'))
    fireEvent.click(screen.getByTestId('jalur-skip-to-finish-btn'))

    expect(screen.getByTestId('gift-quest-bundle')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('gift-quest-nickname'))
    fireEvent.click(screen.getByTestId('minigame-complete-btn'))

    // Base 15 XP + 5 XP bundle quest = 20 XP
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('20')

    // GiftBundleTracker persists remaining quests outside the modal
    fireEvent.click(screen.getByTestId('minigames-close-btn'))
    expect(screen.getByTestId('gift-bundle-tracker')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('bundle-tracker-quest-song'))
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('25')
    expect(screen.getByTestId('firefly-count-value')).toHaveTextContent('1')

    // GentleInsights shows top mini-game chip
    fireEvent.click(screen.getByTestId('gentle-insights-toggle'))
    expect(screen.getByTestId('insights-top-game-chip')).toHaveTextContent(
      'Jalur Lentera ke Garis Finis'
    )
  })

  it('supports context-aware launch from a foggy note and low-energy filter preset', () => {
    render(<App />)

    // Add a heavy note and launch mini-game directly from NoteCard
    fireEvent.change(screen.getByTestId('note-input'), {
      target: { value: 'Pikiran berat dari catatan' },
    })
    fireEvent.click(screen.getByTestId('submit-note-btn'))
    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('1')

    fireEvent.click(screen.getByTestId('note-open-minigame-btn'))
    expect(screen.getByTestId('minigame-shell')).toHaveTextContent('Jeda 1 Detik')
    fireEvent.click(screen.getByTestId('hub-jeda-choice-pause_urge'))
    fireEvent.click(screen.getByTestId('minigame-complete-btn'))

    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('0')
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('15')

    // Verify low-energy filter preset
    fireEvent.click(screen.getByTestId('minigame-filter-low_energy'))
    expect(screen.getByTestId('minigame-card-rakit_napas')).toBeInTheDocument()
    expect(screen.getByTestId('minigame-card-radar_tubuh')).toBeInTheDocument()
    expect(screen.getByTestId('minigame-card-jalur_lentera')).toBeInTheDocument()
    expect(screen.queryByTestId('minigame-card-pemilah_kabut')).not.toBeInTheDocument()
  })

  it('supports interactive firefly jar tap, affirmation deck reshuffle, and custom affirmation cards', () => {
    render(<App />)

    // Tap ambient firefly inside jar to reveal whisper
    fireEvent.click(screen.getByTestId('jar-firefly-0'))
    expect(screen.getByTestId('firefly-whisper')).toBeInTheDocument()

    // Add a custom affirmation card
    fireEvent.click(screen.getByTestId('toggle-custom-affirmation-btn'))
    fireEvent.change(screen.getByTestId('custom-affirmation-input'), {
      target: { value: 'Aku aman meski perasaanku sedang berombak.' },
    })
    fireEvent.click(screen.getByTestId('save-custom-affirmation-btn'))
    expect(screen.getByTestId('affirmation-text')).toHaveTextContent(
      'Aku aman meski perasaanku sedang berombak.'
    )

    // Cycle through all cards until automatic reshuffle notice appears
    for (let i = 0; i < 12; i++) {
      fireEvent.click(screen.getByTestId('next-affirmation-btn'))
      if (screen.queryByTestId('affirmation-reshuffle-notice')) break
    }
    expect(screen.getByTestId('affirmation-reshuffle-notice')).toBeInTheDocument()
  })

  it('completes Tumpah & Pilah Pikiran (De-Loop & Parking Flow) and updates XP, fogLoad, and ParkedThoughtsCard', () => {
    render(<App />)

    // Add a foggy note first so fogLoad is 1
    fireEvent.change(screen.getByTestId('note-input'), {
      target: { value: 'Pikiran penuh' },
    })
    fireEvent.click(screen.getByTestId('submit-note-btn'))
    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('1')
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('5')

    // Open Tumpah & Pilah Pikiran
    fireEvent.click(screen.getByTestId('deloop-open-btn'))
    expect(screen.getByTestId('deloop-step-dump')).toBeInTheDocument()

    fireEvent.change(screen.getByTestId('deloop-raw-input'), {
      target: { value: 'Balas email besok\nRencana liburan bulan depan' },
    })
    fireEvent.click(screen.getByTestId('deloop-next-sort-btn'))
    expect(screen.getByTestId('deloop-step-sort')).toBeInTheDocument()

    // Put first item into Bisa Disentuh Nanti, keep second item in Tunda / Parkirkan
    fireEvent.click(screen.getByTestId('deloop-bucket-touch-0'))
    fireEvent.click(screen.getByTestId('deloop-save-btn'))

    expect(screen.getByTestId('deloop-step-done')).toBeInTheDocument()
    expect(screen.getByTestId('clarity-xp-value')).toHaveTextContent('15') // 5 + 10
    expect(screen.getByTestId('fog-load-value')).toHaveTextContent('0')

    // Transition to Breathing modal from step 3
    fireEvent.click(screen.getByTestId('deloop-goto-breathe-btn'))
    expect(screen.getByTestId('breathing-modal')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('breathing-close-btn'))

    expect(screen.getByTestId('parked-thoughts-card')).toBeInTheDocument()
  })
})
