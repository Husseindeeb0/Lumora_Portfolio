import { useSearchParams } from 'react-router-dom'
import { Settings } from 'lucide-react'
import ContactTab from '../../../components/DashboardComponents/BusinessInfoComponents/ContactTab'
import DetailsTab from '../../../components/DashboardComponents/BusinessInfoComponents/DetailsTab'
import SlidersTab from '../../../components/DashboardComponents/BusinessInfoComponents/SlidersTab'
import WhoWeAreTab from '../../../components/DashboardComponents/BusinessInfoComponents/WhoWeAreTab'
import PageHeader from '../../../components/DashboardComponents/Shared/PageHeader'
import { motion } from 'motion/react'

const TABS = [
  { key: 'about', label: 'Whom we are' },
  { key: 'contact', label: 'Contact' },
  { key: 'details', label: 'Details' },
  { key: 'sliders', label: 'Desktop Sliders' },
  { key: 'mobile-sliders', label: 'Mobile Sliders' },
] as const

type TabKey = (typeof TABS)[number]['key']

/**
 * "Info": the homepage content (HomeContent feature) and the contact details (BusinessInfo feature),
 * in five tabs like the live dashboard. The open tab is kept in the URL (?tab=), so a reload stays on it.
 */
export default function BusinessInfo() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const activeTab: TabKey = TABS.some((tab) => tab.key === tabParam) ? (tabParam as TabKey) : 'about'

  return (
    <div>
      <PageHeader title="Site Info" icon={Settings} breadcrumb="Info" />

      <div className="mx-auto mb-14 max-w-275 px-4.5">
        <div className="my-5 flex flex-wrap justify-center gap-2.5" role="tablist" aria-label="Site info tabs">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`info-tab-btn ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setSearchParams({ tab: tab.key }, { replace: true })}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15, ease: 'linear' }} role="tabpanel">
          {activeTab === 'about' && <WhoWeAreTab />}
          {activeTab === 'contact' && <ContactTab />}
          {activeTab === 'details' && <DetailsTab />}
          {activeTab === 'sliders' && <SlidersTab type="desktop" />}
          {activeTab === 'mobile-sliders' && <SlidersTab type="mobile" />}
        </motion.div>
      </div>
    </div>
  )
}
