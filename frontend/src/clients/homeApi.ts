import { api } from '../store'
import type { HomePage } from '../types/homeTypes'

/** HomeController: the public homepage in one request (used by the public site, not the dashboard). */
export const homeApi = api.injectEndpoints({
  endpoints: (build) => ({
    getHomePage: build.query<HomePage, void>({
      query: () => 'home',
      providesTags: ['HomeContent', 'Slider', 'WorkStep', 'Stat', 'ExtraService'],
    }),
  }),
})

export const { useGetHomePageQuery } = homeApi
