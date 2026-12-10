import { useState, type FormEvent } from 'react'
import Modal from '../../Shared/Modal'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import { useUpdateAdminMutation } from '../../../clients/adminApi'
import { getErrorMessage } from '../../../store'
import type { CreateAdminRequest } from '../../../types/adminTypes'
import type { CurrentAdmin } from '../../../types/authTypes'
import { hasErrors, type FormErrors } from '../../../validators/sharedValidator'
import { validateUpdateAdmin } from '../../../validators/adminValidator'

interface ProfileModalProps {
  open: boolean
  admin: CurrentAdmin
  onClose: () => void
}

/** "My Profile" from the navbar: the logged-in admin edits their own account (same PATCH as the Users page). */
export default function ProfileModal({ open, admin, onClose }: ProfileModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="My Profile"
      centered
      contentClassName="rounded-[20px]! overflow-hidden"
      headerStyle={{ background: '#fce4ec', borderBottom: 'none' }}
      titleStyle={{ color: '#de96c0', fontWeight: 700 }}
    >
      <ProfileForm admin={admin} onClose={onClose} />
    </Modal>
  )
}

/** Mounted each time the window opens, so it starts from the admin's current name and email. */
function ProfileForm({ admin, onClose }: Omit<ProfileModalProps, 'open'>) {
  const [form, setForm] = useState<CreateAdminRequest>({ name: admin.name, email: admin.email, password: '' })
  const [errors, setErrors] = useState<FormErrors<CreateAdminRequest>>({})
  const [updateAdmin, { isLoading }] = useUpdateAdminMutation()

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const formErrors = validateUpdateAdmin(form)
    setErrors(formErrors)
    if (hasErrors(formErrors)) {
      return
    }

    try {
      await updateAdmin({
        admin_id: admin.admin_id,
        name: form.name,
        email: form.email,
        // Not sent = keep the current password.
        password: form.password === '' ? undefined : form.password,
      }).unwrap()
      onClose()
      showSuccess('Profile updated')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const inputClass = 'form-control rounded-[10px]!'

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-3">
        <label className="form-label">Name</label>
        <input
          className={inputClass}
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
        {errors.name && <div className="form-error">{errors.name}</div>}
      </div>
      <div className="mb-3">
        <label className="form-label">Email</label>
        <input
          type="email"
          className={inputClass}
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
        {errors.email && <div className="form-error">{errors.email}</div>}
      </div>
      <div className="mb-3">
        <label className="form-label">Password</label>
        <input
          type="password"
          className={inputClass}
          placeholder="••••••••"
          autoComplete="new-password"
          value={form.password}
          onChange={(event) => setForm({ ...form, password: event.target.value })}
        />
        {errors.password && <div className="form-error">{errors.password}</div>}
      </div>
      <button
        type="submit"
        disabled={isLoading}
        className="btn w-full rounded-[10px]! text-white"
        style={{ background: '#de96c0' }}
      >
        {isLoading ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  )
}
