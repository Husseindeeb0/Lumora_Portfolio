import { useGetHomePageQuery } from '../../clients/homeApi'
import AnimatedButton from '../Shared/AnimatedButton'

/**
 * "Get to know us": the about photo on the left (on a cream block, with a gold flower at its corner); the
 * about text and a "Discover more" button on the right.
 */
export default function WelcomeSection() {
  const { content } = useGetHomePageQuery(undefined, { selectFromResult: ({ data }) => ({ content: data?.content }) })

  return (
    <section className="relative z-1 pt-5 pb-12.5">
      <div className="site-container">
        <div className="grid grid-cols-1 items-start gap-y-16 md:gap-y-30 min-[1200px]:grid-cols-2">
          <div className="relative mx-auto w-full max-w-150 min-[1200px]:mr-17.5 min-[1200px]:ml-0 min-[1200px]:w-auto min-[1200px]:max-w-none">
            <div className="relative z-1">
              {/* The cream block behind the photo, pushed down and to the right. */}
              <div className="absolute -top-17.5 -right-17.5 -bottom-17.5 left-17.5 -z-1 hidden bg-cream md:block" />
              {content?.about_image_url ? (
                <img loading="lazy" src={content.about_image_url} alt="About Lumora" className="mx-auto block w-[90%] rounded-xl md:w-full md:rounded-none" />
              ) : (
                <div className="aspect-4/3 w-full bg-cream" />
              )}
              <img
                loading="lazy"
                src="/images/welcome-shape.webp"
                alt=""
                className="absolute -top-18 -left-23.25 -z-1 hidden w-auto md:block"
              />
            </div>
          </div>

          <div className="relative text-center min-[1200px]:-top-12.5 min-[1200px]:ml-17.5 min-[1200px]:text-left">
            <div className="mb-9.5">
              <span className="inline-block text-base leading-4 font-semibold tracking-[2px] text-gold uppercase">Get to know us</span>
              <h2 className="mt-1.25 text-[22px] leading-[1.3] text-ink! sm:text-[30px] sm:leading-10 min-[992px]:text-[44px] min-[992px]:leading-12.25">
                Welcome to the <br className="hidden sm:block" />
                Beauty & Spa Center
              </h2>
            </div>
            {content?.about_text && <p className="leading-[1.8] whitespace-pre-line text-[#555] min-[1200px]:text-[#757575]">{content.about_text}</p>}
            <div className="mt-10.25">
              <AnimatedButton
                to="/services"
                className="rounded-full bg-gold px-10 py-3.75 font-semibold text-white hover:text-white hover:shadow-[0_10px_30px_rgba(197,160,89,0.4)]"
              >
                Discover more
              </AnimatedButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
