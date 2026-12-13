import ExtraServicesSection from '../../components/HomeComponents/ExtraServicesSection'
import HeroSlider from '../../components/HomeComponents/HeroSlider'
import HowItWorksSection from '../../components/HomeComponents/HowItWorksSection'
import ServicesSection from '../../components/HomeComponents/ServicesSection'
import StatsSection from '../../components/HomeComponents/StatsSection'
import TestimonialsSection from '../../components/HomeComponents/TestimonialsSection'
import VisionMissionSection from '../../components/HomeComponents/VisionMissionSection'
import WelcomeSection from '../../components/HomeComponents/WelcomeSection'
import { useHeroSlides } from '../../components/HomeComponents/useHeroSlides'
import PageLoader from '../../components/Shared/PageLoader'

/**
 * The homepage. Each section asks for its own data: the homepage sections read their part of the one
 * cached GET /home answer (RTK Query sends it once and shares it), the services carousel reads the
 * services list the menu already loaded. The page opens only when the slider images are loaded, so visitors
 * never see an empty slider; every other image is lazy.
 */
export default function Home() {
  const { slides, ready } = useHeroSlides()

  if (!ready) {
    return <PageLoader />
  }

  return (
    <>
      <HeroSlider slides={slides} />
      <WelcomeSection />
      <VisionMissionSection />
      <ServicesSection />
      <ExtraServicesSection />
      <StatsSection />
      <HowItWorksSection />
      <TestimonialsSection />
    </>
  )
}
