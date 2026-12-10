import { useState, type FormEvent } from 'react'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import { useGetHomeContentQuery, useUpdateHomeContentMutation } from '../../../clients/homeContentApi'
import { getErrorMessage } from '../../../store'
import { homeContentValidator } from '../../../validators/homeContentValidator'

/** The title above the services section of the homepage (a field of home_contents). */
export default function ServicesSectionSettings() {
  const { data: homeContent } = useGetHomeContentQuery()

  return (
    <div className="mb-6 overflow-hidden rounded-[18px] bg-white shadow-[0_4px_10px_rgba(200,150,200,0.15)] md:w-2/3">
      <div className="bg-lumora-pink px-4 py-2.5 font-bold text-white">Services Section Settings</div>
      {homeContent ? (
        // A new saved title remounts the form with it.
        <SectionTitleForm key={homeContent.services_section_title} savedTitle={homeContent.services_section_title} />
      ) : (
        <p className="p-4 text-[#888]">Loading...</p>
      )}
    </div>
  )
}

function SectionTitleForm({ savedTitle }: { savedTitle: string }) {
  const [updateHomeContent, { isLoading }] = useUpdateHomeContentMutation()
  const [title, setTitle] = useState(savedTitle)
  const [error, setError] = useState<string>()

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const titleError = homeContentValidator.servicesSectionTitle(title)
    setError(titleError)
    if (titleError) {
      return
    }

    try {
      await updateHomeContent({ services_section_title: title }).unwrap()
      showSuccess('Title updated')
    } catch (requestError) {
      showError(getErrorMessage(requestError))
    }
  }

  return (
    <form className="p-4" onSubmit={handleSubmit} noValidate>
      <label className="form-label font-semibold" htmlFor="servicesSectionTitle">
        Section Title
      </label>
      <input id="servicesSectionTitle" className="form-control" value={title} onChange={(event) => setTitle(event.target.value)} />
      {error && <div className="form-error">{error}</div>}
      <small className="mt-1 mb-3 block text-[#6c757d]">This title appears above the services section on the front page.</small>
      <button type="submit" className="btn btn-primary" disabled={isLoading}>
        {isLoading ? 'Saving...' : 'Update Title'}
      </button>
    </form>
  )
}
