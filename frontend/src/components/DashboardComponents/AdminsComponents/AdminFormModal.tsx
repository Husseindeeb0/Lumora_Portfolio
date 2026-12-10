import { useState, type FormEvent } from 'react'
import Modal from '../../Shared/Modal'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import { useCreateAdminMutation, useUpdateAdminMutation } from '../../../clients/adminApi'
import { getErrorMessage } from '../../../store'
import type { Admin, CreateAdminRequest } from '../../../types/adminTypes'
import { validateCreateAdmin, validateUpdateAdmin } from '../../../validators/adminValidator'
import { hasErrors, type FormErrors } from '../../../validators/sharedValidator'

interface AdminFormModalProps {
  open: boolean
  /** null = "Add Admin", an admin = "Edit Admin". */
  admin: Admin | null
  onClose: () => void
}

const EMPTY_FORM: CreateAdminRequest = { name: '', email: '', password: '' }

export default function AdminFormModal({ open, admin, onClose }: AdminFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={admin ? 'Edit Admin' : 'Add Admin'}>
      <AdminForm admin={admin} onClose={onClose} />
    </Modal>
  )
}

/** Mounted each time the window opens, so it starts from the admin's current values. */
function AdminForm({ admin, onClose }: Omit<AdminFormModalProps, 'open'>) {
  const [form, setForm] = useState<CreateAdminRequest>(admin ? { name: admin.name, email: admin.email, password: '' } : EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors<CreateAdminRequest>>({})
  const [createAdmin, { isLoading: isCreating }] = useCreateAdminMutation()
  const [updateAdmin, { isLoading: isUpdating }] = useUpdateAdminMutation()

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const formErrors = admin ? validateUpdateAdmin(form) : validateCreateAdmin(form)
    setErrors(formErrors)
    if (hasErrors(formErrors)) {
      return
    }

    try {
      if (admin) {
        await updateAdmin({
          admin_id: admin.admin_id,
          name: form.name,
          email: form.email,
          // Not sent = keep the current password.
          password: form.password === '' ? undefined : form.password,
        }).unwrap()
        showSuccess('Admin updated')
      } else {
        await createAdmin(form).unwrap()
        showSuccess('Admin created')
      }
      onClose()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const field = (key: keyof CreateAdminRequest, label: string, type = 'text') => (
    <div className="mb-3">
      <label className="form-label font-semibold">{label}</label>
      <input
        type={type}
        className="form-control"
        autoComplete={type === 'password' ? 'new-password' : 'off'}
        value={form[key]}
        onChange={(event) => setForm({ ...form, [key]: event.target.value })}
      />
      {errors[key] && <div className="form-error">{errors[key]}</div>}
    </div>
  )

  return (
    <form onSubmit={handleSubmit} noValidate>
      {field('name', 'Full Name')}
      {field('email', 'Email', 'email')}
      {field('password', admin ? 'New Password (leave blank to keep current)' : 'Password', 'password')}
      <div className="-mx-4 -mb-4 flex justify-end gap-2 border-t border-[#dee2e6] p-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        {admin ? (
          <button type="submit" className="btn btn-success" disabled={isUpdating}>
            Save changes
          </button>
        ) : (
          <button type="submit" className="btn btn-danger" disabled={isCreating}>
            Create Admin
          </button>
        )}
      </div>
    </form>
  )
}
