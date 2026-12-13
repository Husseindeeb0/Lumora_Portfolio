import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SquarePen } from 'lucide-react'
import AnimatedButton from '../Shared/AnimatedButton'
import Reveal from '../Shared/Reveal'
import TestimonialFormModal from './TestimonialFormModal'

/** The link the dashboard sends to clients on WhatsApp opens the form directly: /?testimonial=add */
const OPEN_PARAM = 'testimonial'

/**
 * "Customer Reviews": an invitation to share an experience. Approved testimonials are not listed, like on
 * the live site (they stay in the dashboard).
 */
export default function TestimonialsSection() {
  const [searchParams, setSearchParams] = useSearchParams()
  const open = searchParams.get(OPEN_PARAM) === 'add'
  const sectionRef = useRef<HTMLElement>(null)

  // Opened from a link: bring the section into view behind the window.
  useEffect(() => {
    if (open) {
      sectionRef.current?.scrollIntoView({ block: 'center' })
    }
  }, [open])

  // The open state lives in the URL, so the browser's Back button closes the window too.
  const setOpen = (value: boolean) =>
    setSearchParams(
      (params) => {
        if (value) {
          params.set(OPEN_PARAM, 'add')
        } else {
          params.delete(OPEN_PARAM)
        }

        return params
      },
      { preventScrollReset: true },
    )

  return (
    <section ref={sectionRef} className="relative z-1 overflow-hidden bg-[#f9f9f9] py-20">
      <div className="absolute inset-x-0 top-0 -z-1 h-142.5 bg-mellis-extra" />
      <div className="site-container">
        <div className="grid grid-cols-1 gap-x-7.5 min-[992px]:grid-cols-2">
          <Reveal className="mb-8.25 min-[992px]:mb-0">
            <span className="inline-block text-base leading-4 font-semibold tracking-[2px] text-gold uppercase">Customer Reviews</span>
            <h2 className="mt-1.25 text-[30px] leading-10 text-ink! min-[992px]:text-[44px] min-[992px]:leading-12.25">
              What They're Talking <br className="hidden sm:block" />
              About Lumora
            </h2>
          </Reveal>
          <Reveal delay={0.2} className="mb-10.25 min-[1200px]:mt-3 min-[1200px]:ml-17.5">
            <p className="text-base leading-[1.8] text-[#666]">
              "Every client's experience tells a story. Their feedback shows how our services have supported them and the results they've achieved
              along the way."
            </p>
            <AnimatedButton
              onClick={() => setOpen(true)}
              className="mt-2 gap-2 rounded-full bg-gold px-7.5 py-3 font-semibold text-white hover:shadow-[0_10px_30px_rgba(197,160,89,0.4)]"
              fillClassName="bg-gold-light"
            >
              <SquarePen size={16} /> Add Your Testimonial
            </AnimatedButton>
          </Reveal>
        </div>
      </div>

      <TestimonialFormModal open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
