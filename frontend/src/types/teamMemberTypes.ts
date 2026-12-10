/** TeamMemberResource. */
export interface TeamMember {
  team_member_id: number
  name: string
  role: string
  image_url: string
}

/** POST /team-members (CreateTeamMemberData). */
export interface CreateTeamMemberRequest {
  name: string
  role: string
  image: File
}

/** PATCH /team-members/{id} (UpdateTeamMemberData): only the fields sent change. */
export interface UpdateTeamMemberRequest {
  team_member_id: number
  name?: string
  role?: string
  image?: File
}
