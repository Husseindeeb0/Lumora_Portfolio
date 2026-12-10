import ExtraServicesBackgroundCard from './ExtraServicesBackgroundCard'
import ExtraServicesCard from './ExtraServicesCard'
import StatsCard from './StatsCard'
import WorkStepsCard from './WorkStepsCard'

/** "Details": the other homepage sections (extra services and their background, work steps, stats). */
export default function DetailsTab() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
      <ExtraServicesCard />
      <WorkStepsCard />
      <StatsCard />
      <ExtraServicesBackgroundCard />
    </div>
  )
}
