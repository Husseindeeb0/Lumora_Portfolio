import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { Slider } from '../../types/sliderTypes'
import BookingLink from '../Shared/BookingLink'

const SLIDE_MS = 6000

/** The texts of the live slider (the same on every slide), flying in from above and below. */
function SlideContent() {
  const fromTop = { initial: { opacity: 0, y: -120 }, animate: { opacity: 1, y: 0 }, transition: { duration: 2, ease: 'easeOut' as const } }
  const fromBottom = { ...fromTop, initial: { opacity: 0, y: 120 } }

  return (
    <div className="absolute inset-0 z-3 flex flex-col items-center justify-center px-4 text-center">
      <motion.img
        {...fromTop}
        src="/images/lumora-logo-white.webp"
        alt=""
        className="mb-5.75 h-25 w-35 object-contain [filter:brightness(0)_saturate(100%)_invert(60%)_sepia(50%)_saturate(600%)_hue-rotate(10deg)]"
      />
      <motion.p {...fromTop} className="text-[15px] leading-7.5 font-semibold tracking-[0.2em] text-gold-light uppercase md:text-xl">
        Your Ideal Place to Unwind
      </motion.p>
      <motion.h2 {...fromBottom} className="mt-6.5 mb-3.75 font-great-vibes text-[38px] leading-[1.1] font-normal text-white! md:text-[50px]">
        Spa • Wellness • Beauty
      </motion.h2>
      <motion.div {...fromBottom} className="mt-4 md:mt-0">
        <BookingLink
          className="rounded-full bg-gold px-6.25 py-2.5 text-sm font-semibold text-white hover:text-gold hover:shadow-[0_10px_30px_rgba(197,160,89,0.4)] md:px-10 md:py-3.75 md:text-base"
          fillClassName="bg-white"
        >
          Book your Escape
        </BookingLink>
      </motion.div>
    </div>
  )
}

/**
 * The full-width slider at the top of the homepage, with its dots in their own row under it. Slides crossfade
 * every 6 seconds and the photo zooms in slowly while it shows. The homepage renders it only when the images
 * are loaded (useHeroSlides).
 */
export default function HeroSlider({ slides }: { slides: Slider[] }) {
  const reduceMotion = useReducedMotion()
  const [position, setPosition] = useState({ active: 0, previous: -1 })

  const count = slides.length
  // The number of slides can change (other set, new data): never point past the end.
  const active = count > 0 ? position.active % count : 0

  useEffect(() => {
    if (count < 2) {
      return
    }
    const timer = window.setTimeout(() => setPosition({ active: (active + 1) % count, previous: active }), SLIDE_MS)

    return () => window.clearTimeout(timer)
  }, [active, count])

  const show = (index: number) => setPosition({ active: index, previous: active })
  const mounted = (index: number) => index === active || index === position.previous || index === (active + 1) % count

  return (
    <div className="mb-17.5">
      <section className="relative h-[80vh] min-h-80 w-full overflow-hidden bg-mellis-black">
        {slides.map(
          (slide, index) =>
            mounted(index) && (
              <motion.div
                key={slide.slider_id}
                className="absolute inset-0"
                // The very first slide is there at once (its image is loaded); later ones fade in.
                initial={{ opacity: index === active && position.previous === -1 ? 1 : 0 }}
                animate={{ opacity: index === active ? 1 : 0 }}
                transition={{ duration: reduceMotion ? 0 : 1.5, ease: 'easeIn' }}
              >
                <motion.div
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                  style={{ backgroundImage: `url('${slide.image_url}')` }}
                  initial={{ scale: 1 }}
                  animate={{ scale: index === active && !reduceMotion ? 1.15 : 1 }}
                  transition={{ duration: 7, ease: 'easeOut' }}
                />
                <div className="absolute inset-0 z-2 bg-black/45" />
                {index === active && <SlideContent />}
              </motion.div>
            ),
        )}

        {count === 0 && (
          <div className="absolute inset-0">
            <SlideContent />
          </div>
        )}
      </section>

      {count > 1 && (
        <div className="flex justify-center gap-2 pt-6">
          {slides.map((slide, index) => (
            <button
              key={slide.slider_id}
              type="button"
              onClick={() => show(index)}
              className={`size-4 cursor-pointer rounded-full transition-colors duration-300 ${index === active ? 'bg-gold' : 'bg-gold/25 hover:bg-gold/50'}`}
              aria-label={`Slide ${index + 1}`}
              aria-current={index === active}
            />
          ))}
        </div>
      )}
    </div>
  )
}
