import type { GalleryImage } from '../../types/galleryImageTypes'
import AnimatedButton from '../Shared/AnimatedButton'

/**
 * One gallery photo ("service-item" on the live site): darkened, with its service name and a white box with
 * "Take Appointment". On hover the photo rises 40 px. The button opens the contact form with this service
 * already chosen.
 */
export default function GalleryCard({ image }: { image: GalleryImage }) {
  return (
    <div className="group relative">
      <img
        loading="lazy"
        src={image.image_url}
        alt={image.spa_service.name}
        className="relative mt-10 h-62.5 w-full rounded-[10px] object-cover transition-[margin] duration-500 group-hover:mt-0"
      />
      <div className="absolute inset-0 z-1 flex flex-col items-center justify-end bg-[rgba(33,30,28,0.5)] text-center transition-all duration-500">
        <h4 className="mb-2 px-4 font-medium text-white!">{image.spa_service.name}</h4>
        <div className="w-full bg-white p-6 text-center">
          <AnimatedButton
            to={`/contact?service=${image.spa_service.spa_service_id}`}
            className="rounded-md bg-gold px-3 py-1.5 text-[#212529] hover:text-white"
          >
            Take Appointment
          </AnimatedButton>
        </div>
      </div>
    </div>
  )
}
