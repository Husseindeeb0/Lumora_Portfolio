import { useGetGalleryImagesQuery } from '../../clients/galleryImageApi'
import GalleryCard from '../../components/GalleryComponents/GalleryCard'
import Carousel from '../../components/Shared/Carousel'
import GradientTitle from '../../components/Shared/GradientTitle'
import PageBanner from '../../components/Shared/PageBanner'

/** The gallery: the gallery banner, the gold title and every photo in a carousel across the whole width. */
export default function Gallery() {
  // GET /gallery-images is cached by the backend; RTK Query keeps it while the page is open.
  const { data: images = [], isLoading } = useGetGalleryImagesQuery()

  return (
    <>
      <PageBanner bannerKey="gallery" className="mb-0" />

      <div className="my-4 py-4">
        <div className="mx-auto mb-6 max-w-2xl px-3 text-center">
          <GradientTitle>A Glimpse Into Our Serenity</GradientTitle>
        </div>

        {!isLoading && images.length === 0 && <p className="py-10 text-center">Our gallery will be shown here soon.</p>}

        <Carousel
          items={images}
          getKey={(image) => image.gallery_image_id}
          renderItem={(image) => <GalleryCard image={image} />}
          perView={{ 0: 1, 768: 2, 992: 3 }}
          gap={25}
          autoplayMs={4000}
        />
      </div>
    </>
  )
}
