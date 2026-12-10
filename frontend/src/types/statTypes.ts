export type StatKey = 'skilled_therapists' | 'personalized_experiences' | 'beauty_categories' | 'premium_brands'

/** StatResource. */
export interface Stat {
  key: StatKey
  value: number
}

/** PUT /stats (UpdateStatsData): all four values together. */
export type UpdateStatsRequest = Record<StatKey, number>
