import type { GalleryImage } from '../../../types/galleryImageTypes'

interface GalleryCardProps {
  image: GalleryImage
  selected: boolean
  onToggle: () => void
}

/** One gallery image with its service name; the circle selects it for the bulk delete. */
export default function GalleryCard({ image, selected, onToggle }: GalleryCardProps) {
  return (
    <div
      className={`group relative overflow-hidden rounded-xl shadow-[0_4px_10px_rgba(200,150,200,0.2)] transition duration-300 hover:-translate-y-1 ${
        selected ? 'ring-3 ring-[#f9b8f7]' : ''
      }`}
    >
      <img src={image.image_url} alt={image.spa_service.name} className="block h-50 w-full object-cover" loading="lazy" />
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-3 pt-6 pb-2 font-semibold text-white">
        {image.spa_service.name}
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={selected}
        aria-label={selected ? 'Unselect image' : 'Select image'}
        className={`absolute top-2.5 right-2.5 flex size-5.5 cursor-pointer items-center justify-center rounded-full border-2 border-[#760374] text-xs font-bold text-[#760374] transition ${
          selected ? 'bg-[#f9b8f7]' : 'bg-white/80'
        }`}
      >
        {selected && '✔'}
      </button>
    </div>
  )
}
