// The new-order pop-up's switch and sound. The switch is remembered by this browser.
const KEY = 'cws_admin_alerts'

export const alertsOn = () => localStorage.getItem(KEY) !== 'off'
export const setAlerts = (on) => localStorage.setItem(KEY, on ? 'on' : 'off')

let audio
function context() {
  audio ??= new AudioContext()
  return audio
}

// Browsers stay silent until the page has been clicked or typed in, so wake the sound on the first one.
const wake = () => context().resume()
window.addEventListener('pointerdown', wake, { once: true })
window.addEventListener('keydown', wake, { once: true })

export const soundReady = () => context().state === 'running'

// A two-note bell, three times over.
export async function chime() {
  const sound = context()
  await sound.resume()
  for (let ring = 0; ring < 3; ring++) {
    for (const [note, offset] of [[988, 0], [1319, 0.18]]) {
      const start = sound.currentTime + ring * 0.9 + offset
      const tone = sound.createOscillator()
      const volume = sound.createGain()
      tone.frequency.value = note
      volume.gain.setValueAtTime(0.0001, start)
      volume.gain.exponentialRampToValueAtTime(0.3, start + 0.02)
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.5)
      tone.connect(volume).connect(sound.destination)
      tone.start(start)
      tone.stop(start + 0.5)
    }
  }
}

export const sampleAlert = () => window.dispatchEvent(new Event('orders:sample'))
