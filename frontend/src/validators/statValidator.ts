import type { StatKey } from '../types/statTypes'
import type { FormErrors } from './sharedValidator'

export type StatsForm = Record<StatKey, string>

/** Mirrors UpdateStatsRequest: whole numbers from 0 to 1,000,000. */
export function validateStats(form: StatsForm): FormErrors<StatsForm> {
  const errors: FormErrors<StatsForm> = {}

  for (const [key, value] of Object.entries(form) as [StatKey, string][]) {
    const number = Number(value)
    if (value.trim() === '' || !Number.isInteger(number) || number < 0 || number > 1_000_000) {
      errors[key] = 'Enter a whole number from 0 to 1,000,000.'
    }
  }

  return errors
}
