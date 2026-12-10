import { api, toFormData } from '../store'
import type { ItemResponse, ListResponse } from '../types/sharedTypes'
import type { UpdateWorkStepRequest, WorkStep } from '../types/workStepTypes'

/** WorkStepController: the three predefined work steps (edit only). */
export const workStepApi = api.injectEndpoints({
  endpoints: (build) => ({
    getWorkSteps: build.query<WorkStep[], void>({
      query: () => 'work-steps',
      transformResponse: (response: ListResponse<WorkStep>) => response.data,
      providesTags: ['WorkStep'],
    }),
    updateWorkStep: build.mutation<WorkStep, UpdateWorkStepRequest>({
      query: ({ work_step_id, ...body }) => ({
        url: `work-steps/${work_step_id}`,
        method: 'POST',
        body: toFormData(body, 'PUT'),
      }),
      transformResponse: (response: ItemResponse<WorkStep>) => response.data,
      invalidatesTags: ['WorkStep'],
    }),
  }),
})

export const { useGetWorkStepsQuery, useUpdateWorkStepMutation } = workStepApi
