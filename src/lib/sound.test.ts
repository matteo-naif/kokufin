import { afterEach, describe, expect, it, vi } from 'vitest'

// Audio finto: jsdom non riproduce suoni
const created: { src: string; volume: number; currentTime: number; play: ReturnType<typeof vi.fn> }[] = []
let playResult: () => Promise<void> = () => Promise.resolve()
vi.stubGlobal(
  'Audio',
  class {
    volume = 1
    currentTime = 0
    play = vi.fn(() => playResult())
    src: string
    constructor(src: string) {
      this.src = src
      created.push(this)
    }
  },
)

afterEach(() => {
  playResult = () => Promise.resolve()
})

const { playSound } = await import('@/lib/sound')

describe('playSound', () => {
  it('riproduce il file incluso nell\'app, a volume basso, e riusa lo stesso player', () => {
    playSound('save')
    const audio = created.find((a) => a.src === '/sounds/confirmation_001.ogg')!
    expect(audio.volume).toBe(0.4)
    expect(audio.play).toHaveBeenCalledTimes(1)

    audio.currentTime = 0.2
    playSound('save')
    expect(created.filter((a) => a.src === '/sounds/confirmation_001.ogg')).toHaveLength(1)
    expect(audio.currentTime).toBe(0) // tocchi ravvicinati: riparte dall'inizio
    expect(audio.play).toHaveBeenCalledTimes(2)
  })

  it('associa a ogni azione il suo file', () => {
    playSound('add')
    playSound('delete')
    expect(created.map((a) => a.src)).toEqual(expect.arrayContaining(['/sounds/click_002.ogg', '/sounds/drop_002.ogg']))
  })

  it('se il browser rifiuta la riproduzione non lancia errori', async () => {
    playResult = () => Promise.reject(new DOMException('', 'NotAllowedError'))
    expect(() => playSound('add')).not.toThrow()
    await Promise.resolve() // nessuna promessa rifiutata non gestita
  })
})
