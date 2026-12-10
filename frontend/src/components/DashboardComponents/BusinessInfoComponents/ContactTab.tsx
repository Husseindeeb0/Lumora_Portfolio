import ContactDetailsCard from './ContactDetailsCard'
import PhonesCard from './PhonesCard'
import SocialLinksCard from './SocialLinksCard'
import WorkingHoursCard from './WorkingHoursCard'

/** "Contact": what the public footer and contact page show (served together by GET /business-info). */
export default function ContactTab() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
      <ContactDetailsCard />
      <PhonesCard />
      <SocialLinksCard />
      <WorkingHoursCard />
    </div>
  )
}
