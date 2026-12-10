import { useState } from 'react'
import { Images } from 'lucide-react'
import AddGalleryImagesModal from '../../../components/DashboardComponents/GalleryComponents/AddGalleryImagesModal'
import GalleryCard from '../../../components/DashboardComponents/GalleryComponents/GalleryCard'
import PageHeader from '../../../components/DashboardComponents/Shared/PageHeader'
import { confirmDelete, showAlert, showError, showSuccess } from '../../../components/Shared/AlertDialog'
import { useDeleteGalleryImageMutation, useGetGalleryImagesQuery } from '../../../clients/galleryImageApi'
import { getErrorMessage } from '../../../store'

export default function Gallery() {
  const { data: images, isLoading } = useGetGalleryImagesQuery()
  const [deleteImage] = useDeleteGalleryImageMutation()
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [addOpen, setAddOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const toggle = (id: number) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((selectedId) => selectedId !== id) : [...ids, id]))

  /** The backend deletes one image per request, so the selected ones are deleted one after the other. */
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) {
      showAlert({ icon: 'info', title: 'No Selection', text: 'Please select at least one image.' })
      return
    }

    if (!(await confirmDelete(`You are about to delete ${selectedIds.length} image(s).`))) {
      return
    }

    setIsDeleting(true)
    const failed: number[] = []
    let lastError = ''
    for (const id of selectedIds) {
      try {
        await deleteImage(id).unwrap()
      } catch (error) {
        failed.push(id)
        lastError = getErrorMessage(error)
      }
    }
    setIsDeleting(false)
    setSelectedIds(failed)

    if (failed.length === 0) {
      showSuccess('Deleted!')
    } else {
      showError(`${failed.length} image(s) could not be deleted. ${lastError}`)
    }
  }

  return (
    <div>
      <PageHeader title="Gallery" icon={Images} />

      <div className="mb-3 flex justify-end gap-2">
        <button type="button" className="btn btn-success" onClick={() => setAddOpen(true)}>
          Add
        </button>
        <button type="button" className="btn btn-danger" onClick={handleBulkDelete} disabled={isDeleting}>
          {isDeleting ? 'Deleting...' : selectedIds.length > 0 ? `Delete (${selectedIds.length})` : 'Delete'}
        </button>
      </div>

      {isLoading && <p className="text-center text-[#888]">Loading...</p>}
      {images?.length === 0 && <p className="text-center text-[#888]">No images yet.</p>}
      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-[15px]">
        {images?.map((image) => (
          <GalleryCard
            key={image.gallery_image_id}
            image={image}
            selected={selectedIds.includes(image.gallery_image_id)}
            onToggle={() => toggle(image.gallery_image_id)}
          />
        ))}
      </div>

      <AddGalleryImagesModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
