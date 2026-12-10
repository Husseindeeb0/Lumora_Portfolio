import type { ExtraService } from './extraServiceTypes'
import type { HomeContent } from './homeContentTypes'
import type { Slider } from './sliderTypes'
import type { Stat } from './statTypes'
import type { WorkStep } from './workStepTypes'

/** GET /home (HomePageResource): the whole public homepage in one answer. */
export interface HomePage {
  content: HomeContent | null
  sliders: { desktop: Slider[]; mobile: Slider[] }
  work_steps: WorkStep[]
  stats: Stat[]
  extra_services: ExtraService[]
}
