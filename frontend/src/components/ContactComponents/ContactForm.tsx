import { useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useCreateInquiryMutation } from '../../clients/inquiryApi'
import { useGetSpaServicesQuery } from '../../clients/spaServiceApi'
import { getErrorMessage } from '../../store'
import { validateInquiry, type InquiryForm } from '../../validators/inquiryValidator'
import { hasErrors, type FormErrors } from '../../validators/sharedValidator'
import { showAlert } from '../Shared/AlertDialog'
import AnimatedButton from '../Shared/AnimatedButton'
import CountryCodeSelect from './CountryCodeSelect'

const fieldClasses =
  'block w-full rounded-none border bg-white p-4 text-base text-[#212529] outline-none transition-shadow placeholder:text-[#6c757d] focus:border-[#e2d0ac] focus:shadow-[0_0_0_0.25rem_rgba(197,160,89,0.25)]'

function Field({ error, className = '', children }: { error?: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      {children}
      {error && <div className="mt-1 text-sm text-[#dc3545]">{error}</div>}
    </div>
  )
}

const borderFor = (error?: string) => (error ? 'border-[#dc3545]' : 'border-[#ced4da]')

/**
 * The contact form (POST /inquiries). A "Take Appointment" link from the gallery opens it with that service
 * chosen (?service=ID). After sending it shows the live site's "Message Sent!" message and empties itself.
 */
export default function ContactForm() {
  const [searchParams] = useSearchParams()
  const { data: services = [] } = useGetSpaServicesQuery()
  const [createInquiry, { isLoading }] = useCreateInquiryMutation()

  const [form, setForm] = useState<InquiryForm>(() => {
    const serviceId = Number(searchParams.get('service'))

    return { name: '', email: '', countryCode: '', phone: '', spaServiceId: serviceId > 0 ? serviceId : null, message: '' }
  })
  // Several countries share a dial code (+1), so the picker keeps the country itself.
  const [countryIso, setCountryIso] = useState('')
  const [errors, setErrors] = useState<FormErrors<InquiryForm>>({})
  // The honeypot: a field people never see. Bots fill every field, and the backend then saves nothing.
  const [website, setWebsite] = useState('')

  // A service from the link that no longer exists is simply not chosen.
  const chosenService = services.some((service) => service.spa_service_id === form.spaServiceId) ? form.spaServiceId : null

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const found = validateInquiry(form)
    setErrors(found)
    if (hasErrors(found)) {
      return
    }

    try {
      await createInquiry({
        name: form.name.trim(),
        email: form.email.trim(),
        country_code: form.countryCode,
        phone: form.phone.trim(),
        spa_service_id: chosenService,
        message: form.message.trim(),
        website,
      }).unwrap()
      setForm({ name: '', email: '', countryCode: '', phone: '', spaServiceId: null, message: '' })
      setCountryIso('')
      void showAlert({
        title: 'Message Sent!',
        text: (
          <>
            <div className="text-[40px]">💌</div>
            <p className="mt-2.5 text-lg text-mellis-pink">
              Thank you for reaching out to us.
              <br />
              Our team will get back to you shortly 🌷
            </p>
          </>
        ),
        background: '#fcf5f5',
        color: '#27252a',
        confirmButtonText: 'Okay ✨',
        confirmButtonColor: '#de968d',
      })
    } catch (error) {
      void showAlert({ icon: 'warning', title: 'Warning', text: getErrorMessage(error), confirmButtonText: 'OK', confirmButtonColor: '#f39c12' })
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="relative grid grid-cols-1 gap-4 md:grid-cols-2">
      <input
        type="text"
        name="website"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="absolute -left-2500 size-px opacity-0"
        aria-hidden="true"
      />

      <Field error={errors.name}>
        <input
          className={`${fieldClasses} ${borderFor(errors.name)}`}
          value={form.name}
          placeholder="Your Name"
          aria-label="Your Name"
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
      </Field>

      <Field error={errors.email}>
        <input
          type="email"
          className={`${fieldClasses} ${borderFor(errors.email)}`}
          value={form.email}
          placeholder="Enter email"
          aria-label="Email"
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
      </Field>

      <Field error={errors.countryCode}>
        <CountryCodeSelect
          value={countryIso}
          invalid={Boolean(errors.countryCode)}
          onChange={(country) => {
            setCountryIso(country.iso)
            setForm({ ...form, countryCode: country.code })
          }}
        />
      </Field>

      <Field error={errors.phone}>
        <input
          type="tel"
          className={`${fieldClasses} ${borderFor(errors.phone)}`}
          value={form.phone}
          placeholder="Phone number"
          aria-label="Phone number"
          onChange={(event) => setForm({ ...form, phone: event.target.value })}
        />
      </Field>

      <Field className="relative md:col-span-2">
        <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[#343a40]" />
        <select
          className={`${fieldClasses} cursor-pointer appearance-none pr-10 ${borderFor()}`}
          value={chosenService ?? ''}
          aria-label="Service"
          onChange={(event) => setForm({ ...form, spaServiceId: event.target.value === '' ? null : Number(event.target.value) })}
        >
          <option value="" disabled>
            Choose your service
          </option>
          {services.map((service) => (
            <option key={service.spa_service_id} value={service.spa_service_id}>
              {service.name}
            </option>
          ))}
        </select>
      </Field>

      <Field error={errors.message} className="md:col-span-2">
        <textarea
          rows={4}
          className={`${fieldClasses} ${borderFor(errors.message)}`}
          value={form.message}
          placeholder="Message"
          aria-label="Message"
          onChange={(event) => setForm({ ...form, message: event.target.value })}
        />
      </Field>

      <div className="text-right md:col-span-2">
        <AnimatedButton
          type="submit"
          disabled={isLoading}
          className="rounded-md border border-gold bg-gold px-12 py-4 text-base text-[#212529] hover:text-white"
        >
          {isLoading ? 'Sending...' : 'Send Message'}
        </AnimatedButton>
      </div>
    </form>
  )
}
