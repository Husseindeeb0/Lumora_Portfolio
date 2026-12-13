import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { motion, useAnimate, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface CarouselProps<T> {
  items: T[]
  getKey: (item: T) => string | number
  renderItem: (item: T) => ReactNode
  /** Slides shown at once from each window width up, e.g. { 0: 1, 768: 2, 1200: 3 } (like Owl Carousel's "responsive"). */
  perView: Record<number, number>
  /** Space between slides, in pixels. */
  gap?: number
  /** Time between automatic moves, in milliseconds (0 = no autoplay). */
  autoplayMs?: number
  /** Duration of one move, in milliseconds. */
  speedMs?: number
  showArrows?: boolean
  /** Where the arrow pair sits (absolute positioning classes). */
  arrowsClassName?: string
  /** The look of each arrow button. */
  arrowClassName?: string
}

function subscribeToResize(callback: () => void) {
  window.addEventListener('resize', callback)

  return () => window.removeEventListener('resize', callback)
}

const getWindowWidth = () => window.innerWidth

/**
 * The site's carousels (the live site uses Owl Carousel), built with Motion: a seamless loop (the first slides
 * are repeated at the end, and the strip jumps back without animation once it reaches them), autoplay that
 * pauses while the mouse is over it, arrows and swipe.
 */
export default function Carousel<T>({
  items,
  getKey,
  renderItem,
  perView,
  gap = 30,
  autoplayMs = 4000,
  speedMs = 1000,
  showArrows = false,
  arrowsClassName = '',
  arrowClassName = '',
}: CarouselProps<T>) {
  const windowWidth = useSyncExternalStore(subscribeToResize, getWindowWidth)
  const reduceMotion = useReducedMotion()
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const viewportRef = useRef<HTMLDivElement>(null)
  const indexRef = useRef(0)
  const busyRef = useRef(false)
  const [paused, setPaused] = useState(false)

  // The largest breakpoint the window reaches decides how many slides are visible.
  const wanted = Object.entries(perView)
    .map(([minWidth, count]) => [Number(minWidth), count] as const)
    .filter(([minWidth]) => windowWidth >= minWidth)
    .sort((a, b) => b[0] - a[0])[0]?.[1] ?? 1
  const count = items.length
  const visible = Math.max(1, Math.min(wanted, count))
  const canSlide = count > visible
  const slides = canSlide ? [...items, ...items.slice(0, visible)] : items

  /** One step = one slide plus the gap, in pixels. */
  const stepSize = useCallback(() => ((viewportRef.current?.clientWidth ?? 0) + gap) / visible, [gap, visible])

  const goTo = useCallback(
    async (target: number) => {
      if (busyRef.current || !scope.current) {
        return
      }
      busyRef.current = true
      const duration = reduceMotion ? 0 : speedMs / 1000

      // Going back from the first slide: jump to its copy at the end first, then slide back one.
      if (target < 0) {
        await animate(scope.current, { x: -count * stepSize() }, { duration: 0 })
        target = count - 1
      }
      await animate(scope.current, { x: -target * stepSize() }, { duration, ease: 'easeInOut' })
      // Reached the copies at the end: jump to the real slides, which look exactly the same.
      if (target >= count) {
        target -= count
        await animate(scope.current, { x: -target * stepSize() }, { duration: 0 })
      }

      indexRef.current = target
      busyRef.current = false
    },
    [animate, count, reduceMotion, scope, speedMs, stepSize],
  )

  const next = useCallback(() => void goTo(indexRef.current + 1), [goTo])
  const previous = useCallback(() => void goTo(indexRef.current - 1), [goTo])

  // A new width or a new number of slides: start again from the first slide.
  useEffect(() => {
    indexRef.current = 0
    if (scope.current) {
      void animate(scope.current, { x: 0 }, { duration: 0 })
    }
  }, [animate, scope, windowWidth, count, visible])

  useEffect(() => {
    if (!canSlide || paused || reduceMotion || autoplayMs <= 0) {
      return
    }
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        next()
      }
    }, autoplayMs)

    return () => window.clearInterval(timer)
  }, [autoplayMs, canSlide, next, paused, reduceMotion])

  // Fewer items than places: they keep their normal width and sit in the middle.
  const slideWidth = `calc((100% - ${gap * (wanted - 1)}px) / ${wanted})`

  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <motion.div
        ref={viewportRef}
        className="overflow-hidden"
        style={{ touchAction: 'pan-y' }}
        // A swipe of 50 px or more moves one slide (the strip does not follow the finger).
        onPanEnd={(_event, info) => {
          if (info.offset.x <= -50) {
            next()
          } else if (info.offset.x >= 50) {
            previous()
          }
        }}
      >
        <div ref={scope} className={`flex ${canSlide ? '' : 'justify-center'}`} style={{ gap }}>
          {slides.map((item, position) => (
            <div key={position < count ? getKey(item) : `copy-${getKey(item)}`} className="flex-none" style={{ width: slideWidth }} aria-hidden={position >= count}>
              {renderItem(item)}
            </div>
          ))}
        </div>
      </motion.div>

      {showArrows && canSlide && (
        <div className={`pointer-events-none absolute flex justify-between ${arrowsClassName}`}>
          <button type="button" onClick={previous} className={`pointer-events-auto cursor-pointer ${arrowClassName}`} aria-label="Previous">
            <ChevronLeft size={20} />
          </button>
          <button type="button" onClick={next} className={`pointer-events-auto cursor-pointer ${arrowClassName}`} aria-label="Next">
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  )
}
