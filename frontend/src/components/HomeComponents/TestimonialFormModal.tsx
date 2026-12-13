import { useState, type FormEvent, type ReactNode } from 'react'
import { useCreateTestimonialMutation } from '../../clients/testimonialApi'
import { getErrorMessage } from '../../store'
import { hasErrors, type FormErrors } from '../../validators/sharedValidator'
import { TESTIMONIAL_ROLES, testimonialRole, validateTestimonial, type TestimonialForm } from '../../validators/testimonialValidator'
import { showAlert } from '../Shared/AlertDialog'
import Modal from '../Shared/Modal'

const EMPTY_FORM: TestimonialForm = { name: '', role: '', customRole: '', message: '', rating: 5, image: null }
const RATINGS = [5, 4, 3, 2, 1]
const fieldClasses = 'block w-full rounded-md border border-gold-light bg-white px-3 py-1.5 text-base text-[#212529] outline-none transition-shadow focus:shadow-[0_0_0_0.25rem_rgba(197,160,89,0.25)]'

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div className="mb-3">
      <label className="mb-1 inline-block text-gold">{label}</label>
      {children}
      {error && <div className="mt-1 text-sm text-[#dc3545]">{error}</div>}
    </div>
  )
}

/** The form. It mounts only while the window is open, so each opening starts empty. */
function TestimonialFormBody({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<TestimonialForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors<TestimonialForm>>({})
  // The honeypot: a field people never see. Bots fill every field, and the backend then saves nothing.
  const [website, setWebsite] = useState('')
  const [createTestimonial, { isLoading }] = useCreateTestimonialMutation()

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const found = validateTestimonial(form)
    setErrors(found)
    if (hasErrors(found)) {
      return
    }

    try {
      await createTestimonial({
        name: form.name.trim(),
        role: testimonialRole(form),
        message: form.message.trim(),
        rating: form.rating,
        image: form.image ?? undefined,
        website,
      }).unwrap()
      onClose()
      // The live site's thank-you message (SweetAlert2 there).
      void showAlert({
        title: 'Thanks!',
        text: (
          <p className="mt-2.5 text-lg text-mellis-pink">
            We value your experience
            <br /> waiting you for more 🌷
          </p>
        ),
        background: '#fcf5f5',
        color: '#27252a',
        confirmButtonText: 'Deal',
        confirmButtonColor: '#de968d',
      })
    } catch (error) {
      void showAlert({ icon: 'warning', title: 'Warning', text: getErrorMessage(error), confirmButtonText: 'OK', confirmButtonColor: '#f39c12' })
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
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

      <div className="grid grid-cols-1 gap-x-5 md:grid-cols-2">
        <Field label="Your Name" error={errors.name}>
          <input className={fieldClasses} value={form.name} placeholder="Enter your name" onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </Field>

        <Field label="Who are you?" error={errors.role ?? errors.customRole}>
          <select className={fieldClasses} value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="" disabled>
              Select your role
            </option>
            {TESTIMONIAL_ROLES.map((role) => (
              <option key={role} value={role}>
                {role === 'Other' ? 'Other (write below)' : role}
              </option>
            ))}
          </select>
          {form.role === 'Other' && (
            <input
              className={`${fieldClasses} mt-2`}
              value={form.customRole}
              placeholder="Write your own role"
              onChange={(event) => setForm({ ...form, customRole: event.target.value })}
            />
          )}
        </Field>
      </div>

      <Field label="Your Testimonial" error={errors.message}>
        <textarea
          className={fieldClasses}
          rows={3}
          value={form.message}
          placeholder="Share your experience..."
          onChange={(event) => setForm({ ...form, message: event.target.value })}
        />
      </Field>

      <div className="grid grid-cols-1 gap-x-5 md:grid-cols-2">
        <Field label="Upload Your Photo (optional)" error={errors.image}>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={`${fieldClasses} file:mr-3 file:border-0 file:bg-cream file:px-3 file:py-1`}
            onChange={(event) => setForm({ ...form, image: event.target.files?.[0] ?? null })}
          />
          <small className="text-[#6c757d]">If you don't upload, a default image will be used.</small>
        </Field>

        <Field label="Rating" error={errors.rating}>
          <select className={fieldClasses} value={form.rating} onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}>
            {RATINGS.map((rating) => (
              <option key={rating} value={rating}>
                {'★'.repeat(rating)}
                {'☆'.repeat(5 - rating)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full cursor-pointer rounded-md bg-gold p-3 font-semibold text-white transition-colors duration-300 hover:bg-gold-light disabled:opacity-65"
      >
        {isLoading ? 'Sending...' : 'Submit Testimonial'}
      </button>
    </form>
  )
}

/** The live site's "Share Your Experience" window. Every testimonial waits for an admin's approval. */
export default function TestimonialFormModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      centered
      size="lg"
      title="Share Your Experience"
      headerStyle={{ borderBottom: '2px solid #c5a059' }}
      titleStyle={{ color: '#c5a059', fontWeight: 700 }}
      contentClassName="font-poppins rounded-lg border-0 shadow-lg"
    >
      <TestimonialFormBody onClose={onClose} />
    </Modal>
  )
}
