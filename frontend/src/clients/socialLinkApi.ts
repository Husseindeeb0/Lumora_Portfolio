import { api } from '../store'
import type { ItemResponse, ListResponse, ReorderRequest } from '../types/sharedTypes'
import type { CreateSocialLinkRequest, SocialLink, UpdateSocialLinkRequest } from '../types/socialLinkTypes'

/** SocialLinkController: the social platforms ("Platforms" on the Info page). */
export const socialLinkApi = api.injectEndpoints({
  endpoints: (build) => ({
    getSocialLinks: build.query<SocialLink[], void>({
      query: () => 'social-links',
      transformResponse: (response: ListResponse<SocialLink>) => response.data,
      providesTags: ['SocialLink'],
    }),
    createSocialLink: build.mutation<SocialLink, CreateSocialLinkRequest>({
      query: (body) => ({ url: 'social-links', method: 'POST', body }),
      transformResponse: (response: ItemResponse<SocialLink>) => response.data,
      invalidatesTags: ['SocialLink'],
    }),
    updateSocialLink: build.mutation<SocialLink, UpdateSocialLinkRequest>({
      query: ({ social_link_id, ...body }) => ({ url: `social-links/${social_link_id}`, method: 'PUT', body }),
      transformResponse: (response: ItemResponse<SocialLink>) => response.data,
      invalidatesTags: ['SocialLink'],
    }),
    reorderSocialLinks: build.mutation<SocialLink[], ReorderRequest>({
      query: (body) => ({ url: 'social-links/order', method: 'PUT', body }),
      transformResponse: (response: ListResponse<SocialLink>) => response.data,
      invalidatesTags: ['SocialLink'],
    }),
    deleteSocialLink: build.mutation<void, number>({
      query: (socialLinkId) => ({ url: `social-links/${socialLinkId}`, method: 'DELETE' }),
      invalidatesTags: ['SocialLink'],
    }),
  }),
})

export const {
  useGetSocialLinksQuery,
  useCreateSocialLinkMutation,
  useUpdateSocialLinkMutation,
  useReorderSocialLinksMutation,
  useDeleteSocialLinkMutation,
} = socialLinkApi
