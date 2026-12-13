import { useState } from 'react'
import { ImageOff, Upload } from 'lucide-react'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import ImageFileInput from '../Shared/ImageFileInput'
import { useGetHomeContentQuery, useUpdateHomeContentMutation } from '../../../clients/homeContentApi'
import { getErrorMessage } from '../../../store'
import { homeContentValidator } from '../../../validators/homeContentValidator'

/** The wide background image behind the extra services section of the homepage (new: not on the live dashboard). */
export default function ExtraServicesBackgroundCard() {
  const { data: homeContent } = useGetHomeContentQuery()
  const [updateHomeContent, { isLoading }] = useUpdateHomeContentMutation()
  const [file, setFile] = useState<File | null>(null)
  const [inputKey, setInputKey] = useState(0)
  const [error, setError] = useState<string>()

  const handleUpload = async () => {
    const fileError = homeContentValidator.extraServicesBackground(file)
    setError(fileError)
    if (fileError || !file) {
      return
    }
    try {
      await updateHomeContent({ extra_services_background: file }).unwrap()
      setFile(null)
      setInputKey((key) => key + 1)
      showSuccess('Background updated')
    } catch (requestError) {
      showError(getErrorMessage(requestError))
    }
  }

  return (
    <div className="info-card">
      <h5 className="info-card-title">Extra Services Background</h5>
      {homeContent?.extra_services_background_url ? (
        <img loading="lazy" src={homeContent.extra_services_background_url} alt="Extra services background" className="mb-3 h-40 w-full rounded-[10px] object-cover" />
      ) : (
        <div className="mb-3 flex h-40 flex-col items-center justify-center gap-1 rounded-[10px] border-2 border-dashed border-[#e3c6d8] text-sm text-[#999]">
          <ImageOff size={24} /> No background yet
        </div>
      )}
      <ImageFileInput key={inputKey} onChange={setFile} />
      <small className="mt-1 text-[#6c757d]">Recommended size: 1920 × 1080 px (wide); it covers the full width of the section.</small>
      {error && <div className="form-error">{error}</div>}
      <button type="button" className="btn btn-primary mt-3 self-center" onClick={handleUpload} disabled={isLoading}>
        <Upload size={16} /> {isLoading ? 'Uploading...' : 'Update Background'}
      </button>
    </div>
  )
}
