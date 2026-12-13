import type { ReactNode } from 'react'
import { Eye, Focus } from 'lucide-react'
import { useGetHomePageQuery } from '../../clients/homeApi'
import Reveal from '../Shared/Reveal'

function PointCard({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <li className="group flex w-full max-w-125 flex-col items-center rounded-2xl bg-white px-7.5 py-6.25 text-center shadow-[0_2px_10px_rgba(0,0,0,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)] md:min-h-50 md:flex-row md:items-start md:text-left">
      {/* The icon flips around (rotateY) and fills with gold on hover. */}
      <div className="mb-3.75 shrink-0 md:mr-5 md:mb-0">
        <span className="flex size-14.5 items-center justify-center rounded-full bg-gold/10 text-gold transition-all duration-300 group-hover:bg-gold group-hover:text-white group-hover:rotate-y-180">
          {icon}
        </span>
      </div>
      <div>
        <h3 className="text-[1.1rem] font-semibold text-gold! uppercase md:text-[1.4rem]">{title}</h3>
        <p className="mt-1.5 text-[0.95rem] leading-relaxed text-[#333] italic md:text-justify md:text-base">{text}</p>
      </div>
    </li>
  )
}

/** The vision and mission cards on a light cream band. */
export default function VisionMissionSection() {
  const { vision, mission } = useGetHomePageQuery(undefined, {
    selectFromResult: ({ data }) => ({ vision: data?.content?.vision, mission: data?.content?.mission }),
  })

  if (!vision && !mission) {
    return null
  }

  return (
    <section className="mb-17.5 bg-[#fdf8f0] py-12">
      <div className="site-container">
        <Reveal>
          <ul className="m-0 flex list-none flex-col items-center justify-center gap-10 p-0 md:flex-row md:flex-wrap md:items-start md:gap-15">
            {vision && <PointCard icon={<Eye size={28} />} title="Vision" text={vision} />}
            {mission && <PointCard icon={<Focus size={28} />} title="Mission" text={mission} />}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
