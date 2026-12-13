import { Pencil, Trash } from 'lucide-react'
import type { TeamMember } from '../../../types/teamMemberTypes'

interface TeamMemberCardProps {
  member: TeamMember
  onEdit: () => void
  onDelete: () => void
}

export default function TeamMemberCard({ member, onEdit, onDelete }: TeamMemberCardProps) {
  return (
    <div className="mx-auto w-full max-w-65 rounded-[20px] bg-white p-4 text-center shadow-[0_4px_10px_rgba(200,150,200,0.15)] transition duration-200 hover:-translate-y-[5px] hover:shadow-[0_6px_20px_rgba(0,0,0,0.15)]">
      <img loading="lazy" src={member.image_url} alt={member.name} className="h-70 w-full rounded-t-[20px] object-cover" />
      <h5 className="mt-3 text-lg font-bold text-lumora-title">{member.name}</h5>
      <p className="mb-3 text-[#9b6d82]">{member.role}</p>
      <div className="flex justify-center gap-2">
        <button type="button" className="btn btn-success btn-sm" onClick={onEdit}>
          <Pencil size={14} /> Edit
        </button>
        <button type="button" className="btn btn-danger btn-sm" onClick={onDelete}>
          <Trash size={14} /> Delete
        </button>
      </div>
    </div>
  )
}
