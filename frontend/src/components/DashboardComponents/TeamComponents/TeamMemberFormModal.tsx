import { useState, type FormEvent } from 'react'
import Modal from '../../Shared/Modal'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import ImageFileInput from '../Shared/ImageFileInput'
import InputGroup from '../Shared/InputGroup'
import { useCreateTeamMemberMutation, useUpdateTeamMemberMutation } from '../../../clients/teamMemberApi'
import { getErrorMessage } from '../../../store'
import type { TeamMember } from '../../../types/teamMemberTypes'
import { hasErrors, type FormErrors } from '../../../validators/sharedValidator'
import { validateTeamMember, type TeamMemberForm } from '../../../validators/teamMemberValidator'

interface TeamMemberFormModalProps {
  open: boolean
  /** null = add a member, a member = edit it. */
  member: TeamMember | null
  onClose: () => void
}

const EMPTY_FORM: TeamMemberForm = { name: '', role: '', image: null }

export default function TeamMemberFormModal({ open, member, onClose }: TeamMemberFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={member ? 'Edit member' : 'Add member'}>
      <TeamMemberFormBody member={member} onClose={onClose} />
    </Modal>
  )
}

/** Mounted each time the window opens, so it starts from the member's current values. */
function TeamMemberFormBody({ member, onClose }: Omit<TeamMemberFormModalProps, 'open'>) {
  const [form, setForm] = useState<TeamMemberForm>(member ? { name: member.name, role: member.role, image: null } : EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors<TeamMemberForm>>({})
  const [createMember, { isLoading: isCreating }] = useCreateTeamMemberMutation()
  const [updateMember, { isLoading: isUpdating }] = useUpdateTeamMemberMutation()

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const formErrors = validateTeamMember(form, member === null)
    setErrors(formErrors)
    if (hasErrors(formErrors)) {
      return
    }

    try {
      if (member) {
        // PATCH: only what changed is sent.
        await updateMember({
          team_member_id: member.team_member_id,
          name: form.name !== member.name ? form.name : undefined,
          role: form.role !== member.role ? form.role : undefined,
          image: form.image ?? undefined,
        }).unwrap()
        showSuccess('Member updated')
      } else {
        await createMember({ name: form.name, role: form.role, image: form.image! }).unwrap()
        showSuccess('Member added')
      }
      onClose()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const isSaving = isCreating || isUpdating

  return (
    <form onSubmit={handleSubmit} noValidate>
      <InputGroup label="Member Name" error={errors.name}>
        <input className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
      </InputGroup>
      <InputGroup label="Job Title" error={errors.role}>
        <input className="form-control" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} />
      </InputGroup>
      {member && (
        <div className="mb-3">
          <div className="form-label">Current Image</div>
          <img loading="lazy" src={member.image_url} alt={member.name} className="h-37.5 rounded-lg object-cover" />
        </div>
      )}
      <InputGroup label={member ? 'New Image' : 'Image'} error={errors.image}>
        <ImageFileInput onChange={(image) => setForm({ ...form, image })} />
      </InputGroup>
      <small className="-mt-2 mb-3 block text-[#6c757d]">
        Recommended size: 800 × 1000 px (portrait).{member && ' Leave empty to keep current image.'}
      </small>
      <div className="-mx-4 -mb-4 flex justify-end gap-2 border-t border-[#dee2e6] p-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        <button type="submit" className="btn btn-success" disabled={isSaving}>
          {isSaving ? 'Saving...' : member ? 'Save changes' : 'Add'}
        </button>
      </div>
    </form>
  )
}
