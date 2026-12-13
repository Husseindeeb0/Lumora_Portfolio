import { motion } from 'motion/react'
import { useGetHomePageQuery } from '../../clients/homeApi'

/**
 * "3 EASY STEPS": the three work steps on a gold timeline. Each step rises into view one after another;
 * on hover the photo and its own ring grow a little inside the outer gold ring.
 */
export default function HowItWorksSection() {
  const { steps } = useGetHomePageQuery(undefined, { selectFromResult: ({ data }) => ({ steps: data?.work_steps }) })

  if (!steps || steps.length === 0) {
    return null
  }

  return (
    <section className="bg-white py-20 text-center">
      <div className="site-container">
        <div className="mb-12.5">
          <p className="mb-1.25 font-semibold tracking-[2px] text-gold uppercase">{steps.length} Easy Steps</p>
          <h2 className="text-[30px] font-bold text-ink! sm:text-4xl">How It Works?</h2>
        </div>

        <div className="relative mt-15 flex flex-col items-center gap-10 min-[1025px]:flex-row min-[1025px]:items-start min-[1025px]:justify-between">
          {/* The gold line behind the photos, with a dot at each end (wide screens only). */}
          <div className="absolute top-19.75 left-1/2 z-1 hidden h-0.75 w-full -translate-x-1/2 rounded-sm bg-linear-to-r from-gold via-gold-light to-gold min-[1025px]:block">
            <span className="absolute top-1/2 left-0 size-3 -translate-y-1/2 rounded-full bg-[#e2a7a2]" />
            <span className="absolute top-1/2 right-0 size-3 -translate-y-1/2 rounded-full bg-[#e2a7a2]" />
          </div>

          {steps.map((step, index) => (
            <motion.div
              key={step.work_step_id}
              className="group relative z-2 w-full max-w-75 flex-1 text-center min-[1025px]:max-w-none"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: index * 0.2, ease: 'easeOut' }}
            >
              {/* Two gold rings: the outer one and the number never move; the inner one hugs the photo and grows with it. */}
              <div className="relative mx-auto mb-3.75 size-40 rounded-full border-4 border-gold-light bg-white p-2.5">
                <div className="size-full overflow-hidden rounded-full border-3 border-gold-light bg-cream transition-transform duration-500 group-hover:scale-108">
                  {step.image_url && <img loading="lazy" src={step.image_url} alt={step.title} className="size-full object-cover" />}
                </div>
                <div className="absolute -top-0.5 -right-0.5 flex size-10 items-center justify-center rounded-full bg-gold text-sm font-bold text-white">
                  {String(index + 1).padStart(2, '0')}
                </div>
              </div>
              <h5 className="mt-2.5 text-xl text-ink!">{step.title}</h5>
              <p className="mt-1.25 text-sm text-[#666]">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
