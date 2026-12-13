import { api } from '../store'
import type { BusinessInfo } from '../types/businessInfoTypes'
import type { ItemResponse } from '../types/sharedTypes'

/** BusinessInfoController: phones, emails, locations, social links and hours in one public request. */
export const businessInfoApi = api.injectEndpoints({
  endpoints: (build) => ({
    getBusinessInfo: build.query<BusinessInfo, void>({
      query: () => 'business-info',
      transformResponse: (response: ItemResponse<BusinessInfo>) => response.data,
      providesTags: ['Phone', 'ContactDetail', 'SocialLink', 'WorkingHour'],
    }),
  }),
})

export const { useGetBusinessInfoQuery } = businessInfoApi
