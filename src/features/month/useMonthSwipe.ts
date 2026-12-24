import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from 'react'

/** Durata dello scorrimento in uscita e in entrata, in ms. */
export const SWIPE_DURATION = 200
/** Frazione della larghezza oltre la quale il rilascio cambia mese. */
const SWIPE_THRESHOLD = 0.25
/** Movimento in px dopo il quale si decide se il gesto è orizzontale (swipe) o verticale (scroll). */
const AXIS_LOCK = 10

const transition = `transform ${SWIPE_DURATION}ms ease-out`

/**
 * Swipe orizzontale per cambiare mese. Il contenuto segue il dito; oltre la soglia esce dal lato
 * dello swipe e il mese nuovo entra dal lato opposto. Swipe a sinistra = mese successivo (step 1).
 * Con la riduzione delle animazioni il mese cambia senza scorrimento.
 * Con canGoNext false (mese corrente o futuro) lo swipe a sinistra si ferma come la freccia:
 * il contenuto torna al suo posto. Le frecce restano l'alternativa a un solo tocco (WCAG 2.5.1).
 */
export function useMonthSwipe(onSwipe: (step: 1 | -1) => void, canGoNext: boolean) {
  const [style, setStyle] = useState<CSSProperties>({})
  const gesture = useRef<{ id: number; x: number; y: number; horizontal?: boolean } | null>(null)
  const busy = useRef(false) // animazione in corso: nuovi gesti ignorati
  const timers = useRef<number[]>([])
  // Ultimo onSwipe: il timer dello scorrimento parte dal mese mostrato in quel momento,
  // così una freccia toccata durante lo scorrimento non viene annullata
  const onSwipeRef = useRef(onSwipe)
  useEffect(() => {
    onSwipeRef.current = onSwipe
  })

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  function swipe(step: 1 | -1) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStyle({})
      onSwipe(step)
      return
    }
    busy.current = true
    setStyle({ transform: `translateX(${-step * 100}%)`, transition })
    later(() => {
      onSwipeRef.current(step)
      // Il mese nuovo parte dal lato opposto, senza transizione, poi scorre al centro
      setStyle({ transform: `translateX(${step * 100}%)` })
      requestAnimationFrame(() => requestAnimationFrame(() => setStyle({ transform: 'translateX(0)', transition })))
      later(() => {
        setStyle({})
        busy.current = false
      }, SWIPE_DURATION)
    }, SWIPE_DURATION)
  }

  const end = () => {
    gesture.current = null
    if (!busy.current) setStyle({})
  }

  return {
    style,
    handlers: {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        // Solo dita: il trascinamento del mouse serve a selezionare il testo
        if (e.pointerType !== 'touch' || busy.current || gesture.current) return
        gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const g = gesture.current
        if (g?.id !== e.pointerId) return
        const dx = e.clientX - g.x
        const dy = e.clientY - g.y
        if (g.horizontal === undefined) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) < AXIS_LOCK) return
          g.horizontal = Math.abs(dx) > Math.abs(dy)
        }
        if (g.horizontal) setStyle({ transform: `translateX(${dx}px)` })
        else gesture.current = null // scroll verticale: il gesto non è uno swipe
      },
      onPointerUp(e: PointerEvent<HTMLElement>) {
        const g = gesture.current
        if (g?.id !== e.pointerId) return
        const dx = e.clientX - g.x
        gesture.current = null
        const past = Math.abs(dx) > e.currentTarget.offsetWidth * SWIPE_THRESHOLD
        if (g.horizontal && past && (dx > 0 || canGoNext)) swipe(dx < 0 ? 1 : -1)
        else if (g.horizontal) {
          // Sotto la soglia il contenuto torna al centro; poi niente transform, che resterebbe sul contenuto
          setStyle({ transform: 'translateX(0)', transition })
          later(() => setStyle((s) => (s.transform === 'translateX(0)' ? {} : s)), SWIPE_DURATION)
        } else end()
      },
      // Il browser prende il gesto (per esempio per lo scroll verticale): il contenuto torna al suo posto
      onPointerCancel: end,
    },
  }
}
