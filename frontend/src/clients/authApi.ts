import { api } from '../store'
import type { CurrentAdmin, LoginRequest } from '../types/authTypes'
import type { ItemResponse } from '../types/sharedTypes'

/** AuthController: login, logout and the current admin. */
export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query<CurrentAdmin, void>({
      query: () => 'auth/me',
      transformResponse: (response: ItemResponse<CurrentAdmin>) => response.data,
      providesTags: ['Me'],
    }),
    login: build.mutation<CurrentAdmin, LoginRequest>({
      query: (body) => ({ url: 'auth/login', method: 'POST', body }),
      transformResponse: (response: ItemResponse<CurrentAdmin>) => response.data,
      invalidatesTags: ['Me'],
    }),
    logout: build.mutation<void, void>({
      query: () => ({ url: 'auth/logout', method: 'POST' }),
    }),
  }),
})

export const { useGetMeQuery, useLoginMutation, useLogoutMutation } = authApi
