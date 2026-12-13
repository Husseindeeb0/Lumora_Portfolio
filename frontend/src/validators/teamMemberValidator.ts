import { image, requiredText, type FormErrors } from './sharedValidator'

export interface TeamMemberForm {
  name: string
  role: string
  image: File | null
}

/** Mirrors StoreTeamMemberRequest (image required) and UpdateTeamMemberRequest. */
export function validateTeamMember(form: TeamMemberForm, isNew: boolean): FormErrors<TeamMemberForm> {
  return {
    name: requiredText(form.name, 'Member name', 100),
    role: requiredText(form.role, 'Job title', 100),
    image: image(form.image, 'Image', isNew),
  }
}
