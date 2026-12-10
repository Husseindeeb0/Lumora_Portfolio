/** The Weekday enum of the backend: 1 = Monday ... 7 = Sunday. */
export const WEEKDAYS = [
  { day: 1, name: 'Monday' },
  { day: 2, name: 'Tuesday' },
  { day: 3, name: 'Wednesday' },
  { day: 4, name: 'Thursday' },
  { day: 5, name: 'Friday' },
  { day: 6, name: 'Saturday' },
  { day: 7, name: 'Sunday' },
] as const

/** WorkingHourResource. Times are "HH:MM". */
export interface WorkingHour {
  working_hour_id: number
  day: number
  opens_at: string
  closes_at: string
}

/** POST /working-hours (WorkingHourData). */
export interface CreateWorkingHourRequest {
  day: number
  opens_at: string
  closes_at: string
}

/** PUT /working-hours/{id} (WorkingHourData). */
export interface UpdateWorkingHourRequest extends CreateWorkingHourRequest {
  working_hour_id: number
}
