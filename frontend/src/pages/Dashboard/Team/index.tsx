import { useState } from 'react'
import { Users } from 'lucide-react'
import PageHeader from '../../../components/DashboardComponents/Shared/PageHeader'
import TeamMemberCard from '../../../components/DashboardComponents/TeamComponents/TeamMemberCard'
import TeamMemberFormModal from '../../../components/DashboardComponents/TeamComponents/TeamMemberFormModal'
import { confirmDelete, showError, showSuccess } from '../../../components/Shared/AlertDialog'
import { useDeleteTeamMemberMutation, useGetTeamMembersQuery } from '../../../clients/teamMemberApi'
import { getErrorMessage } from '../../../store'
import type { TeamMember } from '../../../types/teamMemberTypes'

export default function Team() {
  const { data: members, isLoading } = useGetTeamMembersQuery()
  const [deleteMember] = useDeleteTeamMemberMutation()
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<TeamMember | null>(null)

  // The list is small and loaded whole, so the search filters in the browser (like the live page).
  const term = search.trim().toLowerCase()
  const shown = members?.filter((member) => `${member.name} ${member.role}`.toLowerCase().includes(term)) ?? []

  const openModal = (member: TeamMember | null) => {
    setEditing(member)
    setModalOpen(true)
  }

  const handleDelete = async (member: TeamMember) => {
    if (!(await confirmDelete('This member will be deleted permanently.', 'Yes, delete'))) {
      return
    }

    try {
      await deleteMember(member.team_member_id).unwrap()
      showSuccess('Team member has been deleted.')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <div>
      <PageHeader title="Team" icon={Users} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <input
          className="form-control w-62.5! max-w-full"
          placeholder="Search members..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button type="button" className="btn btn-success" onClick={() => openModal(null)}>
          Add member
        </button>
      </div>

      {isLoading && <p className="text-center text-[#888]">Loading...</p>}
      {members && shown.length === 0 && (
        <p className="text-center text-[#888]">{members.length === 0 ? 'No team members yet.' : 'No members match your search.'}</p>
      )}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((member) => (
          <TeamMemberCard
            key={member.team_member_id}
            member={member}
            onEdit={() => openModal(member)}
            onDelete={() => handleDelete(member)}
          />
        ))}
      </div>

      <TeamMemberFormModal open={modalOpen} member={editing} onClose={() => setModalOpen(false)} />
    </div>
  )
}
