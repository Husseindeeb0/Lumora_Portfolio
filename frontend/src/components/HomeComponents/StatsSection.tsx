import { useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'motion/react'
import { useGetHomePageQuery } from '../../clients/homeApi'
import type { Stat, StatKey } from '../../types/statTypes'

/** The label and the gold line icon of each stat (the icons are the live site's images). */
const STAT_DETAILS: Record<StatKey, { label: string; icon: string }> = {
  skilled_therapists: { label: 'Skilled therapists', icon: '/images/stat-skilled-therapists.webp' },
  personalized_experiences: { label: 'Personalized experiences', icon: '/images/stat-personalized-experiences.webp' },
  beauty_categories: { label: 'Beauty categories', icon: '/images/stat-beauty-categories.webp' },
  premium_brands: { label: 'Premium brands', icon: '/images/stat-premium-brands.webp' },
}

/** Counts from 0 up to its value in 2 seconds, the first time it scrolls into view. */
function StatBox({ stat }: { stat: Stat }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [shown, setShown] = useState(0)
  const details = STAT_DETAILS[stat.key]

  useEffect(() => {
    if (!inView) {
      return
    }
    const controls = animate(0, stat.value, { duration: 2, ease: 'easeInOut', onUpdate: (value) => setShown(Math.floor(value)) })

    return () => controls.stop()
  }, [inView, stat.value])

  return (
    <div
      ref={ref}
      className="flex h-full flex-col items-center justify-center gap-4.5 rounded-[10px] border-b-[3px] border-transparent bg-white px-5 py-7.5 text-center shadow-[0_5px_20px_rgba(0,0,0,0.05)] transition-all duration-300 hover:-translate-y-1.25 hover:border-gold min-[992px]:flex-row"
    >
      <img loading="lazy" src={details.icon} alt="" className="size-15 shrink-0 object-contain" />
      <div>
        <h3 className="m-0 text-[30px] font-bold text-gold! min-[992px]:text-4xl">{shown}</h3>
        <p className="mt-0.75 text-base text-[#666]">{details.label}</p>
      </div>
    </div>
  )
}

/** The four numbers (therapists, experiences, categories, brands) on a light gray band. */
export default function StatsSection() {
  const { stats } = useGetHomePageQuery(undefined, { selectFromResult: ({ data }) => ({ stats: data?.stats }) })

  if (!stats || stats.length === 0) {
    return null
  }

  return (
    <section className="bg-[#f9f9f9] py-20">
      <div className="site-container">
        <div className="mx-auto grid max-w-80 grid-cols-1 gap-6 md:max-w-none md:grid-cols-2 min-[992px]:grid-cols-4">
          {stats.map((stat) => (
            <StatBox key={stat.key} stat={stat} />
          ))}
        </div>
      </div>
    </section>
  )
}
