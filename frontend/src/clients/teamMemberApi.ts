import { api, toFormData } from '../store'
import type { ItemResponse, ListResponse } from '../types/sharedTypes'
import type { CreateTeamMemberRequest, TeamMember, UpdateTeamMemberRequest } from '../types/teamMemberTypes'

/** TeamMemberController: the team members. */
export const teamMemberApi = api.injectEndpoints({
  endpoints: (build) => ({
    getTeamMembers: build.query<TeamMember[], void>({
      query: () => 'team-members',
      transformResponse: (response: ListResponse<TeamMember>) => response.data,
      providesTags: ['TeamMember'],
    }),
    createTeamMember: build.mutation<TeamMember, CreateTeamMemberRequest>({
      query: (body) => ({ url: 'team-members', method: 'POST', body: toFormData({ ...body }) }),
      transformResponse: (response: ItemResponse<TeamMember>) => response.data,
      invalidatesTags: ['TeamMember'],
    }),
    updateTeamMember: build.mutation<TeamMember, UpdateTeamMemberRequest>({
      query: ({ team_member_id, ...body }) => ({
        url: `team-members/${team_member_id}`,
        method: 'POST',
        body: toFormData(body, 'PATCH'),
      }),
      transformResponse: (response: ItemResponse<TeamMember>) => response.data,
      invalidatesTags: ['TeamMember'],
    }),
    deleteTeamMember: build.mutation<void, number>({
      query: (teamMemberId) => ({ url: `team-members/${teamMemberId}`, method: 'DELETE' }),
      invalidatesTags: ['TeamMember'],
    }),
  }),
})

export const {
  useGetTeamMembersQuery,
  useCreateTeamMemberMutation,
  useUpdateTeamMemberMutation,
  useDeleteTeamMemberMutation,
} = teamMemberApi
