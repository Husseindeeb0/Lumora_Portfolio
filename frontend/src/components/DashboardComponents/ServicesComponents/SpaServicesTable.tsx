import { Eye, Pencil, Table, Trash } from 'lucide-react'
import ReorderButtons from '../Shared/ReorderButtons'
import type { SpaServiceSummary } from '../../../types/spaServiceTypes'

interface SpaServicesTableProps {
  services: SpaServiceSummary[] | undefined
  isLoading: boolean
  isReordering: boolean
  onReorder: (ids: number[]) => void
  onEdit: (service: SpaServiceSummary) => void
  onDelete: (service: SpaServiceSummary) => void
  onShowDetails: (service: SpaServiceSummary) => void
}

export default function SpaServicesTable({
  services,
  isLoading,
  isReordering,
  onReorder,
  onEdit,
  onDelete,
  onShowDetails,
}: SpaServicesTableProps) {
  const ids = services?.map((service) => service.spa_service_id) ?? []

  return (
    <div className="dashboard-card hover:transform-none!">
      <div className="dashboard-card-header flex items-center gap-2 pt-4">
        <Table size={16} /> Services Table
      </div>
      <div className="dashboard-card-body">
        <div className="table-responsive">
          <table className="data-table striped hover">
            <thead>
              <tr>
                <th className="w-15">Order</th>
                <th>Name</th>
                <th>Description</th>
                <th>Main Image</th>
                <th>Side Image</th>
                <th className="w-27.5">Actions</th>
                <th className="w-27.5 text-center!">Details</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={7} className="text-center! text-[#888]">
                    Loading...
                  </td>
                </tr>
              )}
              {services?.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center! text-[#888]">
                    No services yet.
                  </td>
                </tr>
              )}
              {services?.map((service, index) => (
                <tr key={service.spa_service_id}>
                  <td className="text-center!">
                    <ReorderButtons ids={ids} index={index} onReorder={onReorder} disabled={isReordering} />
                  </td>
                  <td className="font-semibold">{service.name}</td>
                  <td className="wrap">{service.short_description}</td>
                  <td>
                    <img loading="lazy" src={service.main_image_url} alt={service.name} className="size-20 rounded-md object-cover" />
                  </td>
                  <td>
                    <img loading="lazy" src={service.side_image_url} alt={`${service.name} side`} className="size-20 rounded-md object-cover" />
                  </td>
                  <td>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        className="cursor-pointer text-[#dc3545] transition hover:scale-110"
                        onClick={() => onDelete(service)}
                        aria-label="Delete"
                      >
                        <Trash size={18} />
                      </button>
                      <button
                        type="button"
                        className="cursor-pointer text-[#198754] transition hover:scale-110"
                        onClick={() => onEdit(service)}
                        aria-label="Edit"
                      >
                        <Pencil size={18} />
                      </button>
                    </div>
                  </td>
                  <td className="text-center!">
                    <button type="button" className="btn btn-info btn-sm" onClick={() => onShowDetails(service)}>
                      <Eye size={14} /> Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
