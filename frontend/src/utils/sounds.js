// Short sounds of the landing page. The browser makes them, so there are no audio files.
const MUTE_KEY = 'floorready-muted'
let audio = null

const readMuted = () => {
  try { return localStorage.getItem(MUTE_KEY) === '1' } catch { return false }
}
let muted = readMuted()

export const isMuted = () => muted

export const setMuted = (value) => {
  muted = value
  try { localStorage.setItem(MUTE_KEY, value ? '1' : '0') } catch { /* the choice is kept until the page closes */ }
}

// Browsers allow sound only after the visitor clicks or presses a key
export const unlockSound = () => {
  const Context = window.AudioContext || window.webkitAudioContext
  if (!Context) return
  audio = audio || new Context()
  if (audio.state === 'suspended') audio.resume()
}

// wave: sine, triangle or square. start and length are in seconds.
const note = ({ pitch, endPitch = pitch, start = 0, length, volume, wave = 'sine' }) => {
  const from = audio.currentTime + start
  const tone = audio.createOscillator()
  const gain = audio.createGain()
  tone.type = wave
  tone.frequency.setValueAtTime(pitch, from)
  tone.frequency.linearRampToValueAtTime(endPitch, from + length)
  gain.gain.setValueAtTime(0, from)
  gain.gain.linearRampToValueAtTime(volume, from + 0.01)
  gain.gain.setValueAtTime(volume, from + length * 0.5)
  gain.gain.linearRampToValueAtTime(0, from + length)
  tone.connect(gain).connect(audio.destination)
  tone.start(from)
  tone.stop(from + length)
}

// The beep of a checkout scanner
export const playScan = () => {
  if (muted || audio?.state !== 'running') return
  note({ pitch: 1760, length: 0.11, volume: 0.05, wave: 'square' })
}

export const playAnswer = (isGood) => {
  if (muted) return
  unlockSound()
  if (!audio) return
  if (isGood) {
    note({ pitch: 523, length: 0.14, volume: 0.2, wave: 'triangle' })
    note({ pitch: 659, start: 0.11, length: 0.14, volume: 0.2, wave: 'triangle' })
    note({ pitch: 784, start: 0.22, length: 0.35, volume: 0.22, wave: 'triangle' })
  } else {
    note({ pitch: 233, endPitch: 220, length: 0.18, volume: 0.28, wave: 'triangle' })
    note({ pitch: 175, endPitch: 147, start: 0.2, length: 0.38, volume: 0.3, wave: 'triangle' })
  }
}
