import { useRef, useState, type FormEvent } from 'react'
import { ChevronLeft, ChevronRight, RefreshCw, Trash } from 'lucide-react'
import Modal from '../../Shared/Modal'
import { confirmDelete, showError, showSuccess } from '../../Shared/AlertDialog'
import ImageFileInput from '../Shared/ImageFileInput'
import {
  useCreateSliderMutation,
  useDeleteSliderMutation,
  useGetSlidersQuery,
  useReorderSlidersMutation,
  useUpdateSliderMutation,
} from '../../../clients/sliderApi'
import { getErrorMessage } from '../../../store'
import type { Slider, SliderType } from '../../../types/sliderTypes'
import { validateSliderImage } from '../../../validators/sliderValidator'

/** The homepage slider images of one type (desktop or mobile), in their order. */
export default function SlidersTab({ type }: { type: SliderType }) {
  const { data: sliders = [], isLoading } = useGetSlidersQuery(type)
  const [createSlider, { isLoading: isCreating }] = useCreateSliderMutation()
  const [updateSlider] = useUpdateSliderMutation()
  const [reorderSliders, { isLoading: isReordering }] = useReorderSlidersMutation()
  const [deleteSlider] = useDeleteSliderMutation()
  const [addOpen, setAddOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string>()
  // One hidden file input, used by "replace" on any slider.
  const replaceInput = useRef<HTMLInputElement>(null)
  const [replacing, setReplacing] = useState<Slider | null>(null)

  const ids = sliders.map((slider) => slider.slider_id)
  const isMobile = type === 'mobile'

  const openAdd = () => {
    setFile(null)
    setError(undefined)
    setAddOpen(true)
  }

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault()
    const fileError = validateSliderImage(file)
    setError(fileError)
    if (fileError || !file) {
      return
    }
    try {
      await createSlider({ type, image: file }).unwrap()
      setAddOpen(false)
      showSuccess('Slider added')
    } catch (requestError) {
      // e.g. 409 when the maximum number of sliders is reached.
      showError(getErrorMessage(requestError))
    }
  }

  const handleReplace = async (image: File | null) => {
    const slider = replacing
    setReplacing(null)
    if (!slider || !image) {
      return
    }
    const fileError = validateSliderImage(image)
    if (fileError) {
      showError(fileError)
      return
    }
    try {
      await updateSlider({ slider_id: slider.slider_id, image }).unwrap()
      showSuccess('Slider replaced')
    } catch (requestError) {
      showError(getErrorMessage(requestError))
    }
  }

  const move = async (index: number, offset: -1 | 1) => {
    const newIds = [...ids]
    ;[newIds[index], newIds[index + offset]] = [newIds[index + offset], newIds[index]]
    try {
      await reorderSliders({ type, ids: newIds }).unwrap()
    } catch (requestError) {
      showError(getErrorMessage(requestError))
    }
  }

  const handleDelete = async (slider: Slider) => {
    if (!(await confirmDelete('This slider image will be deleted.'))) {
      return
    }
    try {
      await deleteSlider(slider.slider_id).unwrap()
      showSuccess('Deleted!')
    } catch (requestError) {
      showError(getErrorMessage(requestError))
    }
  }

  const iconButton =
    'flex size-8 cursor-pointer items-center justify-center rounded-lg bg-white/85 text-[#7a3dc2] shadow-[0_2px_6px_rgba(0,0,0,0.12)] transition hover:bg-white disabled:cursor-default disabled:opacity-40'

  return (
    <div>
      <div className="mb-5 flex justify-end">
        <button type="button" className="btn btn-success" onClick={openAdd}>
          {isMobile ? '+ Add Mobile Slider' : '+ Add Slider'}
        </button>
      </div>

      {isLoading && <p className="text-center text-[#888]">Loading...</p>}
      {!isLoading && sliders.length === 0 && <p className="text-center text-[#888]">No sliders yet.</p>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-5">
        {sliders.map((slider, index) => (
          <div
            key={slider.slider_id}
            className="relative mx-auto aspect-square w-full max-w-45 overflow-hidden rounded-[14px] shadow-[0_14px_34px_rgba(28,18,60,0.06)] transition duration-200 hover:-translate-y-1.5"
          >
            <img loading="lazy" src={slider.image_url} alt={`Slider ${index + 1}`} className="size-full rounded-[14px] object-cover" />
            <div className="absolute top-2 right-2 flex gap-1.5">
              <button
                type="button"
                className={iconButton}
                title="Replace image"
                aria-label="Replace image"
                onClick={() => {
                  setReplacing(slider)
                  replaceInput.current?.click()
                }}
              >
                <RefreshCw size={14} />
              </button>
              <button type="button" className={`${iconButton} text-[#d04848]!`} title="Delete" aria-label="Delete" onClick={() => handleDelete(slider)}>
                <Trash size={14} />
              </button>
            </div>
            <div className="absolute inset-x-2 bottom-2 flex items-center justify-between">
              <button type="button" className={iconButton} disabled={index === 0 || isReordering} onClick={() => move(index, -1)} aria-label="Move left">
                <ChevronLeft size={16} />
              </button>
              <span className="rounded-full bg-white/85 px-2 text-xs font-bold text-[#7a3dc2]">{index + 1}</span>
              <button
                type="button"
                className={iconButton}
                disabled={index === sliders.length - 1 || isReordering}
                onClick={() => move(index, 1)}
                aria-label="Move right"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <input
        ref={replaceInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          void handleReplace(event.target.files?.[0] ?? null)
          event.target.value = ''
        }}
      />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title={isMobile ? 'Add Mobile Slider' : 'Add Slider'} centered>
        <form onSubmit={handleAdd} noValidate>
          <label className="form-label font-semibold">Image</label>
          <ImageFileInput key={String(addOpen)} onChange={setFile} />
          <small className="text-[#6c757d]">
            {isMobile ? 'Recommended size: 1080 × 1920 px (tall, for phones).' : 'Recommended size: 1920 × 1080 px (wide); it covers the full width of the screen.'}
          </small>
          {error && <div className="form-error">{error}</div>}
          <button type="submit" className="btn btn-primary mt-3 w-full" disabled={isCreating}>
            {isCreating ? 'Uploading...' : 'Add'}
          </button>
        </form>
      </Modal>
    </div>
  )
}
