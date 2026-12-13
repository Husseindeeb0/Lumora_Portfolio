import { useState } from 'react'
import { SquarePen } from 'lucide-react'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import TextFormModal from '../Shared/TextFormModal'
import { useGetHomeContentQuery, useUpdateHomeContentMutation } from '../../../clients/homeContentApi'
import { getErrorMessage } from '../../../store'
import { homeContentValidator } from '../../../validators/homeContentValidator'
import AboutFormModal from './AboutFormModal'

type TextField = 'mission' | 'vision'

/** "Whom we are": the About, Mission and Vision texts of the homepage. */
export default function WhoWeAreTab() {
  const { data: homeContent, isLoading } = useGetHomeContentQuery()
  const [updateHomeContent] = useUpdateHomeContentMutation()
  const [aboutOpen, setAboutOpen] = useState(false)
  const [editing, setEditing] = useState<TextField | null>(null)

  if (isLoading || !homeContent) {
    return <p className="text-center text-[#888]">Loading...</p>
  }

  const saveText = async (value: string) => {
    if (!editing) {
      return
    }
    try {
      // An emptied text is cleared (null).
      await updateHomeContent({ [editing]: value === '' ? null : value }).unwrap()
      showSuccess('Saved')
    } catch (error) {
      showError(getErrorMessage(error))
      throw error
    }
  }

  const editButton = (onClick: () => void, title: string) => (
    <div className="absolute top-3 right-3">
      <button type="button" className="info-icon-btn" onClick={onClick} title={title} aria-label={title}>
        <SquarePen size={16} />
      </button>
    </div>
  )

  const empty = <span className="text-[#999] italic">Not written yet.</span>

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
      <div className="info-card">
        {editButton(() => setAboutOpen(true), 'Edit About')}
        <h5 className="info-card-title">About</h5>
        {homeContent.about_image_url && (
          <img loading="lazy" src={homeContent.about_image_url} alt="About" className="mb-3 max-h-37.5 w-full rounded-[10px] object-cover" />
        )}
        <div className="info-card-text max-h-80 overflow-y-auto text-justify whitespace-pre-line">{homeContent.about_text ?? empty}</div>
      </div>
      {(['mission', 'vision'] as const).map((field) => (
        <div key={field} className="info-card">
          {editButton(() => setEditing(field), `Edit ${field}`)}
          <h5 className="info-card-title capitalize">{field}</h5>
          <div className="info-card-text text-justify whitespace-pre-line">{homeContent[field] ?? empty}</div>
        </div>
      ))}

      <AboutFormModal open={aboutOpen} homeContent={homeContent} onClose={() => setAboutOpen(false)} />
      <TextFormModal
        open={editing !== null}
        title={editing === 'vision' ? 'Edit Vision' : 'Edit Mission'}
        rows={6}
        initialValue={editing ? (homeContent[editing] ?? '') : ''}
        validate={editing === 'vision' ? homeContentValidator.vision : homeContentValidator.mission}
        onSubmit={saveText}
        onClose={() => setEditing(null)}
      />
    </div>
  )
}
