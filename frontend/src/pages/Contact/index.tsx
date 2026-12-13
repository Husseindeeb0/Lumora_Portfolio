import ContactForm from '../../components/ContactComponents/ContactForm'
import ContactMap from '../../components/ContactComponents/ContactMap'
import PageBanner from '../../components/Shared/PageBanner'

/** The contact page: the contact banner, then the map on the left and the form card on the right. */
export default function Contact() {
  return (
    <>
      <PageBanner bannerKey="contact" className="mb-0" />

      <div className="py-12">
        <div className="site-container py-12">
          <div className="mb-6 text-center">
            <h2 className="mb-2 text-[calc(1.325rem+0.9vw)] font-bold min-[1200px]:text-[2rem]">Get in Touch</h2>
            <p className="text-[#6c757d]">Whether you have a question or experience, we're here to help.</p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 min-[992px]:grid-cols-2">
            <ContactMap />

            <div className="h-full bg-cream p-12">
              <div className="mb-4 inline-block bg-gold-light px-2 py-1 text-white uppercase">Contact</div>
              <h1 className="mb-6 text-[calc(1.375rem+1.5vw)] leading-[1.2] min-[1200px]:text-[2.5rem]">Never hesitate to reach us!</h1>
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
