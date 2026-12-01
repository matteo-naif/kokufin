// Suoni CC0 di Kenney (Interface Sounds), in public/sounds: sono inclusi nell'app e funzionano offline
const SOUND_FILES = {
  add: '/sounds/click_002.ogg',
  save: '/sounds/confirmation_001.ogg',
  delete: '/sounds/drop_002.ogg',
} as const

export type SoundName = keyof typeof SOUND_FILES

// Volume basso, per non spaventare chi ha dimenticato l'audio acceso
const VOLUME = 0.4

const players: Partial<Record<SoundName, HTMLAudioElement>> = {}

/** Riproduce il suono senza attenderlo. Chi chiama controlla prima che i suoni siano attivi. */
export function playSound(name: SoundName): void {
  const audio = (players[name] ??= new Audio(SOUND_FILES[name]))
  audio.volume = VOLUME
  audio.currentTime = 0 // tocchi ravvicinati: il suono riparte dall'inizio
  // Il browser può rifiutare la riproduzione (per esempio senza un'interazione dell'utente): il suono si perde, l'azione no
  audio.play().catch(() => {})
}
