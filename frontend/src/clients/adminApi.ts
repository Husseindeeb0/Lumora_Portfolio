import { api } from '../store'
import type { Admin, CreateAdminRequest, UpdateAdminRequest } from '../types/adminTypes'
import type { ItemResponse, ListResponse } from '../types/sharedTypes'

/** AdminController: the dashboard's admin accounts ("users" in the sidebar). */
export const adminApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAdmins: build.query<Admin[], void>({
      query: () => 'admins',
      transformResponse: (response: ListResponse<Admin>) => response.data,
      providesTags: ['Admin'],
    }),
    createAdmin: build.mutation<Admin, CreateAdminRequest>({
      query: (body) => ({ url: 'admins', method: 'POST', body }),
      transformResponse: (response: ItemResponse<Admin>) => response.data,
      invalidatesTags: ['Admin'],
    }),
    updateAdmin: build.mutation<Admin, UpdateAdminRequest>({
      query: ({ admin_id, ...body }) => ({ url: `admins/${admin_id}`, method: 'PATCH', body }),
      transformResponse: (response: ItemResponse<Admin>) => response.data,
      // The navbar shows the current admin's name, so "Me" refreshes too.
      invalidatesTags: ['Admin', 'Me'],
    }),
    deleteAdmin: build.mutation<void, number>({
      query: (adminId) => ({ url: `admins/${adminId}`, method: 'DELETE' }),
      invalidatesTags: ['Admin'],
    }),
  }),
})

export const { useGetAdminsQuery, useCreateAdminMutation, useUpdateAdminMutation, useDeleteAdminMutation } = adminApi
