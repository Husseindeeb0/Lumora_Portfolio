import type { CreateWorkingHourRequest } from '../types/workingHourTypes'

/** Mirrors StoreWorkingHourRequest / UpdateWorkingHourRequest: a day and closes after opens. */
export function validateWorkingHour(form: CreateWorkingHourRequest): string | undefined {
  if (!form.day) {
    return 'Select a day.'
  }

  if (!form.opens_at || !form.closes_at) {
    return 'Enter the start and end time.'
  }

  return form.closes_at > form.opens_at ? undefined : 'The closing time must be after the opening time.'
}
