import { api } from '../store'
import type { ItemResponse, ListResponse } from '../types/sharedTypes'
import type { CreateWorkingHourRequest, UpdateWorkingHourRequest, WorkingHour } from '../types/workingHourTypes'

/** WorkingHourController: opening hours per weekday (a missing day is closed). */
export const workingHourApi = api.injectEndpoints({
  endpoints: (build) => ({
    getWorkingHours: build.query<WorkingHour[], void>({
      query: () => 'working-hours',
      transformResponse: (response: ListResponse<WorkingHour>) => response.data,
      providesTags: ['WorkingHour'],
    }),
    createWorkingHour: build.mutation<WorkingHour, CreateWorkingHourRequest>({
      query: (body) => ({ url: 'working-hours', method: 'POST', body }),
      transformResponse: (response: ItemResponse<WorkingHour>) => response.data,
      invalidatesTags: ['WorkingHour'],
    }),
    updateWorkingHour: build.mutation<WorkingHour, UpdateWorkingHourRequest>({
      query: ({ working_hour_id, ...body }) => ({ url: `working-hours/${working_hour_id}`, method: 'PUT', body }),
      transformResponse: (response: ItemResponse<WorkingHour>) => response.data,
      invalidatesTags: ['WorkingHour'],
    }),
    deleteWorkingHour: build.mutation<void, number>({
      query: (workingHourId) => ({ url: `working-hours/${workingHourId}`, method: 'DELETE' }),
      invalidatesTags: ['WorkingHour'],
    }),
  }),
})

export const {
  useGetWorkingHoursQuery,
  useCreateWorkingHourMutation,
  useUpdateWorkingHourMutation,
  useDeleteWorkingHourMutation,
} = workingHourApi
