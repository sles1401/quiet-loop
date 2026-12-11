import type { WeatherState } from '../types/quietloop'

class CozySoundscape {
  private ctx: AudioContext | null = null
  private noiseSource: AudioBufferSourceNode | null = null
  private filterNode: BiquadFilterNode | null = null
  private gainNode: GainNode | null = null
  private enabled = false

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  public start(weather: WeatherState): void {
    const ctx = this.ensureContext()
    if (!ctx) return

    this.stopAmbient()
    this.enabled = true

    // Create 2-second soft pink-ish noise buffer
    const bufferSize = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let lastOut = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      data[i] = (lastOut + 0.03 * white) / 1.03
      lastOut = data[i]
      data[i] *= 1.8
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'

    const gain = ctx.createGain()
    this.applyWeatherProfile(filter, gain, weather, ctx.currentTime)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    source.start()

    this.noiseSource = source
    this.filterNode = filter
    this.gainNode = gain
  }

  private applyWeatherProfile(
    filter: BiquadFilterNode,
    gain: GainNode,
    weather: WeatherState,
    now: number
  ) {
    if (weather === 'light_rain') {
      filter.frequency.setTargetAtTime(1100, now, 0.3)
      gain.gain.setTargetAtTime(0.06, now, 0.3)
    } else if (weather === 'thick_fog') {
      filter.frequency.setTargetAtTime(420, now, 0.3)
      gain.gain.setTargetAtTime(0.055, now, 0.3)
    } else if (weather === 'gentle_breeze') {
      filter.frequency.setTargetAtTime(650, now, 0.3)
      gain.gain.setTargetAtTime(0.035, now, 0.3)
    } else {
      // starry_sky: ultra-subtle night hum
      filter.frequency.setTargetAtTime(340, now, 0.3)
      gain.gain.setTargetAtTime(0.02, now, 0.3)
    }
  }

  public updateWeather(weather: WeatherState): void {
    if (!this.enabled || !this.ctx || !this.filterNode || !this.gainNode) return
    this.applyWeatherProfile(this.filterNode, this.gainNode, weather, this.ctx.currentTime)
  }

  public stop(): void {
    this.enabled = false
    this.stopAmbient()
  }

  private stopAmbient(): void {
    try {
      this.noiseSource?.stop()
      this.noiseSource?.disconnect()
      this.filterNode?.disconnect()
      this.gainNode?.disconnect()
    } catch {
      // ignore if already stopped
    }
    this.noiseSource = null
    this.filterNode = null
    this.gainNode = null
  }

  public playChime(type: 'soft' | 'release' = 'soft'): void {
    if (!this.enabled) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const freqs = type === 'release' ? [523.25, 659.25] : [440, 554.37]

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.08)

      gain.gain.setValueAtTime(0.001, now + idx * 0.08)
      gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.08 + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.75)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.08)
      osc.stop(now + idx * 0.08 + 0.8)
    })
  }
}

export const soundscape = new CozySoundscape()
