import { useState } from 'react'
import { ImageOff, Upload } from 'lucide-react'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import ImageFileInput from '../Shared/ImageFileInput'
import { useUpdatePageBannerMutation } from '../../../clients/pageBannerApi'
import { getErrorMessage } from '../../../store'
import type { PageBanner } from '../../../types/pageBannerTypes'
import { validatePageBanner } from '../../../validators/pageBannerValidator'

/** One page: its title, the current banner and a file input to replace it. */
export default function PageBannerRow({ banner }: { banner: PageBanner }) {
  const [file, setFile] = useState<File | null>(null)
  const [inputKey, setInputKey] = useState(0)
  const [error, setError] = useState<string>()
  const [updateBanner, { isLoading }] = useUpdatePageBannerMutation()

  const handleUpload = async () => {
    const fileError = validatePageBanner(file)
    setError(fileError)
    if (fileError || !file) {
      return
    }

    try {
      await updateBanner({ key: banner.key, image: file }).unwrap()
      setFile(null)
      setInputKey((key) => key + 1)
      showSuccess('Banner updated')
    } catch (requestError) {
      showError(getErrorMessage(requestError))
    }
  }

  return (
    <tr>
      <td className="font-bold">{banner.title}</td>
      <td>
        {banner.image_url ? (
          <img loading="lazy" src={banner.image_url} alt={banner.title} className="h-27.5 w-55 rounded-lg object-cover" />
        ) : (
          <div className="flex h-27.5 w-55 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-[#e3c6d8] text-sm text-[#999]">
            <ImageOff size={22} /> No banner yet
          </div>
        )}
      </td>
      <td>
        <div className="flex flex-col gap-2">
          <ImageFileInput key={inputKey} onChange={setFile} />
          <small className="-mt-1 text-[#6c757d]">Recommended size: 1920 × 600 px (a wide strip).</small>
          {error && <div className="form-error mt-0!">{error}</div>}
          <button type="button" className="btn btn-primary self-start" onClick={handleUpload} disabled={isLoading}>
            <Upload size={16} /> {isLoading ? 'Uploading...' : 'Update Banner'}
          </button>
        </div>
      </td>
    </tr>
  )
}
